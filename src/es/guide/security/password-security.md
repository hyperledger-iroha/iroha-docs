---
translation_locale: es
translation_source: /guide/security/password-security.md
translation_source_hash: 093be5b91700b9a6f85b45dc873c8c29d90397d5c9e3c842a77bfb03e97b37da
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Seguridad de las contraseñas {#password-security}

Las contraseñas pueden proteger consolas de operador, almacenes de secretos, copias de seguridad y archivos de claves locales. Una contraseña es solo un control más. Úsala junto con una custodia segura de claves, controles de acceso y autenticación multifactor cuando esté disponible.

## Usar contraseñas únicas y generadas {#use-unique-generated-passwords}

- Genera una contraseña distinta para cada cuenta y cada entorno.
- Usa un gestor de contraseñas para crear y guardar contraseñas aleatorias largas.
- Usa una frase de contraseña de varias palabras solo cuando las palabras se elijan al azar de una lista lo bastante grande.
- No incluyas en las contraseñas nombres, fechas, direcciones, citas, patrones de teclado ni fragmentos reutilizados.
- Usa un token generado por el servicio o una clave criptográfica en lugar de una contraseña introducida por una persona cuando el servicio admita ese método.

La longitud y la imprevisibilidad importan más que las sustituciones decorativas. Añadir un símbolo a una palabra previsible no hace que el resultado sea seguro.

## Proteger las cuentas con contraseña {#protect-password-based-accounts}

- Activa la autenticación multifactor resistente al phishing donde esté disponible.
- Aplica limitación de solicitudes, una política de bloqueo y alertas a los fallos de autenticación repetidos.
- Envía contraseñas solo por canales autenticados y cifrados.
- No dejes contraseñas ni códigos de recuperación en registros, líneas de comandos, repositorios de código fuente, archivos de configuración, tíquets ni chats.
- Guarda los verificadores de contraseñas del servidor con una función de hash de contraseñas con sal y uso intensivo de memoria, y con parámetros adecuados para el despliegue.

## Almacenamiento, recuperación y reemplazo {#storage-recovery-and-replacement}

- Usa un gestor de contraseñas auditado, con copias de seguridad cifradas y probadas.
- Guarda los códigos de recuperación separados del dispositivo que recuperan. Una copia en papel, protegida y sin conexión, puede ser adecuada para el material de recuperación.
- Limita el acceso a las exportaciones del gestor de contraseñas y a los soportes de las copias de seguridad.
- Sustituye una contraseña cuando sospeches que ha quedado expuesta, tras una reutilización no autorizada o cuando un evento previsto en la política exija cambiarla.
- Prueba los procedimientos de recuperación de cuentas antes del lanzamiento a producción.

::: warning

Una contraseña que desbloquea una clave privada no puede hacer segura una copia expuesta de esa clave. Si sospechas que una clave privada ha quedado expuesta, sigue el procedimiento de sustitución o revocación de claves del despliegue.

:::

Consulta [Seguridad operativa](./operational-security.md) y [Almacenamiento de claves criptográficas](./storing-cryptographic-keys.md).
