---
translation_locale: es
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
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
