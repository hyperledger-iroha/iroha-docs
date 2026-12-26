# Validators and Staking

Validators are the peers that propose, check, and finalize blocks. On a
Nominated Proof-of-Stake (NPoS) network, accounts become eligible to run a
validator by locking XOR. Other accounts can support a validator by delegating
their own XOR to it. This page explains how to join, how elections and rewards
work, how to withdraw, and what happens when a validator breaks the rules.

This page covers networks whose signed genesis selects NPoS consensus, such as
SORA Nexus. On a permissioned network, administrators choose the validators
and nobody stakes. See [Governing a permissioned network](/blockchain/governance.md#governing-a-permissioned-network)
and [Peer management](/guide/configure/peer-management.md).

::: warning Release status

Registration, staking, elections, funded rewards, and penalties are
implemented. Rotating validators between epochs is not yet qualified for
production networks.

:::

## Terms

| Term | Meaning |
| --- | --- |
| Validator account | The account that owns a validator registration and its self-stake |
| Peer identity | The consensus key of the node that votes for that validator |
| Self-stake | XOR that the validator account bonds to itself |
| Nomination | XOR that another account delegates to a validator |
| Epoch | A fixed number of blocks between elections, 3,600 by default |
| Committee | The validators that vote during one epoch |
| Escrow | The ledger account that holds bonded XOR |
| Lane | An execution lane. Lane `0` is the global lane that elects the main committee |

All stake uses the XOR asset that genesis fixed for the network. Amounts can
have up to nine decimal places.

## How elections work

<EpochTimeline>

1. The current committee votes during epoch `E`.
2. The last block of epoch `E` freezes the candidates and selects the next
   committee.
3. During epoch `E + 1`, the selected validators prepare their keys.
4. If all of them are ready, they vote from the start of epoch `E + 2`. If not,
   the current committee stays.

</EpochTimeline>

An election takes two epochs, so that new validators can prepare their keys
before they vote. For an election at the end of epoch `E`:

1. **Freeze the candidates.** At the last block of epoch `E`, the ledger reads
   the registered validators from the state before that block.
2. **Filter.** A candidate stays in the pool if its registration covers the
   whole target epoch, its key and proof of possession are valid, and its
   self-stake reaches `min_self_bond`.
3. **Rank.** The ledger gives each remaining candidate a rank from a hash of
   the network, the epoch, a random seed, and the peer identity. The seed comes
   from the network's threshold random beacon.
4. **Select.** The best-ranked candidates form the next committee, up to
   `max_validators`. The committee size is always `3f + 1`: 4, 7, 10, and so
   on, up to 31.
5. **Prepare.** During epoch `E + 1`, the selected validators create their
   shared beacon keys and prove that they hold them.
6. **Activate or keep.** At the end of epoch `E + 1`, the current committee
   certifies the result. If every selected validator is ready, the new
   committee votes in epoch `E + 2`. If one is missing, the current committee
   stays.

Stake makes a validator eligible. It does not buy extra votes or better odds:
every eligible candidate has the same chance, and every committee member has
one vote.

For example, suppose 12 candidates are eligible and `max_validators` is 31. The
ledger selects 10, because 10 is the largest `3f + 1` size that 12 candidates
can fill.

A validator that missed its readiness proof gets the status
`AwaitingReadiness`. New elections skip it until its owner renews the
registration with `iroha app staking rebind`.

## Become a validator

You need a synchronized node, its consensus private key, and a validator
account that holds enough XOR for the self-stake and fees.

### 1. Prepare a plan

Every staking payment needs a monetary plan: a small file that fixes the
exact accounts, amount, and expiry height. You sign it with the transaction, so
the ledger rejects the payment if any of those facts changed. Write your
request to a file:

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

Then ask a node for the plan:

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

The answer includes the observed block, your balance, and the plan. Check them,
and save the `plan.value` object as `candidate-plan.json`. This command only
reads the ledger.

`valid_for_blocks` can be at most one epoch. The other operation kinds are
`Bond`, `FinalizeUnbond`, and `ClaimRewards`.

### 2. Register

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

The activation height must match the one in the plan. The key file must be an
absolute path to a file that only you can read (mode `0600`). The command signs
the registration with the peer key, so nobody can register your peer without
your consent.

`--delegation-limit-xor` and `--operator-commission-bps` set your delegation
terms. The limit caps all nominations together. The commission is your share of
rewards before stakers are paid, in hundredths of a percent, so `500` is 5%.
These terms stay fixed for the registration. Leave out both options to accept
no nominations.

### 3. Prepare for the committee

Your registration starts as `PendingActivation` and becomes `Active` at the
activation height. When an election selects you, your node must take part in the
key ceremony during the next epoch. Follow the progress with:

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

Submit your credentials and readiness proof with
`iroha app nexus public-lane committee-submit --file operation.json`. For a
committee that starts at height `H`, get your credentials into a block by
`H - 3` and your readiness proof by `H - 2`.

### Validator statuses

| Status | Meaning |
| --- | --- |
| `PendingActivation` | Registered, waiting for the activation height |
| `Active` | Eligible for election |
| `AwaitingReadiness` | Missed a readiness proof and must renew |
| `Exiting` | Leaving, waiting for the release time |
| `Exited` | The release time has passed and no committee duty remains |
| `Slashed` | Penalized and removed from new elections |

## Delegate to a validator

First read the validator's terms:

```bash
iroha app nexus public-lane validators --lane 0
```

Prepare a `Bond` plan, then sign the nomination with the same terms that the
validator registered:

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

Signing the terms proves that you agreed to them. The ledger rejects a
nomination when the terms differ, when it would exceed the validator's limit, or
when your resulting stake is below `min_nomination_bond`.

A nominated validator can be penalized, and your stake can then lose value too.
Read [Penalties](#penalties) before you delegate.

## Rewards

Validators earn from fees that users pay. The protocol does not create new XOR
for rewards.

1. Under the governed validation-fee policy, the network charges for payments in
   the policy's payment asset.
2. A governed contract converts the collected fees to XOR.
3. The ledger places the XOR it received in a protected reward pool and divides
   it by the blocks each validator served in each calendar month.
4. For each validator, the commission is paid first. The rest is split between
   the validator and its nominators in proportion to their bonded stake.

For example, a validator earns 100 XOR in a month. It holds 20% of the bonded
stake, and two nominators hold 30% and 50%:

| Commission | Validator | First nominator | Second nominator |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

Rewards accrue automatically for the stake you held at the time. Stake that
you are withdrawing stops earning in the block where you schedule the
withdrawal.

A network pays rewards only after governance has enacted a validation-fee
policy and a payout setup. See [SORA Parliament](/blockchain/governance.md#sora-parliament).

### Claim rewards

Check your balance through Torii at
`GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>`.
The `claimable` field is true once the amount reaches the policy's payment
threshold. Smaller amounts stay reserved for you and keep adding up.

Prepare a `ClaimRewards` plan, then claim:

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

Only the recipient can sign a claim. Claims have no deadline.

## Withdraw stake

Withdrawing takes two transactions with a waiting period between them:

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

Choose a unique request hash and keep it, because the second command needs it.
The release time must be at least `unbonding_delay_ms` after the first
transaction. The ledger pays out only when both conditions are met:

- the release time has passed
- the stake can no longer be penalized for blocks that it backed

The second condition can take longer than the first. With the default
parameters, it adds 10,800 blocks after the last block that the stake backed. A
matured withdrawal has no deadline.

A partial withdrawal must leave a nomination of at least `min_nomination_bond`.
Otherwise withdraw all of it.

## Leave the validator set

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

An exit removes the validator from later elections. It does not end service
that is already scheduled. Keep the node running until the current committee
hands over: the validator still votes, and can still be penalized, until then.
If no replacement committee is ready, the current one stays in place.

Then withdraw the self-stake as described above. Withdrawing the last of the
self-stake also starts an exit. The ledger frees the peer identity only after
all stake on the registration has been paid out. To return later, register with
a new peer identity.

## Penalties

A validator is penalized, or slashed, when signed evidence proves that it broke
the consensus rules.

| Evidence | What the validator signed |
| --- | --- |
| Proposal equivocation | Two different proposals for the same height and view |
| Vote equivocation | Two different votes in the same round |
| Timeout equivocation | Two conflicting timeout messages for the same view |
| Invalid proposal | A proposal whose signed fields break the protocol |
| Conflicting certificates | Commit certificates for different blocks in the same view |

Two commit certificates from different views also prove a safety failure, but
they do not show who caused it. The ledger records them without a penalty.
Being offline is not evidence and is not slashed.

### From evidence to penalty

1. Peers exchange evidence over the consensus network. There is no transaction
   or API to submit it.
2. A validator includes the evidence in a block, and every validator checks the
   signatures. The ledger records it with the status `pending`. Evidence is
   accepted up to `evidence_horizon_blocks` after the offence.
3. After `slashing_delay_blocks`, the ledger applies the penalty at the start of
   a block and marks the evidence `applied`. Nothing can cancel it.

The penalty is `max_slash_bps` of the stake that backed the validator at the
offence height. The default policy in the genesis templates is 10,000, which is
100%. The validator's self-stake pays first. Nominators share any remainder in
proportion to their stake. Stake that was added after the offence is not
touched, but stake that is being withdrawn can still be slashed. Slashed funds
go to the policy's sink account. The penalty also removes the validator from
later elections.

An operator can read recorded evidence:

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

The model also defines `SlashPublicLaneValidator` for manual penalties. The
built-in executor accepts it only in genesis.

## Parameters

Two on-chain parameters control staking. Genesis sets both.

`sumeragi_npos_parameters` controls elections and evidence:

| Field | Default | Meaning |
| --- | --- | --- |
| `max_validators` | `31` | Largest committee size, a `3f + 1` value from 4 to 31 |
| `min_self_bond` | `1000` | Smallest self-stake that can be elected |
| `min_nomination_bond` | `1` | Smallest nomination |
| `epoch_length_blocks` | `3600` | Blocks in an epoch, fixed after genesis |
| `evidence_horizon_blocks` | `7200` | How long evidence is accepted, fixed after genesis |
| `slashing_delay_blocks` | `3600` | Wait before a penalty, fixed after genesis |

`public_lane_staking_v1` controls the funds. The values below are the defaults
that the genesis tools write:

| Field | Default | Meaning |
| --- | --- | --- |
| `min_validator_stake` | `1` | Smallest initial stake. `min_self_bond` also applies |
| `unbonding_delay_ms` | `0` | Minimum time before a withdrawal can be paid |
| `max_slash_bps` | `10000` | Penalty, in hundredths of a percent |
| `max_stake_shares_per_validator` | `256` | Stakers per validator |
| `max_pending_unbonds_per_share` | `8` | Open withdrawals per staker and validator |

Networks choose their own values. For example, the Taira genesis template sets
`unbonding_delay_ms` to 1,814,400,000, which is 21 days. Read the live values
with `iroha ledger parameter list all`.

Each node's `[nexus.staking]` configuration selects how lanes get validators.
Public lanes use `public_validator_mode = "stake_elected"` and restricted lanes
use `restricted_validator_mode = "admin_managed"`.

## APIs and monitoring

| Route | Returns |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | Validators, peers, stake, and status |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | Stake shares and pending withdrawals |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | Unclaimed rewards for one account |
| `POST /v1/nexus/staking/prepare` | An exact plan for one staking payment |
| `GET /v1/sumeragi/evidence` | Recorded evidence, for operators |

Useful Prometheus metrics include `nexus_public_lane_validator_total`,
`nexus_public_lane_validator_activation_total`,
`nexus_public_lane_stake_bonded`, `nexus_public_lane_unbond_pending`, and
`nexus_public_lane_slash_total`.

The staking instructions are listed in the
[data model source](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs).

## Related topics

- [Consensus](/blockchain/consensus.md)
- [Governance and Runtime Upgrades](/blockchain/governance.md)
- [Performance and metrics](/guide/advanced/metrics.md)
- [Public lane staking specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
