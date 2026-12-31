# Musubi Kotodama Packages

Musubi is the package manager and contract tool for Kotodama, the smart-contract language of Iroha. It creates, compiles, and tests a contract on your computer, deploys it to a network, and calls it.

Musubi also manages shared libraries. It resolves an exact on-chain dependency graph, authenticates SoraFS source archives, builds canonical CAR archives, and publishes immutable releases through Iroha.

Use Musubi when you need to:

- create, test, deploy, and call a Kotodama contract
- generate typed TypeScript, Swift, or Kotlin clients for a compiled contract
- publish reusable Kotodama libraries
- pin an exact transitive graph in `Musubi.lock`
- reconstruct dependency source from finalized SoraFS archive commitments
- build and test one package or a multi-package workspace
- inspect, publish, yank, maintain, or alias packages through the on-chain registry

## Install Musubi

Build the command from the root of the Iroha repository:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## Create and Test a Contract

`musubi new` creates a package that already works: a counter contract, four tests, a README, and a `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` finds errors, `test` runs the tests in the Iroha Virtual Machine on your computer, and `build` writes the bytecode to `target/kotodama/local/counter/dev/counter.to`. None of these commands needs a network or a wallet.

The `Counter` seiyaku has an integer counter, a `hajimari` activation hook, an `increment` entrypoint guarded by the declared `Increment` permission, and a public `current` view. Four tests cover activation, successful updates, a nominal contract error, and rejection of an unauthorized caller. Their fixture grants the instance permission and the lifecycle permission explicitly, so local tests need no wallet, registry, or running network.

To run one test, use `musubi test --filter owner_raises_the_count --exact`. To create a package in a directory that already exists, use `musubi init`.

## Check, Test, and Inspect

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

In a workspace, `--workspace` selects every member and `-p namespace/package` selects one package. `--manifest-path PATH` names an explicit manifest instead of ancestor discovery. `--format json` writes one versioned document; `--format sarif` applies to `check`, `build`, and `test` and carries the same Kotodama diagnostics.

Kotodama lints warn by default. A `[lints]` table sets a level per lint name:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

A package without its own table uses its workspace root's table. `musubi check`, `build`, and `test` accept `--deny-warnings` for one run. `koto explain --list` lists diagnostic codes and lints, and `koto explain K5013` explains one; see also [Kotodama diagnostics](/reference/kotodama-diagnostics.md).

Local `check`, `build`, and `test` default to account-address chain discriminant `753`. A workspace network binding, a built-in profile such as `--network taira`, a client configuration supplied with `--config`, or an explicit `--chain-discriminant` can select another value. `--zk` enables the Kotodama ZK surface for the selected contracts and tests; the editor server accepts the same option.

A contract whose public entrypoints can reach `crypto::private_input` needs a prover or local test host that supplies raw private witnesses. Builds report `W_PROVER_PRIVATE_INPUT` with the affected entrypoints, and Musubi refuses to deploy the artifact because production consensus hosts cannot supply those witnesses. `--zk` alone does not trigger this. Generate proofs outside the consensus host and deploy a contract that verifies public proofs. For deterministic deadlines, public epoch seeds, and a complete commitment example, see [Determinism and randomness](/guide/tutorials/randomness.md).

## Generate Client Code

`musubi bindgen` reads a compiled contract and writes typed request builders and result decoders for an application:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

Use each file with the matching Iroha SDK. Generation verifies the artifact and reads its authenticated argument and return schemas; a loose manifest is not accepted. Nominal types from different packages stay distinct. Each generated builder carries the exact code hash, entrypoint, and schemas, and returns a distinct view, call, activation (`hajimari`), or upgrade (`kaizen`) request type with a checked result decoder.

The builders do not sign, choose fees, or select a deployment address. Choose the matching SDK operation and check that the target's active code hash matches the generated client. Kotodama `int`, decimal, and quantity values use the SDKs' lossless numeric types; do not convert them to floating-point numbers. The TypeScript JSON transport accepts `DataSpaceId` only within JavaScript's safe-integer range, while Swift and Kotlin preserve the full unsigned 64-bit range.

## Reuse Source Libraries

Create a library next to the contract project with an explicit public interface:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

The library manifest contains:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

Replace the generated TODO function in `arithmetic/src/lib.ko`:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

A library is a `module`. It can export functions, constants, structs, enums, and error enums; other declarations stay private. Module and package identities remain part of nominal type identity. Persistent state and lifecycle hooks belong in a `seiyaku` contract target.

Return to the contract project and add the local dependency:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

Path dependencies must stay below one workspace root. For two standalone sibling packages, `--create-workspace` writes a parent `Musubi.toml` that lists both as members. It refuses packages that already hold network bindings, deployment or call journals, or publication state, and it lists any member `Musubi.lock` that the workspace no longer reads so you can delete it. If a workspace already exists, list both packages in its `members` and omit `--create-workspace`.

The dependency alias makes exported names available to the contract, so its source can call `arithmetic::twice(3)`. A call to an unexported name is rejected. Registry dependencies use a canonical package selector and a version requirement, as in [Local Workflow](#local-workflow).

A compiled-interface import, `import seiyaku "./interfaces/pool.to" as Pool;`, reads the complete `.to` artifact from the importing package. Musubi includes those exact bytes in the package's source inventory and commitment; a loose JSON manifest does not substitute for the artifact. The [language tour](/guide/tutorials/kotodama.md#typed-contract-calls-and-events) shows typed calls through imported interfaces.

## Deploy and Call a Contract

These steps use a [local network](/guide/tutorials/index.md#prepare-a-local-network) in `../localnet`. First give Musubi a wallet, and get a domain for the name of the contract:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi keeps wallets in a private directory outside your project. For the public testnet, use `musubi wallet create` and `musubi wallet fund` instead: they create an account on Taira and fill it from the faucet.

Bind the package to the network and give the contract an on-chain name. Then deploy it:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` writes `Musubi.networks.toml`. It stores the network ID and the path of the wallet config, never a key.

`deploy` rebuilds the contract with the `production` profile, shows the fees, sends the transactions, and waits until they are `Applied`. The counter declares a `hajimari` hook, which sets its first state. The contract rejects every other call until that hook has run. `--activate` runs it after the deployment.

`--max-fee` is the most that you agree to pay for the hook, in the asset that `--max-fee-asset` names. The ID above is XOR on a generated local network. A contract call first reserves the fee for its whole gas limit, about 75 XOR there, and then pays only for the gas that it used, which is less than 1 XOR for this contract.

The counter lets only holders of its `Increment` permission change it. Save this file as `increment.json`, with the contract address that `deploy` printed:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

Keep the `payload` on one line without spaces. The CLI accepts it only as [canonical JSON](/blockchain/metadata.md#json-input-for-the-cli).

Grant the permission to your account, call the contract, and read the result:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

Write `int` arguments as decimal strings, such as `"1"`. `call` simulates the call before it signs, and stops when the simulation fails. `view` reads state and costs nothing.

Caller permissions and the contract's own effect permissions are separate. Granting a caller a declared permission does not let the contract account perform ledger operations; those effects need permissions held by the contract itself.

### Recover an Interrupted Deployment

`deploy` and `call` save the signed transactions in a journal under `target/` before they send them. If the command stops, continue with the path of that journal:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi then follows the same transactions; it does not sign new ones. `--prepare` creates the journal without sending, and `--cancel <JOURNAL>` drops a plan that was never sent.

## Bind a Network and Deploy

Use a funded account whose client configuration lives outside the project, and an alias it may manage. The executor requires `CanManageAccountAlias` for the exact alias or its parent scope, as described in [Build and Deploy a Smart Contract](/cookbook/smart-contracts.md#troubleshooting). Bind the network and the contract target's alias:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

Replace `counter::your-domain.universal` with an alias in a domain you own (`name::domain.dataspace`). The binding records the network identity, address profile, fee payer, client configuration reference, and target alias, and becomes the workspace default. Package namespaces and deployment aliases are chosen independently.

Mutable calls require finite aggregate fee authorization. The network binding above records a fee payer but no fee maxima, so pass the fee-cap flags: set `FEE_ASSET` to the charged asset-definition ID and `MAX_FEE` to a positive aggregate cap covering the call and any lifecycle self-grant. `musubi call` simulates on current state before signing and derives the gas limit from the simulated gas with headroom; `--gas-limit` sets it explicitly. A call that first grants its own lifecycle permission cannot be simulated beforehand and uses 1,500,000 gas unless `--gas-limit` is given.

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

JSON `int` arguments are canonical decimal strings, so `step` is `"1"`. `--args-file PATH` reads the same named-argument object from a file. When the configured caller does not yet hold it, the activation call first prepares the exact `CanInvokeContractEntrypoint` self-grant for `hajimari`; the call workflow never grants `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` deploys and activates in one command. For this scaffold, the `Increment` grant can follow activation.

## Package Names

Canonical package selectors use:

```text
namespace/package
```

Exact release identifiers add a version:

```text
namespace/package@version
```

There is no leading `@` before a namespace. A namespace is either a data space root such as `universal` or a domain-qualified data space such as `dex.universal`. The ledger binds that structural namespace to one stable home data space before a package can be claimed.

## Manifest and Lockfile

A package uses the closed first-release `Musubi.toml` schema. The manifest must declare `manifest-version = 1`, Kotodama edition `"1"`, and IVM ABI version `1`; there is no alternate manifest or ABI mode.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

This example is a library. A package can also declare contracts and tests:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Each contract target names one `.ko` source file and produces one artifact. A test target names a test file or a directory of test files. The scaffold's test module selects its contract with `koto_test { target: "../contracts/counter.ko" }`, and its calls pass typed argument records such as `arguments: { step: 2 }`.

A `[lints]` table sets a level for each compiler lint, for example `unused-local = "deny"`. `koto explain --list` lists the lints. To build several packages together, put them under one directory whose `Musubi.toml` has a `[workspace]` table with `members`.

Dependencies can use exact versions, caret or tilde requirements, wildcards such as `1.*`, and comma-separated comparator sets such as `>=1.0.0,<2.0.0`. The dependency table key is the parent-local import alias; `package` is always the canonical registry selector.

`Musubi.lock` binds the graph to the exact genesis-derived `NetworkId` and a finalized registry snapshot. It records the selected workspace roots and immutable release nodes, including release, source, interface, archive, ABI, and exact dependency-edge commitments. Parallel versions are allowed when the resolved graph requires them.

## Configure Taira SoraFS Fetching

You need this section only when a package depends on a library from the registry.

Taira is the public testnet for this workflow. Start from a Taira client configuration with the checked-in chain and current pinned genesis-derived network identity, then add the provider-specific authenticated fetch bindings below. A Taira reset can change the `NetworkId`; refresh it from the signed deployment profile instead of inferring it from the stable chain UUID. Account signing material and provider operator keys must remain in owner-only runtime files.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

A Taira reset changes the network ID. Compare your value with the one that the network reports, and with the operator's announcement:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Discover Taira's admitted providers from the public testnet root:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

The provider catalog supplies provider identities and advertised endpoints. Obtain the matching operator authorization from the chosen provider. The runtime uses that key to request bounded stream tokens; tokens are neither CLI arguments nor lockfile content.

Do not use a Taira validator pin URL as `url`. The checked-in validators have embedded SoraFS storage disabled. Their `https://taira-validator-{1,2,3,4}.sora.org` endpoints accept pin registration, while archive reads use the selected admitted provider's HTTPS origin.

## Local Workflow

Create a library package, add a dependency, and run each step with the client config from the section above:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` resolves the finalized registry graph, updates `Musubi.lock` when allowed, and fills the immutable local cache from authenticated SoraFS locations. `check`, `build`, `test`, and `package` perform the same graph and cache checks before their own work.

Use `--locked` to reject any lockfile change. Use `--offline` only when both the registry index and every required archive are already cached. `--frozen` combines those two constraints. An offline cache miss fails; Musubi never writes an unresolved lockfile.

Dependency sources are linked by rewriting qualified calls such as `math::add()` to deterministic internal Kotodama names. A dependency call to an unexported name is rejected. Imported libraries expose only their declared exports; local `[[contract]]` and `[[test]]` targets remain explicit package targets.

## Cache Verification and Repair

The public cache commands operate on immutable, registry-committed archives:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` quarantines corrupt trusted descendants and refetches exact archives when finalized provider evidence permits it. Pruning is deliberately fail-closed for live non-empty mutation; use `--dry-run` to inspect the classified candidates.

## Packaging and Publishing

Inspect the clean positive file set before writing an archive, then build the canonical package:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` writes `target/package/<namespace>-<name>-<version>.car`. The CAR binds the canonical package manifest, semantic release manifest, exact verification lock, source tree, interface digest, and SoraFS archive commitment. There are no separate `pack`, `--car-out`, `--sorafs-manifest-out`, or `--source-plan-out` commands in the first-release CLI.

Publication is a signed, resumable network workflow. The selected `client.toml` must contain the required `[musubi.publication]` bindings as well as the account and Taira network configuration:

| Key | Value |
| --- | --- |
| `seed_ingress_url` | HTTPS address of the service that receives the archive |
| `storage_coordinator_url` | HTTPS address of the service that pins and replicates it |
| `ingress_broker` | Account ID of the admitted ingress service |
| `seed_provider` | ID of the first SoraFS storage provider |
| `expected_policy_revision` | Registry policy revision that you expect |
| `provider_gateways` | For each provider: `provider_id`, `url`, and `attestation_url` |
| `request_timeout_ms` | Optional request timeout |
| `namespace_delegation_file` | Optional proof that a namespace owner lets you publish |

Get these values from the operator of the registry. The namespace of the package must be registered on the ledger, and `musubi publish` refuses the placeholder namespace `local`. Package exactly one workspace member:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

Use `--detach` to return after the operation journal and seed-ingress boundary are durable. Continue a durable operation with `publish --resume <operation-id> --config client.toml`. The narrower `--recover <operation-id>` path only reconstructs missing immutable sidecars for a pristine pre-ingress journal. There is no publication `--dry-run` or generic public upload fallback; run `package --list` and `package` for local preflight.

## Registry Queries and Lifecycle

Search and inspect the finalized registry with the same Taira client configuration:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

Yanking excludes an immutable release from new resolutions while existing exact locks remain reproducible. Read the current yank revision first, then submit a compare-and-set mutation. The revision is `revisions.yank` in the result of the `/v1/musubi/queries/exact-release` query:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Use `unyank` with the same package, version, and freshly read revision to reverse that state. Package ownership and maintainer roles control publish, yank, metadata, and archive-location permissions. Global aliases have their own priced registration, retarget history, and compare-and-set revisions; they are not package ownership shortcuts.

`musubi owner` manages the people of a package. `invite` offers a role, `accept` takes it, and `list`, `set-role`, and `remove` manage the members. An owner controls everything. A maintainer gets any of four permissions: `--publish`, `--yank`, `--metadata`, and `--archive-locations`.

## Editors and Scripts

For an editor that speaks the Language Server Protocol, start:

```bash
musubi lsp --manifest-path Musubi.toml
```

The server uses the same package and lock information as builds. It serves contract and library targets, unsaved source and manifest buffers, diagnostics, navigation, and test lenses. If a shared source belongs to several contracts, select its semantic target with `--contract NAME`. Reloads never change dependencies: save dependency changes and run `musubi check` before reloading the editor.

For scripts, `--format json` writes one JSON document to standard output. `check`, `build`, and `test` also accept `--format sarif` for code-scanning tools. The exit status names the kind of failure:

| Status | Meaning |
| --- | --- |
| 0 | Success |
| 2 | Wrong usage, manifest, or workspace |
| 3 | Lockfile problem |
| 4 | Dependency problem, or a missing file in offline mode |
| 5 | Registry or network failure |
| 6 | Not authorized |
| 7 | Invalid package, archive, or cache |
| 8 | Compiler error |
| 9 | Publication failure |
| 10 | File error |
| 11 | A test failed |
| 70 | Internal error |

## Iroha Surfaces

Musubi uses first-release V1 instructions and queries:

| Surface                                              | Purpose                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   | Bind a namespace to its stable home data space.                 |
| `RegisterMusubiArchiveV1`                            | Register an immutable authenticated source archive commitment. |
| `RegisterMusubiProviderBundleAttestationV1`          | Record the proof that a storage provider holds an archive.     |
| `AddMusubiArchiveLocationV1`                         | Add or renew a proven SoraFS archive location.                 |
| `RetireMusubiArchiveLocationV1`                      | Retire an archive location.                                    |
| `PublishMusubiReleaseV1`                             | Claim or update a package and publish one immutable release.   |
| `SetMusubiReleaseYankV1`                             | Compare-and-set the yanked state of an exact release.          |
| `SetMusubiPackageMetadataV1`                         | Change the mutable package metadata.                           |
| `InviteMusubiPackageMaintainerV1`                    | Start the explicit package role invitation flow.               |
| `RecoverMusubiPackageV1`                             | Restore control of a package through governance.               |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    | Register or retarget a governed global alias.                  |
| `SetMusubiArtifactTakedownV1`                        | Block or restore an artifact through governance.               |
| `AssertMusubiReleaseDigestV1`                        | Assert the exact immutable release digest.                     |
| `FindMusubiExactPackageV1`                           | Read one exact package and its revisions.                      |
| `FindMusubiExactReleaseV1`                           | Read one exact release snapshot.                               |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Resolve or list finalized release candidates.                  |
| `FindMusubiMaintainersV1`                            | List the members of a package.                                 |
| `FindMusubiArchiveLocationsV1`                       | Read finalized provider-backed archive locations.              |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     | Read the current alias target or its immutable history.        |
| `FindMusubiOrderedPrefixV1`                          | List packages by the start of their name.                      |

Torii exposes the app route family under `/v1/musubi/*`. MCP tools use the current `iroha.musubi.queries.*` and `iroha.musubi.instructions.*` names. See [Torii endpoints](/reference/torii-endpoints.md) and the [query reference](/reference/queries.md) for the broader API map.
