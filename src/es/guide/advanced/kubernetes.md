---
translation_locale: es
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ejecutar Iroha en Kubernetes {#run-iroha-on-kubernetes}

Esta guía pone en marcha una red de cuatro validadores en Kubernetes. Cada validador tiene su propio StatefulSet, su volumen, sus claves y su nombre de red.

Necesitas:

- un clúster con una StorageClass que proporcione volúmenes persistentes
- `kubectl`, y los binarios `kagami` e `iroha` en tu propia máquina
- una imagen que contenga `iroha3d` de la misma compilación que `kagami`. Haz referencia a ella por su digest, para que una etiqueta que cambia de imagen no pueda cambiar un validador

Si solo quieres probar Iroha, usa una [red local](/es/get-started/launch-iroha.md). No necesita ningún clúster.

## Qué es diferente en Kubernetes {#what-is-different-on-kubernetes}

Un validador no es un servicio sin estado. Estas reglas explican los manifiestos que aparecen más abajo:

| Regla | Motivo |
| --- | --- |
| Un StatefulSet con una sola réplica para cada validador | Cada validador tiene su propia clave. Un StatefulSet nunca inicia un segundo pod antes de que el primero haya desaparecido |
| No escales nunca un validador a más de una réplica | Dos pods con la misma clave pueden firmar dos votos en conflicto |
| No fuerces nunca la eliminación de un pod en un nodo del clúster que no responde | El pod antiguo puede seguir en ejecución con la misma clave |
| Copia los archivos al volumen antes del inicio | Kubernetes monta los Secrets y los ConfigMaps como enlaces simbólicos. `iroha3d` rechaza un archivo de nodo o una clave privada que sea un enlace simbólico |
| No definas `fsGroup` | Permite que un grupo escriba en el volumen. `iroha3d` rechaza una clave privada en un directorio así |
| Publica las direcciones de los pods que no están listos | Los validadores deben encontrarse entre sí, incluso mientras algunos de ellos se inician o se sincronizan |

Más réplicas no hacen que una red sea más rápida. Para cambiar el número de validadores, necesitas una red nueva o, en una red NPoS, una elección. Consulta [Gestión de nodos](/es/guide/configure/peer-management.md).

## 1. Crear las claves y el génesis {#_1-create-the-keys-and-genesis}

Ejecuta estos comandos en tu propia máquina. La dirección pública de un validador es el nombre DNS que tendrá su Service. Torii debe aceptar conexiones de otros pods, así que escucha en todas las interfaces:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Cada comando muestra una línea `validator:` que solo contiene valores públicos. Crea la red a partir de las cuatro líneas:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Coloca los archivos de red junto al archivo propio de cada nodo y comprueba el resultado. Para la comprobación, necesitas en tu máquina `iroha3d` de la misma compilación:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

En producción, cada organización ejecuta `kagami node init` por su cuenta y envía solo su línea `validator:`. Así, sus claves nunca salen de su propio clúster.

## 2. Cargar los archivos en el clúster {#_2-load-the-files-into-the-cluster}

Crea un Secret para cada validador y un ConfigMap para sus archivos públicos. La función `load_files` también sustituye un ConfigMap existente, así que puedes volver a llamarla después de un cambio:

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Un Secret solo es tan privado como lo sea tu clúster. Activa el cifrado en reposo y limita quién puede leer los Secrets y ejecutar comandos en el espacio de nombres. Para una protección mayor, deja que un gestor de secretos entregue los mismos archivos.

Los directorios `nodes` y `network` contienen claves privadas, también en `network/client.toml` y `network/secrets`. No los añadas al control de versiones y carga en el clúster solo los archivos indicados arriba.

:::

## 3. Añadir los scripts de inicio {#_3-add-the-start-scripts}

`prepare.sh` se ejecuta antes que el nodo. Copia los archivos al volumen con el propietario y el modo de permisos que exige `iroha3d`. `start.sh` inicia el nodo.

Guarda este archivo como `scripts.yaml`:

<<< @/public/examples/kubernetes/scripts.yaml

Los scripts tratan el primer inicio con cuidado. Un validador nuevo debe declarar que su clave nunca ha firmado nada. Un validador que ha perdido su volumen no debe declararlo, porque su clave puede haber firmado votos antes. Los scripts no pueden ver la diferencia, así que un pod con un volumen vacío espera hasta que tomes una decisión.

## 4. Añadir los validadores {#_4-add-the-validators}

Guarda este archivo como `validator.yaml`. Es una plantilla para un validador:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` se ejecuta como root porque solo root puede asignar los archivos al usuario del nodo. El propio nodo se ejecuta como el usuario 1001, sin privilegios adicionales. Un espacio de nombres que aplica el nivel `restricted` de Pod Security rechaza este contenedor de inicialización. Usa el nivel `baseline`.

Aplica los scripts y los cuatro validadores:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Iniciar la red por primera vez {#_5-start-the-network-for-the-first-time}

Ahora todos los pods esperan en el contenedor `prepare`:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

Esta es una red nueva, así que ninguna clave ha firmado nada. Crea el token de primer inicio de cada validador:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

El script de inicio usa el token una vez y lo elimina. Espera hasta que todos los validadores estén listos:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Comprobar la red {#_6-check-the-network}

Redirige el puerto de Torii de un validador a tu máquina:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

En otra terminal, lee su estado:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

Repite el comando hasta que `peers` sea `3`: este validador está entonces conectado a los otros tres. Las conexiones pueden tardar unos segundos. Después, envía una primera transacción con el cliente que ha creado `kagami network create`:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Sondas {#probes}

| Sonda | Ruta | Significado |
| --- | --- | --- |
| Arranque (startup), actividad (liveness) | `/livez` | El proceso responde. No dice nada sobre el consenso |
| Disponibilidad (readiness) | `/readyz` | El proceso de consenso del propio nodo está en funcionamiento. De lo contrario, responde `503`, y el registro del nodo muestra el motivo |

No uses `/readyz` como sonda de actividad (liveness). Un nodo que se está iniciando o sincronizando no está listo durante un tiempo, y Kubernetes lo reiniciaría antes de que pudiera terminar.

`Ready` no significa que la red avance. Si dos de los cuatro validadores están fuera de servicio, los otros dos siguen respondiendo `Ready`, pero no se aplica ninguna transacción. Vigila también `blocks` en `/status`.

## Dar acceso a las aplicaciones {#give-applications-access}

No envíes tráfico público a los validadores. Ejecuta uno o más observadores para ese tráfico:

1. Crea los archivos del observador con `kagami node init` y copia los archivos de red como se indica arriba.
2. Define `role = "observer"` en la tabla `[sumeragi]` de su `config.toml` y haz que los validadores lo acepten. [Añadir un observador](/es/guide/configure/peer-management.md#add-an-observer) explica ambas cosas.
3. Crea los mismos objetos que para un validador. Un observador no vota nunca, así que crea el token `sumeragi-reanchor` en lugar de `sumeragi-first-boot`.
4. Dirige un Ingress o un balanceador de carga con TLS al puerto 8080 del observador.

Permite el puerto 1337 solo entre los nodos. Una [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) puede imponer esta restricción.

## Validadores en clústeres distintos {#validators-in-different-clusters}

Un nombre que termina en `.svc.cluster.local` funciona solo dentro de un clúster. Si los validadores están en clústeres distintos, asigna a cada uno un nombre o una dirección que sean públicos y estables para el puerto 1337, por ejemplo con un Service de tipo `LoadBalancer`. Usa ese nombre en `--public-address` antes de crear la red.

## Cambiar una red en funcionamiento {#change-a-running-network}

Trabaja en un solo validador a la vez. Una red de cuatro sigue disponible con un validador fuera de servicio, pero no con dos. El PodDisruptionBudget de `scripts.yaml` también te protege cuando alguien vacía (drain) un nodo del clúster.

**Cambiar un ajuste.** Edita el archivo, compruébalo, sustituye el ConfigMap y reinicia el pod:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**Actualizar `iroha3d`.** Comprueba primero que la nueva compilación reproduce la cadena. Sigue [Comprobar los archivos antes de una actualización](/es/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade). Después, define la imagen nueva en un solo StatefulSet, espera hasta que el pod esté listo y su altura coincida con la de los demás, y continúa con el siguiente.

**No cambies** los archivos del génesis ni las claves de una red en funcionamiento. Un validador con otro génesis pertenece a otra red.

## Cuando un volumen se pierde o se restaura {#when-a-volume-is-lost-or-restored}

Un volumen vacío hace que el pod vuelva a esperar en `prepare`. No crees ahora el token `sumeragi-first-boot`: la clave ya ha firmado votos.

- **El volumen se ha perdido.** Crea el token de reanclaje. El nodo descarga la cadena y no firma nada hasta que los validadores en funcionamiento hayan vuelto a registrar su clave:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **Has restaurado una instantánea del volumen.** La instantánea puede contener registros de seguridad de firma antiguos. Crea el token de almacenamiento restaurado antes del primer inicio posterior a la restauración:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  El pod espera una decisión solo si faltan los registros. Escala el StatefulSet a cero antes de restaurar y, para este inicio, asigna a `WAIT_FOR_DECISION` el valor `always` en `validator.yaml`.

Repara como máximo uno de los cuatro validadores a la vez. Consulta [Recuperar un validador](/es/guide/best-practices/operations.md#validator-recovery).

## Solución de problemas {#troubleshooting}

| Qué ves | Qué comprobar |
| --- | --- |
| El pod permanece en `Init:0/1` | Lee el registro de `prepare`. El pod espera tu decisión sobre el primer inicio |
| El registro dice que otros usuarios pueden escribir en un directorio | Elimina `fsGroup` del pod |
| El registro dice que un archivo es un enlace simbólico | El nodo lee directamente un Secret o un ConfigMap montado. Copia primero el archivo, como hace `prepare.sh` |
| Un pod se ejecuta, pero nunca está listo | Lee su registro. Muestra el motivo |
| `peers` se mantiene por debajo de `3` | Comprueba que el nombre DNS de cada Service se resuelve, que el puerto 1337 está abierto entre los pods y que `genesis.expected_hash` es igual en todos los validadores |
| Un validador está listo, pero no vota | No tiene token de primer inicio o ha perdido sus datos. Consulta [Recuperar un validador](/es/guide/best-practices/operations.md#validator-recovery) |

## Páginas relacionadas {#related-pages}

- [Gestión de nodos](/es/guide/configure/peer-management.md)
- [Ejecutar en hardware físico](/es/guide/advanced/running-iroha-on-bare-metal.md)
- [Rendimiento y métricas](/es/guide/advanced/metrics.md)
- [`iroha3d` CLI](/es/reference/iroha3d-cli.md)
