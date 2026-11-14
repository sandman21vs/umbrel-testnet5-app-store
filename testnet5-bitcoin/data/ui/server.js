// Status page for the Bitcoin Testnet5 Umbrel app. No dependencies: Node's built-in http and fetch only.
const http = require('http');

const {RPC_HOST, RPC_PORT, RPC_USER, RPC_PASS, P2P_PORT, DEVICE_DOMAIN_NAME} = process.env;
const GENESIS = '00000000000008c1637e7d3252dc1c333d4546fd6fff6a474b200d674a91d497';

async function rpc(method, params = []) {
	const response = await fetch(`http://${RPC_HOST}:${RPC_PORT}/`, {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			authorization: 'Basic ' + Buffer.from(`${RPC_USER}:${RPC_PASS}`).toString('base64'),
		},
		body: JSON.stringify({jsonrpc: '1.0', id: 'ui', method, params}),
		signal: AbortSignal.timeout(8000),
	});
	const body = await response.json();
	if (body.error) throw new Error(body.error.message);
	return body.result;
}

async function status() {
	try {
		const [chain, network, mining, genesis] = await Promise.all([
			rpc('getblockchaininfo'),
			rpc('getnetworkinfo'),
			rpc('getmininginfo'),
			rpc('getblockhash', [0]),
		]);
		return {
			ok: true,
			chain: chain.chain,
			blocks: chain.blocks,
			headers: chain.headers,
			syncing: chain.initialblockdownload,
			progress: chain.verificationprogress,
			difficulty: chain.difficulty,
			networkHashps: mining.networkhashps,
			peers: network.connections,
			version: network.subversion,
			genesisOk: genesis === GENESIS,
		};
	} catch (error) {
		return {ok: false, error: String(error.message || error)};
	}
}

const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

function hashrate(value) {
	const units = ['H/s', 'kH/s', 'MH/s', 'GH/s', 'TH/s', 'PH/s', 'EH/s'];
	let index = 0;
	while (value >= 1000 && index < units.length - 1) {
		value /= 1000;
		index++;
	}
	return `${value.toFixed(2)} ${units[index]}`;
}

function page(s) {
	const row = (label, value) => `<tr><th>${esc(label)}</th><td>${value}</td></tr>`;
	const node = s.ok
		? [
				row('Chain', esc(s.chain) + (s.genesisOk ? '' : ' <b class="bad">(unexpected genesis block)</b>')),
				row('Status', s.syncing ? `Syncing (${(s.progress * 100).toFixed(1)}%)` : 'Synced'),
				row('Blocks', `${esc(s.blocks)} of ${esc(s.headers)} headers`),
				row('Peers', esc(s.peers)),
				row('Difficulty', esc(Math.round(s.difficulty).toLocaleString('en-US'))),
				row('Network hash rate', esc(hashrate(s.networkHashps))),
				row('Version', esc(s.version)),
		  ].join('')
		: row('Status', `<b class="bad">Node not reachable yet</b> (${esc(s.error)})`);

	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="15">
<title>Bitcoin Testnet5</title>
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
	<h1>Bitcoin Testnet5</h1>
	<p>Experimental test network (BIP 95). Coins have no value.</p>
	<section><h2>Node</h2><table>${node}</table></section>
	<section>
		<h2>Connect a wallet (Bitcoin Core RPC)</h2>
		<table>
			${row('Host', `<code>${esc(DEVICE_DOMAIN_NAME)}</code>`)}
			${row('RPC port', `<code>${esc(RPC_PORT)}</code>`)}
			${row('P2P port', `<code>${esc(P2P_PORT)}</code>`)}
			${row('RPC user', `<code>${esc(RPC_USER)}</code>`)}
			${row('RPC password', `<code>${esc(RPC_PASS)}</code>`)}
		</table>
	</section>
</main>
</body>
</html>`;
}

http
	.createServer(async (request, response) => {
		if (request.url === '/api/status') {
			response.writeHead(200, {'content-type': 'application/json'});
			response.end(JSON.stringify(await status()));
			return;
		}
		response.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'});
		response.end(page(await status()));
	})
	.listen(3000, '0.0.0.0');
