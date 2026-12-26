'use strict';
'require view';
'require rpc';
'require poll';
'require custom-net.i18n as tw';

var callOverview = rpc.declare({
	object: 'customnet',
	method: 'overview',
	expect: {}
});

var callBoard = rpc.declare({
	object: 'system',
	method: 'board',
	expect: {}
});

var callSysInfo = rpc.declare({
	object: 'system',
	method: 'info',
	expect: {}
});

return view.extend({
	handleSave: null,
	handleSaveApply: null,
	handleReset: null,

	load: function() {
		return Promise.all([
			callOverview().catch(function() { return {}; }),
			callBoard().catch(function() { return {}; }),
			callSysInfo().catch(function() { return {}; })
		]);
	},

	renderBody: function(ov, board, info) {
		var mem = info.memory || {};
		var memTotal = mem.total || 1;
		var memUsed = memTotal - (mem.free || 0) - (mem.buffered || 0) - (mem.cached || 0);
		var memPct = Math.max(0, Math.min(100, Math.round((memUsed / memTotal) * 100)));
		var load1 = (info.load && info.load[0]) ? (info.load[0] / 65536).toFixed(2) : '0.00';

		var radios = Array.isArray(ov.radios) ? ov.radios : [];
		var hasOpenWifi = radios.some(function(r) {
			return !r.encryption || r.encryption === 'none' || r.encryption === 'open';
		});

		var container = E('div', {});

		if (hasOpenWifi) {
			container.appendChild(E('div', { 'class': 'tw-alert tw-alert-warn' }, [
				E('strong', {}, '⚠'),
				E('div', {}, [
					E('div', {}, tw.t('openWifiWarning')),
					E('div', { 'class': 'tw-mt' }, [
						E('a', { 'class': 'tw-btn tw-btn-primary tw-btn-sm', 'href': L.url('admin/tuwfan/wizard') }, tw.t('openWizard'))
					])
				])
			]));
		}

		// Top KPI cards
		container.appendChild(E('div', { 'class': 'tw-grid tw-grid-4 tw-mb' }, [
			E('div', { 'class': 'tw-card' }, [
				E('div', { 'class': 'tw-stat-label' }, tw.t('lanIp')),
				E('div', { 'class': 'tw-stat-value tw-mono' }, ov.lan_ip || '192.168.88.1'),
				E('div', { 'class': 'tw-stat-sub' }, tw.t('operatingMode') + ': ' + (ov.mode || 'AP Bridge + WDS'))
			]),
			E('div', { 'class': 'tw-card' }, [
				E('div', { 'class': 'tw-stat-label' }, tw.t('connectedCount')),
				E('div', { 'class': 'tw-stat-value' }, String(ov.client_count || 0)),
				E('div', { 'class': 'tw-stat-sub' }, tw.t('uptime') + ': ' + tw.formatUptime(info.uptime || 0))
			]),
			E('div', { 'class': 'tw-card' }, [
				E('div', { 'class': 'tw-stat-label' }, tw.t('ramUsage')),
				E('div', { 'class': 'tw-stat-value' }, memPct + '%'),
				E('div', { 'class': 'tw-progress' }, [
					E('span', { 'style': 'width:' + memPct + '%' })
				]),
				E('div', { 'class': 'tw-stat-sub' }, tw.t('cpuLoad') + ': ' + load1)
			]),
			E('div', { 'class': 'tw-card' }, [
				E('div', { 'class': 'tw-stat-label' }, tw.t('mikrotikNeighbors')),
				E('div', { 'class': 'tw-stat-value' }, [
					E('span', { 'class': 'tw-badge ' + (ov.mndp_active !== false ? 'tw-badge-success' : 'tw-badge-warn') },
						ov.mndp_active !== false ? tw.t('active') : tw.t('inactive'))
				]),
				E('div', { 'class': 'tw-stat-sub' }, 'MNDP / LLDP · SNMP · Watchdog')
			])
		]));

		// Active Radios + System Info
		var radioCards = radios.length ? radios.map(function(r) {
			var isOpen = !r.encryption || r.encryption === 'none' || r.encryption === 'open';
			return E('div', { 'class': 'tw-toggle-row tw-mb' }, [
				E('div', {}, [
					E('div', { 'style': 'font-weight:700' }, r.ssid || (r.band === '5G' ? 'Tuwfan.wrt-5G' : 'Tuwfan.wrt-2.4G')),
					E('div', { 'class': 'tw-stat-sub' },
						(r.band === '5G' ? tw.t('band5') : tw.t('band24')) +
						' · ' + tw.t('channel') + ' ' + (r.channel || 'Auto') +
						' · ' + (r.txpower || 20) + ' dBm')
				]),
				E('span', { 'class': 'tw-badge ' + (isOpen ? 'tw-badge-warn' : 'tw-badge-success') },
					isOpen ? tw.t('openSec') : tw.t('wpa2Sec'))
			]);
		}) : [
			E('div', { 'class': 'tw-stat-sub' }, 'Tuwfan.wrt-2.4G / Tuwfan.wrt-5G')
		];

		container.appendChild(E('div', { 'class': 'tw-grid tw-grid-2' }, [
			E('div', { 'class': 'tw-card' }, [
				E('div', { 'class': 'tw-card-header' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('radiosTitle')),
					E('a', { 'class': 'tw-btn tw-btn-sm', 'href': L.url('admin/tuwfan/alignment') }, tw.t('openAlignment'))
				]),
				E('div', {}, radioCards)
			]),
			E('div', { 'class': 'tw-card' }, [
				E('div', { 'class': 'tw-card-header' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('sysStatus')),
					E('span', { 'class': 'tw-badge tw-badge-info tw-mono' }, 'v' + (ov.tuwfan_version || '1.0.0'))
				]),
				E('div', { 'class': 'tw-toggle-row tw-mb' }, [
					E('span', { 'class': 'tw-label' }, tw.t('boardModel')),
					E('span', { 'class': 'tw-mono' }, board.model || board.board_name || 'OpenWrt Device')
				]),
				E('div', { 'class': 'tw-toggle-row tw-mb' }, [
					E('span', { 'class': 'tw-label' }, tw.t('firmwareVer')),
					E('span', { 'class': 'tw-mono' }, (board.release && board.release.description) || 'TuwfanWrt (OpenWrt 23.05.5)')
				]),
				E('div', { 'class': 'tw-flex tw-mt' }, [
					E('a', { 'class': 'tw-btn tw-btn-primary', 'href': L.url('admin/tuwfan/wizard') }, tw.t('openWizard')),
					E('a', { 'class': 'tw-btn', 'href': L.url('admin/tuwfan/tools') }, tw.t('openScan'))
				])
			])
		]));

		return container;
	},

	render: function(data) {
		var self = this;
		var ov = data[0] || {};
		var board = data[1] || {};
		var info = data[2] || {};

		var bodySlot = E('div', {}, [ this.renderBody(ov, board, info) ]);

		poll.add(function() {
			return Promise.all([
				callOverview().catch(function() { return ov; }),
				callBoard().catch(function() { return board; }),
				callSysInfo().catch(function() { return info; })
			]).then(function(res) {
				bodySlot.innerHTML = '';
				bodySlot.appendChild(self.renderBody(res[0], res[1], res[2]));
			});
		}, 5);

		return tw.renderShell('dashboard', bodySlot, board.hostname || 'TuwfanWrt');
	}
});
