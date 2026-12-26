---
translation_locale: fr
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Instruments financiers {#financial-instruments}

Iroha intègre des instructions pour les opérations financières courantes. Vous pouvez échanger deux actifs en toute sécurité, émettre une obligation, emprunter des espèces contre une garantie, facturer un abonnement ou limiter ce qu’un compte peut envoyer. Le registre fait respecter les règles ; vous n’avez donc pas besoin d’un contrat intelligent pour cela.

| Instrument | Ce qu’il fait | Avec l’exécuteur par défaut |
| --- | --- | --- |
| [Règlement](#settlement) | Transfère plusieurs soldes ensemble, ou aucun | Disponible |
| [Obligations](#bonds) | Émet une dette, puis paie les coupons et le remboursement | Disponible |
| [Pensions livrées](#repurchase-agreements) | Prête des espèces contre une garantie jusqu’à une date fixe | Disponible |
| [Contrôles de transfert d’actifs](#asset-transfer-controls) | Bloque ou plafonne l’utilisation d’un actif par un compte | Disponible |
| [Limites quotidiennes des particuliers](#retail-daily-limits) | Plafonne les dépenses quotidiennes d’une personne sur tous ses comptes | Disponible |
| [Abonnements](#subscriptions) | Facture un compte selon un calendrier | Disponible |
| [Offres de NFT](#nft-offers) | Vend un NFT à prix fixe | Rejeté |
| [Enregistrements DeFi](#defi-records) | Stocke des enregistrements de coffres, de marchés et d’intentions | Rejeté |
| [Échanges privés](#private-swaps) | Échange deux monnaies privées au prix d’un pool | Activation requise |

« Rejeté » signifie que le réseau doit installer un [exécuteur](/fr/blockchain/permissions.md#runtime-validators) qui admet ces instructions. « Activation requise » signifie qu’un réseau doit sélectionner la fonctionnalité à la genèse ou l’activer par la gouvernance. Pour verrouiller des fonds avec une seule partie ou jusqu’à ce qu’une condition soit remplie, voir [Séquestre natif d’actifs](/fr/blockchain/escrow.md).

## Règlement {#settlement}

Un règlement échange des soldes en une seule étape atomique. Soit tous les mouvements réussissent, soit aucun. Aucune partie n’a besoin d’envoyer la première en faisant confiance à l’autre.

| Instruction | À utiliser pour |
| --- | --- |
| `DvpIsi` | La livraison contre paiement (DvP) : un actif, comme une obligation, contre des espèces |
| `PvpIsi` | Le paiement contre paiement (PvP) : une monnaie contre une autre |
| `SettleAtomic` | Jusqu’à 255 transferts et 16 [séquestres conditionnels](/fr/blockchain/escrow.md#conditional-escrow) en une seule étape |

### Consentement {#consent}

Un seul compte signe le règlement. Dans un DvP ou un PvP, il s’agit de l’expéditeur du premier volet. Tous les autres comptes qui paient quelque chose doivent d’abord accepter les conditions exactes. Ils le font avec la permission `CanExecuteSettlement`, qui indique :

- le solde que le règlement peut débiter
- l’ID du règlement
- un hash du règlement complet

Si un montant, un compte ou un actif change, le hash change et la permission ne correspond plus. Un ID de règlement contient un compte propriétaire et une référence, et il ne peut aboutir qu’une seule fois.

### Régler un échange {#settle-a-trade}

<FlowScene name="settlement">

1. L’acheteur et le vendeur s’accordent sur les conditions. Tous deux en calculent le même hash.
2. L’acheteur accorde `CanExecuteSettlement` pour ce hash.
3. Le vendeur signe et soumet le règlement.
4. Le titre et les espèces changent de propriétaire dans la même étape. Si un volet échoue, rien n’est transféré.

</FlowScene>

Dans cet exemple, un vendeur livre 10 unités d’un titre et reçoit 1 000 unités d’espèces. L’acheteur donne son consentement, puis le vendeur effectue le règlement :

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

Le plan par défaut exécute d’abord le volet de livraison. L’atomicité est toujours du type tout ou rien. La CLI propose `iroha app settlement dvp` et `iroha app settlement pvp`. Pour lire le reçu plus tard, utilisez la [requête](/fr/reference/queries.md) `FindSettlementReceiptById`.

### Corridors FX {#fx-corridors}

Un corridor FX permet à des comptes d’échanger deux monnaies à un taux issu d’un flux de prix sur la chaîne. Un opérateur définit une politique avec `SetFxCorridorPolicy`, approvisionne un séquestre avec `FundFxCorridorEscrow`, et les comptes effectuent le règlement avec `SettleFxCorridor`. L’exécuteur par défaut admet ces instructions, mais rejette les instructions d’oracle qui publient le taux. Un réseau a donc besoin d’un exécuteur qui admet les instructions d’oracle avant de pouvoir utiliser un corridor.

## Obligations {#bonds}

Une obligation est un actif numérique assorti d’un échéancier de paiement. La définition d’actif est le titre, et chaque unité entière en représente une coupure. `RegisterBond` y attache les conditions : émetteur, agent payeur, actif de paiement, valeur nominale, taux du coupon, dates d’émission et d’échéance, et jusqu’à 400 flux de trésorerie.

Pour préparer l’obligation, l’émetteur enregistre une définition d’actif sans décimale et à soldes globaux, puis émet la totalité de l’offre sur son propre compte. Après l’enregistrement, personne ne peut émettre d’autres unités.

Chaque coupon ainsi que le remboursement final suivent les mêmes étapes :

| Étape | Instruction | Qui | Quand |
| --- | --- | --- | --- |
| Recenser les porteurs | `RecordBondCashflow` | N’importe quel compte | À partir de la date d’arrêté. Chaque appel couvre 512 entrées au plus ; répétez jusqu’à ce que le statut soit `Recorded`. |
| Verser l’argent | `FundBondCashflow` | Agent payeur ou émetteur | Après le recensement. Le montant doit être égal au total dû. |
| Payer un porteur | `ClaimBondCashflow` | Le porteur, ou l’agent payeur pour un porteur | À partir de la date de paiement. |
| Clôturer | `CloseBondCashflow` | Agent payeur | À partir de la date de paiement. Un porteur qui n’a pas encore réclamé peut toujours le faire plus tard. |

Les unités ne peuvent pas circuler entre la date d’arrêté et la fin du recensement des porteurs. Les unités sous séquestre comptent pour le compte qui a ouvert le séquestre. Les unités détenues par l’émetteur ne rapportent rien. Une réclamation de remboursement détruit les unités du porteur.

D’autres instructions traitent les cas particuliers :

- `CallBond` permet à l’émetteur de rembourser par anticipation, si les conditions l’autorisent.
- `DeclareBondDefault` permet à l’agent payeur de constater un défaut de paiement après le délai de grâce.
- `ReplaceBondPayingAgent` permet à l’émetteur de choisir un autre agent payeur.
- `RetireBondTreasuryUnits` permet à l’émetteur de détruire des unités qu’il détient.

Les conditions peuvent aussi contenir des identifiants, comme un ISIN, et un hash du document juridique. La convention de décompte des jours est un simple libellé : le registre paie les montants de l’échéancier et ne calcule pas d’intérêts.

Lisez les obligations avec `FindBondById` et `FindBonds`, ou par `GET /v1/bonds`, `GET /v1/bonds/{bond_id}` et `GET /v1/bonds/{bond_id}/entitlements`.

## Pensions livrées {#repurchase-agreements}

Dans une pension livrée (repo), un compte emprunte des espèces et remet un actif en garantie. À l’échéance, il rend les espèces avec les intérêts et récupère la garantie. La garantie peut rester chez le prêteur ou chez un troisième compte, le dépositaire.

| Instruction | Qui | Effet |
| --- | --- | --- |
| `RepoIsi` | Emprunteur (l’*initiateur*) | Transfère ensemble les espèces et la garantie, et enregistre le contrat |
| `RepoMarginCallIsi` | N’importe quel participant | Enregistre un contrôle de marge. Ne transfère aucun fonds. |
| `ReverseRepoIsi` | N’importe quel participant à partir de l’échéance, ou l’emprunteur plus tôt si les conditions l’autorisent | Rembourse les espèces avec les intérêts et rend la garantie |

L’emprunteur a besoin de deux permissions `CanExecuteSettlement` avant de commencer : l’une du prêteur pour les espèces, l’autre du compte qui détiendra la garantie, pour sa libération ultérieure.

Les intérêts sont calculés sur le nombre réel de jours rapporté à une année de 360 jours, jusqu’à l’échéance, et arrondis à l’inférieur. La décote, la fréquence des contrôles de marge et le remboursement anticipé font partie du contrat. Un ID de contrat ne peut servir qu’une fois, et la garantie ne peut pas être échangée pendant la durée du contrat.

Les commandes de la CLI sont `iroha app repo initiate`, `unwind`, `margin`, `list` et `get`. Les applications peuvent lire `GET /v1/repo/agreements`.

## Contrôles de transfert d’actifs {#asset-transfer-controls}

Le propriétaire d’une définition d’actif peut restreindre la façon dont un compte utilise l’actif :

| Instruction | Effet | Jeton de permission pour un autre compte |
| --- | --- | --- |
| `SetAssetTransferAvailability` | Active ou désactive les transferts entrants et sortants | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | Bloque ou autorise les transferts sortants | Aucun |
| `SetAssetTransferControl` | Plafonne le montant sortant par jour, semaine ou mois | `CanSetAssetTransferDailyLimit`, uniquement pour une limite quotidienne |
| `SetAssetHoldingLimit` | Plafonne le solde que le compte peut détenir | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` remplace toutes les limites du compte ; envoyez donc chaque fois la liste complète. Les périodes suivent l’heure UTC : un jour commence à minuit et une semaine le lundi.

`SetAssetTransferAvailability` contient un numéro de révision qui commence à 0. Si une autre modification est passée avant, la révision diffère et l’instruction échoue. L’émission et la destruction ne sont pas concernées par ce réglage.

Voir [Jetons de permission](/fr/reference/permissions.md) pour les charges utiles des jetons.

## Limites quotidiennes des particuliers {#retail-daily-limits}

Une limite quotidienne sur un compte n’arrête pas une personne qui possède plusieurs comptes. Une limite quotidienne de particulier s’applique à la personne : tous ses comptes partagent un même montant par jour UTC.

1. `ActivateRetailDailyLimitV1` enregistre une nouvelle définition d’actif avec sa limite, l’émetteur des identités et le compte qui émet la monnaie. L’application de la limite commence le jour UTC suivant.
2. L’émetteur des identités signe une déclaration selon laquelle un compte appartient à une personne. `BindRetailIdentityV1` l’enregistre. Le lien ne peut plus être modifié ensuite.
3. `RetailMonetaryMovementV1` émet vers la réserve, crédite un compte de particulier, reprend des fonds ou détruit la réserve.

L’actif doit utiliser des soldes restreints à un espace de données et deux décimales, et il ne fonctionne que dans l’espace de données privé désigné par sa politique.

Un actif peut aussi avoir une politique portant sur tous les comptes d’une même personne, sans les règles propres aux particuliers. Voir `SetAssetUidPolicyV1` dans la [référence des instructions](/fr/reference/instructions.md#assets).

## Abonnements {#subscriptions}

Un abonnement débite un client selon un calendrier. Il est construit à partir d’objets ordinaires du registre :

- Un *plan* est une métadonnée d’une définition d’actif, sous la clé `subscription_plan`.
- Un *abonnement* est un NFT dont le contenu comporte la clé `subscription`.
- Un [déclencheur temporel](/fr/blockchain/triggers.md#time-triggers) exécute la facturation et écrit le résultat sous la clé `subscription_invoice`.

Ce plan facture 120 unités au début de chaque mois :

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

La cadence peut aussi être une période fixe, `fixed_period`. Pour une tarification à l’usage, définissez `pricing.kind` sur `usage` avec un `unit_price`, une `unit_key` et une `asset_definition`. Le fournisseur enregistre ensuite l’usage au cours de la période.

Un abonnement est `active`, `paused`, `past_due`, `canceled` ou `suspended`. Après l’échec d’un prélèvement, Iroha réessaie au bout de `retry_backoff_ms`. Lorsque le nombre d’échecs atteint `max_failures`, il suspend l’abonnement.

Les applications utilisent les routes Torii suivantes :

| Route | Objet |
| --- | --- |
| `/v1/subscriptions/plans` | Créer ou lister des plans |
| `/v1/subscriptions` | Créer ou lister des abonnements |
| `/v1/subscriptions/{subscription_id}` | Lire un abonnement |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | Modifier ou facturer un abonnement |

Un `POST` renvoie une transaction non signée. Signez-la côté client et soumettez-la. Torii n’accepte jamais de clé privée. Les commandes de la CLI se trouvent sous `iroha app subscriptions`.

## Offres de NFT {#nft-offers}

Une offre de NFT vend un [NFT](/fr/blockchain/nfts.md) à prix fixe. L’exécuteur par défaut rejette ces instructions.

| Instruction | Qui | Effet |
| --- | --- | --- |
| `OfferNftV1` | Propriétaire du NFT | Place le NFT sous la garde du protocole et publie le prix, une hauteur d’expiration et, en option, un acheteur réservé. |
| `BuyNftV1` | Acheteur | Paie le prix et reçoit le NFT en une seule étape. Les conditions doivent correspondre exactement à l’offre. |
| `CancelNftOfferV1` | Vendeur, ou n’importe qui après l’expiration de l’offre | Rend le NFT au vendeur. |

Le contenu du NFT ne peut pas changer tant qu’il est proposé à la vente. Iroha n’a pas d’instruction d’enchères. `GET /v1/nft-offers/capabilities` indique `qualified: false`, ce qui signifie que cette version ne considère pas la fonctionnalité comme prête pour la production.

## Enregistrements DeFi {#defi-records}

`DeFiInstructionBox` stocke dans les métadonnées de compte des enregistrements relatifs à des coffres de prêt, des marchés sur marge, des intentions d’échange et des produits similaires. Ces enregistrements ne transfèrent, ne verrouillent et n’émettent aucun actif, et l’exécuteur par défaut rejette l’instruction. Iroha n’intègre pas de pool d’échange public. Pour en construire un, écrivez un [contrat intelligent](/fr/blockchain/smart-contracts.md).

## Échanges privés {#private-swaps}

Un échange privé porte sur deux monnaies dont chacune doit rester dans l’espace de données privé de son émetteur. Le propriétaire d’un pool fournit les deux monnaies et fixe le prix. Le payeur paie dans un espace de données, et le destinataire reçoit l’autre monnaie dans le second. Les observateurs voient qu’un échange a utilisé un pool donné et quels paliers de prix il a traversés, mais pas les montants ni les réserves du pool.

La fonctionnalité est désactivée par défaut. Un nouveau réseau peut la sélectionner dans son bloc de genèse, et un réseau en fonctionnement peut l’activer par la gouvernance. Voir la [spécification des échanges privés](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md).

## Documentation connexe {#related-docs}

- [Actifs](/fr/blockchain/assets.md)
- [Séquestre natif d’actifs](/fr/blockchain/escrow.md)
- [Référence des instructions](/fr/reference/instructions.md#financial-instruments)
- [Référence des requêtes](/fr/reference/queries.md)
- [Jetons de permission](/fr/reference/permissions.md)
