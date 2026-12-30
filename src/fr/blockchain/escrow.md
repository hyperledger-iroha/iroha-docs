---
translation_locale: fr
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Séquestre natif d’actifs {#native-asset-escrow}

Le séquestre natif est un mécanisme de garde d’actifs numériques géré par le registre. Au lieu d’envoyer des actifs à un compte de l’application et de compter sur le code de celle-ci pour protéger ce compte, les ISI de séquestre déplacent la valeur vers un compte de garde déterministe du protocole et consignent le cycle de vie du séquestre dans l’état mondial.

Utilisez le séquestre natif pour le règlement sur une place de marché, la coordination de paiements hors chaîne à la manière d’Aitai, les verrous par étape et les paiements libérés lorsque des comptes désignés attestent que des conditions sont remplies. Chaque enregistrement fait partie de l’état public du registre.

## Notions {#concepts}

| Notion | Description |
| --- | --- |
| `EscrowId` | Identifiant choisi par l’appelant, construit autour d’un hash. Il doit être unique parmi tous les séquestres et verrous du réseau. |
| `AssetEscrowRecord` | Enregistrement d’un séquestre ou d’un verrou. Son type est `Marketplace`, `Lock` ou `Conditional`. |
| Compte de garde | Compte de protocole déterministe, dérivé de l’ID de réseau, de l’ID du séquestre et de la définition d’actif. Personne ne détient de clé pour ce compte. |
| Hashs des justificatifs | Les hashs des justificatifs peuvent identifier des factures, des jugements, des messages, des manifestes de stockage ou d’autres justificatifs hors chaîne. Le contenu du justificatif lui-même n’est pas stocké dans l’enregistrement du séquestre. |

Les enregistrements contiennent le vendeur, l’acheteur facultatif, la définition d’actif, le montant total, le compte de garde, le statut dans le cycle de vie, le type de comportement, le montant restant, l’autorité de libération facultative, l’horodatage d’expiration facultatif, les hashs des éléments de preuve, les conditions, les horodatages et les détails de résolution facultatifs.

Les montants placés sous séquestre doivent être des quantités d’actif numériques et positives, et respecter la spécification numérique de la définition d’actif. Tant qu’un séquestre ou un verrou est actif, les transferts d’actifs génériques ne peuvent pas vider le compte de garde ; les seules sorties possibles sont les ISI de séquestre décrites ci-dessous. Une définition d’actif ne peut pas être désenregistrée tant qu’un séquestre actif l’utilise.

## Séquestre de place de marché {#marketplace-escrow}

Le séquestre de place de marché coordonne la libération d’un actif sur la chaîne avec un processus de paiement ou de livraison hors chaîne.

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | Qui la soumet | Effet |
| --- | --- | --- |
| `OpenAssetEscrow` | Vendeur | Verrouille l’actif numérique du vendeur sous la garde du protocole et crée un enregistrement de place de marché `Open`. |
| `AcceptAssetEscrow` | Acheteur | Enregistre l’acheteur et fait passer `Open` à `Accepted`. Le vendeur ne peut pas accepter son propre séquestre. |
| `MarkEscrowPaymentSent` | Acheteur accepté | Fait passer `Accepted` à `PaymentSent` après l’envoi du paiement hors chaîne par l’acheteur. |
| `ReleaseAssetEscrow` | Vendeur | Fait passer `PaymentSent` à `Released` et transfère à l’acheteur la totalité du montant sous séquestre. |
| `CancelAssetEscrow` | Vendeur | Fait passer `Open` ou `Accepted` à `Cancelled` et rembourse le vendeur avant que le paiement ne soit marqué. |
| `OpenEscrowDispute` | Vendeur ou acheteur accepté | Fait passer `Accepted` ou `PaymentSent` à `Disputed` et ajoute les hashs des justificatifs. |
| `ResolveEscrowDispute` | Compte doté de `CanResolveEscrowDispute` | Fait passer `Disputed` à `Resolved` et répartit le montant entre l’acheteur et le vendeur. |

Les montants de résolution d’un litige ne doivent pas être négatifs, et `buyer_amount + seller_amount` doit être égal au montant du séquestre. Une part peut être nulle, mais la répartition complète doit couvrir tout le solde verrouillé.

### Exemple Rust {#rust-example}

Cet exemple suppose que les comptes du vendeur et de l’acheteur existent déjà, que la définition d’actif est enregistrée comme numérique et que le vendeur a un solde suffisant. Chaque compte paie ses propres frais de transaction. `submit` rend la main une fois la transaction définitive.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

Pour lire le résultat, voir [Requêtes et événements](#queries-and-events).

## Verrous d’actifs génériques {#generic-asset-locks}

Les verrous d’actifs utilisent le même type d’enregistrement de garde, mais ce ne sont pas des offres entre un acheteur et un vendeur. Ils verrouillent des fonds pour un compte de destination et peuvent exiger une autorité de libération distincte pour les tirages.

| ISI | Qui la soumet | Effet |
| --- | --- | --- |
| `OpenAssetLock` | Compte source | Verrouille un montant positif, enregistre la destination comme acheteur de l’enregistrement et définit le statut `Locked`. |
| `DrawdownAssetLock` | Autorité de libération, ou destination si aucune autorité de libération n’est définie | Transfère tout ou partie du montant restant sous garde à la destination. |
| `CancelAssetLock` | Compte qui a créé le verrou | Annule un verrou actif et rembourse le montant restant à ce compte. |
| `ExpireAssetLock` | Toute autorité de transaction après l’échéance | Fait expirer un verrou dès que l’heure du bloc atteint `expires_at_ms` et rembourse le montant restant à l’initiateur. Un verrou sans `expires_at_ms` ne peut pas expirer. |

`DrawdownAssetLock` et `CancelAssetLock` contiennent tous deux le montant restant auquel le signataire s’attend. Si une autre transaction a modifié le verrou entre-temps, les montants diffèrent et l’instruction échoue. Une nouvelle tentative ne peut donc pas payer deux fois.

`DrawdownAssetLock` maintient l’enregistrement à `Locked` tant qu’il reste un montant. Lorsque le montant restant atteint zéro, le statut devient `DrawnDown` et l’enregistrement est clos.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

Pour un verrou avec échéance, passez `Some(expires_at_ms)` à sa création. Passé ce moment, n’importe quel compte peut soumettre `ExpireAssetLock::new(lock_id)`.

## Séquestre conditionnel {#conditional-escrow}

Un séquestre conditionnel verrouille des fonds jusqu’à ce que des comptes désignés, appelés attestateurs, confirment une liste de conditions. Aucune partie n’a besoin de libérer les fonds à la main : la dernière attestation conforme verse la totalité du montant au bénéficiaire.

| ISI | Qui la soumet | Effet |
| --- | --- | --- |
| `OpenConditionalEscrow` | Compte source | Verrouille un montant positif et enregistre le bénéficiaire, les conditions et l’heure d’expiration. Le statut est `Locked`. |
| `AttestEscrowCondition` | Attestateur désigné par la condition | Enregistre une valeur pour la condition suivante. La dernière condition libère la totalité du montant au profit du bénéficiaire et définit `Released`. |
| `ExpireConditionalEscrow` | Toute autorité de transaction après l’échéance | Rembourse la totalité du montant à l’initiateur et définit `Expired`. |

<FlowScene name="conditionalEscrow">

1. L’initiateur verrouille les fonds dans un compte de garde pour lequel personne ne peut signer.
2. Chaque attestateur confirme sa condition, dans l’ordre.
3. La dernière confirmation verse la totalité du montant au bénéficiaire.
4. Si l’échéance passe avant, n’importe qui peut déclencher le remboursement à l’initiateur.

</FlowScene>

Il existe deux types de condition :

- `Oracle` désigne un attestateur, un numéro d’ordre et un test. Le test est soit `Equals`, qui compare une valeur booléenne, un texte ou une quantité, soit `QuantityAtMost`, qui accepte une quantité jusqu’à une limite.
- `Within` fixe une fenêtre de temps, comptée à partir du bloc qui ouvre le séquestre. Un séquestre peut en avoir une au plus.

Les règles suivantes s’appliquent :

- Un séquestre a de 1 à 64 conditions avec des ID uniques, dont au moins une est de type `Oracle`. Il peut contenir jusqu’à 64 hashs d’éléments de preuve.
- Les numéros d’ordre commencent à 1 et ne comportent pas de trou. Les attestateurs doivent agir dans cet ordre.
- Une attestation dont la valeur échoue au test est rejetée et ne change rien.
- L’échéance est `expires_at_ms` ou la fin de la fenêtre `Within`, selon ce qui arrive en premier. Les attestations sont rejetées passé ce moment.
- L’initiateur ne peut ni annuler ni modifier le séquestre.

Dans cet exemple, un entrepôt confirme la livraison, puis un inspecteur indique une température d’au plus 8 degrés :

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

Un séquestre conditionnel peut aussi constituer un volet d’un règlement atomique. Voir [Instruments financiers](/fr/blockchain/financial-instruments.md#settlement).

## Verrous contrôlés par un contrat {#contract-controlled-locks}

Un contrat intelligent peut détenir un verrou que lui seul peut faire évoluer. Le payeur signe un appel au contrat, et le contrat crée le verrou dans la même transaction. Ensuite, ni le payeur ni la destination ne peuvent directement effectuer un tirage sur le verrou, l’annuler ou le faire expirer : chaque modification doit provenir du même contrat déployé.

Les contrats Kotodama utilisent les fonctions suivantes :

| Fonction | Effet |
| --- | --- |
| `ledger::asset_lock::open` | Verrouille un montant sous une clé choisie par le contrat. |
| `ledger::asset_lock::drawdown` | Verse tout ou partie du montant restant à la destination. |
| `ledger::asset_lock::cancel` | Rembourse le montant restant au payeur. |
| `ledger::asset_lock::expire` | Rembourse le montant restant après `expires_at_ms`. |

`release_until_ms` fixe le dernier moment auquel le contrat peut effectuer un versement. `cancel_not_before_ms` fixe le premier moment auquel il peut annuler. Les deux sont figés à la création du verrou. Les ISI correspondantes, comme `OpenControlledAssetLockV1`, sont rejetées lorsqu’un compte les soumet en dehors d’un appel de contrat.

## Litiges {#disputes}

Un séquestre de place de marché peut passer en litige depuis `Accepted` ou `PaymentSent`. Seul le vendeur ou l’acheteur enregistré peut ouvrir le litige. La résolution exige `CanResolveEscrowDispute`, accordée directement au compte qui tranche ou héritée par un rôle.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## Utilisation avec les SDK {#sdk-usage}

Les SDK couvrent différentes parties du séquestre natif. Rust dispose du modèle de données typé complet.

| SDK | Interface à utiliser | Portée |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Toutes les instructions, toutes les requêtes et tous les événements de séquestre et de verrou. |
| [Python](#python-asset-locks) | Méthodes de `TransactionDraft` et utilitaires client `*_and_wait` | Verrous d’actifs génériques et séquestre conditionnel, ainsi que les requêtes d’enregistrements. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | Fonctions `build*Instruction` et `compileKotodamaProgram` de `@iroha/iroha-js/kotodama-compiler` | Séquestre conditionnel, annulation de verrous d’actifs et appels de séquestre dans les contrats Kotodama. |
| [Kotlin / JVM](#kotlin-and-jvm) | Classes `InstructionTemplate` dans `org.hyperledger.iroha.sdk.core.model.instructions` | Séquestre de place de marché. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` et utilitaires `IrohaSDK.build*Escrow*` | Séquestre de place de marché et annulation de verrous d’actifs. |

Les exemples ci-dessous portent sur la construction des instructions. L’approvisionnement des comptes, la gestion des signatures et la soumission des transactions suivent le parcours normal de chaque SDK.

### Rust SDK {#rust-sdk}

Utilisez le SDK Rust lorsque vous avez besoin de la couverture native complète ou de la prise en charge des requêtes et des événements. Les exemples ci-dessus montrent la libération sur une place de marché, le tirage sur un verrou générique, la libération conditionnelle et la résolution de litiges avec `iroha::data_model::isi::escrow`.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` exige la permission `CanReadAllLedgerData`. Un vendeur ou un acheteur qui ne la possède pas peut utiliser `FindAssetEscrowsBySeller` ou `FindAssetEscrowsByBuyer` pour ses propres enregistrements.

### Verrous d’actifs en Python {#python-asset-locks}

Le SDK Python propose des utilitaires dédiés aux verrous d’actifs génériques. Utilisez-les pour les paiements par étape, les tirages par une autorité de libération, l’annulation par l’initiateur et les remboursements après expiration. La configuration du client sélectionne le réseau, et `fee_payment` détermine qui paie les frais.

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

Pour un verrou entre deux parties, omettez `release_authority` ; le compte de destination peut alors soumettre `drawdown_asset_lock`. Si vous omettez `expected_remaining_amount` dans un tirage, le client lit d’abord l’enregistrement et utilise sa valeur actuelle. `cancel_asset_lock_and_wait` exige toujours cet argument.

Pour le séquestre conditionnel, utilisez `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` et `expire_conditional_escrow_and_wait`. Construisez les conditions avec `OracleCondition` et `DeadlineCondition` de `iroha_python.settlement`.

### Kotodama depuis JavaScript et TypeScript {#javascript-and-typescript-kotodama}

Le SDK JavaScript construit directement les instructions de séquestre conditionnel :

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` construit le remboursement après l’échéance, et `buildCancelAssetLockInstruction` annule un verrou d’actif générique.

Pour le séquestre de place de marché, compilez un contrat Kotodama qui appelle `ledger::escrow` :

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

Les autres fonctions sont `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` et `resolve_dispute`. L’[exemple de séquestre natif](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) couvre tout le cycle de vie sur une place de marché.

Le compilateur génère les métadonnées d'accès de chaque point d'entrée à partir de ses opérations ; le code source ne contient donc aucune indication d'accès. Chaque point d'entrée `kotoage` désigne une politique `authorize(...)`. L'appel du point d'entrée n'accorde pas les autorisations du registre dont chaque opération d'entiercement a besoin ; celles-ci sont vérifiées séparément.

### Kotlin et JVM {#kotlin-and-jvm}

Le SDK Kotlin/JVM modélise le séquestre natif sous forme de modèles d’instructions personnalisées. Chaque modèle valide les champs obligatoires et expose la table canonique des arguments utilisée par le constructeur de transactions.

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Les appelants Java sous Android peuvent utiliser les constructeurs `NativeEscrowInstructions.*` correspondants, fournis par l’artefact Android.

### Swift et iOS {#swift-and-ios}

Le SDK Swift construit les instructions de séquestre sous forme de charges utiles JSON Norito. Utilisez directement `NativeEscrowInstructionBuilders`, ou appelez l’utilitaire `IrohaSDK.build*Escrow*` équivalent lorsque votre application possède déjà une instance `IrohaSDK`.

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` annule un verrou d’actif générique. Le jeton de permission pour résoudre les litiges est disponible sous `NativeEscrowPermissions.canResolveEscrowDispute`.

## Requêtes et événements {#queries-and-events}

Utilisez les requêtes de séquestre pour les pages de statut, les tâches de rapprochement et les outils d’assistance :

| Requête | Objet | Qui peut l’exécuter |
| --- | --- | --- |
| `FindAssetEscrowById` | Lire un séquestre ou un verrou par `EscrowId`. | Détenteur de `CanReadAllLedgerData` |
| `FindAssetEscrows` | Lister les enregistrements de séquestre et de verrou. | Détenteur de `CanReadAllLedgerData` |
| `FindAssetEscrowsByStatus` | Lister les enregistrements par `AssetEscrowStatus`. | Détenteur de `CanReadAllLedgerData` |
| `FindAssetEscrowsBySeller` | Lister les enregistrements ouverts par un vendeur ou par le compte qui a créé un verrou. | Ce vendeur |
| `FindAssetEscrowsByBuyer` | Lister les séquestres de place de marché acceptés par un acheteur, ou les verrous et séquestres conditionnels qui paient une destination. | Cet acheteur |
| `FindAssetEscrowsByAssetDefinitionV1` | Lister tous les séquestres qui détiennent une définition d’actif donnée. | Propriétaire de la définition d’actif |

Avant la première requête `FindAssetEscrowsByAssetDefinitionV1`, le propriétaire soumet une fois `InitializeAssetEscrowReadScopeV1` pour cette définition d’actif.

`EscrowEventFilter` permet de s’abonner aux événements de séquestre et de verrou par ID de séquestre, vendeur, acheteur, statut et masque d’événements. La famille d’événements comprend `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` et `Resolved`. Un tirage sur un verrou émet `Released`.

## Notes d’exploitation {#operational-notes}

- Stockez les factures volumineuses, les historiques de discussion, les jugements ou les dossiers d’audit en dehors de l’enregistrement du séquestre et joignez leurs hashs comme justificatifs.
- Utilisez une dérivation stable d’`EscrowId` dans les applications, afin que de nouvelles tentatives ne puissent pas créer de séquestres en double pour la même offre.
- N’accordez `CanResolveEscrowDispute` qu’aux comptes ou aux rôles qui gèrent la procédure de litige.
- Considérez la vérification des paiements hors chaîne comme une politique de l’application. Iroha enregistre la garde et les transitions du cycle de vie ; il ne vérifie pas par lui-même les circuits de paiement en monnaie fiduciaire ou externes.
