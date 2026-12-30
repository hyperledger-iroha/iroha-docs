---
translation_locale: es
translation_source: /help/configuration-issues.md
translation_source_hash: 18ffd0066b86c3c576516c95d4aac9016bf0527e4ba21aee1cba9e779847e744
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Solución de problemas de configuración {#troubleshooting-configuration-issues}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Deja que el daemon compruebe primero la configuración. Informa del primer problema y no inicia el nodo:

```bash
iroha3d --config node/config.toml --check-config
```

Valida la configuración resuelta y el material del génesis disponible, y termina sin abrir sockets de red. El daemon imprime `Ready` cuando la configuración y el génesis son válidos, o `Pending` cuando la configuración es válida pero el bloque génesis no está disponible localmente. Como en un inicio real, si falta una identidad de transporte de SoraNet o de streaming, se crea primero.

[Comprobar las claves](./overview.md#check-the-keys)

Una cadena inactiva no produce bloques vacíos. Si hay trabajo en cola, compruebe la carga, los relojes y la conectividad de los validadores. Se aplica el plazo más corto entre la vigencia firmada y el límite de la cola. La espera del cliente puede terminar antes. Consulte el hash original antes de volver a intentarlo.

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## Génesis obsoleto en una configuración de Docker Compose {#outdated-genesis-on-a-docker-compose-setup}

Cuando usas la versión de Iroha para Docker Compose, puede ocurrir que uno de los contenedores de los nodos falle con el error `Error occurred while reading genesis block` o `Signed genesis policy mismatch`. Esto suele significar que el nodo, el archivo de génesis firmado y la configuración generada proceden de revisiones distintas de Iroha o de ejecuciones distintas de Kagami.

Comprueba el fallo con estos pasos:

1. Usa `docker ps` para comprobar los contenedores actuales. Según el perfil generado, normalmente verás contenedores `hyperledger/iroha:dev`. El perfil predeterminado de Docker Compose contiene cuatro contenedores de nodo, aunque tu `docker-compose.yml` generado puede ser distinto.

2. Consulta los registros y busca uno de estos errores. Si iniciaste Iroha en modo daemon con `docker compose up -d`, usa el comando `docker compose logs`.

La forma de resolver un problema así depende del uso que hagas de Iroha. Si es una demostración básica y no necesitas conservar los datos de los nodos, detén el conjunto de contenedores, elimina el paquete antiguo junto con su estado y genera uno que corresponda con Kagami. Compila la imagen y Kagami desde la misma revisión de Iroha:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

Después, reinicia y usa el archivo `./localnet/client.toml` regenerado.

Si necesitas conservar el libro mayor, no toques los archivos de génesis. Vuelve a colocar exactamente los mismos `genesis.signed.nrt`, `genesis.expected_hash` y configuración del nodo con los que se creó la red, e inicia el nodo de nuevo. No elimines su directorio `state`.

Sigue la guía [Lanzar Iroha 3](/es/get-started/launch-iroha.md#docker-kit) para compilar y ejecutar cuatro validadores en Docker con binarios de la misma revisión.

Desde el directorio del kit, ejecuta `python3 poc.py logs` para consultar los registros de los validadores.

Usa `python3 poc.py down` y `python3 poc.py up` para reiniciar la misma red. Conserva `state/` junto con sus cuatro volúmenes de Docker.

::: info

No puedes sustituir el génesis en una red en funcionamiento. Un génesis firmado distinto crea una red distinta.

:::

## Discrepancia de la política del génesis firmado {#signed-genesis-policy-mismatch}

Este error significa que un ajuste de consenso del archivo de nodo difiere del valor del génesis firmado. Pregunta al nodo cuál es:

```bash
iroha3d --config node/config.toml --check-config
```

Si `nexus-amx-context.v1.bin` está junto al archivo de génesis firmado, el informe indica cada campo de `nexus` que difiere. Restaura el `network.toml` compartido que venía con la red. Si el informe no indica ningún campo de `nexus`, comprueba `chain`, `gov` y `oracle`.

## Parámetros desconocidos {#unknown-parameters}

`iroha3d` rechaza las claves que no conoce. Corrige la grafía o elimina la clave. Para ver qué archivo proporcionó cada valor, añade `--trace-config`.

## Formato multihash de claves privadas y públicas {#multihash-format-of-private-and-public-keys}

Si miras la [configuración del cliente](/es/guide/configure/client-configuration.md), verás que las claves se indican allí en [formato multihash](https://github.com/multiformats/multihash).

Copia una clave exactamente como la imprimió Kagami o la CLI. Los primeros caracteres indican el algoritmo y la longitud de la clave, así que no los elimines:

| Prefijo | Algoritmo de clave pública |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

Estos son los errores más comunes:

- **Decodificar la cadena por tu cuenta.** Pasa el texto al analizador de claves del SDK. Los dígitos hexadecimales que siguen al prefijo son la clave sin procesar, pero el analizador necesita el prefijo.
- **Confundir las dos claves.** Una clave privada tiene un prefijo distinto del de la clave pública del mismo algoritmo.
- **Usar claves que no se corresponden.** Los clientes y los nodos comparan las dos claves al cargar la configuración y no se inician si no coinciden.

Un analizador acepta cualquier clave bien formada. No puede avisarte de que una clave pertenece a otra cuenta. Si las claves se cargan pero las transacciones se rechazan, comprueba que la cuenta esté registrada en esta red.
