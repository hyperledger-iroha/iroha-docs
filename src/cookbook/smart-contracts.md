# Build and Deploy a Smart Contract

## Outcome

Write a small Kotodama contract, test it on your computer, deploy it to a local network, and call it. The contract counts greetings in ledger state.

## Prerequisites

- An Iroha source checkout at commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, with `kagami`, `iroha3d`, and `iroha` from the same build on your `PATH`. See [Install Iroha](/get-started/install-iroha.md).
- The `koto` compiler, from the same page.
- `jq`.

You do not need a funded account. `kagami` creates a local network with a funded developer account when you deploy.

These tools share the work:

| Tool | Use it to |
| --- | --- |
| `koto` | check, test, format, and compile single Kotodama files |
| `kagami contract` | deploy to and call contracts on a local network |
| `musubi` | manage a contract as a package, and deploy it to Taira or another network |
| `iroha contract` | debug bytecode locally and read contracts on any network |

## Steps

### 1. Write the contract

Create a directory in your Git repository, and save this file as `contracts/hello.ko`. It is the [`hello` example](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) from the Iroha repository:

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Keyword | Meaning |
| --- | --- |
| `seiyaku` | a contract |
| `state` | a value that the ledger keeps between calls |
| `hajimari` | the function that sets the first state; it runs once |
| `kotoage fn` | a public function that a transaction calls; it can change state |
| `view fn` | a public function that only reads state; it needs no transaction |
| `authorize(anyone)` | who may call the function; every public function must say this |

Kotodama compiles to bytecode for the Iroha Virtual Machine (IVM). It is not a WASM or EVM source language.

### 2. Test it

Tests live in a separate module that names the contract. Save this file as `tests/hello.test.ko`:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Check the contract, then run the test. The test runs the compiled contract in a local IVM, without a network:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Compile and inspect the bytecode

`kagami contract deploy` compiles for you. Build the file yourself when you want to review the exact artifact or run one entrypoint in the debugger:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

The `.to` file is the bytecode. The manifest lists the entrypoints, their arguments, and who may call them. To confirm later that both files still match the source, repeat the command with `--verify`; it writes nothing.

### 4. Deploy it to a local network

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` compiles the source, uploads the bytecode, registers the manifest, and creates the contract instance. It signs each transaction on your computer and waits until it is Applied. The contract gets the alias `Hello::universal`: its name in the `universal` data space.

If a deployment stops halfway, `kagami contract saved` lists its journal. Run `kagami contract deploy --resume <JOURNAL>` to continue with the same signed transactions.

### 5. Initialize and call it

Deployment does not run `hajimari`. The contract refuses every other call until you do:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Each call is a transaction that pays a fee. `--max-fee` sets the most that you agree to pay; the default is 1000 units of the network's fee asset. `--readback` runs a view after the call is Applied and prints its result.

Pass arguments as one JSON object. Write `int` values as decimal strings, for example `--args '{"step":"2"}'`.

### 6. Deploy to Taira

`kagami` manages your own networks. For Taira, put the contract in a Musubi package, which binds it to a wallet and to a contract alias in a domain that you own:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

An ordinary funded account can deploy; no operator grant is needed. A domain costs a yearly rent, so read the quote. See [Musubi packages](/guide/tutorials/musubi.md) for calls, views, and upgrades.

## Verify

Read the counter without a transaction:

```bash
kagami contract view Hello::universal --entrypoint count
```

The result is `"1"` after one greeting. Then read the same contract through the `iroha` CLI, which works with any network and any client config:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

The alias must resolve to the address in `build/deployment.json`. Stop the network with `kagami localnet down`; it keeps the ledger.

## Troubleshooting

- `koto` reports a code with each compiler error. `koto explain <CODE>` shows what it means and how to fix it.
- A call that is refused before initialization means that `hajimari` has not run. The deployment output prints the exact command.
- A caller without permission is refused when the entrypoint declares one, such as `authorize(Increment)`. The contract's owner grants it with `CanUseContractPermission`; see [Smart contracts](/blockchain/smart-contracts.md).
- A contract that moves assets or changes other ledger objects acts as its own account. Grant that account the permissions and balances it needs, not the caller.
- `kagami` and `iroha3d` must come from the same build. If `localnet up` refuses the stored ledger after a rebuild, run `kagami localnet reset local`.
- `deployment authority lacks CanManageAccountAlias`, or the executor's `authority is not permitted to manage contract alias`, means the account may not bind that alias. Use an alias in a domain you own, or obtain the exact alias grant or its domain or data space grant from that scope's owner; on localnet, grant it in genesis.
- A manifest or ABI mismatch means the bytecode, manifest, and node runtime do not describe the same artifact. Rebuild at the pinned commit, then rerun the build with `--verify`.
- A network can protect a namespace. Contracts there are deployed by an approved governance proposal, and a direct deployment is refused.

## Source and related docs

- [Contract examples at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Kotodama toolchain command at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Kagami guide at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Contract deployment specification at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Contract integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Smart contracts](/blockchain/smart-contracts.md)
- [CLI reference](/get-started/operate-iroha-via-cli.md)
