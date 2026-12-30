---
translation_locale: es
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Solución de problemas de despliegue {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

[Mi nodo no produce bloques](./overview.md#no-blocks) · [Manuales de operación](/es/guide/best-practices/operations.md#runbooks)

## Empezar por los artefactos generados {#start-with-generated-artifacts}

En despliegues locales y de prueba, da preferencia a los artefactos generados por Kagami frente a los archivos de nodo escritos a mano:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

El directorio generado contiene las configuraciones de los nodos, el material del génesis, scripts de inicio y un README para la línea de compilación de Iroha 3. Para validadores en máquinas separadas, usa `kagami node init` y `kagami network create`. Consulta [Claves para el despliegue de la red](/es/guide/configure/keys-for-network-deployment.md).

## El nodo no se inicia {#peer-does-not-start}

Deja que el daemon compruebe primero la configuración. Informa del primer problema y no inicia el nodo:

```bash
iroha3d --config ./config.toml --check-config
```

Valida la configuración resuelta y el material del génesis disponible, y termina sin abrir sockets de red. El daemon imprime `Ready` cuando la configuración y el génesis son válidos, o `Pending` cuando la configuración es válida pero el bloque génesis no está disponible localmente. Como en un inicio real, si falta una identidad de transporte de SoraNet o de streaming, se crea primero.

Después, comprueba estos puntos:

- `iroha3d --config <path>` apunta al archivo TOML propio del nodo.
- `public_key` en la configuración del nodo corresponde a la clave privada de `<data_dir>/secrets/validator.key`.
- solo el usuario que ejecuta `iroha3d` puede leer los archivos de `<data_dir>/secrets/`.
- `genesis.public_key` coincide con la clave usada para firmar la transacción génesis, y `genesis.expected_hash_file` indica el archivo de hash que se creó con ella.
- las identidades de los nodos validadores usan claves BLS-Normal o ML-DSA-65, y `trusted_peers_pop` contiene una entrada de prueba de posesión para cada validador. Un observador no tiene entrada.
- la configuración no contiene claves desconocidas.
- los puertos de Torii y P2P no están ya en uso por otro proceso.
- el directorio de almacenamiento de Kura pertenece a la misma cadena y no se copió de otro perfil de red.

Usa la traza de configuración cuando el daemon lea más de una capa TOML:

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## Una red nueva no crea bloques {#new-network-creates-no-blocks}

`blocks` es la altura del libro mayor, `peers` cuenta los nodos conectados y `queue_size` cuenta las transacciones en espera. Los validadores no crean bloques vacíos, así que es normal que la altura no cambie en una red inactiva.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

Si los nodos se conectan pero la altura de bloque se queda en 1, busca `this validator key has no safety record for this chain` en los registros. En el primer inicio de una red nueva, cada validador debe iniciarse una vez con `--sumeragi-assert-fresh-key`:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

El script de inicio y el archivo Compose que genera Kagami incluyen esta opción por ti.

No uses nunca esta opción con un validador que haya perdido sus datos. Un validador así no firma nada hasta que los nodos en ejecución han vuelto a registrar su clave. En un paquete de `kagami localnet generate`, crea el archivo vacío `nodes/peerN/state/sumeragi-reanchor` para iniciar el validador de esta forma una sola vez.

**Verificar**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Usa `/livez` solo para decidir si el proceso responde. Usa `/readyz` para la admisión de tráfico. Responde `Ready`, o `503` con un error `service_unavailable` que no indica el motivo. Si recibes `503`, lee `/status` y el registro del nodo.

[Recuperar un validador](/es/guide/best-practices/operations.md#validator-recovery)

## Docker y Compose {#docker-and-compose}

Genera el archivo de Compose a partir de la salida actual de la red local de Kagami para que los argumentos de la línea de comandos y los archivos de configuración correspondan al código de tu copia de trabajo:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Sigue la guía [Lanzar Iroha 3](/es/get-started/launch-iroha.md#docker-kit) para compilar y ejecutar cuatro validadores en Docker con binarios de la misma revisión.

Desde el directorio del kit, ejecuta `python3 poc.py logs` para consultar los registros de los validadores.

Si un despliegue con compose se inicia y después se detiene sin avanzar, busca lo siguiente en los registros del daemon:

- un `chain` que no coincide
- un nodo que usa una transacción o un manifiesto de génesis diferentes
- direcciones P2P anunciadas que solo funcionan dentro de la red de contenedores
- reutilización del estado antiguo de los nodos después de volver a generar el génesis

El archivo Compose generado monta el directorio `nodes/peerN` de cada nodo desde el paquete de la red local. Cuando pruebes un génesis nuevo, detén los contenedores, elimina el paquete entero y vuelve a generar tanto el paquete como el archivo Compose. Un nodo no puede usar un almacenamiento de bloques antiguo con un génesis nuevo.

## Kubernetes {#kubernetes}

[Ejecutar Iroha en Kubernetes](/es/guide/advanced/kubernetes.md) contiene manifiestos e instrucciones completos. Trata cada validador como infraestructura con estado:

- asigna a cada nodo una clave de identidad estable y un volumen persistente estable. Nunca ejecutes dos pods con la misma clave de validador
- expón direcciones P2P que otros nodos puedan resolver desde dentro del clúster
- copia los archivos de configuración, de génesis y de claves al volumen. `iroha3d` rechaza un archivo de nodo o una clave privada que sea un enlace simbólico, y los montajes de Kubernetes son enlaces simbólicos
- aplica todos los cambios del génesis o de la topología de forma deliberada, no como una actualización automática de un config map

Si un pod se reinicia una y otra vez, compara la configuración generada en el pod con el [`peer.template.toml`](/es/reference/peer-config/index.md#template) esperado y comprueba si el nodo está reproduciendo datos antiguos de Kura.

## Perfil de SORA Nexus {#sora-profile}

Los despliegues privados o locales de Iroha 3 que habilitan SoraFS, carriles personalizados o el enrutamiento de varios carriles deben iniciar el daemon estándar con el perfil Sora habilitado. Sin `--sora`, el daemon no se inicia con una configuración así:

```bash
iroha3d --config ./config.toml --sora
```

Usa el mismo perfil en todos los validadores de una misma red. No combines `--sora` con un archivo de nodo que contenga una clave `profile`. Esa clave ya selecciona un perfil integrado completo.

Los validadores de la red pública Taira usan el lanzador dedicado, que impone la cadena y la lista de validadores exactas de Taira, el almacenamiento SoraFS integrado deshabilitado y el perfil del firmante del entorno de ejecución. Valida la configuración generada de Taira antes de iniciarlo:

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

No inicies un validador de la red pública Taira con el `iroha3d` genérico; consulta la [referencia de la CLI de `iroha3d`](/es/reference/iroha3d-cli.md) para ver el perfil que se impone.
