'use strict';
'require view';
'require rpc';
'require poll';
'require ui';
'require custom-net.i18n as tw';

var callClients = rpc.declare({
	object: 'customnet',
	method: 'clients',
	expect: { clients: [] }
});

var callKick = rpc.declare({
	object: 'customnet',
	method: 'kick_client',
	params: [ 'device', 'mac' ],
	expect: {}
});

return view.extend({
	handleSave: null,
	handleSaveApply: null,
	handleReset: null,

	load: function() {
		return callClients().catch(function() { return []; });
	},

	render: function(initialClients) {
		var allClients = Array.isArray(initialClients) ? initialClients : [];
		var filterText = '';

		var countBadge = E('span', { 'class': 'tw-badge tw-badge-info' }, '0');
		var searchInput = E('input', {
			'class': 'tw-input',
			'style': 'max-width:300px',
			'type': 'search',
			'placeholder': tw.t('searchClients')
		});
		var tbody = E('tbody', {});

		function renderRows() {
			var q = filterText.toLowerCase();
			var filtered = allClients.filter(function(c) {
				if (!q) return true;
				return ((c.mac || '') + ' ' + (c.ip || '') + ' ' + (c.hostname || '')).toLowerCase().indexOf(q) !== -1;
			});

			countBadge.textContent = String(filtered.length);
			tbody.innerHTML = '';

			if (!filtered.length) {
				tbody.appendChild(E('tr', {}, [
					E('td', { 'colspan': '8', 'style': 'text-align:center;color:var(--tw-text-muted);padding:24px' }, tw.t('noClients'))
				]));
				return;
			}

			filtered.forEach(function(c) {
				var meta = tw.signalMeta(c.signal);
				tbody.appendChild(E('tr', {}, [
					E('td', { 'class': 'tw-mono' }, c.mac || '-'),
					E('td', {}, [
						E('div', { 'class': 'tw-mono' }, c.ip || '-'),
						c.hostname ? E('div', { 'class': 'tw-stat-sub' }, c.hostname) : ''
					]),
					E('td', {}, E('span', { 'class': 'tw-badge tw-badge-info' }, c.band || '2.4G')),
					E('td', {}, E('span', { 'class': 'tw-badge ' + meta.badgeCls + ' tw-mono' }, (c.signal || 0) + ' dBm')),
					E('td', { 'class': 'tw-mono' }, (c.tx_rate || 0) + ' / ' + (c.rx_rate || 0) + ' Mbps'),
					E('td', { 'class': 'tw-mono' }, '↓ ' + tw.formatBytes(c.rx_bytes) + ' · ↑ ' + tw.formatBytes(c.tx_bytes)),
					E('td', { 'class': 'tw-mono' }, tw.formatUptime(c.connected_time || 0)),
					E('td', {}, E('button', {
						'type': 'button',
						'class': 'tw-btn tw-btn-danger tw-btn-sm',
						'click': function() {
							callKick(c.device || 'wlan0', c.mac).then(function() {
								ui.addNotification(null, E('p', {}, 'Disconnected ' + c.mac), 'info');
							});
						}
					}, tw.t('kickBtn')))
				]));
			});
		}

		searchInput.addEventListener('input', function() {
			filterText = searchInput.value.trim();
			renderRows();
		});

		renderRows();

		poll.add(function() {
			return callClients().then(function(list) {
				allClients = Array.isArray(list) ? list : [];
				renderRows();
			}).catch(function() {});
		}, 4);

		var body = E('div', { 'class': 'tw-card' }, [
			E('div', { 'class': 'tw-card-header' }, [
				E('div', { 'class': 'tw-flex' }, [
					E('h2', { 'class': 'tw-card-title' }, tw.t('clientsTitle')),
					countBadge
				]),
				searchInput
			]),
			E('div', { 'class': 'tw-table-wrap' }, [
				E('table', { 'class': 'tw-table' }, [
					E('thead', {}, [
						E('tr', {}, [
							E('th', {}, tw.t('colMac')),
							E('th', {}, tw.t('colIp')),
							E('th', {}, tw.t('colBand')),
							E('th', {}, tw.t('colSignal')),
							E('th', {}, tw.t('colRates')),
							E('th', {}, tw.t('colTraffic')),
							E('th', {}, tw.t('colTime')),
							E('th', {}, tw.t('colAction'))
						])
					]),
					tbody
				])
			])
		]);

		return tw.renderShell('clients', body, 'Live');
	}
});
