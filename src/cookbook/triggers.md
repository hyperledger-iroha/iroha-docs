# Triggers

## Outcome

Store a small program on the ledger and run it later. You will register a
trigger that may run three times, execute it once, wait for Applied finality, and
confirm its successful completion from committed block history.

## Prerequisites

- A generated local network from [Launch Iroha](/get-started/launch-iroha.md),
  with `./localnet/client.toml`, and the current `iroha` CLI.
- The network's operator key, for the completion history. The generated network
  stores it in `./localnet/runtime/operator-signer.key`.

An account may register, run, and remove its own triggers without a special
permission. To run the recipe on Taira, use `taira.client.toml` and read the
completion as described in step 3.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Steps

### 1. Register an instruction-backed trigger

A trigger has an action, a filter that says when it runs, a repetition count, and
an authority. `--emit-instructions` prints a command's instructions instead of
submitting them, so you can use any CLI write as the action. A log message keeps
this example small:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` makes a trigger that runs only when somebody calls it. The
other filters are `time`, for a start time and an optional period, and `data`,
for ledger events such as a change to an account or asset.

The trigger's authority authorizes the instructions inside the action. It is the
signer unless you pass `--authority`.

### 2. Inspect the declaration before execution

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Confirm the I105 authority, the execute filter, the remaining repetitions,
and the single encoded instruction in `executable` before spending another
fee.

### 3. Execute and wait for both layers

The transaction and the trigger action have separate results. `--wait` waits
until the transaction is Applied. `--trace` also reads the trigger's completion
from block history, which needs the operator key:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

On a network where you are not an operator, leave out the key and `--trace`. Start
this command in a second terminal before you execute the trigger:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust clients build the same two typed instructions. Here `client` is an
`iroha::blocking::Client` that signs as the `AccountId` in `authority`:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Verify

Read the completion from committed block history and inspect the decremented
repetition count:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

At least one completion must report success. The trigger must remain active
with two executions left. A successful submission without a successful
trigger completion is not sufficient verification.

Remove the trigger when you finish:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Troubleshooting

- `Can't register trigger owned by another account` means that `--authority`
  names an account other than the signer. That needs `CanRegisterTrigger` for the
  named account. Another account needs `CanExecuteTrigger` to run your trigger
  and `CanUnregisterTrigger` to remove it.
- A transaction can reach Applied while the trigger action reports failure.
  Read the completion outcome and error; then check the trigger authority's
  permissions for every embedded instruction.
- A trigger that cannot be found means that the registration was rejected or that
  you use a different network.
- An error about operator authority means that the key file is missing, its path
  is not absolute, or the node does not accept the key.
- When repetitions reach zero, the network removes the trigger. Add more before
  that with `trigger mint --id "$TRIGGER_ID" --repetitions 3`, or register the
  trigger again.

## Source and related docs

- [By-call trigger integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Event and trigger integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Trigger instruction execution at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Triggers](/blockchain/triggers.md)
- [Trigger examples](/blockchain/trigger-examples.md)
- [Events](./stream-events.md)
