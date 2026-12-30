# Real-World Assets

Real-world assets (RWAs) model off-chain assets whose ownership or control
is tracked on-chain. In Iroha, an RWA is a registered ledger lot with a
generated identifier, an owner account, a quantity, business metadata,
provenance, and optional lifecycle controls.

::: warning

The default executor rejects every RWA instruction, also in the genesis block. On a
network that uses it, you can read RWA data, but the queries return nothing because
nobody can register a lot. To use RWAs, a network must install an
[executor](/blockchain/permissions.md#runtime-validators) that admits
`RwaInstructionBox`. The rest of this page describes what the instructions do on
such a network.

:::

To represent an off-chain asset on a network with the default executor, use a
[numeric asset](/blockchain/assets.md) for a divisible quantity, an
[NFT](/blockchain/nfts.md) for a single item, or a
[bond](/blockchain/financial-instruments.md#bonds) for debt.

RWAs are different from numeric asset balances:

- a numeric asset is a fungible balance held by an account
- an NFT is a unique on-chain record with one owner
- an RWA is a lot that can carry business metadata, quantity, holds,
  freezes, redemption state, provenance, and controller policy

Use RWAs when the ledger needs to represent a specific off-chain lot
instead of only a fungible balance.

## RWA Lot

An RWA lot contains:

- `id`: the generated canonical RWA identifier, displayed as
  `<hash>$<domain>`
- `owned_by`: the account that currently owns the lot
- `quantity`: the outstanding quantity represented by the lot
- `spec`: quantity specification, such as decimal scale
- `primary_reference`: the main off-chain receipt, certificate, invoice, or
  registry reference
- `status`: optional business status text
- `metadata`: compact JSON fields used for business context and indexing
- `parents`: source lots used to derive this lot
- `controls`: controller accounts, controller roles, and enabled controller
  operations
- `is_frozen` and `held_quantity`: lifecycle state enforced by the runtime

Keep the on-chain payload compact. Store large legal documents, inspection
reports, and audit bundles outside the WSV, then put a digest, URI, SoraFS
path, or manifest reference in RWA metadata.

## Identifiers

`RegisterRwa` does not accept a caller-chosen `id`, and it does not accept
an `owner` field. The transaction authority becomes the initial `owned_by`
account, and the runtime generates the `RwaId` in the target domain.

The textual form of an RWA ID is:

```text
<generated-hash>$<domain>
```

For example:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Applications should store their business identifier in `primary_reference`
or `metadata`, then discover the generated `RwaId` from
`RwaEvent::Created`, `FindRwas`, `/v1/rwas`, or the explorer route set
after the transaction commits.

## Lifecycle

Common RWA workflows include:

| Operation                                  | Behavior                                                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa`                              | Create a generated-ID lot in a domain; the transaction authority becomes `owned_by`.                                       |
| `TransferRwa`                              | Move quantity to another account. A full transfer can change `owned_by`. A partial transfer creates a separate child lot with a generated ID. |
| `HoldRwa`                                  | Reserve quantity. Requires a configured controller and `hold_enabled`.                                                     |
| `ReleaseRwa`                               | Remove held quantity. Requires a configured controller and `hold_enabled`.                                                 |
| `FreezeRwa`                                | Block ordinary owner operations. Requires a configured controller and `freeze_enabled`.                                    |
| `UnfreezeRwa`                              | Re-enable ordinary owner operations. Requires a configured controller and `freeze_enabled`.                                |
| `RedeemRwa`                                | Permanently subtract quantity from circulation. The owner or a controller may submit it when `redeem_enabled` is true.     |
| `MergeRwas`                                | Combine quantities from parent lots with the same domain and spec into a generated child lot. The child has no controls.   |
| `ForceTransferRwa`                         | Move quantity through a controller flow. Requires a configured controller and `force_transfer_enabled`.                    |
| `SetRwaControls`                           | Replace the lot control policy. Requires the owner or a controller.                                                        |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Update lot metadata. Requires the owner or a controller; frozen lots require a controller.                                 |

Held quantity cannot be transferred, merged, redeemed, or force-transferred. While
a lot is frozen, only a controller can transfer, merge, or redeem it.

There is no `UnregisterRwa` instruction. Retire an
off-chain lot with `RedeemRwa` when the represented quantity is delivered,
consumed, settled, or otherwise removed from circulation.

## Metadata and Controls

Use metadata for compact facts that help applications identify and verify
the lot:

- asset class, issuer, custodian, or registry reference
- warehouse, vault, ISIN, invoice, or certificate identifiers
- content hashes for attestations and legal documents
- SoraFS paths or manifest references for larger evidence bundles
- maturity, jurisdiction, or compliance tags used by off-chain services

`RwaControlPolicy` has these fields:

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

Controller accounts and roles can perform only the operations enabled by the
corresponding boolean flags. The policy has no transfer allow-list.

## Queries, Events, and APIs

Use [`FindRwas`](/reference/queries.md#assets-nfts-and-rwas) to list
registered RWA lots. Applications that need live updates can subscribe to
[`Rwa` data events](/blockchain/filters.md#data-event-filters) for created,
owner-changed, split, merged, redeemed, frozen, unfrozen, held, released,
force-transferred, controls-changed, and metadata events.

Torii exposes chain-state routes such as `/v1/rwas` and `/v1/rwas/query`,
plus explorer routes such as `/v1/explorer/rwas` and
`/v1/explorer/rwas/{rwa_id}` when that route family is enabled. Generated
clients should prefer the live
[`/openapi.json`](/reference/torii-endpoints.md#common-endpoints) document for
the exact response shape exposed by a node.

### Try It on Taira

Check whether public Taira currently has registered RWA lots:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

List the RWA routes exposed by the live Taira OpenAPI document:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Empty `items` output is expected when the network has no lots. Registration,
transfer, hold, freeze, and redemption are signed transactions.

## Try It

The examples below use the Python SDK surfaces from
[Shared Setup](/guide/tutorials/python.md#shared-setup). Replace the
account IDs, private keys, and generated lot IDs with values from your own
network before submitting a transaction. The examples that change the ledger work
only on a network whose executor admits RWA instructions.

They share two helpers. `NETWORK_ID` and `CHAIN_DISCRIMINANT` identify your network,
and `authority_fee_payment` makes the signing account pay the fee:

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### Discover RWA API Routes

This read-only example asks a running Torii node which app-facing RWA
routes are enabled:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

If the list is empty, the node may still support RWA instructions and
queries through other Torii APIs, but it is not exposing the optional JSON
route family.

### Register a Warehouse Receipt

Use a draft when one business action should become one signed transaction.
The business receipt number goes in `primary_reference`; the ledger ID is
generated after the transaction commits.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

After the transaction commits, list the lots that the account owns to find the
generated RWA ID:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Nodes that enable the explorer routes can also return the business reference:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Verify an inspection and split fees

Use a fresh receipt and a node with the explorer enabled. In one transaction, Alice pays two units of `ROSE_ASSET` to the creator and one to the broker, then transfers all 100 units of the lot to Bob. Fund network fees separately.

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

This example simulates the inspector. For a real delivery, keep the report and signed statement off-chain and obtain the inspector’s public key independently. The client verifies the signature. The ledger records the digest.

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

After `Applied`, check the owner, digest and both credits against this transaction. On timeout, look up the printed hash before retrying.

### Transfer With a Temporary Hold

Use the generated RWA ID returned by the chain. This example assumes
`alice` is the owner and is also configured as a controller with
`hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

Submit `ReleaseRwa` after the off-chain process succeeds:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Add Controls and Audit Metadata

Controls and metadata are separate. Use controls for controller policy, and
metadata for facts that applications or auditors need to display:

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### Redeem or Retire Quantity

Submit `RedeemRwa` after the represented off-chain asset is delivered,
consumed, retired, or otherwise removed from circulation. This permanently
subtracts the submitted quantity from the lot. The lot must have
`redeem_enabled`. The signer must be the owner or a controller.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Freeze During Compliance Review

Submit `FreezeRwa` when an off-chain review must block ordinary owner
operations. The signer must be a controller. The lot must have
`freeze_enabled`.

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

Submit `UnfreezeRwa` after the review passes:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### Invoice Receivable

Represent an invoice as an RWA lot by storing the invoice number in
`primary_reference` and metadata. After registration, use the generated ID
for transfer and redemption.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

When the receivable is financed or paid, use the generated invoice lot ID:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Redeem the represented amount after off-chain settlement:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Carbon Credit Retirement

Submit `RedeemRwa` to remove claimed carbon credits from circulation. Store
the off-chain certificate or registry proof in metadata:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### Merge Two Lots

Merge lots when two off-chain positions are consolidated. The parents must
be in the same domain and use the same quantity spec. The runtime generates
the child lot ID.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

For the full Python transaction example, see
[Real-World Assets](/guide/tutorials/python.md#real-world-assets).

## Related Docs

- [Assets](/blockchain/assets.md)
- [Metadata](/blockchain/metadata.md)
- [Iroha Special Instructions](/blockchain/instructions.md)
- [Queries](/reference/queries.md#assets-nfts-and-rwas)
- [Torii endpoints](/reference/torii-endpoints.md#app-and-sora-route-families)
