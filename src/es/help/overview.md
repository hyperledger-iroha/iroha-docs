---
translation_locale: es
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Solución de problemas {#troubleshooting}

Usa la URL y la configuración de cliente de la misma red. Sustituye los valores entre `<…>`.

[¿Llegó mi pago?](/es/get-started/using-iroha.md#did-my-payment-arrive) · [Iniciar Iroha 3](/es/get-started/launch-iroha.md) · [Manuales de operación](/es/guide/best-practices/operations.md#runbooks) · [Obtener ayuda](./index.md#community)

<DiagnosticGuide />

## Mi transacción está atascada {#transaction-stuck}

Si se agota el tiempo de espera del envío después de devolver un hash, consulta ese hash antes de construir otra transacción. Reenviar a ciegas crea una nueva carga útil cotizada y firmada.

::: details Comprobaciones rápidas · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

El último comando solo se completa correctamente después de que la transacción alcance el estado terminal `Applied`. Conserva el hash como evidencia de la prueba; no guardes nunca con él la clave privada ni la configuración completa del cliente.

:::

HTTP `202` o un estado en cola solo demuestra la admisión. Sigue consultando periódicamente el estado tipado hasta Applied, Rejected, Expired o el tiempo de espera límite.

[Enviar y verificar transacciones](/es/cookbook/submit-and-verify-transactions.md#verify)

## Se rechazan las transacciones {#transaction-rejected}

`Rejected` significa que la ejecución falló. Lee el motivo antes de cambiar la instrucción, los permisos, el pago de las comisiones o el estado del que depende la instrucción.

::: details Comprobaciones rápidas · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Una cotización de la comisión puede rechazarse antes de firmar. Comprueba `--fee-payer authority`, el saldo de XOR de la autoridad y el ID de red.

:::

**Verificar**

Corrige la causa indicada. Si se autoriza otro intento, comprueba que el nuevo hash llegue a `Applied`.

[Se rechazan las transacciones](./integration-issues.md#transactions-are-rejected)

## Mi saldo no ha cambiado {#balance-unchanged}

Comprueba la red, el destinatario y el activo. Tras `Applied`, compara el saldo con el importe esperado. Este ejemplo consulta XOR.

::: details Comprobaciones rápidas · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Un `404` del explorador inmediatamente después de Applied puede significar que el nodo al que accediste tiene un bloque de retraso. Reintenta la lectura; no vuelvas a enviar la transacción.

[Las consultas devuelven resultados vacíos](./integration-issues.md#queries-return-empty-results)

## El SDK no se conecta {#sdk-connection}

Ejecuta las comprobaciones desde el equipo de la aplicación. Corrige la URL, espera a que aparezca `Ready` y repite la lectura con el SDK.

::: details Comprobaciones rápidas · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Usa `/livez` solo para decidir si el proceso responde. Usa `/readyz` para la admisión de tráfico. Responde `Ready`, o `503` con un error `service_unavailable` que no indica el motivo. Si recibes `503`, lee `/status` y el registro del nodo.

:::

Si el nodo se ejecuta en Docker o Kubernetes, usa la dirección del host o del servicio a la que pueda llegar el proceso cliente. `127.0.0.1` dentro de un contenedor no es la máquina host.

[El cliente no puede conectarse](./integration-issues.md#client-cannot-connect)

## Falló el grifo de Taira {#faucet-failed}

Un `503` del faucet con el código `account_faucet_disabled` significa que este despliegue no tiene faucet. Si recibes un `502` o se agota el tiempo de espera, espera a que el servicio se recupere. Si `submit` se interrumpió, continúa la reclamación existente con `taira account faucet resume --journal ./taira-faucet-journal` antes de preparar otra.

::: details Comprobaciones rápidas · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

La política indica el emisor, el activo y la cantidad. Tras ejecutar `prepare` y `submit`, comprueba que el saldo refleje la cantidad solicitada.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Reclamar XOR de la red de pruebas](/es/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Los flujos de eventos o bloques se interrumpen antes de tiempo {#event-stream}

Un evento `stream_error` indica que el servidor detectó un retraso u otra condición terminal del flujo. Torii envía ese evento una vez y cierra el flujo.

::: details Comprobaciones rápidas · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Pide un flujo de eventos, con JSON como alternativa para las respuestas de error. Desactiva el almacenamiento en búfer de curl. El comando termina a los 15 segundos; es válido recibir solo comentarios de latido durante un período sin actividad.

:::

No envíes `Last-Event-ID`. El endpoint SSE de Torii es un flujo de difusión en vivo, no un registro de reproducción, y rechaza las solicitudes de reproducción.

Abre un nuevo flujo y consulta el estado actual del libro mayor para cubrir el intervalo. Compara el siguiente evento con una lectura directa del mismo objeto.

[Recibir eventos en tiempo real](/es/cookbook/stream-events.md#verify)

## Mi nodo no produce bloques {#no-blocks}

`blocks` es la altura del libro mayor, `peers` cuenta los nodos conectados y `queue_size` cuenta las transacciones en espera. Los validadores no crean bloques vacíos, así que es normal que la altura no cambie en una red inactiva.

::: details Comprobaciones rápidas · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Si hay trabajo en cola y la altura se estanca en todos los nodos, comprueba el cuórum y restablece la conectividad. Avisa al equipo de guardia si no se reanudan las confirmaciones.

[Consenso detenido](/es/guide/best-practices/operations.md#stalled-consensus) · [Saturación de la cola](/es/guide/best-practices/operations.md#queue-saturation) · [Una red nueva no crea bloques](./deployment-issues.md#new-network-creates-no-blocks)

## Comprobar las claves {#check-the-keys}

`iroha3d --config <file> --check-config` informa de una clave privada que no corresponde a `public_key`.

::: details Comprobaciones rápidas · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Valida la configuración resuelta y el material del génesis disponible, y termina sin abrir sockets de red. El daemon imprime `Ready` cuando la configuración y el génesis son válidos, o `Pending` cuando la configuración es válida pero el bloque génesis no está disponible localmente. Como en un inicio real, si falta una identidad de transporte de SoraNet o de streaming, se crea primero.

:::

- [`public_key`](/es/reference/peer-config/params.md#param-public-key) y la clave de `secrets/validator.key` del nodo
- [`trusted_peers`](/es/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/es/reference/peer-config/params.md#param-trusted-peers-pop), que debe contener una prueba de posesión para cada validador

[Solución de problemas de configuración](./configuration-issues.md)
