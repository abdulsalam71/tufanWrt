#!/usr/bin/env bash
# check-image-size.sh: Safety guard ensuring generated .bin firmware fits safely inside flash
set -euo pipefail

BIN_DIR="${1:?Usage: check-image-size.sh <bin_dir> <max_size_bytes> <device_id>}"
MAX_BYTES="${2:?Missing max_size_bytes}"
DEVICE_ID="${3:-unknown}"

mapfile -t IMAGES < <(find "$BIN_DIR" -maxdepth 2 -type f \( -name '*.bin' -o -name '*.itb' \) | sort)

if [ "${#IMAGES[@]}" -eq 0 ]; then
	echo "ERROR: No .bin or .itb firmware images found in $BIN_DIR for $DEVICE_ID!" >&2
	exit 1
fi

echo "=== Flash Size Safety Check ($DEVICE_ID | Limit: $MAX_BYTES bytes) ==="
FAILED=0

for img in "${IMAGES[@]}"; do
	size="$(stat -c%s "$img")"
	mb="$(awk -v s="$size" 'BEGIN { printf "%.2f", s/1048576 }')"
	max_mb="$(awk -v m="$MAX_BYTES" 'BEGIN { printf "%.2f", m/1048576 }')"
	pct="$(awk -v s="$size" -v m="$MAX_BYTES" 'BEGIN { printf "%.1f", (s*100)/m }')"

	if [ "$size" -gt "$MAX_BYTES" ]; then
		echo "FAIL: $(basename "$img") -> ${mb} MB (${size} bytes, ${pct}%) EXCEEDS limit ${max_mb} MB!" >&2
		FAILED=1
	else
		echo "PASS: $(basename "$img") -> ${mb} MB / ${max_mb} MB (${pct}%)"
	fi
done

if [ "$FAILED" -ne 0 ]; then
	echo "ERROR: Firmware image exceeded safe flash size limit! Aborting to prevent device brick." >&2
	exit 1
fi

echo "All generated images passed flash size verification."
