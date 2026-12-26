'use strict';
'require view';
'require rpc';
'require custom-net.i18n as tw';

var callMkStatus = rpc.declare({
	object: 'customnet',
	method: 'mikrotik_status',
	expect: {}
});

var callMkApply = rpc.declare({
	object: 'customnet',
	method: 'mikrotik_apply',
	params: [
		'identity', 'mndp_enabled', 'lldp_enabled',
		'watchdog_enabled', 'watchdog_target', 'watchdog_period', 'watchdog_ping_period',
		'snmp_enabled', 'snmp_community', 'ssh_port'
	],
	expect: {}
});

return view.extend({
	handleSave: null,
	handleSaveApply: null,
	handleReset: null,

	load: function() {
		return callMkStatus().catch(function() {
			return {
				identity: 'TuwfanWrt',
				mndp_enabled: true,
				lldp_enabled: true,
				watchdog_enabled: true,
				watchdog_target: '192.168.88.254',
				watchdog_period: '5m',
				watchdog_ping_period: '30s',
				snmp_enabled: true,
				snmp_community: 'tuwfan_ro',
				ssh_port: 22
			};
		});
	},

	render: function(cfg) {
		var statusBox = E('div', {});

		var idInput = E('input', { 'class': 'tw-input', 'type': 'text', 'value': cfg.identity || 'TuwfanWrt' });
		var mndpChk = E('input', { 'type': 'checkbox', 'checked': cfg.mndp_enabled !== false ? 'checked' : null });
		var lldpChk = E('input', { 'type': 'checkbox', 'checked': cfg.lldp_enabled ? 'checked' : null });

		var wdChk = E('input', { 'type': 'checkbox', 'checked': cfg.watchdog_enabled !== false ? 'checked' : null });
		var wdTarget = E('input', { 'class': 'tw-input tw-mono', 'type': 'text', 'value': cfg.watchdog_target || '192.168.88.254' });
		var wdPeriod = E('input', { 'class': 'tw-input tw-mono', 'type': 'text', 'value': cfg.watchdog_period || '5m' });
		var wdInterval = E('input', { 'class': 'tw-input tw-mono', 'type': 'text', 'value': cfg.watchdog_ping_period || '30s' });

		var snmpChk = E('input', { 'type': 'checkbox', 'checked': cfg.snmp_enabled !== false ? 'checked' : null });
		var snmpComm = E('input', { 'class': 'tw-input tw-mono', 'type': 'text', 'value': cfg.snmp_community || 'tuwfan_ro' });
		var sshPort = E('input', { 'class': 'tw-input tw-mono', 'type': 'number', 'min': '1', 'max': '65535', 'value': String(cfg.ssh_port || 22) });

		var saveBtn = E('button', {
			'type': 'button',
			'class': 'tw-btn tw-btn-primary',
			'click': function() {
				saveBtn.disabled = true;
				statusBox.innerHTML = '';
				callMkApply(
					idInput.value.trim(),
					mndpChk.checked ? 1 : 0,
					lldpChk.checked ? 1 : 0,
					wdChk.checked ? 1 : 0,
					wdTarget.value.trim(),
					wdPeriod.value.trim(),
					wdInterval.value.trim(),
					snmpChk.checked ? 1 : 0,
					snmpComm.value.trim(),
					parseInt(sshPort.value, 10) || 22
				).then(function(res) {
					saveBtn.disabled = false;
					if (res && res.error) {
						statusBox.appendChild(E('div', { 'class': 'tw-alert tw-alert-warn' }, tw.t('applyError') + res.error));
					} else {
						statusBox.appendChild(E('div', { 'class': 'tw-alert tw-alert-success' }, tw.t('savedSuccess')));
					}
				}).catch(function(err) {
					saveBtn.disabled = false;
					statusBox.appendChild(E('div', { 'class': 'tw-alert tw-alert-warn' }, tw.t('applyError') + err.message));
				});
			}
		}, tw.t('saveMikrotik'));

		var body = E('div', {}, [
			E('div', { 'class': 'tw-card tw-mb' }, [
				E('div', { 'class': 'tw-card-header' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('mikrotikTitle'))
				]),
				E('div', { 'class': 'tw-field tw-mb', 'style': 'max-width:360px' }, [
					E('label', { 'class': 'tw-label' }, tw.t('identityLabel')),
					idInput
				]),
				E('div', { 'class': 'tw-grid tw-grid-2' }, [
					E('div', { 'class': 'tw-toggle-row' }, [
						E('div', {}, [
							E('div', { 'style': 'font-weight:700' }, tw.t('mndpLabel')),
							E('div', { 'class': 'tw-stat-sub' }, tw.t('mndpDesc'))
						]),
						E('label', { 'class': 'tw-switch' }, [ mndpChk, E('span', { 'class': 'tw-slider' }) ])
					]),
					E('div', { 'class': 'tw-toggle-row' }, [
						E('div', {}, [
							E('div', { 'style': 'font-weight:700' }, tw.t('lldpLabel')),
							E('div', { 'class': 'tw-stat-sub' }, tw.t('lldpDesc'))
						]),
						E('label', { 'class': 'tw-switch' }, [ lldpChk, E('span', { 'class': 'tw-slider' }) ])
					])
				])
			]),
			E('div', { 'class': 'tw-grid tw-grid-2 tw-mb' }, [
				E('div', { 'class': 'tw-card' }, [
					E('div', { 'class': 'tw-card-header' }, [
						E('h2', { 'class': 'tw-card-title' }, tw.t('watchdogSection'))
					]),
					E('div', { 'class': 'tw-toggle-row tw-mb' }, [
						E('span', {}, tw.t('watchdogEnable')),
						E('label', { 'class': 'tw-switch' }, [ wdChk, E('span', { 'class': 'tw-slider' }) ])
					]),
					E('div', { 'class': 'tw-form-grid' }, [
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('watchdogTarget')), wdTarget ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('watchdogPeriod')), wdPeriod ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('watchdogPingInterval')), wdInterval ])
					])
				]),
				E('div', { 'class': 'tw-card' }, [
					E('div', { 'class': 'tw-card-header' }, [
						E('h2', { 'class': 'tw-card-title' }, tw.t('snmpSection'))
					]),
					E('div', { 'class': 'tw-toggle-row tw-mb' }, [
						E('span', {}, tw.t('snmpEnable')),
						E('label', { 'class': 'tw-switch' }, [ snmpChk, E('span', { 'class': 'tw-slider' }) ])
					]),
					E('div', { 'class': 'tw-form-grid' }, [
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('snmpCommunity')), snmpComm ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('sshPort')), sshPort ])
					])
				])
			]),
			statusBox,
			E('div', { 'class': 'tw-flex' }, [ saveBtn ])
		]);

		return tw.renderShell('mikrotik', body, 'MikroTik');
	}
});
