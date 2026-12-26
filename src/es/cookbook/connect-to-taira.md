---
translation_locale: es
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Conectarse a Taira {#connect-to-taira}

## Resultado {#outcome}

Confirma que puedes acceder a Taira, deriva el ID de cuenta I105 canónico de una configuración local del cliente, añade fondos al firmante con XOR de la red de pruebas y envía una transacción de prueba con la comisión cotizada. Esta receta nunca envía una escritura a Minamoto.

## Requisitos previos {#prerequisites}

- `curl`, `jq`, Python 3.11 o posterior, y los binarios `iroha` y `kagami` de [Instalar Iroha 3](/es/get-started/install-iroha.md).
- Un `taira.client.toml` creado con la cadena, el ID de red, el endpoint y el perfil de cuenta de Taira, y una clave dedicada para la red de pruebas. Sigue [Crear una configuración de cliente para Taira](/es/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) y mantén el archivo y su clave fuera del control de código fuente.

## Pasos {#steps}

### 1. Distinguir entre proceso activo y nodo listo {#_1-separate-liveness-from-readiness}

`/livez` y `/readyz` son sondeos de texto sin formato, y `/status` devuelve JSON. Un nodo en ejecución puede devolver legítimamente `503` desde `/readyz` cuando aún no puede participar en el consenso.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

Usa `/livez` solo para decidir si el proceso responde. Usa `/readyz` para la admisión de tráfico. Responde `Ready`, o `503` con una frase que indica el motivo.

### 2. Ejecutar el diagnóstico público {#_2-run-the-public-diagnostics}

Esta comprobación es de solo lectura y no carga la configuración del firmante:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

No continúes con una escritura cuando el diagnóstico informe de un fallo grave de DNS, TLS, cadena o endpoint. La saturación de una cola pública es transitoria; espera y reintenta con una política acotada.

### 3. Derivar el ID de cuenta de Taira sin mostrar ningún secreto {#_3-derive-the-taira-account-id-without-printing-a-secret}

Lee solo la clave pública de la configuración y después codifícala con el perfil I105 de Taira. Un ID de cuenta no contiene un dominio.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

La salida es una dirección I105 canónica sin dominio. Los nombres como `wallet@payments.universal` son alias y deben resolverse antes de usarlos en campos de cuenta estrictos.

### 4. Reclamar XOR de la red de pruebas {#_4-claim-testnet-xor}

Taira cobra las comisiones en XOR (`xor#universal`). Lee la política del faucet, prepara una reclamación firmada y envíala. El faucet crea tu cuenta si no existe y paga las comisiones de la reclamación.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` resuelve el problema de prueba de trabajo del faucet y guarda la reclamación firmada en un directorio nuevo. `submit` la envía y espera el resultado. Después, lee el saldo:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` seguido de `musubi wallet fund` hace el mismo trabajo en dos comandos, con una clave que gestiona Musubi.

## Verificar {#verify}

Envía una instrucción de registro de mensajes, conserva el recibo JSON y espera la finalidad Applied. La elección explícita de `--fee-payer authority` forma parte de lo que firmas, y la CLI obtiene una cotización exacta de la comisión antes de firmar. Si omites `--no-wait`, el envío espera la confirmación; la lectura explícita del estado demuestra el estado final del procesamiento.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

El último comando solo se completa correctamente después de que la transacción alcance el estado terminal `Applied`. Conserva el hash como evidencia de la prueba; no guardes nunca con él la clave privada ni la configuración completa del cliente.

## Solución de problemas {#troubleshooting}

- `/readyz` puede devolver `503` mientras `/livez` y `/status` funcionan. Espera al nodo; regenerar las claves no cambiará su disponibilidad.
- Un `404` del faucet significa que el despliegue no tiene faucet. Un `502` o un tiempo de espera agotado es un fallo del servicio público; reintenta más tarde. Si `submit` se interrumpió, ejecuta `taira account faucet resume --journal ./taira-faucet-journal` antes de preparar otra reclamación.
- Un error del ID de red significa que Taira se reinició desde cero o que la configuración es para otra red. Compara `network_id` con el valor que publica el operador.
- Un error de prefijo I105 significa que la clave pública se codificó con el perfil equivocado. Vuelve a ejecutar `iroha tools address convert --profile taira`.
- Un rechazo de la cotización de la comisión suele significar que la autoridad no tiene XOR o que no se seleccionó explícitamente un pagador de la comisión.
- El registro, la acuñación o la gestión de espacios de nombres pueden rechazarse aunque esta prueba se complete correctamente. Esas operaciones requieren permisos aparte del entorno de ejecución; ensáyalas en la red local generada cuando no se te haya concedido acceso en Taira.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Código fuente de los diagnósticos y del faucet de la CLI de Taira en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [Código fuente de la selección explícita de comisiones y del envío de la CLI en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Guía de cuentas y del faucet de Taira](/es/get-started/sora-nexus-dataspaces.md)
- [Configuración del cliente](/es/guide/configure/client-configuration.md)
- [Transacciones](/es/blockchain/transactions.md)
