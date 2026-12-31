---
translation_locale: es
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Solución de problemas de integración {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

[Mi transacción está atascada](./overview.md#transaction-stuck) · [Mi saldo no ha cambiado](./overview.md#balance-unchanged) · [Falló el grifo de Taira](./overview.md#faucet-failed)

## El cliente no puede conectarse {#client-cannot-connect}

Comprueba que la configuración del cliente apunte a la dirección de Torii del nodo:

```toml
torii_url = "http://127.0.0.1:8080/"
```

Para las comprobaciones con la CLI, pasa explícitamente el mismo archivo:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Si el nodo se ejecuta en Docker o Kubernetes, usa la dirección del host o del servicio a la que pueda llegar el proceso cliente. `127.0.0.1` dentro de un contenedor no es la máquina host.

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

Para las pruebas públicas en Taira, empieza con un sondeo sin firma del endpoint:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Si estos comandos fallan con errores `502`, de TLS, de DNS o de tiempo de espera agotado, corrige la conectividad de red o espera a que el endpoint público de la red de pruebas esté disponible antes de depurar las claves de cuenta o las cargas útiles de las transacciones.

**Verificar**

Ejecuta las comprobaciones desde el equipo de la aplicación. Corrige la URL, espera a que aparezca `Ready` y repite la lectura con el SDK.

## Se rechazan las transacciones {#transactions-are-rejected}

La mayoría de los fallos de transacciones se deben a una discrepancia de identidad o de autorización:

- el cliente usa el `chain` o el `network_id` de otra red, por ejemplo después de generar una red local nueva
- la cuenta no está registrada en el génesis ni mediante una transacción anterior
- a la cuenta le falta el token de permiso o el rol que exige el ejecutor
- la cuenta no puede pagar la comisión de la transacción
- un ID de dominio carece de la calificación de su espacio de datos, como en `domain.dataspace`

[Se rechazan las transacciones](./overview.md#transaction-rejected)

## Las consultas devuelven resultados vacíos {#queries-return-empty-results}

Un resultado vacío no siempre significa que la consulta haya fallado. Comprueba que:

- se haya confirmado la transacción que debía crear el objeto
- el ID consultado de dominio, definición de activo o cuenta sea canónico
- la paginación o los filtros no excluyan la fila esperada
- el cliente esté conectado a la red prevista y no a otra red local

Para comprobar dominios, empieza por la consulta más amplia:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[Mi saldo no ha cambiado](./overview.md#balance-unchanged)

## Los flujos de eventos o bloques se interrumpen antes de tiempo {#event-or-block-streams-stop-early}

Los ejemplos de flujos de bloques y de eventos dependen de los endpoints de streaming de Torii. Verifica que el nodo sigue en ejecución y después haz una prueba con un tiempo de espera:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` termina toda la suscripción después de ese tiempo, aunque sigan llegando eventos. `ledger blocks` necesita una cuenta con el permiso `CanReadAllLedgerData`. El cliente de la red local generada lo tiene.

[Los flujos de eventos o bloques se interrumpen antes de tiempo](./overview.md#event-stream)

En las integraciones HTTP, compara las rutas de tus endpoints con la [referencia de endpoints de Torii](/es/reference/torii-endpoints.md) actual.
