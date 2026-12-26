'use strict';
'require view';
'require rpc';
'require poll';
'require custom-net.i18n as tw';

var callAlignment = rpc.declare({
	object: 'customnet',
	method: 'alignment',
	params: [ 'device' ],
	expect: {}
});

return view.extend({
	handleSave: null,
	handleSaveApply: null,
	handleReset: null,

	load: function() {
		return callAlignment('').catch(function() {
			return {
				devices: [ 'wlan0' ],
				device: 'wlan0',
				signal: -62,
				noise: -95,
				quality: 78,
				tx_rate: 144.4,
				rx_rate: 130.0,
				channel: 6,
				frequency: 2437,
				bssid: '00:00:00:00:00:00'
			};
		});
	},

	playBeep: function(dbm) {
		try {
			var AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return;
			if (!this._audioCtx) this._audioCtx = new AudioCtx();
			var osc = this._audioCtx.createOscillator();
			var gain = this._audioCtx.createGain();
			var norm = Math.max(0, Math.min(1, (Number(dbm) + 95) / 55));
			osc.frequency.value = 320 + Math.round(norm * 880);
			gain.gain.value = 0.08;
			osc.connect(gain);
			gain.connect(this._audioCtx.destination);
			osc.start();
			osc.stop(this._audioCtx.currentTime + 0.09);
		} catch (e) {}
	},

	render: function(initial) {
		var self = this;
		var paused = false;
		var beepEnabled = false;
		var selectedDev = initial.device || '';

		var devSelect = E('select', { 'class': 'tw-select', 'style': 'max-width:220px' },
			(initial.devices && initial.devices.length ? initial.devices : [ 'wlan0' ]).map(function(d) {
				return E('option', { 'value': d, 'selected': d === selectedDev ? 'selected' : null }, d);
			})
		);
		devSelect.addEventListener('change', function() {
			selectedDev = devSelect.value;
		});

		var beepBtn = E('button', {
			'type': 'button',
			'class': 'tw-btn tw-btn-sm',
			'click': function() {
				beepEnabled = !beepEnabled;
				beepBtn.classList.toggle('tw-btn-primary', beepEnabled);
			}
		}, '🔊 ' + tw.t('beepToggle'));

		var pauseBtn = E('button', {
			'type': 'button',
			'class': 'tw-btn tw-btn-sm',
			'click': function() {
				paused = !paused;
				pauseBtn.textContent = paused ? tw.t('resumeLive') : tw.t('pauseLive');
			}
		}, tw.t('pauseLive'));

		var dbmEl = E('div', { 'class': 'tw-signal-dbm' }, '-- dBm');
		var labelEl = E('span', { 'class': 'tw-badge tw-badge-info' }, '...');
		var barFill = E('div', { 'class': 'tw-signal-bar-fill', 'style': 'width:0%' });
		var noiseEl = E('div', { 'class': 'tw-stat-value tw-mono' }, '--');
		var snrEl = E('div', { 'class': 'tw-stat-value tw-mono' }, '--');
		var ccqEl = E('div', { 'class': 'tw-stat-value tw-mono' }, '--');
		var txEl = E('div', { 'class': 'tw-stat-value tw-mono' }, '--');
		var rxEl = E('div', { 'class': 'tw-stat-value tw-mono' }, '--');
		var metaEl = E('div', { 'class': 'tw-stat-sub tw-mono' }, '');

		function updateUI(d) {
			var sig = Number(d.signal) || -95;
			var noise = Number(d.noise) || -95;
			var snr = sig - noise;
			var meta = tw.signalMeta(sig);

			dbmEl.textContent = sig + ' dBm';
			dbmEl.className = 'tw-signal-dbm ' + meta.textCls;
			labelEl.textContent = meta.label;
			labelEl.className = 'tw-badge ' + meta.badgeCls;
			barFill.style.width = meta.pct + '%';
			barFill.className = 'tw-signal-bar-fill ' + meta.fillCls;

			noiseEl.textContent = noise + ' dBm';
			snrEl.textContent = (snr >= 0 ? '+' : '') + snr + ' dB';
			ccqEl.textContent = (d.quality || meta.pct) + '%';
			txEl.textContent = (d.tx_rate || 0) + ' Mbps';
			rxEl.textContent = (d.rx_rate || 0) + ' Mbps';
			metaEl.textContent = tw.t('channel') + ' ' + (d.channel || '-') +
				' (' + (d.frequency || '-') + ' MHz) · ' + tw.t('remoteBssid') + ': ' + (d.bssid || 'N/A');

			if (beepEnabled && !paused) {
				self.playBeep(sig);
			}
		}

		updateUI(initial);

		poll.add(function() {
			if (paused) return;
			return callAlignment(selectedDev).then(function(res) {
				if (res) updateUI(res);
			}).catch(function() {});
		}, 1.5);

		var body = E('div', {}, [
			E('div', { 'class': 'tw-card tw-mb' }, [
				E('div', { 'class': 'tw-card-header' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('alignmentTitle')),
					E('div', { 'class': 'tw-flex' }, [ devSelect, beepBtn, pauseBtn ])
				]),
				E('div', { 'class': 'tw-signal-hero' }, [
					E('div', { 'class': 'tw-stat-label' }, tw.t('signalStrength')),
					dbmEl,
					E('div', { 'class': 'tw-mt' }, [ labelEl ]),
					E('div', { 'class': 'tw-signal-bar-track' }, [ barFill ]),
					metaEl
				]),
				E('div', { 'class': 'tw-grid tw-grid-4' }, [
					E('div', { 'class': 'tw-card' }, [ E('div', { 'class': 'tw-stat-label' }, tw.t('snrLabel')), snrEl ]),
					E('div', { 'class': 'tw-card' }, [ E('div', { 'class': 'tw-stat-label' }, tw.t('noiseFloor')), noiseEl ]),
					E('div', { 'class': 'tw-card' }, [ E('div', { 'class': 'tw-stat-label' }, tw.t('linkQuality')), ccqEl ]),
					E('div', { 'class': 'tw-card' }, [
						E('div', { 'class': 'tw-stat-label' }, tw.t('txRate') + ' / ' + tw.t('rxRate')),
						E('div', { 'class': 'tw-stat-sub tw-mono' }, [ txEl, E('span', {}, ' / '), rxEl ])
					])
				])
			])
		]);

		return tw.renderShell('alignment', body, 'Live 1.5s');
	}
});
