---
translation_locale: fr
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Un NFT Iroha est un objet unique du registre qui a un seul propriétaire. Utilisez des NFT lorsqu’un enregistrement a besoin de sa propre identité, de métadonnées, d’événements de cycle de vie et d’un transfert de propriété, mais pas d’un solde numérique.

Contrairement à un [actif](/fr/blockchain/assets.md) numérique, un NFT n’a ni précision, ni règle d’émission, ni quantités par compte. Le NFT existe sous la forme d’un seul objet enregistré, et la propriété est suivie directement sur cet objet.

## Structure {#structure}

Un `Nft` enregistré contient :

- `id` : un `NftId`
- `content` : les métadonnées qui décrivent le NFT
- `owned_by` : le compte propriétaire du NFT

Le champ `content` est une table `Metadata`. Gardez-le compact : stockez-y des champs descriptifs, des références stables, des hashs, des URI ou des chemins SoraFS. Stockez hors chaîne les documents volumineux, les médias ou l’état d’application qui change souvent, et ne gardez sur le NFT qu’une référence vérifiable.

## Essayer sur Taira {#try-it-on-taira}

Vérifiez si le réseau de test public Taira contient actuellement des enregistrements de NFT :

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Cherchez dans le document OpenAPI en direct les routes NFT exposées par le nœud :

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Un tableau `items` vide est une réponse valide sur un réseau de test public. Il signifie que la page actuelle ne contient pas de NFT, et non que les instructions NFT sont indisponibles.

## NFT Identifiants {#nft-ids}

`NftId` utilise cette forme textuelle :

```text
name$domain
name$domain.dataspace
```

Par exemple, `badge$docs.universal` identifie le NFT `badge` dans le domaine `docs.universal`. Si l’espace de données est omis, l’analyseur utilise l’espace de données `universal` ; `badge$docs` désigne donc `badge$docs.universal`.

Utilisez des noms stables pour les ID de NFT. L’ID est l’identité de l’objet qu’utilisent les instructions, les requêtes, les permissions, les filtres d’événements et les références des applications.

## Cycle de vie {#lifecycle}

Les opérations du cycle de vie d’un NFT utilisent des instructions spéciales Iroha :

- [`Register`](/fr/blockchain/instructions.md#un-register) crée le NFT avec son `content` initial. Le compte qui signe en devient le propriétaire.
- [`Unregister`](/fr/blockchain/instructions.md#un-register) supprime le NFT.
- [`Transfer`](/fr/blockchain/instructions.md#transfer) modifie `owned_by`.
- [`SetKeyValue` et `RemoveKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) mettent à jour les métadonnées du NFT.

## Essayer en local {#try-it-locally}

Ces exemples supposent que vous avez lancé un réseau local et que vous disposez de la configuration client générée dans le [guide de la CLI](/fr/get-started/operate-iroha-via-cli.md). Les commandes qui soumettent une transaction désignent le payeur des frais avec `--fee-payer authority` :

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Un réseau local généré n’enregistre aucun domaine applicatif pour son client. Définissez `NFT_DOMAIN` sur un domaine appartenant au compte signataire ou pour lequel celui-ci détient `CanRegisterNft`. Pour en créer un, utilisez la procédure déclarative `app alias setup plan` et `app alias setup apply` décrite dans [Domaines](/fr/blockchain/domains.md#registration).

Enregistrez un NFT. L’enregistrement lit le contenu JSON initial sur l’entrée standard :

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

Inspectez directement le NFT, puis affichez la liste de tous les NFT :

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Ajoutez une clé de métadonnées et relisez le NFT :

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Supprimez la clé de métadonnées :

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Vous pouvez ensuite transférer le NFT. Utilisez `ledger nft get` pour lire le propriétaire actuel dans `owned_by` et `account list --all` pour trouver l’ID d’un compte destinataire.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Supprimez le NFT d’exemple une fois le parcours terminé. Le propriétaire du domaine du NFT peut le supprimer, même après un transfert vers un autre compte :

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Requêtes et événements {#queries-and-events}

Utilisez [`FindNfts`](/fr/reference/queries.md#assets-nfts-and-rwas) pour répertorier les NFT, [`FindNftById`](/fr/reference/queries.md#assets-nfts-and-rwas) pour en lire un et [`FindNftsByAccountId`](/fr/reference/queries.md#assets-nfts-and-rwas) pour répertorier les NFT détenus par un compte.

L’enregistrement, la suppression, le transfert et la mise à jour des métadonnées d’un NFT émettent des événements de données NFT. Utilisez le filtre d’événements de données `Nft` lorsque vous vous abonnez aux changements du registre ou que vous construisez des déclencheurs qui réagissent aux événements du cycle de vie d’un NFT.

## Permissions {#permissions}

Le propriétaire du domaine contrôle les NFT qui s’y trouvent. Le propriétaire d’un NFT peut le transférer, mais ne peut ni modifier son contenu ni le supprimer sans jeton de permission :

| Action | Qui peut l’effectuer par défaut | Jeton pour un autre compte |
| --- | --- | --- |
| Enregistrer un NFT | Propriétaire du domaine | `CanRegisterNft` |
| Désenregistrer un NFT | Propriétaire du domaine | `CanUnregisterNft` |
| Transférer un NFT | Propriétaire du NFT ou propriétaire du domaine | `CanTransferNft` |
| Modifier le contenu d’un NFT | Propriétaire du domaine | `CanModifyNftMetadata` |

L’[exécuteur](/fr/blockchain/permissions.md#runtime-validators) du réseau applique ces règles ; un réseau peut donc personnaliser l’autorisation en le mettant à niveau. Voir [Jetons de permission](/fr/reference/permissions.md) pour la liste des jetons par défaut.

## Vendre des NFT {#selling-nfts}

Un simple transfert n’encaisse aucun paiement. Le modèle de données prévoit aussi une vente à prix fixe : le vendeur propose un NFT à un certain prix, et un acheteur le paie et le reçoit en une seule étape. L’exécuteur par défaut rejette ces instructions. Voir [Offres de NFT](/fr/blockchain/financial-instruments.md#nft-offers).

## Quand choisir les NFT {#choosing-nfts}

Utilisez un NFT pour les enregistrements dont l’unicité et la propriété importent :

- certificats, badges, licences et attestations
- enregistrements d’adhésion ou d’accès
- enregistrements d’application liés à une identité ou appartenant à un compte
- références à des médias, documents ou manifestes hors chaîne

Utilisez un actif numérique pour des soldes fongibles, et de simples [métadonnées](/fr/blockchain/metadata.md) lorsque les données ne sont qu’un attribut compact d’un objet existant du registre.

Voir aussi :

- [Actifs](/fr/blockchain/assets.md)
- [Métadonnées](/fr/blockchain/metadata.md)
- [Instructions](/fr/blockchain/instructions.md)
- [Requêtes](/fr/blockchain/queries.md)
