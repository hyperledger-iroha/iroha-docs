# Sponsor Fees for a Private Data Space {#sponsor-fees-for-a-private-dataspace}

Fee sponsorship lets users submit transactions without holding XOR. The user still signs the transaction. The signed fee section names a sponsor program, and the ledger takes the fee from the balance that the sponsor put in that program.

A sponsor program is an on-chain record owned by one account. It has:

1. a revision, which is a fixed set of rules and spending limits
2. a vault, which is a balance set aside for this program only
3. enrolled users, who may charge fees to it

A client selects one exact program and revision:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

If the sponsor cannot pay, the transaction is rejected. The ledger never charges the user instead.

This page shows two common patterns:

- **Free user writes**: the sponsor pays XOR and the user pays nothing.
- **Local-token fees**: the user pays the sponsor in an app token, and the sponsor pays the network in XOR.

::: warning Sponsorship works on the global ledger only
A private data space that runs its own ledger root is still attached to SORA Nexus, but it sets its own fee currency, which exists only inside that data space, and rejects sponsor programs. Its users must hold that currency.
:::

Rehearse sponsorship on Taira or a private test network first. A new private data space is an operator and governance change on SORA Nexus; it is not created by client configuration.

## Example Values

The commands below use these placeholders:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

Use canonical I105 account IDs unless your deployment has active account aliases for the same accounts.

## 1. Prepare the Data Space {#_1-prepare-the-dataspace}

Start from the private data space catalog and routing work described in [Connect to SORA Nexus Data Spaces](/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). An operator-facing fragment looks like this:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

A lane is `public` or `restricted`. The data space ID is derived from `manifest_hash`. A routing rule matches one exact account, an instruction name, or both.

A data space catalog entry does not create an independently signed root. A data space with its own root stays attached to SORA Nexus, but it has its own committed fee currency and policy; public sponsor vaults cannot authorize its private-root fees. Establish the execution root before designing sponsorship.

Before moving to user transactions, check that:

- the private lane appears in the node `/status` response
- user accounts are admitted by your private onboarding flow
- the sponsor account exists
- the network's fee policy names a sponsor custody account (step 5)

## 2. Register Assets in the Data Space {#_2-register-assets-in-the-dataspace}

Register the asset definitions that users will hold inside the private data space before you wire them into application logic. For the local-token fee pattern, the tutorial uses `usage#billing.team`:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

First set up the domain and SNS lease that own the asset namespace. Create a secret-free `AliasSetupPlanRequestV1` intent for `$BILLING_DOMAIN`, including the numeric `team` data space ID, canonical owner, lease term, and current quote guard:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Then register the asset definition. The canonical `--id` is the network-level asset definition ID. The alias is what developers and end users should use in data space code:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

Mint or transfer the local token to a user during onboarding:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Check the user's balance:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Use the same pattern for application assets in the data space. Register one asset definition per token, give each one a data space alias, and refer to the alias from SDK code instead of hard-coding canonical asset definition IDs.

## 3. Register User Aliases

Accounts are still canonical I105 account IDs. User-facing names are account aliases, and aliases should be non-sensitive handles such as `alice@team` or `alice@members.team`. Do not use phone numbers or email addresses as aliases. Those belong in the private identifier flow in the next section.

Alias setup uses the same declarative planner as domain setup. Have the SDK or onboarding service create a secret-free `AliasSetupPlanRequestV1` intent whose account-alias entry targets `$USER`, selects the primary role, pins the numeric data space ID, and carries the current lease quote guard. Then plan and apply it as one atomic transaction:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

If the user should not pay XOR, use the approved sponsor-aware onboarding service to construct and submit the setup transaction. Do not split lease acquisition and alias binding into independent application transactions.

After the alias is bound, verify it from the CLI:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

For new account creation, prefer an onboarding service that builds `NewAccount` with a stable `uaid` and, if needed, an initial `label`. The simple `account register --id` command only registers the canonical account ID.

## 4. Keep Phone Numbers and Email Addresses Private

An account alias is a public handle and must not contain a private phone number or email address. Keep private contact details out of transaction metadata, logs and world state.

If users must be found by phone number or email address, use a [RAM-LFE identifier claim](/blockchain/ram-lfe.md#claim-an-identifier). It stores only an opaque identifier on the ledger, but the policy owner and the serving node see the raw value. Claims on encrypted input are unavailable. Fee sponsorship does not depend on this step.

## 5. Check the Fee Policy

Fees are chain state, not node configuration. Genesis sets one custom parameter named `root_fees_v1`:

| Field                                     | Meaning                                                      |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id`                            | Fee currency. On the global ledger this is the network's XOR |
| `fee_sink_account_id`                     | Account that receives fees that transfer instead of burn     |
| `sponsor_vault_custody_account_id`        | Account that holds the balances of all sponsor programs      |
| `successful_claim_fee_exempt_authorities` | Accounts that pay no fee for a successful public XOR claim   |
| `base_fee`                                | Charge for every ordinary transaction                        |
| `per_byte_fee`                            | Charge for each byte of the signed transaction               |
| `per_instruction_fee`                     | Charge for each native instruction                           |
| `per_gas_unit_fee`                        | Charge for each unit of measured execution gas               |

The SORA Nexus genesis template sets `per_instruction_fee` to `0.001`, `per_gas_unit_fee` to `0.00005`, and the other two rates to `0`. Governance can change the rates and the sink; the change applies from the next block. The currency and the sponsor custody account cannot change after genesis.

The network fee is burned. A successful transaction pays for the work it did, never more than the limit it signed. A transaction that is rejected while it executes also pays for its work. A transaction refused at admission pays nothing.

## 6. Create and Fund the Sponsor

Generate a sponsor key pair if needed:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Convert the public key into the account format for your network:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Register the sponsor account through your private onboarding flow:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Send the sponsor XOR from a treasury, claim account, or another funded account:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Sponsor vault assets must use the `Global` balance policy. Funding the sponsor's ordinary account alone does not fund the isolated program vault, and one program cannot consume another program's balance.

For Taira rehearsals, use the public faucet as shown in [Get Testnet XOR on Taira](/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### Write the Revision

Save the rules and limits as `revision.json`. This revision pays for transfers of the app token and for log messages, and only for enrolled users:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- A rule lists exact operations. There is no wildcard, and a matching deny rule overrides an allow rule. Selectors can also name a deployed contract with its code hash and entrypoints, an exact IVM program hash, or multisig operations.
- `per_transaction` is the most that one transaction can cost. The other limits apply to a block, to the whole program, and to one user in an epoch of `epoch_length_blocks`. All four must be greater than zero.
- `reserve_floor` is the balance that sponsorship may not use.
- A revision cannot be edited. To change a rule or limit, stage revision 2.

### Create, Fund, and Activate the Program

The sponsor signs these five instructions, in this order. The CLI has no dedicated command for them, so this example uses the Python SDK:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` is the only account that can receive a withdrawal from the vault. It must be registered, and it cannot change later. `activate_at_height` is the earliest block at which the revision can take effect. Activation is refused unless the program has at least one enrolled user or is a data space default, and its vault holds at least `reserve_floor` plus `per_transaction`.

A sponsor can delegate this work. `CanManageFeeSponsorProgram` lets another account manage all programs of one sponsor. `CanEnrollFeeSponsorProgram` lets an account enroll and remove users in one program. Only the sponsor itself can withdraw.

## 7. Enroll a User

Enroll each further user account in the program, for example from your onboarding service:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

You can enroll an account ID before the account exists. Its first sponsored transaction can then register it, if a rule allows that instruction. Enrollment does not grant permission to run any instruction.

To cover everyone whose transactions are routed to your data space, set the revision's eligibility mode to `enrolled_or_route_default`, and have operators name the program in the data space catalog:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

A deny rule takes precedence over an allow rule. A data space's `fee_sponsor_program_id` grants route-default eligibility only if the active revision permits it; the transaction must still name its exact program and revision. Activation can be postponed until outstanding allocations from the previous revision expire.

For onboarding services, log:

- user account
- sponsor program and revision
- data space or application
- approval ticket or governance decision

## 8. Submit a Sponsored Transaction

Select the program with the global fee options:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Every submission follows the same sequence. The CLI and the SDK helpers do it for you:

1. Build the exact unsigned transaction with the program and revision.
2. Sign `POST /v1/fees/quote` with the user's key. The node answers with the charges, the program's remaining capacity, and a maximum for each charge.
3. Put those maximums in the transaction, sign it, and submit it.

A quote does not reserve money. The node checks again when it admits the transaction, and then reserves the signed maximum until the block is final.

| SDK        | Select the sponsor                                       | Quote and sign            | Read the program             |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust       | `FeePaymentIntent::sponsor`                              | `quote_fees`              | `find_fee_sponsor_program_by_id` |
| Python     | `sponsor_fee_payment`                                    | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Do not put fee settings in transaction metadata. The keys `fee_sponsor`, `gas_asset_id`, and `gas_limit` are rejected.

## Pattern 1: Users Pay No Fees

Use this when the application or operator absorbs all network fees.

Developer checklist:

1. Keep the user's normal transaction payload unchanged.
2. Select the sponsor program and revision as the fee payer.
3. Quote, then sign as the user.
4. Submit through the private data space route.

The user account does not need a XOR balance. The program's vault must keep enough XOR above `reserve_floor` to cover the fees.

## Pattern 2: Users Pay a Local Token

Use this when users should not hold XOR, but the data space still wants an internal app fee, credit spend, or quota token.

In this pattern, the local token is an application payment. It is not the network fee asset. The sponsor still pays the network fee in XOR.

For example, use a local token in the private data space:

```text
usage#billing.team
```

Fund users with `usage#billing.team` during onboarding, subscription renewal, or quota allocation. Then make the user transaction atomic:

1. transfer local tokens from the user to the sponsor
2. perform the requested app operation
3. select the sponsor program so that the sponsor pays XOR

A minimal CLI smoke test is just the local-token transfer sponsored by XOR:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

For a real app, do not submit the local-token payment as a separate best-effort transaction. Build one signed transaction containing both the payment and the business instruction, or expose a contract entrypoint that collects the local token before applying the business operation.

Keep conversion policy in your app or contract:

- which operation costs how many local token units
- how local token inflow maps to sponsor XOR top-ups
- what happens when user balance is too low
- what happens when the program's vault or budget is exhausted

Every instruction in the transaction must match an allow rule of the program's revision, including the token transfer.

## Debug Failed Sponsored Transactions

A rejection carries a stable code, whether a retry can help, the ledger height, and the program and revision:

| Code | What to check |
| --- | --- |
| `program_not_found`, `revision_not_found` | The program ID or revision number in the request. |
| `program_not_active`, `revision_not_active` | The program is staged, paused, or closing, or another revision is active. |
| `beneficiary_not_eligible` | The user is not enrolled, and the route has no matching default program. |
| `operation_not_allowed`, `operation_denied` | No allow rule matches an instruction, or a deny rule does. |
| `fee_asset_not_covered` | The revision has no budget for the fee currency. |
| `program_transaction_limit_exceeded` | The fee is above `per_transaction`. |
| `program_block_budget_exhausted` | Wait for the next block. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Wait for the next epoch, or activate a revision with a higher limit. |
| `vault_insufficient` | Fund the program. The balance must stay above `reserve_floor`. |
| `invalid_gas_limit`, `signed_limit_exceeded` | Gas bound and signed maxima against a fresh quote. |
| `invalid_program_configuration` | The data space runs its own ledger root, or the program record is invalid. |

Keep the original transaction hash and fee rejection details when investigating an ambiguous submission. Confirm its status before building a replacement.

When debugging pattern 2, also check the sponsor's free XOR, which you use to refill the vault, and the user's token balance:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## Operate the Sponsor

Treat the sponsor as a treasury account:

- keep separate sponsor keys for testnet, staging, and mainnet
- alert before the vault balance reaches `reserve_floor`
- set limits that match measured traffic, with a low `per_beneficiary_epoch`
- rate-limit sponsored writes in your application or gateway
- unenroll users when they leave the data space
- reconcile user transaction hashes, local-token payments, and the fee receipt in each transaction result

Stop one user with `UnenrollFeeSponsorBeneficiary`. Stop the whole program with `PauseFeeSponsorProgram`:

| Instruction                   | Effect                                                              |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram`      | Rejects new sponsorship. The vault can be withdrawn                 |
| `BeginCloseFeeSponsorProgram` | Starts closing a paused program                                     |
| `WithdrawFeeSponsorProgram`   | Sends vault balance to the payout account of a paused or closing program |
| `CloseFeeSponsorProgram`      | Closes the program for good. Its name cannot be used again          |

The Python SDK has a builder for each one, such as `Instruction.pause_fee_sponsor_program`.

## Related Pages

- [Connect to SORA Nexus Data Spaces](/get-started/sora-nexus-dataspaces.md)
- [Operate Iroha 3 via CLI](/get-started/operate-iroha-via-cli.md)
- [Assets](/blockchain/assets.md)
- [Permissions](/blockchain/permissions.md)
- [Permission Tokens](/reference/permissions.md)
- [Fee policy, program lifecycle, and quote protocol](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [Typed sponsor-program instructions](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
