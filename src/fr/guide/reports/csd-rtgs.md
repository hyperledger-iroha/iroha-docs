---
translation_locale: fr
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Règlement CSD et RTGS {#csd-and-rtgs-settlement}

Un dépositaire central de titres (CSD) enregistre qui possède un titre. Un système de règlement brut en temps réel (RTGS) transfère l’argent qui le paie. Si les deux systèmes agissent à des moments différents, l’une des parties prend un risque : elle peut livrer le titre sans recevoir l’argent, ou payer sans recevoir le titre.

Iroha supprime ce risque en transférant les deux côtés en une seule étape. Cette approche a été essayée dans une démonstration de faisabilité menée avec la Banque asiatique de développement et Fujitsu, qui reliait des systèmes CSD et RTGS. Cette page décrit comment construire une telle liaison avec Iroha 3.

## Modéliser les deux systèmes {#model-the-two-systems}

| Rôle sur le marché | Dans le registre |
| --- | --- |
| Titre | Une définition d’actif dont le dépositaire est propriétaire. Utilisez une [obligation](/fr/blockchain/financial-instruments.md#bonds) si le registre doit aussi payer des coupons. |
| Argent | Une définition d’actif dont la banque centrale ou son agent est propriétaire |
| Participant | Un compte qui détient les deux actifs |
| Identifiant, comme un ISIN | Des métadonnées sur la définition d’actif du titre |
| Règles sur les personnes autorisées à détenir ou à envoyer | Les [permissions](/fr/blockchain/permissions.md) et les [contrôles de transfert](/fr/blockchain/financial-instruments.md#asset-transfer-controls) |

## Régler un échange {#settle-a-trade}

La livraison contre paiement (DvP) utilise une seule instruction, `DvpIsi`, avec deux volets :

<FlowScene name="settlement">

1. L’acheteur et le vendeur s’accordent sur les conditions. Tous deux en calculent le même hash.
2. L’acheteur accorde `CanExecuteSettlement` pour ce hash.
3. Le vendeur signe et soumet le règlement.
4. Le titre et les espèces changent de propriétaire dans la même étape. Si un volet échoue, rien n’est transféré.

</FlowScene>

Voir [Règlement](/fr/blockchain/financial-instruments.md#settlement) pour un exemple complet en Rust. En ligne de commande, le vendeur effectue le règlement avec :

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

L’ID de règlement réunit votre référence et le compte du propriétaire, séparés par un `$`. Il ne peut réussir qu’une seule fois ; une soumission répétée ne peut donc pas régler la transaction deux fois. Les deux dernières options écrivent un aperçu `sese.023` du règlement pour les systèmes qui utilisent des messages ISO 20022. Elles ne changent rien à ce que fait le registre.

Pour échanger deux monnaies, utilisez le paiement contre paiement (PvP) avec `iroha app settlement pvp`.

## Garder les deux systèmes séparés {#keep-the-two-systems-apart}

Souvent, un dépositaire et une banque centrale ne peuvent pas partager un même registre. Donnez à chacun son propre [espace de données](/fr/blockchain/lanes-and-dataspaces.md) sur SORA Nexus, avec ses propres règles et ses propres soldes. Un règlement peut tout de même couvrir les deux :

- [Règlement privé atomique](/fr/get-started/atomic-private-settlement.md) règle des volets situés dans des espaces de données privés différents et garde les montants privés.
- [Voies et espaces de données](/fr/blockchain/lanes-and-dataspaces.md) explique comment une seule transaction peut modifier plusieurs espaces de données ensemble.

## Connecter des systèmes existants {#connect-existing-systems}

Torii dispose d’un pont ISO 20022 avec un profil `securities-csd`. Il accepte ces messages relatifs aux titres :

| Message | Objet |
| --- | --- |
| `sese.023` | Instruction de règlement |
| `sese.024` | Statut du règlement |
| `sese.025` | Confirmation du règlement |
| `colr.012` | Substitution de garantie |

Le pont vérifie chaque message par rapport aux données de référence que fournit l’opérateur, comme l’instrument, la plateforme de négociation et les comptes de règlement. Il enregistre le message et son statut, mais ne se connecte pas de lui-même à un réseau CSD ou RTGS. Un opérateur doit assurer cette connexion. Voir [Pont ISO 20022](/fr/reference/torii-endpoints.md#iso-20022-bridge).

## Avant la mise en service {#before-you-go-live}

- Testez l’échec d’un volet de paiement et vérifiez que le titre n’a pas été transféré.
- Testez un consentement manquant et un montant modifié. Les deux doivent faire échouer le règlement.
- Rapprochez les deux actifs des enregistrements du CSD et du système RTGS.
- Décidez qui peut bloquer un compte, et testez ce contrôle.
- Suivez [Préparation à la mise en production](/fr/guide/best-practices/release-readiness.md).
