#!/bin/sh
# TuwfanWrt Safe Hardware Inspection Script (100% READ-ONLY)
# Run via SSH on KT-412, KT-708, Comfast, Molink, or any OpenWrt/Linux device
# BEFORE adding it to profiles/devices.json to prevent bricking.

echo "============================================================"
echo " TuwfanWrt Hardware Inspection Report (READ-ONLY)"
echo " Date: $(date -u 2>/dev/null || echo 'unknown')"
echo "============================================================"

echo ""
echo "--- [1] OS & OpenWrt Release ---"
uname -a 2>/dev/null || true
if [ -f /etc/openwrt_release ]; then
	cat /etc/openwrt_release
elif [ -f /etc/os-release ]; then
	cat /etc/os-release
else
	echo "No /etc/openwrt_release or /etc/os-release found."
fi

echo ""
echo "--- [2] Board Name & Device Tree ---"
printf "sysinfo/board_name : "
cat /tmp/sysinfo/board_name 2>/dev/null || echo "N/A"
printf "sysinfo/model      : "
cat /tmp/sysinfo/model 2>/dev/null || echo "N/A"
if [ -f /proc/device-tree/compatible ]; then
	printf "dt/compatible      : "
	tr '\0' ' ' < /proc/device-tree/compatible 2>/dev/null
	echo ""
fi
if [ -f /proc/device-tree/model ]; then
	printf "dt/model           : "
	tr '\0' ' ' < /proc/device-tree/model 2>/dev/null
	echo ""
fi

echo ""
echo "--- [3] CPU / SoC Information ---"
grep -iE 'system type|machine|cpu model|model name|hardware|processor' /proc/cpuinfo 2>/dev/null | head -n 12

echo ""
echo "--- [4] Memory (RAM) ---"
grep -E 'MemTotal|MemFree|MemAvailable' /proc/meminfo 2>/dev/null

echo ""
echo "--- [5] Flash Partitions (/proc/mtd) ---"
if [ -f /proc/mtd ]; then
	cat /proc/mtd
	echo ""
	total=0
	fw_bytes=0
	fw_name=""
	while IFS= read -r line; do
		case "$line" in
			mtd*)
				hex="$(echo "$line" | awk '{print $2}')"
				name="$(echo "$line" | awk '{print $4}')"
				size=$((0x${hex}))
				total=$((total + size))
				case "$name" in
					\"firmware\"|\"linux\"|\"OS1\"|\"kernel\")
						if [ "$size" -gt "$fw_bytes" ]; then
							fw_bytes="$size"
							fw_name="$name"
						fi
						;;
				esac
				;;
		esac
	done < /proc/mtd
	if [ "$total" -gt 0 ]; then
		total_mb=$((total / 1048576))
		echo "Estimated Total Flash : ${total_mb} MB (${total} bytes)"
	fi
	if [ "$fw_bytes" -gt 0 ]; then
		safe_max=$((fw_bytes * 95 / 100))
		echo "Firmware Partition    : ${fw_name} -> ${fw_bytes} bytes"
		echo "Suggested max_size_bytes (95% safe margin): ${safe_max}"
	fi
else
	echo "/proc/mtd not present (possibly eMMC/block flash). Checking /proc/partitions:"
	cat /proc/partitions 2>/dev/null || true
fi

echo ""
echo "--- [6] Wireless Radios & Interfaces ---"
if command -v iwinfo >/dev/null 2>&1; then
	iwinfo 2>/dev/null | grep -E 'ESSID|Mode:|Channel:|Hardware:|HT Mode' || true
elif command -v iw >/dev/null 2>&1; then
	iw dev 2>/dev/null || true
else
	ls -la /sys/class/net 2>/dev/null || true
fi

echo ""
echo "--- [7] Switch / VLAN Architecture (DSA vs swconfig) ---"
if command -v uci >/dev/null 2>&1 && uci show network 2>/dev/null | grep -q '=switch_vlan'; then
	echo "Switch Architecture: swconfig (legacy switch_vlan)"
elif [ -d /sys/class/net/br-lan ]; then
	echo "Switch Architecture: DSA / bridge-vlan (or single-port bridge)"
else
	echo "Switch Architecture: Unknown (check network interfaces below)"
fi
ip -br link 2>/dev/null || ifconfig -a 2>/dev/null | grep -E '^[a-zA-Z0-9]' || true

echo ""
echo "============================================================"
echo " END OF REPORT - Copy and send this entire block to developer"
echo "============================================================"
