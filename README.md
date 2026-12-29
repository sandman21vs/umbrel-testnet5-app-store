# Testnet5 App Store for Umbrel

Run a Bitcoin **Testnet5** node and solo mine on it from your Umbrel, next to your regular Bitcoin apps.

Testnet5 is the test network proposed in [BIP 95](https://github.com/bitcoin/bips/blob/master/bip-0095.md). Its first block
was mined on 14 November 2026.

> **Experimental.** BIP 95 is still a draft and Bitcoin Core has not merged Testnet5 support, so these apps run software
> built from open pull requests. Network parameters can still change, which would require reinstalling. Testnet5 coins
> have no value.

## Apps

| App | What it does |
|---|---|
| **Bitcoin Testnet5** | Bitcoin Core on Testnet5, built from [bitcoin/bitcoin#35861](https://github.com/bitcoin/bitcoin/pull/35861). Shows sync status and RPC connection details. |
| **Public Pool Testnet5** | Solo mining pool for your own node, with the coinbase changes [BIP 54](https://github.com/bitcoin/bips/blob/master/bip-0054.md) requires on Testnet5. It also declares BIP 54 support when asking the node for work, which Bitcoin Core requires on Testnet5. |
| **Electrs Testnet5** | Electrum server for wallets. The unmodified Electrs 0.12 image from Umbrel, which reads the chain, genesis block included, from the node. |
| **Mempool Testnet5** | Block explorer and mempool visualizer, from [a mempool fork](https://github.com/sandman21vs/mempool/tree/testnet5) that adds Testnet5 as a network of its own. Needs Electrs Testnet5. |
| **Backup Station** | Not related to Testnet5: encrypted, scheduled backups of your servers (Immich, Nextcloud or any folder), kept on your Umbrel. From [sandman21vs/backup-station](https://github.com/sandman21vs/backup-station). |

## Install

1. In umbrelOS, open the **App Store**, click the **⋯** menu in the top right, and choose **Community App Stores**.
2. Paste `https://github.com/sandman21vs/umbrel-testnet5-app-store` and click **Add**.
3. Open the **Testnet5** store and install **Bitcoin Testnet5**. Wait until its page says **Synced**; the chain is small, so this takes minutes.
4. Install **Public Pool Testnet5** to mine, and **Electrs Testnet5** if you want to connect Electrum wallets.
5. Install **Mempool Testnet5** for a block explorer (it needs **Electrs Testnet5**).

## Mine

Point your miner at your Umbrel:

| Setting | Value |
|---|---|
| Stratum host | `umbrel.local` (or your Umbrel's IP address) |
| Stratum port | `2028` |
| Stratum user | a Testnet5 address, which starts with `tb1` |
| Password | anything |

A block reward can be spent only after 100 more blocks are mined on top of it.

## Wallet

Testnet5 uses the same address format as the older testnets, but a wallet has to know the network to connect to it.
[This Sparrow fork](https://github.com/sandman21vs/sparrow/tree/testnet5) adds Testnet5: start it with `-n testnet5`
and either:

- under **Settings > Server > Private Electrum**, enter your Umbrel's address and port `50051` with SSL off
  (needs **Electrs Testnet5**), or
- under **Settings > Server > Bitcoin Core**, enter the host, port `18352`, user and password shown on the
  **Bitcoin Testnet5** app page.

## Ports

| Port | Used for |
|---|---|
| 18352 | Bitcoin Core RPC |
| 18353 | Bitcoin Core P2P |
| 2028 | Stratum (mining) |
| 2029 | Public Pool web page |
| 50051 | Electrum server |
| 3066 | Mempool explorer (through the Umbrel app page) |
| 8050 | Backup Station web page (through the Umbrel app page) |

## Sources

- Bitcoin Core: [sandman21vs/bitcoin, branch testnet5](https://github.com/sandman21vs/bitcoin/tree/testnet5), the unmodified pull request commit
- Public Pool: [sandman21vs/public-pool, branch testnet5](https://github.com/sandman21vs/public-pool/tree/testnet5)
- Image builds: [sandman21vs/testnet5-docker](https://github.com/sandman21vs/testnet5-docker)
- Mempool: [sandman21vs/mempool, branch testnet5](https://github.com/sandman21vs/mempool/tree/testnet5)
- Electrs: [getumbrel/electrs](https://hub.docker.com/r/getumbrel/electrs) 0.12.0, unmodified
