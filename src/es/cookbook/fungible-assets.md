---
translation_locale: es
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Activos fungibles {#fungible-assets}

## Resultado {#outcome}

Crea tu propio token. Examina definiciones de activo reales de Taira y después registra, acuña, transfiere y quema un activo en una red local generada, y comprueba los saldos. La receta usa ID de definición de activo canónicos en Base58 sin prefijo, alias cualificados por dominio, ID de cuenta I105 sin dominio y pago explícito de comisiones.

## Requisitos previos {#prerequisites}

- `curl`, `jq`, Node.js 24 y los binarios actuales `iroha`, `kagami` y `musubi`.
- Acceso de solo lectura a Taira.
- Para el recorrido de escritura, una red local generada según [Iniciar Iroha](/es/get-started/launch-iroha.md), con `./localnet/client.toml` y Torii en `http://127.0.0.1:8080`.

## Pasos {#steps}

### 1. Examinar las definiciones de Taira sin un firmante {#_1-inspect-taira-definitions-without-a-signer}

Las definiciones de activos llevan un ID opaco en Base58, un nombre para mostrar, la política de emisión de activos, una escala numérica, un alias opcional, propietario, un dominio o espacio de datos propietario opcional, la política de saldo y la cantidad total. El saldo concreto también incluye la cuenta del titular y un alcance opcional del espacio de datos.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

Ejecuta la versión de JavaScript con `node taira-assets.mjs`. Los ID de activo públicos son valores Base58 sin más; un valor legible como `cookbook_credit#docs.universal` es un alias que se resuelve en uno de esos ID.

### 2. Preparar la autoridad local y el destino {#_2-prepare-the-local-authority-and-destination}

Cada definición de activo pertenece a un dominio que es propiedad de su creador. Adquiere un dominio para la cuenta del cliente local:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Deriva el ID de cuenta del cliente a partir de su clave pública y después crea una segunda cuenta que recibe el activo. No se muestra ninguna clave privada.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Si ya ejecutaste otra receta en esta red, omite los comandos `musubi`, `kagami` y `account register`, y define solo las variables.

### 3. Registrar una definición numérica {#_3-register-a-numeric-definition}

Un alias como `cookbook_credit#docs.universal` permite usar un nombre legible en lugar del ID en Base58. El propietario de un dominio puede concederse a sí mismo el permiso para gestionar los alias de activos de ese dominio:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

La CLI solo acepta `payload` como [JSON canónico](/es/blockchain/metadata.md#json-input-for-the-cli), sin espacios.

Registra la definición. La escala `2` permite dos dígitos decimales; si omites `--mint-once`, se mantiene la política predeterminada `Infinitely`.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

El ID es un ejemplo para una red privada. Una definición en Taira necesita su propio ID y un dominio que tu cuenta tenga arrendado allí. En Rust, `AssetDefinitionId::derive_from_components(domain, name)` deriva un ID válido de tu dominio y del nombre del activo.

### 4. Acuñar, transferir y quemar {#_4-mint-transfer-and-burn}

Todos los comandos de escritura seleccionan de forma explícita a la autoridad como pagadora de la comisión. La CLI cotiza la transacción exacta antes de firmar y espera de forma predeterminada.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Después de la quema, el saldo de origen debe ser `64.50`, el saldo de destino `25.50` y la cantidad total `90.00`.

::: warning Límite de permisos

En Taira, use `--fee-payer authority` para cada escritura; el CLI cotiza la tarifa exacta, en el activo de tarifa de Taira, antes de firmar. El registro requiere ser propietario del `--domain` de la definición, y un alias también necesita `CanManageAssetDefinitionAlias`. La emisión requiere ser propietario de la definición o tener `CanMintAssetWithDefinition` o `CanMintAssetToAccount`; la transferencia y la quema requieren autoridad sobre el saldo de origen. Una cuenta financiada por el servicio de financiación de testnet no es automáticamente un emisor.

:::

## Verificar {#verify}

Lee ambos saldos concretos y después la definición. Estas consultas del estado posterior son el criterio de éxito; un recibo de envío por sí solo no lo es. El último comando enumera todos los titulares:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Las aserciones de la aplicación deberían comparar los valores numéricos como decimales de coma fija, no como valores binarios de coma flotante, y verificar tanto el ID de la definición como la cuenta.

## Solución de problemas {#troubleshooting}

- Un ID que contiene `#` es un alias o un literal de saldo concreto, no un ID canónico de definición de activo. Usa el valor Base58 sin añadidos con `--definition`, o pasa un alias vinculado con `--definition-alias`.
- Los errores de `Scale` significan que una cantidad tiene más decimales de los que permite la definición.
- Un rechazo por `Mintability` significa que la política `Once`, `Not` o `Limited(n)` ha agotado o no permite la acuñación. No reescribas el historial; usa la política que devuelve la consulta de la definición.
- De forma predeterminada, una transferencia a un ID de cuenta que no está registrado crea la cuenta. Una red puede desactivar este comportamiento, por lo que el paso 2 registra primero el destino.
- `Can't register asset definition` significa que el firmante no es propietario del dominio de `--domain`. Un error sobre `CanManageAssetDefinitionAlias` significa que falta la concesión del permiso de alias.
- El rechazo por comisión se produce antes de que se ejecute la instrucción. Selecciona el pagador y comprueba su saldo de XOR.
- Si la definición local fija ya existe por una ejecución anterior, inicia una red local generada nueva o continúa con su estado actual. Nunca sustituyas el ID Base58 por una cadena aleatoria con formato incorrecto.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Pruebas de integración del ciclo de vida de los activos en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Ejemplos de construcción de activos en Rust en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Activos](/es/blockchain/assets.md)
- [Instrucciones](/es/blockchain/instructions.md)
- [Tokens de permiso](/es/reference/permissions.md)
- [JavaScript y TypeScript](/es/guide/tutorials/javascript.md)
