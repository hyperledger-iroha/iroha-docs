# Event Trigger Example

This example plans a data trigger step by step. A data trigger runs an action when
a ledger object changes. Account IDs in the example do not contain a domain.

Suppose a network has:

- a canonical account controlled by Alice's key
- a canonical account controlled by the Mad Hatter's key
- an asset definition projected as `tea` under `wonderland.universal`
- a balance of that asset held by each account

The goal is to register a trigger that observes Alice's tea balance and
transfers tea from the Mad Hatter account when the matching data event is
emitted.

## 1. Prepare accounts and assets

Register the participating accounts and the asset definition first. An account ID
comes from the account's controller, such as its key. Domains use the
`domain.dataspace` form:

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

The asset definition still has a canonical opaque address. Store or query that
address after registration and use it in the trigger action.

## 2. Choose the trigger authority

The trigger authority is the account that the trigger runs as. For a data trigger,
the authority also decides what the trigger can watch. It must own the exact
object that the filter names.

To watch Alice's tea balance, the authority can be:

- Alice's account, because it holds the balance
- the account that owns the `tea` definition

Any other account, such as a dedicated technical account, cannot watch this
balance. The exception is an authority for which Parliament has granted
`CanRegisterGlobalDataTrigger`. See
[Data-trigger scope](/blockchain/triggers.md#data-trigger-scope-and-capacity).

This example uses the owner of the `tea` definition. That account does not hold
the Mad Hatter's tea, so it needs a permission to move it. The Mad Hatter grants
the authority `CanTransferAsset` for that exact balance.

## 3. Define the executable

The executable is the instruction sequence the trigger submits when the event
filter matches. For this example, it contains one transfer:

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

Use the SDK's typed builders for the final transaction payload. Parse or query
canonical IDs before you build the executable.

## 4. Define the event filter

Use a data-event filter that narrows events to the object you care about:

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

Match only the event that you need, such as assets added or removed. This transfer
itself changes Alice's balance. If the filter also matches that change, the
trigger fires again and again until it reaches the depth limit, and the whole
transaction fails. Here, match only removed assets, so the transfer that adds tea
does not match.

A filter that matches every data event needs `CanRegisterGlobalDataTrigger`.

## 5. Register the trigger

Register the trigger with:

- a stable `TriggerId`
- the executable instruction sequence
- `Repeats::Indefinitely` or `Repeats::Exactly(n)`
- the trigger authority
- the event filter
- optional metadata

Trigger registration itself is a normal transaction. The trigger authority can
sign it. Another account needs `CanRegisterTrigger` for that authority.

## Execution order

A data trigger runs inside the transaction that caused the event:

1. The instructions of the transaction run and emit data events.
2. Each event is matched against the registered data triggers.
3. A matching trigger runs at once. Its instructions can emit more events, which
   can fire more triggers. By default, this chain can be three triggers deep.
4. The transaction and all triggers succeed together or fail together. If the
   Mad Hatter has no tea left, the trigger fails, and the transaction that changed
   Alice's balance fails too.

If a trigger uses `Repeats::Exactly(n)`, Iroha removes it after the last run.
Mint more repetitions before that, or register the trigger again.
