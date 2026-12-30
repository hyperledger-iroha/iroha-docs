---
translation_locale: fr
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Choix de stockage : métadonnées et registre {#metadata-and-ledger-storage-choices}

Le modèle de données d’Iroha 3 n’a pas de type d’actif `Store` distinct pour des données clé-valeur arbitraires. Utilisez les choix de stockage suivants.

## Métadonnées {#metadata}

Utilisez les [métadonnées](/fr/blockchain/metadata.md) pour de petits champs JSON qui appartiennent à un objet du registre :

- noms d’affichage et libellés
- ID d’intégration
- petits indicateurs de politique
- hashs, URI, CID ou chemins SoraFS qui pointent vers des charges utiles plus volumineuses

Les métadonnées font partie de l’état mondial et sont renvoyées avec l’objet auquel elles appartiennent. Gardez des clés stables, des valeurs compactes et des permissions explicites. Ne stockez pas directement dans les métadonnées de documents volumineux, de journaux ni d’état d’application qui change souvent.

## Actifs numériques et NFT {#numeric-assets-and-nfts}

Utilisez des [actifs](/fr/blockchain/assets.md) et des [NFT](/fr/blockchain/nfts.md) lorsque l’état porte de la valeur :

- actifs numériques pour des soldes fongibles
- NFT pour des enregistrements à propriétaire unique
- [RWA](/fr/blockchain/rwas.md) et autres objets propres à un domaine, lorsque le modèle de données actif les expose

Les actifs et les NFT ont leurs propres ID, événements de cycle de vie, règles de transfert et contrôles de permission. Ils conviennent mieux que les métadonnées lorsque la propriété, la rareté ou l’historique des transferts importent.

## Données hors chaîne {#off-chain-data}

Utilisez un stockage hors chaîne pour les charges utiles volumineuses ou modifiables. Ne stockez sur la chaîne qu’une référence stable, comme :

- un hash du contenu
- un URI
- un chemin SoraFS ou une référence de manifeste
- un engagement compact utilisé par une preuve de l’application

Cela limite la taille de la vue de l’état mondial (WSV), tout en permettant aux applications de vérifier que la charge utile hors chaîne correspond à la référence inscrite sur la chaîne.

## Choisir un emplacement {#choosing-a-location}

Appliquez cette règle simple :

- S’il s’agit d’un attribut compact d’un objet du registre, utilisez les métadonnées.
- Si l’élément porte de la valeur ou peut être transféré, modélisez-le comme un actif, un NFT ou un objet propre à un domaine.
- S’il est volumineux, change souvent ou est privé à l’application, stockez-le en dehors de la WSV et placez une référence vérifiable sur la chaîne.

Pour les permissions relatives aux métadonnées, voir [Jetons de permission](/fr/reference/permissions.md).
