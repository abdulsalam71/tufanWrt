# TuwfanWrt — نظام تشغيل OpenWrt مخصص لشبكات WISP و MikroTik

مشروع متكامل لتوليد نسخ نظام تشغيل مخصصة (**Custom OpenWrt Firmware Distribution**) باسم **TuwfanWrt** مع واجهة ويب عربية/إنجليزية عصرية وخفيفة، وإعدادات جاهزة للعمل مباشرة مع سيرفرات **MikroTik** و **WinBox**، ونظام بناء سحابي تلقائي عبر **GitHub Actions**.

---

## المزايا الرئيسية

- **هوية وإعدادات جاهزة من أول إقلاع (`uci-defaults`):**
  - اسم النظام والهوية: **`TuwfanWrt`**
  - عنوان الإدارة الافتراضي: **`192.168.88.1`** (نمط MikroTik)
  - شبكات الواي فاي الافتراضية التلقائية حسب البطاقات المكتشفة:
    - تردد 2.4GHz: **`Tuwfan.wrt-2.4G`** (مفتوحة للتثبيت السريع مع `WDS=1`)
    - تردد 5GHz: **`Tuwfan.wrt-5G`** (مفتوحة للتثبيت السريع مع `WDS=1`)
  - تنبيه أمني واضح في لوحة التحكم لتفعيل WPA2 بعد انتهاء التركيب.
- **واجهة ويب مخصصة حديثة (`luci-app-custom-net`):**
  - مبنية بـ **LuCI JS API الحديثة + `rpcd/ubus`** (بدون Lua أو React ثقيل — مناسبة لأجهزة `8MB` و `16MB`).
  - دعم كامل **للعربية (RTL)** والإنجليزية (LTR)، وتصميم **داكن عصري (Dark Slate + Cyan)** مع زر تبديل للوضع الفاتح.
  - **معالج إعداد سريع (Quick Setup Wizard):** اختيار وضع التشغيل (`AP Bridge + WDS`، `Station + WDS`، `Station Router`) + VLAN مع **اكتشاف تلقائي لـ `DSA` / `swconfig`** + حماية تراجع 90 ثانية.
  - **أداة توجيه الأنتينا الحية (Live Alignment):** تحديث كل 1.5 ثانية لقوة الإشارة (`dBm`)، التشويش (`Noise`)، الـ `SNR`، الجودة (`CCQ`)، سرعات `TX/RX`، مع **صوت توجيه (Audio Beep)** عبر المتصفح.
  - **شاشة المتصلين (Connected Clients):** الماكات، الـ IP والأسماء، الإشارة، الاستهلاك، وزر فصل العميل.
  - **أدوات فحص الشبكة:** `Ping`، `Traceroute`، وماسح الترددات `Site Survey`.
- **التكامل التلقائي مع MikroTik و WinBox:**
  - **بثّاث MNDP خفيف (`mndp-beacon`):** مكتوب بـ `ucode` (حجم بضعة كيلوبايتات) ليظهر الجهاز تلقائياً في **`WinBox -> IP -> Neighbors`** حتى على أجهزة فلاش `8MB`.
  - دعم **`lldpd` (LLDP/CDP)** لأجهزة `16MB+`.
  - **`watchcat` (Ping Watchdog):** إعادة تشغيل تلقائية عند انقطاع الـ Ping عن سيرفر MikroTik (`192.168.88.254`).
  - **`mini-snmpd`** (`tuwfan_ro`) + **`dropbear` SSH** جاهزان للإدارة المركزية.
- **بناء سحابي آمن بدون هاردوير (`GitHub Actions`):**
  - فحص نحوي تلقائي (`jq`, `node --check`, `sh -n`, `shellcheck`, فحص `LF`) قبل أي بناء.
  - **حارس حجم الفلاش (`check-image-size.sh`):** يرفض أي صورة `.bin` تتجاوز السعة الآمنة للجهاز لمنع الـ Brick.

---

## هيكل المشروع

```text
OpenWrt/
├── .github/workflows/build-firmware.yml   # خط البناء والفحص والإصدارات السحابي
├── branding/
│   ├── branding.json                      # الهوية، الـ IP، أسماء الواي فاي، وإعدادات MikroTik
│   └── logo.svg                           # شعار TuwfanWrt
├── custom-packages/luci-app-custom-net/   # حزمة الواجهة المخصصة (LuCI JS + CSS + rpcd)
├── files/
│   ├── etc/config/tuwfan                  # ملف UCI المركزي لـ TuwfanWrt
│   ├── etc/uci-defaults/                  # سكربتات التهيئة التلقائية عند أول إقلاع
│   ├── etc/init.d/mndp-beacon             # خدمة procd لبث MNDP
│   └── usr/sbin/mndp-beacon               # بثّاث MNDP الخفيف لـ WinBox
├── profiles/
│   ├── devices.json                       # مصفوفة الأجهزة المدعومة والمقترحة
│   └── tiers/                             # قوالب الحزم (base.txt, tier-8mb.txt, tier-16mb.txt)
├── scripts/
│   ├── build-local.sh                     # سكربت البناء الموحد (Image Builder)
│   ├── inject-branding.sh                 # حقن الهوية والأسرار وقت البناء
│   ├── check-image-size.sh                # حارس أمان حجم الفلاش
│   └── inspect-device.sh                  # أداة فحص العتاد الآمنة (قراءة فقط)
├── preview/index.html                     # معاينة تفاعلية كاملة بالمتصفح (بدون هاردوير)
├── CLIENT_INSPECT_GUIDE.md                # دليل مبسّط يُرسل للعميل لفحص أجهزته
└── README.md
```

---

## 1. معاينة الواجهة محلياً (بدون هاردوير أو سيرفر)

افتح الملف `preview/index.html` مباشرة في متصفح **Chrome** أو **Edge** بالنقر المزدوج:
- ستعمل الشاشات الست كاملةً ببيانات محاكاة (بما في ذلك تبديل العربية/الإنجليزية، الوضع الداكن/الفاتح، ومحاكاة صوت التوجيه).
- يمكنك تصويرها أو إرسال مجلد المعاينة للعميل للاعتماد قبل البناء.

---

## 2. تخصيص الهوية وحماية الأسرار (GitHub Secrets)

لتعديل الاسم أو الشعار أو الـ IP الافتراضي لأي عميل، عدّل `branding/branding.json` و `branding/logo.svg` فقط.

لعدم كشف كلمات المرور داخل المستودع، أضف هذه القيم في **GitHub -> Settings -> Secrets and variables -> Actions -> Secrets** (جميعها اختيارية):

| اسم الـ Secret | الوصف | مثال التوليد |
|---|---|---|
| `TUWFAN_ADMIN_PASSWORD_HASH` | تجزئة كلمة مرور `root` (SHA-512) | `openssl passwd -6 "StrongPass123"` |
| `TUWFAN_SSH_PUBKEY` | مفتاح SSH العام للدخول بدون كلمة مرور | محتوى `~/.ssh/id_ed25519.pub` |
| `TUWFAN_SNMP_COMMUNITY` | كلمة مرور SNMP للقراءة فقط | `tuwfan_netops_ro` |
| `TUWFAN_WIFI_KEY` | كلمة مرور WPA2 افتراضية (إن أردت قفلها افتراضياً) | `Tuwfan@2026` |

---

## 3. بناء ملفات `.bin` سحابياً عبر GitHub Actions

1. ارفع المشروع إلى مستودع على **GitHub** (على فرع `main`).
2. سيبدأ الـ Workflow تلقائياً بمرحلة **`validate`** ثم يبني الموديلات المفعّلة (حالياً **`comfast-cf-ew71-v2`** كجهاز قياسي جاهز).
3. للبناء اليدوي لموديل محدد:
   - اذهب إلى تبويب **Actions -> Build TuwfanWrt Firmware -> Run workflow**.
   - اكتب `all` لبناء كل الأجهزة المفعّلة، أو اكتب معرّف جهاز محدد (مثل `comfast-cf-ew71-v2`).
4. حمّل ملفات الـ `.bin` وملف التحقق `sha256sums` من قسم **Artifacts** أسفل نتيجة التشغيل.
5. لإصدار نسخة رسمية في **GitHub Releases**:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

---

## 4. إضافة موديلات العميل بأمان (`KT-412` / `KT-708` / `Comfast` / `Molink`)

> **تحذير هام لتفادي تلف الجهاز (Brick):** لا تفّلش أبداً ملف `.bin` صُمّم لموديل آخر حتى لو تشابه الشكل الخارجي. يجب التحقق أولاً من اللوحة وحجم الفلاش الفعلي.

### الخطوات الآمنة:

1. **أرسل دليل الفحص للعميل:** أرسل له ملف `CLIENT_INSPECT_GUIDE.md` ليشغّل أمر الفحص الآمن (قراءة فقط) عبر SSH على أجهزته ويرسل لك التقرير.
2. **طابق العتاد مع OpenWrt الرسمي:**
   - استخرج من تقرير العميل: `board_name`، نوع المعالج (`SoC` مثل `QCA9531` أو `MT7621` أو `MT7628`)، وحجم الفلاش الفعلي من `/proc/mtd`.
   - ابحث في جدول أجهزة OpenWrt 23.05 الرسمي (`https://firmware-selector.openwrt.org/?version=23.05.5`) للتأكد من اسم `Target` و `Subtarget` و `Profile` الدقيق.
   - **انتبه:** إذا كان الجهاز OEM غير مدعوم رسمياً في OpenWrt (بعض موديلات KT/Molink المخصصة)، فلا تستخدم بروفايل جهاز مختلف عشوائياً؛ بل يحتاج أولاً بناء ملف **DTS** مطابق لخريطة الفلاش والـ GPIO عبر OpenWrt Buildroot.
3. **أضف الجهاز إلى `profiles/devices.json`:**
   - ضع `enabled: true`
   - اختر `tier: "8mb"` للأجهزة ذات فلاش `8MB`، أو `tier: "16mb"` للأجهزة ذات فلاش `16MB` فأكثر.
   - ضع `max_size_bytes` مساوياً لـ `95%` من حجم قسم `firmware` الظاهر في تقرير `inspect-device.sh`.
4. ادفع التعديل إلى GitHub، وسيقوم **GitHub Actions** ببناء الـ `.bin` والتحقق من حجمه تلقائياً.

---

## 5. إرشادات التفليش الآمن (للعميل / الفني)

1. **تحقق من سلامة الملف (SHA256)** قبل التفليش باستخدام `TuwfanWrt-SHA256SUMS.txt`.
2. **اختيار الملف الصحيح:**
   - إذا كان الجهاز يعمل بسوفت المصنع الأصلي (Stock OEM): استخدم ملف **`*factory.bin`** (إن وُجد لهذا الموديل).
   - إذا كان الجهاز يعمل بالفعل بـ OpenWrt: استخدم ملف **`*sysupgrade.bin`** مع **عدم تحديد** خيار Keep Settings عند أول تثبيت لـ TuwfanWrt.
3. **استخدم كابل Ethernet مباشر** وتأكد من استقرار الكهرباء (UPS إن أمكن) طوال فترة التفليش (2–3 دقائق).
4. بعد إعادة التشغيل:
   - افتح المتصفح على **`http://192.168.88.1`** (أو اتصل بشبكة `Tuwfan.wrt-2.4G` / `Tuwfan.wrt-5G`).
   - تحقق من ظهور الجهاز تلقائياً في **`WinBox -> IP -> Neighbors`** باسم `TuwfanWrt`.
   - ادخل إلى **الإعداد السريع (Quick Setup)** لاختيار وضع التشغيل وتفعيل كلمة مرور WPA2.
