---
translation_locale: es
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: cb6275659f3917d54adc7ee692dc88d2ff724650e27144765ad2ead17286737a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Desarrollar sobre SORA Nexus con Taira y Minamoto {#build-on-sora-3-taira-and-minamoto}

SORA Nexus funciona sobre Iroha 3. Desarrolle y pruebe su aplicación primero en Taira. Pase la misma configuración del cliente a Minamoto solo cuando disponga de claves independientes para la red principal, XOR real para las comisiones y autorización para operar en producción.

Esta guía explica cómo configurar un cliente de Iroha para las dos redes públicas de SORA Nexus.

- Taira red de prueba en `https://taira.sora.org`
- Minamoto red principal en `https://minamoto.sora.org`

Use Taira para pruebas de integración, canarios de escritura financiados por testnet y ensayos de despliegue. Use Minamoto solo para actividad lista para producción en mainnet. Ambas redes cobran tarifas en XOR:

- Taira utiliza la testnet XOR del servicio público de financiación de testnet.
- Minamoto utiliza XOR real. No existe un servicio de financiación de testnet Minamoto.

## Ruta del Constructor {#builder-path}

|Paso| Taira Red de prueba                                                | Minamoto Red principal |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
|Comenzar a leer el estado de la red|Consulta `/status` sin claves| Confirma primero la dirección del servicio y su certificado TLS |
|Elige un espacio de datos|Use el `universal` público a menos que su aplicación necesite su propio espacio de datos gobernado|Usa el mismo espacio de datos solo después de la aprobación de la mainnet|
|Obtener activo de tarifa|Utilice el servicio público de financiamiento de testnet Taira|Recibir XOR de una cuenta Minamoto financiada o un flujo de tesorería aprobado|
|Prueba escribe|Usa la prueba financiada por la testnet XOR|No utilice herramientas de prueba; escribe gastos reales XOR|
|Promocionar|Mantener la lógica de reintento, la monitorización y la gestión del firmante criptográfico|Usa claves, financiamiento y controles de liberación separados|

El flujo práctico es:

1. Desarrolle el cliente para Taira y utilice el espacio de datos público `universal`.
2. Agrega un firmante criptográfico y fíndalo con el servicio de financiamiento de testnet Taira.
3. Ejercita la lógica de tu aplicación contra Taira hasta que los fallos sean aburridos y observables.
4. Crea un firmante criptográfico separado Minamoto, súmele fondos con XOR reales y mueve solo las mismas operaciones comprobadas a la red principal.

## Continuar con el libro de cocina {#continue-with-the-cookbook}

Utilice esta guía para elegir una red, configurar un firmante criptográfico y financiar las tarifas. Luego continúe con la receta que coincida con el comportamiento de la aplicación que desea construir:

|Meta|Receta|
| --- | --- |
|Revisar Taira y configurar un cliente| [Conectar a Taira](/es/cookbook/connect-to-taira.md) |
|Envía una primera escritura y verifica su resultado| [Enviar y Verificar Transacciones](/es/cookbook/submit-and-verify-transactions.md) |
|Registrar, emitir y mover valor| [Activos fungibles](/es/cookbook/fungible-assets.md) |
|Leer estado de la aplicación filtrado| [Consultar el estado del libro mayor de blockchain](/es/cookbook/query-ledger-state.md) |
|Reaccionar a los cambios confirmados| [Eventos de transmisión](/es/cookbook/stream-events.md) |

El libro de cocina mantiene cada flujo de trabajo enfocado y vuelve aquí cuando necesita financiamiento Taira o contexto de red SORA Nexus.

## 1. Comprende lo que estás configurando {#_1-understand-what-you-are-setting-up}

En SORA Nexus, un espacio de datos es el entorno para el estado, la autoridad, la gobernanza, la política de privacidad y acceso y las aplicaciones de una institución o de una aplicación. Un carril enruta, difunde y certifica lotes de transacciones para un espacio de datos. El catálogo de espacios de datos define los espacios de datos. El catálogo de carriles define los carriles por separado: cada carril pertenece a un espacio de datos (su `LaneConfig.dataspace_id`), y un espacio de datos puede tener varios carriles. `LaneId` y `DataSpaceId` son identificadores distintos. La cadena global secuencia directamente el carril `0`; los demás carriles públicos activos certifican lotes ordenados que la cadena global fusiona y ejecuta sobre el estado compartido. Una raíz de espacio de datos firmada de forma independiente, con su propio génesis firmado, su propio State, su instancia de consenso y su finalidad local, es un límite de ejecución separado; una entrada de catálogo o un carril por sí solos no crean una. Consulte el [glosario](/es/reference/glossary.md#data-space).

Un cliente no crea un nuevo espacio de datos público simplemente cambiando `client.toml`. La configuración del cliente hace dos cosas:

1. dirige el cliente al punto de acceso correcto de Torii
2. selecciona el contexto de red y la clave de firma de su cuenta canónica

`AccountId` siempre es canónico y carece de dominio, y `client.toml` no tiene un ajuste de dominio: `[account].profile` solo selecciona el prefijo I105 de la red. El contexto de dominio pertenece a los alias y a los objetos que son propiedad del dominio. Para la mayoría de las aplicaciones, comience con el espacio de datos público `universal`. El contexto de dominio utiliza la forma `domain.dataspace`, por ejemplo:

```text
wonderland.universal
```

Si necesita un nuevo espacio de datos para una aplicación privada, regístrelo con una definición de espacio de datos en lugar de cambiar la configuración del cliente. Consulte [Crear un nuevo espacio de datos](#_8-provision-a-new-dataspace) más adelante.

## 2. Comprobar el punto de acceso público de Torii {#_2-check-the-public-torii-endpoint}

Consulta el estado de la red de pruebas Taira con `curl` y `jq`. Puedes hacerlo sin claves ni un nodo local.

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Inspeccione la vista de espacios de datos y carriles que expone el nodo:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Antes de usar Minamoto, confirma con el operador la dirección del servicio de la red principal y verifica que el certificado TLS corresponda al nombre del servidor.

## Taira MCP para Agentes {#taira-mcp-for-agents}

Taira también expone un puente de Protocolo de Contexto de Modelo (MCP) nativo de Torii para entornos de ejecución de software de agentes. Úselo cuando un agente necesite lecturas en la testnet en vivo, diagnósticos scriptados o ensayos de escritura revisados minuciosamente sin construir primero un cliente Torii personalizado.

|Configuración|Valor|
| --- | --- |
| Punto de acceso MCP | `https://taira.sora.org/v1/mcp` |
|Raíz de red| `https://taira.sora.org` |
|Uso previsto|Taira lecturas en testnet y ensayos de escritura financiados por testnet|
| Equivalente de producción | No dirija esta entrada a Minamoto a menos que se hayan aprobado explícitamente un punto de acceso MCP de la mainnet y los controles de lanzamiento |

El puente solo acepta solicitudes `POST` de JSON-RPC sin estado. Compruebe sus metadatos de descubrimiento antes de añadir material de firma:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' \
  | jq '{versions: .result.supportedVersions, server: .result._meta["io.modelcontextprotocol/serverInfo"].name, toolset: .result.capabilities.extensions["org.hyperledger.iroha/tools"].toolsetVersion}'
```

Configure la URL como un servidor MCP local del usuario en el entorno de ejecución del agente. No incluya en commits de este repositorio de documentación ni de un repositorio de aplicaciones la configuración MCP del agente, tokens de API, encabezados de autenticación reenviados ni valores de `authority` o `private_key`.

Reglas de indicaciones para agentes que funcionan bien con Taira:

- Descubra herramientas del servidor MCP antes de llamarlas; redescúbralas si el servidor informa `listChanged`.
- Prefiere las herramientas `iroha.*` seleccionadas sobre las herramientas `torii.*` en bruto.
- Comenzar en solo lectura: inspeccionar el estado, las cuentas, los activos, los alias, los bloques, el estado de gobernanza y el estado de las transacciones antes de proponer escrituras.
- Requiere una instrucción humana explícita antes de las mutaciones en el testnet en vivo. Para contenedores de datos de transacciones pre-firmadas, usa `iroha.transactions.submit_and_wait` para que el agente espere el resultado en lugar de solo enviar.
- Resuma los hashes criptográficos de la transacción, el estado final y los errores de validación del servidor en la respuesta del agente.

### Flujo de trabajo de desarrollo con agentes {#development-workflow-with-agents}

Utilice agentes como ayudantes de desarrollo para clientes Iroha, constructores de transacciones, scripts de diagnóstico y manuales de ejecución en testnet. Mantenga el principio de autorización del agente limitado: puede inspeccionar el código, leer el estado de Taira, proponer cambios y ejecutar pruebas locales, pero no debe modificar una red en vivo hasta que un humano apruebe la operación exacta.

Un flujo de trabajo práctico es:

1. Pide al agente que inspeccione los documentos relevantes, el código SDK, el comando CLI o el esquema de la herramienta MCP antes de que escriba código.
2. Haga que el agente escriba primero la ruta de cliente más pequeña: verificación de estado, búsqueda de cuenta, resolución de alias o consulta de saldo.
3. Agrega el código de construcción de transacciones solo después de que las llamadas de solo lectura funcionen contra Taira.
4. Mantenga las pruebas en red en vivo como opcionales, por ejemplo detrás de `TAIRA_LIVE=1`, para que una ejecución normal de pruebas unitarias nunca gaste fondos de la red de prueba ni dependa de la disponibilidad de la red.
5. Requiere que el agente informe la raíz de la red, la cadena, la cuenta principal de autorización, el resumen de instrucciones, el activo de tarifa y el cambio de estado esperado antes de enviar cualquier transacción.
6. Revise el código generado para el manejo de secretos, el comportamiento de reintento, la idempotencia y el manejo de rechazos antes de promoverlo a CI o a los flujos de trabajo de mainnet.

Las herramientas útiles de solo lectura MCP para el desarrollo incluyen búsquedas de activos de cuenta, resolución de alias, búsqueda de bloques, búsqueda de transacciones, listas de transacciones y comprobaciones del estado del proceso de la canalización. Úselas para generar confianza antes de enviar cualquier carga útil firmada.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Flujo de transacciones a través de agentes {#transaction-workflow-through-agents}

El puente MCP puede enviar una transacción Iroha firmada, pero no elimina los requisitos normales de la transacción. Una transacción aún necesita un principal de autorización correcto, permisos, financiamiento de tarifas, ID de cadena, metadatos y firma.

Para las transacciones Iroha sin procesar, construya y firme primero el sobre de la transacción con un SDK o la CLI. Entregue al agente únicamente los bytes canónicos de la transacción firmada, codificados como `body_base64`. El agente puede enviar el sobre con `iroha.transactions.submit_and_wait` o usar `iroha.transactions.submit` y consultar el estado con `iroha.transactions.wait`.

No pegue claves privadas en la petición de un agente. Si el agente necesita construir una transacción, indíquele código local que cargue los secretos desde el entorno de ejecución del usuario, el llavero, un firmante de hardware o un archivo ignorado de configuración de la red de pruebas. El agente nunca debe escribir las claves en Markdown, artefactos de prueba, registros ni commits.

Antes de enviar una transacción, haga que el agente produzca un breve plan de transacción:

- `network`: raíz de la red de pruebas Taira e ID de cadena
- `authority`: cuenta que firma y paga las tarifas
- `instructions`: registrar, emitir, quemar, transferir, metadatos, permiso o resumen de llamada de contrato
- `fee asset`: activo que se cargará en Taira
- `preflight reads`: cuenta, saldo de activos, permisos, alias o verificaciones de bloqueo ya realizadas
- `expected result`: el estado que debería ser visible después de la confirmación
- `idempotency`: ¿qué sucede si se vuelve a intentar la misma solicitud?

Después de la presentación, haga que el agente espere un estado terminal, luego verifique el cambio de estado con una consulta de lectura. Un informe de finalización útil incluye:

- hash criptográfico de transacción
- estado del terminal como `Committed`, `Applied`, `Rejected` o `Expired`
- detalle del bloque o del explorador cuando esté disponible
- verificación de resultados de lectura
- mensaje de rechazo y si el fallo parece relacionado con permisos, comisiones, validación, estado obsoleto o disponibilidad del punto de acceso

Ejemplo de instrucción protegida:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

Cuando el contenedor de datos firmado ya está preparado:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Trata Taira MCP como una superficie de control de testnet pública. Las claves Taira, XOR de testnet, las cuentas de servicio de financiamiento de testnet y los firmantes criptográficos canarios son desechables y deben mantenerse separados de las claves Minamoto y de los flujos de trabajo de lanzamiento en producción.

## Ejemplos de juguetes que puedes probar ahora {#toy-examples-you-can-try-now}

Estos ejemplos de solo lectura consultan Taira sin claves de cuenta.

Enumere todos los carriles de Taira con su espacio de datos y su visibilidad:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | select(.visibility == "public")
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Construye una pequeña sonda de estado Node.js para un panel, bot o verificación de despliegue:

```bash
node --input-type=module <<'EOF'
const response = await fetch('https://taira.sora.org/status', {
  headers: { Accept: 'application/json' },
});
if (!response.ok) throw new Error(`Taira HTTP ${response.status}`);
const status = await response.json();
const publicLanes = status.teu_lane_commit
  .filter((lane) => lane.visibility === 'public')
  .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
  .join(', ');
console.log(`Taira: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`);
EOF
```

El primer juguete del lado de escritura debería ser un reclamo de servicio de financiamiento en testnet Taira. Utiliza XOR de testnet y nunca debería apuntar a Minamoto.

## 3. Crear una Configuración de Cliente Taira {#_3-create-a-taira-client-config}

Genera un par de claves si aún no tienes uno:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
```

Crear `taira.client.toml`:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
# The exact `network_id` from https://taira.sora.org/v1/accounts/capabilities
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

El campo `chain` de nivel superior es el ID exacto de cadena para las transacciones de Taira, y `network_id` es la identidad de red exacta a la que se vincula cada firma. Configure exactamente uno de los campos `network_id` o `network_id_file`. El ajuste `[account].profile = "taira"` selecciona de forma independiente el discriminante de cadena I105 de Taira. El ID de cadena no selecciona el perfil de la cuenta.

Ejecute una verificación de solo lectura:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Ejecute los diagnósticos públicos Taira antes de las pruebas de escritura:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Proporcione fondos a la cuenta de Taira mediante el servicio de fondos de prueba antes de realizar operaciones de escritura que paguen comisiones. El flujo preparado se describe en [Obtener XOR de testnet en Taira](#_4-get-testnet-xor-on-taira).

Una vez que la cuenta tenga fondos, una instrucción de registro firmada sirve como prueba básica opcional de escritura. Cada transacción enviada indica quién paga sus comisiones, y la CLI calcula e indica la comisión exacta antes de firmar:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "taira smoke test"
```

El comando espera la confirmación. Taira es una testnet pública, por lo que la saturación de la cola puede hacer que falle el ping aunque el servicio de fondos de prueba funcione. Si `taira doctor` informa de una cola saturada o el ping devuelve `PRTRY:NEXUS_FEE_ADMISSION_REJECTED`, espere y vuelva a intentarlo antes de considerarlo un error de configuración del cliente.

Para las pruebas básicas desatendidas, ejecute el ping dentro de un bucle con un número limitado de reintentos:

```bash
ok=false
for attempt in 1 2 3 4 5; do
  iroha --config ./taira.client.toml --fee-payer authority \
    tx ping --msg "taira smoke test" && ok=true && break

  sleep 60
done

test "$ok" = true
```

Deja de reintentar si `iroha taira doctor` muestra fallos graves. La saturación de la cola y los rechazos por admisión de tarifas son condiciones transitorias de la red de prueba pública; los diagnósticos DNS, TLS o `status = "fail"` no lo son.

## Generar un ID de cuenta SORA Nexus {#generate-a-sora-nexus-account-id}

Un ID de cuenta de SORA Nexus es una dirección I105 canónica derivada de la clave pública de la cuenta y del prefijo de la red de destino. Una misma clave pública se codifica como IDs distintos en Taira y Minamoto, y los usuarios de producción deben generar un par de claves separado para Minamoto.

Genera o carga el par de claves Ed25519 que controlará la cuenta:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Convierte la clave pública en un ID de cuenta Taira:

```bash
iroha tools address convert --profile taira <ED25519_PUBLIC_KEY_HEX>
```

Convierte una clave pública Minamoto con el prefijo de la red principal:

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

Utilice el ID de cuenta resultante siempre que una API de SORA Nexus o un comando de la CLI solicite un ID de cuenta canónico, por ejemplo en consultas de saldo, campos estrictos de cuenta o vinculaciones de alias. Conserve la clave privada correspondiente en la configuración del cliente y seleccione la misma red pública mediante `[account].profile = "taira"` o `[account].profile = "minamoto"`.

Generar el ID no crea por sí mismo una cuenta financiada en la cadena. En Taira, el servicio de financiamiento de la testnet puede crear y financiar la cuenta para escrituras en la testnet. En Minamoto, use un flujo aprobado de incorporación o tesorería en la mainnet.

### Almacenamiento y Copia de Seguridad de Claves {#key-storage-and-backup}

El ID de la cuenta y la clave pública pueden compartirse. La clave privada correspondiente, la frase de contraseña, la semilla y el material de recuperación deben tratarse como secretos.

Utilice estas prácticas para las cuentas SORA Nexus:

- Almacene las claves privadas en un gestor de contraseñas encriptado, un almacén de claves respaldado por hardware o un servicio de firma dedicado. No cometa las claves en el control de versiones ni deje claves de producción en el historial de la terminal, registros, chat, tickets o copias de seguridad sin encriptar.
- Utilice una frase de paso única de alta entropía para cada bóveda o firmante criptográfico de producción. Almacene las frases de paso en un gestor de contraseñas o en un proceso de custodia dividida, no en el mismo archivo o paquete de respaldo que la clave privada encriptada.
- Mantenga las claves Taira y Minamoto separadas. Trate las claves Taira como material desechable de testnet y las claves Minamoto como principal de autorización de fondos de producción.
- Respaldar la clave privada, la clave pública, el ID de la cuenta, el perfil de la cuenta y cualquier nota de recuperación o custodia de la cuenta necesaria para restaurar el firmante criptográfico. Una clave privada sin el contexto de la red es fácil de usar incorrectamente durante la recuperación.
- Mantenga al menos una copia de seguridad cifrada fuera de línea y una copia de seguridad cifrada geográficamente separada para los firmantes criptográficos de producción. Pruebe la recuperación con una operación pequeña de solo lectura antes de depender de la copia de seguridad.
- Rote o reemplace un firmante criptográfico si la clave privada, la frase de contraseña, el medio de respaldo o el host de firma pueden haber sido expuestos.

Para más detalles, consulte [Almacenamiento de Claves Criptográficas](/es/guide/security/storing-cryptographic-keys.md) y [Seguridad de la contraseña](/es/guide/security/password-security.md).

## 4. Obtén Testnet XOR en Taira {#_4-get-testnet-xor-on-taira}

Solicite XOR de testnet mediante el flujo preparado del servicio de fondos de prueba de la CLI. El servicio proporciona fondos a la cuenta configurada en `taira.client.toml` y la registra primero si aún no existe. El flujo es el siguiente:

1. Lea la política pública del servicio de fondos de prueba: su autoridad, el activo de comisiones y el importe.
2. Prepare la solicitud. La CLI resuelve la prueba de trabajo, verifica la transacción exacta que Torii prepara y firma, y la guarda en un directorio privado de diario sin enviarla.
3. Envíe una sola vez la transacción guardada.
4. Espere a que el saldo del activo sea visible antes de enviar operaciones de escritura que paguen comisiones.

Lea la política:

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq .
```

La respuesta tiene esta forma:

```json
{
  "schema_version": 1,
  "network_id": "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774",
  "network_prefix": 369,
  "authority": "<TAIRA_FAUCET_AUTHORITY_I105>",
  "asset_definition_id": "6TEAJqbb8oEPmLncoNiMRbLEK6tw",
  "amount": "25000"
}
```

La política contiene datos de descubrimiento sin firmar. Las automatizaciones deben fijar la autoridad, la definición de activo y el importe esperados, en lugar de confiar en cada respuesta. `prepare` rechaza una transacción preparada que difiera de los valores que se le proporcionen.

Prepare y envíe la solicitud:

```bash
export TAIRA_FEE_ASSET="$(
  jq -er '.asset_definition_id' ./taira-faucet-policy.json
)"

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --journal ./taira-faucet \
  --issuer "$(jq -er '.authority' ./taira-faucet-policy.json)" \
  --asset-definition "$TAIRA_FEE_ASSET" \
  --amount "$(jq -er '.amount' ./taira-faucet-policy.json)"

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet
```

`prepare` crea el directorio del diario con acceso privado y se niega a sustituir uno existente, por lo que debe utilizar un directorio nuevo para cada solicitud. El servicio de fondos de prueba es un servicio de la testnet pública. Si `submit` informa de `Pending`, agota el tiempo de espera o recibe un `502`, ejecute `taira account faucet resume` con la misma configuración y el mismo diario, en lugar de preparar otra solicitud. Un ancla obsoleta de prueba de trabajo hace fallar `prepare`; prepare la solicitud de nuevo en otro directorio de diario.

Luego consulta el activo financiado antes de enviar tus propias transacciones pagando tarifas:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Si la solicitud se aplicó pero el activo aún no es visible, espere y vuelva a consultar antes de enviar operaciones de escritura.

El dispensador solo proporciona fondos para la red de pruebas Taira. No use XOR de prueba, cuentas del dispensador ni firmantes canarios de Taira en flujos de Minamoto.

## 5. Crear una Configuración de Cliente Minamoto {#_5-create-a-minamoto-client-config}

Antes de usar Minamoto, confirma con el operador la dirección del servicio de la red principal y verifica que el certificado TLS corresponda al nombre del servidor.

Usa un par de claves separado para Minamoto. No reutilices las claves de Taira para la red principal.

Crear `minamoto.client.toml`:

```toml
chain = "00000000-0000-0000-0000-000000000753"
# The exact `network_id` from https://minamoto.sora.org/v1/accounts/capabilities
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

El campo `chain` de nivel superior es el ID actual de cadena de la mainnet de SORA Nexus, y `network_id` es la identidad de red exacta de Minamoto; obténgala de la ruta de capacidades antes de la primera operación firmada. `[account].profile = "minamoto"` selecciona el discriminante de cadena I105 de Minamoto; ni el nombre de host del punto de acceso ni el ID de cadena lo seleccionan implícitamente.

Convierte una clave pública Minamoto en su ID de cuenta canónica I105 con el prefijo de mainnet:

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

Ejecute solo verificaciones del lado de lectura hasta que la cuenta esté aprovisionada y financiada a través del flujo de incorporación a la mainnet o de gobernanza:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

No ejecute contra Minamoto los comandos del servicio de fondos de prueba ni las pruebas básicas de Taira.

## 6. Financiar una cuenta Minamoto con XOR {#_6-fund-a-minamoto-account-with-xor}

Las tarifas Minamoto se pagan con la producción XOR, y Minamoto no tiene servicio público de financiamiento de testnet. Financia la cuenta configurada a través de una incorporación aprobada en la mainnet o una transferencia del tesoro, o recibe XOR de una cuenta Minamoto existente ya financiada.

Verifique la identificación de la cuenta canónica y la financiación con verificaciones de solo lectura antes de enviar una escritura. Trate Minamoto XOR como fondos de producción: ensaye la misma operación primero en Taira, mantenga claves de producción separadas y no asuma que una transacción en mainnet se puede restablecer.

El XOR de Taira no puede pagar las tarifas de Minamoto. Los saldos y las solicitudes de fondos de la red de pruebas no se transfieren a Minamoto.

## 7. Trabajar dentro de un espacio de datos existente {#_7-work-inside-an-existing-dataspace}

Utilice nombres de dominio completamente calificados para los objetos del libro mayor que residan en un espacio de datos. Por ejemplo, un dominio de proyecto en el espacio de datos público debe utilizar:

```text
apps.universal
```

Después de que tu cuenta tenga los permisos requeridos, crea una intención `AliasSetupPlanRequestV1` sin secretos para el dominio y utiliza el planificador declarativo:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Para Minamoto, genere y apruebe una intención y plan de mainnet separados. Los planes están vinculados a su cadena, principal de autorización, ancla de estado en vivo y fecha límite, por lo que un plan Taira no puede ser promovido ni reproducido:

```bash
iroha --config ./minamoto.client.toml \
  app alias setup plan \
  --intent-file ./minamoto-apps-domain.intent.json \
  --plan-file ./minamoto-apps-domain.plan.json

iroha --config ./minamoto.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./minamoto-apps-domain.plan.json
```

Los alias de cuenta usan el mismo sufijo de espacio de datos:

```text
alice@apps.universal
alice@universal
```

Los campos de cuenta estrictos todavía utilizan IDs de cuenta canónicas I105. Trate los alias como vinculaciones legibles por humanos que se resuelven en IDs de cuenta canónicas.

## 8. Crear un nuevo espacio de datos {#_8-provision-a-new-dataspace}

Un nuevo espacio de datos es un cambio de catálogo confirmado en su red matriz, no un ajuste del cliente. El comando admitido es `iroha dataspace plan|apply|status`. Registra un espacio de datos para una aplicación privada en los validadores existentes de la red matriz. Este entorno de ejecución requiere una red matriz HTTPS con cuatro validadores NPoS actuales que coincidan con la lista firmada del génesis, y rechaza los comités proporcionados por el propietario, el aprovisionamiento por SSH o en el borde y los ajustes `[monitor]`. Los validadores de la red matriz certifican bloques en el carril del nuevo espacio de datos; la cadena global fusiona esos bloques por referencia y ejecuta sus transacciones sobre el estado compartido, por lo que el espacio de datos no es una raíz de espacio de datos firmada de forma independiente. La visibilidad restringida filtra las lecturas y la difusión entre pares de Torii, pero cada validador y cada observador de la red matriz siguen ejecutando y almacenando los datos de ese carril: restringido no significa confidencial.

Cree una definición como `dpn.toml`, siguiendo la [definición DPN incluida en el repositorio](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/dataspaces/dpn.toml):

```toml
[dataspace]
name = "dpn"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/dpn-owner.key"
account_alias = "admin"
max_fee = "25000" # Total cap, in the parent's fee asset
```

La definición contiene solo las decisiones del propietario: el nombre, la red matriz, la clave del propietario, una etiqueta `account_alias` opcional como `admin` (registrada como `admin@dpn` en este ejemplo) y el límite total de tarifas. La visibilidad restringida, el comité de la red matriz y un arrendamiento de espacio de nombres de un año son valores predeterminados. La cuenta del propietario se deriva de la clave Ed25519 en `owner_key`; la definición contiene la ruta de la clave, nunca la clave. En Unix, los archivos de clave del propietario y del operador deben ser cada uno un archivo normal con un único enlace, propiedad del usuario actual y con el modo exactamente `0600`; en Windows, cada uno necesita una ACL protegida exclusiva del usuario actual. `max_fee` es un único límite para las rentas exactas de los espacios de nombres y las tres transacciones de despliegue, incluida la recuperación, en el activo de tarifa que selecciona la política de espacios de nombres de la red matriz. Se rechaza un límite de cero.

Los comandos también necesitan un perfil de confianza público. El operador de la red lo exporta para cada red matriz con `iroha dataspace export-profile`, a partir del génesis firmado, la clave pública del génesis, los cuatro registros de pares validadores y el ID de red, el ID de cadena y el discriminante de cuenta seleccionados de forma independiente. Obténgalo del operador a través de un canal de confianza: las propias respuestas de un punto de acceso no pueden seleccionar su raíz de confianza. Reutilice el perfil para nuevos despliegues en esa red matriz mientras las identidades de los validadores y las huellas de su compilación y configuración sigan coincidiendo. Las lecturas autenticadas de la red también necesitan una credencial de operador independiente, que los validadores seleccionados deben incluir en su lista de permitidos; manténgala separada de la clave del propietario.

Antes de planificar, el operador de la red matriz debe registrar y activar credenciales `Committee` para los validadores seleccionados, con las mismas claves y pruebas de posesión de confianza. Las credenciales globales `Validator` por sí solas no autorizan la firma en carriles. La cuenta del propietario también necesita el permiso exacto `CanSetParameters` para la escritura en el catálogo. La planificación comprueba ambos requisitos previos.

```bash
iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace plan dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace apply dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace status dpn.toml --trust ./parent-trust.json
```

`plan` autentica a los cuatro validadores, comprueba los permisos y los fondos del propietario, asigna un carril no utilizado, deriva el comité y los precios exactos de los alias, y guarda un plan revisable sin enviar ninguna transacción. `apply` planifica si es necesario y, después, avanza el registro en el catálogo, la concesión de propiedad y el registro de pago de los espacios de nombres. `status` nunca envía nada; comprueba las transacciones conservadas con un estado autenticado reciente. No se requiere configuración de cliente, manifiesto manual ni ID de carril.

El diario privado se encuentra en `~/.iroha-dataspaces`; si lo sustituye, pase el mismo directorio `--state` a cada comando y consérvelo durante toda la operación. Cada transacción firmada se conserva antes de enviarse. Tras agotarse el tiempo de espera o faltar una respuesta, vuelva a ejecutar el mismo comando con la misma definición, el mismo perfil de confianza y el mismo estado: reanuda la observación de esa transacción y nunca envía un reemplazo. Cada invocación comparte un único presupuesto `--timeout-ms` (180000 ms de forma predeterminada). Las pruebas de finalidad verificadas se conservan incluso antes de que exista un plan y se vuelven a autenticar localmente en la siguiente ejecución. Un plan guardado requiere las mismas entradas de operación resueltas y los mismos anclajes de confianza; mover la definición, o hacer que `owner_key` apunte a otro archivo que contenga la misma clave, mantiene la vinculación. Si la planificación falla antes de guardar un plan, corrija solo `max_fee` y vuelva a ejecutar `plan`; las pruebas verificadas se conservan. Si las cotizaciones de los espacios de nombres caducan antes de que se firme cualquier fase, vuelva a ejecutar `plan` antes de `apply`. Después de que se haya firmado una fase anterior, `apply` puede ampliar el plazo de la transacción de alias no firmada, conservando sus nombres, su propietario, sus condiciones, su política y su renta exacta.

El carril se activa en la altura de bloque de la transacción de catálogo más dos. Las transacciones de catálogo, propiedad y espacio de nombres usan la cadena global; las transacciones de aplicaciones se dirigen al nuevo espacio de datos una vez que su carril está activo. El despliegue solo está completo cuando el estado confirmado del catálogo y del espacio de nombres coincide con el plan y cada validador seleccionado ejecuta la instancia de carril activa esperada. Una entrada de catálogo por sí sola no establece un espacio de datos operativo. Un ensayo con cuatro validadores, una ejecución de regresión completa o una prueba de resistencia de duración fija es un diagnóstico opcional, no un requisito previo del despliegue.

La identidad de la operación se deriva de la red, el propietario y el nombre del espacio de datos, por lo que un espacio de datos en otra red matriz, como Minamoto, necesita su propia definición, su propio perfil de confianza y su propia operación; una operación de Taira no se puede promover. Consulte el [contrato de despliegue](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_dataspace_deploy.md) para conocer las reglas completas de planificación y recuperación.

## Páginas relacionadas {#related-pages}

- [Instalar Iroha 3](/es/get-started/install-iroha.md)
- [Operar Iroha 3 a través de CLI](/es/get-started/operate-iroha-via-cli.md)
- [Patrocinar comisiones de un espacio de datos privado](/es/get-started/private-dataspace-fee-sponsor.md)
- [Puntos de acceso de Torii](/es/reference/torii-endpoints.md)
- [referencia de génesis de blockchain](/es/reference/genesis.md)
