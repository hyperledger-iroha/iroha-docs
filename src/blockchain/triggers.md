# Triggers

Triggers bind an event filter to an executable action. When an event matches
the trigger's filter, Iroha evaluates the trigger action as part of block
execution.

## Structure

A registered `Trigger` contains:

- `id`: a `TriggerId` wrapping a `Name`
- `action`: the executable, authority, filter, repetition policy, retry policy,
  and metadata

The action contains:

- `executable`: `Instructions`, `ContractCall`, `Ivm`, or `IvmProved`
- `repeats`: `Indefinitely` or `Exactly(n)`
- `authority`: the account that invokes the executable
- `filter`: an `EventFilterBox`
- `retry_policy`: optional retry behavior for scheduled time triggers
- `metadata`: arbitrary trigger metadata

## Event Filters

Trigger conditions use the same event-filter model as subscriptions. The
top-level event filter can match:

- pipeline events
- data events
- time events
- trigger execution events
- trigger completion events

Prefer the narrowest filter that matches the workflow. Broad filters are useful
for diagnostics, but they increase work during block execution.

See [Filters](/blockchain/filters.md) for the current filter families.

## Time Triggers

Time triggers use a time event filter. When the world state view reaches a
matching time condition, Iroha executes the trigger action under the trigger
authority. Time triggers are the trigger kind that can use the retry policy
described below.

## Repetition

`Repeats::Indefinitely` keeps a trigger active until it is unregistered.

`Repeats::Exactly(n)` allows the trigger to fire a fixed number of times. When
the count is exhausted, register a new trigger if the same behavior is needed
again.

## Authority and Permissions

The trigger authority is the account used to invoke the executable. Use a
dedicated technical account for long-lived triggers so the required permissions
are explicit and isolated from an operator's personal account.

The authority needs the permissions required by the executable instructions or
contract call. Outside genesis, a direct `Register::trigger` for another
authority requires `CanRegisterTrigger { authority }`. Contract activation may
register a manifest trigger under the contract's own registered subject.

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

Iroha admits at most 64 data triggers per trigger authority and 4,096 data
triggers in total. For each data event, it looks up candidates in an index keyed
by exact subject and event family and evaluates them in trigger-ID order;
events emitted by a firing trigger are processed depth-first before the next
candidate. One transaction can fire data triggers at most 256 times, including
cascades, and nesting is bounded by the smart-contract `execution_depth`
parameter. Index scans, filter checks, firings, and the instructions and IVM
execution of trigger bodies all draw on the shared block gas budget.

A data-trigger cascade is atomic with the transaction, time-trigger firing, or
pipeline-trigger firing that emitted the event. If a trigger fails, exceeds the
firing or depth limit, or exhausts the gas budget, Iroha rolls back the cascade
together with its origin.

## Retry Policy

Time triggers can opt into a retry policy. A retry policy sets:

- `max_retries`: how many retry attempts are allowed after an initial failed
  firing
- `retry_after_ms`: how long Iroha waits before a retry becomes eligible

When the retry budget is exhausted, the trigger is unregistered.

## Queries

Use the current trigger queries to inspect trigger state:

- [`FindTriggers`](/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/reference/queries.md#triggers-contracts-transactions-and-blocks)

See also:

- [Event trigger example](/blockchain/trigger-examples.md)
- [Events](/blockchain/events.md)
- [Instructions](/blockchain/instructions.md)
- [Permissions](/blockchain/permissions.md)
