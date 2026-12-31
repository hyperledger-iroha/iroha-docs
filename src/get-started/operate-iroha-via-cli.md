# Operate Iroha 3 via CLI

The `iroha` binary is the command-line client for Iroha 3. Use it to query ledger state, submit transactions, and inspect operator endpoints.

## 1. Prerequisites

Start a local network first:

- [Launch Iroha 3](./launch-iroha.md)

The examples below assume that `iroha` is on your `PATH` and use the generated client configuration from the localnet created in [Launch Iroha 3](./launch-iroha.md):

```bash
./localnet/client.toml
```

## 2. Basic CLI Setup

Show the top-level help:

```bash
iroha --help
```

Every group and command has its own help, for example `iroha ledger asset --help`. The CLI is organized into these top-level command groups:

| Group | Use it for |
| --- | --- |
| `account` | accounts, their metadata, roles, permissions, and history |
| `ledger` | domains, assets, NFTs, roles, parameters, multisig accounts, blocks, and events |
| `tx` | transaction status, batches, and transaction helpers |
| `explorer` | explorer feeds with filters and paging |
| `trigger` | registering, inspecting, and running triggers |
| `contract` | contract code, aliases, calls, views, and local debugging |
| `app` | app API helpers, such as alias setup and governance |
| `dataspace` | planning, applying, and checking a data space definition |
| `ops` | operator diagnostics |
| `taira` | the Taira testnet: diagnostics, faucet, and onboarding |
| `tools` | address conversion, key helpers, and other developer utilities |
| `offline`, `soracloud`, `sccp` | offline encoders and reports, SoraCloud app services, and SORA cross-chain transfers and proofs |

Global options go before the group name:

| Option | Effect |
| --- | --- |
| `--config <PATH>` | selects the client config |
| `--fee-payer authority` | the signing account pays the transaction fee; every submitted transaction needs an explicit fee payer |
| `--output-format text` or `json` | chooses the output format; the default is text in a terminal and JSON in a pipe |
| `--machine` | strict automation mode: JSON output and no config fallback |

To let a sponsor pay instead, use `--fee-payer sponsor` with the sponsor's `--fee-program` and `--fee-program-revision`.

## 3. Try the Public Taira Testnet

You can try read-only Taira checks before running a local peer or creating a signer. These commands use public Torii JSON routes and do not spend testnet XOR.

Check Taira status:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

List the domains visible to an unauthenticated reader:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

List a few asset definitions and their current supply:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

If you have the current `iroha` binary, run the Taira diagnostics helper:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Create `taira.client.toml` only when you are ready to test signed commands. See [Connect to SORA Nexus Data Spaces](/get-started/sora-nexus-dataspaces.md) for the config and [Get Testnet XOR on Taira](/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) for the faucet. Do not run write commands against Taira until the faucet has funded the account.

After the balance is visible, send a small transaction:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Basic Ledger Commands

List all domains:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

List commands share the same options: `--filter`, `--sort`, `--select`, `--limit`, and `--cursor`. For example, show the asset definitions with only two fields:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Read the XOR balance of the client account:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Send a simple ping transaction:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

A command that submits a transaction quotes the fee, signs, submits, and waits until the transaction is applied. The receipt contains its `hash`. Use it to look the transaction up again:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Read a recent block or subscribe to block events:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` prints each event as Base64-encoded Norito. To read events as JSON, use the [event stream route](/cookbook/stream-events.md).

### Create a Domain

A domain is a leased name, so `ledger domain` has no `register` command. The Musubi wallet quotes the rent for one year, pays it, and registers the domain to your account:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` copies the signer into Musubi's private wallet store under the name `local`. Without `--wallet`, both commands use the wallet named `default`.

The `iroha` client can do the same from a JSON intent that you review first. The [SNS registrar API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) describes the intent. Apply the plan within a minute, or create it again:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

The intent pins the data space ID, canonical owner account, lease term, and current quote guard. Do not hand-copy guard values from another network.

## 5. Operator Commands

Consensus operator commands require a key that the validators accept. Keep it out of `client.toml` and pass the owner-only file explicitly. The path must be absolute. The generated localnet includes such a key:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Non-authoritative queue, pipeline, election, and lane diagnostics:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Consensus lanes and the state of this node in each:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Recorded evidence of validator misbehavior:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

Some operator commands, such as `ops sumeragi params`, also need a node with the `developer` or `full` [telemetry profile](/reference/torii-endpoints.md#telemetry-profiles). The generated localnet uses `extended`. To read the on-chain parameters without an operator key, use:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Where to Go Next

- [Cookbook](/cookbook/)
- [SDK tutorials](/guide/tutorials/)
- [Torii endpoints](/reference/torii-endpoints.md)
- [Working with Iroha binaries](/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

To write the complete command reference to a Markdown file, run:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
