#!/usr/bin/env bash
# build-local.sh: Unified TuwfanWrt OpenWrt Image Builder script (used locally on Linux/WSL and in GitHub Actions)
set -euo pipefail

DEVICE_ID="${1:?Usage: ./scripts/build-local.sh <device_id>}"
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_ROOT"

DEVICES_FILE="profiles/devices.json"
BRANDING_FILE="branding/branding.json"

# Extract device specification
DEV_JSON="$(jq -ce --arg id "$DEVICE_ID" '.devices[] | select(.id == $id)' "$DEVICES_FILE")" || {
	echo "ERROR: Device '$DEVICE_ID' not found in $DEVICES_FILE" >&2
	exit 1
}

DEV_NAME="$(echo "$DEV_JSON" | jq -r '.name')"
DISTRO="$(echo "$DEV_JSON" | jq -r '.distro // "openwrt"')"
RELEASE="$(echo "$DEV_JSON" | jq -r '.release // empty')"
[ -n "$RELEASE" ] || RELEASE="$(jq -r '.default_release' "$DEVICES_FILE")"
TARGET="$(echo "$DEV_JSON" | jq -r '.target')"
SUBTARGET="$(echo "$DEV_JSON" | jq -r '.subtarget')"
PROFILE="$(echo "$DEV_JSON" | jq -r '.profile')"
TIER="$(echo "$DEV_JSON" | jq -r '.tier')"
MAX_SIZE="$(echo "$DEV_JSON" | jq -r '.max_size_bytes')"
EXTRA_PKGS="$(echo "$DEV_JSON" | jq -r '.extra_packages | join(" ")')"

SYS_NAME="${TUWFAN_SYSTEM_NAME:-$(jq -r '.systemName' "$BRANDING_FILE")}"
SYS_VER="${TUWFAN_VERSION:-$(jq -r '.version' "$BRANDING_FILE")}"
SYS_VER="${SYS_VER#v}"
export TUWFAN_VERSION="$SYS_VER"

if [[ "$TARGET" == REPLACE_* || "$PROFILE" == REPLACE_* ]]; then
	echo "ERROR: Device '$DEVICE_ID' is still a placeholder. Run scripts/inspect-device.sh on hardware first!" >&2
	exit 1
fi

echo "============================================================"
echo " Building $SYS_NAME v$SYS_VER for $DEV_NAME ($DEVICE_ID)"
echo " Base: $DISTRO $RELEASE | $TARGET/$SUBTARGET | Profile: $PROFILE | Tier: $TIER"
echo "============================================================"

# 1. Assemble package list from base + tier + device extras
read_pkg_file() {
	local f="$1"
	[ -f "$f" ] || return 0
	grep -Ev '^[[:space:]]*(#|$)' "$f" | tr '\n' ' '
}

PACKAGES="$(read_pkg_file "profiles/tiers/base.txt") $(read_pkg_file "profiles/tiers/tier-${TIER}.txt") ${EXTRA_PKGS}"
PACKAGES="$(echo "$PACKAGES" | xargs)"
echo "Packages: $PACKAGES"

# 2. Download & cache Image Builder (OpenWrt or ImmortalWrt; .tar.zst for 24.10+, .tar.xz for 23.05)
CACHE_DIR="$REPO_ROOT/.cache/imagebuilder"
mkdir -p "$CACHE_DIR"

if [ "$DISTRO" = "immortalwrt" ]; then
	IB_BASE_URL="https://downloads.immortalwrt.org/releases"
	IB_PREFIX="immortalwrt-imagebuilder"
else
	IB_BASE_URL="https://downloads.openwrt.org/releases"
	IB_PREFIX="openwrt-imagebuilder"
fi

IB_NAME="${IB_PREFIX}-${RELEASE}-${TARGET}-${SUBTARGET}.Linux-x86_64"
case "$RELEASE" in
	23.*|22.*|21.*) IB_EXT="tar.xz" ;;
	*) IB_EXT="tar.zst" ;;
esac
IB_TAR="${CACHE_DIR}/${IB_NAME}.${IB_EXT}"
IB_URL="${IB_BASE_URL}/${RELEASE}/targets/${TARGET}/${SUBTARGET}/${IB_NAME}.${IB_EXT}"

if [ ! -f "$IB_TAR" ]; then
	echo "Downloading OpenWrt Image Builder: $IB_URL"
	curl -fsSL --retry 3 --retry-delay 5 -o "${IB_TAR}.tmp" "$IB_URL"
	mv "${IB_TAR}.tmp" "$IB_TAR"
else
	echo "Using cached Image Builder archive: $IB_TAR"
fi

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

echo "Extracting Image Builder..."
if [ "$IB_EXT" = "tar.zst" ]; then
	tar --zstd -xf "$IB_TAR" -C "$WORK_DIR"
else
	tar -xf "$IB_TAR" -C "$WORK_DIR"
fi
IB_DIR="${WORK_DIR}/${IB_NAME}"

# 3. Stage combined rootfs overlay (files/ + custom-packages/luci-app-custom-net)
STAGE_DIR="${WORK_DIR}/stage_files"
mkdir -p "$STAGE_DIR/www"

cp -a "$REPO_ROOT/files/." "$STAGE_DIR/"
cp -a "$REPO_ROOT/custom-packages/luci-app-custom-net/root/." "$STAGE_DIR/"
cp -a "$REPO_ROOT/custom-packages/luci-app-custom-net/htdocs/." "$STAGE_DIR/www/"

# Inject branding & optional secrets
bash "$REPO_ROOT/scripts/inject-branding.sh" "$STAGE_DIR" "$BRANDING_FILE"

# Enforce strict Linux permissions & verify zero CRLF in scripts
find "$STAGE_DIR/etc/uci-defaults" "$STAGE_DIR/etc/init.d" "$STAGE_DIR/usr/sbin" "$STAGE_DIR/usr/libexec/rpcd" \
	-type f -exec chmod 0755 {} + 2>/dev/null || true

if grep -rl $'\r' "$STAGE_DIR/etc" "$STAGE_DIR/usr" 2>/dev/null; then
	echo "ERROR: Detected Windows CRLF line endings in staged Linux scripts!" >&2
	exit 1
fi

echo "=== Staged Custom RootFS Files ==="
(cd "$STAGE_DIR" && find . -type f -ls)

# 4. Run OpenWrt Image Builder
OUT_BIN_DIR="${WORK_DIR}/bin"
mkdir -p "$OUT_BIN_DIR"

make -C "$IB_DIR" image \
	PROFILE="$PROFILE" \
	PACKAGES="$PACKAGES" \
	FILES="$STAGE_DIR" \
	BIN_DIR="$OUT_BIN_DIR"

# 5. Run Flash Size Guard
bash "$REPO_ROOT/scripts/check-image-size.sh" "$OUT_BIN_DIR" "$MAX_SIZE" "$DEVICE_ID"

# 6. Collect final firmware images (.bin / .itb) into dist/<device_id>/
DIST_DIR="$REPO_ROOT/dist/${DEVICE_ID}"
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"

while IFS= read -r img; do
	base="$(basename "$img")"
	# Prefix with TuwfanWrt branding version while keeping OpenWrt suffix (sysupgrade/factory)
	target_name="${SYS_NAME}-${SYS_VER}-${base}"
	cp -f "$img" "$DIST_DIR/$target_name"
done < <(find "$OUT_BIN_DIR" -maxdepth 2 -type f \( -name '*.bin' -o -name '*.itb' \) | sort)

(cd "$DIST_DIR" && find . -maxdepth 1 -type f \( -name '*.bin' -o -name '*.itb' \) -printf '%f\n' | sort | xargs sha256sum > "sha256sums-${DEVICE_ID}.txt")

cat > "$DIST_DIR/manifest-${DEVICE_ID}.json" <<EOF
{
  "system": "$SYS_NAME",
  "version": "$SYS_VER",
  "device_id": "$DEVICE_ID",
  "device_name": "$DEV_NAME",
  "openwrt_release": "$RELEASE",
  "target": "$TARGET/$SUBTARGET",
  "profile": "$PROFILE",
  "tier": "$TIER",
  "max_size_bytes": $MAX_SIZE,
  "built_at_utc": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

echo "============================================================"
echo " SUCCESS! Output written to: dist/${DEVICE_ID}/"
ls -lh "$DIST_DIR"
echo "============================================================"
