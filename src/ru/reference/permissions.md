---
translation_locale: ru
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Токены разрешений {#permission-tokens}

Токен разрешения называет одну операцию, которую может выполнять аккаунт, и часто — конкретный объект, к которому она относится. На этой странице перечислены все типы токенов из модели данных исполнителя, полезная нагрузка каждого из них и то, кто может его выдавать. Концептуальное руководство по ролям и разрешениям см. в разделе [Разрешения](/ru/blockchain/permissions.md).

Проверку разрешений обеспечивает исполнитель. Правила на этой странице описывают исполнитель по умолчанию. Сеть, которая устанавливает собственный исполнитель, может применять другие правила.

## Формат токена {#token-format}

Токен — это объект JSON с полями `name` и `payload`. Полезная нагрузка называет объект, к которому относится токен:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

У токена без полей полезная нагрузка равна `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

В таблицах ниже прочерк в столбце полезной нагрузки означает `null`. Имена и полезные нагрузки токенов сравниваются точно. Сеть отклоняет выдачу токена с неизвестным именем.

## Токены по умолчанию {#default-tokens}

### Узлы, параметры, роли и исполнитель {#peers-parameters-roles-and-executor}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanManagePeers` | — | Регистрировать узлы и отменять их регистрацию. |
| `CanSetParameters` | — | Задавать параметры конфигурации в реестре. |
| `CanSetHijiriParameters` | — | Обновлять политику комиссий Hijiri и записи о рисках аккаунтов. Ни один расчёт комиссии эти записи не использует. |
| `CanManageRoles` | — | Регистрировать роли, отменять их регистрацию, выдавать и отзывать роли. |
| `CanUpgradeExecutor` | — | Обновлять исполнитель среды выполнения. |

### Домены {#domains}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanRegisterDomain` | — | Регистрировать домен. |
| `CanUnregisterDomain` | `domain` | Отменять регистрацию домена. |
| `CanModifyDomainMetadata` | `domain` | Изменять метаданные домена. |

### Аккаунты и псевдонимы {#accounts-and-aliases}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Регистрировать аккаунт в домене. |
| `CanUnregisterAccount` | `account` | Отменять регистрацию аккаунта. |
| `CanModifyAccountMetadata` | `account` | Изменять метаданные аккаунта. |
| `CanReplaceAccountController` | `account` | Заменять контроллер аккаунта. |
| `CanManageAccountAlias` | `scope` | Регистрировать, привязывать и обновлять псевдонимы аккаунтов в области действия. |
| `CanResolveAccountAlias` | `scope` | Разрешать псевдонимы аккаунтов в области действия. |
| `CanDelegateAccountAliasResolution` | `scope` | Выдавать и отзывать доступ к разрешению псевдонимов в области действия. |

Поле `scope` выбирает один псевдоним, один домен или псевдонимы в корне одного пространства данных. Эти три вида независимы: доступ к домену не включает доступ к его пространству данных.

### Активы {#assets}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Отменять регистрацию определения актива. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Изменять метаданные определения актива. |
| `CanManageAssetDefinitionAlias` | `scope` | Регистрировать, привязывать, удалять и заменять псевдонимы определений активов в области действия. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Управлять конфиденциальной политикой и ролями проверяющих для определения актива. |
| `CanManageKagemushaWallet` | `asset_definition` | Регистрировать аккаунт подписанта как резерв схемы KAGEMUSHA. |
| `CanMintAssetWithDefinition` | `asset_definition` | Выпускать активы конкретного определения. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Выпускать активы одного определения на один конкретный аккаунт. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Уничтожать активы конкретного определения. |
| `CanBurnAsset` | `asset` | Уничтожать конкретный баланс актива. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Переводить активы конкретного определения. |
| `CanTransferAsset` | `asset` | Переводить конкретный баланс актива. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Изменять метаданные балансов конкретного определения. |
| `CanModifyAssetMetadata` | `asset` | Изменять метаданные конкретного баланса актива. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Включать и отключать входящие и исходящие переводы для одного аккаунта и актива. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Задавать дневной лимит переводов для аккаунтов с псевдонимом в этом домене и пространстве данных. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Задавать наибольший баланс, который может хранить один аккаунт. |

Последние три токена описаны в разделе [Ограничения переводов актива](/ru/blockchain/financial-instruments.md#asset-transfer-controls).

### NFT {#nfts}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Регистрировать NFT в домене. |
| `CanUnregisterNft` | `nft` | Отменять регистрацию NFT. |
| `CanTransferNft` | `nft` | Передавать NFT. |
| `CanModifyNftMetadata` | `nft` | Изменять метаданные NFT. |

### Эскроу и расчёты {#escrow-and-settlement}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Разрешать спор по эскроу актива. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Списывать средства с одного баланса для одного конкретного расчёта. |
| `CanPrepareAmx` | `approval` | Подготавливать одно конкретное списание для перевода между пространствами данных. |
| `CanManageFxCorridors` | — | Делегировать управление валютными коридорами FX. |
| `CanSetFxCorridorPolicy` | `policy_id` | Публиковать следующую ревизию политики одного валютного коридора FX. |

### Триггеры {#triggers}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Регистрировать триггер, который работает от имени другого аккаунта. |
| `CanRegisterGlobalDataTrigger` | `authority` | Регистрировать триггер данных, который следит за объектами, не принадлежащими его полномочному аккаунту. |
| `CanExecuteTrigger` | `trigger` | Выполнять триггер. |
| `CanUnregisterTrigger` | `trigger` | Отменять регистрацию триггера. |
| `CanModifyTrigger` | `trigger` | Изменять оставшееся число повторений триггера. |
| `CanModifyTriggerMetadata` | `trigger` | Изменять метаданные триггера. |

### Смарт-контракты {#smart-contracts}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Удалять неиспользуемый байт-код контрактов и делегировать обработчики жизненного цикла. |
| `CanGrantSmartContractCodeManagement` | — | Выдавать и отзывать `CanManageSmartContractCode`. |
| `CanUseContractPermission` | `contract`, `permission` | Использовать разрешение, которое объявляет один развёрнутый контракт. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Запускать один обработчик жизненного цикла одного развёрнутого контракта. |

Для регистрации кода контракта токен не нужен. Любой зарегистрированный аккаунт может зарегистрировать проверенный артефакт и оплатить это.

### Чтение данных реестра {#reading-ledger-data}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Читать всё состояние реестра, включая списки аккаунтов, балансы, транзакции и блоки. |
| `CanReadAccountData` | `account` | Читать приватные данные одного аккаунта. |
| `CanReadRestrictedDataspace` | `dataspace` | Читать непубличные данные одного пространства данных. |
| `CanReadCertifiedOriginals` | — | Читать полные сертифицированные оригиналы записей об именах ресурсов и полномочных аккаунтах. |
| `CanReadStateRow` | `table`, `key_hex` | Читать одну конкретную строку глобального состояния. |
| `CanReadStateScope` | `scope` | Читать строки состояния в одной области, утверждённой управлением. |

В разделе [Запросы](/ru/reference/queries.md#who-can-run-a-query) указано, для каких запросов нужны эти токены.

### Управление {#governance}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Предлагать развёртывание контракта. |
| `CanProposeRuntimeChangeSet` | — | Предлагать Парламенту запланировать или отменить набор изменений среды выполнения. |
| `CanProposeSccpRouteGovernance` | — | Подавать в Парламент предложения по управлению SCCP. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Подавать бюллетень на референдуме. |
| `CanEnactGovernance` | — | Вводить в действие одобренный референдум. |
| `CanManageParliament` | — | Управлять параметрами и составом Парламента. |
| `CanSlashGovernanceLock` | `referendum_id` | Списывать в наказание заблокированные залоги управления по референдуму. |
| `CanRestituteGovernanceLock` | `referendum_id` | Возвращать после апелляции списанные в наказание залоги управления. |
| `CanManageVerifyingKeys` | — | Регистрировать ключи проверки доказательств и выполнять их ротацию. |
| `CanManageConsensusKeys` | — | Управлять ключами консенсуса и комитетами одобрения. |
| `CanManageConfidentialParams` | — | Публиковать конфиденциальные параметры и менять состояние их жизненного цикла. |
| `CanPublishContentBundle` | — | Публиковать бандлы содержимого после генезиса. |

### Пространства данных и спонсоры комиссий {#dataspaces-and-fee-sponsors}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Публиковать манифесты возможностей для пространства данных. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Публиковать, заменять и отзывать манифест одного универсального аккаунта или прекращать его действие. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Управлять манифестами для аккаунтов с псевдонимом в одном домене. |
| `CanManageFeeSponsorProgram` | `sponsor` | Управлять программами спонсирования комиссий одного спонсора. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Подключать получателей к одной программе спонсирования и удалять их из неё. |

### Soracloud {#soracloud}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanManageSoracloud` | — | Управлять сервисами Soracloud. |
| `CanGovernSoracloudFhe` | — | Управлять политикой вычислений над зашифрованными данными в Soracloud. |

### SoraFS {#sorafs}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Привязывать и обновлять псевдоним манифеста. |
| `CanDeclareSorafsCapacity` | — | Заявлять ёмкость хранилища поставщика. |
| `CanSubmitSorafsTelemetry` | — | Отправлять телеметрию ёмкости поставщика. |
| `CanFileSorafsCapacityDispute` | — | Открывать спор о ёмкости. |
| `CanResolveSorafsCapacityDispute` | — | Записывать окончательный результат спора о ёмкости. |
| `CanIssueSorafsReplicationOrder` | — | Выдавать заказы на репликацию. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Завершать работу одного поставщика по репликации. |
| `CanSetSorafsPricing` | — | Задавать тарифные сетки. |
| `CanSetSorafsReservePolicy` | — | Управлять реестром резервов и арендной платы. |
| `CanUpsertSorafsProviderCredit` | — | Создавать и обновлять записи о кредите поставщика. |
| `CanOperateSorafsRepair` | `provider_id` | Обрабатывать заявки на восстановление для одного поставщика. |
| `CanManageSorafsModeration` | — | Настраивать, открывать, разрешать и завершать голосования по модерации. |
| `CanManageSorafsPopRegistry` | — | Активировать политику эмитента PoP или выполнять её ротацию. |
| `CanOperateSorafsPopIssuer` | — | Публиковать состояние учётных данных PoP и их отзывов. |
| `CanManageSorafsProofOutcomePolicy` | — | Активировать ключи проверки доказательств хранения или выполнять их ротацию. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Записывать результаты доказательств для одного поставщика. |
| `CanManageSorafsReputationJournalPolicy` | — | Активировать политику регистратора репутации или выполнять её ротацию. |
| `CanRecordSorafsReputationJournal` | — | Отправлять записи о репутации. |
| `CanManageSorafsStreamTokenGateway` | — | Управлять политиками и операторами шлюзов потоковых токенов. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Эксплуатировать один шлюз потоковых токенов. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Проверять один шлюз потоковых токенов в роли наблюдателя. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Настраивать, подключать и отзывать ответственное хранение для потоковых токенов. |
| `CanOperateSorafsStreamToken` | `provider_id` | Резервировать и завершать операции с потоковыми токенами или прекращать их по истечении срока. |
| `CanCheckSorafsStreamToken` | `provider_id` | Проверять операции с потоковыми токенами в роли наблюдателя. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Настраивать, подключать и отзывать ответственное хранение для финального продвижения. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Резервировать и завершать операции финального продвижения или прекращать их по истечении срока. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Проверять подписание финального продвижения в роли наблюдателя. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Настраивать, подключать и отзывать ответственное хранение для аккаунта транзакций. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Проверять ответственное хранение для аккаунта транзакций в роли наблюдателя. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Настраивать, подключать и отзывать ответственное хранение для подписанта топологии. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Резервировать и завершать одобрение топологии или прекращать его по истечении срока. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Проверять одобрение топологии в роли наблюдателя. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Настраивать, подключать и отзывать ответственное хранение для манифеста релиза. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Резервировать и завершать операции с манифестом релиза или прекращать их по истечении срока. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Проверять полномочный аккаунт манифеста релиза в роли наблюдателя. |

### SoraNet и оракулы {#soranet-and-oracles}

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | Выбирать, кто может выдавать котировки VPN. |
| `CanIssueSoranetVpnQuote` | — | Выдавать подписанные котировки аренды VPN. |
| `CanIngestSoranetPrivacy` | — | Отправлять события или доли приватности SoraNet. |
| `CanRegisterOracleFeed` | — | Регистрировать потоки данных оракулов. |
| `CanProposeOracleChange` | — | Предлагать изменения потоков данных оракулов. |
| `CanVoteOracleChangeStage` | `stage` | Голосовать на одном этапе изменения оракула. |
| `CanRollbackOracleChange` | — | Откатывать изменение оракула. |
| `CanResolveOracleDispute` | — | Разрешать споры об оракулах. |
| `CanManageTwitterBindings` | — | Записывать и отзывать привязки Twitter. |

### NEVO DPN {#nevo-dpn}

Эти токены задают роли аккаунтов в контрактах NEVO DPN.

| Токен разрешения | Полезная нагрузка | Операция |
| --- | --- | --- |
| `DpnAdmin` | — | Администрировать контракты и управлять остальными токенами DPN. |
| `DpnUser` | — | Участвовать в качестве пользователя приложения. |
| `DpnInori` | — | Выполнять рабочий процесс Inori. |
| `DpnSettlement` | — | Подписывать расчёты. |
| `DpnEprGuard` | — | Выполнять роль стража источника EPR. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Выдавать `DpnUser` аккаунтам с псевдонимом в одном домене. |

## Кто может выдавать токен {#who-can-grant-a-token}

После генезиса выдавать или отзывать токен могут аккаунты двух видов:

- **Владелец объекта, который указан в токене.** Например, владелец определения актива может выдать `CanMintAssetWithDefinition`, держатель актива — `CanTransferAsset`, а владелец домена — `CanRegisterNft`.
- **Аккаунт, у которого уже есть точно такой же токен.** Он может передать токен дальше.

Следующие токены держатель передать дальше не может. Выдавать или отзывать их может только указанный аккаунт:

| Токен разрешения | Кто его выдаёт |
| --- | --- |
| `CanReadAccountData` | Аккаунт, указанный в токене. |
| `CanReadCertifiedOriginals` | Держатель `CanReadAllLedgerData`. |
| `CanResolveAccountAlias` | Владелец области псевдонимов или держатель `CanDelegateAccountAliasResolution` для неё. |
| `CanManageAssetDefinitionAlias` для одного конкретного псевдонима | Владелец области псевдонимов. |
| `CanExecuteSettlement`, `CanPrepareAmx` | Владелец баланса, с которого списываются средства. |
| `CanSetFxCorridorPolicy` | Держатель `CanManageFxCorridors`. |
| `CanManageFeeSponsorProgram` | Аккаунт спонсора. |
| `CanManageSmartContractCode` | Держатель `CanGrantSmartContractCodeManagement`. |
| `CanIssueSoranetVpnQuote` | Держатель `CanManageSoranetVpnQuoteIssuers`. |
| `CanGrantDpnUserForAccountDomain` и токены `Dpn` | Аккаунт, у которого напрямую есть `DpnAdmin`. |

Некоторые токены с широкими полномочиями можно выдавать или отзывать только в генезис-блоке. Спланируйте их держателей до запуска сети:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Токены, для которых нужна активация {#tokens-that-need-activation}

Исполнитель по умолчанию не принимает эти токены, пока управление не активирует функцию, которая их использует:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` выдаёт Парламент одному конкретному аккаунту. Роль не может содержать этот токен.

## Владение {#ownership}

Токены разрешений, зависящие от владельца, должны ссылаться на канонические ID объектов, которые использует текущая модель данных. Например, разрешения для аккаунтов ссылаются на канонические ID аккаунтов без домена, разрешения для доменов — на ID доменов вида `domain.dataspace`, а разрешения для активов — на канонические ID определений активов или активов.

Если транзакция завершается ошибкой авторизации, проверьте обе стороны:

- аккаунт, который подписывает транзакцию, — это ожидаемый канонический аккаунт
- токен разрешения или роль выданы именно для того ID объекта, который указан в инструкции
