# Smart Contracts

A smart contract is a program that runs on the Iroha Virtual Machine (IVM) and changes ledger state in a transaction. You can write one in Kotodama, deploy it, and call its functions, which are named *entrypoints*. To deploy and call one step by step, see [Build and Deploy a Smart Contract](/cookbook/smart-contracts.md).

<FlowScene name="contract">

1. You compile Kotodama source code into IVM bytecode.
2. A deployment transaction stores the bytecode on the ledger and gives it an address.
3. A client signs a transaction that calls an entrypoint at that address.
4. Every validator runs the program in the IVM and gets the same state changes.
5. The call reports events that applications can follow.

</FlowScene>

A transaction carries one `Executable` payload:

- `Executable::Instructions`: an ordered set of Iroha Special Instructions
- `Executable::ContractCall`: a by-reference call to a deployed contract instance
- `Executable::Batch`: an ordered mix of instructions and contract calls that succeed or fail together
- `Executable::Ivm`: Iroha VM bytecode

The data model also defines `Executable::IvmProved`, for bytecode with a proof of its outputs. No network accepts it: Torii rejects such a transaction with `PRTRY:PROVED_EXECUTION_UNAVAILABLE`.

Kotodama is Iroha's high-level smart-contract language. A `.ko` source file compiles to deterministic IVM bytecode, conventionally stored as a `.to` artifact for deployment. Kotodama targets IVM only. It does not target RISC-V or WebAssembly.

Each compiler diagnostic has a stable code, explained in the [Kotodama diagnostics](/reference/kotodama-diagnostics.md) reference.

IVM is the only virtual machine, and version 1 is the only application binary interface (ABI). The ABI defines the system calls and data formats that a program can use. Nodes check it when they accept a program and again when they run it.

## Working With Records

Keep each stored entity in a record. Read it once into a `var` binding, update its fields, and store the record back explicitly.

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` rejects a missing value with that error. A map entry's field cannot be assigned in place, so `Values[id].value = ...` is rejected; copy, change, and store the record instead. The instance-scoped `CounterAdmin` permission guards both writes. The current account owner or a holder of that exact permission can grant it to callers as `CanUseContractPermission` with the deployed `contract` address and `permission: "CounterAdmin"`.

## When To Use Smart Contracts

Use normal instructions when the transaction can be expressed directly:

- register or unregister objects
- mint, burn, or transfer assets
- update metadata
- grant or revoke permissions
- execute a trigger
- set on-chain parameters

Use a smart contract when the transaction needs packaged logic that is awkward to express as a static instruction sequence, or when a deployed contract instance should be called by reference.

## IVM Executables

`Executable::Ivm` carries raw IVM bytecode. Nodes execute that bytecode inside the runtime limits configured for the chain. Keep bytecode small and deterministic; contracts are part of transaction execution and therefore affect consensus.

A compiled program starts with a 48-byte header. It states the header version, the execution limits, the ABI version, and the hash of the ABI that the program was compiled for.

<ByteLayout name="ivm">

1. The first four bytes spell `IVM` followed by a zero byte.
2. The major header version is `1`.
3. The minor header version is `1`.
4. The mode is `00`, or `01` for a program that runs with a zero-knowledge trace.
5. The cycle limit applies to a zero-knowledge trace. It is zero for other programs.
6. The ABI version is `1`.
7. The ABI hash names the exact set of system calls that the program expects.

</ByteLayout>

Instructions are 32 bits wide and use 32 general-purpose 64-bit registers. Register `r0` always reads as zero. See the [header specification](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md) and the [IVM README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md).

These limits apply to every run. A network can change the values:

| Limit | Default |
| --- | --- |
| Gas | The gas limit that the signer sets in the transaction, within the block gas limit |
| Memory | 1 MiB |
| Output | 4,096 items and 8 MiB |
| Bytecode size of a deployed contract | 16 MiB |

Gas counts the work of a program. A program that runs out of gas stops, and all its changes are undone.

## IVM Syscalls

IVM bytecode calls the host through numbered syscalls. The ABI version 1 syscalls below are generated from the pinned Iroha source.

::: details ABI version 1 syscalls

```generated-reference
ivm-syscalls
```

:::

## Deployed Contract Calls

`Executable::ContractCall` invokes a deployed contract instance by address. Use this when contract code is registered separately and transactions should call it by reference instead of carrying the bytecode every time. The call names the contract address, the expected code hash, the entrypoint, and its arguments. If the contract has other code at that moment, the call fails.

A contract address starts with `irohac`. It is derived from the network ID, the data space, the deployer account, and a deployment number, so the same contract has a different address on every network.

Kotodama has four kinds of entrypoint:

| Declaration | Purpose |
| --- | --- |
| `kotoage fn` (`言挙げ fn`) | Public function that can change state |
| `view fn` | Public function that only reads state |
| `hajimari` (`始まり`) | Runs once after the first activation, to set up state |
| `kaizen` (`改善`) | Runs once after an upgrade, to migrate state |

Each public function declares who can call it. `authorize(anyone)` admits every account. `authorize(Name)` admits only accounts that hold the contract's permission `Name`. The contract owner grants it with [`CanUseContractPermission`](/reference/permissions.md).

## Contract Lifecycle and Ownership

Every deployed address retains a `ContractLifecycleControlV1` record, including while the contract is inactive. The record contains immutable first-deployment provenance, the current and pending owner, any revocable Parliament delegation, the active code hash, the hash of the code that was active last, a non-zero compare-and-swap revision, and any retained emergency hold. A direct deployment assigns the submitting account as owner and records it as the deployment origin. A Parliament deployment assigns Parliament as owner and records its proposer, proposal-content ID, and successful governance attempt ID only as provenance.

Any registered account can register a contract artifact and deploy it if the account pays the fees. Configured protected namespaces are the exception: only the certified Parliament deployment path can create the first lifecycle record there.

The lifecycle owner is either one account or Parliament. Account ownership changes use `OfferContractOwnership` followed by the pending owner's `AcceptContractOwnership`; the current owner can withdraw an unaccepted offer with `CancelContractOwnershipOffer`. Acceptance clears any Parliament delegation. Account removal is rejected while the account owns a contract or is the pending owner in an outstanding offer.

An account owner can allow Parliament to upgrade, activate, or deactivate the contract, then revoke that delegation. Delegation never allows Parliament to transfer ownership or change the delegation itself. Parliament-owned changes and Parliament acceptance are enacted through certified governance effects.

Raw `ActivateContractInstance` and `DeactivateContractInstance` instructions are available only to the current account owner. They must carry the record's exact `expected_revision`; stale or zero revisions fail closed. Raw activation cannot create a lifecycle record, and it validates the registered artifact, manifest, and ABI before changing `active_code_hash`. New code must keep the contract's state readable: it cannot remove, rename, or change the type of an existing state key. If it adds a single value, it must have a `kaizen` hook to set that value. Deactivation clears the active code hash but retains ownership and provenance. Every successful lifecycle transition advances the revision and emits the complete post-state.

Activation can also stage one manifest-declared lifecycle hook. A first activation whose manifest contains an `EntryPointKind::Hajimari` entrypoint (`hajimari`/`始まり`) stages `Hajimari`. Rebinding an active address to code whose manifest contains an `EntryPointKind::Kaizen` entrypoint (`kaizen`/`改善`) stages `Kaizen`. The binding changes immediately, but the contract is not ready: every `Kotoage` and `View` call is rejected until the exact staged hook succeeds. Another activation is also rejected while a hook is pending.

Invoke the staged hook with `Executable::ContractCall` at the same contract address and new code hash, using the exact `hajimari` or `kaizen` entrypoint and the arguments declared by its manifest. The caller needs the `CanInvokeContractEntrypoint` permission for that exact address and hook. The account that owns the contract can grant it, also to itself. The pending marker contains a runtime-generated, deterministic `transition_id` and the new `code_hash`; a `Kaizen` marker also contains `previous_code_hash`. Clients neither calculate nor submit `transition_id`. A successful hook consumes the marker atomically, while a failed hook leaves it pending for a later retry.

An Emergency-tier Parliament proposal can impose a hold only through the full Parliament pipeline and with Aye votes from at least two-thirds of the original Policy Jury seats. The hold binds the current revision, code hash, and a non-zero incident digest, and lasts for at most 3,600 blocks. It can only suspend calls and trigger execution: it cannot be extended or change code, ownership, or delegation. Calls and matching trigger executions are blocked from the imposition height up to, but not including, the expiry height. Expiry automatically restores execution but does not erase the hold. A certified `CompleteEmergencyHoldRetrospective` action must later bind the exact hold IDs and digest plus a non-zero finding root before the record is cleared; another hold cannot be imposed until that retrospective is complete.

When the app API is enabled, an authenticated client can read the retained state with `GET /v1/gov/contracts/{contract_address}`. Its `found` field means that a lifecycle record exists, not that the address currently has active code.

## Operational Guidance

- Keep contracts deterministic. Contract behavior must not depend on local wall-clock time, host filesystem state, network calls, or other peer-local inputs.
- Keep payloads compact. Large bytecode increases transaction size and block propagation cost.
- Prefer typed instructions for simple ledger changes. They are easier to audit and cheaper to execute.
- Treat contract ownership and hook permissions as high-risk operational controls. The owner can replace the contract's code.

See also:

- [Build and Deploy a Smart Contract](/cookbook/smart-contracts.md)
- [Instructions](/blockchain/instructions.md)
- [Triggers](/blockchain/triggers.md)
- [Permissions](/blockchain/permissions.md)
- [Data model schema](/reference/data-model-schema.md)
