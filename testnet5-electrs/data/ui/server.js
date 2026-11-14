// Status page for the Electrs Testnet5 Umbrel app. No dependencies: Node's built-in http and net only.
const http = require('http');
const net = require('net');

const {ELECTRS_HOST, ELECTRS_PORT, DEVICE_DOMAIN_NAME} = process.env;
const GENESIS = '00000000000008c1637e7d3252dc1c333d4546fd6fff6a474b200d674a91d497';

// One Electrum protocol session: server.features and the current tip
function electrum() {
	return new Promise((resolve, reject) => {
		const socket = net.connect(Number(ELECTRS_PORT), ELECTRS_HOST);
		const pending = new Map();
		let buffer = '';
		const done = (fn, value) => {
			socket.destroy();
			fn(value);
		};
		socket.setTimeout(8000, () => done(reject, new Error('timed out')));
		socket.on('error', (error) => done(reject, error));
		socket.on('data', (data) => {
			buffer += data;
			let newline;
			while ((newline = buffer.indexOf('\n')) >= 0) {
				const message = JSON.parse(buffer.slice(0, newline));
				buffer = buffer.slice(newline + 1);
				if (pending.has(message.id)) pending.get(message.id)(message);
			}
		});
		const call = (id, method, params = []) =>
			new Promise((ok) => {
				pending.set(id, ok);
				socket.write(JSON.stringify({jsonrpc: '2.0', id, method, params}) + '\n');
			});
		socket.on('connect', async () => {
			const features = await call(1, 'server.features');
			const tip = await call(2, 'blockchain.headers.subscribe');
			done(resolve, {features: features.result, tip: tip.result});
		});
	});
}

const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

async function page() {
	const row = (label, value) => `<tr><th>${esc(label)}</th><td>${value}</td></tr>`;
	let server;
	try {
		const {features, tip} = await electrum();
		server = [
			row('Status', 'Running'),
			row('Indexed height', esc(tip.height)),
			row('Genesis block', features.genesis_hash === GENESIS ? 'Testnet5' : `<b class="bad">unexpected: ${esc(features.genesis_hash)}</b>`),
			row('Version', esc(features.server_version)),
		].join('');
	} catch (error) {
		server = row('Status', `<b class="bad">Not ready yet</b> (indexing, or waiting for the node: ${esc(error.message)})`);
	}

	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="15">
<title>Electrs Testnet5</title>
<style>
	:root { color-scheme: light dark; --bg: #f6f6f4; --card: #fff; --text: #1c1c1a; --muted: #6b6b66; --line: #e3e3de; --bad: #b3261e; }
	@media (prefers-color-scheme: dark) { :root { --bg: #151514; --card: #1f1f1d; --text: #ecece8; --muted: #a0a09a; --line: #33332f; --bad: #ff8a80; } }
	body { margin: 0; padding: 24px 16px; background: var(--bg); color: var(--text); font: 15px/1.5 system-ui, sans-serif; }
	main { max-width: 640px; margin: 0 auto; }
	h1 { font-size: 22px; margin: 0 0 4px; }
	h2 { font-size: 15px; margin: 0 0 8px; }
	p { color: var(--muted); margin: 0 0 16px; }
	section { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
	table { width: 100%; border-collapse: collapse; }
	th, td { text-align: left; padding: 6px 0; border-top: 1px solid var(--line); vertical-align: top; }
	tr:first-child th, tr:first-child td { border-top: 0; }
	th { font-weight: 500; color: var(--muted); width: 42%; }
	td { word-break: break-all; font-variant-numeric: tabular-nums; }
	code { font: 13px ui-monospace, monospace; }
	.bad { color: var(--bad); }
</style>
</head>
<body>
<main>
	<h1>Electrs Testnet5</h1>
	<p>Electrum server for your Bitcoin Testnet5 node. Coins have no value.</p>
	<section><h2>Server</h2><table>${server}</table></section>
	<section>
		<h2>Connect a wallet (Electrum server)</h2>
		<table>
			${row('Host', `<code>${esc(DEVICE_DOMAIN_NAME)}</code>`)}
			${row('Port', `<code>${esc(ELECTRS_PORT)}</code>`)}
			${row('SSL', 'Off')}
		</table>
	</section>
</main>
</body>
</html>`;
}

http
	.createServer(async (request, response) => {
		response.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'});
		response.end(await page());
	})
	.listen(3000, '0.0.0.0');
