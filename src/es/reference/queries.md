---
translation_locale: es
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Consultas {#queries}

Las consultas de Iroha leen el estado del libro mayor sin modificarlo. El modelo de datos actual expone dos formas generales de consulta:

- **consultas singulares**, que devuelven un objeto o un valor
- **consultas iterables**, que devuelven lotes de elementos completos

Usa los constructores tipados de los SDK o la CLI en lugar de construir a mano los sobres de consulta. Los nombres siguientes son los tipos de consulta actuales que expone `iroha_data_model::query`.

Para listados de aplicaciones, use las [consultas de colección de Torii](/es/cookbook/query-ledger-state.md), que ofrecen filtrado, ordenación, campos seleccionados, agregados y paginación por cursor. El `POST /v1/query` firmado admite consultas singulares y diez inicios iterables. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` y `FindAssetEscrowsByAssetDefinitionV1` requieren el modo de cursor efímero, que devuelve el primer lote sin continuación. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` y `FindAssetFiLinkV1` también admiten cursores almacenados. Las diez requieren el predicado que coincide con todo, un conteo acotado, un desplazamiento cero y ninguna ordenación por metadatos. Torii rechaza cualquier otra forma iterable con HTTP 400 `query_validation_failed` y un mensaje que empieza por `signed_query_shape_not_admitted`, nombra la consulta y enumera los puntos de acceso de colección. El catálogo siguiente también abarca consultas usadas por la ejecución en cadena; que una consulta aparezca aquí no significa que el `/v1/query` firmado la admita.

## Quién puede ejecutar una consulta {#who-can-run-a-query}

Una consulta la firma una cuenta registrada, y el ejecutor comprueba qué puede leer esa cuenta. La columna **Acceso** de cada tabla usa estos valores con el ejecutor predeterminado:

| Acceso | Quién puede ejecutar la consulta |
| --- | --- |
| Cualquier cuenta | Todas las cuentas registradas. |
| Cuenta consultada | La cuenta a la que se refiere la consulta, un titular de `CanReadAccountData` para esa cuenta o un titular de `CanReadAllLedgerData`. |
| Todo el libro mayor | Un titular de `CanReadAllLedgerData`. |

Los demás valores indican la cuenta o el [token de permiso](/es/reference/permissions.md) que se necesita. `CanReadAllLedgerData` solo se puede conceder en el bloque génesis, así que elige sus titulares antes de poner en marcha una red.

## Entorno de ejecución y configuración {#runtime-and-configuration}

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindAbiVersion` | Devolver la versión de la ABI del ejecutor. | Cualquier cuenta |
| `FindExecutorDataModel` | Devolver la descripción del modelo de datos del ejecutor. | Cualquier cuenta |
| `FindParameters` | Devolver los parámetros de configuración del ejecutor en la cadena. | Cualquier cuenta |

## Cuentas y permisos {#accounts-and-permissions}

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindAccountById` | Buscar una cuenta por su ID de cuenta canónico. | Cuenta consultada |
| `FindAccountController` | Devolver la clave o la política multifirma que controla una cuenta. | Cuenta consultada |
| `FindAccountByAlias` | Resolver un alias de cuenta para obtener la cuenta. | `CanResolveAccountAlias` |
| `FindAccounts` | Listar las cuentas registradas. | Todo el libro mayor |
| `FindAccountIds` | Listar los ID de las cuentas registradas. | Todo el libro mayor |
| `FindAccountsWithAsset` | Listar las cuentas que tienen una definición de activo determinada. | Todo el libro mayor |
| `FindAliasesByAccountId` | Listar los alias vinculados a una cuenta. | Cuenta consultada, y además `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Buscar la política de recuperación de un alias. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Buscar la solicitud de recuperación de un alias. | `CanResolveAccountAlias` |
| `FindRoles` | Listar los roles. | Todo el libro mayor |
| `FindRoleIds` | Listar los ID de los roles. | Todo el libro mayor |
| `FindRolesByAccountId` | Listar los roles concedidos a una cuenta. | Cuenta consultada |
| `FindPermissionsByAccountId` | Listar los permisos concedidos a una cuenta. | Cuenta consultada |

## Dominios y nodos {#domains-and-peers}

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindDomainById` | Buscar un dominio por su `DomainId`. | Cualquier cuenta |
| `FindDomains` | Listar los dominios registrados. | Cualquier cuenta |
| `FindDomainsByAccountId` | Listar los dominios que pertenecen a una cuenta. | Cuenta consultada |
| `FindDomainEndorsements` | Listar los registros de avales de dominio. | Todo el libro mayor |
| `FindDomainEndorsementPolicy` | Devolver la política de avales del dominio. | Cualquier cuenta |
| `FindDomainCommittee` | Devolver el comité del dominio. | Cualquier cuenta |
| `FindPeers` | Listar los nodos de confianza que conoce el libro mayor. | Todo el libro mayor |

## Activos, NFT y RWA {#assets-nfts-and-rwas}

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindAssets` | Listar los saldos de activos. | Todo el libro mayor |
| `FindAssetDefinitions` | Listar las definiciones de activo. | Todo el libro mayor |
| `FindAssetsByAccountId` | Listar los activos que tiene una cuenta. | Cuenta consultada |
| `FindAssetById` | Buscar un saldo de activo por su `AssetId`. | Cuenta consultada (el titular) |
| `FindAssetDefinitionById` | Buscar una definición de activo por su ID. | Cualquier cuenta |
| `FindAssetDefinitionDirectHome` | Buscar el espacio de datos al que pertenece directamente una definición de activo. | Cualquier cuenta |
| `FindNfts` | Listar los NFT. | Todo el libro mayor |
| `FindNftById` | Buscar un NFT por su ID. | Todo el libro mayor |
| `FindNftsByAccountId` | Listar los NFT que pertenecen a una cuenta. | Cuenta consultada |
| `FindNftSaleOfferById` | Buscar una oferta de venta de un NFT. | Todo el libro mayor |
| `FindRwas` | Listar los lotes registrados de activos del mundo real. | Todo el libro mayor |

Estas consultas leen los registros de identidad y de instituciones que el propietario de un activo puede adjuntar a una definición:

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Listar las políticas por persona de un activo o seleccionar una. | Propietario de la definición |
| `FindAssetUidEnrollmentV1` | Mostrar si un activo exige que todos los titulares estén inscritos. | Propietario de la definición |
| `FindAssetFiContextV1` | Devolver el contexto de instituciones financieras de un activo. | Propietario de la definición |
| `FindAssetFiLinkV1` | Devolver la institución a la que está vinculada una billetera para un activo. | Propietario de la definición o la billetera |
| `FindAssetFiTransferReceiptV1` | Buscar un recibo de transferencia de una institución. | Propietario de la definición o la billetera |

## Instrumentos financieros {#financial-instruments}

Consulta [Instrumentos financieros](/es/blockchain/financial-instruments.md) para ver las instrucciones que crean estos registros.

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindBonds` | Listar los bonos. | Todo el libro mayor |
| `FindBondById` | Buscar un bono. | Todo el libro mayor |
| `FindRepoAgreements` | Listar los acuerdos de recompra. | Todo el libro mayor |
| `FindSettlementReceiptById` | Buscar el recibo de una liquidación completada. | Cuenta consultada (la cuenta que figura en el ID de la liquidación) |
| `FindFxCorridorPolicyRegistry` | Devolver todas las políticas de corredores FX. | Todo el libro mayor |
| `FindFxCorridorPolicyById` | Buscar una política de corredor FX. | Todo el libro mayor |

## Registros de depósitos en garantía y de pruebas {#escrow-and-proof-records}

Las consultas de depósitos en garantía examinan los registros que crean las [ISI nativas de depósito en garantía de activos](/es/blockchain/escrow.md), incluidos los depósitos en garantía de mercado, los bloqueos genéricos de activos y los depósitos en garantía condicionales.

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindAssetEscrows` | Listar los registros de depósitos en garantía de activos. | Todo el libro mayor |
| `FindAssetEscrowById` | Buscar un depósito en garantía de activos por su ID. | Todo el libro mayor |
| `FindAssetEscrowsBySeller` | Listar los depósitos en garantía de activos por vendedor. | Cuenta consultada (el vendedor) |
| `FindAssetEscrowsByBuyer` | Listar los depósitos en garantía de activos por comprador. | Cuenta consultada (el comprador) |
| `FindAssetEscrowsByStatus` | Listar los depósitos en garantía de activos por estado. | Todo el libro mayor |
| `FindAssetEscrowsByAssetDefinitionV1` | Listar todos los depósitos en garantía de una definición de activo. | Propietario de la definición |
| `FindProofRecordById` | Buscar un registro de prueba por su ID. | Todo el libro mayor |
| `FindProofRecords` | Listar los registros de pruebas. | Todo el libro mayor |
| `FindProofRecordsByBackend` | Listar los registros de pruebas de un backend de pruebas. | Todo el libro mayor |
| `FindProofRecordsByStatus` | Listar los registros de pruebas por estado. | Todo el libro mayor |
| `FindExecutionProofVerificationById` | Buscar el recibo de una prueba de ejecución verificada. | Cualquier cuenta |

## SORA Nexus, Disponibilidad de Datos y Paquetes {#nexus-data-availability-and-packages}

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Listar los programas de patrocinio de comisiones. | Todo el libro mayor |
| `FindFeeSponsorProgramIds` | Listar los ID de los programas de patrocinio de comisiones. | Todo el libro mayor |
| `FindFeeSponsorProgramById` | Buscar un programa de patrocinio de comisiones. | Cuenta consultada (el patrocinador) |
| `FindFeeSponsorProgramsBySponsor` | Listar los programas de un patrocinador. | Cuenta consultada (el patrocinador) |
| `FindDataspaceNameOwnerById` | Resolver el propietario del nombre de un espacio de datos. | Cualquier cuenta |
| `FindDaPinIntentByTicket` | Buscar una intención de fijación de disponibilidad de datos por ticket. | Todo el libro mayor |
| `FindDaPinIntentByManifest` | Buscar una intención de fijación por referencia de manifiesto. | Todo el libro mayor |
| `FindDaPinIntentByAlias` | Buscar una intención de fijación por alias. | Todo el libro mayor |
| `FindDaPinIntentByLaneEpochSequence` | Buscar una intención de fijación por carril, época y secuencia. | Todo el libro mayor |
| `FindMusubiExactPackageV1` | Leer el registro de un paquete exacto y sus revisiones actuales. | Cualquier cuenta |
| `FindMusubiExactReleaseV1` | Leer la instantánea de una versión exacta. | Cualquier cuenta |
| `FindMusubiProviderBundleAttestationV1` | Leer la atestación de un proveedor sobre un paquete de archivo. | Cualquier cuenta |
| `FindMusubiResolverIndexV1` | Recorrer por páginas el índice finalizado del resolutor. | Cualquier cuenta |
| `FindMusubiVersionsV1` | Recorrer por páginas las versiones finalizadas de un paquete. | Cualquier cuenta |
| `FindMusubiMaintainersV1` | Recorrer por páginas los mantenedores aceptados y las invitaciones pendientes. | Cualquier cuenta |
| `FindMusubiArchiveLocationsV1` | Recorrer por páginas las ubicaciones finalizadas de un archivo en SoraFS. | Cualquier cuenta |
| `FindMusubiArchiveRetentionV1` | Recorrer por páginas los registros de retención de archivos. | Cualquier cuenta |
| `FindMusubiAliasV1` | Leer el destino y la revisión actuales de un alias global. | Cualquier cuenta |
| `FindMusubiAliasHistoryV1` | Recorrer por páginas el historial inmutable de cambios de destino de un alias global. | Cualquier cuenta |
| `FindMusubiOrderedPrefixV1` | Recorrer por páginas los paquetes que comparten un prefijo estructural ordenado. | Cualquier cuenta |

## Oráculos y vinculaciones sociales {#oracles-and-social-bindings}

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindOracleFeeds` | Listar las fuentes de datos de oráculos. | Cualquier cuenta |
| `FindOracleFeedById` | Buscar una fuente de datos de oráculo. | Cualquier cuenta |
| `FindOracleHistoryByFeedId` | Listar el historial conservado de una fuente de datos. | Todo el libro mayor |
| `FindOracleProviderStatsByFeedId` | Listar las estadísticas de los proveedores de una fuente de datos. | Todo el libro mayor |
| `FindOracleProviderStatsByKey` | Buscar las estadísticas de un proveedor para una fuente de datos. | Todo el libro mayor |
| `FindOracleDisputes` | Listar las disputas de oráculos. | Todo el libro mayor |
| `FindOracleDisputesByFeedId` | Listar las disputas de una fuente de datos. | Todo el libro mayor |
| `FindOracleDisputeById` | Buscar una disputa. | Todo el libro mayor |
| `FindOracleChanges` | Listar los cambios propuestos en las fuentes de datos. | Todo el libro mayor |
| `FindOracleChangeById` | Buscar un cambio propuesto en una fuente de datos. | Todo el libro mayor |
| `FindDefiOracleAttestationsByKey` | Listar las atestaciones de oráculos DeFi de un dominio y un sujeto. | Todo el libro mayor |
| `FindLatestDefiOracleAttestation` | Buscar la atestación más reciente de oráculos DeFi de un dominio y un sujeto. | Todo el libro mayor |
| `FindTwitterBindingByHash` | Resolver una vinculación de Twitter por su hash. | Todo el libro mayor |
| `FindTwitterBindingsByUaid` | Listar las vinculaciones de Twitter de una cuenta universal. | Todo el libro mayor |

## Disparadores, contratos, transacciones y bloques {#triggers-contracts-transactions-and-blocks}

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindActiveTriggerIds` | Listar los ID de los disparadores activos. | Todo el libro mayor |
| `FindTriggers` | Listar los disparadores. | Todo el libro mayor |
| `FindTriggerById` | Buscar un disparador por su ID. | Todo el libro mayor |
| `FindContractManifestByArtifactId` | Buscar el manifiesto de un contrato inteligente por espacio de datos y hash del código. | Cualquier cuenta |
| `FindGameSessionById` | Buscar una sesión de juego. | Cualquier cuenta |
| `FindReplayGameSessionById` | Buscar una sesión de juego de reproducción con sus entradas firmadas. | Cualquier cuenta |
| `FindTransactions` | Listar las transacciones confirmadas. | Todo el libro mayor, o Cuenta consultada cuando el filtro selecciona una sola autoridad exacta |
| `FindBlocks` | Listar los bloques. | Todo el libro mayor |
| `FindBlockHeaders` | Listar las cabeceras de los bloques. | Todo el libro mayor |

## SoraFS {#sorafs}

Las consultas de SoraFS leen registros de almacenamiento que guarda el libro mayor.

| Consulta | Propósito | Acceso |
| --- | --- | --- |
| `FindSorafsProviderOwner` | Resolver el propietario de un proveedor de SoraFS. | Cualquier cuenta |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Leer un manifiesto de fijación o recorrerlos por páginas. | Cualquier cuenta |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Leer la política y los contadores del libro de órdenes de almacenamiento. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Leer órdenes. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Leer la cancelación de una orden. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Leer operaciones de compraventa. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Leer recibos de liquidación. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Leer canales de liquidación. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Recorrer por páginas los eventos del libro de órdenes. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Leer la política de reservas y alquileres. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Leer las cuentas de reserva de los proveedores. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Leer los movimientos de las reservas. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Leer las apelaciones sobre reservas. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Recorrer por páginas los eventos de las reservas. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Leer las tareas de reparación. | Cualquier cuenta |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Leer los contadores y los eventos de reparación. | Cualquier cuenta |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Leer los resultados de las pruebas de almacenamiento. | Cualquier cuenta |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | Leer la política de emisores de PoP y los contadores del registro. | Cualquier cuenta |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | Leer los compromisos de las credenciales PoP. | Cualquier cuenta |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | Leer las revocaciones de PoP. | Cualquier cuenta |
| `FindSorafsPopAuditDigestBySequence` | Leer una entrada de auditoría de PoP. | Cualquier cuenta |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Leer los compromisos de las fianzas de ciudadanía. | Todo el libro mayor |
| `FindSorafsReputationJournalAuthorityPolicy` | Leer la política de registradores de reputación. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` o `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Leer las entradas de reputación. | Cualquier cuenta |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Leer la política y los contadores de moderación. | Cualquier cuenta |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Leer una apelación o un caso. | Cualquier cuenta |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Leer el compromiso o la revelación de un miembro del jurado. | Cualquier cuenta |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Leer una impugnación o un resultado. | Cualquier cuenta |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Leer las penalizaciones por incomparecencia y los eventos. | Cualquier cuenta |
| `FindSorafsModerationJurorEligibility` | Leer si un miembro del jurado cumple los requisitos. | El miembro del jurado, o `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Leer una instantánea completa de moderación. | `CanManageSorafsModeration` |

## Filtrado y paginación {#filtering-and-pagination}

Use los constructores de colecciones del SDK o los comandos `list` del CLI para filtrar, ordenar, seleccionar campos y seguir los cursores de listado. Las consultas iterables firmadas devuelven elementos completos: su selector tiene una única disposición sin datos y nunca proyecta. El sobre de redacción JSON rechaza parámetros desconocidos, incluidos `ids_projection`, `lane_id` y `dsid`. Un cursor almacenado solo existe en el proceso de Torii que atendió la primera solicitud, por lo que debe enviar cada continuación a esa misma instancia hasta que no quede ningún cursor; tras un reinicio o una conmutación por error, vuelva a iniciar la consulta.

| Parámetro | Significado |
| --- | --- |
| `limit`, `offset` | Cuántas filas se devuelven en total y cuántas se omiten primero. |
| `fetch_size` | Cuántas filas se devuelven en un lote. El valor predeterminado es 100 y el máximo es 10 000. |
| `sort_by_metadata_key`, `order` | Ordenar las filas por una clave de metadatos, de forma ascendente o descendente. |

Cuando quedan más filas, la respuesta incluye un cursor. Envía el cursor al mismo endpoint de Torii, con la firma de la misma cuenta, para leer el lote siguiente.
