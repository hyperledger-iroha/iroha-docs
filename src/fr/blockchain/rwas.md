---
translation_locale: fr
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Actifs du monde réel {#real-world-assets}

Les actifs du monde réel (RWA) modélisent des actifs hors chaîne dont la propriété ou le contrôle est suivi sur la chaîne. Dans Iroha, un RWA est un lot enregistré dans le registre, avec un identifiant généré, un compte propriétaire, une quantité, des métadonnées métier, une provenance et des contrôles facultatifs du cycle de vie.

::: warning

L’exécuteur par défaut rejette toutes les instructions RWA, y compris dans le bloc de genèse. Sur un réseau qui l’utilise, vous pouvez lire les données RWA, mais les requêtes ne renvoient rien, car personne ne peut enregistrer de lot. Pour utiliser des RWA, un réseau doit installer un [exécuteur](/fr/blockchain/permissions.md#runtime-validators) qui admet `RwaInstructionBox`. Le reste de cette page décrit ce que font les instructions sur un tel réseau.

:::

Pour représenter un actif hors chaîne sur un réseau doté de l’exécuteur par défaut, utilisez un [actif numérique](/fr/blockchain/assets.md) pour une quantité divisible, un [NFT](/fr/blockchain/nfts.md) pour un objet unique ou une [obligation](/fr/blockchain/financial-instruments.md#bonds) pour une dette.

Les RWA diffèrent des soldes d’actifs numériques :

- un actif numérique est un solde fongible détenu par un compte
- un NFT est un enregistrement unique sur la chaîne, avec un seul propriétaire
- un RWA est un lot qui peut porter des métadonnées métier, une quantité, des retenues, des gels, un état de rachat, une provenance et une politique de contrôle

Utilisez des RWA lorsque le registre doit représenter un lot précis hors chaîne, et pas seulement un solde fongible.

## Lot RWA {#rwa-lot}

Un lot RWA contient :

- `id` : l’identifiant canonique du RWA, généré et affiché sous la forme `<hash>$<domain>`
- `owned_by` : le compte actuellement propriétaire du lot
- `quantity` : la quantité en circulation que le lot représente
- `spec` : la spécification de la quantité, par exemple le nombre de décimales
- `primary_reference` : la référence principale du reçu, du certificat, de la facture ou du registre hors chaîne
- `status` : un texte facultatif sur le statut métier
- `metadata` : des champs JSON compacts servant au contexte métier et à l’indexation
- `parents` : les lots sources dont ce lot est dérivé
- `controls` : les comptes contrôleurs, les rôles contrôleurs et les opérations de contrôle activées
- `is_frozen` et `held_quantity` : l’état du cycle de vie que l’environnement d’exécution fait respecter

Gardez la charge utile sur la chaîne compacte. Stockez les documents juridiques volumineux, les rapports d’inspection et les dossiers d’audit en dehors de la WSV, puis placez une empreinte, une URI, un chemin SoraFS ou une référence de manifeste dans les métadonnées du RWA.

## Identifiants {#identifiers}

`RegisterRwa` n’accepte pas d’`id` choisi par l’appelant, ni de champ `owner`. L’autorité de la transaction devient le compte `owned_by` initial, et l’environnement d’exécution génère le `RwaId` dans le domaine cible.

La forme textuelle d’un ID de RWA est :

```text
<generated-hash>$<domain>
```

Par exemple :

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Les applications doivent stocker leur identifiant métier dans `primary_reference` ou `metadata`, puis retrouver le `RwaId` généré à partir de `RwaEvent::Created`, de `FindRwas`, de `/v1/rwas` ou des routes de l’explorateur une fois la transaction finalisée.

## Cycle de vie {#lifecycle}

Voici les parcours RWA courants :

| Opération | Comportement |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Crée un lot à ID généré dans un domaine ; l’autorité de la transaction devient `owned_by`. |
| `TransferRwa` | Déplace une quantité vers un autre compte. Un transfert complet peut modifier `owned_by`. Un transfert partiel crée un lot enfant distinct avec un ID généré. |
| `HoldRwa` | Retient une quantité. Exige un contrôleur configuré et `hold_enabled`. |
| `ReleaseRwa` | Libère une quantité retenue. Exige un contrôleur configuré et `hold_enabled`. |
| `FreezeRwa` | Bloque les opérations ordinaires du propriétaire. Exige un contrôleur configuré et `freeze_enabled`. |
| `UnfreezeRwa` | Rétablit les opérations ordinaires du propriétaire. Exige un contrôleur configuré et `freeze_enabled`. |
| `RedeemRwa` | Retire définitivement une quantité de la circulation. Le propriétaire ou un contrôleur peut la soumettre lorsque `redeem_enabled` vaut true. |
| `MergeRwas` | Combine des quantités de lots parents ayant le même domaine et la même spécification en un lot enfant généré. L’enfant n’a aucun contrôle. |
| `ForceTransferRwa` | Déplace une quantité par un parcours de contrôleur. Exige un contrôleur configuré et `force_transfer_enabled`. |
| `SetRwaControls` | Remplace la politique de contrôle du lot. Exige le propriétaire ou un contrôleur. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Met à jour les métadonnées du lot. Exige le propriétaire ou un contrôleur ; les lots gelés exigent un contrôleur. |

Une quantité retenue ne peut être ni transférée, ni fusionnée, ni rachetée, ni transférée de force. Tant qu’un lot est gelé, seul un contrôleur peut le transférer, le fusionner ou le racheter.

Il n’existe pas d’instruction `UnregisterRwa`. Retirez un lot hors chaîne avec `RedeemRwa` lorsque la quantité représentée est livrée, consommée, réglée ou retirée de la circulation d’une autre manière.

## Métadonnées et contrôles {#metadata-and-controls}

Utilisez les métadonnées pour des faits concis qui aident les applications à identifier et à vérifier le lot :

- classe d’actif, émetteur, dépositaire ou référence de registre
- identifiants d’entrepôt, de coffre, d’ISIN, de facture ou de certificat
- hashs du contenu des attestations et des documents juridiques
- chemins SoraFS ou références de manifestes pour les dossiers de justificatifs plus volumineux
- étiquettes d’échéance, de juridiction ou de conformité utilisées par les services hors chaîne

`RwaControlPolicy` comporte les champs suivants :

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

Les comptes et les rôles contrôleurs ne peuvent effectuer que les opérations activées par les indicateurs booléens correspondants. La politique ne comporte pas de liste d’autorisation des transferts.

## Requêtes, événements et API {#queries-events-and-apis}

Utilisez [`FindRwas`](/fr/reference/queries.md#assets-nfts-and-rwas) pour lister les lots RWA enregistrés. Les applications qui ont besoin de mises à jour en direct peuvent s’abonner aux [événements de données `Rwa`](/fr/blockchain/filters.md#data-event-filters) : création, changement de propriétaire, division, fusion, rachat, gel, dégel, retenue, libération, transfert forcé, modification des contrôles et métadonnées.

Torii expose des routes sur l’état de la chaîne comme `/v1/rwas` et `/v1/rwas/query`, ainsi que des routes d’explorateur comme `/v1/explorer/rwas` et `/v1/explorer/rwas/{rwa_id}` lorsque cette famille de routes est activée. Les clients générés doivent s’appuyer de préférence sur le document [`/openapi.json`](/fr/reference/torii-endpoints.md#common-endpoints) en direct pour connaître la structure exacte des réponses d’un nœud.

### Essayer sur Taira {#try-it-on-taira}

Vérifiez si le réseau public Taira contient actuellement des lots RWA enregistrés :

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Listez les routes RWA exposées par le document OpenAPI en direct de Taira :

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Une sortie `items` vide est normale lorsque le réseau n’a pas de lots. L’enregistrement, le transfert, la retenue, le gel et le rachat sont des transactions signées.

## Essayer {#try-it}

Les exemples ci-dessous utilisent les interfaces du SDK Python présentées dans [Configuration commune](/fr/guide/tutorials/python.md#shared-setup). Remplacez les ID de compte, les clés privées et les ID de lot générés par des valeurs de votre propre réseau avant de soumettre une transaction. Les exemples qui modifient le registre ne fonctionnent que sur un réseau dont l’exécuteur admet les instructions RWA.

Ils partagent deux éléments utilitaires. `NETWORK_ID` et `CHAIN_DISCRIMINANT` identifient votre réseau, et `authority_fee_payment` fait payer les frais par le compte signataire :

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

### Découvrir les routes de l’API RWA {#discover-rwa-api-routes}

Cet exemple en lecture seule demande à un nœud Torii en fonctionnement quelles routes RWA destinées aux applications sont activées :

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

Si la liste est vide, le nœud peut tout de même prendre en charge les instructions et les requêtes RWA par d’autres API Torii, mais il n’expose pas la famille facultative de routes JSON.

### Enregistrer un récépissé d’entrepôt {#register-a-warehouse-receipt}

Utilisez un brouillon lorsqu’une action métier doit devenir une seule transaction signée. Le numéro du reçu commercial va dans `primary_reference` ; l’ID du registre est généré une fois la transaction finalisée.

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

Une fois la transaction finalisée, affichez la liste des lots que possède le compte pour trouver l’ID du RWA généré :

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Les nœuds qui activent les routes de l’explorateur peuvent aussi renvoyer la référence commerciale :

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Vérifier une inspection et répartir les commissions {#verify-an-inspection-and-split-fees}

Utilisez un nouveau reçu et un nœud avec explorateur activé. En une transaction, Alice verse deux unités de `ROSE_ASSET` au créateur et une au courtier, puis transfère les 100 unités du lot à Bob. Prévoyez les frais de réseau séparément.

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

Cet exemple simule l’inspecteur. Pour une livraison réelle, conservez le rapport et la déclaration signée hors chaîne et obtenez la clé publique de l’inspecteur par un canal indépendant. Le client vérifie la signature. Le registre conserve l’empreinte.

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

Après `Applied`, vérifiez le propriétaire, l’empreinte et les deux crédits de cette transaction. Si le délai expire, recherchez le hachage affiché avant toute nouvelle tentative.

### Transférer avec une retenue temporaire {#transfer-with-a-temporary-hold}

Utilisez l’ID de RWA généré que renvoie la chaîne. Cet exemple suppose que `alice` est propriétaire et qu’elle est aussi configurée comme contrôleur avec `hold_enabled`.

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

Soumettez `ReleaseRwa` une fois que le processus hors chaîne a réussi :

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Ajouter des contrôles et des métadonnées d’audit {#add-controls-and-audit-metadata}

Les contrôles et les métadonnées sont distincts. Utilisez les contrôles pour la politique des contrôleurs, et les métadonnées pour les faits que les applications ou les auditeurs doivent afficher :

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

### Racheter ou retirer une quantité {#redeem-or-retire-quantity}

Soumettez `RedeemRwa` une fois que l’actif hors chaîne représenté est livré, consommé, retiré définitivement ou sorti de la circulation d’une autre manière. Cette instruction soustrait définitivement du lot la quantité soumise. Le lot doit avoir `redeem_enabled`. Le signataire doit être le propriétaire ou un contrôleur.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Geler pendant un contrôle de conformité {#freeze-during-compliance-review}

Soumettez `FreezeRwa` lorsqu’un examen hors chaîne doit bloquer les opérations ordinaires du propriétaire. Le signataire doit être un contrôleur. Le lot doit avoir `freeze_enabled`.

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

Soumettez `UnfreezeRwa` une fois l’examen réussi :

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

### Créance sur facture {#invoice-receivable}

Représentez une facture sous forme de lot RWA en stockant son numéro dans `primary_reference` et dans les métadonnées. Après l’enregistrement, utilisez l’ID généré pour le transfert et le rachat.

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

Lorsque la créance est financée ou payée, utilisez l’ID généré du lot de la facture :

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Rachetez le montant représenté après le règlement hors chaîne :

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Retrait définitif de crédits carbone {#carbon-credit-retirement}

Soumettez `RedeemRwa` pour retirer de la circulation les crédits carbone réclamés. Stockez le certificat hors chaîne ou la preuve du registre externe dans les métadonnées :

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

### Fusionner deux lots {#merge-two-lots}

Fusionnez des lots lorsque deux positions hors chaîne sont regroupées. Les parents doivent se trouver dans le même domaine et utiliser la même spécification de quantité. L’environnement d’exécution génère l’ID du lot enfant.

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

Pour l’exemple complet de transaction Python, voir [Actifs du monde réel](/fr/guide/tutorials/python.md#real-world-assets).

## Documentation connexe {#related-docs}

- [Actifs](/fr/blockchain/assets.md)
- [Métadonnées](/fr/blockchain/metadata.md)
- [Instructions spéciales Iroha](/fr/blockchain/instructions.md)
- [Requêtes](/fr/reference/queries.md#assets-nfts-and-rwas)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md#app-and-sora-route-families)
