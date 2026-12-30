---
translation_locale: fr
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Métadonnées {#metadata}

Les métadonnées sont une carte clé-valeur vérifiée attachée aux objets du grand livre blockchain. Les clés sont des valeurs `Name` et les valeurs sont des charges utiles JSON (`Json`).

Les objets suivants peuvent contenir des métadonnées :

- domaines
- comptes
- actifs
- définitions des actifs
- NFTs
- RWAs
- déclencheurs
- transactions

Utilisez des métadonnées pour de petits champs descriptifs ou d'indexation qui appartiennent à l'état du registre de la blockchain. Les charges utiles volumineuses doivent être stockées en dehors du WSV et référencées par une valeur de résumé cryptographique, URI, ou un chemin SoraFS.

Pour des conseils sur le choix des métadonnées, des ressources, NFTs, RWAs, ou du stockage hors chaîne, voir [Choix de stockage des métadonnées et du registre blockchain](/fr/guide/configure/metadata-and-store-assets.md).

## Essayez-le sur Taira {#try-it-on-taira}

Les métadonnées sont visibles via les lectures normales des ressources. Cette commande répertorie les définitions d'actifs Taira qui ont actuellement des métadonnées :

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Utilisez le même modèle pour les domaines et les comptes :

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Considérez une sortie vide comme un résultat valide. Cela signifie que la page actuelle des objets Taira ne contient pas de métadonnées, et non que le point de terminaison API a échoué.

## Mise à jour des métadonnées {#updating-metadata}

Les métadonnées sont modifiées avec les opérations d'instruction Iroha :

- [`SetKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) insère ou remplace une clé
- [`RemoveKeyValue`](/fr/blockchain/instructions.md#setkeyvalue-removekeyvalue) supprime une clé

Le principal autorisé soumettant la transaction doit avoir la permission requise par le validateur d'exécution logiciel actif. Pour la surface de permission par défaut, voir [Jetons de permission](/fr/reference/permissions.md).

Utilisez un compte de test approvisionné et une clé neuve. Toute écriture remplace l’ancienne valeur. Vérifiez séparément le droit de lecture et le droit de modifier les métadonnées. Exécutez chaque exemple indépendamment et fournissez les clés de signature uniquement à l’exécution.

```bash
printf '%s\n' '{"tier":2}' |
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

Cet exemple Rust déplace deux champs entre deux comptes distincts en une seule transaction. La lecture préalable est séparée et les valeurs de destination peuvent être écrasées. Si des écritures concurrentes sont possibles, vérifiez les valeurs attendues pendant l’exécution. Cet exemple utilise [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453).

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

## Événements {#events}

Les événements de données sont émis lorsque les métadonnées changent. La charge utile générique de l'événement est `MetadataChanged<Id>` :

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

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
```

Utilisez [filtres d'événements de données](/fr/blockchain/filters.md#data-event-filters) pour vous abonner uniquement aux événements de métadonnées pour le type d'entité ou l'ID d'objet qui importe pour une intégration.

## Requêtes {#queries}

Les métadonnées sont renvoyées dans le cadre de l'objet interrogé. Par exemple, utilisez [`FindAccountById`](/fr/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/fr/reference/queries.md#domains-and-peers), ou [`FindAssetDefinitionById`](/fr/reference/queries.md#assets-nfts-and-rwas). Utiliser [`FindNfts`](/fr/reference/queries.md#assets-nfts-and-rwas) ou [`FindNftsByAccountId`](/fr/reference/queries.md#assets-nfts-and-rwas) pour NFTs, et [`FindRwas`](/fr/reference/queries.md#assets-nfts-and-rwas) pour RWA beaucoup. Ensuite, lisez le champ de métadonnées de l'objet. NFT les réponses aux requêtes exposent le NFT `content` carte en tant que métadonnées de l'enregistrement.

Les clés de métadonnées font partie de l'état du grand livre blockchain, il faut donc les maintenir stables et éviter d'encoder les changements de version spécifiques à l'application dans le nom de la clé lorsqu'une valeur JSON peut porter cette version explicitement.
