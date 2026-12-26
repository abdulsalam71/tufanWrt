'use strict';
'require view';
'require rpc';
'require custom-net.i18n as tw';

var callPing = rpc.declare({
	object: 'customnet',
	method: 'ping',
	params: [ 'host', 'count' ],
	expect: {}
});

var callTraceroute = rpc.declare({
	object: 'customnet',
	method: 'traceroute',
	params: [ 'host' ],
	expect: {}
});

var callScan = rpc.declare({
	object: 'customnet',
	method: 'scan',
	params: [ 'device' ],
	expect: { results: [] }
});

return view.extend({
	handleSave: null,
	handleSaveApply: null,
	handleReset: null,

	render: function() {
		var hostInput = E('input', { 'class': 'tw-input tw-mono', 'type': 'text', 'value': '192.168.88.254' });
		var countInput = E('input', { 'class': 'tw-input tw-mono', 'type': 'number', 'min': '1', 'max': '20', 'value': '4', 'style': 'max-width:110px' });
		var consoleEl = E('pre', { 'class': 'tw-console tw-mt' }, 'Ready — TuwfanWrt Diagnostics');

		var pingBtn = E('button', {
			'type': 'button',
			'class': 'tw-btn tw-btn-primary',
			'click': function() {
				pingBtn.disabled = true;
				consoleEl.textContent = 'Pinging ' + hostInput.value + ' ...';
				callPing(hostInput.value.trim(), parseInt(countInput.value, 10) || 4).then(function(res) {
					pingBtn.disabled = false;
					consoleEl.textContent = (res && res.output) || 'No output';
				}).catch(function(err) {
					pingBtn.disabled = false;
					consoleEl.textContent = 'Error: ' + err.message;
				});
			}
		}, tw.t('runPing'));

		var traceBtn = E('button', {
			'type': 'button',
			'class': 'tw-btn',
			'click': function() {
				traceBtn.disabled = true;
				consoleEl.textContent = 'Tracing route to ' + hostInput.value + ' ...';
				callTraceroute(hostInput.value.trim()).then(function(res) {
					traceBtn.disabled = false;
					consoleEl.textContent = (res && res.output) || 'No output';
				}).catch(function(err) {
					traceBtn.disabled = false;
					consoleEl.textContent = 'Error: ' + err.message;
				});
			}
		}, tw.t('runTrace'));

		var scanDev = E('select', { 'class': 'tw-select', 'style': 'max-width:180px' }, [
			E('option', { 'value': 'radio0' }, '2.4GHz (radio0)'),
			E('option', { 'value': 'radio1' }, '5GHz (radio1)')
		]);
		var scanBody = E('tbody', {});
		var scanBtn = E('button', {
			'type': 'button',
			'class': 'tw-btn tw-btn-primary',
			'click': function() {
				scanBtn.disabled = true;
				scanBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:18px">Scanning...</td></tr>';
				callScan(scanDev.value).then(function(list) {
					scanBtn.disabled = false;
					scanBody.innerHTML = '';
					var rows = Array.isArray(list) ? list : [];
					if (!rows.length) {
						scanBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:18px">No APs found</td></tr>';
						return;
					}
					rows.sort(function(a, b) { return (b.signal || -99) - (a.signal || -99); });
					rows.forEach(function(ap) {
						var meta = tw.signalMeta(ap.signal);
						scanBody.appendChild(E('tr', {}, [
							E('td', { 'style': 'font-weight:700' }, ap.ssid || '<Hidden>'),
							E('td', { 'class': 'tw-mono' }, ap.bssid || '-'),
							E('td', { 'class': 'tw-mono' }, String(ap.channel || '-')),
							E('td', {}, E('span', { 'class': 'tw-badge ' + meta.badgeCls + ' tw-mono' }, (ap.signal || -99) + ' dBm')),
							E('td', {}, ap.encryption || 'Open')
						]));
					});
				}).catch(function(err) {
					scanBtn.disabled = false;
					scanBody.innerHTML = '<tr><td colspan="5">' + err.message + '</td></tr>';
				});
			}
		}, tw.t('runScan'));

		var body = E('div', {}, [
			E('div', { 'class': 'tw-card tw-mb' }, [
				E('div', { 'class': 'tw-card-header' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('pingTab') + ' & ' + tw.t('traceTab'))
				]),
				E('div', { 'class': 'tw-flex' }, [
					E('div', { 'class': 'tw-field', 'style': 'flex:1;min-width:200px' }, [
						E('label', { 'class': 'tw-label' }, tw.t('targetHost')),
						hostInput
					]),
					E('div', { 'class': 'tw-field' }, [
						E('label', { 'class': 'tw-label' }, tw.t('pingCount')),
						countInput
					]),
					E('div', { 'class': 'tw-flex', 'style': 'margin-top:22px' }, [ pingBtn, traceBtn ])
				]),
				consoleEl
			]),
			E('div', { 'class': 'tw-card' }, [
				E('div', { 'class': 'tw-card-header' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('scanTab')),
					E('div', { 'class': 'tw-flex' }, [ scanDev, scanBtn ])
				]),
				E('div', { 'class': 'tw-table-wrap' }, [
					E('table', { 'class': 'tw-table' }, [
						E('thead', {}, [
							E('tr', {}, [
								E('th', {}, tw.t('scanSsid')),
								E('th', {}, tw.t('scanBssid')),
								E('th', {}, tw.t('scanChannel')),
								E('th', {}, tw.t('scanSignal')),
								E('th', {}, tw.t('scanEnc'))
							])
						]),
						scanBody
					])
				])
			])
		]);

		return tw.renderShell('tools', body, 'Diagnostics');
	}
});
