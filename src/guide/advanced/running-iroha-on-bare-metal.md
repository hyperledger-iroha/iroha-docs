# Running Iroha on Bare Metal

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

Use this workflow when you want to run peers directly on hosts instead of
through Docker Compose. Kagami writes matching genesis, peer configs, client
config, and start/stop scripts.

## 1. Build the Binaries

From the upstream Iroha workspace:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

This produces:

- `target/release/iroha3d` for the peer daemon
- `target/release/iroha` for the CLI
- `target/release/kagami` for key, genesis, localnet, and network generation

## 2. Generate a Local Network

Generate a four-peer Iroha 3 localnet:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

The output directory must be new or empty. It then contains the generated
`genesis.json`, `genesis.signed.nrt`, one `peerN.toml` file per peer,
`client.toml`, helper scripts, and a generated `README.md` with exact commands for
that bundle. Each peer's keys and state are in `nodes/peerN/`.

Peer `0` serves Torii on port 8080 and P2P on port 1337. Each following peer uses
the next port. Use `--base-api-port` and `--base-p2p-port` to change them.

::: tip

`kagami localnet up` creates and starts a four-validator network that Kagami
manages for you. It keeps the ledger between runs. Use
`kagami localnet status`, `logs`, and `down` to operate it, and
`kagami localnet reset <NAME>` to retire it.

:::

## 3. Start Peers

For a generated disposable localnet, use the generated script:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Set `IROHAD_BIN` to choose the `iroha3d` binary that the script starts. Each peer
writes its log to `peerN.log`.

If you need to wire each peer into a process manager such as systemd, start each
one with `iroha3d --config <file>`. Keep each peer's configuration file, private
keys, storage directory, and ports separate.

## 4. Operate the Network

Use the generated client config:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Stop the generated localnet with:

```bash
bash ./localnet/stop.sh
```

## 5. Run Peers on Separate Hosts

A localnet keeps every key on one machine, so use it only for development. For
separate hosts, run `kagami node init` on each one and `kagami network create`
once. No private key leaves its host. Follow
[Create the First Validators](/guide/configure/peer-management.md#create-the-first-validators).

The first start of a new network needs one extra flag:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Leave the flag out of the systemd unit. Every later start uses only:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Production Notes

- Generate fresh private keys for production and store them outside the
  repository.
- Give every peer the same `network.toml` and signed genesis file, so that they
  agree on the validators and their proofs of possession.
- Run `iroha3d --config <file> --check-config` before every start with a changed
  file.
- Exclude the consensus safety records (`kura-sumeragi-records` in the state
  directory) from backups. A restored old record could let a validator vote
  twice.
- Bind listener addresses to host-local interfaces only when the peer should
  not be reachable from other machines.
- Use a reverse proxy or firewall for Torii exposure, basic auth, TLS, and rate
  limiting.
- Do not edit genesis or the validator list on one peer. They are fixed for the
  life of the network.

For containerized local development, use the [Launch Iroha 3](../../get-started/launch-iroha.md)
Docker Compose workflow.
