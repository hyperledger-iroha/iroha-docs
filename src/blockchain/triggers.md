# Triggers

Triggers bind an event filter to an executable action. When an event matches
the trigger's filter, Iroha evaluates the trigger action as part of block
execution.

<FlowScene name="trigger">

1. A transaction changes the ledger, and the change produces an event.
2. Iroha compares the event with the filter of each trigger.
3. The matching trigger starts its action under its own authority.
4. The action changes the world state as part of the same block.

</FlowScene>

## Structure

A registered `Trigger` contains:

- `id`: a `TriggerId` wrapping a `Name`
- `action`: the executable, authority, filter, repetition policy, retry policy,
  and metadata

The action contains:

- `executable`: `Instructions`, `ContractCall`, `Ivm`, or `Batch`
- `repeats`: `Indefinitely` or `Exactly(n)`
- `authority`: the account that invokes the executable
- `filter`: an `EventFilterBox`
- `retry_policy`: optional retry behavior for scheduled time triggers
- `metadata`: arbitrary trigger metadata

`Batch` is an ordered list of instructions and contract calls that succeed or fail
together. A `ContractCall` cannot carry fixed arguments: the called entrypoint
takes them from the event that fired the trigger. The data model also defines
`IvmProved`, but trigger registration rejects it.

## Event Filters

Trigger conditions use the same event-filter model as subscriptions. The
event filter sets the kind of trigger:

| Trigger kind | Filter | When it runs |
| --- | --- | --- |
| Data | `Data` | Inside the transaction that changes a matching ledger object. |
| By call | `ExecuteTrigger` | Inside the transaction that submits an [`ExecuteTrigger`](/blockchain/instructions.md#executetrigger) instruction. |
| Time | `Time` | Once in each block (`PreCommit`), or on a schedule. |
| Pipeline | `Pipeline` | When a transaction is approved or rejected, or a block is approved. |

You can subscribe to trigger completion events, but a trigger cannot use them as
its filter. Time and pipeline triggers do not react to the block that registers
them.

Prefer the narrowest filter that matches the workflow. Broad filters are useful
for diagnostics, but they increase work during block execution.

See [Filters](/blockchain/filters.md) for the filter families.

## Time Triggers

Time triggers use a time event filter. When the world state view reaches a
matching time condition, Iroha executes the trigger action under the trigger
authority. A schedule has a start time and an optional period. Without a period,
the trigger runs once. Scheduled time triggers can use the retry policy described
below.

### Schedules on an idle network

Iroha does not produce blocks when there is no work. By default, a scheduled
trigger therefore runs in the first block after its due time, and an idle network
can delay it.

To have validators produce a block for a due schedule, set the metadata key
`native_progress_attempts` when you register the trigger. Its value is an integer
from 1 to 1,024:

- Each run uses one attempt, whether the action succeeds or fails.
- At zero, the trigger stays registered but again waits for other work.
- You cannot change or refill the value later. Register the trigger again to get
  more attempts.
- A trigger's own action cannot register a trigger with this key.

A network keeps at most 4,096 time triggers.

## Repetition

`Repeats::Indefinitely` keeps a trigger active until it is unregistered.

`Repeats::Exactly(n)` allows the trigger to fire a fixed number of times. Iroha
removes the trigger after the last run. Until then, the trigger authority, or an
account with `CanModifyTrigger`, can add or remove repetitions with
[`Mint` and `Burn`](/blockchain/instructions.md#mint-burn). Afterwards, register
the trigger again if you still need it.

## Pausing a Trigger

Set the metadata key `__enabled` to `false` to stop a trigger without removing it.
Set it to `true`, or remove it, to resume. The CLI has a command for each:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## Authority and Permissions

The trigger authority is the account used to invoke the executable. Use a
dedicated technical account for long-lived time, pipeline, and by-call triggers so
the required permissions are explicit and isolated from an operator's personal
account. A data trigger's authority must own the object that the trigger watches.

The authority needs the permissions required by the executable instructions or
contract call. An account can register triggers for its own authority. To register
one for another authority, it needs `CanRegisterTrigger`. Only the trigger
authority, or an account with `CanExecuteTrigger`, can execute a by-call trigger.

Activating a contract can register the triggers in its manifest. These run under
the contract's own account.

### Data-trigger scope and capacity

A data trigger's filter must stay within subjects owned by its authority:

- an `Account` filter must name the authority's own account
- a `Domain`, `AssetDefinition`, `Nft`, or `Rwa` filter must name one domain,
  asset definition, NFT, or RWA owned by the authority
- a `Trigger` filter must name a trigger with the same authority
- a `Bond` filter must name an asset definition owned by the authority
- an `Asset` filter must constrain at least one of the asset, its asset
  definition, or a transfer's source or destination account, and each
  constraint must belong to the authority: an asset ID whose account is the
  authority, an asset definition it owns, or its own account

Every other data filter requires `CanRegisterGlobalDataTrigger { authority }`
for the trigger authority. This covers `Any`, a filter without a subject
matcher, a filter naming a subject the authority does not own, and the other
event families, such as `Peer`, `Role`, `Configuration`, `RuntimeUpgrade`, and
`Governance`. Iroha checks this permission directly on the registering
account's own permissions, so a role cannot confer it. Parliament grants or
revokes it for one account through a
`ProposeGlobalDataTriggerPermissionGovernance` proposal submitted by a bonded
citizen, and genesis must grant it before registering such a trigger. A direct
registration for another authority still requires `CanRegisterTrigger` outside
genesis.

Iroha rechecks the scope each time the trigger would fire. An owned-scope
trigger is skipped while its authority no longer owns the subject, and a
global trigger is skipped while the registering account lacks the permission.

Consensus admits at most 64 data triggers for one authority and 4,096 data
triggers globally. Exact subject and event-family indexes select candidates in
canonical identifier order. One originating transaction can cause at most 256
data-trigger firings, including cascades. A chain of triggers can be as deep as
the `smart_contract.execution_depth` parameter, which is 3 by default. Every
indexed filter check, firing, native instruction, and VM instruction consumes
the same block gas budget.

A data-trigger cascade is atomic with the transaction, time-trigger firing, or
pipeline-trigger firing that emitted the event. If a trigger fails, exceeds the
firing or depth limit, or exhausts the gas budget, Iroha rolls back the cascade
together with its origin.

## Retry Policy

Time triggers can opt into a retry policy. A retry policy sets:

- `max_retries`: how many retry attempts are allowed after an initial failed
  firing
- `retry_after_ms`: how long Iroha waits before a retry becomes eligible

Only scheduled time triggers accept a retry policy. When the retry budget is
exhausted, the trigger is unregistered.

## Queries

Use the trigger queries to inspect trigger state:

- [`FindTriggers`](/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/reference/queries.md#triggers-contracts-transactions-and-blocks)

See also:

- [Event trigger example](/blockchain/trigger-examples.md)
- [Events](/blockchain/events.md)
- [Instructions](/blockchain/instructions.md)
- [Permissions](/blockchain/permissions.md)
