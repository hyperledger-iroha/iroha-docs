# Staking rewards

SORA Nexus automatically shares funded validator rewards with the accounts that nominated that validator. Validators and treasury operators do not submit recipient lists.

Rewards use only XOR actually received through authenticated fee conversion. Staking principal and newly minted tokens never fund rewards.

## When stake earns

Each validator earns its gross reward from authenticated service counts for a Honiara calendar month. The payout binding counts finalized blocks signed by validators whose registration was active on its staking-authority lane at the service height. The reward split uses the eligible stake committed at the end of each finalized service block. Conversion and claim balances do not determine past shares.

Only bonded self-stake and bonded nominations earn. A deposit starts earning in its committed block.

An amount requested for unbonding stops earning in that request's committed block, even while committee retention or slash liability continues. Slashing changes eligible stake from its application block onward without rewriting earlier exposure.

## How rewards are divided

Commission is zero. Descriptive validator metadata cannot impose a commission.

With constant eligible stakes of `20` for the validator, `30` for one nominator and `50` for another, a reward of `100` XOR allocates `20`, `30` and `50` XOR respectively.

Consecutive service blocks with identical stakes form a group. For a validator's gross reward `G` in minor units and total service count `T`, a group spanning cumulative service counts `P` through `C` receives `floor(G*C/T) - floor(G*P/T)`.

Each group divides its amount proportionally using exact stake quantities. Remaining minor units go to the largest fractional remainders, with canonical account order resolving ties. Every minor unit is preserved.

A service group with no eligible stake assigns its reward to the validator that performed the service.

## Accrual and withdrawal

Conversion reserves the funded XOR before any claims become available. Each funded allocation advances by at most one bounded exposure page per committed block, before customer instructions run. The next conversion for the same payout binding waits for those pages to finish.

Funding and accrual can therefore be delayed; no validator action is needed to approve a nominator's share. Accrual creates no blocks or transactions; a completely idle chain waits for ordinary submitted work or certified lane merges to produce another block.

Withdraw available rewards with an authenticated `ClaimPublicLaneRewards` instruction. The recipient signs a `PublicLaneRewardClaimPlanV1` containing its network scope, an expiry height and one `fee_claim`. The claim binds the conversion lifecycle seal, the beneficiary identity and revision, the reward pool's XOR asset, the recipient's XOR asset, the complete claimable amount and the next claim sequence. Missing, stale and no-op claims are rejected before funds move. Amounts below the fee policy's payment threshold stay reserved and keep accumulating; they are never forfeited.

`GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account>` reports the current beneficiary's accrued XOR, including amounts below the payment threshold, when the requested lane is active and matches the active payout binding's reward lane. An inactive binding produces an empty list even if rewards remain reserved. `iroha --fee-payer authority app staking claim-rewards --lane-id <LANE_ID> --claim-plan <PATH>` submits a Norito JSON claim plan; the recipient defaults to the configured authority.

Account recovery preserves beneficiary history so the authenticated successor can receive outstanding and delayed rewards. Unbonding, exit and validator rebinding do not erase captured entitlements.

Claims are replay protected, and a failed payment rolls back the claim and its accounting. Restart reconciliation checks funded allocations, credited entitlements, claims and reserved custody. Rewards stay separate from staking principal, so accrual does not change bonded stake, and every committee member keeps one equal consensus vote.

Sealed exposure pages and reward receipts stay in the authenticated original blockchain archive. Live state keeps bounded page tails, compact history references and checkpoints, and unpaid balances. Once an earning month has ended, its tail page can leave live state before delayed funding arrives; accrual reads the archived page when needed.

The remaining month references are retired only after all funding and accrual finish and durable wallet settlement proves that no later fee credit can arrive for that month. If the archive is unavailable, processing waits without partially changing balances or claims. Recorded reward entitlements do not expire.

Qualification of automatic funded conversion and signed claims by several nominators on a real multi-peer network remains open in the pinned candidate. See the pinned [public lane staking specification](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/nexus_public_lanes.md) and [reward accrual implementation](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_core/src/validation_fee_rewards.rs).
