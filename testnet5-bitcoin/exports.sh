# Exported to this app and to apps that depend on it.

# Container reachable by name on Umbrel's shared app network
export APP_TESTNET5_BITCOIN_NODE_HOST="testnet5-bitcoin_bitcoind_1"

# PORTS
export APP_TESTNET5_BITCOIN_RPC_PORT="18352"
export APP_TESTNET5_BITCOIN_P2P_PORT="18353"
export APP_TESTNET5_BITCOIN_ZMQ_RAWBLOCK_PORT="28352"

# DATA DIR
TESTNET5_DATA_ROOT="${EXPORTS_APP_DATA_DIR:-${EXPORTS_APP_DIR}/data}"
export APP_TESTNET5_BITCOIN_DATA_DIR="${TESTNET5_DATA_ROOT}/bitcoin"

# RPC CREDENTIALS
# Generated once per install and kept in the app's data directory
TESTNET5_ENV_FILE="${TESTNET5_DATA_ROOT}/.env"
if [[ ! -f "${TESTNET5_ENV_FILE}" ]]; then
	TESTNET5_RPC_PASS="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
	mkdir -p "${TESTNET5_DATA_ROOT}"
	(
		umask 077
		echo "export APP_TESTNET5_BITCOIN_RPC_USER='umbrel'" > "${TESTNET5_ENV_FILE}"
		echo "export APP_TESTNET5_BITCOIN_RPC_PASS='${TESTNET5_RPC_PASS}'" >> "${TESTNET5_ENV_FILE}"
	)
fi

. "${TESTNET5_ENV_FILE}"
