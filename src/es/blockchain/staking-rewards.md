---
translation_locale: es
translation_source: /blockchain/staking-rewards.md
translation_source_hash: a5cfb9a0f9b4911348d2f3b293a47d2f582b375d6c3682b635f94b480893cd04
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Recompensas de staking {#staking-rewards}

SORA Nexus reparte automáticamente las recompensas financiadas de cada validador entre las cuentas que le delegaron su stake. Los validadores y los operadores de tesorería no presentan listas de destinatarios.

Las recompensas usan únicamente XOR recibido realmente mediante la conversión autenticada de tarifas. Nunca se financian con el capital en staking ni con tokens recién emitidos.

## Cuándo genera recompensas el stake {#when-stake-earns}

Cada validador obtiene su recompensa bruta según los recuentos de servicio autenticados de un mes natural en la zona horaria de Honiara. La vinculación de pago cuenta los bloques finalizados firmados por validadores cuyo registro estaba activo en su carril de autoridad de staking a la altura del servicio. El reparto de la recompensa utiliza el stake elegible confirmado al final de cada bloque de servicio finalizado. Los saldos de conversión y de cobro no determinan las participaciones pasadas.

Solo generan recompensas el stake propio bloqueado y las delegaciones bloqueadas. Un depósito empieza a generar recompensas en el bloque que lo incorpora al estado confirmado.

El importe solicitado para desbloqueo deja de generar recompensas en el bloque que confirma la solicitud, aunque continúen las obligaciones de permanencia en el comité o la responsabilidad por penalizaciones. Una penalización modifica el stake elegible desde el bloque en que se aplica, sin reescribir la exposición anterior.

## Cómo se reparten las recompensas {#how-rewards-are-divided}

La comisión es cero. Los metadatos descriptivos del validador no pueden imponer una comisión.

Con stakes elegibles constantes de `20` para el validador, `30` para un nominador y `50` para otro, una recompensa de `100` XOR asigna `20`, `30` y `50` XOR, respectivamente.

Los bloques de servicio consecutivos con stakes idénticos forman un grupo. Para una recompensa bruta del validador `G` en unidades mínimas y un recuento total de servicios `T`, el grupo comprendido entre los recuentos acumulados `P` y `C` recibe `floor(G*C/T) - floor(G*P/T)`.

Cada grupo reparte su importe proporcionalmente usando cantidades exactas de stake. Las unidades mínimas restantes se asignan a los mayores restos fraccionarios; los empates se resuelven por el orden canónico de las cuentas. Se conserva cada unidad mínima.

Un grupo de servicio sin stake elegible asigna su recompensa al validador que prestó el servicio.

## Acumulación y cobro {#accrual-and-withdrawal}

La conversión reserva el XOR financiado antes de que haya cobros disponibles. Cada asignación financiada avanza como máximo una página de exposición de tamaño limitado por bloque confirmado, antes de que se ejecuten las instrucciones de los clientes. La siguiente conversión para la misma vinculación de pago espera a que terminen esas páginas.

Por ello, la financiación y la acreditación pueden demorarse; el validador no necesita aprobar la participación de un nominador. La acreditación no crea bloques ni transacciones; una cadena completamente inactiva espera a que el trabajo ordinario enviado o las fusiones certificadas de carriles produzcan otro bloque.

Retire las recompensas disponibles con una instrucción autenticada `ClaimPublicLaneRewards`. El destinatario firma un `PublicLaneRewardClaimPlanV1` que contiene su ámbito de red, una altura de expiración y un `fee_claim`. El cobro vincula el sello del ciclo de vida de la conversión, la identidad y la revisión del beneficiario, el activo XOR del fondo de recompensas, el activo XOR del destinatario, el importe cobrable completo y la siguiente secuencia de cobro. Los cobros ausentes, obsoletos y sin efecto se rechazan antes de que se muevan los fondos. Los importes inferiores al umbral de pago de la política de tarifas permanecen reservados y siguen acumulándose; nunca se pierden.

`GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account>` informa del XOR acumulado del beneficiario actual, incluidos los importes inferiores al umbral de pago, cuando el carril solicitado está activo y coincide con el carril de recompensas de la vinculación de pago activa. Una vinculación inactiva produce una lista vacía aunque sigan reservadas recompensas. `iroha --fee-payer authority app staking claim-rewards --lane-id <LANE_ID> --claim-plan <PATH>` envía un plan de cobro en Norito JSON; el destinatario predeterminado es la autoridad configurada.

La recuperación de cuentas conserva el historial del beneficiario para que el sucesor autenticado reciba recompensas pendientes y demoradas. El desbloqueo, la salida y la revinculación del validador no borran los derechos registrados.

Los cobros están protegidos contra la repetición, y un pago fallido revierte el cobro y sus registros contables. La conciliación al reiniciar verifica las asignaciones financiadas, los derechos acreditados, los cobros y los fondos reservados en custodia. Las recompensas se mantienen separadas del capital en staking, por lo que la acumulación no cambia el stake bloqueado, y cada miembro del comité conserva un voto de consenso igual.

Las páginas cerradas del historial de participación y los recibos de recompensas permanecen en el archivo original autenticado de la cadena de bloques. El estado activo conserva páginas finales de tamaño limitado, referencias compactas al historial, puntos de control y saldos pendientes de pago. Cuando termina un mes de devengo, su página final puede salir del estado activo antes de que llegue la financiación retrasada; la acumulación consulta la página archivada cuando la necesita.

Las referencias restantes del mes solo se retiran cuando finalizan la financiación y la acumulación y el registro persistente de liquidación de las billeteras demuestra que ese mes no puede recibir más ingresos por tarifas. Si el archivo no está disponible, el procesamiento espera sin modificar parcialmente los saldos ni las reclamaciones. Los derechos a recompensas ya registrados no caducan.

La calificación de la conversión financiada automática y de los cobros firmados por varios nominadores en una red real con varios pares sigue pendiente en el candidato fijado. Consulte la [especificación de staking de carriles públicos](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/nexus_public_lanes.md) y la [implementación de la acumulación de recompensas](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_core/src/validation_fee_rewards.rs) fijadas.
