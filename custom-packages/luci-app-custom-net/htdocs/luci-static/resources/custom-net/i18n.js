'use strict';
'require baseclass';

var STRINGS = {
	ar: {
		brandSub: 'نظام إدارة شبكات WISP المخصص المتوافق مع MikroTik',
		navDashboard: 'لوحة التحكم',
		navWizard: 'الإعداد السريع',
		navAlignment: 'توجيه الأنتينا',
		navClients: 'المتصلون',
		navTools: 'أدوات الشبكة',
		navMikrotik: 'MikroTik والخدمات',
		langToggle: 'English',
		themeDark: 'داكن',
		themeLight: 'فاتح',
		openWifiWarning: 'تنبيه أمني: شبكة الواي فاي الافتراضية مفتوحة حالياً للتثبيت السريع. يُنصح بتفعيل حماية WPA2 من "الإعداد السريع" بعد انتهاء التوجيه.',
		sysStatus: 'حالة الجهاز',
		boardModel: 'الموديل / اللوحة',
		firmwareVer: 'إصدار النظام',
		uptime: 'مدة التشغيل',
		cpuLoad: 'ضغط المعالج',
		ramUsage: 'الذاكرة (RAM)',
		lanIp: 'عنوان الإدارة (LAN IP)',
		operatingMode: 'وضع التشغيل',
		mikrotikNeighbors: 'الظهور في WinBox',
		active: 'مفعّل',
		inactive: 'متوقف',
		radiosTitle: 'بطاقات الواي فاي النشطة',
		band24: 'تردد 2.4GHz',
		band5: 'تردد 5GHz',
		channel: 'القناة',
		txPower: 'قوة البث',
		security: 'الحماية',
		openSec: 'مفتوحة (بدون كلمة مرور)',
		wpa2Sec: 'محمية (WPA2-PSK)',
		connectedCount: 'المتصلون الآن',
		quickActions: 'إجراءات سريعة',
		openWizard: 'فتح معالج الإعداد السريع',
		openAlignment: 'أداة توجيه الأنتينا الحية',
		openScan: 'فحص الترددات (Site Survey)',
		wizardTitle: 'معالج الإعداد السريع (Quick Setup Wizard)',
		wizardSubtitle: 'اختر وضع التشغيل المناسب واضبط الـ VLAN والواي فاي بضغطة زر مع حماية التراجع التلقائي.',
		modeApWds: 'إرسال (AP Bridge + WDS)',
		modeApWdsDesc: 'نقطة بث رئيسية مع WDS لتمرير الماكات الحقيقية للمستخدمين مباشرة إلى سيرفر MikroTik.',
		modeStaWds: 'استقبال شفاف (Station + WDS)',
		modeStaWdsDesc: 'استقبال الإشارة وربطها جسر (Bridge) مع تمرير ماكات الأجهزة المتصلة بدون NAT.',
		modeStaRouter: 'استقبال راوتر (Station Router)',
		modeStaRouterDesc: 'استقبال الإشارة مع تفعيل NAT و DHCP محلي لعزل شبكة العميل.',
		wifiSettings: 'إعدادات الواي فاي',
		bandSelect: 'نطاق التردد',
		bandBoth: 'كلا الترددين (2.4G + 5G)',
		ssid24Label: 'اسم شبكة 2.4GHz',
		ssid5Label: 'اسم شبكة 5GHz',
		channelWidth: 'عرض القناة',
		securityMode: 'نوع الحماية',
		wifiPassword: 'كلمة مرور الواي فاي (8 أحرف فأكثر)',
		wdsTransparent: 'تفعيل WDS (تمرير الماكات الحقيقية لـ MikroTik)',
		vlanNetworkSettings: 'إعدادات VLAN وعنوان الإدارة',
		enableVlan: 'تفعيل VLAN Tagging',
		vlanId: 'رقم VLAN (من 1 إلى 4094)',
		mgmtIp: 'عنوان IP للإدارة',
		gatewayIp: 'البوابة الافتراضية (MikroTik Gateway)',
		applySafe: 'تطبيق الإعدادات (مع تراجع تلقائي 90 ثانية)',
		rollbackNotice: 'حماية ذكية: إذا انقطع وصولك للجهاز بعد التطبيق لمدة 90 ثانية، سيتراجع النظام تلقائياً للإعدادات السابقة لتفادي قفل الجهاز.',
		alignmentTitle: 'أداة توجيه الأنتينا الحية (Live Signal & Alignment)',
		selectRadio: 'اختر البطاقة / التردد',
		signalStrength: 'قوة الإشارة',
		noiseFloor: 'مستوى التشويش (Noise)',
		snrLabel: 'نسبة الإشارة للتشويش (SNR)',
		linkQuality: 'جودة الاتصال (CCQ)',
		txRate: 'سرعة الإرسال (TX)',
		rxRate: 'سرعة الاستقبال (RX)',
		remoteBssid: 'نقطة الربط (BSSID)',
		beepToggle: 'صوت التوجيه (Audio Beep)',
		pauseLive: 'إيقاف مؤقت',
		resumeLive: 'استئناف مباشر',
		sigExcellent: 'ممتازة — توجيه مثالي',
		sigGood: 'جيدة جداً — مستقرة',
		sigFair: 'متوسطة — تحتاج تحسين',
		sigPoor: 'ضعيفة — أعد توجيه الأنتينا',
		clientsTitle: 'الأجهزة المتصلة (Connected Clients)',
		searchClients: 'ابحث بالماك أو الـ IP أو الاسم...',
		colMac: 'عنوان MAC',
		colIp: 'عنوان IP / الاسم',
		colBand: 'التردد',
		colSignal: 'الإشارة',
		colRates: 'TX / RX',
		colTraffic: 'الاستهلاك',
		colTime: 'المدة',
		colAction: 'إجراء',
		kickBtn: 'فصل',
		noClients: 'لا توجد أجهزة متصلة حالياً.',
		toolsTitle: 'أدوات فحص الشبكة السريعة',
		pingTab: 'فحص Ping',
		traceTab: 'تتبع المسار Traceroute',
		scanTab: 'فحص الترددات (Site Survey)',
		targetHost: 'العنوان المستهدف (IP / Host)',
		pingCount: 'عدد الحزم',
		runPing: 'تشغيل Ping',
		runTrace: 'تشغيل Traceroute',
		runScan: 'بدء المسح الآن',
		scanSsid: 'اسم الشبكة (SSID)',
		scanBssid: 'BSSID',
		scanChannel: 'القناة',
		scanSignal: 'الإشارة',
		scanEnc: 'التشفير',
		scanUse: 'اختيار للربط',
		mikrotikTitle: 'التكامل مع MikroTik وخدمات الإدارة',
		mndpLabel: 'بث MNDP الخفيف (WinBox IP → Neighbors)',
		mndpDesc: 'يُظهر الجهاز تلقائياً في WinBox حتى على أجهزة فلاش 8MB.',
		lldpLabel: 'خدمة LLDP / CDP (للأجهزة 16MB+)',
		lldpDesc: 'بروتوكول اكتشاف قياسي للشبكات والمحولات (Switches).',
		identityLabel: 'اسم الهوية في WinBox (System Identity)',
		watchdogSection: 'المراقب التلقائي (Ping Watchdog / Watchcat)',
		watchdogEnable: 'تفعيل إعادة التشغيل التلقائي عند انقطاع الـ Ping',
		watchdogTarget: 'عنوان سيرفر MikroTik المستهدف',
		watchdogPeriod: 'المدة قبل إعادة التشغيل (مثال: 5m)',
		watchdogPingInterval: 'فترة فحص الـ Ping (مثال: 30s)',
		snmpSection: 'المراقبة والإدارة المركزية (SNMP & SSH)',
		snmpEnable: 'تفعيل SNMP (mini_snmpd)',
		snmpCommunity: 'كلمة مرور SNMP للقراءة فقط (Community)',
		sshPort: 'منفذ SSH الآمن',
		saveMikrotik: 'حفظ وتطبيق إعدادات MikroTik',
		savedSuccess: 'تم حفظ وتطبيق الإعدادات بنجاح.',
		applyError: 'حدث خطأ أثناء تطبيق الإعدادات: '
	},
	en: {
		brandSub: 'Custom WISP Firmware Built for MikroTik Integration',
		navDashboard: 'Dashboard',
		navWizard: 'Quick Setup',
		navAlignment: 'Signal Alignment',
		navClients: 'Clients',
		navTools: 'Network Tools',
		navMikrotik: 'MikroTik & Services',
		langToggle: 'العربية',
		themeDark: 'Dark',
		themeLight: 'Light',
		openWifiWarning: 'Security Notice: Default Wi-Fi is currently OPEN for quick field setup. Enable WPA2 security in Quick Setup once installation is complete.',
		sysStatus: 'System Overview',
		boardModel: 'Board / Model',
		firmwareVer: 'Firmware Version',
		uptime: 'Uptime',
		cpuLoad: 'CPU Load',
		ramUsage: 'RAM Usage',
		lanIp: 'Management LAN IP',
		operatingMode: 'Operating Mode',
		mikrotikNeighbors: 'WinBox Neighbors',
		active: 'Active',
		inactive: 'Disabled',
		radiosTitle: 'Active Wireless Radios',
		band24: '2.4GHz Radio',
		band5: '5GHz Radio',
		channel: 'Channel',
		txPower: 'TX Power',
		security: 'Security',
		openSec: 'Open (No Password)',
		wpa2Sec: 'Protected (WPA2-PSK)',
		connectedCount: 'Connected Clients',
		quickActions: 'Quick Actions',
		openWizard: 'Open Quick Setup Wizard',
		openAlignment: 'Live Antenna Alignment',
		openScan: 'Frequency Site Survey',
		wizardTitle: 'Quick Setup Wizard',
		wizardSubtitle: 'Select operating mode, configure Wi-Fi & VLAN in one step with safe automatic rollback.',
		modeApWds: 'Access Point (AP Bridge + WDS)',
		modeApWdsDesc: 'Main AP bridge with 4-address WDS passing real client MACs directly to MikroTik.',
		modeStaWds: 'Transparent Station (Client + WDS)',
		modeStaWdsDesc: 'Bridge client passing downstream MAC addresses cleanly without double NAT.',
		modeStaRouter: 'Router Station (Client + NAT)',
		modeStaRouterDesc: 'Wireless WAN client with local NAT and isolated customer LAN DHCP.',
		wifiSettings: 'Wireless Settings',
		bandSelect: 'Radio Band',
		bandBoth: 'Dual Band (2.4G + 5G)',
		ssid24Label: '2.4GHz SSID',
		ssid5Label: '5GHz SSID',
		channelWidth: 'Channel Width',
		securityMode: 'Security Mode',
		wifiPassword: 'Wi-Fi Password (min 8 chars)',
		wdsTransparent: 'Enable WDS (Transparent MAC forwarding to MikroTik)',
		vlanNetworkSettings: 'VLAN & Management Network',
		enableVlan: 'Enable VLAN Tagging',
		vlanId: 'VLAN ID (1 - 4094)',
		mgmtIp: 'Management IP',
		gatewayIp: 'Default Gateway (MikroTik)',
		applySafe: 'Apply Settings (90s Safe Rollback)',
		rollbackNotice: 'Safe Apply: If connectivity is lost for 90 seconds after applying, settings automatically revert to prevent rooftop lockouts.',
		alignmentTitle: 'Live Antenna Signal & Alignment Tool',
		selectRadio: 'Select Radio / Interface',
		signalStrength: 'Signal Strength',
		noiseFloor: 'Noise Floor',
		snrLabel: 'Signal-to-Noise (SNR)',
		linkQuality: 'Link Quality (CCQ)',
		txRate: 'TX Bitrate',
		rxRate: 'RX Bitrate',
		remoteBssid: 'Connected BSSID',
		beepToggle: 'Audio Alignment Beep',
		pauseLive: 'Pause Live',
		resumeLive: 'Resume Live',
		sigExcellent: 'Excellent — Optimal Alignment',
		sigGood: 'Good — Stable Link',
		sigFair: 'Fair — Needs Fine Tuning',
		sigPoor: 'Poor — Re-align Antenna',
		clientsTitle: 'Connected Clients',
		searchClients: 'Search by MAC, IP, or Hostname...',
		colMac: 'MAC Address',
		colIp: 'IP / Hostname',
		colBand: 'Band',
		colSignal: 'Signal',
		colRates: 'TX / RX',
		colTraffic: 'Traffic',
		colTime: 'Connected',
		colAction: 'Action',
		kickBtn: 'Kick',
		noClients: 'No clients currently connected.',
		toolsTitle: 'Quick Network Diagnostics',
		pingTab: 'Ping',
		traceTab: 'Traceroute',
		scanTab: 'Site Survey Scanner',
		targetHost: 'Target IP / Hostname',
		pingCount: 'Packet Count',
		runPing: 'Run Ping',
		runTrace: 'Run Traceroute',
		runScan: 'Scan Frequencies',
		scanSsid: 'SSID',
		scanBssid: 'BSSID',
		scanChannel: 'Channel',
		scanSignal: 'Signal',
		scanEnc: 'Encryption',
		scanUse: 'Select AP',
		mikrotikTitle: 'MikroTik Integration & Management Services',
		mndpLabel: 'Lightweight MNDP Beacon (WinBox IP → Neighbors)',
		mndpDesc: 'Makes this device appear automatically in WinBox even on 8MB flash devices.',
		lldpLabel: 'LLDP / CDP Daemon (16MB+ devices)',
		lldpDesc: 'Standard neighbor discovery for switches and routers.',
		identityLabel: 'WinBox System Identity',
		watchdogSection: 'Auto Reboot Watchdog (Watchcat)',
		watchdogEnable: 'Reboot automatically when MikroTik Ping fails',
		watchdogTarget: 'MikroTik Target IP',
		watchdogPeriod: 'Offline Timeout Before Reboot (e.g. 5m)',
		watchdogPingInterval: 'Ping Check Interval (e.g. 30s)',
		snmpSection: 'Central Monitoring & Access (SNMP & SSH)',
		snmpEnable: 'Enable SNMP (mini_snmpd)',
		snmpCommunity: 'SNMP Read-Only Community',
		sshPort: 'SSH Port',
		saveMikrotik: 'Save & Apply MikroTik Settings',
		savedSuccess: 'Settings saved and applied successfully.',
		applyError: 'Failed to apply settings: '
	}
};

return baseclass.extend({
	getLang: function() {
		try {
			return window.localStorage.getItem('tuwfan_lang') || 'ar';
		} catch (e) {
			return 'ar';
		}
	},

	setLang: function(lang) {
		try {
			window.localStorage.setItem('tuwfan_lang', lang);
		} catch (e) {}
	},

	getTheme: function() {
		try {
			return window.localStorage.getItem('tuwfan_theme') || 'dark';
		} catch (e) {
			return 'dark';
		}
	},

	setTheme: function(theme) {
		try {
			window.localStorage.setItem('tuwfan_theme', theme);
		} catch (e) {}
	},

	t: function(key) {
		var lang = this.getLang();
		return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
	},

	signalMeta: function(dbm) {
		var val = Number(dbm);
		if (isNaN(val) || val === 0) {
			return { pct: 0, textCls: 'tw-sig-poor', fillCls: 'tw-fill-poor', badgeCls: 'tw-badge-danger', label: this.t('sigPoor') };
		}
		var pct = Math.max(0, Math.min(100, Math.round(((val + 95) / 55) * 100)));
		if (val >= -58) {
			return { pct: pct, textCls: 'tw-sig-excellent', fillCls: 'tw-fill-excellent', badgeCls: 'tw-badge-success', label: this.t('sigExcellent') };
		}
		if (val >= -68) {
			return { pct: pct, textCls: 'tw-sig-good', fillCls: 'tw-fill-good', badgeCls: 'tw-badge-info', label: this.t('sigGood') };
		}
		if (val >= -77) {
			return { pct: pct, textCls: 'tw-sig-fair', fillCls: 'tw-fill-fair', badgeCls: 'tw-badge-warn', label: this.t('sigFair') };
		}
		return { pct: pct, textCls: 'tw-sig-poor', fillCls: 'tw-fill-poor', badgeCls: 'tw-badge-danger', label: this.t('sigPoor') };
	},

	formatBytes: function(bytes) {
		var n = Number(bytes) || 0;
		var units = ['B', 'KB', 'MB', 'GB', 'TB'];
		var i = 0;
		while (n >= 1024 && i < units.length - 1) {
			n /= 1024;
			i++;
		}
		return n.toFixed(i === 0 ? 0 : 1) + ' ' + units[i];
	},

	formatUptime: function(sec) {
		var s = parseInt(sec, 10) || 0;
		var d = Math.floor(s / 86400);
		var h = Math.floor((s % 86400) / 3600);
		var m = Math.floor((s % 3600) / 60);
		var out = [];
		if (d > 0) out.push(d + 'd');
		if (h > 0 || d > 0) out.push(h + 'h');
		out.push(m + 'm');
		return out.join(' ');
	},

	ensureStyles: function() {
		if (document.getElementById('tuwfan-theme-css')) return;
		var link = document.createElement('link');
		link.id = 'tuwfan-theme-css';
		link.rel = 'stylesheet';
		link.href = L.resource('custom-net/theme.css');
		document.head.appendChild(link);
	},

	renderShell: function(activeKey, bodyNode, subtitleBadge) {
		var self = this;
		this.ensureStyles();

		var lang = this.getLang();
		var theme = this.getTheme();
		var navItems = [
			{ key: 'dashboard', label: this.t('navDashboard'), href: L.url('admin/tuwfan/dashboard') },
			{ key: 'wizard',    label: this.t('navWizard'),    href: L.url('admin/tuwfan/wizard') },
			{ key: 'alignment', label: this.t('navAlignment'), href: L.url('admin/tuwfan/alignment') },
			{ key: 'clients',   label: this.t('navClients'),   href: L.url('admin/tuwfan/clients') },
			{ key: 'tools',     label: this.t('navTools'),     href: L.url('admin/tuwfan/tools') },
			{ key: 'mikrotik',  label: this.t('navMikrotik'),  href: L.url('admin/tuwfan/mikrotik') }
		];

		var root = E('div', {
			'class': 'tw-app',
			'dir': lang === 'ar' ? 'rtl' : 'ltr',
			'data-theme': theme
		}, [
			E('header', { 'class': 'tw-header' }, [
				E('div', { 'class': 'tw-brand' }, [
					E('img', {
						'class': 'tw-brand-logo',
						'src': L.resource('custom-net/logo.svg'),
						'alt': 'TuwfanWrt'
					}),
					E('div', {}, [
						E('h1', { 'class': 'tw-brand-title' }, 'TuwfanWrt'),
						E('p', { 'class': 'tw-brand-sub' }, this.t('brandSub'))
					])
				]),
				E('div', { 'class': 'tw-header-actions' }, [
					subtitleBadge ? E('span', { 'class': 'tw-badge tw-badge-info tw-mono' }, subtitleBadge) : '',
					E('button', {
						'type': 'button',
						'class': 'tw-btn tw-btn-sm',
						'click': function() {
							self.setLang(lang === 'ar' ? 'en' : 'ar');
							window.location.reload();
						}
					}, this.t('langToggle')),
					E('button', {
						'type': 'button',
						'class': 'tw-btn tw-btn-sm',
						'click': function() {
							var next = theme === 'dark' ? 'light' : 'dark';
							self.setTheme(next);
							root.setAttribute('data-theme', next);
							theme = next;
							this.textContent = next === 'dark' ? self.t('themeLight') : self.t('themeDark');
						}
					}, theme === 'dark' ? this.t('themeLight') : this.t('themeDark'))
				])
			]),
			E('nav', { 'class': 'tw-nav' }, navItems.map(function(item) {
				return E('a', {
					'class': 'tw-nav-item' + (item.key === activeKey ? ' active' : ''),
					'href': item.href
				}, item.label);
			})),
			bodyNode
		]);

		return root;
	}
});
