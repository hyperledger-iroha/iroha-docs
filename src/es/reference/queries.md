---
translation_locale: es
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Consultas {#queries}

Iroha las consultas leen el estado del libro mayor de la blockchain sin modificarlo. El modelo de datos actual expone dos formas generales de consulta:

- consultas singulares, que devuelven un objeto o un valor
- **consultas iterables**, que devuelven lotes de elementos completos

Utilice los constructores tipeados SDK o el CLI en lugar de construir contenedores de datos de consulta a mano. Los nombres a continuación son los tipos de consulta actuales expuestos por `iroha_data_model::query`.

Para listados de aplicaciones, use las [consultas de colección de Torii](/es/cookbook/query-ledger-state.md), que ofrecen filtrado, ordenación, campos seleccionados, agregados y paginación por cursor. El `POST /v1/query` firmado admite consultas singulares y diez inicios iterables. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` y `FindAssetEscrowsByAssetDefinitionV1` requieren el modo de cursor efímero, que devuelve el primer lote sin continuación. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` y `FindAssetFiLinkV1` también admiten cursores almacenados. Las diez requieren el predicado que coincide con todo, un conteo acotado, un desplazamiento cero y ninguna ordenación por metadatos. Torii rechaza cualquier otra forma iterable con HTTP 400 `query_validation_failed` y un mensaje que empieza por `signed_query_shape_not_admitted`, nombra la consulta y enumera los puntos de acceso de colección. El catálogo siguiente también abarca consultas usadas por la ejecución en cadena; que una consulta aparezca aquí no significa que el `/v1/query` firmado la admita.

## tiempo de ejecución del software y configuración {#runtime-and-configuration}

|Consulta|Propósito|
| --- | --- |
| `FindAbiVersion` |Devuelve la versión del ejecutor ABI.|
| `FindExecutorDataModel` |Devuelve la descripción del modelo de datos del ejecutor.|
| `FindParameters` |Devolver los parámetros de configuración del ejecutor en la cadena.|

## Cuentas y permisos {#accounts-and-permissions}

|Consulta|Propósito|
| --- | --- |
| `FindAccountById` |Encontrar una cuenta por ID de cuenta canónico.|
| `FindAccountByAlias` |Resolver un alias de cuenta a una cuenta.|
| `FindAccounts` |Listar cuentas registradas.|
| `FindAccountIds` |Lista de ID de cuentas registradas.|
| `FindAccountsWithAsset` |Listado de cuentas que poseen una definición de activo dada.|
| `FindAliasesByAccountId` |Listar alias vinculados a una cuenta.|
| `FindAccountRecoveryPolicyByAlias` |Encuentra la política de recuperación de un alias.|
| `FindAccountRecoveryRequestByAlias` |Encuentra la solicitud de recuperación de un alias.|
| `FindRoles` |Enumera los roles.|
| `FindRoleIds` |Listar ID de roles.|
| `FindRolesByAccountId` |Listado de roles otorgados a una cuenta.|
| `FindPermissionsByAccountId` |Enumerar los permisos otorgados a una cuenta.|

## Dominios y pares de red {#domains-and-peers}

|Consulta|Propósito|
| --- | --- |
| `FindDomainById` |Encuentra un dominio por `DomainId`.|
| `FindDomains` |Listar dominios registrados.|
| `FindDomainsByAccountId` |Enumera los dominios propiedad de una cuenta.|
| `FindDomainEndorsements` |Listar registros de respaldo de dominio.|
| `FindDomainEndorsementPolicy` |Devuelva la política de respaldo del dominio.|
| `FindDomainCommittee` |Devolver el comité de dominio.|
| `FindPeers` |Enumere los pares de red confiables conocidos por el libro mayor de la blockchain.|

## Activos, NFTs, y RWAs {#assets-nfts-and-rwas}

|Consulta|Propósito|
| --- | --- |
| `FindAssets` |Listar saldos de activos.|
| `FindAssetDefinitions` |Listar definiciones de activos.|
| `FindAssetsByAccountId` |Enumere los activos que posee una cuenta.|
| `FindAssetById` |Encuentre un saldo de activo por `AssetId`.|
| `FindAssetDefinitionById` |Busca una definición de activo por ID.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Enumera las políticas de UID de una definición de activo, con un filtro opcional por UID. Solo puede consultarlas el propietario de la definición. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Indica al propietario de la definición del activo si la inscripción obligatoria mediante UID está activa para todos los titulares. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Consulta la habilitación de una institución financiera, su certificación de una referencia opaca y el vínculo actual de la cartera. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Busca un comprobante inmutable de transferencia por definición e instancia del activo, cartera de origen, hash de la llamada de ejecución e índice en el registro de la llamada. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Consulta el contexto actual de la institución financiera para una aprobación de vínculo o una transferencia concreta, dadas la instancia esperada del activo y el UID esperado. |
| `FindNfts` | Lista NFTs. |
| `FindNftsByAccountId` | Lista NFTs propiedad de una cuenta. |
| `FindRwas` |Listar lotes de activos del mundo real registrados.|

## Depósito en garantía y registros de prueba {#escrow-and-proof-records}

Las consultas de depósito en garantía inspeccionan los registros creados por [las ISIs de depósito en garantía de activos nativos](/es/blockchain/escrow.md), incluyendo depósitos en garantía del mercado, bloqueos de activos genéricos y depósitos en garantía condicionales.

|Consulta|Propósito|
| --- | --- |
| `FindAssetEscrows` |Listar registros de fideicomiso de activos.|
| `FindAssetEscrowById` |Encuentra un depósito en garantía de un activo por ID.|
| `FindAssetEscrowsBySeller` |Listado de depósitos en garantía de activos por vendedor.|
| `FindAssetEscrowsByBuyer` |Listado de depósitos en garantía de activos por comprador.|
| `FindAssetEscrowsByStatus` |Listado de depósitos en garantía de activos por estado.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Consulta el ámbito de depósito en garantía inicializado y todos sus registros para una instancia del activo, incluso cuando el número de registros es cero. |
| `FindProofRecordById` |Busca un registro de prueba por ID.|
| `FindProofRecords` |Listar registros de prueba.|
| `FindProofRecordsByBackend` |Listar registros de prueba para un backend de prueba.|
| `FindProofRecordsByStatus` |Listar registros de prueba por estado.|

## SORA Nexus, Disponibilidad de Datos y Paquetes {#nexus-data-availability-and-packages}

|Consulta|Propósito|
| --- | --- |
| `FindRepoAgreements` |Enumerar los acuerdos de recompra y de recompra inversa almacenados en la cadena.|
| `FindTwitterBindingByHash` |Resolver una vinculación de Twitter mediante hash criptográfico.|
| `FindDaPinIntentByTicket` |Encuentra una intención de pin de disponibilidad de datos por ticket.|
| `FindDaPinIntentByManifest` |Encuentra una intención de pin por referencia del manifiesto técnico.|
| `FindDaPinIntentByAlias` |Buscar un pin por alias.|
| `FindDaPinIntentByLaneEpochSequence` |Encuentra una intención de pin por carril de ejecución, época y secuencia.|
| `FindSorafsProviderOwner` |Resuelve el propietario de un proveedor SoraFS.|
| `FindDataspaceNameOwnerById` |Resolver el propietario SNS activo de un alias de espacio de datos.|
| `FindMusubiExactPackageV1` |Lea un registro de paquete exacto y sus revisiones actuales.|
| `FindMusubiExactReleaseV1` |Leer una instantánea de lanzamiento exacta.|
| `FindMusubiProviderBundleAttestationV1` |Lea la certificación del paquete de archivo de un proveedor.|
| `FindMusubiResolverIndexV1` |Pagine el índice del resolvedor finalizado.|
| `FindMusubiVersionsV1` |Versiones finalizadas de página para un paquete.|
| `FindMusubiMaintainersV1` |Página de mantenedores aceptados e invitaciones pendientes.|
| `FindMusubiArchiveLocationsV1` |Página finalizada SoraFS ubicaciones para un archivo.|
| `FindMusubiArchiveRetentionV1` |Archivar registros de retención de páginas.|
| `FindMusubiAliasV1` |Lea el objetivo actual y la revisión de un alias global.|
| `FindMusubiAliasHistoryV1` |Pagine el historial de retargeting inmutable de un alias global.|
| `FindMusubiOrderedPrefixV1` |Paquetes de páginas bajo un prefijo estructural ordenado.|

## Disparadores, Contratos, Transacciones y Bloques {#triggers-contracts-transactions-and-blocks}

|Consulta|Propósito|
| --- | --- |
| `FindActiveTriggerIds` |Lista de ID de disparadores activos.|
| `FindTriggers` |Enumera los desencadenantes.|
| `FindTriggerById` |Encuentra un disparador por ID.|
| `FindContractManifestByArtifactId` |Encuentra un manifiesto técnico de contrato inteligente mediante su ID de artefacto del espacio de datos.|
| `FindTransactions` |Listar transacciones confirmadas.|
| `FindBlocks` |Enumera los bloques.|
| `FindBlockHeaders` |Listar los encabezados de bloque.|

## Filtrado y paginación {#filtering-and-pagination}

Use los constructores de colecciones del SDK o los comandos `list` del CLI para filtrar, ordenar, seleccionar campos y seguir los cursores de listado. Las consultas iterables firmadas devuelven elementos completos: su selector tiene una única disposición sin datos y nunca proyecta. El sobre de redacción JSON rechaza parámetros desconocidos, incluidos `ids_projection`, `lane_id` y `dsid`. Un cursor almacenado solo existe en el proceso de Torii que atendió la primera solicitud, por lo que debe enviar cada continuación a esa misma instancia hasta que no quede ningún cursor; tras un reinicio o una conmutación por error, vuelva a iniciar la consulta.
