---
translation_locale: es
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ejecutar Iroha en hardware físico {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Usa este procedimiento cuando quieras ejecutar los nodos directamente en los hosts en lugar de hacerlo mediante Docker Compose. Kagami genera un génesis, configuraciones de nodo y una configuración del cliente coherentes entre sí, además de scripts de inicio y detención.

## 1. Compilar los binarios {#_1-build-the-binaries}

Desde el espacio de trabajo original de Iroha:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Esto genera:

- `target/release/iroha3d` para el daemon del nodo
- `target/release/iroha` para la CLI
- `target/release/kagami` para generar claves, el génesis, redes locales y redes

## 2. Generar una red local {#_2-generate-a-local-network}

Genera una red local de Iroha 3 con cuatro nodos:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

El directorio de salida debe ser nuevo o estar vacío. Después contiene los archivos generados `genesis.json` y `genesis.signed.nrt`, un archivo `peerN.toml` por nodo, `client.toml`, scripts auxiliares y un `README.md` generado con los comandos exactos para ese paquete. Las claves y el estado de cada nodo están en `nodes/peerN/`.

El nodo `0` atiende Torii en el puerto 8080 y P2P en el puerto 1337. Cada nodo posterior usa el puerto siguiente. Usa `--base-api-port` y `--base-p2p-port` para cambiarlos.

::: tip

`kagami localnet up` crea e inicia una red de cuatro validadores que Kagami administra por ti. Conserva el libro mayor entre ejecuciones. Usa `kagami localnet status`, `logs` y `down` para operarla, y `kagami localnet reset <NAME>` para retirarla.

:::

## 3. Iniciar los nodos {#_3-start-peers}

Para una red local desechable generada, usa el script generado:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Define `IROHAD_BIN` para elegir el binario `iroha3d` que inicia el script. Cada nodo escribe su registro en `peerN.log`.

Si necesitas integrar cada nodo en un gestor de procesos como systemd, inicia cada uno con `iroha3d --config <file>`. Mantén separados el archivo de configuración, las claves privadas, el directorio de almacenamiento y los puertos de cada nodo.

## 4. Operar la red {#_4-operate-the-network}

Usa la configuración de cliente generada:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Detén la red local generada con:

```bash
bash ./localnet/stop.sh
```

## 5. Ejecutar nodos en hosts separados {#_5-run-peers-on-separate-hosts}

Una red local guarda todas las claves en una sola máquina, así que úsala solo para desarrollo. Para hosts separados, ejecuta `kagami node init` en cada uno y `kagami network create` una sola vez. Ninguna clave privada sale de su host. Sigue [Crear los primeros validadores](/es/guide/configure/peer-management.md#create-the-first-validators).

El primer inicio de una red nueva necesita una opción adicional:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

No incluyas esa opción en la unidad de systemd. Todos los inicios posteriores usan solo:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Notas para producción {#_6-production-notes}

- Genera claves privadas nuevas para producción y guárdalas fuera del repositorio.
- Proporciona a todos los nodos el mismo `network.toml` y el mismo archivo de génesis firmado, para que coincidan en los validadores y en sus pruebas de posesión.
- Ejecuta `iroha3d --config <file> --check-config` antes de cada inicio con un archivo modificado.
- Excluye de las copias de seguridad los registros de seguridad del consenso (`kura-sumeragi-records` en el directorio de estado). Un registro antiguo restaurado podría permitir que un validador votara dos veces.
- Vincula las direcciones de escucha a interfaces locales del host solo cuando el nodo no deba ser accesible desde otras máquinas.
- Usa un proxy inverso o un firewall para la exposición de Torii, la autenticación básica, TLS y la limitación de solicitudes.
- No edites el génesis ni la lista de validadores en un solo nodo. Son fijos durante toda la vida de la red.

Para el desarrollo local en contenedores, usa el flujo de Docker Compose de [Iniciar Iroha 3](../../get-started/launch-iroha.md).
