---
translation_locale: es
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Un NFT de Iroha es un objeto único del libro mayor con un solo propietario. Usa NFT cuando un registro necesite identidad propia, metadatos, eventos del ciclo de vida y semántica de transferencia de propiedad, pero no un saldo numérico.

A diferencia de un [activo](/es/blockchain/assets.md) numérico, un NFT no tiene precisión, capacidad de acuñación ni cantidades por cuenta. El NFT existe como un único objeto registrado, y la propiedad se registra directamente en ese objeto.

## Estructura {#structure}

Un `Nft` registrado contiene:

- `id`: un `NftId`
- `content`: metadatos que describen el NFT
- `owned_by`: la cuenta propietaria del NFT

El campo `content` es un mapa `Metadata`. Mantenlo compacto: guarda en él campos descriptivos, referencias estables, hashes, URI o rutas de SoraFS. Guarda fuera de la cadena los documentos grandes, los archivos multimedia o el estado de la aplicación que cambia con frecuencia, y conserva en el NFT solo una referencia verificable.

## Pruébalo en Taira {#try-it-on-taira}

Comprueba si la red de pruebas pública Taira tiene registros de NFT actualmente:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Consulta en el documento OpenAPI en vivo las rutas de NFT que expone el nodo:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Un array `items` vacío es una respuesta válida en una red de pruebas pública. Significa que no hay NFT en la página actual, no que las instrucciones de NFT no estén disponibles.

## NFT Identificaciones {#nft-ids}

`NftId` usa esta forma de texto:

```text
name$domain
name$domain.dataspace
```

Por ejemplo, `badge$docs.universal` identifica el NFT `badge` en el dominio `docs.universal`. Si se omite el espacio de datos, el analizador usa el espacio de datos `universal`, así que `badge$docs` se resuelve como `badge$docs.universal`.

Usa nombres estables para los ID de NFT. El ID es la identidad del objeto que usan las instrucciones, las consultas, los permisos, los filtros de eventos y las referencias de las aplicaciones.

## Ciclo de vida {#lifecycle}

Las operaciones del ciclo de vida de un NFT usan instrucciones especiales de Iroha:

- [`Register`](/es/blockchain/instructions.md#un-register) crea el NFT con un `content` inicial. La cuenta que firma se convierte en la propietaria.
- [`Unregister`](/es/blockchain/instructions.md#un-register) elimina el NFT.
- [`Transfer`](/es/blockchain/instructions.md#transfer) cambia `owned_by`.
- [`SetKeyValue` y `RemoveKeyValue`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue) actualizan los metadatos del NFT.

## Pruébalo en local {#try-it-locally}

Estos ejemplos suponen que has lanzado una red local y que tienes la configuración del cliente generada en la [guía de la CLI](/es/get-started/operate-iroha-via-cli.md). Los comandos que envían una transacción indican quién paga la comisión con `--fee-payer authority`:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Una red local generada no registra ningún dominio de aplicación para su cliente. Establezca `NFT_DOMAIN` en un dominio que pertenezca a la cuenta firmante o para el que esta tenga `CanRegisterNft`. Para crear uno, utilice el flujo declarativo de `app alias setup plan` y `app alias setup apply` descrito en [Dominios](/es/blockchain/domains.md#registration).

Registra un NFT. El registro lee el contenido JSON inicial de la entrada estándar:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

Examina el NFT directamente y después enumera todos los NFT:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Añade una clave de metadatos y vuelve a leer el NFT:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Elimina la clave de metadatos:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Si lo desea, transfiera el NFT. Utilice `ledger nft get` para consultar el propietario actual en `owned_by` y `account list --all` para buscar el identificador de una cuenta de destino.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Elimina el NFT de ejemplo al terminar el recorrido. El propietario del dominio del NFT puede eliminarlo, incluso después de una transferencia a otra cuenta:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Consultas y eventos {#queries-and-events}

Usa [`FindNfts`](/es/reference/queries.md#assets-nfts-and-rwas) para enumerar los NFT, [`FindNftById`](/es/reference/queries.md#assets-nfts-and-rwas) para leer uno y [`FindNftsByAccountId`](/es/reference/queries.md#assets-nfts-and-rwas) para enumerar los NFT que son propiedad de una cuenta.

El registro, la eliminación, la transferencia y las actualizaciones de metadatos de un NFT emiten eventos de datos de NFT. Usa el filtro de eventos de datos `Nft` cuando te suscribas a cambios del libro mayor o crees disparadores que reaccionen a eventos del ciclo de vida de un NFT.

## Permisos {#permissions}

El propietario del dominio controla los NFT que contiene. El propietario de un NFT puede transferirlo, pero no puede cambiar su contenido ni eliminarlo sin un token de permiso:

| Acción | Quién puede realizarla de forma predeterminada | Token para otra cuenta |
| --- | --- | --- |
| Registrar un NFT | Propietario del dominio | `CanRegisterNft` |
| Dar de baja un NFT | Propietario del dominio | `CanUnregisterNft` |
| Transferir un NFT | Propietario del NFT o del dominio | `CanTransferNft` |
| Cambiar el contenido de un NFT | Propietario del dominio | `CanModifyNftMetadata` |

El [ejecutor](/es/blockchain/permissions.md#runtime-validators) de la red aplica estas reglas, así que una red puede personalizar la autorización si actualiza su ejecutor. Consulta [Tokens de permiso](/es/reference/permissions.md) para ver la lista de tokens predeterminados.

## Vender NFT {#selling-nfts}

Una transferencia simple no cobra un pago. El modelo de datos también tiene una venta a precio fijo: el vendedor ofrece un NFT a un precio, y un comprador lo paga y lo recibe en un solo paso. El ejecutor predeterminado rechaza estas instrucciones. Consulta [Ofertas de NFT](/es/blockchain/financial-instruments.md#nft-offers).

## Cuándo elegir NFT {#choosing-nfts}

Usa un NFT para registros en los que importen la unicidad y la propiedad:

- certificados, insignias, licencias y atestaciones
- registros de pertenencia o de acceso
- registros de aplicación vinculados a una identidad o pertenecientes a una cuenta
- referencias a archivos multimedia, documentos o manifiestos fuera de la cadena

Usa un activo numérico para saldos fungibles, y simples [metadatos](/es/blockchain/metadata.md) cuando los datos sean solo un atributo compacto de un objeto existente del libro mayor.

Consulta también:

- [Activos](/es/blockchain/assets.md)
- [Metadatos](/es/blockchain/metadata.md)
- [Instrucciones](/es/blockchain/instructions.md)
- [Consultas](/es/blockchain/queries.md)
