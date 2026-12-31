---
translation_locale: es
translation_source: /guide/security/public-key-cryptography.md
translation_source_hash: c1cb678143fd2ccb8acb38549dfa34d3f09156bc99a11ee41dffef10849f585b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Criptografía de clave pública {#public-key-cryptography}

La criptografía de clave pública usa una clave pública y una clave privada relacionadas entre sí. La clave pública se puede compartir. La clave privada debe permanecer bajo el control de la autoridad. La seguridad depende de usar un algoritmo admitido, generar las claves con aleatoriedad segura y proteger la clave privada.

## Firmas digitales {#digital-signatures}

Un firmante crea una firma digital con una clave privada. Un verificador comprueba la firma con la clave pública correspondiente.

Una firma válida demuestra que los bytes firmados no se han modificado y que el titular de la clave privada los aprobó. Por sí sola no identifica a una persona. La identidad depende de cómo se registró la clave pública o el controlador de la cuenta y de cómo se gobierna.

Las firmas aportan evidencia de integridad y autorización. No cifran el contenido firmado.

Iroha admite varios algoritmos de firma, entre ellos Ed25519, secp256k1 y ML-DSA-65. ML-DSA-65 está diseñado para resistir ataques de computadoras cuánticas. Cada red decide qué algoritmos pueden usar sus cuentas. Consulta [Algoritmos](./generating-cryptographic-keys.md#algorithms).

## Cifrado de clave pública {#public-key-encryption}

Algunos esquemas de clave pública cifran datos para la clave pública de un destinatario. El destinatario descifra esos datos con la clave privada correspondiente. El cifrado y las firmas son operaciones distintas y pueden usar claves o algoritmos diferentes.

La firma de transacciones de Iroha no hace confidenciales los datos públicos del libro mayor. Usa el mecanismo de confidencialidad aprobado para el despliegue cuando el contenido de la carga útil deba seguir siendo privado.

## Claves en el lado del cliente {#keys-on-the-client-side}

Cada transacción debe cumplir la política configurada del controlador de la cuenta. Una cuenta sencilla puede usar una sola clave de firma. Una cuenta sujeta a la gobernanza puede usar una política de controlador más compleja.

El software cliente debe proteger las claves privadas y el resto del material del controlador. La configuración del cliente en texto sin cifrar solo es adecuada para el desarrollo local y las pruebas controladas. Las integraciones de producción deberían usar un gestor de secretos, un almacenamiento de claves respaldado por hardware, un servicio de firma aislado u otro perímetro de firma auditado.

Usa claves distintas para entornos y fines distintos. Reutilizar una misma clave vincula esos usos y aumenta el impacto de una exposición.

Consulta [Generar claves criptográficas](./generating-cryptographic-keys.md), [Almacenamiento de claves criptográficas](./storing-cryptographic-keys.md) y [Seguridad operativa](./operational-security.md).
