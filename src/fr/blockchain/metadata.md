---
translation_locale: fr
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Métadonnées {#metadata}

Les métadonnées sont une table clé-valeur contrôlée, attachée aux objets du registre. Les clés sont des valeurs `Name` et les valeurs sont des charges utiles JSON (`Json`).

Les objets suivants peuvent porter des métadonnées :

- domaines
- comptes
- soldes d’actifs
- définitions d’actifs
- NFT
- RWA
- déclencheurs
- transactions

Utilisez les métadonnées pour de petits champs de description ou d’indexation qui ont leur place dans l’état du registre. Les charges utiles volumineuses doivent être stockées en dehors de la WSV et référencées par une empreinte, une URI ou un chemin SoraFS.

Pour choisir entre métadonnées, actifs, NFT, RWA et stockage hors chaîne, voir [Choix de stockage : métadonnées et registre](/fr/guide/configure/metadata-and-store-assets.md).

## Essayer sur Taira {#try-it-on-taira}

Les métadonnées sont visibles dans les lectures ordinaires des ressources. Cette commande liste les définitions d’actifs de Taira qui possèdent actuellement des métadonnées :

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Suivez le même modèle pour les domaines et les comptes :

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Considérez une sortie vide comme un résultat valide. Elle signifie que la page actuelle d’objets Taira ne contient pas de métadonnées, et non que le point de terminaison a échoué.

## Mettre à jour les métadonnées {#updating-metadata}

Les métadonnées se modifient avec des instructions spéciales Iroha :

- [`SetKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) insère ou remplace une clé
- [`RemoveKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) supprime une clé

Les deux s’appliquent aux domaines, comptes, définitions d’actifs, NFT, RWA et déclencheurs. Un solde d’actif a sa propre paire d’instructions, `SetAssetKeyValue` et `RemoveAssetKeyValue`. Les métadonnées d’une transaction font partie de la transaction signée et ne peuvent plus être modifiées ensuite.

Par défaut, les valeurs de métadonnées d’une transaction peuvent être imbriquées sur 8 niveaux au plus. Le paramètre de la chaîne `max_metadata_depth` fixe cette limite. Certaines clés de compte sont réservées au registre lui-même, comme celle qui stocke les contrôles des transferts d’actifs, et toute écriture sur ces clés est rejetée.

L’autorité qui soumet la transaction doit posséder la permission exigée par le validateur actif de l’environnement d’exécution. Pour les permissions par défaut, voir [Jetons de permission](/fr/reference/permissions.md).

## Entrée JSON pour la CLI {#json-input-for-the-cli}

`meta set` lit la valeur sur l’entrée standard et ne l’accepte que sous forme de JSON canonique :

- les clés d’objet sont dans l’ordre alphabétique
- il n’y a ni espace ni saut de ligne entre les éléments
- il n’y a pas de saut de ligne après la valeur

Sinon, la commande s’arrête avec le message `Json payload is valid but not in canonical lexical form`. Utilisez `printf` plutôt que `echo`, car `echo` ajoute un saut de ligne. `jq -cSj .` convertit la plupart des fichiers JSON existants :

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

La même règle s’applique au champ `payload` d’une permission. Le JSON qui l’entoure peut contenir des espaces et des sauts de ligne.

## Événements {#events}

Des événements de données sont émis lorsque les métadonnées changent. La charge utile générique de l’événement est `MetadataChanged<Id>` :

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

L’événement est `MetadataInserted` lorsqu’une clé est ajoutée ou remplacée, et `MetadataRemoved` lorsqu’elle est supprimée.

Utilisez les [filtres d’événements de données](/fr/blockchain/filters.md#data-event-filters) pour ne vous abonner qu’aux événements de métadonnées du type d’entité ou de l’ID d’objet qui importe à votre intégration.

## Requêtes {#queries}

Les métadonnées sont renvoyées avec l’objet interrogé. Par exemple, utilisez [`FindAccountById`](/fr/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/fr/reference/queries.md#domains-and-peers) ou [`FindAssetDefinitionById`](/fr/reference/queries.md#assets-nfts-and-rwas). Utilisez [`FindNfts`](/fr/reference/queries.md#assets-nfts-and-rwas) ou [`FindNftsByAccountId`](/fr/reference/queries.md#assets-nfts-and-rwas) pour les NFT, et [`FindRwas`](/fr/reference/queries.md#assets-nfts-and-rwas) pour les lots RWA. Lisez ensuite le champ de métadonnées de l’objet. Les réponses aux requêtes sur un NFT présentent la table `content` du NFT comme métadonnées de l’enregistrement.

Les clés de métadonnées font partie de l’état du registre ; gardez-les donc stables et évitez d’encoder des versions propres à l’application dans le nom de la clé lorsqu’une valeur JSON peut porter cette version explicitement.
