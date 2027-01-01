---
translation_locale: es
translation_source: /blockchain/consensus.md
translation_source_hash: 42e9deadbe64ad512db0212961a51cd96874e637f777dd99d7ca999cc6ff1c58
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Consenso {#consensus}

Las transacciones entran en una cola antes de que Sumeragi las proponga en un bloque. Los validadores validan y ejecutan la propuesta de forma independiente, y después firman solo la transición de estado que pueden reproducir. Un bloque se confirma cuando el quórum de validadores exigido está de acuerdo en ese resultado y la carga útil correspondiente está disponible.

Todas las redes de Iroha 3 usan manifiestos y fragmentos de disponibilidad de datos RS16 firmados, además de la recuperación de cuerpos certificados. La disponibilidad de datos es un requisito del consenso, no una función opcional del despliegue.

En esta página se explica cómo acuerdan los validadores un bloque, qué hacen cuando falta un líder o una carga útil, y cómo observarlo en una red en funcionamiento.

## Sumeragi {#sumeragi}

Sumeragi es el motor de consenso tolerante a fallos bizantinos de Iroha. Toma transacciones de la cola, hace que los nodos validadores se pongan de acuerdo sobre el mismo bloque ordenado y finaliza ese bloque solo cuando suficientes validadores han reproducido el mismo resultado y firmado el certificado Commit.

### Ruta de propuesta y confirmación {#proposal-and-commit-path}

Sumeragi hace avanzar el libro mayor una altura de bloque cada vez. En cada altura, un validador actúa como proponente de la vista actual. El proponente extrae de la cola las transacciones aptas, construye un bloque candidato y anuncia la propuesta al conjunto de validadores activos.

Las propuestas dependen de que haya trabajo. Un líder nunca propone un bloque vacío, así que una red inactiva se mantiene en la misma altura hasta que hay una transacción que incluir.

Cada ronda, que es una vista de una altura, coloca al comité en un orden que todos los validadores calculan por sí mismos:

| Rol | Quién | Tarea |
| ---------- | ---------------------------------------------- | ------------------------------------------------------- |
| Líder | El primer validador del orden | Construye el bloque y lo envía a todos los demás miembros |
| Conjunto A | Los primeros `2f + 1` validadores, incluido el líder | Vota en el caso normal |
| Recolector de votos | El último validador del conjunto A | Reúne los votos y difunde cada certificado |
| Conjunto B | Los `f` validadores restantes | Comprueba y guarda el bloque, y vota si el conjunto A es lento |

La posición de líder pasa al validador siguiente en cada altura, y de nuevo después de cada vista fallida. Un validador cuyos turnos se saltaron en bloques confirmados recientes queda detrás de los demás durante un tiempo, 128 bloques de forma predeterminada.

<CommitteeBloom controls />

Desconecta un validador para ver cómo reaccionan los demás. El comité sigue funcionando mientras haya al menos `2f + 1` validadores en línea.

El mismo flujo de procesamiento de Sumeragi se usa tanto en despliegues con permisos como en despliegues con prueba de participación nominada (NPoS):

1. El líder firma una propuesta y la envía a todos los demás miembros, junto con los fragmentos firmados de la carga útil.
2. Cada miembro reconstruye la carga útil, la comprueba, la guarda de forma duradera y ejecuta las transacciones contra el mismo estado mundial.
3. Los miembros del conjunto A envían un voto Prepare al recolector de votos. El voto indica el hash del bloque y el resultado de la ejecución.
4. El recolector de votos combina `2f + 1` votos coincidentes en un certificado Prepare y lo difunde.
5. Los miembros del conjunto A que tienen el certificado Prepare envían un voto Commit al recolector de votos.
6. El recolector de votos combina `2f + 1` votos coincidentes en un certificado Commit y lo difunde. El bloque es definitivo.
7. Cada miembro escribe el bloque en su almacén de bloques, actualiza su estado mundial y empieza la altura siguiente.

Si los certificados no llegan a tiempo, intervienen más validadores antes de abandonar la vista. Primero, el conjunto B también envía sus votos al recolector. Si eso no basta, cada miembro difunde sus votos a todo el comité, y cualquier miembro puede construir el certificado.

Los validadores firman solo datos que pueden reproducir localmente. Antes de votar, un validador comprueba que la propuesta pertenece a la cadena, la altura y la vista esperadas; que procede del líder de esa vista; que la carga útil coincide con su manifiesto firmado; y que las firmas y los límites de las transacciones son válidos. La propuesta no indica el resultado esperado. Cada validador calcula el resultado y lo incluye en su propio voto. Los votos por resultados diferentes nunca se suman en un mismo certificado, así que un validador que calcula otra cosa no puede cambiar el resultado final.

Los votos son pequeños mensajes de consenso firmados. Hacen referencia a la instancia de red, la época, la altura, la vista, el hash del bloque, el resultado de la ejecución y el validador. Las firmas verificadas forman los certificados de quórum Prepare y Commit. Un certificado Commit es la prueba duradera de que suficientes validadores observaron el mismo resultado para el mismo bloque.

Todos los miembros de un comité firman con el mismo algoritmo. Iroha admite dos para las claves de consenso, y el génesis define cuál se usa:

| Algoritmo | Nombre en `kagami` | Certificado |
| ---------------------- | ------------- | -------------------------------------------------------------- |
| BLS-normal (BLS12-381) | `bls_normal` | Las firmas se combinan en un único valor de 96 bytes |
| ML-DSA-65 | `ml-dsa` | Poscuántico; incluye una firma de 3309 bytes por cada firmante |

Ambos necesitan una prueba de posesión, una firma que demuestra que el operador tiene la clave privada. Se rechaza un comité que mezcle los dos algoritmos. Una red NPoS que empezó con BLS-normal puede pasar a ML-DSA-65 en un límite de época mediante el parámetro sujeto a la gobernanza `validator_voting_upgrade_v1`. El cambio es irreversible.

### Quórum y observadores {#quorum-and-observers}

El protocolo de la primera versión solo admite un comité de votación de exactamente `3f + 1` validadores, de 4 a 31. Por tanto, los tamaños válidos son 4, 7, 10 y así sucesivamente, hasta 31. Para `n = 3f + 1`, el margen de fallos bizantinos es `f` y el quórum de confirmación es `2f + 1`. Cada validador tiene un voto igual, sea cual sea su stake. La generación del génesis y la validación al inicio rechazan cualquier otra composición del comité.

Los nodos observadores pueden sincronizar bloques confirmados, pero no proponen, no votan ni cuentan para el quórum de confirmación. Usa observadores cuando un despliegue necesite capacidad local de consulta, indexación, supervisión o replicación regional de bloques sin aumentar el número de validadores con voto. Define `sumeragi.role = "observer"` en la configuración del nodo. Un validador mantiene conexiones con 64 observadores como máximo de forma predeterminada; cambia `sumeragi.max_observers` para elevar el límite.

Añada un observador con su propia clave y almacenamiento, el génesis firmado original y pares de red de confianza. En una red `permissioned`, los validadores también deben incluir el observador en `trusted_peers`; consulte [Hacer que los validadores lo acepten](/es/guide/configure/peer-management.md#let-the-validators-accept-it). Elija un método de inicio. Cuatro validadores siguen necesitando tres votos. Antes de atender lecturas, contraste la altura aplicada y el hash del bloque con los de un validador.

```toml
[sumeragi]
role = "observer"
```

```bash
iroha3d --config "$OBSERVER_CONFIG" --check-config
iroha3d --config "$OBSERVER_CONFIG"
```

```bash
docker run -d --name iroha-observer --network "$PEER_NETWORK" \
  -v "$OBSERVER_CONFIG_DIR:/config:ro" -v "$OBSERVER_DATA_DIR:/node" \
  --entrypoint iroha3d "$IROHA_IMAGE" --config /config/observer.toml
docker logs --tail 50 iroha-observer
```

```bash
# Optional: an observer runs without registration. Register the key only if the
# peer should be able to become a validator candidate on an NPoS network.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer register \
  --key "$PEER_KEY" --pop "$PEER_POP"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

El registro requiere permiso y no da derecho a voto. Antes de retirar el observador, deje que terminen las lecturas, compruebe los comités actual y pendiente y detenga el proceso. Conserve los datos para la recuperación. Para retirar un validador activo primero se necesita una transición de comité autorizada.

```bash
# Only if you registered the key.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer unregister --key "$PEER_KEY"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

### Cambios de vista y recuperación {#view-changes-and-recovery}

Una vista es un intento de Sumeragi de finalizar una altura con un proponente y un plan de tiempos concretos. Si se detiene el avance de la propuesta, la carga útil, los votos o la confirmación, el marcapasos puede pasar la altura a una vista posterior. Un cambio de vista no reescribe un bloque confirmado. Cambia la forma en que los validadores intentan completar la altura no confirmada, y conserva la evidencia más alta conocida de quórum o de confirmación para que los nodos no finalicen bloques en conflicto.

Los validadores impulsan el cambio con votos Timeout firmados. Cada uno incluye el certificado Prepare más alto que ha visto el validador. `2f + 1` de ellos forman un certificado Timeout, que inicia la vista siguiente con el líder siguiente. Si el certificado Timeout contiene un certificado Prepare, el nuevo líder debe volver a proponer ese mismo bloque. En caso contrario, puede proponer uno nuevo.

El tiempo de espera de la primera vista es de 2 segundos con cuatro validadores y de 3 segundos con comités más grandes. Aumenta en la mitad con cada vista fallida, hasta un máximo de 30 segundos. Define `sumeragi.view_timeout_base_ms` y `sumeragi.view_timeout_max_ms` para cambiar estos valores.

La recuperación de la carga útil es independiente de la decisión de finalidad. Un nodo puede recibir un certificado de quórum o un certificado Commit antes de tener la carga útil completa del bloque. En ese caso, el nodo solicita fragmentos firmados de la carga útil RS16 o un cuerpo certificado, verifica los bytes recuperados con los hashes anunciados y solo entonces aplica el bloque al estado mundial y a Kura.

Cada validador también mantiene un pequeño registro de seguridad de lo que ha firmado, para que un reinicio nunca pueda llevarlo a firmar dos votos contradictorios. El registro se guarda junto al almacén de bloques, en `<store directory>-sumeragi-records`.

::: warning Nunca restaures los registros de seguridad desde una copia de seguridad

Excluye los registros de seguridad de las copias de seguridad y nunca los copies a otro host. Si restauras una imagen de disco que los contiene, inicia el nodo una vez con `iroha3d --sumeragi-storage-restored`.

:::

### Modos de consenso {#consensus-modes}

El modo seleccionado controla cómo se forma y opera el conjunto de validadores. Se declara en el génesis firmado mediante [`consensus_mode`](/es/reference/genesis.md) y queda fijado en el contexto de cada altura. La configuración local de `[sumeragi]` selecciona el rol del nodo, la custodia de la firma, las rutas de los registros de seguridad y los ajustes documentados de tiempos de espera y sincronización. Los límites de bloques y transacciones, el modo de consenso y la cadencia proceden del génesis firmado y del estado confirmado. Los validadores necesitan el mismo génesis firmado, la misma topología, los mismos datos de pares de confianza y los mismos parámetros efectivos de Sumeragi.

| Modo | Más adecuado para | Conjunto de validadores | Prioridad operativa |
| ------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Con permisos | Redes privadas, de consorcio y administradas por operadores | Los validadores que figuran en el génesis firmado. No cambian | Mantener todos los validadores con el mismo génesis firmado, los mismos nodos de confianza, las mismas claves de nodo y los mismos parámetros de Sumeragi |
| NPoS | Redes públicas u orientadas a SORA Nexus en las que la validación sigue una política de nominación y stake | El génesis enumera los primeros validadores. Las épocas posteriores los eligen entre candidatos registrados con suficiente stake propio | Mantener alineadas en toda la red las instantáneas de stake, los datos firmados de época y de elección, las PoPs de los validadores y la cadencia inmutable de bloques |

::: tip Modo con permisos

Usa el modo con permisos cuando la lista de validadores sea una decisión operativa explícita. Es el punto de partida habitual para las redes de Iroha autoalojadas. Los validadores forman parte del génesis firmado, así que usar otros validadores implica crear una red nueva. Registrar otro nodo nunca le da un voto. Todos los validadores deben ejecutarse con el mismo génesis firmado y los mismos parámetros de Sumeragi. Un validador con un génesis distinto está en una red distinta y sus votos no cuentan.

:::

::: tip Modo NPoS

Usa el modo NPoS cuando el perfil de despliegue prevea que la participación de los validadores dependa del estado de nominación y de stake. Los despliegues públicos de SORA Nexus usan NPoS, y sus perfiles generados incluyen las identidades de los validadores, las pruebas de posesión, los ajustes de época y los parámetros NPoS de Sumeragi necesarios para el inicio. Los cambios de época pueden sustituir el conjunto de validadores activos en alturas definidas, así que los operadores deben supervisar tanto la salud del consenso como el estado de stake o de nominación que determina la siguiente lista de validadores.

:::

### Épocas y elecciones {#epochs-and-elections}

Una época es un número fijo de bloques, 3600 de forma predeterminada, durante los cuales el comité NPoS no cambia. En el último bloque de la época `E`, la red elige el comité de la época `E + 2`, lo que deja una época completa para que los validadores elegidos se preparen. El stake decide quién puede ser elegido. No da más votos a un validador.

Los validadores actuales certifican cada cambio de comité. Si los validadores elegidos no están todos listos en el límite de época, el cambio se cancela y continúa el comité actual. La red no se detiene.

Un validador que firma dos mensajes contradictorios crea evidencia contra sí mismo. Los líderes incluyen esa evidencia en los bloques, hasta ocho informes en cada uno, e `iroha ops sumeragi evidence list` los muestra. En el modo NPoS, el libro mayor aplica una penalización del stake después de un plazo.

[Validadores y staking](/es/blockchain/staking.md) explica las elecciones, las recompensas, las penalizaciones y los ajustes en la cadena. La rotación de validadores entre épocas todavía no está cualificada para redes de producción.

## Consenso de varios carriles {#multilane-consensus}

Los espacios de datos definen entornos para los datos, la autoridad, las políticas y las aplicaciones. Sus carriles añaden capacidad de difusión y certificación. Los catálogos son independientes: `nexus.dataspace_catalog` define espacios de datos, y `nexus.lane_catalog` define carriles, cada uno de los cuales hace referencia a un espacio de datos. Varios carriles pueden compartir un mismo espacio de datos.

Todas las redes tienen el carril `0`, que la propia cadena global secuencia. Una cadena también puede ejecutar carriles adicionales cuando los define el parámetro en la cadena `sumeragi_lane_policy`, sujeto a la gobernanza. Cada carril adicional es una instancia independiente de Sumeragi con su propio comité, sus alturas y sus certificados.

Un carril certifica lotes de transacciones. Nunca cambia el estado mundial. La cadena global indica en su propio bloque los siguientes bloques de carril certificados, y después cada validador global ejecuta sus transacciones una tras otra en el mismo orden. El certificado Commit global es lo que hace definitiva una transacción de carril.

Por tanto, los carriles añaden capacidad para aceptar, distribuir y certificar transacciones. No añaden capacidad de ejecución: la cadena global sigue ejecutándolo todo.

Un espacio de datos con finalidad local tiene su propia raíz firmada: un límite de ejecución separado, con su propio State. La raíz sigue vinculada a SORA Nexus, porque su génesis indica la cadena global como su matriz. Registrar una entrada en el catálogo de espacios de datos no crea esa raíz. La atomicidad entre raíces utiliza el protocolo independiente AMX. La validación para uso monetario y para la red completa de esta vía sigue pendiente en el candidato fijado.

[Carriles y espacios de datos](/es/blockchain/lanes-and-dataspaces.md) explica cómo llegan las transacciones a un carril, cómo combina la cadena global los bloques de carril, cuándo se abren y se cierran los carriles, y cómo los espacios de datos con finalidad local escalan la ejecución.

Consulte la [implementación de carriles](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs), el [contrato de carriles](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_lanes.md), el [contrato de espacios de datos independientes](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) y el [estado de validación](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_goals.md) de la revisión fijada.

## Disponibilidad de datos y recuperación de la carga útil {#data-availability-and-payload-recovery}

Antes de votar, un validador debe tener la carga útil del bloque. El líder divide la carga útil en filas y añade filas de paridad con RS16, un código de borrado Reed-Solomon: cualquier subconjunto de filas suficientemente grande basta para reconstruir la carga útil.

La distribución recomendada usa filas de 256 KiB en franjas de cuatro filas de datos y dos filas de paridad. Cuatro filas cualesquiera de una franja la reconstruyen, así que perder dos no tiene ningún coste. Una carga útil puede tener hasta 16 MiB.

<ShardRecovery />

El líder firma el `PayloadManifest` y cada `PayloadChunk`, y los envía a todos los demás miembros: primero las filas de datos y después las de paridad. Un validador puede emitir su voto Prepare solo después de reconstruir el cuerpo canónico, validar el manifiesto y los hashes de los fragmentos, guardar el cuerpo de forma duradera y completar la validación determinista. Un miembro al que todavía le faltan filas las pide a otros miembros.

Un certificado demuestra que un quórum llegó a un acuerdo. No incluye la carga útil. Un nodo que conoce la finalidad antes de recibir el cuerpo, como un nodo que estuvo desconectado, obtiene los certificados y las filas firmadas, los comprueba y aplica los bloques en orden de altura.

## Supervisar el consenso {#monitor-consensus}

Pide a un nodo su visión del consenso. Estos comandos leen rutas de operador, así que necesitan una clave de operador que el nodo acepte:

| Comando | Muestra |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `iroha ops sumeragi status` | Altura, vista, etapa, líder, recolector de votos, alturas confirmada y aplicada, y por qué el nodo no está firmando |
| `iroha ops sumeragi lanes` | El registro en la cadena de cada carril adicional y el estado de la instancia propia del carril |
| `iroha ops sumeragi diagnostics` | Detalles de la cola, del flujo de procesamiento y de NPoS para resolver problemas; estos valores no son prueba de finalidad |
| `iroha ops sumeragi params` | Los parámetros de Sumeragi en la cadena; el nodo debe usar el perfil de telemetría `developer` o `full` |
| `iroha ops sumeragi evidence list` | Informes registrados de firmas contradictorias |

```bash
iroha --config ./client.toml \
  --operator-private-key-file /absolute/path/operator.key \
  --output-format text ops sumeragi status
```

`halted` en el estado significa que el nodo se detuvo para proteger la seguridad, por ejemplo porque su registro de seguridad está dañado o porque calculó un resultado distinto del certificado. Un nodo detenido necesita la intervención de un operador.

Prometheus muestra el mismo estado a lo largo del tiempo. Salvo la cola, cada serie tiene una etiqueta `lane`: `global` para la cadena global, o el número de carril.

| Métrica | Úsala para ver |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| `sumeragi_committed_height`, `sumeragi_applied_height` | El progreso y cuánto se retrasa la aplicación respecto a la finalidad |
| `sumeragi_round_view`, `sumeragi_view_changes_total` | Líderes o enlaces que están fallando |
| `sumeragi_round_stage` | Rondas en las que tuvo que ayudar el conjunto B o todo el comité |
| `sumeragi_commit_latency_ms`, `sumeragi_apply_latency_ms` | El tiempo hasta la finalidad y el tiempo para actualizar el estado |
| `sumeragi_fetch_requests_total` | Solicitudes de bloques (`kind="sync"`) o cuerpos (`kind="body"`) que faltan |
| `sumeragi_tx_queue_depth`, `sumeragi_tx_queue_saturated` | Una cola que se llena más rápido de lo que los bloques la vacían |
| `sumeragi_halted` | Un nodo que se detuvo, con el motivo en `reason` |

Consulta [Rendimiento y métricas](/es/guide/advanced/metrics.md) para saber cómo recopilar y leer las métricas.
