---
translation_locale: es
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Glosario <!-- omit in toc --> {#glossary}

Definiciones breves de los términos que se usan en esta documentación. Cada entrada enlaza con la página que explica el término por completo.

- [Red y consenso](#network-and-consensus)
- [Componentes del nodo](#node-components)
- [Objetos del libro mayor](#ledger-objects)
- [Transacciones y programas](#transactions-and-programs)
- [SORA Nexus y aplicaciones](#sora-nexus-and-applications)

## Red y consenso {#network-and-consensus}

### Libros mayores de blockchain {#blockchain-ledgers}

Un libro mayor de blockchain es un registro que muchos equipos mantienen juntos. Las transacciones se agrupan en bloques, y cada bloque indica el hash del bloque anterior. Un cambio en un bloque antiguo modifica su hash, por lo que los demás equipos lo detectan.

### Nodo {#peer}

En Iroha, un nodo, o nodo par, es una instancia del proceso de Iroha a la que pueden conectarse otros procesos de Iroha y aplicaciones cliente. El programa es `iroha3d`. Una sola máquina puede alojar varios nodos de Iroha.

Otras blockchains pueden referirse al mismo concepto simplemente como nodo.

Un nodo puede ser un proceso de su sistema host. También puede estar dentro de un contenedor de Docker y de un pod de Kubernetes.

### Validador {#validator}

Un nodo que vota los bloques. Un nodo que sigue la cadena sin votar es un _observador_. Consulta [Quórum y observadores](/es/blockchain/consensus.md#quorum-and-observers).

### Bloque génesis {#genesis-block}

El primer bloque de una red. Crea las primeras cuentas, activos y ajustes. Todos los nodos necesitan el mismo bloque génesis firmado. Consulta [Bloque génesis](/es/guide/configure/genesis.md).

### ID de red {#network-id}

El hash del bloque génesis. Las solicitudes y transacciones firmadas lo contienen, de modo que una firma para una red no es válida en otra. Una red también tiene un _ID de cadena_, que es una etiqueta de la configuración, y un _discriminante de cadena_, que es el número que determina el prefijo de sus direcciones de cuenta.

### Tolerancia a fallos bizantinos (BFT) {#byzantine-fault-tolerance-bft}

La capacidad de funcionar correctamente cuando algunos validadores fallan o actúan de forma deshonesta. Un comité de `3f + 1` validadores tolera `f` defectuosos: 1 de 4, 2 de 7 o 3 de 10.

### Quórum {#quorum}

El número de validadores que deben estar de acuerdo para que un paso se complete: `2f + 1` de `3f + 1`.

### Altura {#height}

La posición de un bloque en la cadena. El bloque génesis tiene la altura 1.

### Vista {#view}

Un intento de acordar el bloque de una altura determinada.

### Cambio de vista {#view-change}

Un proceso que tiene lugar cuando falla un intento de consenso. El siguiente validador del orden pasa a ser el [líder](#leader) de la vista siguiente. Consulta [Cambios de vista y recuperación](/es/blockchain/consensus.md#view-changes-and-recovery).

### Líder {#leader}

El validador que construye el bloque en una vista. Todos los validadores calculan el mismo orden para cada época a partir de datos aleatorios compartidos. La posición de líder avanza por ese orden en cada altura y después de cada vista fallida.

### Época {#epoch}

Un intervalo de alturas con un comité de validadores y una semilla aleatoria fijos. Consulta [Épocas y elecciones](/es/blockchain/consensus.md#epochs-and-elections).

### NPoS {#npos}

Prueba de participación nominada. En este modo, los tokens depositados en stake deciden qué validadores entran en el comité. En el modo con permisos, lo deciden los miembros de la red. Consulta [Staking](/es/blockchain/staking.md).

## Componentes del nodo {#node-components}

### Sumeragi (emperador) {#sumeragi-emperor}

El módulo de Iroha responsable del [consenso](/es/blockchain/consensus.md).

### Torii (puerta) {#torii-gate}

El servidor HTTP de un [nodo](#peer). Recibe transacciones y consultas, transmite eventos y ofrece rutas de estado y de operador. Consulta [Endpoints de Torii](./torii-endpoints.md).

### Kura (almacén) {#kura-warehouse}

Almacenamiento persistente de bloques. Kura guarda en disco los bloques firmados, los hashes de los bloques, los índices de alturas, los archivos auxiliares de recuperación y los metadatos de las listas de validadores que confirmaron cada bloque. La [vista del estado mundial](#world-state-view-wsv) se reconstruye a partir de los bloques de Kura cuando no hay una instantánea del estado disponible o cuando está por detrás del almacén de bloques local. Consulta [Almacenamiento de Kura](/es/blockchain/world.md#kura-storage).

### Vista del estado mundial (WSV) {#world-state-view-wsv}

Representación en memoria del estado actual de la blockchain. La WSV contiene el `World`, los hashes de los bloques confirmados, los índices de transacciones, la topología del consenso y los índices derivados que usan las consultas. Solo se actualiza mediante bloques confirmados y puede reconstruirse a partir de [Kura](#kura-warehouse). Consulta [Vista del estado mundial](/es/blockchain/world.md#world-state-view-wsv).

### Kagami (maestro y ejemplo, o espejo) {#kagami-teacher-and-exemplar-and-or-looking-glass}

La herramienta del operador. Crea claves, bloques génesis y redes locales completas, e inspecciona bloques y esquemas. Consulta [Trabajar con los binarios de Iroha](./binaries.md).

### Norito {#norito}

El formato binario de las transacciones, los bloques, el almacenamiento y la mayoría de los cuerpos de Torii. Consulta [Norito](./norito.md).

### Control de versiones {#versioning}

La primera versión de Iroha 3 admite una única versión canónica del formato de transmisión de bloques. El punto de acceso `/v1/api/version` informa de `SignedBlock::WIRE_VERSION` después de aplicar el génesis y devuelve una respuesta de indisponibilidad antes de ese momento. Esto indica el formato de transmisión admitido; no negocia la compatibilidad entre distintas disposiciones del protocolo ni autoriza una actualización de la red.

### Árbol de Merkle (árbol de hashes) {#merkle-tree-hash-tree}

Un árbol de hashes. Demuestra que un elemento pertenece a un conjunto grande sin enviar el conjunto entero. La cabecera de un bloque contiene la raíz de Merkle de sus transacciones, así que un cliente puede comprobar que una transacción está en el bloque. Consulta [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) para obtener más detalles.

## Objetos del libro mayor {#ledger-objects}

### Cuenta {#account}

Una identidad que posee activos y firma transacciones. La controla una clave o un grupo de claves. Consulta [Cuentas](/es/blockchain/accounts.md).

### ID de cuenta e I105 {#account-id-and-i105}

Un ID de cuenta es un valor de 50 bytes que se calcula a partir de las reglas que controlan la cuenta. I105 es su forma de texto, que además indica la red. Consulta [Direcciones de cuenta I105](./i105.md).

### Alias {#alias}

Una etiqueta legible que apunta a una cuenta, una definición de activo o un contrato, como `alice@wonderland.universal`. Consulta [Convenciones de nombres](./naming.md).

### Dominio {#domain}

Un grupo con nombre de activos y otros objetos, que tiene un propietario. Su nombre completo incluye un espacio de datos, como `wonderland.universal`. Consulta [Dominios](/es/blockchain/domains.md).

### Activo {#asset}

En el contexto de las blockchains, un activo es la representación en la blockchain de un objeto con valor.

Encontrarás más información sobre los activos [aquí](/es/blockchain/assets.md).

### Activos fungibles {#fungible-assets}

Estos activos se pueden cambiar fácilmente por otros del mismo tipo porque son intercambiables. Por ejemplo, todas las unidades de una misma moneda tienen el mismo valor.

### Activos no fungibles {#non-fungible-assets}

Un activo no fungible (NFT) es un objeto único con contenido propio y un solo propietario. Consulta [NFT](/es/blockchain/nfts.md).

### Activos del mundo real {#real-world-assets}

Un registro de activo del mundo real (RWA) representa una cantidad de algo que está fuera del libro mayor, como mercancías en un almacén. Consulta [RWA](/es/blockchain/rwas.md).

### Capacidad de acuñación {#mintability}

Un ajuste de la definición de activo que indica con qué frecuencia se pueden crear unidades nuevas: sin límite, una vez, un número fijo de veces o nunca. Consulta [Capacidad de acuñación](/es/blockchain/assets.md#mintability).

### Metadatos {#metadata}

Valores JSON con nombre que se adjuntan a una cuenta, un dominio, una definición de activo u otro objeto. Consulta [Metadatos](/es/blockchain/metadata.md).

### Permiso y rol {#permission-and-role}

Un permiso autoriza a una cuenta a realizar un tipo de acción. Un rol es un grupo de permisos con nombre. Consulta [Permisos](/es/blockchain/permissions.md).

## Transacciones y programas {#transactions-and-programs}

### Transacción {#transaction}

Una solicitud firmada para cambiar el libro mayor. Contiene instrucciones o un programa. Se aplican todos sus cambios o no se aplica ninguno. Consulta [Transacciones](/es/blockchain/transactions.md).

### Instrucciones especiales de Iroha (ISI) {#iroha-special-instructions-isi}

Las operaciones integradas que cambian el estado del libro mayor, como `Register`, `Mint` y `Transfer`. Encontrarás más información sobre las ISI [aquí](/es/blockchain/instructions.md).

### Instrucción especial de Iroha personalizada {#custom-iroha-special-instruction}

Una instrucción cuyo contenido define el propio _ejecutor_ de la red. El ejecutor es el programa que comprueba y ejecuta las instrucciones, y todos los nodos deben usar el mismo.

### Consulta de Iroha {#iroha-query}

Solicitud para leer la vista del estado mundial sin modificarla. Más información sobre las consultas [aquí](/es/blockchain/queries.md).

### Evento {#event}

Un aviso de que ha ocurrido algo en el libro mayor, como una transferencia o un bloque confirmado. Los clientes pueden suscribirse a los eventos. Consulta [Eventos](/es/blockchain/events.md).

### Contratos inteligentes {#smart-contracts}

Programas que se guardan en el libro mayor y se ejecutan en transacciones o disparadores. Consulta [Contratos inteligentes](/es/blockchain/smart-contracts.md).

### Kotodama {#kotodama}

El lenguaje para escribir contratos inteligentes de Iroha. El compilador produce un archivo `.to` que se ejecuta en la máquina virtual de Iroha.

### IVM {#ivm}

La máquina virtual de Iroha. Ejecuta contratos compilados con un límite de trabajo, para que todos los validadores obtengan el mismo resultado.

### Disparadores {#triggers}

Un disparador ejecuta instrucciones o un contrato cuando ocurre un evento: un cambio en los datos del libro mayor, un bloque, una hora o una llamada directa. Encontrarás más información sobre los disparadores [aquí](/es/blockchain/triggers.md).

### Musubi {#musubi}

El gestor de paquetes para las bibliotecas de código fuente de Kotodama. Consulta [Paquetes de Musubi](/es/guide/tutorials/musubi.md).

### Hijiri {#hijiri}

Registros en la cadena que asignan a las cuentas un valor de riesgo y definen un multiplicador de comisión para cada intervalo de riesgo. El libro mayor guarda y comprueba estos registros, pero ningún cálculo de comisiones los usa. No afectan a la clasificación de los nodos ni al voto de consenso.

## SORA Nexus y aplicaciones {#sora-nexus-and-applications}

### Espacio de datos {#data-space}

Un entorno con sus propios nombres, saldos, permisos y política. Consulta [Carriles y espacios de datos](/es/blockchain/lanes-and-dataspaces.md).

Un espacio de datos es un entorno de SORA Nexus para el estado, la autoridad, la gobernanza, la política de privacidad y acceso y las aplicaciones de una institución o de una aplicación. `DataSpaceId` lo identifica y el catálogo de espacios de datos (`[[nexus.dataspace_catalog]]`) lo define. Los carriles hacen referencia a entradas del catálogo de espacios de datos, pero nunca las crean.

Un espacio de datos y sus [carriles](#lane) son distintos: varios carriles pueden servir a un mismo espacio de datos, y añadir un carril no crea un espacio de datos. Por ejemplo, la [configuración predeterminada de SORA Nexus](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml) asigna los carriles `core`, `governance` y `zk` al espacio de datos `universal`.

Todo espacio de datos está vinculado a SORA Nexus, incluso cuando su finalidad es local. Un espacio de datos con finalidad local tiene su propia raíz: un límite de ejecución separado, con su propio génesis firmado, su propio State y su instancia de consenso. El génesis indica la cadena global como matriz de esa raíz. Una entrada del catálogo de espacios de datos no crea por sí sola una raíz de ese tipo. Consulte [Consenso multicarril](/es/blockchain/consensus.md#multilane-consensus).

### Carril {#lane}

Un carril es un mecanismo de enrutamiento, difusión y certificación de un [espacio de datos](#data-space). El catálogo de carriles (`[[nexus.lane_catalog]]`) define los carriles. En el `LaneConfig` de cada carril, `id` es su `LaneId` y `dataspace_id` es el `DataSpaceId` de su espacio de datos. Los dos identificadores no son intercambiables, ni siquiera en un despliegue con un carril por espacio de datos.

La cadena global secuencia directamente el carril `0`; los demás carriles públicos activos certifican lotes ordenados que la cadena global fusiona y ejecuta sobre el estado compartido. Un certificado de carril no cambia el State y no constituye la finalidad del State. Consulte [Consenso multicarril](/es/blockchain/consensus.md#multilane-consensus).

Una entrada de `lane_catalog` no inicia un carril de certificación. Lo hace el parámetro en la cadena `sumeragi_lane_policy`. Consulta [Configurar los carriles](/es/blockchain/lanes-and-dataspaces.md#configure-lanes).

### UAID {#uaid}

Un ID de cuenta universal, que se escribe como `uaid:` seguido de un hash en hexadecimal. Conecta una identidad con sus cuentas en varios espacios de datos. Consulta [FHE y UAID](/es/blockchain/sora-nexus-services.md#fhe-and-uaid).

### Kagemusha {#kagemusha}

La billetera de pagos sin conexión. Dos dispositivos pueden intercambiar valor sin conectarse a un nodo.

### Kaigi {#kaigi}

Llamadas privadas de audio y video cuya composición de miembros y cuyo pago quedan registrados en el libro mayor. Consulta [Autorización de Kaigi](/es/guide/tutorials/kaigi.md).

### SoraFS {#sorafs}

Almacenamiento de archivos fuera de los bloques. El contenido se localiza por su hash, y los proveedores demuestran que aún lo conservan. Consulta [SoraFS](/es/blockchain/sora-nexus-services.md#sorafs).

### Soracloud {#soracloud}

Alojamiento de aplicaciones en nodos de SORA Nexus. Consulta [Soracloud](/es/blockchain/sora-nexus-services.md#soracloud).

### SoraNet {#soranet}

Una red de retransmisión que oculta qué cliente se comunica con qué servicio. Consulta [SoraNet](/es/blockchain/sora-nexus-services.md#soranet).
