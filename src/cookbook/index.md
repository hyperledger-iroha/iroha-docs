# Iroha 3 Application Cookbook

Build against Iroha 3 with small, verifiable recipes. Reads use the public Taira
testnet. Most writes run on a local network that you generate on your own
machine, where the client account has funds and most of the permissions they
need. Commands use I105 account IDs, explicit fee selection, and the behavior
checked in at Iroha commit
[`a75648058b70af6a961af0570ed8142520aeca8b`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b).

Start with [Launch Iroha](/get-started/launch-iroha.md) to get a local network and
its `./localnet/client.toml`. To send transactions to the testnet, follow
[Connect to Taira](./connect-to-taira.md), which creates `taira.client.toml`.

## Access levels

- **Public read** — runs against Taira without a signer.
- **Taira write** — needs a Taira account funded by the faucet.
- **Local network** — runs on a generated local network. The same commands work on
  Taira when your account holds the domain, permission, or balance that the recipe
  names; local success does not confer Taira authority.

No cookbook recipe sends a write to Minamoto.

## Start and submit

| Recipe                                                                | Access level | What you finish with                                               |
| --------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------ |
| [Connect to Taira](./connect-to-taira.md)                             | Taira write  | A funded I105 account and one applied test transaction             |
| [Submit and verify transactions](./submit-and-verify-transactions.md) | Taira write  | A quoted transaction, terminal pipeline result, and stored receipt |

## Ledger state

| Recipe                                            | Access level                    | What you finish with                                           |
| ------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| [Accounts and aliases](./accounts-and-aliases.md) | Public read, then local network | An I105 account plus a resolvable human-readable alias         |
| [Fungible assets](./fungible-assets.md)           | Public read, then local network | A registered definition, minted balance, and verified transfer |
| [NFTs](./nfts.md)                                 | Public read, then local network | A registered NFT, transferred ownership, and post-state query  |
| [Metadata](./metadata.md)                         | Public read, then Taira write   | A metadata write followed by an exact read                     |
| [Query ledger state](./query-ledger-state.md)     | Public read                     | Paginated and filtered results without a write                 |

## Access and automation

| Recipe                                              | Access level  | What you finish with                                                  |
| --------------------------------------------------- | ------------- | --------------------------------------------------------------------- |
| [Permissions and roles](./permissions-and-roles.md) | Local network | A scoped permission used by another account, then collected in a role |
| [Stream events](./stream-events.md)                 | Public read   | A reconnecting SSE consumer that reconciles after a disconnect        |
| [Triggers](./triggers.md)                           | Local network | A by-call trigger, execution receipt, and completion event            |
| [Multisig](./multisig.md)                           | Local network | A weighted multisig account and quorum-approved proposal              |

## Application patterns

| Recipe                                  | Access level                    | What you finish with                                            |
| --------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| [Smart contracts](./smart-contracts.md) | Local network, then Taira write | A tested Kotodama contract, its deployment, and a contract call |
| [Wallet Connect](./wallet-connect.md)   | Local network                   | A wallet-approved asset transfer and its transaction hash       |
| [Native escrow](./native-escrow.md)     | Local network                   | A native lock or marketplace escrow with queried final state    |

## Verified example surfaces

The marks below describe the examples in each recipe, not every SDK
that can access the feature.

| Recipe                | HTTP / curl | CLI | Rust | JavaScript | Python | Kotodama |
| --------------------- | :---------: | :-: | :--: | :--------: | :----: | :------: |
| Connect to Taira      |      ✓      |  ✓  |  —   |     —      |   —    |    —     |
| Submit and verify     |      ✓      |  ✓  |  —   |     —      |   —    |    —     |
| Accounts and aliases  |      ✓      |  ✓  |  —   |     —      |   —    |    —     |
| Fungible assets       |      ✓      |  ✓  |  —   |     ✓      |   —    |    —     |
| NFTs                  |      ✓      |  ✓  |  —   |     —      |   —    |    ✓     |
| Metadata              |      ✓      |  ✓  |  —   |     —      |   —    |    —     |
| Query ledger state    |      ✓      |  ✓  |  ✓   |     ✓      |   —    |    —     |
| Permissions and roles |      —      |  ✓  |  ✓   |     —      |   —    |    —     |
| Stream events         |      ✓      |  ✓  |  —   |     ✓      |   —    |    —     |
| Triggers              |      —      |  ✓  |  ✓   |     —      |   —    |    —     |
| Multisig              |      —      |  ✓  |  ✓   |     —      |   —    |    —     |
| Smart contracts       |      —      |  ✓  |  —   |     —      |   —    |    ✓     |
| Wallet Connect        |      —      |  ✓  |  ✓   |     ✓      |   —    |    —     |
| Native escrow         |      —      |  —  |  ✓   |     ✓      |   ✓    |    ✓     |

Each recipe links to production architecture, operations, SDK, and API
guidance. The recipe itself shows one successful path. It also includes the
checks needed to prove the result.
