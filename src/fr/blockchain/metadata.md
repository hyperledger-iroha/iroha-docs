---
translation_locale: fr
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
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

Utilisez un compte de test approvisionné et une clé neuve. Toute écriture remplace l’ancienne valeur. Vérifiez séparément le droit de lecture et le droit de modifier les métadonnées. Exécutez chaque exemple indépendamment et fournissez les clés de signature uniquement à l’exécution.

```bash
printf '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

Les signataires enregistrés peuvent lire leurs propres métadonnées avec `FindAccountById`. `CanReadAccountData` autorise la lecture de toutes les clés et valeurs des métadonnées d’un compte précis. `CanReadAllLedgerData` couvre tous les comptes. Un exécuteur personnalisé peut restreindre davantage ces lectures. Avec l’exécuteur par défaut, déplacer des champs de votre compte vers un autre exige `CanModifyAccountMetadata` pour le compte de destination.

Cet exemple Rust déplace deux champs entre deux comptes distincts en une seule transaction. La lecture préalable est séparée et les valeurs de destination peuvent être écrasées. Si des écritures concurrentes sont possibles, vérifiez les valeurs attendues pendant l’exécution. Cet exemple utilise [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## À quel objet appartient un champ {#which-object-owns-a-field}

Un champ de métadonnées appartient à un seul objet. L’objet détermine qui peut modifier le champ, qui peut le lire et ce qu’il en advient plus tard :

| Placez le champ sur | Lorsqu’il décrit | Qui peut le modifier |
| --- | --- | --- |
| Un compte | Un client ou un système | Le compte, ou un détenteur de `CanModifyAccountMetadata` pour ce compte |
| Une définition d’actif | Une monnaie ou un jeton dans son ensemble, pour tous les détenteurs | Le propriétaire de la définition, ou un détenteur de `CanModifyAssetDefinitionMetadata` |
| Un solde d’actif | Le solde d’un actif dans un compte | Le compte qui détient le solde, le propriétaire de la définition, ou un détenteur de `CanModifyAssetMetadata` ou de `CanModifyAssetMetadataWithDefinition` |
| Un domaine | Une organisation ou un espace de noms | Le propriétaire du domaine, ou un détenteur de `CanModifyDomainMetadata` |
| Un NFT | Un élément unique. Les champs suivent cet élément lorsqu’il change de propriétaire | Le propriétaire du domaine du NFT, ou un détenteur de `CanModifyNftMetadata`. Le propriétaire du NFT ne peut pas le modifier à lui seul |
| Une transaction | Une demande. Personne ne peut la modifier plus tard | Le signataire, avant la signature |

Par exemple, le niveau de fidélité d’un client a sa place sur le compte du client. La garantie d’une montre a sa place sur le NFT de la montre, car le propriétaire suivant en a besoin.

Aucun type d’actif ne stocke de données clé-valeur. Si vous cherchez un « stockage » que plusieurs comptes partagent, utilisez les métadonnées d’un domaine ou d’un NFT, ou l’état d’un [contrat](/fr/blockchain/smart-contracts.md). Voir [Choix de stockage : métadonnées et registre](/fr/guide/configure/metadata-and-store-assets.md).

## Modifier les métadonnées depuis un contrat {#change-metadata-from-a-contract}

Un contrat modifie les métadonnées avec `ledger::account::set_metadata` et `ledger::nft::set_metadata`. Ce contrat stocke le niveau de fidélité des clients :

<<< @/public/examples/contracts/labels.ko{kotodama}

Deux permissions sont nécessaires. S’il manque l’une ou l’autre, l’appel échoue et rien ne change :

- **Pour l’appelant.** Le propriétaire du contrat accorde `Editor` à chaque compte qui peut modifier un niveau. Le compte du propriétaire lui-même a aussi besoin de cet octroi.
- **Pour le contrat.** Un contrat agit avec son propre compte, et non avec celui de l’appelant. Chaque client accorde donc au compte du contrat la permission `CanModifyAccountMetadata` pour le compte du client lui-même.

Choisissez entre une seule modification et plusieurs :

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Comptes par appel | 1 | Jusqu’à 16 |
| Si un compte échoue | Les autres appels ne sont pas touchés | Aucun compte ne change |
| Transactions et frais | Une par compte | Une seule pour toute la liste, avec plus de gaz |
| À utiliser pour | Des modifications indépendantes | Des modifications qui vont ensemble |

Une liste Kotodama a une longueur maximale fixe, et 64 est la plus grande possible. Pour davantage de comptes, envoyez plusieurs appels et notez ceux qui sont terminés.

`json { level: level }` stocke un entier sous forme de chaîne de caractères décimale, par exemple `{"level":"2"}`. `get_int` ne lit que cette forme. Si une application cliente écrit le nombre JSON `2`, le contrat s’arrête avec une erreur de décodage. Écrivez les entiers sous forme de chaînes de caractères dans toutes les applications clientes.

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
