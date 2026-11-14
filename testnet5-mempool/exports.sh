# Database password, generated once per install and kept in the app's data directory
TESTNET5_MEMPOOL_DATA_ROOT="${EXPORTS_APP_DATA_DIR:-${EXPORTS_APP_DIR}/data}"
TESTNET5_MEMPOOL_ENV_FILE="${TESTNET5_MEMPOOL_DATA_ROOT}/.env"
if [[ ! -f "${TESTNET5_MEMPOOL_ENV_FILE}" ]]; then
	mkdir -p "${TESTNET5_MEMPOOL_DATA_ROOT}"
	(
		umask 077
		echo "export APP_TESTNET5_MEMPOOL_DB_PASS='$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')'" > "${TESTNET5_MEMPOOL_ENV_FILE}"
	)
fi

. "${TESTNET5_MEMPOOL_ENV_FILE}"
