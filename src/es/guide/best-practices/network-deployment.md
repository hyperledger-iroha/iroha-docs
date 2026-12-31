---
translation_locale: es
translation_source: /guide/best-practices/network-deployment.md
translation_source_hash: 580adfdf88155afca4bf11522f21ad785ff4053e8f0c853b6898b707246c8e11
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Despliegue de la red {#network-deployment}

Trata una red de Iroha como un sistema coordinado. Todos los validadores deben usar el mismo génesis firmado y el mismo `network.toml` compartido. Un nodo se niega a iniciarse cuando un ajuste de consenso de su configuración difiere del génesis firmado.

## Separación de entornos {#environment-separation}

- Mantén paquetes de configuración distintos para desarrollo local, red de pruebas compartida, preproducción y producción.
- Genera claves nuevas para cada entorno que no sea desechable. No reutilices en producción material de claves de una red local ni de Taira.
- Mantén juntos, como un artefacto de versión con control de versiones, la configuración de los nodos, la configuración del cliente, el génesis firmado, los scripts y las notas de despliegue.
- Guarda las claves privadas fuera de los repositorios y de las plantillas de despliegue.

Consulta [Claves para el despliegue de la red](/es/guide/configure/keys-for-network-deployment.md).

## Génesis y topología {#genesis-and-topology}

- Ejecuta `kagami node init` en cada host de validador y recopila solo las líneas de validador que muestra. `kagami network create` comprueba sus pruebas de posesión y escribe los archivos que comparten todos los nodos. Las claves privadas nunca salen de sus hosts.
- Usa `3f + 1` validadores. Cuatro es el mínimo y tolera un validador defectuoso.
- Elige los validadores y los ajustes de consenso antes del lanzamiento. En una red con permisos, el génesis fija los validadores.
- Separa los validadores de los observadores al planificar la capacidad. Los observadores no votan ni proponen, pero también consumen almacenamiento, sincronización de bloques y ancho de banda de red.
- No cuentes con reemplazar el génesis en una red activa. Un génesis firmado distinto crea una red distinta.

Sigue la [guía de inicio con cuatro validadores](/es/get-started/launch-iroha.md) para iniciar la red con Docker y comprobar cómo se recupera tras detener un validador.

Consulta [Génesis](/es/reference/genesis.md), [Gestión de nodos](/es/guide/configure/peer-management.md) y [Rendimiento y métricas](/es/guide/advanced/metrics.md#node-count-and-quorum).

## Torii y acceso a la red {#torii-and-network-access}

- Coloca Torii detrás de un proxy inverso o un firewall cuando se exponga fuera del host o de la red privada.
- Termina TLS y aplica autenticación básica, limitación de solicitudes y controles del tamaño de las solicitudes en el borde cuando el despliegue lo requiera. La CLI y el cliente de Rust envían las credenciales de autenticación básica de `[basic_auth]` en `client.toml`.
- Publica solo los endpoints que necesite el entorno. Las rutas de operador y de telemetría deberían estar más restringidas que las rutas públicas de solo lectura. `/status` y `/metrics` no necesitan firma, así que restríngelas en el borde.
- Vincula las direcciones de escucha a interfaces locales del host cuando los nodos no deban aceptar tráfico remoto directamente.

Consulta [Endpoints de Torii](/es/reference/torii-endpoints.md) y [Redes privadas virtuales](/es/guide/security/vpn.md).

## Consenso y capacidad {#consensus-and-capacity}

- Haz mediciones del despliegue antes de elegir la cadencia de bloques. El génesis firmado fija la cadencia, así que pruébala en una red con el mismo número de validadores y el mismo retardo de red.
- Conserva el valor predeterminado de `sumeragi.view_timeout_base_ms` salvo que las mediciones muestren que es demasiado corto. Es local de cada nodo y no cambia la cadencia de bloques.
- Observa la tendencia de la cola, no solo muestras cortas del rendimiento. Una cola que crece con una carga constante significa que la red está sobrecargada.
- Registra los parámetros efectivos de Sumeragi, el perfil de telemetría, el número de validadores, el RTT de la red, la forma de la carga de trabajo y los detalles del hardware en cada prueba de rendimiento.
- Cambia cada vez un solo límite acotado, de cola o de recuperación de cargas útiles, y conserva las evidencias de latencia, tráfico, memoria y contrapresión de antes y después.

Consulta [Rendimiento y métricas](/es/guide/advanced/metrics.md).

## Hardware físico y gestión de procesos {#bare-metal-and-process-management}

- Mantén separados el `config.toml`, el directorio de datos y los puertos de cada nodo. El directorio de datos contiene las claves del nodo en `secrets/` y su libro mayor en `state/`.
- Ejecuta `iroha3d --config <file> --check-config` antes de cada inicio con un binario o una configuración modificados.
- Usa gestores de procesos como systemd con políticas explícitas de reinicio, registro y recursos.
- Conserva el README y los comandos de inicio generados en los paquetes de red local de Kagami cuando traslades una topología de prueba a hosts gestionados.

Consulta [Ejecutar Iroha en hardware físico](/es/guide/advanced/running-iroha-on-bare-metal.md).
