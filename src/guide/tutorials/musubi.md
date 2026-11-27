# Musubi Kotodama Packages

Musubi is the first-release package manager for Kotodama source packages. It resolves an exact on-chain dependency graph, authenticates SoraFS source archives, compiles and tests the selected workspace, builds canonical CAR archives, and publishes immutable releases through Iroha. It also deploys contract targets, activates them, and calls their entrypoints. See the [Kotodama language tour](/guide/tutorials/kotodama.md) for the language itself.

Use Musubi when you need to:

- create, test, deploy, and call a Kotodama contract project
- generate typed TypeScript, Swift, or Kotlin clients for a compiled contract
- publish reusable Kotodama libraries
- pin an exact transitive graph in `Musubi.lock`
- reconstruct dependency source from finalized SoraFS archive commitments
- build and test one package or a multi-package workspace
- inspect, publish, yank, maintain, or alias packages through the on-chain registry

## Package Names

Canonical package selectors use:

```text
namespace/package
```

Exact release identifiers add a version:

```text
namespace/package@version
```

There is no leading `@` before a namespace. A namespace is either a data space root such as `universal` or a domain-qualified namespace such as `dex.universal`. The ledger binds that structural namespace to one stable home data space before a package can be claimed.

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

Dependencies can use exact versions, caret or tilde requirements, wildcards such as `1.*`, and comma-separated comparator sets such as `>=1.0.0,<2.0.0`. The dependency table key is the parent-local import alias; `package` is always the canonical registry selector.

`Musubi.lock` binds the graph to the exact genesis-derived `NetworkId` and a finalized registry snapshot. It records the selected workspace roots and immutable release nodes, including release, source, interface, archive, ABI, and exact dependency-edge commitments. Parallel versions are allowed when the resolved graph requires them.

## Create a Contract Project

The contract examples call `musubi`, `koto`, and `iroha` executables built from the same Iroha revision. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` runs the same Musubi CLI from any directory, as the package examples below do.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

The default contract template creates:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

The `Counter` seiyaku has an integer counter, a `hajimari` activation hook, an `increment` entrypoint guarded by the declared `Increment` permission, and a public `current` view. Four tests cover activation, successful updates, a nominal contract error, and rejection of an unauthorized caller. Their fixture grants the instance permission and the lifecycle permission explicitly, so local tests need no wallet, registry, or running network.

Use `musubi init .` for an existing directory; it keeps existing source files. `--name` overrides the package name inferred from the directory. The generated manifest is:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Each contract target names one `.ko` source file and produces one artifact. A test target names a test file or a directory of test files. The scaffold's test module selects its contract with `koto_test { target: "../contracts/counter.ko" }`, and its calls pass typed argument records such as `arguments: { step: 2 }`.

Local builds use the `dev` profile and write the artifact, its manifest, and its public interface under `target/kotodama/local/counter/dev/`. `--profile NAME` selects another output directory; deployment and calls build with `production`. The placeholder namespace `local` is for local work: `musubi publish` refuses it until `[package] namespace` names a registry namespace in which you are authorized to publish.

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

For an editor that speaks the Language Server Protocol, start:

```bash
musubi lsp --manifest-path Musubi.toml
```

The server uses the same package and lock information as builds. It serves contract and library targets, unsaved source and manifest buffers, diagnostics, navigation, and test lenses. If a shared source belongs to several contracts, select its semantic target with `--contract NAME`. Reloads never change dependencies: save dependency changes and run `musubi check` before reloading the editor.

Local `check`, `build`, and `test` default to account-address chain discriminant `753`. A workspace network binding, a built-in profile such as `--network taira`, a client configuration supplied with `--config`, or an explicit `--chain-discriminant` can select another value. `--zk` enables the Kotodama ZK surface for the selected contracts and tests; the editor server accepts the same option.

## Generate Typed Clients

Generate a client from the complete artifact after `musubi build`:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

Use each file with the matching Iroha SDK. Generation verifies the artifact and reads its authenticated argument and return schemas; a loose manifest is not accepted. Nominal types from different packages stay distinct. Each generated builder carries the exact code hash, entrypoint, and schemas, and returns a distinct view, call, activation (`hajimari`), or upgrade (`kaizen`) request type with a checked result decoder.

The builders do not sign, choose fees, or select a deployment address. Choose the matching SDK operation and check that the target's active code hash matches the generated client. Kotodama `int`, decimal, and quantity values use the SDKs' lossless numeric types; do not convert them to floating-point numbers. The TypeScript JSON transport accepts `DataSpaceId` only within JavaScript's safe-integer range, while Swift and Kotlin preserve the full unsigned 64-bit range.

A contract whose public entrypoints can reach `crypto::private_input` needs a prover or local test host that supplies raw private witnesses. Builds report `W_PROVER_PRIVATE_INPUT` with the affected entrypoints, and Musubi refuses to deploy the artifact because production consensus hosts cannot supply those witnesses. `--zk` alone does not trigger this. Generate proofs outside the consensus host and deploy a contract that verifies public proofs. For deterministic deadlines, public epoch seeds, and a complete commitment example, see [Determinism and randomness](/guide/tutorials/randomness.md).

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

## Bind a Network and Deploy

Use a funded account whose client configuration lives outside the project, and an alias it may manage. The executor requires `CanManageAccountAlias` for the exact alias or its parent scope, as described in [Build and Deploy a Smart Contract](/cookbook/smart-contracts.md#prerequisites). Bind the network and the contract target's alias:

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

Deployment rebuilds the locked source, retains a recoverable signed transaction plan, and prints a receipt with the contract address after it verifies the stored artifact and alias. Because the scaffold declares `hajimari`, the new instance rejects every other call and view until activation, and the deploy output prints an activation command to which you add the fee-cap flags shown below.

Before calling `increment`, grant the caller the instance-scoped `Increment` permission. Save this JSON as `increment-permission.json`, replacing the address with the one in the deployment receipt:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

Keep the nested `payload` object compact as shown; the CLI rejects a permission payload that is not in canonical JSON form.

The instance's current account owner or an account that already holds that exact permission can grant it; Parliament ownership confers no grant authority. Use that grantor's client configuration and the caller's canonical account ID:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

Then activate and use the contract:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` arguments are canonical decimal strings, so `step` is `"1"`. `--args-file PATH` reads the same named-argument object from a file. When the configured caller does not yet hold it, the activation call first prepares the exact `CanInvokeContractEntrypoint` self-grant for `hajimari`; the call workflow never grants `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` deploys and activates in one command. For this scaffold, the `Increment` grant can follow activation.

Mutable calls require finite aggregate fee authorization. The network binding above records a fee payer but no fee maxima, so pass the fee-cap flags: set `FEE_ASSET` to the charged asset-definition ID and `MAX_FEE` to a positive aggregate cap covering the call and any lifecycle self-grant. `musubi call` simulates on current state before signing and derives the gas limit from the simulated gas with headroom; `--gas-limit` sets it explicitly. A call that first grants its own lifecycle permission cannot be simulated beforehand and uses 1,500,000 gas unless `--gas-limit` is given.

Caller permissions and the contract's own effect permissions are separate. Granting a caller a declared permission does not let the contract account perform ledger operations; those effects need permissions held by the contract itself.

`--prepare` retains a deployment or call plan without submitting it and prints its journal. `musubi deploy --resume JOURNAL` or `musubi call --resume JOURNAL` recovers those exact signed transactions without rebuilding or re-signing them.

## Configure Taira SoraFS Fetching

Taira is the public testnet for this workflow. Start from a Taira client configuration with the checked-in chain and current pinned genesis-derived network identity, then add the provider-specific authenticated fetch bindings below. A Taira reset can change the `NetworkId`; refresh it from the signed deployment profile instead of inferring it from the stable chain UUID. Account signing material and provider operator keys must remain in owner-only runtime files.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Discover Taira's admitted providers from the public testnet root:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

The provider catalog supplies provider identities and advertised endpoints. Obtain the matching operator authorization from the chosen provider. The runtime uses that key to request bounded stream tokens; tokens are neither CLI arguments nor lockfile content.

Do not use a Taira validator pin URL as `url`. The checked-in validators have embedded SoraFS storage disabled. Their `https://taira-validator-{1,2,3,4}.sora.org` endpoints accept pin registration, while archive reads use the selected admitted provider's HTTPS origin.

## Local Workflow

From the upstream Iroha workspace root, create or enter the package directory and run Musubi through Cargo:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` resolves the finalized registry graph, updates `Musubi.lock` when allowed, and fills the immutable local cache from authenticated SoraFS locations. `check`, `build`, `test`, and `package` perform the same graph and cache checks before their own work.

Use `--locked` to reject any lockfile change. Use `--offline` only when both the registry index and every required archive are already cached. `--frozen` combines those two constraints. An offline cache miss fails; Musubi never writes an unresolved lockfile.

Dependency sources are linked by rewriting qualified calls such as `math::add()` to deterministic internal Kotodama names. A dependency call to an unexported name is rejected. Imported libraries expose only their declared exports; local `[[contract]]` and `[[test]]` targets remain explicit package targets.

## Cache Verification and Repair

The public cache commands operate on immutable, registry-committed archives:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` quarantines corrupt trusted descendants and refetches exact archives when finalized provider evidence permits it. Pruning is deliberately fail-closed for live non-empty mutation; use `--dry-run` to inspect the classified candidates.

## Packaging and Publishing

Inspect the clean positive file set before writing an archive, then build the canonical package:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` writes `target/package/<namespace>-<name>-<version>.car`. The CAR binds the canonical package manifest, semantic release manifest, exact verification lock, source tree, interface digest, and SoraFS archive commitment. There are no separate `pack`, `--car-out`, `--sorafs-manifest-out`, or `--source-plan-out` commands in the first-release CLI.

Publication is a signed, resumable network workflow. The selected `client.toml` must contain the required `[musubi.publication]` bindings as well as the account and Taira network configuration. Package exactly one workspace member:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

Use `--detach` to return after the operation journal and seed-ingress boundary are durable. Continue a durable operation with `publish --resume <operation-id> --config client.toml`. The narrower `--recover <operation-id>` path only reconstructs missing immutable sidecars for a pristine pre-ingress journal. There is no publication `--dry-run` or generic public upload fallback; run `package --list` and `package` for local preflight.

## Registry Queries and Lifecycle

Search and inspect the finalized registry with the same Taira client configuration:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

Yanking excludes an immutable release from new resolutions while existing exact locks remain reproducible. Read the current yank revision first, then submit a compare-and-set mutation:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Use `unyank` with the same package, version, and freshly read revision to reverse that state. Package ownership and maintainer roles control publish, yank, metadata, and archive-location permissions. Global aliases have their own priced registration, retarget history, and compare-and-set revisions; they are not package ownership shortcuts.

## Iroha Surfaces

Musubi uses first-release V1 instructions and queries:

| Surface                                              | Purpose                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   | Bind a namespace to its stable home data space.                 |
| `RegisterMusubiArchiveV1`                            | Register an immutable authenticated source archive commitment. |
| `AddMusubiArchiveLocationV1`                         | Add or renew a proven SoraFS archive location.                 |
| `PublishMusubiReleaseV1`                             | Claim or update a package and publish one immutable release.   |
| `SetMusubiReleaseYankV1`                             | Compare-and-set the yanked state of an exact release.          |
| `InviteMusubiPackageMaintainerV1`                    | Start the explicit package role invitation flow.               |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    | Register or retarget a governed global alias.                  |
| `AssertMusubiReleaseDigestV1`                        | Assert the exact immutable release digest.                     |
| `FindMusubiExactPackageV1`                           | Read one exact package and its revisions.                      |
| `FindMusubiExactReleaseV1`                           | Read one exact release snapshot.                               |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Resolve or list finalized release candidates.                  |
| `FindMusubiArchiveLocationsV1`                       | Read finalized provider-backed archive locations.              |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     | Read the current alias target or its immutable history.        |

Torii exposes the app route family under `/v1/musubi/*`. MCP tools use the current `iroha.musubi.queries.*` and `iroha.musubi.instructions.*` names. See [Torii endpoints](/reference/torii-endpoints.md) and the [query reference](/reference/queries.md) for the broader API map.
