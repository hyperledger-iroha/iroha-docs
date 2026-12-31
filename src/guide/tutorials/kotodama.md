# Kotodama Language Tour

Kotodama compiles `.ko` source into `.to` bytecode for the Iroha Virtual
Machine (IVM). A `seiyaku` is a deployed contract with named public
entrypoints, durable state, and explicit access rules. A `module` contains
reusable source declarations that a package can export.

Use the `koto` compiler for individual source units and
[Musubi](./musubi.md) for projects with `Musubi.toml`, dependencies, and
multiple targets. Build the compiler, SDK, and node from the same source
revision so their ABI V1 and gas rules agree. In an Iroha checkout, run the
compiler as `cargo run -p kotodama_toolchain --bin koto --`, or put the
built `koto` binary on your `PATH` as the commands below assume.

## A Complete Contract

Save this as `counter.ko`:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

Check, format, compile, and inspect its public interface:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

The default build profile is `dev`, and outputs go under
`target/kotodama/dev`: `counter.to`, `counter.manifest.json`, and
hash-keyed sidecars that include the source map. The `.to` artifact binds
the interface that the node admits. Its manifest and source map let tools
encode calls and explain failures against that exact artifact.

The deployed instance remains pending until its `hajimari` hook completes.
The account that runs the hook needs [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
for the deployed address and the hook's exact selector. The instance's current
account owner can grant `Increment` as `CanUseContractPermission` for the
deployed address to accounts that may call `increment`. A holder of that
same grant can delegate it. Anyone may invoke `current`, because its declaration
explicitly says `authorize(anyone)`. A grant for one deployed address does
not open another address, even if both run identical bytecode.

## The Branded Keywords

Each romaji and kanji pair is one keyword. Mix the spellings freely;
formatting preserves the spelling you wrote.

| Romaji     | Kanji    | Meaning in a contract           |
| ---------- | -------- | ------------------------------- |
| `seiyaku`  | `誓約`   | Contract declaration            |
| `kotoage`  | `言挙げ` | Public mutation entrypoint      |
| `hajimari` | `始まり` | Initial activation hook         |
| `kaizen`   | `改善`   | Replacement-code migration hook |

Use `view fn` for a public read and `fn` for a private helper. View purity
is checked through helper calls. Lifecycle hooks use runtime-controlled
authorization and have no source `authorize` clause.

The editor explains both spellings. The terminal provides the same
glossary:

```sh
koto explain kotoage
koto explain 言挙げ
```

## Declarations and Calls

Declarations put the type first: `int amount`. Calls name an argument with
its declared parameter label: `amount: 30`. Private function calls also
accept positional arguments; calls into another contract require every
label. The authorization clause comes before a return type, as in
`authorize(anyone) -> int`.

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` creates an immutable binding; `var` permits assignment. Updating a
local record read from state does not save it automatically. Write the
updated record back to its scalar state slot or `StateMap` entry.

Use `int` for checked integers, `decimal` for signed decimal values, and
`quantity` for nonnegative quantities. Arithmetic never silently wraps or
switches to floating point. `int` division truncates toward zero. A
`decimal` or `quantity` division whose exact result cannot be represented
terminates with a typed numeric fault; use an explicit rounding operation
when rounding is part of the application rule. At JSON API boundaries,
these numeric values are decimal strings.

## Nominal Enums

Use an ordinary `enum` for a finite application value. Each variant has an
explicit nonzero code; declaration order does not determine its identity. A
match must cover every variant exactly once.

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

Types from different declarations stay distinct even if their variant names
and codes match. Enum values can appear in records, options, results,
bounded lists, and stored state. JSON calls use the exact variant name, for
example `{"status":"Paused"}`, and reject a numeric code or qualified
source expression. The signed manifest records ordinary enums in
`enum_types`; application errors have their own catalog.

## Missing Values and Application Errors

`Option<T>` makes absence explicit. `StateMap.get(key)` returns an option;
use a match, an explicit default, or `.expect(Error::Variant)` according to
the application's rule. `Option::none` is distinct from a present unit
value. The default argument to `.unwrap_or(value)` is evaluated eagerly;
`.expect(error)` evaluates its error expression only on failure.

An `error enum` declares nominal application failures with explicit,
nonzero codes. `require(condition, Error::Variant)` aborts if the condition
is false. The rejection identifies the exact error type and variant.
`Result<T, E>` lets an entrypoint return a recoverable application error.
Its error payload may be any supported value type, including an ordinary
enum. Raising a rejection with `require` or `.expect` requires an
`error enum` variant.

Returning an outer `Result::err` from a public mutation rolls back that
invocation's state and queued effects, including successful nested calls.
The error value, consumed gas, and read dependencies remain. A `Result`
inside another returned value is ordinary data. Private helpers retain
ordinary value semantics.

## Authority and Custody

An entrypoint permission controls who may invoke the entrypoint. Ledger
operations also check their own permissions on the executing contract
subject. Granting `Increment` does not grant permission to transfer funds
or change someone else's metadata.

`context::authority()` identifies the immediate caller. In a nested
contract call, it is the calling contract's subject. Use
`context::seiyaku_subject()` for the current contract's own subject. The
runtime rejects calls into an already active contract address, including
views, and bounds nesting to 32 calls.

Use declared instance permissions for application roles. An explicit
`import permission` binds a shared chain permission when the application
needs one; an arbitrary string is not an authorization policy.

## Typed Contract Calls and Events

Import the complete `.to` artifact of the contract you intend to call. The
import path is relative to the source file and remains in its package-owned
source inventory. For example, with `pool.to` captured beside the source,
declare `import seiyaku "pool.to" as Pool;` inside the calling `seiyaku`.
Inside a mutating function, bind the address and call the imported method:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

The compiler checks method names, labels, argument types and return types
against that admitted artifact. At runtime the address must resolve to the
same code hash and entrypoint. Replacing the callee's code therefore
requires rebuilding callers against its new artifact. The reference is
opaque; use its admitted methods instead of an untyped selector or JSON
payload.

A view may call another view. A mutating entrypoint may call a view or a
mutation. Every nested call enforces the callee's lifecycle and permission
rules. User types retain their full nominal identity across the boundary.
Use `Pool::Receipt` for a public type declared by `Pool` itself and
`Pool::Data::Receipt` for an unambiguous public type declared by its `Data`
module. For colliding dependency versions, bind the exact identity
explicitly:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

The counter above declares `Incremented` and emits it after a successful
update. The signed interface fixes the event schema. Each committed
emission records the contract address, code hash, entrypoint, caller and
schema-bound payload, in emission order. A failed or rolled-back invocation
publishes none of its emissions.

## Test the Contract

Save this beside `counter.ko` as `counter.test.ko`:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

Test arguments are ordinary typed values: `step: 3` is an integer, and a
cursor or nominal record keeps its type through the call. The compiler
rejects missing, extra, mistyped or misspelled arguments before executing
tests. Private helper functions in the test module may also call `test::`
builtins, so setup can be shared; the contract's own helpers cannot.

Each test starts from its own fixture. `actor("owner")` derives a test
account deterministically from its alias and the selected chain
discriminant. These accounts are local test data. Activation is explicit:
ordinary calls before `hajimari` completes report a lifecycle rejection.
Test reports include gas and cycle counts and source locations. A failed
`test::assert_eq` also reports the actual and expected values when they can
be rendered. Traces show changed registers and statement locations,
including helper origins after inlining.

The fixture controls are:

| Action                                                                           | Purpose                                                                       |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])`                                                | Register a deterministic or explicitly identified test actor.                 |
| `caller(account)`                                                                | Select the initial caller; an actor alias is accepted.                        |
| `register_account(account)`                                                      | Seed a canonical account identity.                                            |
| `register_account_alias(alias, account[, dataspace])`                            | Bind an alias to the account, creating its fixture account if needed.         |
| `register_domain(domain)`                                                        | Seed a domain.                                                                |
| `register_asset_definition(asset_definition[, mintability])`                     | Seed an asset definition.                                                     |
| `set_balance(account, asset_definition, amount)`                                 | Fund an account in the fixture.                                               |
| `set_account_metadata(account, key, value)`                                      | Seed account metadata.                                                        |
| `grant_permission([account,] permission)`                                        | Grant a ledger permission to the account or initial caller.                   |
| `grant_seiyaku_permission(account, permission)`                                  | Grant one declared permission of the target instance.                         |
| `grant_seiyaku_lifecycle_permission(account, hook)`                              | Grant access to one declared lifecycle hook.                                  |
| `grant_seiyaku_effect_permission(permission)`                                    | Give the target contract subject a ledger permission.                         |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | Let the target subject transfer that asset balance; omit `dataspace` for the global balance. |
| `state_set(path, value)`                                                         | Seed one encoded durable value under the target instance.                     |
| `upgrade_from("previous.to")`                                                    | Validate seeded prior state and stage the current target as replacement code. |
| `vrf_epoch_seed(epoch, seed)`                                                    | Seed the 32-byte VRF seed of one exact epoch; unseeded epochs stay absent.    |
| `public_input(name, value)`                                                      | Provide an encoded public-input envelope.                                     |

For a migration test, seed the old scalar values before `upgrade_from` and
capture the previous complete artifact in the test's source inventory. Then
call `kaizen` on the replacement. Incompatible stored schemas reject;
failed migrations retain the pending transition and roll back their
effects, so the test can check a corrected retry.

## Durable Changes and Diagnostics

Replacing code preserves stored state. The upgrade check rejects removed or
retyped stored fields. Newly added maps start empty; newly added scalar
state requires `kaizen` and a valid initialized value before migration can
complete. A failed migration keeps the transition pending for a retry.
Check a replacement against the previous complete artifact before
deployment:

```sh
koto build --upgrade-from previous.to counter.ko
```

The compiler reports a diagnostic code with its source range and a fix when
one is available. Use `koto explain CODE` for an explanation. LSP
diagnostics, command-line checks, and test compilation share the compiler.

Runtime faults carry a closed fault kind, code hash, entrypoint identity,
and execution position. A matching source map resolves an instruction
offset to source. Nested failures retain the originating contract's
location. Nominal application rejections remain separate from VM faults.

The normative reference is the pinned
[Kotodama V1 language specification](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md);
`koto --help` and `koto <command> --help` list every option. Continue with
[Musubi packages](./musubi.md), the
[determinism and randomness tutorial](./randomness.md), and the
[smart-contract lifecycle](../../blockchain/smart-contracts.md).
