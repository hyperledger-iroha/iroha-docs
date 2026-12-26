---
translation_locale: es
translation_source: /guide/security/operational-security.md
translation_source_hash: 042673aca63962b4b3f91e59c29bc5030ada7d63f082991899951301cb1f6887
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Seguridad operativa {#operational-security}

La seguridad operativa protege a las personas, los hosts, las credenciales y los procedimientos que rodean un despliegue de Iroha. El libro mayor registra los cambios de estado aceptados. Los operadores deben proteger por separado sus estaciones de trabajo, sus claves de firma y su proceso de respuesta a incidentes.

Usa los controles siguientes como base mínima del despliegue. Ajústalos al valor en riesgo y a los requisitos de tu organización.

## Establecer una línea base operativa {#establish-an-operational-baseline}

- Mantén un inventario de los hosts de validadores, las identidades de los nodos, las cuentas autoridad, los dispositivos de firma, los endpoints públicos y las personas responsables.
- Usa credenciales separadas para desarrollo, pruebas y producción. Asigna cada firmante, token de portador y clave privada a un solo entorno.
- Mantén la configuración y la automatización del despliegue en un control de versiones que permita revisarlas. Inyecta los secretos en tiempo de ejecución desde un almacén de secretos o un dispositivo de firma aprobados.
- Registra los hashes o las firmas esperados de los artefactos publicados. Verifícalos antes del despliegue. Limita quién puede sustituir los binarios, el material del génesis, la configuración o las definiciones de los servicios.
- Aplica el principio de mínimo privilegio a las cuentas del sistema operativo, los permisos de Iroha y la administración de la red. Concede a cada rol solo las atribuciones que necesita su trabajo.
- Prueba los procedimientos de copia de seguridad, restauración, sustitución de claves y recuperación de nodos antes del lanzamiento a producción.

Revisa [Principios de seguridad](./security-principles.md) y [Preparación para el lanzamiento](../best-practices/release-readiness.md) cuando definas esa base.

## Proteger las claves y los firmantes {#protect-keys-and-signers}

- Mantén las claves privadas, el material de semillas, los tokens de portador, las cabeceras de autorización y los secretos de recuperación fuera del control de versiones, los sistemas de seguimiento de incidencias, las transcripciones de chat, las capturas de pantalla y la documentación pública.
- Usa firma respaldada por hardware o aislada para las autoridades de alto valor. Mantén el material de claves sin procesar fuera de los navegadores y de los procesos de aplicación de uso general cuando un cliente pueda delegar la firma.
- Usa autoridades separadas para las transacciones habituales, la gobernanza, el despliegue y la recuperación.
- Cifra el almacenamiento de secretos y sus copias de seguridad. Aplica a la copia de seguridad de una clave privada los mismos controles de acceso que a la clave en uso.
- Mantén un procedimiento probado de sustitución o revocación. Sustituye una clave cuando lo exija la política o cuando sospeches que ha quedado expuesta.
- Exige una revisión independiente de los cambios en la composición de los validadores, los roles privilegiados o los activos de alto valor.

Consulta [Generar claves criptográficas](./generating-cryptographic-keys.md) y [Almacenamiento de claves criptográficas](./storing-cryptographic-keys.md) para obtener orientación específica sobre las claves.

## Reforzar los nodos y el acceso de los operadores {#harden-nodes-and-operator-access}

- Ejecuta los nodos y las herramientas de operador en sistemas actualizados que el proveedor mantenga actualmente. Deshabilita los servicios innecesarios.
- Da acceso administrativo a operadores identificados por su nombre solo mediante canales cifrados y auditados.
- Coloca las interfaces no públicas en una red privada o una [VPN](./vpn.md).
- Expón solo las rutas de Torii, de supervisión y de aplicación que necesite el despliegue.
- Protege cada entrada pública con límites de solicitudes y una seguridad de transporte adecuada al entorno.
- Protege los archivos de configuración y las credenciales de los servicios con permisos de archivo restrictivos. Mantén los secretos fuera de las líneas de comandos, las listas de procesos y el historial del shell.
- Separa las funciones de validador, cliente, supervisión y copia de seguridad cuando el modelo de riesgo exija un control independiente.
- Sincroniza la hora con fuentes de confianza. Conserva suficientes registros del sistema, de los servicios y de la red para poder investigar.

## Proteger el navegador y los flujos de trabajo administrativos {#secure-browser-and-admin-workflows}

Para un operador que usa una interfaz web:

- Usa un navegador totalmente actualizado que el proveedor mantenga actualmente, en una estación de trabajo administrada.
- Usa un perfil o un dispositivo de operador específico, solo con las extensiones necesarias.
- Verifica el origen y el certificado antes de aprobar una solicitud.
- Trata como incidentes los dominios que imitan a otros, las redirecciones inesperadas y las solicitudes de material de claves sin procesar.
- Bloquea en la sesión activa del operador los sitios y las extensiones que no tengan relación con ella.
- Usa sesiones de corta duración. Exige una nueva autenticación para las acciones privilegiadas.
- Muestra al firmante los detalles de la transacción. El operador debe poder verificar la autoridad, la red, las instrucciones, los activos y las comisiones antes de aprobarla.

El aislamiento del navegador reduce la exposición. Aun así, los operadores deben revisar las transacciones y usar una firma segura.

## Supervisar y responder {#monitor-and-respond}

Supervisa estas señales:

- cambios en la composición de los validadores y los nodos
- fallos de autorización repetidos o instrucciones privilegiadas inusuales
- cambios inesperados de software, configuración o rutas
- fallos de firma, de consulta y de transacción fuera de los valores normales
- agotamiento de recursos, consenso detenido o pérdida de nodos esperados
- cambios de activos, permisos y cuentas que coincidan con las reglas de fraude

Envía las alertas a un canal independiente del host afectado. Conserva los registros pertinentes, las instantáneas de configuración, los eventos del libro mayor y los hashes de las transacciones con marcas de tiempo. Consulta [Supervisión del fraude](./fraud-monitoring.md) y [Rendimiento y métricas](../advanced/metrics.md).

## Plan de recuperación {#recovery-plan}

Prepara el plan de recuperación antes del lanzamiento a producción. El plan de recuperación debe identificar:

- quién puede declarar y coordinar un incidente
- cómo contactar con los validadores, los operadores de infraestructura, los propietarios de las aplicaciones y los usuarios afectados
- qué autoridades pueden revocar permisos, sustituir claves o cambiar la composición de los nodos
- dónde se guardan los binarios de confianza, la configuración, los registros del génesis, las copias de seguridad y los inventarios de claves
- cómo validar la red y las aplicaciones dependientes después de la recuperación

Cuando se produzca un incidente:

1. Aísla el host, la credencial, la ruta o la autoridad afectados. Preserva las evidencias.
2. Conserva los registros y las referencias del libro mayor. Anota cada acción de recuperación.
3. Revoca o sustituye las credenciales y los permisos expuestos mediante el proceso de gobernanza aprobado.
4. Restaura el software y la configuración a partir de artefactos verificados.
5. Confirma la composición de los nodos, la salud del consenso, las rutas públicas, la supervisión y las lecturas de las aplicaciones. Reanuda las escrituras solo cuando se superen estas comprobaciones.
6. Documenta la causa raíz. Actualiza los controles, la automatización y los simulacros.

::: warning

Sigue procedimientos revisados de antemano para las acciones irreversibles en el libro mayor. Exige las aprobaciones adecuadas a la autoridad y los activos afectados.

:::
