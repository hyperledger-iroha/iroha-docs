---
translation_locale: es
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Configuración del cliente {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

La CLI de Iroha y los clientes de los SDK usan configuración TOML. El repositorio incluye la configuración predeterminada actual en `defaults/client.toml`; las redes locales generadas también escriben un `client.toml` correspondiente en su directorio de salida.

::: details Plantilla de configuración del cliente

<<< @/snippets/client.template.toml

:::

## Construir una configuración de cliente {#build-a-client-configuration}

Elija una red y descargue una plantilla inicial. Reemplace los marcadores de posición en su propia máquina. Verifique los identificadores de cadena y red con el operador. Guarde la clave privada en un archivo separado.

<ClientTemplate />

## Campos principales {#core-fields}

Como mínimo, la configuración del cliente identifica la cadena, la red, el endpoint de Torii y la cuenta firmante:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` selecciona la cadena a la que pertenecen las transacciones enviadas.
- `network_id_file` indica el archivo `genesis.expected_hash` que Kagami escribe junto al génesis firmado. Para escribir el valor en el propio archivo, usa `network_id = "hash:..."`. Define exactamente uno de los dos. El ID de la red procede del bloque génesis, así que distingue dos redes que comparten un ID de cadena.
- `network_id` es la identidad de red derivada del génesis a la que se vincula cada solicitud firmada. Configure exactamente uno de estos campos: `network_id` o `network_id_file`; el nodo publica el valor en `GET /v1/accounts/capabilities`.
- `torii_url` apunta a la API HTTP de Torii del nodo.
- `[account].chain_discriminant` selecciona el prefijo de red de las [direcciones de cuenta I105](/es/reference/i105.md). En una red pública de SORA puedes escribir en su lugar `profile = "taira"` o `profile = "minamoto"`.
- `[account].public_key` y su clave privada firman las transacciones. Define exactamente uno de los campos `private_key_file` y `private_key`. Un archivo de clave debe ser un archivo normal que solo pueda leer su propietario.

Las claves desconocidas se rechazan. Un ID de cuenta no tiene dominio, así que `[account]` no tiene un campo `domain`.

La cuenta ya debe existir en la cadena. En la red local predeterminada, de esto se encarga el manifiesto de génesis incluido.

## Autenticación básica {#basic-authentication}

La sección opcional `[basic_auth]` añade una cabecera HTTP `Authorization` a las solicitudes del cliente. Los nodos de Iroha no interpretan estas credenciales directamente; úsalas cuando Torii esté detrás de un proxy inverso como Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Configuración de transacciones {#transaction-settings}

El comportamiento de las transacciones se configura en la sección `[transaction]`:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` es la vida útil de la transacción en milisegundos.
- `status_timeout_ms` controla cuánto espera el cliente el estado de la transacción.
- `nonce = true` pide al cliente que incluya un nonce para que las transacciones repetidas produzcan hashes distintos.

Los valores que se muestran son los predeterminados. `time_to_live_ms` debe ser al menos 1000, y `status_timeout_ms` no puede ser mayor que `time_to_live_ms`.

La configuración no indica quién paga las comisiones de las transacciones. Con la CLI, elige el pagador en cada comando que envía una transacción, por ejemplo `--fee-payer authority`.

## Sustituciones mediante variables de entorno {#environment-overrides}

El SDK y la CLI leen estas variables. Una variable definida prevalece sobre el archivo:

| Variable | Campo |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Configuración de la cola de Connect {#connect-queue-settings}

La CLI `iroha` también lee una sección opcional `[connect]` para el estado local de la cola:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

La CLI usa este directorio para examinar y exportar el diagnóstico de la cola de [Iroha Connect](/es/cookbook/wallet-connect.md). El valor predeterminado es `~/.iroha/connect`. La sección pertenece a la CLI: un programa que cargue el mismo archivo con el SDK de Rust debe eliminarla antes.

## Generar configuraciones {#generating-configurations}

Para redes locales desechables es preferible usar Kagami, porque escribe configuraciones de Iroha 3, un génesis y scripts coherentes entre sí, además de un README:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Inicia los nodos con `bash ./localnet/start.sh` y después usa con la CLI el archivo `./localnet/client.toml` generado:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Para una red de equipos separados, `kagami network create` escribe un `client.toml` para la cuenta del operador. Consulta [Claves para el despliegue de la red](/es/guide/configure/keys-for-network-deployment.md).
