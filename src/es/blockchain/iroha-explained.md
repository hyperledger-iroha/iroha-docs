---
translation_locale: es
translation_source: /blockchain/iroha-explained.md
translation_source_hash: 6fa79c912ae7a67424b0d7b40ec91724a9542d81d177e49fd16be352f15f4f04
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Cómo funciona Iroha {#iroha-explained}

Iroha 3 es la primera versión publicada de la plataforma Hyperledger Iroha. El mismo núcleo admite redes autoalojadas y el modelo de ejecución de SORA Nexus para espacios de datos y enrutamiento por varios carriles.

Iroha mantiene un libro mayor compartido de cuentas, activos y otros objetos. Los clientes lo modifican con transacciones firmadas, y un grupo de validadores acuerda cada cambio. En esta página se nombran las partes principales, se sigue el recorrido de una transacción por ellas y se muestra cómo se divide el libro mayor en espacios de datos.

## Componentes básicos {#core-building-blocks}

- **`iroha3d`** ejecuta nodos
- **Torii** es la puerta de enlace para clientes y operadores
- **Sumeragi** se encarga del consenso
- **Norito** es el [formato binario canónico](/es/reference/norito.md)
- **IVM** ejecuta contratos inteligentes portables y bytecode
- **Kotodama** compila contratos `.ko` de alto nivel a bytecode `.to` de IVM
- **Kagami** prepara claves, el génesis, perfiles y redes locales
- **Los planos de servicio de SORA Nexus** añaden Soracloud, Inrou, SoraNet, SoraFS y SoraDNS para el alojamiento de aplicaciones, el transporte privado, el almacenamiento y los nombres

## Modelo de ejecución {#execution-model}

Todo cambio del estado mundial se produce mediante transacciones. Las transacciones contienen instrucciones, llamadas a contratos o bytecode de IVM, y Torii es la vía principal por la que los clientes las envían u observan sus efectos.

<FlowScene name="transaction">

1. Un cliente firma una transacción y la envía a Torii en cualquier nodo.
2. El nodo la comprueba, la pone en su cola y la comparte con otros nodos.
3. El líder actual de Sumeragi la pone en un bloque y envía el bloque a los demás validadores. Cada uno ejecuta el bloque y vota por el resultado que ha calculado.
4. Cuando un quórum está de acuerdo, el bloque es definitivo. Cada nodo lo almacena en Kura y actualiza su estado mundial.
5. El cliente conoce el resultado por el estado de la transacción o por un evento.

</FlowScene>

Una transacción se aplica por completo o no se aplica. Si falla una instrucción, la transacción se rechaza y ninguna de sus instrucciones surte efecto.

- Los espacios de datos separan nombres, saldos y políticas dentro de un mismo modelo de libro mayor
- Los carriles certifican transacciones en paralelo antes de que la cadena global las ejecute
- El enrutamiento decide qué carril y qué espacio de datos procesan una transacción

## Arquitectura de varios espacios de datos {#multi-dataspace-architecture}

Un espacio de datos es un entorno de SORA Nexus con sus propios nombres, saldos, permisos y políticas. La mayoría de los espacios de datos viven dentro de la cadena global: comparten un mismo `World`, y todos los validadores globales ejecutan sus transacciones. Un espacio de datos también puede tener finalidad local, con su propio génesis firmado, sus validadores y su estado mundial. Sigue vinculado a SORA Nexus: su génesis indica la cadena global como su matriz. [Carriles y espacios de datos](/es/blockchain/lanes-and-dataspaces.md) compara ambos casos.

Durante la ejecución, un espacio de datos se representa mediante un `DataSpaceId` numérico y metadatos del catálogo. `DataSpaceId::UNIVERSAL` está reservado como `0`; el catálogo predeterminado contiene el espacio de datos `universal`. Cada espacio de datos configurado tiene:

- un ID numérico único
- un alias único como `universal` o un nombre institucional registrado explícitamente
- una descripción opcional para las interfaces de operador
- un valor de `fault_tolerance` distinto de cero, que sirve para dimensionar los comités del espacio de datos y de retransmisión

`DataSpaceCatalog` define espacios de datos, mientras que `LaneCatalog` define carriles. Cada carril hace referencia a exactamente un espacio de datos mediante `dataspace_id`; un espacio de datos puede contener varios carriles. `DataSpaceId` y `LaneId` son identidades distintas, y un alias de carril no crea otro espacio de datos.

La configuración del nodo también tiene un catálogo de carriles. Una entrada de carril contiene un `LaneId`, el `DataSpaceId` al que sirve, un alias, la visibilidad (`public` o `restricted`), el perfil de almacenamiento (`full_replica`, `commitment_only` o `split_replica`), el esquema de prueba y metadatos opcionales de gobernanza, liquidación y planificador. Una entrada del catálogo define la política de una clase de trabajo. No inicia un carril de certificación independiente: para eso se necesita el parámetro en la cadena `sumeragi_lane_policy`.

La ruta de enrutamiento es:

1. La configuración construye un `DataSpaceCatalog`, un `LaneCatalog` y una `LaneRoutingPolicy` validados.
2. La cola de transacciones pide al enrutador de carriles activo una `RoutingDecision` que contiene un ID de carril y un ID de espacio de datos.
3. Para la ejecución global, los lotes completos del plano de control y los coordinadores entre espacios de datos utilizan el carril `0`. Los destinos concretos no universales de instrucciones o direcciones de contratos seleccionan un carril fijo admitido con el espacio de datos y el comité correspondientes, antes de aplicar las reglas de cuentas o de etiquetas de instrucciones. El resto del trabajo sigue las reglas explícitas confirmadas y el particionado predeterminado; los destinos universales concretos permanecen en carriles universales.
4. La ruta resuelta se comprueba con ambos catálogos. Los carriles desconocidos, los espacios de datos desconocidos y las discrepancias entre carril y espacio de datos son errores de enrutamiento deterministas. Una transacción que afecta a dos espacios de datos distintos se rechaza antes de entrar en la cola. Para eso, usa un [protocolo atómico entre espacios de datos](/es/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces).
5. La telemetría mantiene visible la asignación como actividad y trabajo pendiente de carriles y espacios de datos.

Por eso importan los identificadores de objetos. Los dominios incluyen el alias del espacio de datos en su ID, por ejemplo `payments.universal`, de modo que las escrituras en el ámbito de un dominio se pueden enrutar. Las cuentas siguen siendo canónicas y sin dominio, así que una misma cuenta puede vincularse a distintos ámbitos de aplicación sin cambiar su `AccountId`. Una definición de activo puede tener un dominio propietario o un espacio de datos de origen, lo que permite que las operaciones con activos hereden la ruta correcta del espacio de datos.

De forma predeterminada, el nodo usa un carril en `universal`. El perfil SORA incluido, que se selecciona con `iroha3d --sora`, define tres carriles en ese mismo espacio de datos (`DataSpaceId::UNIVERSAL == 0`):

| Carril | ID | Visibilidad del carril | Carga de trabajo |
| --- | --- | --- | --- |
| `core` | 0 | `public` | Tráfico ordinario del libro mayor y enrutamiento predeterminado. |
| `governance` | 1 | `public` | Instrucciones de gobernanza. |
| `zk` | 2 | `public` | Adjuntos de conocimiento cero y despliegue de contratos. |

`DataSpaceId::UNIVERSAL == 0` es el valor de referencia reservado. Los nombres `governance` y `zk` anteriores identifican carriles, no espacios de datos separados. Para establecer límites institucionales distintos se necesitan entradas explícitas de espacios de datos; un espacio de datos que ejecuta sus propias transacciones necesita además su propia raíz firmada, vinculada a SORA Nexus.

Todos los carriles de un espacio de datos tienen la misma visibilidad, y `universal` siempre es público. Las transacciones de un espacio de datos `restricted` se comparten solo con los nodos autorizados a recibirlas. La visibilidad por sí sola no hace que los datos sean confidenciales.

Estas relaciones están definidas por los [constructores de perfiles](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs), la [implementación de carriles](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs) y el [contrato de raíces independientes](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) de la revisión fijada.

Sumeragi siempre usa la disponibilidad de datos. Forma parte del protocolo de consenso de Iroha 3 y ningún perfil de despliegue puede desactivarla.

El comportamiento en tiempo de ejecución procede de los archivos de configuración y de los parámetros de la cadena. Las variables de entorno no son interruptores de funciones para producción.

## Lecturas siguientes {#read-next}

- [Consenso](/es/blockchain/consensus.md)
- [Carriles y espacios de datos](/es/blockchain/lanes-and-dataspaces.md)
- [Servicios de SORA Nexus](/es/blockchain/sora-nexus-services.md)
- [Iniciar Iroha 3](/es/get-started/launch-iroha.md)
- [Mundo, WSV y almacenamiento de Kura](/es/blockchain/world.md)
- [Referencia del génesis](/es/reference/genesis.md)
- [Endpoints de Torii](/es/reference/torii-endpoints.md)
