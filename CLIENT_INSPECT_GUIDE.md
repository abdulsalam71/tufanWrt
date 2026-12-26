# دليل فحص عتاد الأجهزة (يُرسل لصاحب الشبكة)

> **أمان 100%:** أوامر الفحص في هذا الدليل هي **للقراءة فقط (Read-Only)**؛ لا تغيّر أي إعداد في الجهاز ولا تكتب على الفلاش، والغرض منها معرفة المعالج وحجم الفلاش الدقيق لكل جهاز (`KT-412`، `KT-708`، `Comfast`، `Molink`) قبل توليد ملف السوفتوير `.bin` حتى لا يتعرّض أي جهاز للتلف (Brick).

---

## الخطوة 1: الاتصال بالجهاز عبر SSH

1. اربط الكمبيوتر مباشرة بالمودم أو الأنتينا بالكابل (أو عبر الشبكة).
2. افتح برنامج **PuTTY** أو **PowerShell / CMD** في ويندوز، ونفّذ الأمر (استبدل `192.168.1.1` بـ IP الجهاز الحالي):
   ```powershell
   ssh root@192.168.1.1
   ```
3. أدخل كلمة مرور الجهاز (إن وُجدت).

---

## الخطوة 2: تشغيل أمر الفحص السريع

انسخ السطر التالي كاملاً والصقه داخل نافذة الـ SSH ثم اضغط **Enter**:

```sh
echo "=== OS ==="; uname -a; cat /etc/openwrt_release 2>/dev/null; echo "=== BOARD ==="; cat /tmp/sysinfo/board_name 2>/dev/null; cat /tmp/sysinfo/model 2>/dev/null; echo "=== CPU ==="; grep -iE 'system type|machine|cpu model|hardware' /proc/cpuinfo; echo "=== RAM ==="; grep MemTotal /proc/meminfo; echo "=== FLASH ==="; cat /proc/mtd; echo "=== WIFI ==="; iwinfo 2>/dev/null | grep -E 'ESSID|Hardware|Channel'
```

*(أو إذا كان لديك ملف `scripts/inspect-device.sh` على جهازك الويندوز، يمكنك تشغيله مباشرة دون نسخه للجهاز عبر الأمر التالي في PowerShell)*:
```powershell
Get-Content scripts\inspect-device.sh -Raw | ssh root@192.168.1.1 "sh -s"
```

---

## الخطوة 3: إرسال التقرير للمطوّر

انسخ كل النص الذي ظهر في الشاشة وأرسله للمطوّر مع ذكر **اسم الموديل المكتوب على ملصق الجهاز** (مثلاً: `KT-412` أو `Comfast CF-E314N v2` أو `Molink ...`).

> **ملاحظة:** إذا لم يكن الجهاز يعمل بـ SSH مفتوح (مثل سوفت المصنع الأصلي)، التقط صورة واضحة لملصق الجهاز الخلفي (Model / Hardware Version) وصورة لصفحة `System / Status` في لوحة الجهاز وأرسلها للمطوّر.
