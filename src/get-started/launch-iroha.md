# Launch Iroha 3

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

This page starts a disposable four-validator Iroha 3 network on your machine. At the end you have a running ledger, a funded client account, and a client config that every other tutorial on this site can use.

You need the binaries from [Install Iroha 3](/get-started/install-iroha.md) on your `PATH`. Run the commands from the root of the Iroha checkout.

There are three ways to run the network:

| Way | Choose it when |
| --- | --- |
| [Generated bundle](#_1-generate-a-local-multi-peer-network) | you want fixed ports, readable configs, and scripts you control |
| [Managed network](#managed-network) | you want a network with one command and do not care where its files live |
| [Docker kit](#docker-kit) | you want a tested download for a Linux VM that also checks recovery after one validator stops |

The other pages use the generated bundle, because its paths and ports are predictable.

## 1. Generate a Local Multi-Peer Network

Generate the configs and genesis for four validators:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

The peer count must be 4, 7, 10, or another `3f + 1` value up to 31. The output directory must be new or empty. It contains:

| Path | Contents |
| --- | --- |
| `client.toml` | the funded client account; it pays fees in XOR (`xor#universal`), can register accounts, and can deploy contracts |
| `peer0.toml` to `peer3.toml` | validator configs |
| `nodes/peerN/secrets/`, `nodes/peerN/state/` | each validator's private keys and stored ledger |
| `genesis.json`, `genesis.signed.nrt` | the genesis manifest and the signed genesis block |
| `genesis.expected_hash` | the network ID that clients and peers must match |
| `runtime/operator-signer.key` | the key for operator-only diagnostics |
| `start.sh`, `stop.sh` | scripts that start and stop the validators |

::: warning
The directory holds private keys. Keep it out of version control and do not reuse these keys on another network.
:::

For a native local smoke test, start the generated peers directly:

```bash
bash ./localnet/start.sh
```

The script uses the `iroha3d` that was built with Kagami. Set `IROHAD_BIN` to use another binary. Each validator writes its log to `./localnet/peerN.log`.

The default generated stack exposes:

- peer P2P ports `1337` to `1340`
- Torii HTTP ports `8080` to `8083`
- a ready-made client config at `./localnet/client.toml`

## 2. Verify That the Network Is Up

Check the status endpoint on the first peer:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` is the ledger height, `peers` counts the connected peers, and `queue_size` counts the transactions that are waiting. Validators do not create empty blocks, so a height that stays the same on an idle network is normal.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Wait for `Ready` before sending a transaction. [Troubleshooting →](/help/overview.md)

To read only the ledger height, use:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

You can immediately point the CLI at the bundled client config:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

A new network already contains the `universal.universal` domain. Send a transaction to confirm that the validators agree on a new block:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

The command waits until the transaction is applied, then prints its receipt.

::: tip
Leave the network running for the CLI tutorial. Stop it when you finish.

[Operate Iroha 3 via CLI](/get-started/operate-iroha-via-cli.md)
:::

## Other ways to run Iroha {#other-options}

### Managed Network

`kagami localnet up` creates the keys and genesis, starts four validators, and returns when all four have committed a test transaction:

```bash
kagami localnet up
kagami localnet status
```

The output includes the network's `account` and `client config`. Pass that path to the `iroha` client:

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` prints the same path again later. The files live in a private directory outside your project, one store for each Git repository or Musubi workspace. `down` stops the validators and keeps the ledger, so the next `up` continues where you stopped. `kagami localnet reset local` retires that ledger, and `kagami localnet logs --peer 0 --follow` prints a validator's log.

Add `--with-storage` when you create a network that also needs local storage and a package registry, for example `kagami localnet up registry --with-storage`.

### Docker Compose

On Linux with Compose v2, a helper script uses the published image to prepare a separate four-validator project:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

The client config is `$HOME/iroha-compose/localnet/client.toml`, and the ports are the same as above. Stop the native network first if it is running.

To write a Compose file for a bundle you already generated, use `kagami docker` with an image from the same Iroha revision:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

The containers mount `localnet/nodes/`, so the container user must own those files. The helper script sets this up for you; with the manual command you must do it yourself.

### Four-Validator Docker Kit {#docker-kit}

Run four Iroha 3 validators on one Linux VM to test a private integration. You will submit a signed transaction, stop one validator, and check that the other three commit another transaction. This creates a standalone permissioned ledger, not a data space. A data space is always attached to SORA Nexus and is provisioned there separately.

#### Prepare the VM

Use Linux x86_64 with Docker Engine, Buildx, Compose v2, Python 3.8 or later, and `unzip`. Your account needs Docker access. The first build needs outbound HTTPS access to GitHub, Docker Hub, Debian package mirrors and crates.io.

We built and tested the kit on a VM with six vCPUs and 32 GiB RAM using a few synthetic transactions. Size storage for your own workload and retention period. Use one copy of the kit per Docker engine and keep loopback ports 18080–18083 available.

[Download the four-validator kit](/downloads/iroha-trade-poc.zip). It includes the launcher, a locked dependency list and two patches. The kit builds its validator and client from Iroha commit `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb`, and each validator runs that commit's `irohad` daemon. This build is separate from commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, which the [`iroha3d` reference](/reference/iroha3d-cli.md) and the rest of this site document. From the directory containing the download, verify and unpack it.

```sh
echo '0fe5b372afa026073a0fc0d09b26f8bcc24c86c034da6e018d7c726d37aa3b35  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### Start and verify all four validators

```sh
python3 poc.py up
python3 poc.py verify
```

The first start builds the image and generates the chain ID, keys and signed genesis on your VM. Each validator has its own persistent volume. The verification signs a test transaction and waits for all four validators to report three connected peers and the same new block hash. The genesis includes sample accounts. Use synthetic data and keep the APIs on loopback.

To read the first validator's status from the VM, request JSON explicitly.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### Test a validator failure

```sh
python3 poc.py failover
```

The test stops one validator, submits a new transaction and checks the committed block hash on the three survivors. It then restarts the fourth validator and waits for it to reach the same block. Loss of the VM stops all four validators. To test loss of any one physical host, place one validator on each of four independent hosts.

#### Stop and resume

```sh
python3 poc.py down
python3 poc.py up
```

Run both commands from the same extracted directory. Keep its `state/` directory and the four Docker volumes together so the restarted validators can open the same ledger. If startup stalls, run `python3 poc.py logs` there.

### SORA Nexus Profile {#_3-nexus-profile}

A local network created with `kagami localnet` is a plain developer network. To test SORA Nexus behavior, such as its lanes and proof-of-stake validators, generate a SORA Nexus bundle instead:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

It uses the same file names as the bundle above, so `./nexus/client.toml` is its client config. It also uses the same default ports. Stop the other network first, or choose other ports with `--base-api-port` and `--base-p2p-port`.

`defaults/nexus/config.toml` in the source tree is an example for operators. It names key files and a genesis hash that you must provide, so it does not start on its own. To prepare a peer for an existing SORA Nexus network, use `kagami wizard`; see [Connect to SORA Nexus data spaces](/get-started/sora-nexus-dataspaces.md).

## Stop the Local Network {#_4-stop-the-local-network}

For a native generated localnet:

```bash
bash ./localnet/stop.sh
```

For the Compose project:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

Both keep the ledger. Start the network again with the same command as before. To begin with an empty ledger, delete the directory and generate a new one.

**Managed Network**

```bash
kagami localnet down
```

## Try the public endpoint

An application can read the SORA Nexus universal data space on Taira without running a ledger VM. From a workstation with `curl` and `jq`, try this read-only testnet request.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

The response reports the queried node's connected peers, committed blocks, approved transactions and queued transactions. For deployment planning, see [Network Deployment](/guide/best-practices/network-deployment.md).
