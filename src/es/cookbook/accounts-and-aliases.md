---
translation_locale: es
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Cuentas y alias {#accounts-and-aliases}

## Resultado {#outcome}

Trabaja de forma segura con ID de cuenta I105 canónicos sin dominio y con alias legibles vinculados por separado, como `treasury@payments.universal`. Examinarás cuentas de Taira, derivarás tu propio ID canónico y resolverás alias. En una red local también registrarás una segunda cuenta y asignarás un alias a la tuya.

## Requisitos previos {#prerequisites}

- `curl`, `jq`, Python 3.11 o posterior y la CLI `iroha` actual.
- Un `taira.client.toml` de [Conectarse a Taira](./connect-to-taira.md) para examinar tu propia cuenta.
- Una cuenta creada mediante el faucet de Taira o la vía de incorporación aprobada por la gobernanza de la red, antes de esperar que funcione una lectura específica de la cuenta.
- Para los pasos de escritura, la red local de [Iniciar Iroha](/es/get-started/launch-iroha.md) y los binarios `kagami` y `musubi`.

## Pasos {#steps}

### 1. Examinar las cuentas canónicas en Taira {#_1-inspect-canonical-accounts-on-taira}

La lista pública de cuentas siempre devuelve ID I105 canónicos. Los alias son opcionales. Pídelos con `select`:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

Un ID de `.id` es válido para los campos de cuenta estrictos. No le añadas un dominio. Un alias es una clave de búsqueda para los usuarios, no otra identidad canónica.

### 2. Derivar y normalizar tu ID I105 de Taira {#_2-derive-and-normalize-your-taira-i105-id}

Lee solo la clave pública de la configuración local. La misma clave pública se codifica de forma distinta en cada perfil de red pública, así que selecciona `taira` de forma explícita.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

El valor normalizado debería ser idéntico a `TAIRA_ACCOUNT_ID`. El ID es un compromiso criptográfico con la clave pública: identifica la cuenta, pero no revela la clave.

### 3. Leer la cuenta y sus activos {#_3-read-the-account-and-its-assets}

Cuando la cuenta esté creada, consúltala directamente y obtén una página limitada de activos. Codifica el valor I105 para URL antes de usarlo en una ruta.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

`next_cursor` es `null` en la última página. En los demás casos, vuelve a pasarlo como `cursor`.

### 4. Buscar los alias vinculados a la cuenta {#_4-look-up-aliases-bound-to-the-account}

El resolvedor inverso acepta un ID de cuenta canónica exacto. Las filas del espacio de datos público se pueden leer sin encabezados de firma de solicitud; los espacios de datos restringidos requieren una solicitud firmada autorizada.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` es válido: una cuenta no necesita un alias. Cuando exista una vinculación, resuelve su alias exacto completamente cualificado y compara el ID de cuenta devuelto:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. Registrar una cuenta en una red local {#_5-register-an-account-on-a-local-network}

Kagami puede crear configuraciones del cliente con claves nuevas. Este comando crea una para `alice` en `./localnet/clients/alice.toml`. El directorio de salida debe ser nuevo o estar vacío, así que usa otro `--out-dir` cuando crees más configuraciones después:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` es el prefijo de dirección de una red local generada. Si registras un ID cuya clave privada se descartó, creas una cuenta inutilizable, así que guarda `alice.toml` con tus demás claves locales.

### 6. Vincular un alias en una red local {#_6-bind-an-alias-on-a-local-network}

Un alias es un nombre arrendado, como un dominio. Primero adquiere un dominio que lo contenga:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Después, describe el alias `treasury@docs.universal` para la cuenta del cliente. La protección de la cotización limita el alquiler e indica la política de precios que aceptas:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` es el ID de la política de precios de los alias de cuenta. Planifica el cambio, revisa el alquiler cotizado y aplica el plan en menos de un minuto:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

El `account_id` resuelto es el valor de `OWNER`.

::: warning Límite de permisos

El faucet de Taira puede aprovisionar la cuenta de quien hace la reclamación, pero eso no concede autoridad general para registrar cuentas ni gestionar alias. Registrar otra cuenta puede requerir `CanRegisterAccount`. Un alias también necesita un arrendamiento activo y autoridad sobre su dominio o espacio de datos.

:::

## Verificar {#verify}

Demuestra que la clave pública de la configuración, la codificación I105 y la vinculación del alias coinciden en un mismo ID de cuenta canónico:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

Guarda los ID de cuenta canónicos. Usa los ID canónicos en firmas, permisos e instrucciones de transacción. Resuelve los alias en el límite de la aplicación. Conserva el ID de cuenta canónico que se usó en la operación.

## Solución de problemas {#troubleshooting}

- Un error de análisis o de prefijo suele significar que la dirección se codificó para otro perfil de red. Normaliza con `--profile taira` y rechaza las que no coincidan.
- Un `404` de cuenta significa que la cuenta aún no existe. Completa la reclamación del faucet antes de enviar una escritura.
- `total: 0` en la resolución inversa significa que no hay ningún alias visible vinculado; no es un fallo de la búsqueda de la cuenta.
- `401` o `403` desde una ruta alias indica un espacio de datos restringido o permisos insuficientes de resolución exacta. No use la búsqueda de prefijos amplia como recurso alternativo.
- Un valor legible `name@domain.dataspace` no se acepta en todos los lugares donde se requiere un ID I105 canónico. Resuélvelo primero.
- Si el registro de la cuenta funciona en local pero Taira lo rechaza, la diferencia está en la autorización. Obtén `CanRegisterAccount`; no cambies el ID de cuenta para eludir la validación.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Implementación de las direcciones canónicas de cuenta en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [Pruebas de humo de los endpoints de cuentas de Torii](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) y [pruebas de las rutas de alias](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) en el commit fijado
- [Cuentas](/es/blockchain/accounts.md)
- [Alias del modelo de datos](/es/blockchain/data-model.md#aliases)
- [Convenciones de nombres](/es/reference/naming.md)
- [Tokens de permiso](/es/reference/permissions.md)
