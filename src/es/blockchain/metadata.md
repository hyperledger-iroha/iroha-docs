---
translation_locale: es
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Metadatos {#metadata}

Los metadatos son un mapa verificado de claves y valores asociado a objetos del libro mayor. Las claves son valores `Name` y los valores son cargas útiles JSON (`Json`).

Los siguientes objetos pueden tener metadatos:

- dominios
- cuentas
- saldos de activos
- definiciones de activos
- NFT
- RWA
- disparadores
- transacciones

Usa los metadatos para campos descriptivos o de indexación pequeños que deban formar parte del estado del libro mayor. Las cargas útiles grandes deberían guardarse fuera de la WSV y referenciarse mediante un resumen criptográfico, una URI o una ruta de SoraFS.

Para elegir entre metadatos, activos, NFT, RWA o almacenamiento fuera de la cadena, consulta [Opciones de almacenamiento: metadatos y libro mayor](/es/guide/configure/metadata-and-store-assets.md).

## Pruébalo en Taira {#try-it-on-taira}

Los metadatos son visibles en las lecturas normales de recursos. Este comando muestra las definiciones de activos de Taira que tienen metadatos actualmente:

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

Considera válido un resultado vacío. Significa que la página actual de objetos de Taira no contiene metadatos, no que el endpoint haya fallado.

## Actualizar los metadatos {#updating-metadata}

Los metadatos se cambian con instrucciones especiales de Iroha:

- [`SetKeyValue`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) inserta o sustituye una clave
- [`RemoveKeyValue`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) elimina una clave

Ambas funcionan con dominios, cuentas, definiciones de activos, NFT, RWA y disparadores. Un saldo de activo tiene su propio par, `SetAssetKeyValue` y `RemoveAssetKeyValue`. Los metadatos de una transacción forman parte de la transacción firmada y no se pueden cambiar después.

En una transacción, los valores de metadatos pueden anidarse hasta 8 niveles de forma predeterminada. El parámetro en la cadena `max_metadata_depth` fija el límite. Algunas claves de cuenta están reservadas para el propio libro mayor, como la que almacena los controles de transferencia de activos, y se rechaza cualquier escritura en ellas.

La autoridad que envía la transacción debe tener el permiso que exige el validador activo del entorno de ejecución. Para conocer los permisos predeterminados, consulta [Tokens de permiso](/es/reference/permissions.md).

Utilice una cuenta de prueba con fondos y una clave nueva. La escritura sustituye el valor anterior. Compruebe por separado los permisos de lectura y de modificación de metadatos. Ejecute cada ejemplo de forma independiente y facilite las claves de firma solo durante la ejecución.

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

Los firmantes registrados pueden leer sus propios metadatos con `FindAccountById`. `CanReadAccountData` permite leer todas las claves y los valores de los metadatos de una cuenta concreta. `CanReadAllLedgerData` abarca todas las cuentas. Un ejecutor personalizado puede restringir aún más estas lecturas. Con el ejecutor predeterminado, para trasladar campos de su cuenta a otra necesita `CanModifyAccountMetadata` para la cuenta de destino.

Este ejemplo de Rust mueve dos campos entre cuentas distintas en una sola transacción. La lectura previa es independiente y los valores de destino pueden sobrescribirse. Si hay posibles escrituras simultáneas, compruebe los valores esperados durante la ejecución. Este ejemplo utiliza [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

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

## A qué objeto pertenece un campo {#which-object-owns-a-field}

Un campo de metadatos pertenece a un solo objeto. El objeto determina quién puede cambiar el campo, quién puede leerlo y qué ocurre con él más adelante:

| Pon el campo en | Cuando describe | Quién puede cambiarlo |
| --- | --- | --- |
| Una cuenta | Un cliente o un sistema | La cuenta, o un titular de `CanModifyAccountMetadata` para ella |
| Una definición de activo | Una moneda o un token en su conjunto, para todos los titulares | El propietario de la definición, o un titular de `CanModifyAssetDefinitionMetadata` |
| Un saldo de activo | El saldo de un activo en una cuenta | La cuenta que tiene el saldo, el propietario de la definición, o un titular de `CanModifyAssetMetadata` o `CanModifyAssetMetadataWithDefinition` |
| Un dominio | Una organización o un espacio de nombres | El propietario del dominio, o un titular de `CanModifyDomainMetadata` |
| Un NFT | Un elemento único. Los campos acompañan al elemento cuando pasa a un nuevo propietario | El propietario del dominio del NFT, o un titular de `CanModifyNftMetadata`. El propietario del NFT por sí solo no puede cambiarlo |
| Una transacción | Una solicitud. Nadie puede cambiarla después | El firmante, antes de la firma |

Por ejemplo, el nivel de fidelidad de un cliente debe estar en la cuenta del cliente. La garantía de un reloj debe estar en el NFT del reloj, porque el siguiente propietario la necesita.

No hay ningún tipo de activo que almacene datos de clave y valor. Si buscas un «almacén» que compartan varias cuentas, usa los metadatos de un dominio o de un NFT, o el estado de un [contrato](/es/blockchain/smart-contracts.md). Consulta [Opciones de almacenamiento: metadatos y libro mayor](/es/guide/configure/metadata-and-store-assets.md).

## Cambiar los metadatos desde un contrato {#change-metadata-from-a-contract}

Un contrato cambia los metadatos con `ledger::account::set_metadata` y `ledger::nft::set_metadata`. Este contrato almacena el nivel de fidelidad de los clientes:

<<< @/public/examples/contracts/labels.ko{kotodama}

Se necesitan dos permisos. Si falta cualquiera de los dos, la llamada falla y no cambia nada:

- **Para la cuenta que llama.** El propietario del contrato concede `Editor` a cada cuenta que puede cambiar un nivel. La cuenta del propio propietario también necesita esta concesión.
- **Para el contrato.** Un contrato actúa como su propia cuenta, no como la cuenta que llama. Por eso, cada cliente concede a la cuenta del contrato el permiso `CanModifyAccountMetadata` para la cuenta del propio cliente.

Elige entre un solo cambio y varios:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Cuentas en una llamada | 1 | Hasta 16 |
| Si falla una cuenta | Las demás llamadas no se ven afectadas | No cambia ninguna cuenta |
| Transacciones y comisiones | Una por cada cuenta | Una para toda la lista, con más gas |
| Úsalo para | Cambios independientes | Cambios que deben ir juntos |

Una lista de Kotodama tiene una longitud máxima fija, y 64 es la mayor posible. Para más cuentas, envía varias llamadas y anota cuáles se han completado.

`json { level: level }` almacena un entero como una cadena de texto decimal, por ejemplo `{"level":"2"}`. `get_int` solo lee esta forma. Si una aplicación cliente escribe el número JSON `2`, el contrato se detiene con un error de decodificación. Escribe los enteros como cadenas de texto en todas las aplicaciones cliente.

## Entrada JSON para la CLI {#json-input-for-the-cli}

`meta set` lee el valor de la entrada estándar y solo lo acepta como JSON canónico:

- las claves de los objetos están en orden alfabético
- no hay espacios ni saltos de línea entre las partes
- no hay un salto de línea después del valor

De lo contrario, el comando se detiene con `Json payload is valid but not in canonical lexical form`. Usa `printf` en lugar de `echo`, porque `echo` añade un salto de línea. `jq -cSj .` convierte la mayoría de los archivos JSON existentes:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

La misma regla se aplica al `payload` de un permiso. El JSON que lo rodea puede tener espacios y saltos de línea.

## Eventos {#events}

Cuando cambian los metadatos se emiten eventos de datos. La carga útil genérica del evento es `MetadataChanged<Id>`:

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

El evento es `MetadataInserted` cuando se añade o se sustituye una clave, y `MetadataRemoved` cuando se elimina.

Usa [filtros de eventos de datos](/es/blockchain/filters.md#data-event-filters) para suscribirte solo a los eventos de metadatos del tipo de entidad o del ID de objeto que interese a una integración.

## Consultas {#queries}

Los metadatos se devuelven como parte del objeto consultado. Por ejemplo, usa [`FindAccountById`](/es/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/es/reference/queries.md#domains-and-peers) o [`FindAssetDefinitionById`](/es/reference/queries.md#assets-nfts-and-rwas). Usa [`FindNfts`](/es/reference/queries.md#assets-nfts-and-rwas) o [`FindNftsByAccountId`](/es/reference/queries.md#assets-nfts-and-rwas) para los NFT, y [`FindRwas`](/es/reference/queries.md#assets-nfts-and-rwas) para los lotes de RWA. Después lee el campo de metadatos del objeto. Las respuestas a consultas de un NFT exponen el mapa `content` del NFT como los metadatos del registro.

Las claves de metadatos forman parte del estado del libro mayor, así que mantenlas estables y evita codificar en el nombre de la clave los cambios de versión propios de la aplicación cuando un valor JSON puede incluir esa versión de forma explícita.
