---
translation_locale: es
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Tokens de permiso {#permission-tokens}

Un token de permiso indica una operación que puede realizar una cuenta y, a menudo, el objeto exacto al que se aplica. En esta página se enumeran todos los tipos de token del modelo de datos del ejecutor, la carga útil que necesita cada uno y quién puede concederlo. Para la guía conceptual de roles y permisos, consulta [Permisos](/es/blockchain/permissions.md).

El ejecutor aplica las comprobaciones de permisos. Las reglas de esta página describen el ejecutor predeterminado. Una red que instala su propio ejecutor puede aplicar reglas distintas.

## Formato de los tokens {#token-format}

Un token es un objeto JSON con un `name` y un `payload`. La carga útil indica el objeto al que se aplica el token:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Un token sin campos tiene la carga útil `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

En las tablas siguientes, un guion en la columna de la carga útil significa `null`. Los nombres y las cargas útiles de los tokens deben coincidir de forma exacta. La red rechaza una concesión con un nombre desconocido.

## Tokens predeterminados {#default-tokens}

### Nodos, parámetros, roles y ejecutor {#peers-parameters-roles-and-executor}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanManagePeers` | — | Registrar nodos o anular su registro. |
| `CanSetParameters` | — | Definir los parámetros de configuración en la cadena. |
| `CanSetHijiriParameters` | — | Actualizar la política de comisiones de Hijiri y los registros de riesgo de las cuentas. Ningún cálculo de comisiones usa estos registros. |
| `CanManageRoles` | — | Registrar, conceder o revocar roles, o anular su registro. |
| `CanUpgradeExecutor` | — | Actualizar el ejecutor del entorno de ejecución. |

### Dominios {#domains}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanRegisterDomain` | — | Registrar un dominio. |
| `CanUnregisterDomain` | `domain` | Anular el registro de un dominio. |
| `CanModifyDomainMetadata` | `domain` | Modificar los metadatos de un dominio. |

### Cuentas y alias {#accounts-and-aliases}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Registrar una cuenta dentro de un dominio. |
| `CanUnregisterAccount` | `account` | Anular el registro de una cuenta. |
| `CanModifyAccountMetadata` | `account` | Modificar los metadatos de una cuenta. |
| `CanReplaceAccountController` | `account` | Sustituir el controlador de una cuenta. |
| `CanManageAccountAlias` | `scope` | Registrar, vincular o actualizar los alias de cuenta de un ámbito. |
| `CanResolveAccountAlias` | `scope` | Resolver los alias de cuenta de un ámbito. |
| `CanDelegateAccountAliasResolution` | `scope` | Conceder o revocar el acceso a la resolución de alias en un ámbito. |

Un `scope` selecciona un alias, un dominio o los alias situados en la raíz de un espacio de datos. Los tres tipos son independientes: el acceso a un dominio no incluye el acceso a su espacio de datos.

### Activos {#assets}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Anular el registro de una definición de activo. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Modificar los metadatos de una definición de activo. |
| `CanManageAssetDefinitionAlias` | `scope` | Registrar, vincular, borrar o sustituir los alias de definición de activo de un ámbito. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Gestionar la política confidencial y los roles de verificador de una definición de activo. |
| `CanManageKagemushaWallet` | `asset_definition` | Registrar la cuenta del firmante como reserva de un esquema de KAGEMUSHA. |
| `CanMintAssetWithDefinition` | `asset_definition` | Acuñar activos de una definición concreta. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Acuñar una definición en una sola cuenta exacta. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Quemar activos de una definición concreta. |
| `CanBurnAsset` | `asset` | Quemar un saldo de activo concreto. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Transferir activos de una definición concreta. |
| `CanTransferAsset` | `asset` | Transferir un saldo de activo concreto. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Modificar los metadatos de los saldos de una definición concreta. |
| `CanModifyAssetMetadata` | `asset` | Modificar los metadatos de un saldo de activo concreto. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Habilitar o deshabilitar las transferencias entrantes y salientes de una cuenta y un activo. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Fijar un límite diario de transferencia para las cuentas que tienen un alias en ese dominio y ese espacio de datos. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Fijar el saldo máximo que puede tener una cuenta. |

Consulta [Controles de transferencia de activos](/es/blockchain/financial-instruments.md#asset-transfer-controls) para ver los tres últimos tokens.

### NFT {#nfts}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Registrar un NFT en un dominio. |
| `CanUnregisterNft` | `nft` | Anular el registro de un NFT. |
| `CanTransferNft` | `nft` | Transferir un NFT. |
| `CanModifyNftMetadata` | `nft` | Modificar los metadatos de un NFT. |

### Depósito en garantía y liquidación {#escrow-and-settlement}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Resolver un depósito en garantía de activos en disputa. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Debitar un saldo para una sola liquidación exacta. |
| `CanPrepareAmx` | `approval` | Preparar un débito exacto para una transferencia entre espacios de datos. |
| `CanManageFxCorridors` | — | Delegar la gobernanza de los corredores FX. |
| `CanSetFxCorridorPolicy` | `policy_id` | Publicar la siguiente revisión de la política de un corredor FX. |

### Disparadores {#triggers}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Registrar un disparador que se ejecuta en nombre de otra cuenta. |
| `CanRegisterGlobalDataTrigger` | `authority` | Registrar un disparador de datos que observa objetos que no pertenecen a su autoridad. |
| `CanExecuteTrigger` | `trigger` | Ejecutar un disparador. |
| `CanUnregisterTrigger` | `trigger` | Anular el registro de un disparador. |
| `CanModifyTrigger` | `trigger` | Cambiar el número de repeticiones que le quedan a un disparador. |
| `CanModifyTriggerMetadata` | `trigger` | Modificar los metadatos de un disparador. |

### Contratos inteligentes {#smart-contracts}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Eliminar bytecode de contrato sin usar y delegar los hooks del ciclo de vida. |
| `CanGrantSmartContractCodeManagement` | — | Conceder o revocar `CanManageSmartContractCode`. |
| `CanUseContractPermission` | `contract`, `permission` | Usar un permiso que declara un contrato desplegado. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Ejecutar un hook del ciclo de vida de un contrato desplegado. |

Para registrar código de contrato no se necesita ningún token. Cualquier cuenta registrada puede registrar un artefacto verificado y pagar por ello.

### Lectura de datos del libro mayor {#reading-ledger-data}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Leer todo el estado del libro mayor, incluidas las listas de cuentas, los saldos, las transacciones y los bloques. |
| `CanReadAccountData` | `account` | Leer los datos privados de una cuenta. |
| `CanReadRestrictedDataspace` | `dataspace` | Leer los datos no públicos de un espacio de datos. |
| `CanReadCertifiedOriginals` | — | Leer los originales certificados completos de nombres de recursos y de autoridades. |
| `CanReadStateRow` | `table`, `key_hex` | Leer una fila exacta del estado global. |
| `CanReadStateScope` | `scope` | Leer las filas de estado de un ámbito sujeto a la gobernanza. |

En [Consultas](/es/reference/queries.md#who-can-run-a-query) se indica qué consultas necesitan estos tokens.

### Gobernanza {#governance}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Proponer el despliegue de un contrato. |
| `CanProposeRuntimeChangeSet` | — | Proponer que el Parlamento programe o cancele un conjunto de cambios del entorno de ejecución. |
| `CanProposeSccpRouteGovernance` | — | Enviar al Parlamento propuestas de gobernanza de SCCP. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Enviar una papeleta a un referéndum. |
| `CanEnactGovernance` | — | Promulgar un referéndum aprobado. |
| `CanManageParliament` | — | Gestionar los parámetros y los miembros del Parlamento. |
| `CanSlashGovernanceLock` | `referendum_id` | Penalizar los bloqueos de fianzas de gobernanza de un referéndum. |
| `CanRestituteGovernanceLock` | `referendum_id` | Devolver los bloqueos de fianzas de gobernanza penalizados después de una apelación. |
| `CanManageVerifyingKeys` | — | Registrar y rotar claves de verificación. |
| `CanManageConsensusKeys` | — | Gestionar las claves de consenso y los comités de avales. |
| `CanManageConfidentialParams` | — | Publicar parámetros confidenciales y cambiar el estado de su ciclo de vida. |
| `CanPublishContentBundle` | — | Publicar paquetes de contenido después del génesis. |

### Espacios de datos y patrocinadores de comisiones {#dataspaces-and-fee-sponsors}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Publicar manifiestos de capacidades para un espacio de datos. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Publicar, sustituir, revocar o hacer vencer el manifiesto de una cuenta universal. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Gestionar los manifiestos de las cuentas que tienen un alias en un dominio. |
| `CanManageFeeSponsorProgram` | `sponsor` | Gestionar los programas de patrocinio de comisiones de un patrocinador. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Inscribir o eliminar beneficiarios de un programa de patrocinio. |

### Soracloud {#soracloud}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanManageSoracloud` | — | Gestionar los servicios de Soracloud. |
| `CanGovernSoracloudFhe` | — | Regir la política de cálculo cifrado de Soracloud. |

### SoraFS {#sorafs}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Vincular o actualizar un alias de manifiesto. |
| `CanDeclareSorafsCapacity` | — | Declarar la capacidad de almacenamiento de un proveedor. |
| `CanSubmitSorafsTelemetry` | — | Enviar la telemetría de capacidad de un proveedor. |
| `CanFileSorafsCapacityDispute` | — | Presentar una disputa sobre capacidad. |
| `CanResolveSorafsCapacityDispute` | — | Registrar el resultado final de una disputa sobre capacidad. |
| `CanIssueSorafsReplicationOrder` | — | Emitir órdenes de replicación. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Completar el trabajo de replicación de un proveedor. |
| `CanSetSorafsPricing` | — | Fijar las tablas de precios. |
| `CanSetSorafsReservePolicy` | — | Regir el libro de reservas y alquileres. |
| `CanUpsertSorafsProviderCredit` | — | Crear o actualizar los registros de crédito de los proveedores. |
| `CanOperateSorafsRepair` | `provider_id` | Tramitar los tickets de reparación de un proveedor. |
| `CanManageSorafsModeration` | — | Configurar, abrir, resolver y finalizar votaciones de moderación. |
| `CanManageSorafsPopRegistry` | — | Activar o rotar la política de emisores de PoP. |
| `CanOperateSorafsPopIssuer` | — | Publicar el estado de las credenciales PoP y de sus revocaciones. |
| `CanManageSorafsProofOutcomePolicy` | — | Activar o rotar las claves de validación de las pruebas de almacenamiento. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Registrar los resultados de las pruebas de un proveedor. |
| `CanManageSorafsReputationJournalPolicy` | — | Activar o rotar la política de registradores de reputación. |
| `CanRecordSorafsReputationJournal` | — | Enviar entradas de reputación. |
| `CanManageSorafsStreamTokenGateway` | — | Regir las políticas y los operadores de las puertas de enlace de tokens de flujo. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Operar una puerta de enlace de tokens de flujo. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Comprobar una puerta de enlace de tokens de flujo como observador. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Configurar, inscribir o revocar la custodia de tokens de flujo. |
| `CanOperateSorafsStreamToken` | `provider_id` | Reservar, completar o hacer vencer operaciones de tokens de flujo. |
| `CanCheckSorafsStreamToken` | `provider_id` | Comprobar las operaciones de tokens de flujo como observador. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Configurar, inscribir o revocar la custodia de la promoción final. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Reservar, completar o hacer vencer operaciones de promoción final. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Comprobar la firma de la promoción final como observador. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Configurar, inscribir o revocar la custodia de la cuenta de transacciones. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Comprobar la custodia de la cuenta de transacciones como observador. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Configurar, inscribir o revocar la custodia del firmante de la topología. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Reservar, completar o hacer vencer la aprobación de la topología. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Comprobar la aprobación de la topología como observador. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Configurar, inscribir o revocar la custodia del manifiesto de versión. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Reservar, completar o hacer vencer operaciones del manifiesto de versión. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Comprobar la autoridad del manifiesto de versión como observador. |

### SoraNet y oráculos {#soranet-and-oracles}

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | Elegir quién puede emitir cotizaciones de VPN. |
| `CanIssueSoranetVpnQuote` | — | Emitir cotizaciones firmadas de arrendamientos de VPN. |
| `CanIngestSoranetPrivacy` | — | Enviar eventos o partes de privacidad de SoraNet. |
| `CanRegisterOracleFeed` | — | Registrar fuentes de datos de oráculos. |
| `CanProposeOracleChange` | — | Proponer cambios en las fuentes de datos de oráculos. |
| `CanVoteOracleChangeStage` | `stage` | Votar en una etapa de un cambio de oráculo. |
| `CanRollbackOracleChange` | — | Revertir un cambio de oráculo. |
| `CanResolveOracleDispute` | — | Resolver disputas de oráculos. |
| `CanManageTwitterBindings` | — | Registrar o revocar vinculaciones de Twitter. |

### NEVO DPN {#nevo-dpn}

Estos tokens asignan a las cuentas sus roles en los contratos de NEVO DPN.

| Token de permiso | Carga útil | Operación |
| --- | --- | --- |
| `DpnAdmin` | — | Administrar los contratos y gestionar los demás tokens de DPN. |
| `DpnUser` | — | Participar como usuario de la aplicación. |
| `DpnInori` | — | Ejecutar el flujo de trabajo de Inori. |
| `DpnSettlement` | — | Firmar liquidaciones. |
| `DpnEprGuard` | — | Actuar como guardián de origen de EPR. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Conceder `DpnUser` a las cuentas que tienen un alias en un dominio. |

## Quién puede conceder un token {#who-can-grant-a-token}

Después del génesis, dos tipos de cuenta pueden conceder o revocar un token:

- **El propietario del objeto que indica el token.** Por ejemplo, el propietario de una definición de activo puede conceder `CanMintAssetWithDefinition`, el titular de un activo puede conceder `CanTransferAsset` y el propietario de un dominio puede conceder `CanRegisterNft`.
- **Una cuenta que ya tiene exactamente el mismo token.** Puede transmitir el token a otras.

El titular de estos tokens no puede transmitirlos. Solo la cuenta indicada puede concederlos o revocarlos:

| Token de permiso | Quién lo concede |
| --- | --- |
| `CanReadAccountData` | La cuenta que indica el token. |
| `CanReadCertifiedOriginals` | Un titular de `CanReadAllLedgerData`. |
| `CanResolveAccountAlias` | El propietario del ámbito del alias o un titular de `CanDelegateAccountAliasResolution` para ese ámbito. |
| `CanManageAssetDefinitionAlias` para un alias exacto | El propietario del ámbito del alias. |
| `CanExecuteSettlement`, `CanPrepareAmx` | El propietario del saldo debitado. |
| `CanSetFxCorridorPolicy` | Un titular de `CanManageFxCorridors`. |
| `CanManageFeeSponsorProgram` | La cuenta patrocinadora. |
| `CanManageSmartContractCode` | Un titular de `CanGrantSmartContractCodeManagement`. |
| `CanIssueSoranetVpnQuote` | Un titular de `CanManageSoranetVpnQuoteIssuers`. |
| `CanGrantDpnUserForAccountDomain` y los tokens `Dpn` | Una cuenta que tiene `DpnAdmin` directamente. |

Algunos tokens con mucho poder solo se pueden conceder o revocar en el bloque génesis. Planifica quiénes serán sus titulares antes de poner en marcha una red:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Tokens que necesitan activación {#tokens-that-need-activation}

El ejecutor predeterminado no acepta estos tokens hasta que la gobernanza activa la función que los usa:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

El Parlamento concede `CanRegisterGlobalDataTrigger` a una sola cuenta exacta. Un rol no puede contenerlo.

## Propiedad {#ownership}

Los tokens de permiso que dependen del propietario deben hacer referencia a los ID de objeto canónicos que usa el modelo de datos actual. Por ejemplo, los permisos de cuenta se refieren a ID de cuenta canónicos sin dominio, los permisos de dominio se refieren a ID de dominio `domain.dataspace` y los permisos de activo se refieren a ID canónicos de definición de activo o de activo.

Cuando una transacción falla con un error de autorización, verifica ambos lados:

- la cuenta que firma la transacción es la cuenta canónica esperada
- el token de permiso o el rol se concedió para el ID de objeto exacto que se usa en la instrucción
