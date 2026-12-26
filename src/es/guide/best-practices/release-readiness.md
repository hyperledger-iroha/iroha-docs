---
translation_locale: es
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 5acf21c5fb677817a8e22382148ff9ebb5bf84eca95ddcae0f05d0e96346f5a7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Preparación para el lanzamiento {#release-readiness}

Antes de promover una aplicación de Iroha o un cambio en la red, demuestra el comportamiento en el entorno más pequeño que pueda poner de manifiesto el riesgo correspondiente y después avanza de forma deliberada por los controles de la red de pruebas compartida y de producción.

## Criterios de paso: red local {#localnet-gate}

- Inicia una red local desechable con la misma línea de Iroha y el número de validadores más parecido que sea práctico.
- Ejecuta pruebas unitarias de los constructores de transacciones, el análisis de consultas, la gestión de rechazos y la carga de la configuración.
- Ejercita los caminos mínimos de lectura y escritura correctas con la misma forma de uso del SDK o de la CLI que la aplicación empleará después.
- Guarda en los artefactos de prueba los hashes de transacción, los estados, los eventos y las lecturas de estado esperados.

Consulta [Iniciar Iroha 3](/es/get-started/launch-iroha.md) y [Tutoriales de los SDK](/es/guide/tutorials/).

## Criterios de paso: red de pruebas compartida {#shared-testnet-gate}

- Usa Taira u otra red de pruebas compartida para ensayar el comportamiento de los endpoints, las comisiones, la financiación de cuentas, la latencia y las operaciones.
- Haz que las escrituras reales en la red de pruebas sean de activación explícita, para que las ejecuciones de prueba normales no dependan de la disponibilidad de la red ni gasten fondos de la red de pruebas.
- Verifica los fondos del firmante, los metadatos del activo de comisión, los permisos de la autoridad y el estado esperado antes de enviar cada transacción de prueba real.
- Espera un estado terminal y después verifica el estado resultante con una consulta de solo lectura.

Consulta [Desarrollar sobre SORA 3: Taira y Minamoto](/es/get-started/sora-nexus-dataspaces.md).

## Criterios de paso: red principal o producción {#mainnet-or-production-gate}

- Usa firmantes, fondos, dominios y rutas de configuración propios de producción. No traslades a producción las claves de la red de pruebas ni los supuestos basados en el faucet.
- Confirma los escenarios necesarios entre SDK con la [Matriz de compatibilidad](/es/reference/compatibility-matrix.md). Fija y prueba por separado la CLI, el binario de los nodos, la configuración y la versión de red exactos que usa el despliegue.
- Revisa los permisos, el patrocinio de comisiones, los límites de solicitudes, la supervisión, el estado de las copias de seguridad y los criterios de reversión antes de la ventana de publicación.
- Exige un plan escrito de transacción o de migración para las escrituras de alto impacto.

## Reversión y recuperación {#rollback-and-recovery}

- Define qué cambios se pueden revertir con un despliegue de código, cuáles requieren una transacción en la cadena y cuáles no se pueden deshacer directamente.
- Para los cambios de datos en la cadena, prepara transacciones compensatorias o scripts de migración antes de la primera escritura en producción.
- Para los cambios en la red, ten disponibles durante la publicación el binario anterior, el paquete de configuración, el génesis firmado y la guía operativa.
- Antes de actualizar un nodo, detenlo y ejecuta el binario nuevo con `--check-config`, `--check-storage` y `--check-replay`. Estas comprobaciones no modifican el libro mayor almacenado.
- Fija un punto de decisión para abortar el despliegue según señales objetivas, como la tasa de rechazo, el crecimiento de la cola, la latencia o el estado de los nodos.

## Lista de verificación final {#final-checklist}

- La configuración es específica del entorno y no contiene secretos exclusivos de las pruebas.
- El comportamiento de los reintentos de transacciones es idempotente o tiene límites explícitos.
- La aplicación puede distinguir entre rechazo, vencimiento, tiempo de espera agotado y fallos de disponibilidad del endpoint.
- La supervisión abarca el rendimiento, la latencia, la profundidad de la cola, los rechazos, los cambios de vista y los eventos de negocio pertinentes.
- Los operadores tienen guías operativas para los modos de fallo previstos.
- La revisión de seguridad ha abarcado la custodia de claves, los permisos, la exposición de la red y la autoridad de la automatización.
