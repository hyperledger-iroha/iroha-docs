---
translation_locale: es
translation_source: /blockchain/lanes-and-dataspaces.md
translation_source_hash: f0e70842053f7b6067dc9f074e8b7d256330527a5693a393a90370858d3afd72
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Carriles y espacios de datos {#lanes-and-data-spaces}

Iroha divide el trabajo de dos maneras distintas. Un **espacio de datos** responde a "¿de quién es este entorno?". Tiene sus propios nombres, saldos, permisos y políticas. Un **carril** responde a "¿qué validadores certifican primero esta transacción?". Es un camino paralelo hacia la cadena.

Usa esta página para decidir cuál necesitas, para entender cómo recorre un carril una transacción y para ver cómo los pagos entre espacios de datos siguen siendo atómicos.

| Pregunta | Espacio de datos | Carril |
| --------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| ¿Qué es? | Un entorno para datos, autoridad y políticas | Un camino que certifica lotes de transacciones |
| ¿Cómo se identifica? | `DataSpaceId`, un número, más un alias como `universal` | `LaneId`, un número |
| ¿Cómo se relacionan? | Un espacio de datos puede tener varios carriles | Un carril pertenece exactamente a un espacio de datos |
| ¿Contiene estado? | Le pertenecen saldos y dominios. También puede tener su propio estado mundial | No. Un carril nunca cambia el estado mundial |
| ¿Qué escala? | La ejecución, cuando tiene finalidad local | La aceptación, distribución y certificación de transacciones; no la ejecución |

## Espacios de datos {#data-spaces}

Todo espacio de datos está vinculado a SORA Nexus. El ID `0` está reservado para `universal`, el espacio de datos de la propia cadena global. Los demás espacios de datos tienen un ID y un alias únicos. El alias forma parte de los nombres de dominio: el dominio `payments.universal` está en `universal`. Un ID de cuenta no está vinculado a un espacio de datos, así que una misma cuenta puede trabajar en varios de ellos.

Un espacio de datos adopta una de estas dos formas. Ambas están vinculadas a SORA Nexus:

- **Dentro de la cadena global.** Sus dominios, saldos y reglas se mantienen separados, pero comparte el estado mundial global y el historial de bloques. Todos los validadores globales ejecutan sus transacciones.
- **Con finalidad local.** Tiene su propio génesis firmado, su comité, su estado mundial y su almacén de bloques, y finaliza sus propios bloques. Su génesis indica la cadena global como su matriz. Sus transacciones no le cuestan nada a la cadena global. Consulta [Espacios de datos con finalidad local](#data-spaces-with-their-own-chain).

Todos los carriles de un espacio de datos son `public` o todos son `restricted`, nunca una mezcla. El espacio de datos `universal` siempre es público. Un espacio de datos restringido limita qué nodos reciben sus transacciones mientras están en espera. Eso por sí solo no cifra nada: usa [activos confidenciales](/es/blockchain/anonymous-transactions.md) cuando los importes deban permanecer ocultos.

## Cómo funciona un carril {#how-a-lane-works}

El carril `0` forma parte de la cadena global: el líder global toma sus transacciones directamente de la cola. Cada uno de los demás carriles es una instancia independiente del protocolo [Sumeragi](/es/blockchain/consensus.md) con su propio comité, su líder, sus alturas y sus certificados.

<FlowScene name="lanes">

1. Cada transacción se enruta a un carril. El carril `0` pertenece a la cadena global.
2. Cada uno de los demás carriles certifica lotes de transacciones sin ejecutarlas.
3. El líder global indica en su propio bloque los siguientes bloques de carril certificados.
4. Todos los validadores globales los ejecutan en el mismo orden, y el resultado es definitivo.

</FlowScene>

Una transacción en el carril 3 pasa por estos pasos:

1. El nodo enruta la transacción al carril 3 y la comparte con ese carril.
2. El líder del carril 3 la incluye en un lote. El lote también indica un bloque reciente y confirmado de la cadena global, llamado **ancla**.
3. El comité del carril comprueba el ID de la red, la firma, que la transacción no sea un duplicado y el ancla. No ejecuta la transacción ni lee saldos. Un quórum certifica el bloque de carril.
4. El líder de la cadena global indica en su propio bloque los siguientes bloques de carril certificados. Esto es una **combinación**.
5. Cada validador global carga esos bloques de carril desde su almacén local y ejecuta sus transacciones en el mismo orden que todos los demás.
6. El certificado Commit global hace definitivo el resultado.

Por tanto, un certificado de carril prueba que una transacción se aceptó en un carril. No prueba que la transacción se haya ejecutado. Espera a la cadena global antes de considerar definitivo un pago.

### Anclas y vigencia {#anchors-and-freshness}

El ancla limita durante cuánto tiempo se puede usar un bloque de carril. Cada carril tiene un límite de vigencia `A`, de 16 bloques globales de forma predeterminada. Un bloque de carril anclado a la altura `a` está obsoleto en un bloque global a la altura `h` cuando `a + A < h`.

Un bloque de carril obsoleto se combina de todos modos, así que el carril avanza, pero sus transacciones no se ejecutan y no cuestan nada. Permanecen en la cola y se vuelven a proponer.

### Cómo combina los carriles la cadena global {#how-the-global-chain-merges-lanes}

Un bloque global puede tomar los siguientes bloques certificados de cada carril, sin huecos, hasta `max_merge_blocks` por carril. Las transacciones se ejecutan en un orden fijo:

1. Las transacciones propias del bloque global.
2. Los bloques de carril combinados, del número de carril más bajo al más alto.
3. Dentro de un carril, de la altura de carril más baja a la más alta.
4. Dentro de un bloque de carril, en el orden de los lotes.

Este orden único hace innecesario un protocolo entre carriles. Dos transacciones en carriles distintos pueden afectar a la misma cuenta, y el bloque global decide cuál se ejecuta primero.

Una transacción combinada se descarta, sin efecto ni comisión, si se envió por el carril equivocado, si es un duplicado, si ha vencido o si no es admisible por otro motivo. El líder global alterna el carril que atiende primero, de modo que un carril muy cargado no puede dejar sin servicio a los demás.

### Qué carril toma una transacción {#which-lane-a-transaction-takes}

La cadena decide la ruta a partir del estado confirmado. Las reglas se comprueban en este orden:

1. El trabajo de control de toda la cadena va al carril `0`: los lotes que solo establecen parámetros, administran alias o transportan mensajes entre cadenas, y las papeletas de las votaciones privadas de gobernanza.
2. Una transacción dirigida a un espacio de datos distinto de `universal` va al primer carril fijo activo de ese espacio de datos. Si no hay ninguno, se rechaza.
3. Las `routes` explícitas de la política de carriles, en orden. Una ruta coincide con una cuenta, con un tipo de instrucción o con ambos.
4. Todo lo demás se reparte por cuenta entre el carril `0` y los carriles elásticos activos. Las transacciones de una cuenta permanecen en un mismo carril, así que mantienen su orden mientras no cambie el conjunto de carriles.

Si una transacción espera demasiado en un carril que no avanza, la cadena global puede ejecutarla directamente.

### Cuándo se abren y se cierran los carriles {#when-lanes-open-and-close}

Un carril **fijo** figura en la política junto con su comité. Un carril **elástico** se abre y se cierra por sí solo según la carga. La red forma su comité con validadores globales.

Cada vez que se crea un carril, recibe una nueva **encarnación**: un nuevo ID de instancia con su propio comité y su propia configuración. Una encarnación nunca se reutiliza, así que un certificado de un carril antiguo no tiene ningún valor para un carril nuevo con el mismo número.

| Evento | Qué ocurre |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Se crea un carril | Se activa dos bloques globales después |
| La carga sube | Al llegar a `scale_out_permille` o más, se abre un carril elástico |
| La carga baja | Por debajo de `scale_in_permille`, se cierra el carril elástico con el número más alto |
| Un carril se cierra | No acepta anclas nuevas. Cuando pasa el límite de vigencia, se retira |
| Un carril se estanca | Si hay trabajo en espera y no se combina nada durante `stall_window` bloques globales, el carril se cierra. Un carril fijo se vuelve a crear |

En un bloque global se produce como máximo un cambio automático, y deben pasar `cooldown` bloques entre dos cambios. Todos los validadores calculan la misma decisión a partir de la carga confirmada, así que no interviene ninguna acción del operador.

### Qué escalan los carriles {#what-lanes-scale}

Más carriles permiten que la red acepte y certifique más transacciones al mismo tiempo. No aumentan el número de transacciones que la cadena global puede ejecutar, porque cada validador global las ejecuta todas, una tras otra.

El máximo lo fijan tres valores: las posiciones de entrada de un bloque, el límite de gas del bloque y un bloque por cada intervalo de la cadencia de bloques. El escalado elástico lo respeta y nunca abre un carril cuya carga objetivo supere lo que la cadena global puede ejecutar. Para ejecutar más, da a una carga de trabajo un espacio de datos con finalidad local.

## Configurar los carriles {#configure-lanes}

Los carriles solo existen cuando los define el parámetro en la cadena `sumeragi_lane_policy`. Sin él, la cadena solo tiene el carril `0`. Incluye la política en el génesis con `kagami genesis generate --lane-policy <PATH>`, o cámbiala más tarde con `SetParameter`, que necesita el permiso `CanSetParameters`.

| Campo | Significado |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `da_layout` | Filas de carga útil y filas de paridad de los carriles nuevos |
| `anchor_freshness` | Límite de vigencia `A` de los carriles nuevos |
| `max_merge_blocks` | Bloques de carril que un bloque global combina de cada carril |
| `stall_window` | Bloques globales sin avance antes de que se cierre un carril con trabajo en espera |
| `lane_params` | Parámetros de consenso de los carriles nuevos |
| `fixed` | Carriles fijos: número, espacio de datos y comité con pruebas de posesión |
| `routes` | Reglas de enrutamiento por cuenta o por tipo de instrucción |
| `autoscale` | Rango, tamaño del comité, carga objetivo, umbrales y período de espera entre cambios de los carriles elásticos. Si falta, no hay carriles elásticos |

El comité de un carril sigue la misma regla de tamaño que el global: `3f + 1` miembros, de 4 a 31, con claves BLS-normal. Un carril conserva la configuración con la que se creó. Los cambios de la política se aplican a los carriles creados después.

::: warning Dos ajustes con nombres parecidos

La configuración del nodo tiene sus propios `nexus.lane_catalog`, `nexus.dataspace_catalog` y `nexus.routing_policy`. Estos describen espacios de datos y carriles lógicos para los manifiestos de gobernanza, la privacidad, el cumplimiento normativo, las comisiones y la propagación de transacciones. Añadir ahí una entrada no inicia un carril de certificación. Solo lo hace `sumeragi_lane_policy`.

:::

## Espacios de datos con finalidad local {#data-spaces-with-their-own-chain}

Un espacio de datos puede finalizar sus propios bloques. Sus validadores ejecutan solo sus propias transacciones y alcanzan la finalidad sin esperar a la cadena global. Así es como SORA Nexus escala la ejecución: dos espacios de datos hacen su trabajo al mismo tiempo.

La finalidad local no convierte el espacio de datos en una red separada. Su génesis firmado indica la cadena global de SORA Nexus como su matriz, y el espacio de datos está registrado en esa cadena. La matriz no se puede cambiar después, así que una red que hayas iniciado por separado no puede convertirse en un espacio de datos.

La cadena global almacena un pequeño registro por cada espacio de datos registrado. Ese registro le permite comprobar que un certificado procede realmente de ese espacio de datos, y se actualiza cada vez que el espacio de datos cambia su comité.

::: warning Madurez

Los espacios de datos con finalidad local y las transacciones atómicas que se describen a continuación están implementados y probados en el código fuente, pero todavía no están cualificados para producción. No los uses para valor real.

:::

## Transacciones atómicas entre espacios de datos {#atomic-transactions-across-data-spaces}

Una transacción atómica entre espacios de datos, o **AMX**, modifica varios espacios de datos con finalidad local de modo que todos apliquen su parte o no lo haga ninguno. Por ejemplo, Alice paga yenes en el espacio de datos de un banco mientras Bob paga dólares en el de otro.

La cadena global actúa como coordinadora. Nunca guarda el dinero.

<FlowScene name="amx">

1. La cadena global confirma Begin, que indica la parte de cada participante.
2. Cada participante mueve su importe a un depósito en garantía y registra `Yes`, o bien registra `No`.
3. Las respuestas certificadas vuelven a la cadena global.
4. La cadena global registra Commit si todas las respuestas son `Yes`, o Abort en caso contrario.
5. Cada participante paga el depósito en garantía o lo devuelve.

</FlowScene>

1. **Begin.** La cadena global confirma `BeginAmxV1`. Enumera los participantes, la parte que debe realizar cada uno, llamada tramo, y una fecha límite expresada como altura global.
2. **Prepare.** Cada participante comprueba una prueba de Begin y ejecuta `PrepareAmxV1`. Esta instrucción mueve el importe a un depósito en garantía y registra `Yes`, o bien registra `No`.
3. **Retransmitir.** La respuesta certificada de cada participante llega a la cadena global con `RelayAmxPreparedV1`.
4. **Decidir.** La cadena global registra Commit si todos los participantes respondieron `Yes` antes de la fecha límite. De lo contrario, registra Abort.
5. **Liquidar.** Cada participante comprueba una prueba de la decisión y ejecuta `SettleAmxV1`. Commit paga el depósito en garantía al beneficiario. Abort lo devuelve.

Una vez que un participante ha respondido `Yes`, solo la decisión registrada puede liberar el depósito en garantía. Un participante que está desconectado durante un tiempo liquida cuando vuelve, y un tiempo de espera agotado de su lado no puede deshacer un pago que los demás completaron.

El propietario de una cuenta debitada debe conceder antes `CanPrepareAmx`, que aprueba la transacción exacta. El permiso para transferir el activo no es suficiente.

| Límite | Valor |
| ----------------------------------- | ------------------------------- |
| Participantes | de 2 a 16 |
| Tamaño de un tramo | 64 KiB |
| Fecha límite | Hasta 7200 bloques globales por delante |
| Transacciones a la espera de una decisión | 4096 |
| Espacios de datos con finalidad local | 256 |

Una transacción ordinaria no puede hacer esto. Un nodo rechaza una transacción cuyas instrucciones pertenecen a más de un espacio de datos. Para la liquidación privada entre espacios de datos que comparten la cadena global, consulta [Ejecutar una liquidación privada atómica entre espacios de datos](/es/get-started/atomic-private-settlement.md).

## Supervisar los carriles {#monitor-lanes}

Compara la altura confirmada de cada carril con la altura que ha combinado la cadena global. Una diferencia creciente significa que la cadena global no da abasto o que los bloques del carril están quedando obsoletos.

- `iroha ops sumeragi lanes` muestra el registro en la cadena de cada carril y el estado de su instancia. La ruta HTTP es `GET /v1/sumeragi/lanes`.
- `sumeragi_committed_height{lane="3"}` es la altura que ha certificado el carril 3.
- `sumeragi_global_work_merged_frames_total` cuenta los bloques de carril combinados por carril.
- `sumeragi_global_work_inputs_total` cuenta las transacciones ejecutadas por carril. El carril `0` es el trabajo propio de la cadena global.
- `sumeragi_global_work_block_inputs`, comparado con `sumeragi_global_work_input_slots`, muestra lo llenos que están los bloques globales. Cuando permanecen llenos, añadir carriles no ayuda.

## Lecturas siguientes {#read-next}

- [Consenso](/es/blockchain/consensus.md)
- [Cómo funciona Iroha](/es/blockchain/iroha-explained.md)
- [Mundo, WSV y almacenamiento de Kura](/es/blockchain/world.md)
- [Referencia del génesis](/es/reference/genesis.md)
