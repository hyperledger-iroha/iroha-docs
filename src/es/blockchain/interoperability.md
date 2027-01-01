---
translation_locale: es
translation_source: /blockchain/interoperability.md
translation_source_hash: f5c05637d8f0c83256bb4a5d606dec6ece652172189c5510d82a333a5c44bf19
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Interoperabilidad {#interoperability}

Iroha puede probar sus bloques ante otros sistemas y puede mover valor hacia otras blockchains y desde ellas. Hay dos capas:

- Las **pruebas de finalidad** permiten a cualquier programa comprobar que un bloque de Iroha es definitivo, sin confiar en el nodo que lo sirvió. Úsalas para puentes, clientes ligeros, plataformas de intercambio y auditores.
- **SCCP**, el SORA Cross-Chain Protocol, usa esa prueba para mover activos entre la red SORA Taira y Ethereum, BNB Smart Chain y TON. Ningún operador de puente guarda el dinero ni firma las transferencias.

::: warning
SCCP está implementado pero no está cualificado para producción, y de forma predeterminada no transporta valor. Una red empieza sin rutas. El Parlamento debe registrar una ruta antes de que alguien pueda transferir, y esta versión no contiene la votación aprobada que el Parlamento necesita para ello. Consulta [Qué debe activar la gobernanza](#what-governance-must-activate).
:::

## Verificar la finalidad de Iroha {#verify-iroha-finality}

Un bloque es definitivo cuando lo firman más de dos tercios de los validadores. Iroha combina esas firmas en un único certificado de confirmación. Un cliente ligero es un programa que comprueba certificados en lugar de ejecutar un nodo.

### Obtener una prueba {#get-a-proof}

| Ruta | Devuelve |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}` | La prueba de finalidad de un bloque |
| `GET /v1/bridge/finality/interval/{from}/{to}` | Las pruebas de hasta 64 bloques consecutivos |
| `GET /v1/bridge/finality/bundle/{height}` | Una prueba junto con el ID de la red |
| `GET /v1/bridge/finality/attestation/{height}` | Una declaración sobre el bloque más reciente, firmada por este nodo |
| `GET /v1/bridge/finality/attestation/latest` | Lo mismo, para el bloque que sea el más reciente |

Una `SumeragiFinalityProof` tiene tres partes: la cabecera del bloque, el bloque firmado completo con su certificado de confirmación y sus resultados, y el comité de validadores de esa altura con la prueba de posesión de la clave de cada validador. Las respuestas usan Norito de forma predeterminada, o JSON si lo pides con la cabecera `Accept`.

Una atestación necesita un desafío nuevo de 32 bytes, en hexadecimal en minúsculas, en la cabecera `X-Iroha-Finality-Challenge`. Te dice lo que ve un nodo. No sustituye a una prueba de finalidad.

::: warning
Estas pruebas contienen bloques completos. En una red pública, cualquiera puede leerlas sin una cuenta, incluidas las entradas que pertenecen a espacios de datos restringidos. Define `torii.require_api_token` en los nodos donde eso no sea aceptable. Un espacio de datos privado con finalidad local siempre exige su token.
:::

### Comprobar la prueba {#check-the-proof}

Una prueba indica su propio comité, así que una prueba por sí sola no basta. Parte de algo en lo que confíes y avanza desde ahí:

1. Obtén el bloque génesis firmado de una fuente en la que confíes, no del nodo que estás comprobando. Pásalo a `SumeragiFinalityVerifier::new` junto con el ID de la cadena y los validadores del génesis.
2. Verifica la prueba del bloque 1, luego la del bloque 2, y así sucesivamente. El verificador solo acepta la altura siguiente. En cada bloque comprueba el enlace con el bloque padre, el comité que programó el bloque padre y la firma combinada.
3. Usa `verify_committed_transaction` para confirmar que una transacción y su resultado satisfactorio están dentro de un bloque verificado.

El cliente de Rust obtiene y comprueba la siguiente prueba en una sola llamada. Aquí `client` es un `iroha::blocking::Client` y `verifier` es el `SumeragiFinalityVerifier` del paso 1:

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` solo comprueba la estructura de la prueba. No autentica el comité.

Para no tener que empezar desde el génesis cada vez, guarda un punto de control con `export_checkpoint` y cárgalo con `from_trusted_checkpoint`. Un punto de control es un nuevo punto de partida de confianza. Carga solo uno que hayas creado u obtenido de forma independiente, nunca uno del nodo que estás comprobando.

## Mover activos con SCCP {#move-assets-with-sccp}

SCCP conecta Taira con estas redes:

| Nombre de la red | Cadena | Activo | Token en esa cadena |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum, ID de cadena 1 | XOR | ERC-20, con el puente integrado |
| `bsc-mainnet` | BNB Smart Chain, ID 56 | XOR | BEP-20, con el puente integrado |
| `ton-mainnet` | TON | XOR | Jetton, con el puente integrado |
| `ton-testnet` | Red de pruebas de TON | XOR | Jetton, con el puente integrado |
| `ton-testnet-kusd` | Red de pruebas de TON | KUSD | Jetton, con el puente integrado |

No se admite ninguna otra red ni ningún otro activo.

SCCP bloquea y acuña. El libro mayor bloquea el activo original en una cuenta de depósito en garantía que solo el protocolo puede debitar, y el contrato de la otra cadena acuña el mismo importe de un token envuelto. En la dirección contraria, el contrato quema el token y el libro mayor libera el original. Cada contrato tiene un límite de suministro fijo y no tiene propietario ni clave de administración.

### Enviar de Taira a otra cadena {#send-from-taira-to-another-chain}

<FlowScene name="bridge">

1. El remitente firma `RecordSccpMessage` y el libro mayor bloquea el importe.
2. El bloque se confirma. Su certificado cubre la raíz de todos los mensajes entre cadenas.
3. Cualquiera puede obtener la prueba de Torii.
4. Quien la obtiene envía la prueba al contrato de la otra cadena. El contrato comprueba la firma de los validadores, la ruta del mensaje, el nonce y el plazo límite.
5. El contrato acuña el mismo importe para el destinatario.

</FlowScene>

1. El remitente firma `RecordSccpMessage` con la red, la revisión de la ruta, el importe y la dirección del destinatario. El libro mayor bloquea el importe y registra un mensaje con un nonce único y un plazo límite.
2. El bloque se confirma. Su certificado cubre una pequeña cabecera que incluye la raíz de todos los mensajes entre cadenas, así que la prueba existe de inmediato.
3. Cualquiera lee la prueba de `GET /v1/sccp/messages/{message_id}/proof` y la envía al contrato.
4. El contrato verifica la firma combinada de los validadores, la ruta desde el mensaje hasta la raíz firmada y que el nonce no se haya usado. Después acuña para el destinatario.

El destinatario y el importe forman parte del mensaje firmado, así que quien envía la prueba no puede cambiarlos.

Si nadie envía la prueba antes del plazo límite, que es de 7 días de forma predeterminada, el contrato ya no puede acuñar ese importe. Entonces cualquiera puede invalidar el nonce en la otra cadena y probar la invalidación en Taira con `SubmitSccpOutboundVoidV1`. El libro mayor devuelve el importe al remitente.

Una transferencia ya acuñada no se puede deshacer. Comprueba con cuidado la dirección del destinatario.

### Devolver activos a Taira {#bring-assets-back-to-taira}

1. El titular llama a `transferToTaira` en el contrato de Ethereum o de BNB Smart Chain, o quema el Jetton en TON, e indica el destinatario en Taira.
2. La otra cadena finaliza la quema.
3. Cualquiera reúne las evidencias y envía `SubmitSccpInboundMessageV1` en Taira.
4. Cada validador de Taira comprueba las evidencias con un cliente ligero de la otra cadena que almacena el propio libro mayor. Si son válidas, el libro mayor libera el activo para el destinatario.

Si una ruta está en pausa, una reclamación probada queda en espera como `Pending`. Cualquiera puede reintentarla más tarde con `SettleSccpV1`, sin una prueba nueva. Envía pronto las evidencias de la quema: cada cliente ligero solo acepta evidencias durante un tiempo limitado.

Un destinatario sin XOR para comisiones puede reclamar por sí solo. Una reclamación propia válida no paga comisión de transacción. El libro mayor descuenta del importe que libera una pequeña comisión, de 0.01 del activo de forma predeterminada.

### Cómo comprueba Taira las otras cadenas {#how-taira-checks-the-other-chains}

El libro mayor almacena un cliente ligero por cada cadena de origen:

| Cadena | Qué comprueba el cliente ligero |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum | Las firmas de al menos dos tercios del comité de sincronización sobre un bloque finalizado |
| BNB Smart Chain | Los votos de finalidad rápida de al menos dos tercios del conjunto de validadores |
| TON | Las firmas de más de dos tercios del peso de los validadores sobre un bloque de la masterchain |

Desde el bloque definitivo, una ruta de Merkle lleva hasta el propio evento de quema. Los clientes ligeros quedan desactualizados si nadie los actualiza. Cualquiera puede hacer avanzar uno con `AdvanceSccpLightClientV1`, que lleva su propia prueba.

### Qué hacen los retransmisores {#what-relayers-do}

Un retransmisor es cualquiera que lleve una prueba de una cadena a la otra: el remitente, el destinatario o un servicio. Los retransmisores no necesitan ningún permiso, stake ni clave especial. Pagan la comisión en la cadena a la que envían la prueba. Un retransmisor puede ser lento o estar ausente, pero no puede falsificar, redirigir ni repetir una transferencia.

Los nodos validadores también ejecutan de forma predeterminada un proceso de mantenimiento, el keeper. Este actualiza los clientes ligeros, hace que las redes inactivas sigan produciendo los bloques que necesita SCCP y vigila los contratos en busca de certificados que Taira nunca generó. Usa endpoints públicos de las otras cadenas y una clave que no necesita fondos. No entrega tus transferencias. Configúralo en `[sccp.keeper]` y `[sccp.light_client_keeper]`.

### En qué confías {#what-you-trust}

- **Desde Taira:** el contrato confía en los validadores de Taira. Un validador que se ha retirado conserva su clave antigua, así que su stake sigue bloqueado y puede penalizarse mientras algún contrato pueda aceptar esa clave. Cualquiera puede denunciar un certificado falsificado con `SubmitSccpForgeryEvidenceV1`. Cada contrato confía en un comité durante 14 días de forma predeterminada. Si nadie le presenta a tiempo un comité más reciente, deja de acuñar, y las transferencias en espera pueden invalidarse y devolverse.
- **Hacia Taira:** el libro mayor confía en la finalidad de la cadena de origen, en los propios validadores de Taira y en el punto de partida del cliente ligero que aprobó el Parlamento.
- **Gobernanza:** el Parlamento controla las rutas y los clientes ligeros.

Si alguna vez se usa un certificado falsificado en un contrato, el Parlamento puede poner en cuarentena esa ruta. En ese caso, las reclamaciones se pagan con lo que quede, que puede ser menos que su valor completo.

### Qué debe activar la gobernanza {#what-governance-must-activate}

SCCP existe en una red solo si su génesis contiene `InitializeSccpV1`. Esa instrucción define los parámetros y crea las cuentas de depósito en garantía, pero ninguna ruta. Después, el [Parlamento de SORA](/es/blockchain/governance.md) tiene que promulgar cada uno de estos pasos mediante una propuesta de ruta de SCCP:

| Paso | Acción |
| -------------------------------- | ---------------------------- |
| Instalar el cliente ligero de la cadena de origen | `InitializeLightClient` |
| Registrar el contrato desplegado | `RegisterRoute` |
| Abrir la ruta a las transferencias | `ActivateRevision` |

Una ruta nueva empieza como `Staged` y no puede transportar valor hasta que se activa. El Parlamento también puede pausar una ruta, sustituirla, detener las nuevas transferencias salientes, retirarla o congelar un cliente ligero. Un panel de ciudadanos más pequeño puede pausar una red con rapidez. No puede hacer nada más, y su pausa termina por sí sola, después de 10 días de forma predeterminada.

`RegisterRoute` tiene dos condiciones más: una votación poscuántica cualificada para el Parlamento y una contabilidad cualificada para las rutas en cuarentena. Esta versión no contiene la aprobación de ninguna de las dos, así que el libro mayor se niega a registrar una ruta en una red de producción. La única excepción es una red de prueba cuyo génesis indique un operador en `sccp_test_network_operator`. Esa única cuenta ocupa entonces el lugar del Parlamento, por lo que una red así no tiene la protección que se describe en esta página. Para activar allí una ruta también es necesario que la contabilidad de riesgos de SCCP esté seleccionada en el génesis.

Comprueba el estado de una red antes de construir sobre ella:

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### Transferir con la CLI {#transfer-with-the-cli}

`iroha sccp` cubre todo el flujo: `send`, `finalize`, `burn`, `claim`, `void`, `refund` y `status`. Comprueba la red con un génesis firmado y una copia certificada del estado del libro mayor que tú proporcionas, no con lo que dice un nodo. Guarda esa copia con `iroha sccp export-cut`. Cada transferencia tiene un ID de flujo. Reutilízalo después de un fallo para continuar la misma transferencia.

Las rutas de lectura están en `/v1/sccp/*` y no necesitan una cuenta. Consulta [Endpoints de Torii](/es/reference/torii-endpoints.md#nexus-bridges-and-storage).

## Instrucciones de puente genéricas {#generic-bridge-instructions}

El modelo de datos también define `SubmitBridgeProof` y `RecordBridgeReceipt` para otros diseños de puente. El libro mayor no tiene un verificador para sus formatos de prueba y rechaza todos los envíos. No construyas nada sobre ellas. Para conectar otra cadena, usa las pruebas de finalidad en el lado de Iroha de tu puente.

## Páginas relacionadas {#related-pages}

- [Consenso](/es/blockchain/consensus.md)
- [Gobernanza](/es/blockchain/governance.md)
- [Pagos](/es/blockchain/payments.md)
- [Especificación de la finalidad del puente](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/bridge_finality.md)
- [Especificación de SCCP](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sccp.md)
- [Contrato de EVM](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/contracts/evm/sccp/SccpTairaXor.sol)
