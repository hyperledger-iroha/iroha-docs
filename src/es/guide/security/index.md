---
translation_locale: es
translation_source: /guide/security/index.md
translation_source_hash: d9790d9ca7ea3e55f26c523da8e16d05977fe5effd9496d3368788f498d42fd4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Seguridad {#security}

Protege un despliegue de Iroha como cualquier sistema que maneje datos sensibles y valor. Protege las claves de firma, el acceso a la red, la operación de los nodos, la supervisión y la respuesta a incidentes. Un libro mayor no elimina la necesidad de estos controles.

## Navegación {#navigation}

En esta sección puedes conocer distintos aspectos de la protección de tu red de Iroha. Para saber más, elige uno de los siguientes temas:

- [Principios de seguridad](./security-principles.md):

  Principios básicos para proteger los datos y reducir el riesgo de filtraciones.

- [Redes privadas virtuales](./vpn.md):

  Cómo usar una VPN para restringir el acceso entre pares, a Torii y de operadores en despliegues privados o de consorcio.

- [Seguridad operativa](./operational-security.md):

  Controles cotidianos de acceso, supervisión, respuesta a incidentes y estaciones de trabajo de los operadores.

- [Supervisión del fraude](./fraud-monitoring.md):

  Cómo usar los eventos del libro mayor, las consultas, los permisos y las señales operativas para detectar actividad sospechosa y conservar evidencias de la respuesta.

- [Seguridad de las contraseñas](./password-security.md):

  Entropía de las contraseñas, creación de contraseñas seguras y errores habituales.

- [Criptografía de clave pública](./public-key-cryptography.md):

  Cifrado de clave pública, firmas y comunicación autenticada.

  - [Generar claves criptográficas](./generating-cryptographic-keys.md):

    Genera claves criptográficas compatibles con `kagami`.

  - [Almacenamiento de claves criptográficas](./storing-cryptographic-keys.md):

    Guarda las claves criptográficas con controles por capas adecuados al despliegue.
