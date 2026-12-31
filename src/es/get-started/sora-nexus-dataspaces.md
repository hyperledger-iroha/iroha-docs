---
translation_locale: es
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Desarrollar sobre SORA Nexus con Taira y Minamoto {#build-on-sora-3-taira-and-minamoto}

SORA Nexus funciona sobre Iroha 3. Desarrolle y pruebe su aplicación primero en Taira. Pase la misma configuración del cliente a Minamoto solo cuando disponga de claves independientes para la red principal, XOR real para las comisiones y autorización para operar en producción.

Esta guía explica cómo configurar un cliente de Iroha para las dos redes públicas de SORA Nexus.

- la red de pruebas Taira en `https://taira.sora.org`
- la red principal Minamoto en `https://minamoto.sora.org`

Usa Taira para pruebas de integración, escrituras de prueba con fondos del faucet y ensayos de despliegue. Usa Minamoto solo para actividad en la red principal que ya esté lista para producción. Ambas redes cobran las comisiones en XOR:

- Taira usa XOR de la red de pruebas, que se obtiene del faucet público.
- Minamoto usa XOR real. No existe un faucet de Minamoto.

## Ruta para desarrolladores {#builder-path}

| Paso | Red de pruebas Taira | Red principal Minamoto |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Empezar a leer el estado de la red | Consulta `/status` sin claves | Consulta `/status` sin claves |
|Elige un espacio de datos|Use el `universal` público a menos que su aplicación necesite su propio espacio de datos gobernado|Usa el mismo espacio de datos solo después de la aprobación de la mainnet|
| Obtener el activo de las comisiones | Usa el faucet público de Taira | Recibe XOR de una cuenta de Minamoto con fondos o de un flujo de tesorería aprobado |
| Probar escrituras | Usa XOR de prueba obtenido del faucet | No uses herramientas de prueba; las escrituras gastan XOR real |
| Promover | Conserva la lógica de reintentos, la supervisión y la gestión de firmantes | Usa claves, fondos y controles de publicación independientes |

El proceso práctico es:

1. Desarrolle el cliente para Taira y utilice el espacio de datos público `universal`.
2. Añade un firmante y proporciónale fondos con el faucet de Taira.
3. Ejercita la lógica de tu aplicación en Taira hasta que los fallos sean rutinarios y observables.
4. Crea un firmante independiente para Minamoto, proporciónale XOR real y lleva a la red principal solo esas mismas operaciones ya probadas.

## Continuar con las recetas {#continue-with-the-cookbook}

Usa esta guía para elegir una red, configurar un firmante y financiar las comisiones. Después continúa con la receta que corresponda al comportamiento que quieres desarrollar en la aplicación:

| Objetivo | Receta |
| --- | --- |
| Comprobar Taira y configurar un cliente | [Conectarse a Taira](/es/cookbook/connect-to-taira.md) |
| Enviar una primera escritura y verificar su resultado | [Enviar y verificar transacciones](/es/cookbook/submit-and-verify-transactions.md) |
| Registrar, acuñar y mover valor | [Activos fungibles](/es/cookbook/fungible-assets.md) |
| Leer el estado filtrado de la aplicación | [Consultar el estado del libro mayor](/es/cookbook/query-ledger-state.md) |
| Reaccionar a los cambios confirmados | [Recibir eventos en tiempo real](/es/cookbook/stream-events.md) |

Cada receta se centra en un solo flujo de trabajo y enlaza a esta página cuando necesita fondos de Taira o contexto sobre la red SORA Nexus.

## 1. Comprender lo que vas a configurar {#_1-understand-what-you-are-setting-up}

En SORA Nexus, un espacio de datos es el entorno para el estado, la autoridad, la gobernanza, la política de privacidad y acceso y las aplicaciones de una institución o de una aplicación. Un carril enruta, difunde y certifica lotes de transacciones para un espacio de datos. El catálogo de espacios de datos define los espacios de datos. El catálogo de carriles define los carriles por separado: cada carril pertenece a un espacio de datos (su `LaneConfig.dataspace_id`), y un espacio de datos puede tener varios carriles. `LaneId` y `DataSpaceId` son identificadores distintos. La cadena global secuencia directamente el carril `0`; los demás carriles públicos activos certifican lotes ordenados que la cadena global fusiona y ejecuta sobre el estado compartido. Una raíz de espacio de datos firmada de forma independiente, con su propio génesis firmado, su propio State, su instancia de consenso y su finalidad local, es un límite de ejecución separado; una entrada de catálogo o un carril por sí solos no crean una. Consulte el [glosario](/es/reference/glossary.md#data-space).

Un cliente no crea un nuevo espacio de datos público simplemente cambiando `client.toml`. La configuración del cliente hace dos cosas:

1. dirige el cliente al endpoint de Torii correcto
2. fija el ID de red y la cuenta firmante

Un ID de cuenta no está vinculado a un dominio ni a un espacio de datos, y `client.toml` no tiene ajustes para ninguno de los dos. El espacio de datos se elige en los nombres que usas. Para la mayoría de las aplicaciones, empieza con el espacio de datos público `universal`. Un nombre de dominio tiene la forma `domain.dataspace`, por ejemplo:

```text
wonderland.universal
```

Si necesitas un nuevo espacio de datos para tu organización, planifica y aplica una definición de espacio de datos. Consulta [Aprovisionar un nuevo espacio de datos](#_8-provision-a-new-dataspace) más abajo.

## 2. Comprobar el endpoint público de Torii {#_2-check-the-public-torii-endpoint}

Comprueba que el endpoint de destino esté activo antes de configurar un firmante.

Para Taira:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Para Minamoto:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Inspeccione la vista de espacios de datos y carriles que expone el nodo:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Usa el mismo comando con `https://minamoto.sora.org/status` para la red principal.

## MCP de Taira para agentes {#taira-mcp-for-agents}

Taira también expone un puente de Model Context Protocol (MCP) integrado en Torii para entornos de ejecución de agentes. Úsalo cuando un agente necesite lecturas en vivo de la red de pruebas, diagnósticos automatizados o ensayos de escritura revisados con rigor, sin tener que crear antes un cliente de Torii a medida.

| Ajuste | Valor |
| --- | --- |
| Endpoint de MCP | `https://taira.sora.org/v1/mcp` |
| Raíz de la red | `https://taira.sora.org` |
| Uso previsto | Lecturas de la red de pruebas Taira y ensayos de escritura con fondos del faucet |
| Versión del protocolo | `2026-07-28`, sin estado; el endpoint solo acepta `POST` |
| Equivalente en producción | Minamoto usa `https://minamoto.sora.org/v1/mcp`. Mantenlo como una entrada separada de solo lectura hasta que tus controles de publicación aprueben las escrituras |

Comprueba el puente antes de añadir material de firma:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

Un `404` significa que el despliegue no habilita MCP.

Configura la URL como un servidor MCP local del usuario en el entorno de ejecución del agente. No incluyas la configuración MCP del agente, tokens de API, cabeceras de autenticación reenviadas ni valores `authority` o `private_key` en los commits de este repositorio de documentación ni en los de una aplicación.

Reglas para el prompt del agente que funcionan bien con Taira:

- Obtén la lista de herramientas del servidor MCP antes de llamarlas, y vuelve a obtenerla antes de cada nuevo flujo de trabajo. El servidor no notifica los cambios en las herramientas.
- Prefiere las herramientas seleccionadas `iroha.*` a las herramientas directas `torii.*`.
- Empieza en modo de solo lectura: inspecciona el estado de la red, las cuentas, los activos, los alias, los bloques, el estado de la gobernanza y el estado de las transacciones antes de proponer escrituras.
- Exige una instrucción humana explícita antes de hacer cambios en la red de pruebas activa. Para sobres de transacción ya firmados, usa `iroha.transactions.submit_and_wait`, de modo que el agente espere el resultado en lugar de limitarse a enviar.
- Resume en la respuesta del agente los hashes de las transacciones, el estado final y los errores de validación del servidor.

### Flujo de trabajo de desarrollo con agentes {#development-workflow-with-agents}

Usa los agentes como ayudantes de desarrollo para clientes de Iroha, constructores de transacciones, scripts de diagnóstico y guías operativas de la red de pruebas. Mantén acotadas las atribuciones del agente: puede inspeccionar código, leer el estado de Taira, proponer cambios y ejecutar pruebas locales, pero no debe modificar una red activa hasta que una persona apruebe la operación exacta.

Un flujo de trabajo práctico es:

1. Pide al agente que inspeccione la documentación pertinente, el código del SDK, el comando de la CLI o el esquema de la herramienta MCP antes de escribir código.
2. Haz que el agente escriba primero la ruta de cliente más pequeña: comprobación de estado, búsqueda de una cuenta, resolución de un alias o consulta de un saldo.
3. Añade código que construya transacciones solo cuando las llamadas de solo lectura funcionen en Taira.
4. Haz que las pruebas en redes activas sean de activación explícita, por ejemplo con `TAIRA_LIVE=1`, para que una ejecución normal de pruebas unitarias nunca gaste fondos de la red de pruebas ni dependa de la disponibilidad de la red.
5. Exige que el agente informe de la raíz de la red, la cadena, la cuenta autoridad, el resumen de instrucciones, el activo de la comisión y el cambio de estado esperado antes de enviar cualquier transacción.
6. Revisa en el código generado la gestión de secretos, el comportamiento de los reintentos, la idempotencia y la gestión de rechazos antes de llevarlo a la CI o a los flujos de la red principal.

Entre las herramientas MCP de solo lectura útiles para el desarrollo están la búsqueda de activos de una cuenta, la resolución de alias, la búsqueda de bloques, la búsqueda de transacciones, las listas de transacciones y las comprobaciones de estado del flujo de procesamiento. Úsalas para ganar confianza antes de enviar cualquier carga útil firmada.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Flujo de trabajo de transacciones con agentes {#transaction-workflow-through-agents}

El puente MCP puede enviar una transacción de Iroha firmada, pero no elimina los requisitos normales de una transacción. Esta sigue necesitando la autoridad, los permisos, la opción de pago de la comisión, el ID de red y la firma correctos.

Para transacciones de Iroha en bruto, construye y firma primero el sobre de la transacción con un SDK o una CLI, y entrega al agente solo los bytes canónicos de la transacción firmada, codificados como `body_base64`. El agente puede enviar el sobre con `iroha.transactions.submit_and_wait`, o enviarlo con `iroha.transactions.submit` y consultar el resultado con `iroha.transactions.wait`.

No pegues claves privadas en el prompt de un agente. Si un agente necesita construir una transacción, indícale código local que cargue los secretos desde el entorno de ejecución del usuario, el llavero del sistema, un firmante de hardware o un archivo de configuración de la red de pruebas excluido del control de versiones. El agente nunca debe escribir el material de claves en Markdown, datos de prueba, registros ni commits.

Antes de enviar una transacción, haz que el agente presente un plan breve de la transacción:

- `network`: raíz de la red de pruebas Taira e ID de red
- `authority`: cuenta que firma y paga las comisiones
- `instructions`: resumen de registro, acuñación, quema, transferencia, metadatos, permisos o llamada a contrato
- `fee asset`: activo en el que se cobrará la comisión en Taira
- `preflight reads`: comprobaciones ya realizadas de la cuenta, el saldo del activo, los permisos, el alias o el bloque
- `expected result`: el estado que debería ser visible después de la confirmación
- `idempotency`: qué ocurre si se reintenta la misma solicitud

Después del envío, haz que el agente espere un estado terminal y luego verifique el cambio de estado con una consulta de lectura. Un informe final útil incluye:

- hash de la transacción
- estado terminal: `Applied`, `Rejected` o `Expired`
- detalle del bloque o del explorador, cuando esté disponible
- resultados de las lecturas de verificación
- mensaje de rechazo y si el fallo parece deberse a permisos, comisiones, validación, estado obsoleto o disponibilidad del endpoint

Ejemplo de prompt con salvaguardas:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

Cuando el sobre firmado ya está preparado:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Trata el MCP de Taira como una superficie de control de una red de pruebas pública. Las claves de Taira, el XOR de prueba, las cuentas del faucet y los firmantes de prueba son desechables y deben mantenerse separados de las claves de Minamoto y de los flujos de publicación en producción.

## Ejemplos sencillos que puedes probar ahora {#toy-examples-you-can-try-now}

Estos ejemplos son de solo lectura, salvo que se indique lo contrario. Funcionan antes de generar claves y se pueden ejecutar sin riesgo en ambas redes públicas.

Compara la salud de la red de pruebas Taira y de la red principal Minamoto:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

Enumere todos los carriles de Taira con su espacio de datos y su visibilidad:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Ejecuta el mismo comando en Minamoto cuando necesites la vista de la red principal:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Crea una pequeña sonda de estado en Node.js para un panel, un bot o una comprobación de despliegue:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

El primer experimento de escritura debería ser una reclamación al faucet de Taira. Usa XOR de la red de pruebas y nunca debe dirigirse a Minamoto.

## 3. Crear una configuración de cliente para Taira {#_3-create-a-taira-client-config}

La forma más rápida es una billetera de Musubi. Crea una clave, lee el ID de red de Taira y guarda fuera de tu proyecto una configuración de cliente lista para usar:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

Pasa la configuración guardada al cliente `iroha`:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

Si quieres un archivo de configuración que administres tú, genera un par de claves:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

Crea `taira.client.toml` junto al directorio de claves:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| Ajuste | Significado |
| --- | --- |
| `chain` | el ID de cadena de Taira |
| `network_id` | el hash del bloque génesis de Taira; todas las firmas están vinculadas a él |
| `[account].profile` | selecciona el formato de dirección de Taira; ni el ID de cadena ni el nombre de host lo seleccionan |
| `public_key` | el contenido de `public.key` |

Un reinicio de Taira cambia el ID de red. Compara tu valor con el que informa la red y con el anuncio del operador:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Ejecuta una comprobación de solo lectura:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Ejecuta los diagnósticos públicos de Taira antes de las pruebas de escritura:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Añade fondos a la cuenta de Taira mediante el faucet antes de enviar transacciones. Consulta [Obtener XOR de la red de pruebas en Taira](#_4-get-testnet-xor-on-taira).

Cuando la cuenta tenga fondos, envía una pequeña transacción de prueba:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

El comando cotiza la comisión, firma, envía y espera hasta que la transacción se aplica. Taira es una red de pruebas pública y compartida, así que una cola de transacciones llena puede retrasarla o rechazarla. Si `taira doctor` informa de una cola saturada, espera antes de considerar el fallo como un error de configuración. Los diagnósticos de DNS, de TLS y de `status = "fail"` no son problemas de cola.

## Generar un ID de cuenta de SORA Nexus {#generate-a-sora-nexus-account-id}

Un ID de cuenta de SORA Nexus es una dirección I105 canónica. Codifica un compromiso con la clave pública de la cuenta junto con el prefijo de la red de destino, por lo que no revela la clave. La misma clave pública se codifica en ID distintos en Taira y en Minamoto, y los usuarios de producción deberían generar un par de claves independiente para Minamoto.

Genera o carga el par de claves Ed25519 que controlará la cuenta:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Convierte la clave pública en un ID de cuenta de Taira:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Convierte una clave pública de Minamoto con el prefijo de la red principal:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Utilice el ID de cuenta resultante siempre que una API de SORA Nexus o un comando de la CLI solicite un ID de cuenta canónico, por ejemplo en consultas de saldo, campos estrictos de cuenta o vinculaciones de alias. Conserve la clave privada correspondiente en la configuración del cliente y seleccione la misma red pública mediante `[account].profile = "taira"` o `[account].profile = "minamoto"`.

Generar el ID no crea por sí mismo una cuenta con fondos en la cadena. En Taira, el faucet puede crear la cuenta y proporcionarle fondos para escrituras en la red de pruebas. En Minamoto, usa un flujo aprobado de incorporación a la red principal o de tesorería.

### Almacenamiento y copia de seguridad de las claves {#key-storage-and-backup}

El ID de cuenta y la clave pública se pueden compartir. La clave privada correspondiente, la frase de contraseña, la semilla y el material de recuperación deben tratarse como secretos.

Sigue estas prácticas con las cuentas de SORA Nexus:

- Guarda las claves privadas en un gestor de contraseñas cifrado, un almacén de claves respaldado por hardware o un servicio de firma dedicado. No incluyas claves en el control de versiones ni dejes claves de producción en el historial del shell, registros, chats, tíquets o copias de seguridad sin cifrar.
- Usa una frase de contraseña única y de alta entropía para cada bóveda o firmante de producción. Guarda las frases de contraseña en un gestor de contraseñas o mediante un proceso de custodia dividida, no en el mismo archivo ni en la misma copia de seguridad que la clave privada cifrada.
- Mantén separadas las claves de Taira y de Minamoto. Trata las claves de Taira como material de prueba desechable y las claves de Minamoto como autoridad sobre fondos de producción.
- Haz una copia de seguridad de la clave privada, la clave pública, el ID de cuenta, el perfil de la cuenta y las notas de recuperación o custodia necesarias para restaurar el firmante. Una clave privada sin el contexto de su red es fácil de usar mal durante la recuperación.
- Conserva al menos una copia de seguridad cifrada sin conexión y otra copia cifrada en una ubicación geográfica distinta para los firmantes de producción. Prueba la recuperación con una pequeña operación de solo lectura antes de depender de la copia de seguridad.
- Rota o sustituye un firmante si la clave privada, la frase de contraseña, el soporte de la copia de seguridad o el host de firma pueden haber quedado expuestos.

Para más detalles, consulta [Almacenamiento de claves criptográficas](/es/guide/security/storing-cryptographic-keys.md) y [Seguridad de las contraseñas](/es/guide/security/password-security.md).

## 4. Obtener XOR de la red de pruebas en Taira {#_4-get-testnet-xor-on-taira}

El faucet de Taira envía XOR de prueba a tu cuenta. Crea la cuenta si no existe y paga las comisiones de transacción.

Con una billetera de Musubi, un solo comando lo hace todo:

```bash
musubi wallet fund
musubi wallet balance
```

Si el comando se interrumpe, muestra la ruta del diario. Pasa esa ruta a `musubi wallet fund --resume <JOURNAL>` para continuar con la misma solicitud en lugar de hacer una segunda.

Para añadir fondos directamente a la cuenta de `taira.client.toml`:

1. Lee la política del faucet.
2. Prepara y firma la reclamación. La CLI resuelve el problema de prueba de trabajo del faucet.
3. Envía la reclamación y espera el resultado.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

La política indica quién emite los fondos y cuánto. Compara el emisor con el que publica el operador de la red antes de preparar una reclamación. Un `503` con el código `account_faucet_disabled` significa que el despliegue no tiene faucet.

La política contiene datos de descubrimiento sin firmar. Las automatizaciones deben fijar la autoridad, la definición de activo y el importe esperados, en lugar de confiar en cada respuesta. `prepare` rechaza una transacción preparada que difiera de los valores que se le proporcionen.

El directorio del diario debe ser nuevo. Contiene la reclamación firmada, de modo que una solicitud interrumpida puede continuar sin una segunda reclamación:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

Confirma el saldo antes de enviar transacciones:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Si la solicitud se aplicó pero el activo aún no es visible, espere y vuelva a consultar antes de enviar operaciones de escritura.

El faucet es un servicio público. Si una solicitud devuelve `502` o agota el tiempo de espera, espera antes de cambiar tus claves o tu configuración.

El faucet es solo para fondos de la red de pruebas Taira. No uses XOR de prueba, cuentas del faucet ni firmantes de prueba de Taira en flujos de Minamoto.

## 5. Crear una configuración de cliente para Minamoto {#_5-create-a-minamoto-client-config}

Antes de usar Minamoto, confirma con el operador la dirección del servicio de la red principal y verifica que el certificado TLS corresponda al nombre del servidor.

Usa un par de claves independiente para Minamoto. No reutilices las claves de Taira en la red principal.

Crea `minamoto.client.toml`:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

El valor `chain` de nivel superior es el ID de cadena de la red principal de SORA Nexus. `[account].profile = "minamoto"` selecciona el discriminante de cadena I105 de Minamoto; el nombre de host del endpoint y el ID de cadena no lo seleccionan de forma implícita.

Obtén el ID de red de los operadores de la red principal por un canal en el que confíes. El endpoint también lo informa en `/v1/accounts/capabilities`, pero usa esa respuesta solo para comparar: un endpoint no puede demostrar su propia identidad.

Convierte una clave pública de Minamoto en su ID de cuenta I105 canónico con el prefijo de la red principal:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Ejecuta solo comprobaciones de lectura hasta que la cuenta se haya aprovisionado y tenga fondos mediante el flujo de incorporación o de gobernanza de la red principal:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

No ejecutes los comandos del faucet de Taira contra Minamoto.

## 6. Financiar una cuenta de Minamoto con XOR {#_6-fund-a-minamoto-account-with-xor}

Las comisiones de Minamoto se pagan con XOR de producción, y Minamoto no tiene un faucet público. Proporciona fondos a la cuenta configurada mediante un proceso aprobado de incorporación a la red principal o una transferencia de tesorería, o recibe XOR de una cuenta de Minamoto que ya tenga fondos.

Verifica el ID de cuenta canónico y los fondos con comprobaciones de solo lectura antes de enviar una escritura. Trata el XOR de Minamoto como fondos de producción: ensaya primero la misma operación en Taira, mantén claves de producción independientes y no supongas que una transacción de la red principal se puede revertir.

El XOR de Taira no sirve para pagar las comisiones de Minamoto. Los saldos de la red de pruebas y las reclamaciones al faucet no se transfieren a Minamoto.

## 7. Trabajar dentro de un espacio de datos existente {#_7-work-inside-an-existing-dataspace}

Utilice nombres de dominio completamente calificados para los objetos del libro mayor que residan en un espacio de datos. Por ejemplo, un dominio de proyecto en el espacio de datos público debe utilizar:

```text
apps.universal
```

Un dominio se arrienda. Una cuenta con fondos puede adquirir un nombre libre si paga el alquiler de un año más las comisiones de transacción. La billetera de Musubi cotiza el alquiler y registra el dominio en un solo paso:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

Añade `--prepare` para firmar sin enviar y después pasa a `--submit` la ruta del diario que se muestra.

Para revisar primero el plan como archivo, describe el dominio en una intención en JSON y usa el planificador de `iroha`. La [API del registrador de SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) describe los campos de la intención:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Aplica el plan antes de que pase un minuto o vuelve a crearlo. Un plan está vinculado a su red, a su autoridad y al estado del libro mayor con el que se creó, así que un plan de Taira no funciona en Minamoto. Genera y aprueba un plan independiente para la red principal con `minamoto.client.toml`.

Los alias de cuenta usan el mismo sufijo de espacio de datos:

```text
alice@apps.universal
alice@universal
```

Los campos de cuenta estrictos siguen usando ID de cuenta I105 canónicos. Trata los alias como vinculaciones legibles que se resuelven en ID de cuenta canónicos.

## 8. Crear un nuevo espacio de datos {#_8-provision-a-new-dataspace}

Un nuevo espacio de datos cambia la red matriz, por lo que participan tanto el operador de esa red como el propietario del espacio de datos. Describes el espacio de datos en un pequeño archivo TOML, y los comandos `iroha dataspace` lo planifican, lo aplican y lo comprueban. Los validadores de la red matriz ejecutan el nuevo espacio de datos.

Un nuevo espacio de datos es un cambio de catálogo confirmado en su red matriz, no un ajuste del cliente. El comando admitido es `iroha dataspace plan|apply|status`. Registra un espacio de datos para una aplicación privada en los validadores existentes de la red matriz. Este entorno de ejecución requiere una red matriz HTTPS con cuatro validadores NPoS actuales que coincidan con la lista firmada del génesis, y rechaza los comités proporcionados por el propietario, el aprovisionamiento por SSH o en el borde y los ajustes `[monitor]`. Los validadores de la red matriz certifican bloques en el carril del nuevo espacio de datos; la cadena global fusiona esos bloques por referencia y ejecuta sus transacciones sobre el estado compartido, por lo que el espacio de datos no es una raíz de espacio de datos firmada de forma independiente. La visibilidad restringida filtra las lecturas y la difusión entre pares de Torii, pero cada validador y cada observador de la red matriz siguen ejecutando y almacenando los datos de ese carril: restringido no significa confidencial.

Este flujo de trabajo no está cualificado para redes de producción. Ensáyalo en una red de pruebas.

### Requisitos previos {#prerequisites}

| Quién | Qué necesita |
| --- | --- |
| Operador de la red matriz | cuatro validadores que usen prueba de participación y sirvan Torii por HTTPS, con credenciales `Committee` registradas para cada validador |
| Operador de la red matriz | un archivo de perfil de confianza que identifique la red y sus validadores, enviado a ti por un canal en el que confíes |
| Propietario del espacio de datos | una cuenta con fondos que tenga `CanSetParameters`, permiso que exige el registro de un espacio de datos |
| Propietario del espacio de datos | una clave de operador que los validadores acepten para lecturas autenticadas; no es la clave del propietario |

Los comandos también necesitan un perfil de confianza público. El operador de la red lo exporta para cada red matriz con `iroha dataspace export-profile`, a partir del génesis firmado, la clave pública del génesis, los cuatro registros de pares validadores y el ID de red, el ID de cadena y el discriminante de cuenta seleccionados de forma independiente. Obténgalo del operador a través de un canal de confianza: las propias respuestas de un punto de acceso no pueden seleccionar su raíz de confianza. Reutilice el perfil para nuevos despliegues en esa red matriz mientras las identidades de los validadores y las huellas de su compilación y configuración sigan coincidiendo. Las lecturas autenticadas de la red también necesitan una credencial de operador independiente, que los validadores seleccionados deben incluir en su lista de permitidos; manténgala separada de la clave del propietario.

### Describir el espacio de datos {#describe-the-dataspace}

Crea `dataspaces/payments.toml`:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` limita todo lo que pagas: los arrendamientos de nombres y todas las transacciones. Solo tú debes poder leer el archivo de la clave del propietario. Un espacio de datos es privado de forma predeterminada y su nombre se arrienda por un año.

### Planificar, aplicar y comprobar {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` comprueba los validadores, tus permisos y tus fondos. Después guarda un plan para revisarlo. No envía ninguna transacción.
- `apply` registra el espacio de datos, concede su propiedad y arrienda su nombre.
- `status` lee el resultado de la red y nunca envía nada.

Los comandos no aceptan una configuración de cliente. Guardan su estado en `~/.iroha-dataspaces`. Conserva ese directorio: si se agota el tiempo de espera, vuelve a ejecutar el mismo comando y continuará la misma operación.

La identidad de la operación se deriva de la red, el propietario y el nombre del espacio de datos, por lo que un espacio de datos en otra red matriz, como Minamoto, necesita su propia definición, su propio perfil de confianza y su propia operación; una operación de Taira no se puede promover. Consulte el [contrato de despliegue](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) para conocer las reglas completas de planificación y recuperación.

La operación está completa cuando `status` informa `deployment_complete` como `true`. Entonces el nuevo espacio de datos también aparece en el catálogo público:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

El [especificación de despliegue de espacios de datos](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) describe en detalle el perfil de confianza, la recuperación y la verificación. Los operadores también pueden comprobar si cada carril tiene su manifiesto:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## Páginas relacionadas {#related-pages}

- [Instalar Iroha 3](/es/get-started/install-iroha.md)
- [Operar Iroha 3 con la CLI](/es/get-started/operate-iroha-via-cli.md)
- [Patrocinar comisiones de un espacio de datos privado](/es/get-started/private-dataspace-fee-sponsor.md)
- [Endpoints de Torii](/es/reference/torii-endpoints.md)
- [Referencia del génesis](/es/reference/genesis.md)
- [Libro blanco de SORA Nexus](/downloads/sora-nexus-whitepaper.pdf) (PDF, en inglés)
