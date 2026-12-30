---
translation_locale: es
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Metadatos {#metadata}

Los metadatos son un mapa validado de claves y valores asociado a los objetos del libro mayor. Las claves son valores `Name` y los valores, cargas JSON (`Json`).

Los siguientes objetos pueden contener metadatos:

- dominios
- cuentas
- activos
- definiciones de activos
- NFTs
- RWAs
- desencadenantes
- transacciones

Utilice metadatos para campos pequeños descriptivos o de indexación que pertenezcan al estado del libro mayor de la blockchain. Las cargas útiles grandes deben almacenarse fuera del WSV y referenciarse mediante un valor de resumen criptográfico, URI, o una ruta SoraFS.

Para saber cuándo usar metadatos, activos, NFTs, RWAs o almacenamiento externo, consulte [Opciones de metadatos y almacenamiento del libro mayor](/es/guide/configure/metadata-and-store-assets.md).

## Pruébalo en Taira {#try-it-on-taira}

Los metadatos son visibles a través de lecturas normales de recursos. Este comando lista las definiciones de activos Taira que actualmente tienen metadatos:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Usa el mismo patrón para dominios y cuentas:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Trata la salida vacía como un resultado válido. Significa que la página actual de objetos Taira no contiene metadatos, no que el endpoint API haya fallado.

## Actualizando metadatos {#updating-metadata}

Los metadatos se cambian con las operaciones de instrucción Iroha:

- [`SetKeyValue`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) inserta o reemplaza una clave
- [`RemoveKeyValue`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) elimina una clave

El principal de autorización que envía la transacción debe tener el permiso requerido por el validador de tiempo de ejecución de software activo. Para la superficie de permisos predeterminada, consulte [Tokens de permiso](/es/reference/permissions.md).

Utilice una cuenta de prueba con fondos y una clave nueva. La escritura sustituye el valor anterior. Compruebe por separado los permisos de lectura y de modificación de metadatos. Ejecute cada ejemplo de forma independiente y facilite las claves de firma solo durante la ejecución.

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

Los firmantes registrados pueden leer sus propios metadatos con `FindAccountById`. `CanReadAccountData` permite leer todas las claves y los valores de los metadatos de una cuenta concreta. `CanReadAllLedgerData` abarca todas las cuentas. Un ejecutor personalizado puede restringir aún más estas lecturas. Con el ejecutor predeterminado, para trasladar campos de su cuenta a otra necesita `CanModifyAccountMetadata` para la cuenta de destino.

Este ejemplo de Rust mueve dos campos entre cuentas distintas en una sola transacción. La lectura previa es independiente y los valores de destino pueden sobrescribirse. Si hay posibles escrituras simultáneas, compruebe los valores esperados durante la ejecución. Este ejemplo utiliza [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453).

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

## Eventos {#events}

Los eventos de datos se emiten cuando los metadatos cambian. La carga útil del evento genérico es `MetadataChanged<Id>`:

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

Use [filtros de eventos de datos](/es/blockchain/filters.md#data-event-filters) para suscribirse únicamente a eventos de metadatos para el tipo de entidad o ID de objeto que sea relevante para una integración.

## Consultas {#queries}

Los metadatos se devuelven como parte del objeto consultado. Por ejemplo, use [`FindAccountById`](/es/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/es/reference/queries.md#domains-and-peers), o [`FindAssetDefinitionById`](/es/reference/queries.md#assets-nfts-and-rwas). Usar [`FindNfts`](/es/reference/queries.md#assets-nfts-and-rwas) o [`FindNftsByAccountId`](/es/reference/queries.md#assets-nfts-and-rwas) para NFTs, y [`FindRwas`](/es/reference/queries.md#assets-nfts-and-rwas) para RWA muchos. Luego lea el campo de metadatos del objeto. NFT las respuestas de la consulta exponen el NFT `content` mapa como los metadatos del registro.

Las claves de metadatos son parte del estado del libro mayor de la blockchain, por lo que deben mantenerse estables y evitar codificar cambios de versión específicos de la aplicación en el nombre de la clave cuando un valor JSON puede llevar esa versión de manera explícita.
