# Client Configuration

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

Iroha CLI and SDK clients use TOML configuration. The repository ships the
current default at `defaults/client.toml`; generated local networks also write a
matching `client.toml` into their output directory.

::: details Client configuration template

<<< @/snippets/client.template.toml

:::

## Build a client configuration

Choose a network and download a starting template. Replace placeholders on your own machine. Verify the chain and network identifiers with the operator. Keep the private key in a separate file.

<ClientTemplate />

## Core Fields

At minimum, a client configuration identifies the chain, the network, the Torii
endpoint, and the signing account:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` selects the chain to which submitted transactions belong.
- `network_id_file` names the `genesis.expected_hash` file that Kagami writes
  beside signed genesis. To write the value in the file itself, use
  `network_id = "hash:..."`. Set exactly one of the two. The network ID comes
  from the genesis block, so it tells apart two networks that share a chain ID.
- `network_id` is the genesis-derived network identity that every signed
  request binds. Configure exactly one of `network_id` or
  `network_id_file`; a node advertises the value at
  `GET /v1/accounts/capabilities`.
- `torii_url` points at the peer Torii HTTP API.
- `[account].chain_discriminant` selects the network prefix of
  [I105 account addresses](/reference/i105.md). For a public SORA network you can
  write `profile = "taira"` or `profile = "minamoto"` instead.
- `[account].public_key` and its private key sign transactions. Set exactly one
  of `private_key_file` and `private_key`. A key file must be a regular file that
  only its owner can read.

Unknown keys are rejected. An account ID has no domain, so `[account]` has no
`domain` field.

The account must already exist on-chain. For the default local network this is
handled by the bundled genesis manifest.

## Basic Authentication

The optional `[basic_auth]` section adds an HTTP `Authorization` header to
client requests. Iroha peers do not interpret these credentials directly; use
them when Torii is behind a reverse proxy such as Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Transaction Settings

Transaction behavior is configured with the `[transaction]` section:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` is the transaction lifetime in milliseconds.
- `status_timeout_ms` controls how long the client waits for transaction
  status.
- `nonce = true` asks the client to include a nonce so repeated transactions
  produce different hashes.

The values shown are the defaults. `time_to_live_ms` must be at least 1000, and
`status_timeout_ms` cannot be longer than `time_to_live_ms`.

The configuration does not say who pays transaction fees. With the CLI, choose
the payer on each command that submits a transaction, for example
`--fee-payer authority`.

## Environment Overrides

The SDK and the CLI read these variables. A variable that is set wins over the
file:

| Variable                                          | Field                                             |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN`                                           | `chain`                                           |
| `NETWORK_ID`                                      | `network_id`                                      |
| `TORII_URL`                                       | `torii_url`                                       |
| `ACCOUNT_PROFILE`                                 | `account.profile`                                 |
| `ACCOUNT_CHAIN_DISCRIMINANT`                      | `account.chain_discriminant`                      |
| `ACCOUNT_PUBLIC_KEY`                              | `account.public_key`                              |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect Queue Settings

The `iroha` CLI also reads an optional `[connect]` section for local queue state:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

The CLI uses this directory to inspect and export
[Iroha Connect](/cookbook/wallet-connect.md) queue diagnostics. The default is
`~/.iroha/connect`. The section belongs to the CLI: a program that loads the same
file with the Rust SDK must remove it first.

## Generating Configurations

For disposable local networks, prefer Kagami because it writes matching Iroha
3 configs, genesis, scripts, and a README:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Start the peers with `bash ./localnet/start.sh`, then use the generated
`./localnet/client.toml` with the CLI:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

For a network of separate machines, `kagami network create` writes a
`client.toml` for the operator account. See
[Keys for Network Deployment](/guide/configure/keys-for-network-deployment.md).
