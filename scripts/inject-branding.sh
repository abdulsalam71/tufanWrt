#!/usr/bin/env bash
# inject-branding.sh: Inject TuwfanWrt branding.json & optional CI secrets into staged rootfs
set -euo pipefail

STAGE_DIR="${1:?Usage: inject-branding.sh <stage_dir> [branding_json]}"
BRANDING_JSON="${2:-branding/branding.json}"

if [ ! -f "$BRANDING_JSON" ]; then
	echo "ERROR: Branding config not found: $BRANDING_JSON" >&2
	exit 1
fi

SYS_NAME="${TUWFAN_SYSTEM_NAME:-$(jq -r '.systemName' "$BRANDING_JSON")}"
SYS_VER="${TUWFAN_VERSION:-$(jq -r '.version' "$BRANDING_JSON")}"
SYS_VER="${SYS_VER#v}"
LAN_IP="$(jq -r '.network.lanIp' "$BRANDING_JSON")"
LAN_MASK="$(jq -r '.network.lanNetmask' "$BRANDING_JSON")"
SSID_24="$(jq -r '.wifi.ssid24' "$BRANDING_JSON")"
SSID_5="$(jq -r '.wifi.ssid5' "$BRANDING_JSON")"
WIFI_ENC="$(jq -r '.wifi.encryption' "$BRANDING_JSON")"
WIFI_KEY="${TUWFAN_WIFI_KEY:-$(jq -r '.wifi.key // ""' "$BRANDING_JSON")}"
SNMP_COMM="${TUWFAN_SNMP_COMMUNITY:-$(jq -r '.mikrotik.snmpCommunity' "$BRANDING_JSON")}"
WD_TARGET="$(jq -r '.mikrotik.watchdogTarget' "$BRANDING_JSON")"
WD_PERIOD="$(jq -r '.mikrotik.watchdogPeriod' "$BRANDING_JSON")"
WD_PING="$(jq -r '.mikrotik.watchdogPingPeriod' "$BRANDING_JSON")"
SSH_PORT="$(jq -r '.mikrotik.sshPort' "$BRANDING_JSON")"

echo "Injecting branding: System=$SYS_NAME v$SYS_VER | IP=$LAN_IP | SSIDs=$SSID_24 / $SSID_5"

# 1. Copy latest logo.svg into staged LuCI resources
if [ -f "branding/logo.svg" ]; then
	mkdir -p "$STAGE_DIR/www/luci-static/resources/custom-net"
	cp -f "branding/logo.svg" "$STAGE_DIR/www/luci-static/resources/custom-net/logo.svg"
fi

# 2. Update staged /etc/config/tuwfan
TUWFAN_CFG="$STAGE_DIR/etc/config/tuwfan"
if [ -f "$TUWFAN_CFG" ]; then
	sed -i \
		-e "s|option system_name '.*'|option system_name '${SYS_NAME}'|" \
		-e "s|option version '.*'|option version '${SYS_VER}'|" \
		-e "s|option gateway '.*'|option gateway '${WD_TARGET}'|" \
		-e "s|option default_ssid24 '.*'|option default_ssid24 '${SSID_24}'|" \
		-e "s|option default_ssid5 '.*'|option default_ssid5 '${SSID_5}'|" \
		-e "s|option default_encryption '.*'|option default_encryption '${WIFI_ENC}'|" \
		-e "s|option default_key '.*'|option default_key '${WIFI_KEY}'|" \
		-e "s|option watchdog_target '.*'|option watchdog_target '${WD_TARGET}'|" \
		-e "s|option watchdog_period '.*'|option watchdog_period '${WD_PERIOD}'|" \
		-e "s|option watchdog_ping_period '.*'|option watchdog_ping_period '${WD_PING}'|" \
		-e "s|option snmp_community '.*'|option snmp_community '${SNMP_COMM}'|" \
		-e "s|option ssh_port '.*'|option ssh_port '${SSH_PORT}'|" \
		"$TUWFAN_CFG"
fi

# 3. Update staged 91-network-defaults
NET_DEF="$STAGE_DIR/etc/uci-defaults/91-network-defaults"
if [ -f "$NET_DEF" ]; then
	sed -i \
		-e "s|^LAN_IP=.*|LAN_IP=\"${LAN_IP}\"|" \
		-e "s|^LAN_MASK=.*|LAN_MASK=\"${LAN_MASK}\"|" \
		-e "s|^SSID_24=.*|SSID_24=\"${SSID_24}\"|" \
		-e "s|^SSID_5=.*|SSID_5=\"${SSID_5}\"|" \
		-e "s|^WIFI_ENC=.*|WIFI_ENC=\"${WIFI_ENC}\"|" \
		-e "s|^WIFI_KEY=.*|WIFI_KEY=\"${WIFI_KEY}\"|" \
		"$NET_DEF"
fi

# 4. Optional: Inject root password hash from GitHub Secret (never committed to repo)
if [ -n "${TUWFAN_ADMIN_PASSWORD_HASH:-}" ]; then
	echo "Injecting pre-hashed root password via 89-admin-password..."
	cat > "$STAGE_DIR/etc/uci-defaults/89-admin-password" <<EOF
#!/bin/sh
HASH='${TUWFAN_ADMIN_PASSWORD_HASH}'
if [ -n "\$HASH" ] && [ -f /etc/shadow ]; then
	awk -F: -v h="\$HASH" 'BEGIN{OFS=":"} \$1=="root"{\$2=h} {print}' /etc/shadow > /etc/shadow.new && mv /etc/shadow.new /etc/shadow
	chmod 600 /etc/shadow
fi
exit 0
EOF
	chmod 0755 "$STAGE_DIR/etc/uci-defaults/89-admin-password"
fi

# 5. Optional: Inject SSH authorized public key from GitHub Secret
if [ -n "${TUWFAN_SSH_PUBKEY:-}" ]; then
	echo "Injecting SSH authorized_keys for Dropbear..."
	mkdir -p "$STAGE_DIR/etc/dropbear"
	printf '%s\n' "$TUWFAN_SSH_PUBKEY" > "$STAGE_DIR/etc/dropbear/authorized_keys"
	chmod 0600 "$STAGE_DIR/etc/dropbear/authorized_keys"
fi
