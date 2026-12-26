---
translation_locale: es
translation_source: /help/configuration-issues.md
translation_source_hash: cb154dd5cee18394a0f19bd611cce65f460366bcc8b0f92c46e1dfa3ea9267c0
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Solución de problemas de configuración {#troubleshooting-configuration-issues}

Esta sección ofrece consejos para solucionar problemas de configuración de Iroha 3. Asegúrate primero de haber [comprobado las claves](./overview.md#check-the-keys), ya que son la causa más habitual de problemas en Iroha.

Si el problema que tienes no se describe aquí, ponte en contacto con nosotros por [Telegram](https://t.me/hyperledgeriroha).

## Génesis obsoleto en una configuración de Docker Compose {#outdated-genesis-on-a-docker-compose-setup}

Cuando usas la versión de Iroha para Docker Compose, puede ocurrir que uno de los contenedores de los nodos falle con el error `Error occurred while reading genesis block` o `Signed genesis policy mismatch`. Esto suele significar que el nodo, el archivo de génesis firmado y la configuración generada proceden de revisiones distintas de Iroha o de ejecuciones distintas de Kagami.

Comprueba el fallo con estos pasos:

1. Usa `docker ps` para comprobar los contenedores actuales. Según el perfil generado, normalmente verás contenedores `hyperledger/iroha:dev`. El perfil predeterminado de Docker Compose contiene cuatro contenedores de nodo, aunque tu `docker-compose.yml` generado puede ser distinto.

2. Consulta los registros y busca uno de estos errores. Si iniciaste Iroha en modo daemon con `docker compose up -d`, usa el comando `docker compose logs`.

La forma de resolver un problema así depende del uso que hagas de Iroha. Si es una demostración básica y no necesitas conservar los datos de los nodos, detén el conjunto de contenedores, elimina el paquete antiguo junto con su estado y genera uno que corresponda con Kagami. Compila la imagen y Kagami desde la misma revisión de Iroha:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

Después, reinicia y usa el archivo `./localnet/client.toml` regenerado.

Si necesitas conservar el libro mayor, no toques los archivos de génesis. Vuelve a colocar exactamente los mismos `genesis.signed.nrt`, `genesis.expected_hash` y configuración del nodo con los que se creó la red, e inicia el nodo de nuevo. No elimines su directorio `state`.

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
