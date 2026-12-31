---
translation_locale: es
translation_source: /guide/security/security-principles.md
translation_source_hash: 20139011c663a0bca6f9e486ef81f698370c34f8f02319317805b0d1dfb049c7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Principios de seguridad {#security-principles}

Un libro mayor de Iroha verifica las instrucciones firmadas y aplica los permisos. No protege las claves privadas, los hosts, las aplicaciones, los equipos de los operadores ni los procedimientos de gobernanza. El despliegue debe proteger esos sistemas.

Usa estos principios al diseñar y operar una red de Iroha.

## Tratar la autoridad como un límite de seguridad {#treat-authority-as-a-security-boundary}

- Una persona o un proceso que controla una clave privada puede actuar con la autoridad asignada a esa clave.
- Asigna una autoridad distinta a cada entorno y a cada rol operativo.
- Mantén las claves de producción y las de recuperación separadas de las credenciales habituales de desarrollo y prueba.
- Registra quién es el propietario de cada autoridad, dónde se guarda su firmante y cómo se puede sustituir o revocar.

Consulta [Criptografía de clave pública](./public-key-cryptography.md) y [Almacenamiento de claves criptográficas](./storing-cryptographic-keys.md).

## Aplicar el mínimo privilegio {#apply-least-privilege}

- Concede solo los permisos de Iroha, el acceso a los hosts y el acceso a la red que necesite cada rol.
- Separa la firma habitual de transacciones de la autoridad de gobernanza, despliegue y recuperación.
- Exige una aprobación independiente para los cambios que puedan afectar a la composición del conjunto de validadores, a los permisos privilegiados o a los activos de alto valor.
- Revisa los accesos después de cada cambio de rol y retira los que ya no sean necesarios.

## Usar capas de protección {#use-layers-of-protection}

- Protege los firmantes, las aplicaciones, los sistemas operativos, las redes y el acceso físico. No dependas de un único control.
- Expón solo las rutas de Torii, de los nodos, de supervisión y de aplicación que necesite el despliegue.
- Usa canales autenticados y cifrados para el acceso administrativo y los datos sensibles.
- Mantén los sistemas al día con los parches y desactiva los servicios que el despliegue no use.
- No dejes secretos en el control de versiones, líneas de comandos, registros, tíquets, chats ni documentación pública.

## Hacer que los despliegues se puedan revisar {#make-deployments-reviewable}

- Mantén en el control de versiones la configuración que no sea secreta y la automatización del despliegue.
- Revisa los cambios en los binarios, la configuración, el material del génesis, la composición del conjunto de validadores, los permisos y las rutas públicas.
- Verifica los artefactos de cada versión antes del despliegue. Registra las versiones y los hashes aprobados.
- Prueba la combinación exacta de binario y configuración que se ejecutará en producción.
- Conserva el comportamiento determinista de la red. La aceleración por hardware no debe cambiar los resultados visibles para los nodos.

## Supervisar y conservar la evidencia {#monitor-and-preserve-evidence}

- Supervisa el estado de los nodos, el avance del consenso, los cambios de permisos, las instrucciones privilegiadas, los fallos de autenticación y los cambios de configuración inesperados.
- Envía las alertas importantes a un sistema que no dependa del host afectado.
- Conserva los registros pertinentes, las referencias del libro mayor, las instantáneas de la configuración y los hashes de las transacciones con marcas de tiempo fiables.
- Trata la falta de datos de supervisión como un problema operativo que hay que investigar.

## Preparar la recuperación antes del lanzamiento {#prepare-recovery-before-launch}

- Define quién puede declarar un incidente y quién puede aprobar las acciones de recuperación.
- Prueba los procedimientos de copia de seguridad, restauración, sustitución de claves, revocación de permisos y recuperación de nodos.
- Mantén disponibles durante un incidente los artefactos de versión de confianza, la configuración, los registros del génesis y los inventarios.
- Restablece primero las lecturas y la supervisión. Reanuda las escrituras solo cuando la red recuperada y las aplicaciones que dependen de ella superen sus comprobaciones.
- Revisa cada incidente y actualiza los controles, la automatización y los simulacros.

::: warning

Las acciones en el libro mayor pueden ser irreversibles. Usa procedimientos revisados de antemano y obtén las aprobaciones necesarias antes de enviar una transacción de recuperación o de gobernanza.

:::

Continúa con [Seguridad operativa](./operational-security.md) y [Preparación para el lanzamiento](../best-practices/release-readiness.md).
