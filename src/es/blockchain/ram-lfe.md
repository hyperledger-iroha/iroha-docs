---
translation_locale: es
translation_source: /blockchain/ram-lfe.md
translation_source_hash: bd60a7643aef0f29ab77b909feca12c3235c7e255ea6cc7581492b3f69a03ce5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# RAM-LFE {#ram-lfe}

RAM-LFE es la capa de políticas y recibos de Iroha para la evaluación de funciones ocultas. El propietario de una política registra un programa en el libro mayor, un nodo que guarda el secreto del programa evalúa una entrada, y quien hace la llamada obtiene una salida con un recibo firmado. Su uso principal es la reclamación de un identificador: vincular un número de teléfono o una dirección de correo electrónico a una cuenta sin escribir el valor original en el libro mayor.

El camino que funciona hoy no es ciego. Tanto el propietario de la política como el nodo que presta el servicio ven la entrada original. La ejecución sobre entrada cifrada no está disponible en producción porque el perfil de cifrado BFV es inseguro, y la relación de prueba completa para programas ocultos no está implementada.

## Disponibilidad actual {#current-availability}

| Backend | Comportamiento actual |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | Disponible con recibos `signed`. El nodo evalúa un hash con clave de la entrada que recibe. No ofrece la privacidad de una entrada cifrada. |
| `bfv-affine-v1` | El registro, la activación, la restauración, la ejecución y la admisión de recibos en producción rechazan este perfil. |
| `bfv-programmed-v1` | El registro, la activación, la restauración, la ejecución y la admisión de recibos en producción rechazan este perfil. |

Los nombres de backend son valores exactos del protocolo. Los metadatos de una política pueden describir un backend que no está disponible. Decodificarlos no habilita la ejecución. Taira permite solo la ejecución BFV `signed`. El modo `proof` sigue sin estar disponible.

## Reclamar un identificador {#claim-an-identifier}

Una política de identificadores indica un espacio de nombres, como `phone#retail` o `email#retail`, una regla de normalización y el programa RAM-LFE que convierte el valor normalizado en un identificador opaco. Las reglas de normalización son `Exact`, `LowercaseTrimmed`, `PhoneE164`, `EmailAddress` y `AccountNumber`.

1. El propietario registra un programa con `RegisterRamLfeProgramPolicy` y una política de identificadores con `RegisterIdentifierPolicy`, y después activa cada uno con `ActivateRamLfeProgramPolicy` y `ActivateIdentifierPolicy`.
2. El propietario firma `POST /v1/accounts/{account_id}/identifiers/claim-receipt` para la cuenta que tendrá el identificador. El cuerpo contiene el valor normalizado y un nonce privado nuevo. Una primera llamada prepara una apertura de la salida; una segunda llamada con esa apertura devuelve el recibo de reclamación.
3. El propietario o la cuenta envía `ClaimIdentifier` con el recibo antes de que venza. La cuenta debe tener un ID de cuenta universal (UAID).
4. Más tarde, el propietario llama a `POST /v1/identifiers/resolve` para buscar la cuenta que corresponde a un valor. `RevokeIdentifier` elimina una reclamación.

Un recibo es válido durante 120 segundos como máximo. Las reclamaciones de teléfono en `phone#retail` necesitan además una declaración firmada de un atestador independiente que indique que el número está en la forma canónica E.164.

En Python, usa `prepare_identifier_claim`, `issue_identifier_claim_receipt` y `resolve_identifier` en `ToriiClient`, y `TransactionDraft.claim_identifier`. En JavaScript, usa `issueIdentifierClaimReceipt` y `resolveIdentifier`.

### Quién ve qué {#who-sees-what}

| Lector | Qué ve |
| --- | --- |
| Cualquiera que pueda leer el libro mayor | La política, el identificador opaco, la cuenta y su UAID, el hash del recibo y las horas de verificación y vencimiento. No el número de teléfono ni la dirección de correo electrónico. |
| El propietario de la política | El valor original, que envía él mismo |
| El nodo que ejecuta el programa | El valor original y el secreto del programa |
| Cualquiera que obtenga el secreto del programa | Lo suficiente para comprobar conjeturas. Los números de teléfono y las direcciones de correo electrónico son fáciles de enumerar, así que trata el secreto como tratarías la propia lista. |

### Ejecutar el servicio {#run-the-service}

Un nodo atiende un programa solo cuando figura en `[torii.ram_lfe]`. Cada entrada de `programs` tiene un `program_id`, el secreto de derivación `secret_hex`, el `hidden_program_hex`, la clave ML-DSA-87 `signer_private_key` que firma los recibos y `receipt_ttl_ms`. Mantén privado este archivo.

El propietario de la política también puede ejecutar un programa directamente. `POST /v1/ram-lfe/programs/{program_id}/execute` recibe `normalized_input` (512 caracteres como máximo) e `input_nonce` (64 caracteres hexadecimales en minúsculas) en una solicitud firmada por el propietario. `GET /v1/ram-lfe/program-policies` y `GET /v1/identifier-policies` enumeran las políticas, y `POST /v1/ram-lfe/receipts/verify` comprueba un recibo.

## Rutas de Torii {#torii-routes}

En Taira, el propietario de un programa BFV activo y registrado puede llamar a `Client::execute_taira_bfv_program(policy, input)` en Rust con una política verificada de forma independiente. El cliente cifra la entrada, firma `POST /v1/ram-lfe/programs/{program_id}/execute` y comprueba el recibo de quien resuelve.

Usa solo datos sintéticos públicos. Los trabajos FHE de SoraCloud en Taira requieren permiso y una clave de prueba fija que cualquiera puede usar para descifrar los datos. Estas pruebas no aportan ninguna cualificación de seguridad.

**Desafío RNS-BGV firmado independiente**

En Taira, una cuenta registrada puede probar la multiplicación RNS-BGV y la evaluación afín de RAM-LFE en `POST /v1/ram-lfe/taira/affine`. Usa solo datos de prueba públicos. El nodo ve los 32 bytes de entrada y no emite ningún recibo. La CLI comprueba el resultado localmente.

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**Restricciones en producción**

Torii no acepta entrada cifrada para el programa HKDF. Los rechazos conocidos por perfil inseguro devuelven HTTP 503 con `ram_lfe_encryption_unavailable`. Las utilidades locales del SDK para cifrar texto en claro también rechazan la operación antes de procesar la entrada. Ni las semillas, ni los parámetros de ruido, ni los modos de recibo, ni la configuración del nodo pueden habilitar el perfil.

Los modelos tipados de política, de solicitud con texto cifrado y de recibo siguen disponibles. Los decodificadores rechazan los nombres de backend y los modos desconocidos. Construir una solicitud con texto cifrado no demuestra que sea segura ni admisible. No confundas la disponibilidad de una capacidad con la decodificación correcta de un JSON.

La configuración de cuentas, alias y patrocinio de comisiones puede realizarse sin reclamaciones de identificadores. Nunca pongas como sustituto datos de contacto privados en alias públicos, en metadatos de transacciones ni en el estado mundial.

## Texto cifrado, aperturas y recibos {#ciphertext-openings-and-receipts}

Una respuesta de ejecución contiene la salida y un recibo de ejecución. En el programa HKDF, la salida es material opaco de un hash con clave. En un programa BFV es texto cifrado, sin apertura del texto en claro. El hash de un texto cifrado no es el hash de un texto en claro. La firma de quien resuelve autentica su afirmación; no prueba que la ejecución cifrada ni la salida en claro sean correctas.

La validación de identificadores comprueba una apertura proporcionada por separado frente a una autoridad, una firma, una identidad de programa, textos cifrados, resúmenes criptográficos de los parámetros y de la clave de evaluación, y una vigencia, todos ellos fijados de forma independiente. Obtén los anclajes de confianza de la red, del propietario de la política, del programa y de la autoridad por una vía independiente de las respuestas de políticas que no son de confianza.

Las reclamaciones de teléfono exigen además que una autoridad de canonicidad fijada ateste que la entrada es E.164 canónica, y un anulador con clave limitado a la red. Una apertura por sí sola no prueba ni la normalización ni la unicidad entre textos cifrados aleatorizados. Estas comprobaciones no pueden corregir un cifrado inseguro.

## Por qué el cifrado no está disponible en producción {#why-encryption-is-unavailable}

La construcción de diagnóstico hace que tanto el módulo del texto cifrado como los errores de la clave pública sean divisibles por el módulo del texto en claro. La reducción al anillo del texto en claro elimina el error de la ecuación de la clave pública. Las firmas y las pruebas de ejecución no pueden restaurar la privacidad. Los datos de prueba de aritmética determinista no son evidencia de seguridad y no deben usarse para cifrar datos de aplicación.

## Requisitos para la activación {#requirements-for-activation}

Una construcción que la sustituya necesita garantías explícitas de privacidad de la entrada y de la función, además de una revisión de la admisión de claves y textos cifrados, del comportamiento del descifrado, de los límites de corrección y ruido, y de los límites de los programas. Su prueba debe restringir el intérprete completo y vincular la entrada, la salida, el programa y el contexto autoritativo de la política.

La activación exige pruebas reales, tanto positivas como adversarias, dentro de los mismos límites de recursos, una revisión criptográfica independiente y la cualificación de los SDK y nodos publicados. La API para desarrolladores debe elegir automáticamente el perfil cualificado, la aleatoriedad segura y la propiedad de los secretos; las aplicaciones proporcionan su programa y su entrada, no los detalles internos de la transcripción ni las semillas de cifrado.
