'use strict';
'require view';
'require rpc';
'require ui';
'require custom-net.i18n as tw';

var callWizardGet = rpc.declare({
	object: 'customnet',
	method: 'wizard_get',
	expect: {}
});

var callWizardApply = rpc.declare({
	object: 'customnet',
	method: 'wizard_apply',
	params: [
		'mode', 'band', 'ssid24', 'ssid5', 'encryption', 'key',
		'wds', 'vlan_enabled', 'vlan_id', 'lan_ip', 'gateway'
	],
	expect: {}
});

return view.extend({
	handleSave: null,
	handleSaveApply: null,
	handleReset: null,

	load: function() {
		return callWizardGet().catch(function() {
			return {
				mode: 'ap_wds',
				band: 'both',
				ssid24: 'Tuwfan.wrt-2.4G',
				ssid5: 'Tuwfan.wrt-5G',
				encryption: 'none',
				key: '',
				wds: true,
				vlan_enabled: false,
				vlan_id: 100,
				lan_ip: '192.168.88.1',
				gateway: '192.168.88.254'
			};
		});
	},

	render: function(cfg) {
		var state = {
			mode: cfg.mode || 'ap_wds',
			band: cfg.band || 'both',
			ssid24: cfg.ssid24 || 'Tuwfan.wrt-2.4G',
			ssid5: cfg.ssid5 || 'Tuwfan.wrt-5G',
			encryption: cfg.encryption || 'none',
			key: cfg.key || '',
			wds: cfg.wds !== false,
			vlan_enabled: !!cfg.vlan_enabled,
			vlan_id: cfg.vlan_id || 100,
			lan_ip: cfg.lan_ip || '192.168.88.1',
			gateway: cfg.gateway || '192.168.88.254'
		};

		var statusBox = E('div', {});
		var modeCards = {};
		var modes = [
			{ id: 'ap_wds', title: tw.t('modeApWds'), desc: tw.t('modeApWdsDesc') },
			{ id: 'sta_wds', title: tw.t('modeStaWds'), desc: tw.t('modeStaWdsDesc') },
			{ id: 'sta_router', title: tw.t('modeStaRouter'), desc: tw.t('modeStaRouterDesc') }
		];

		function selectMode(id) {
			state.mode = id;
			Object.keys(modeCards).forEach(function(k) {
				modeCards[k].classList.toggle('selected', k === id);
			});
			wdsInput.checked = (id !== 'sta_router');
			state.wds = wdsInput.checked;
		}

		var modeGrid = E('div', { 'class': 'tw-mode-grid' }, modes.map(function(m) {
			var card = E('div', {
				'class': 'tw-mode-card' + (state.mode === m.id ? ' selected' : ''),
				'click': function() { selectMode(m.id); }
			}, [
				E('div', { 'class': 'tw-mode-title' }, m.title),
				E('p', { 'class': 'tw-mode-desc' }, m.desc)
			]);
			modeCards[m.id] = card;
			return card;
		}));

		var bandSelect = E('select', { 'class': 'tw-select' }, [
			E('option', { 'value': 'both', 'selected': state.band === 'both' ? 'selected' : null }, tw.t('bandBoth')),
			E('option', { 'value': '2g', 'selected': state.band === '2g' ? 'selected' : null }, tw.t('band24')),
			E('option', { 'value': '5g', 'selected': state.band === '5g' ? 'selected' : null }, tw.t('band5'))
		]);

		var ssid24Input = E('input', { 'class': 'tw-input', 'type': 'text', 'value': state.ssid24 });
		var ssid5Input = E('input', { 'class': 'tw-input', 'type': 'text', 'value': state.ssid5 });

		var secSelect = E('select', { 'class': 'tw-select' }, [
			E('option', { 'value': 'none', 'selected': state.encryption === 'none' ? 'selected' : null }, tw.t('openSec')),
			E('option', { 'value': 'psk2', 'selected': state.encryption === 'psk2' ? 'selected' : null }, tw.t('wpa2Sec'))
		]);

		var keyInput = E('input', {
			'class': 'tw-input',
			'type': 'password',
			'value': state.key,
			'placeholder': '••••••••',
			'disabled': state.encryption === 'none' ? 'disabled' : null
		});

		secSelect.addEventListener('change', function() {
			keyInput.disabled = (secSelect.value === 'none');
		});

		var wdsInput = E('input', { 'type': 'checkbox', 'checked': state.wds ? 'checked' : null });
		var vlanInput = E('input', { 'type': 'checkbox', 'checked': state.vlan_enabled ? 'checked' : null });
		var vlanIdInput = E('input', {
			'class': 'tw-input tw-mono',
			'type': 'number',
			'min': '1',
			'max': '4094',
			'value': String(state.vlan_id),
			'disabled': state.vlan_enabled ? null : 'disabled'
		});
		vlanInput.addEventListener('change', function() {
			vlanIdInput.disabled = !vlanInput.checked;
		});

		var ipInput = E('input', { 'class': 'tw-input tw-mono', 'type': 'text', 'value': state.lan_ip });
		var gwInput = E('input', { 'class': 'tw-input tw-mono', 'type': 'text', 'value': state.gateway });

		var applyBtn = E('button', {
			'type': 'button',
			'class': 'tw-btn tw-btn-primary',
			'click': function() {
				if (secSelect.value === 'psk2' && keyInput.value.length < 8) {
					ui.addNotification(null, E('p', {}, tw.t('wifiPassword')), 'warning');
					return;
				}
				applyBtn.disabled = true;
				statusBox.innerHTML = '';

				callWizardApply(
					state.mode,
					bandSelect.value,
					ssid24Input.value.trim(),
					ssid5Input.value.trim(),
					secSelect.value,
					keyInput.value,
					wdsInput.checked ? 1 : 0,
					vlanInput.checked ? 1 : 0,
					parseInt(vlanIdInput.value, 10) || 100,
					ipInput.value.trim(),
					gwInput.value.trim()
				).then(function(res) {
					applyBtn.disabled = false;
					if (res && res.error) {
						statusBox.appendChild(E('div', { 'class': 'tw-alert tw-alert-warn' }, tw.t('applyError') + res.error));
					} else {
						statusBox.appendChild(E('div', { 'class': 'tw-alert tw-alert-success' }, tw.t('savedSuccess')));
					}
				}).catch(function(err) {
					applyBtn.disabled = false;
					statusBox.appendChild(E('div', { 'class': 'tw-alert tw-alert-warn' }, tw.t('applyError') + err.message));
				});
			}
		}, tw.t('applySafe'));

		var body = E('div', {}, [
			E('div', { 'class': 'tw-card tw-mb' }, [
				E('div', { 'class': 'tw-card-header' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('wizardTitle'))
				]),
				E('p', { 'class': 'tw-stat-sub tw-mb' }, tw.t('wizardSubtitle')),
				modeGrid
			]),
			E('div', { 'class': 'tw-grid tw-grid-2 tw-mb' }, [
				E('div', { 'class': 'tw-card' }, [
					E('div', { 'class': 'tw-card-header' }, [
						E('h2', { 'class': 'tw-card-title' }, tw.t('wifiSettings'))
					]),
					E('div', { 'class': 'tw-form-grid' }, [
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('bandSelect')), bandSelect ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('securityMode')), secSelect ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('ssid24Label')), ssid24Input ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('ssid5Label')), ssid5Input ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('wifiPassword')), keyInput ])
					]),
					E('div', { 'class': 'tw-toggle-row tw-mt' }, [
						E('span', {}, tw.t('wdsTransparent')),
						E('label', { 'class': 'tw-switch' }, [ wdsInput, E('span', { 'class': 'tw-slider' }) ])
					])
				]),
				E('div', { 'class': 'tw-card' }, [
					E('div', { 'class': 'tw-card-header' }, [
						E('h2', { 'class': 'tw-card-title' }, tw.t('vlanNetworkSettings'))
					]),
					E('div', { 'class': 'tw-toggle-row tw-mb' }, [
						E('span', {}, tw.t('enableVlan')),
						E('label', { 'class': 'tw-switch' }, [ vlanInput, E('span', { 'class': 'tw-slider' }) ])
					]),
					E('div', { 'class': 'tw-form-grid' }, [
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('vlanId')), vlanIdInput ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('mgmtIp')), ipInput ]),
						E('div', { 'class': 'tw-field' }, [ E('label', { 'class': 'tw-label' }, tw.t('gatewayIp')), gwInput ])
					])
				])
			]),
			E('div', { 'class': 'tw-alert tw-alert-info' }, [
				E('strong', {}, '🛡'),
				E('div', {}, tw.t('rollbackNotice'))
			]),
			statusBox,
			E('div', { 'class': 'tw-flex' }, [ applyBtn ])
		]);

		return tw.renderShell('wizard', body, 'Wizard');
	}
});
