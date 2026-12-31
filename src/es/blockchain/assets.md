---
translation_locale: es
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Activos {#assets}

Un activo de Iroha es un saldo numérico que pertenece a una cuenta. Cada saldo concreto apunta a una `AssetDefinition`, y la definición describe cómo se puede nombrar, acuñar, mostrar y dividir ese activo.

## Definición de activo {#asset-definition}

Una `AssetDefinition` contiene:

- `id`: la dirección canónica de la definición de activo
- `name`: un nombre legible para mostrar
- `description`: descripción legible opcional
- `alias`: alias opcional con la forma `<name>#<domain>.<dataspace>` o `<name>#<dataspace>`
- `spec`: precisión numérica y restricciones de los saldos
- `mintable`: la política de acuñación
- `logo`: URI de `SoraFS` opcional
- `metadata`: metadatos arbitrarios de clave y valor
- `balance_scope_policy`: si los saldos son globales o restringidos al espacio de datos
- `owning_domain`: el dominio al que pertenece la definición, si lo hay
- `owned_by`: la cuenta que registró la definición o es su propietaria
- `total_quantity`: cantidad total emitida
- `confidential_policy`: política para las operaciones con activos blindados

Los ID de las definiciones de activos son direcciones opacas canónicas. Cuando una definición se construye a partir de un dominio y un nombre, Iroha puede conservar esa proyección de dominio y nombre para la UX y las consultas, pero la forma de texto canónica es la dirección generada.

## Saldo de activos {#asset-balance}

Un `Asset` contiene:

- `id`: un `AssetId`, que combina la definición de activo, la cuenta titular y un ámbito de saldo opcional
- `value`: un saldo `Quantity`, que no puede ser negativo

La cuenta del titular es canónica y sin dominio. La definición del activo puede proyectarse bajo un dominio calificado por espacio de datos, por ejemplo `payments.universal`.

La cuenta que registra la definición del activo es su primera propietaria. En el bloque génesis, asigne la definición a la tesorería y el dominio a un custodio. Después del génesis, la tesorería conserva la facultad de emitir. La transferencia del dominio no otorga derechos de emisión ni mueve los saldos de los clientes.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Capacidad de acuñación {#mintability}

Las definiciones de activos admiten estos modos de acuñación:

| Modo | Significado |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Suministro elástico. El activo se puede acuñar y quemar repetidamente. |
| `Once` | Token de suministro fijo. Se puede acuñar una vez y después quemar. |
| `Not` | Token de suministro fijo que se puede quemar, pero no volver a acuñar. |
| `Limited(n)` | La política permite crear nuevas unidades del activo en un número limitado de operaciones adicionales. |

Usa `Infinitely` para activos elásticos normales y `Once` o `Limited(n)` para activos de suministro fijo o acotado. No uses `Not` como política inicial a menos que el suministro del activo ya esté establecido.

## Ámbito del saldo {#balance-scope}

`balance_scope_policy` controla cómo se agrupan los saldos:

- `Global`: un único grupo de saldo por cuenta y definición de activo
- `DataspaceRestricted`: los saldos se dividen por el contexto del espacio de datos

Los saldos restringidos a un espacio de datos son útiles cuando la misma definición de activo se utiliza en varios espacios de datos de SORA Nexus, pero los saldos deben permanecer aislados.

## Pruébalo en Taira {#try-it-on-taira}

Estas llamadas de solo lectura muestran definiciones de activos reales en la red de pruebas pública Taira:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Busca la definición actual del activo XOR para comisiones en Taira:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Busca definiciones que incluyan metadatos:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Los tres ejemplos son lecturas. Para emitir, quemar o transferir activos en Taira, utilice una cuenta con fondos obtenidos del servicio de fondos de prueba y el flujo protegido de [Desarrollar sobre SORA Nexus con Taira y Minamoto](/es/get-started/sora-nexus-dataspaces.md).

Para un ejemplo de activos de Taira que pagan comisiones, primero asigne fondos al firmante mediante el flujo preparado del servicio de fondos de prueba en [Obtener XOR de testnet en Taira](/es/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira). Después, pase `--fee-payer authority` a los comandos `ledger asset mint`, `ledger asset burn` y `ledger asset transfer`; la CLI indica la comisión exacta, expresada en el activo de comisiones de Taira, antes de firmar:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Instrucciones {#instructions}

Los activos se pueden registrar, acuñar, quemar y transferir con las instrucciones especiales de Iroha:

- [`Register` y `Unregister`](/es/blockchain/instructions.md#un-register)
- [`Mint` y `Burn`](/es/blockchain/instructions.md#mint-burn)
- [`Transfer`](/es/blockchain/instructions.md#transfer)
- [`SetKeyValue` y `RemoveKeyValue`](/es/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Estas reglas se aplican de forma predeterminada:

| Acción | Quién puede hacerlo | Tokens para otras cuentas |
| --- | --- | --- |
| Registrar una definición en un dominio | Propietario del dominio | Ninguno |
| Acuñar | Propietario de la definición | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Quemar | Titular del saldo o propietario de la definición | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Transferir un saldo | Titular del saldo | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

El propietario de la definición también puede restringir cuentas: bloquear transferencias, limitar el importe saliente durante un período o limitar un saldo. Consulta [Controles de transferencia de activos](/es/blockchain/financial-instruments.md#asset-transfer-controls).

Consulta también:

- [Guía de la CLI](/es/get-started/operate-iroha-via-cli.md)
- [Tutorial de Rust](/es/guide/tutorials/rust.md)
- [Tutorial de Python](/es/guide/tutorials/python.md)
- [Tutorial de JavaScript/TypeScript](/es/guide/tutorials/javascript.md)
- [Modelo de datos](/es/blockchain/data-model.md)
- [NFT](/es/blockchain/nfts.md)
- [Depósito en garantía nativo de activos](/es/blockchain/escrow.md)
- [Instrumentos financieros](/es/blockchain/financial-instruments.md)
