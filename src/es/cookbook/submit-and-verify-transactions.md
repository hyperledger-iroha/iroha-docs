---
translation_locale: es
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Enviar y verificar transacciones {#submit-and-verify-transactions}

## Resultado {#outcome}

Comprueba previamente una transacción de Taira, acepta una cotización exacta de la comisión, fírmala y envíala, espera la finalidad Applied y verifica la transacción confirmada por su hash.

<FlowScene name="feeQuote">

1. El cliente envía la transacción sin firmar a Torii y pide una cotización de la comisión.
2. Torii devuelve la comisión exacta.
3. El cliente añade la cotización a la transacción y la firma.
4. El cliente envía la transacción firmada una sola vez.
5. Los validadores la confirman en un bloque.
6. El cliente consulta el estado hasta que lee `Applied`.

</FlowScene>

## Requisitos previos {#prerequisites}

- Un `taira.client.toml` con fondos y el `TAIRA_ACCOUNT_ID` obtenido en [Conectarse a Taira](./connect-to-taira.md).
- La CLI `iroha` actual y `jq`.
- Un firmante desechable de Taira. No reutilices su clave ni estos comandos de escritura en Minamoto.

## Pasos {#steps}

### 1. Comprobar previamente el endpoint, la autoridad y el saldo para comisiones {#_1-preflight-the-endpoint-authority-and-fee-balance}

Lee primero la instantánea de la cola y después demuestra que el saldo para comisiones de la autoridad es visible.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Detente si falta la cuenta o el saldo para comisiones. Una instrucción válida no puede superar la admisión de la comisión cuando su autoridad no puede pagar.

### 2. Cotizar, firmar y enviar una vez {#_2-quote-sign-and-submit-once}

La CLI envía la carga útil exacta sin firmar para obtener una cotización de la comisión, vincula a la transacción la intención de pago aceptada, firma y envía. El modo JSON devuelve juntos el hash de la transacción, la transacción firmada y la cotización aceptada.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

No uses `--no-wait` en esta receta. El comando espera la confirmación antes de escribir un recibo correcto.

### 3. Esperar el estado final del procesamiento {#_3-wait-for-terminal-pipeline-state}

Usa la función auxiliar de estado tipada en lugar de deducir el éxito de la aceptación HTTP o de la admisión en la cola. Con `--wait`, el comando consulta a toda la red y solo se completa correctamente cuando la transacción está en Applied.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` y `Expired` son fallos terminales, no estados de éxito que se puedan reintentar. Registra su motivo antes de cambiar o volver a construir la transacción.

### 4. Leer la transacción almacenada {#_4-read-the-stored-transaction}

El estado de procesamiento responde a si ha terminado el procesamiento. Una consulta de la transacción verifica que la transacción admitida está almacenada con el mismo hash.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

El explorador es una segunda vista, de solo lectura, de la misma transacción. Escribe el hash en mayúsculas con una suma de comprobación, como `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Para enviar tus propias instrucciones, pasa un array JSON de ellas a `tx stdin` por la entrada estándar. Cualquier comando de escritura de la CLI muestra sus instrucciones en lugar de enviarlas cuando añades `--emit-instructions`, y `--stdin-instructions` antepone las instrucciones recibidas por la entrada estándar a las propias del comando. Este ejemplo envía dos instrucciones en una transacción atómica:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

En una instrucción que cambia el estado, termina con una consulta del objeto modificado. Las recetas [Metadatos](./metadata.md), [Activos fungibles](./fungible-assets.md) y [NFT](./nfts.md) incluyen esas lecturas del estado posterior.

## Verificar {#verify}

Verifique que los tres registros coincidan en el mismo hash criptográfico y que el explorador informe `Committed` en lugar de `Rejected`:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Conserva el recibo de envío y el estado definitivo como evidencia de la prueba. Contienen material público de la transacción, no la clave de firma.

## Solución de problemas {#troubleshooting}

- HTTP `202` o un estado en cola solo demuestra la admisión. Sigue consultando periódicamente el estado tipado hasta Applied, Rejected, Expired o el tiempo de espera límite.
- Si se agota el tiempo de espera del envío después de devolver un hash, consulta ese hash antes de construir otra transacción. Reenviar a ciegas crea una nueva carga útil cotizada y firmada.
- Para un pago que no debe enviarse dos veces, fírmalo con `tx prepare --journal <DIR> < instructions.json` y después envíalo con `tx submit --journal <DIR>`. Tras una interrupción, `tx resume` sigue la misma transacción firmada y nunca envía una nueva.
- Una cotización de la comisión puede rechazarse antes de firmar. Comprueba `--fee-payer authority`, el saldo de XOR de la autoridad y el ID de red.
- `Rejected` suele indicar un problema de validación de la instrucción, permisos, comisiones o estado obsoleto. Es evidencia confirmada de una ejecución fallida y no debe reclasificarse como un reintento de transporte.
- Un `404` del explorador inmediatamente después de Applied puede significar que el nodo al que accediste tiene un bloque de retraso. Reintenta la lectura; no vuelvas a enviar la transacción.
- Si una instrucción privilegiada funciona en una red local generada pero Taira la rechaza, obtén el permiso exacto de Taira o la asignación del espacio de nombres aprobada por la gobernanza. El resultado local no concede autoridad en la red pública.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Implementación del envío de transacciones y de la cotización de comisiones en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Implementación y pruebas de la confirmación de transacciones en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Transacciones](/es/blockchain/transactions.md)
- [Guía de la CLI](/es/get-started/operate-iroha-via-cli.md)
- [Endpoints de Torii](/es/reference/torii-endpoints.md)
