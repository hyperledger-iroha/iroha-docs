---
translation_locale: es
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Recarga en caliente de Iroha en un contenedor Docker {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Usa la recarga en caliente solo para depuración local. Para el desarrollo local normal, es preferible volver a compilar la imagen o reiniciar los servicios de Docker Compose generados a partir de un paquete nuevo de Kagami.

Sigue la guía [Lanzar Iroha 3](/es/get-started/launch-iroha.md#docker-kit) para compilar y ejecutar cuatro validadores en Docker con binarios de la misma revisión.

## Reemplazar el binario del nodo {#replace-the-peer-binary}

Compila un binario del daemon para Linux desde el espacio de trabajo original. El destino de compilación debe coincidir con el tipo de CPU y la biblioteca C de la imagen, por ejemplo:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Cópialo en un contenedor de nodo en ejecución y después reinicia ese contenedor:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Todos los nodos deben ejecutar la misma revisión de Iroha. Los nodos con un protocolo o una política de ejecución diferentes se niegan a conectarse entre sí.

Usa `docker ps` para confirmar el nombre del contenedor. En los servicios generados, los contenedores de los nodos se definen en `./docker-compose.yml`.

## Volver a confirmar el génesis en una red desechable {#recommit-genesis-in-a-disposable-network}

Un nodo confirma el génesis solo cuando su almacenamiento está vacío. En una red desechable de Docker, detén los servicios, elimina el paquete anterior junto con su estado, genera un paquete nuevo e inicia de nuevo:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Esto elimina el libro mayor de la red anterior. Conserva el archivo de Compose fuera del directorio del paquete, como se muestra. `kagami docker` solo admite validadores BLS-normal, que es la opción predeterminada de `localnet generate`.

No sustituyas el génesis en una red cuyo estado deba conservarse.

## Usar una configuración personalizada {#use-custom-configuration}

La configuración de los nodos es TOML. El paquete generado contiene un archivo por nodo, de `peer0.toml` a `peer3.toml`. El archivo de Compose incorpora cada uno de ellos junto con su hash y monta las claves y el estado del nodo desde `./localnet/nodes/`.

Para cambiar un ajuste, edita el archivo del nodo en `./localnet`, vuelve a ejecutar `kagami docker` con `--force` e inicia de nuevo los servicios. No edites la copia que está dentro de un contenedor. Mantén juntos los archivos generados: un nodo rechaza una configuración que no coincida con su génesis firmado.
