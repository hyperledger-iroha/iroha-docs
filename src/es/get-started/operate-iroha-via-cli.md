---
translation_locale: es
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Operar Iroha 3 con la CLI {#operate-iroha-3-via-cli}

El binario `iroha` es el cliente de línea de comandos de Iroha 3. Úsalo para consultar el estado del libro mayor, enviar transacciones e inspeccionar endpoints de operador.

## 1. Requisitos previos {#_1-prerequisites}

Inicia primero una red local:

- [Iniciar Iroha 3](./launch-iroha.md)

Los ejemplos siguientes suponen que `iroha` está en tu `PATH` y usan la configuración de cliente generada con la red local que se creó en [Iniciar Iroha 3](./launch-iroha.md):

```bash
./localnet/client.toml
```

## 2. Configuración básica de la CLI {#_2-basic-cli-setup}

Muestra la ayuda de nivel superior:

```bash
iroha --help
```

Cada grupo y cada comando tienen su propia ayuda, por ejemplo `iroha ledger asset --help`. La CLI se organiza en estos grupos de comandos de nivel superior:

| Grupo | Úsalo para |
| --- | --- |
| `account` | cuentas, sus metadatos, roles, permisos e historial |
| `ledger` | dominios, activos, NFT, roles, parámetros, cuentas multifirma, bloques y eventos |
| `tx` | estado de las transacciones, lotes y utilidades para transacciones |
| `explorer` | listados del explorador con filtros y paginación |
| `trigger` | registrar, inspeccionar y ejecutar disparadores |
| `contract` | código, alias, llamadas, vistas y depuración local de contratos |
| `app` | utilidades de la API de aplicaciones, como la configuración de alias y la gobernanza |
| `dataspace` | planificar, aplicar y comprobar la definición de un espacio de datos |
| `ops` | diagnósticos de operador |
| `taira` | la red de pruebas Taira: diagnósticos, faucet e incorporación |
| `tools` | conversión de direcciones, utilidades de claves y otras herramientas para desarrolladores |
| `offline`, `soracloud`, `sccp` | codificadores e informes sin conexión, servicios de aplicaciones de SoraCloud, y transferencias y pruebas entre cadenas de SORA |

Las opciones globales van antes del nombre del grupo:

| Opción | Efecto |
| --- | --- |
| `--config <PATH>` | selecciona la configuración del cliente |
| `--fee-payer authority` | la cuenta firmante paga la comisión de la transacción; cada transacción enviada necesita un pagador de comisión explícito |
| `--output-format text` o `json` | elige el formato de salida; el valor predeterminado es texto en una terminal y JSON en una canalización (pipe) |
| `--machine` | modo estricto de automatización: salida JSON y sin configuración alternativa |

Para que pague un patrocinador, usa `--fee-payer sponsor` con los valores `--fee-program` y `--fee-program-revision` del patrocinador.

## 3. Probar la red de pruebas pública Taira {#_3-try-the-public-taira-testnet}

Puedes probar comprobaciones de solo lectura en Taira antes de ejecutar un nodo local o crear un firmante. Estos comandos usan rutas JSON públicas de Torii y no gastan XOR de la red de pruebas.

Comprueba el estado de Taira:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Enumere los dominios visibles para un lector no autenticado:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Muestra algunas definiciones de activos y su suministro actual:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Si tienes el binario `iroha` actual, ejecuta la utilidad de diagnóstico de Taira:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Crea `taira.client.toml` solo cuando vayas a probar comandos firmados. Consulta [Conectarse a los espacios de datos de SORA Nexus](/es/get-started/sora-nexus-dataspaces.md) para la configuración y [Obtener XOR de la red de pruebas en Taira](/es/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) para el faucet. No ejecutes comandos de escritura en Taira hasta que el faucet haya enviado fondos a la cuenta.

Cuando el saldo sea visible, envía una transacción pequeña:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Comandos básicos del libro mayor {#_4-basic-ledger-commands}

Muestra todos los dominios:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Los comandos de listado comparten las mismas opciones: `--filter`, `--sort`, `--select`, `--limit` y `--cursor`. Por ejemplo, muestra las definiciones de activos con solo dos campos:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Lee el saldo de XOR de la cuenta de cliente:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Envía una transacción ping sencilla:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Un comando que envía una transacción cotiza la comisión, firma, envía y espera hasta que la transacción se aplica. El recibo contiene su `hash`. Úsalo para volver a buscar la transacción:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Lee un bloque reciente o suscríbete a los eventos de bloque:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` muestra cada evento como Norito codificado en Base64. Para leer los eventos como JSON, usa la [ruta del flujo de eventos](/es/cookbook/stream-events.md).

### Crear un dominio {#create-a-domain}

Un dominio es un nombre arrendado, por lo que `ledger domain` no tiene un comando `register`. La billetera de Musubi cotiza el alquiler de un año, lo paga y registra el dominio a nombre de tu cuenta:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` copia el firmante en el almacén privado de billeteras de Musubi con el nombre `local`. Sin `--wallet`, ambos comandos usan la billetera llamada `default`.

El cliente `iroha` puede hacer lo mismo a partir de una intención en JSON que revisas primero. La [API del registrador de SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) describe la intención. Aplica el plan antes de que pase un minuto o vuelve a crearlo:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

La intención fija el ID del espacio de datos, la cuenta propietaria canónica, el plazo del arrendamiento y la protección de la cotización actual. No copies a mano valores de protección de otra red.

## 5. Comandos de operador {#_5-operator-commands}

Los comandos de operador del consenso requieren una clave que los validadores acepten. No la guardes en `client.toml` y pasa explícitamente el archivo de acceso exclusivo del propietario. La ruta debe ser absoluta. La red local generada incluye una clave de este tipo:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Diagnósticos no autoritativos de la cola, el flujo de procesamiento, la elección y los carriles:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Carriles de consenso y estado de este nodo en cada uno:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Evidencia registrada de mala conducta de los validadores:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

Algunos comandos de operador, como `ops sumeragi params`, también necesitan un nodo con el [perfil de telemetría](/es/reference/torii-endpoints.md#telemetry-profiles) `developer` o `full`. La red local generada usa `extended`. Para leer los parámetros de la cadena sin una clave de operador, usa:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Próximos pasos {#_6-where-to-go-next}

- [Recetas](/es/cookbook/)
- [Tutoriales de los SDK](/es/guide/tutorials/)
- [Endpoints de Torii](/es/reference/torii-endpoints.md)
- [Trabajar con los binarios de Iroha](/es/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Para escribir la referencia completa de comandos en un archivo Markdown, ejecuta:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
