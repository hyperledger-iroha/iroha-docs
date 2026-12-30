---
translation_locale: ru
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Запросы {#queries}

Запросы Iroha читают состояние реестра, не изменяя его. Текущая модель данных предоставляет два общих вида запросов:

- **одиночные запросы**, которые возвращают один объект или одно значение
- **итерируемые запросы**, которые возвращают пакеты целых элементов

Используйте типизированные построители SDK или CLI, а не собирайте конверты запросов вручную. Ниже перечислены текущие типы запросов, которые предоставляет `iroha_data_model::query`.

Для списков в приложениях используйте [запросы к коллекциям Torii](/ru/cookbook/query-ledger-state.md), которые поддерживают фильтрацию, сортировку, выбор полей, агрегаты и постраничный просмотр по курсору. Подписанный `POST /v1/query` допускает одиночные запросы и десять итерируемых запусков. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` и `FindAssetEscrowsByAssetDefinitionV1` требуют режима эфемерного курсора, который возвращает первый пакет без продолжения. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` и `FindAssetFiLinkV1` также допускают сохранённые курсоры. Все десять требуют предиката, совпадающего со всем, ограниченного подсчёта, нулевого смещения и отсутствия сортировки по метаданным. Torii отклоняет любую другую итерируемую форму с HTTP 400 `query_validation_failed` и сообщением, которое начинается с `signed_query_shape_not_admitted`, называет запрос и перечисляет конечные точки коллекций. Приведённый ниже каталог также охватывает запросы, используемые при исполнении в блокчейне; наличие запроса здесь не означает, что подписанный `/v1/query` его допускает.

## Кто может выполнить запрос {#who-can-run-a-query}

Запрос подписывает зарегистрированный аккаунт, а исполнитель проверяет, что этому аккаунту разрешено читать. Столбец **Доступ** в каждой таблице использует следующие значения, действующие при исполнителе по умолчанию:

| Доступ | Кто может выполнить запрос |
| --- | --- |
| Любой аккаунт | Любой зарегистрированный аккаунт. |
| Субъект | Аккаунт, к которому относится запрос, держатель `CanReadAccountData` для этого аккаунта или держатель `CanReadAllLedgerData`. |
| Весь реестр | Держатель `CanReadAllLedgerData`. |

Другие значения называют нужный аккаунт или [токен разрешения](/ru/reference/permissions.md). `CanReadAllLedgerData` можно выдать только в генезис-блоке, поэтому выберите его держателей до запуска сети.

## Среда выполнения и конфигурация {#runtime-and-configuration}

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindAbiVersion` | Получить версию ABI исполнителя. | Любой аккаунт |
| `FindExecutorDataModel` | Получить описание модели данных исполнителя. | Любой аккаунт |
| `FindParameters` | Получить хранящиеся в реестре параметры конфигурации исполнителя. | Любой аккаунт |

## Аккаунты и разрешения {#accounts-and-permissions}

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindAccountById` | Найти один аккаунт по каноническому ID аккаунта. | Субъект |
| `FindAccountController` | Получить ключ или политику мультиподписи, которые управляют аккаунтом. | Субъект |
| `FindAccountByAlias` | Найти аккаунт по его псевдониму. | `CanResolveAccountAlias` |
| `FindAccounts` | Получить список зарегистрированных аккаунтов. | Весь реестр |
| `FindAccountIds` | Получить список ID зарегистрированных аккаунтов. | Весь реестр |
| `FindAccountsWithAsset` | Получить список аккаунтов, у которых есть актив заданного определения. | Весь реестр |
| `FindAliasesByAccountId` | Получить список псевдонимов, привязанных к аккаунту. | Субъект и `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Найти политику восстановления для псевдонима. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Найти запрос на восстановление для псевдонима. | `CanResolveAccountAlias` |
| `FindRoles` | Получить список ролей. | Весь реестр |
| `FindRoleIds` | Получить список ID ролей. | Весь реестр |
| `FindRolesByAccountId` | Получить список ролей, выданных аккаунту. | Субъект |
| `FindPermissionsByAccountId` | Получить список разрешений, выданных аккаунту. | Субъект |

## Домены и узлы {#domains-and-peers}

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindDomainById` | Найти один домен по `DomainId`. | Любой аккаунт |
| `FindDomains` | Получить список зарегистрированных доменов. | Любой аккаунт |
| `FindDomainsByAccountId` | Получить список доменов, которыми владеет аккаунт. | Субъект |
| `FindDomainEndorsements` | Получить список записей об одобрении домена. | Весь реестр |
| `FindDomainEndorsementPolicy` | Получить политику одобрения домена. | Любой аккаунт |
| `FindDomainCommittee` | Получить комитет домена. | Любой аккаунт |
| `FindPeers` | Получить список доверенных узлов, известных реестру. | Весь реестр |

## Активы, NFT и RWA {#assets-nfts-and-rwas}

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindAssets` | Получить список балансов активов. | Весь реестр |
| `FindAssetDefinitions` | Получить список определений активов. | Весь реестр |
| `FindAssetsByAccountId` | Получить список активов, которые хранит аккаунт. | Субъект |
| `FindAssetById` | Найти один баланс актива по `AssetId`. | Субъект (держатель) |
| `FindAssetDefinitionById` | Найти одно определение актива по ID. | Любой аккаунт |
| `FindAssetDefinitionDirectHome` | Найти пространство данных, которое напрямую владеет определением актива. | Любой аккаунт |
| `FindNfts` | Получить список NFT. | Весь реестр |
| `FindNftById` | Найти один NFT по ID. | Весь реестр |
| `FindNftsByAccountId` | Получить список NFT, которыми владеет аккаунт. | Субъект |
| `FindNftSaleOfferById` | Найти одно предложение о продаже NFT. | Весь реестр |
| `FindRwas` | Получить список зарегистрированных партий активов реального мира. | Весь реестр |

Эти запросы читают записи об идентичности и учреждениях, которые владелец актива может прикрепить к определению:

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Получить список политик актива для отдельных лиц или выбрать одну из них. | Владелец определения |
| `FindAssetUidEnrollmentV1` | Показать, требует ли актив, чтобы каждый держатель был подключён. | Владелец определения |
| `FindAssetFiContextV1` | Получить контекст актива, связанный с финансовыми учреждениями. | Владелец определения |
| `FindAssetFiLinkV1` | Получить учреждение, с которым связан кошелёк для данного актива. | Владелец определения или кошелёк |
| `FindAssetFiTransferReceiptV1` | Найти одну квитанцию о переводе в учреждение. | Владелец определения или кошелёк |

## Финансовые инструменты {#financial-instruments}

Инструкции, которые создают эти записи, описаны в разделе [Финансовые инструменты](/ru/blockchain/financial-instruments.md).

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindBonds` | Получить список облигаций. | Весь реестр |
| `FindBondById` | Найти одну облигацию. | Весь реестр |
| `FindRepoAgreements` | Получить список соглашений РЕПО. | Весь реестр |
| `FindSettlementReceiptById` | Найти квитанцию одного завершённого расчёта. | Субъект (аккаунт из ID расчёта) |
| `FindFxCorridorPolicyRegistry` | Получить все политики валютных коридоров FX. | Весь реестр |
| `FindFxCorridorPolicyById` | Найти одну политику валютного коридора FX. | Весь реестр |

## Записи эскроу и доказательств {#escrow-and-proof-records}

Запросы эскроу позволяют просматривать записи, созданные [ISI встроенного эскроу активов](/ru/blockchain/escrow.md), включая эскроу торговой площадки, обобщённые блокировки активов и условные эскроу.

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindAssetEscrows` | Получить список записей об эскроу активов. | Весь реестр |
| `FindAssetEscrowById` | Найти одно эскроу актива по ID. | Весь реестр |
| `FindAssetEscrowsBySeller` | Получить список эскроу активов по продавцу. | Субъект (продавец) |
| `FindAssetEscrowsByBuyer` | Получить список эскроу активов по покупателю. | Субъект (покупатель) |
| `FindAssetEscrowsByStatus` | Получить список эскроу активов по статусу. | Весь реестр |
| `FindAssetEscrowsByAssetDefinitionV1` | Получить список всех эскроу одного определения актива. | Владелец определения |
| `FindProofRecordById` | Найти одну запись о доказательстве по ID. | Весь реестр |
| `FindProofRecords` | Получить список записей о доказательствах. | Весь реестр |
| `FindProofRecordsByBackend` | Получить список записей о доказательствах для одного бэкенда доказательств. | Весь реестр |
| `FindProofRecordsByStatus` | Получить список записей о доказательствах по статусу. | Весь реестр |
| `FindExecutionProofVerificationById` | Найти квитанцию одного проверенного доказательства выполнения. | Любой аккаунт |

## SORA Nexus, Доступность данных и пакеты {#nexus-data-availability-and-packages}

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Получить список программ спонсирования комиссий. | Весь реестр |
| `FindFeeSponsorProgramIds` | Получить список ID программ спонсирования комиссий. | Весь реестр |
| `FindFeeSponsorProgramById` | Найти одну программу спонсирования комиссий. | Субъект (спонсор) |
| `FindFeeSponsorProgramsBySponsor` | Получить список программ одного спонсора. | Субъект (спонсор) |
| `FindDataspaceNameOwnerById` | Определить владельца имени пространства данных. | Любой аккаунт |
| `FindDaPinIntentByTicket` | Найти намерение закрепления для доступности данных по билету. | Весь реестр |
| `FindDaPinIntentByManifest` | Найти намерение закрепления по ссылке на манифест. | Весь реестр |
| `FindDaPinIntentByAlias` | Найти намерение закрепления по псевдониму. | Весь реестр |
| `FindDaPinIntentByLaneEpochSequence` | Найти намерение закрепления по полосе, эпохе и порядковому номеру. | Весь реестр |
| `FindMusubiExactPackageV1` | Прочитать запись одного конкретного пакета и её текущие ревизии. | Любой аккаунт |
| `FindMusubiExactReleaseV1` | Прочитать снимок одного конкретного релиза. | Любой аккаунт |
| `FindMusubiProviderBundleAttestationV1` | Прочитать аттестацию комплекта архива от одного поставщика. | Любой аккаунт |
| `FindMusubiResolverIndexV1` | Постранично прочитать окончательно зафиксированный индекс резолвера. | Любой аккаунт |
| `FindMusubiVersionsV1` | Постранично прочитать окончательно зафиксированные версии одного пакета. | Любой аккаунт |
| `FindMusubiMaintainersV1` | Постранично прочитать принятых сопровождающих и ожидающие приглашения. | Любой аккаунт |
| `FindMusubiArchiveLocationsV1` | Постранично прочитать окончательно зафиксированные расположения одного архива в SoraFS. | Любой аккаунт |
| `FindMusubiArchiveRetentionV1` | Постранично прочитать записи о хранении архивов. | Любой аккаунт |
| `FindMusubiAliasV1` | Прочитать текущую цель и ревизию глобального псевдонима. | Любой аккаунт |
| `FindMusubiAliasHistoryV1` | Постранично прочитать неизменяемую историю перенаправлений глобального псевдонима. | Любой аккаунт |
| `FindMusubiOrderedPrefixV1` | Постранично прочитать пакеты с одним упорядоченным структурным префиксом. | Любой аккаунт |

## Оракулы и привязки социальных сетей {#oracles-and-social-bindings}

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindOracleFeeds` | Получить список потоков данных оракулов. | Любой аккаунт |
| `FindOracleFeedById` | Найти один поток данных оракула. | Любой аккаунт |
| `FindOracleHistoryByFeedId` | Получить сохранённую историю потока данных. | Весь реестр |
| `FindOracleProviderStatsByFeedId` | Получить статистику поставщиков для потока данных. | Весь реестр |
| `FindOracleProviderStatsByKey` | Найти статистику одного поставщика для одного потока данных. | Весь реестр |
| `FindOracleDisputes` | Получить список споров об оракулах. | Весь реестр |
| `FindOracleDisputesByFeedId` | Получить список споров о потоке данных. | Весь реестр |
| `FindOracleDisputeById` | Найти один спор. | Весь реестр |
| `FindOracleChanges` | Получить список предложенных изменений потоков данных. | Весь реестр |
| `FindOracleChangeById` | Найти одно предложенное изменение потока данных. | Весь реестр |
| `FindDefiOracleAttestationsByKey` | Получить список аттестаций оракулов DeFi для домена и субъекта. | Весь реестр |
| `FindLatestDefiOracleAttestation` | Найти последнюю аттестацию оракула DeFi для домена и субъекта. | Весь реестр |
| `FindTwitterBindingByHash` | Найти привязку Twitter по хешу. | Весь реестр |
| `FindTwitterBindingsByUaid` | Получить список привязок Twitter универсального аккаунта. | Весь реестр |

## Триггеры, контракты, транзакции и блоки {#triggers-contracts-transactions-and-blocks}

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindActiveTriggerIds` | Получить список ID активных триггеров. | Весь реестр |
| `FindTriggers` | Получить список триггеров. | Весь реестр |
| `FindTriggerById` | Найти один триггер по ID. | Весь реестр |
| `FindContractManifestByArtifactId` | Найти манифест смарт-контракта по пространству данных и хешу кода. | Любой аккаунт |
| `FindGameSessionById` | Найти одну игровую сессию. | Любой аккаунт |
| `FindReplayGameSessionById` | Найти одну игровую сессию с воспроизведением вместе с её подписанными входными данными. | Любой аккаунт |
| `FindTransactions` | Получить список зафиксированных транзакций. | Весь реестр или Субъект, если фильтр выбирает один конкретный полномочный аккаунт |
| `FindBlocks` | Получить список блоков. | Весь реестр |
| `FindBlockHeaders` | Получить список заголовков блоков. | Весь реестр |

## SoraFS {#sorafs}

Запросы SoraFS читают записи о хранилище, которые содержит реестр.

| Запрос | Назначение | Доступ |
| --- | --- | --- |
| `FindSorafsProviderOwner` | Определить владельца поставщика SoraFS. | Любой аккаунт |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Прочитать один манифест закрепления или просмотреть их постранично. | Любой аккаунт |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Прочитать политику и счётчики книги заявок на хранилище. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Прочитать заявки. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Прочитать отмену заявки. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Прочитать сделки. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Прочитать квитанции о расчётах. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Прочитать расчётные каналы. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Постранично прочитать события книги заявок. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Прочитать политику резервов и арендной платы. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Прочитать резервные аккаунты поставщиков. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Прочитать движения резервов. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Прочитать апелляции по резервам. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Постранично прочитать события резервов. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Прочитать задачи восстановления. | Любой аккаунт |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Прочитать счётчики и события восстановления. | Любой аккаунт |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Прочитать результаты доказательств хранения. | Любой аккаунт |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | Прочитать политику эмитента PoP и счётчики этого реестра. | Любой аккаунт |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | Прочитать коммитменты учётных данных PoP. | Любой аккаунт |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | Прочитать отзывы PoP. | Любой аккаунт |
| `FindSorafsPopAuditDigestBySequence` | Прочитать одну запись аудита PoP. | Любой аккаунт |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Прочитать коммитменты гражданских залогов. | Весь реестр |
| `FindSorafsReputationJournalAuthorityPolicy` | Прочитать политику регистратора репутации. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` или `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Прочитать записи о репутации. | Любой аккаунт |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Прочитать политику и счётчики модерации. | Любой аккаунт |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Прочитать одну апелляцию или одно дело. | Любой аккаунт |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Прочитать коммитмент присяжного или его раскрытие. | Любой аккаунт |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Прочитать возражение или результат. | Любой аккаунт |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Прочитать штрафы за неявку и события. | Любой аккаунт |
| `FindSorafsModerationJurorEligibility` | Прочитать, допущен ли присяжный. | Присяжный или `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Прочитать полный снимок модерации. | `CanManageSorafsModeration` |

## Фильтрация и постраничная выдача {#filtering-and-pagination}

Используйте построители SDK для коллекций или команды CLI `list`, чтобы фильтровать, сортировать, выбирать поля и следовать курсорам списков. Подписанные итерируемые запросы возвращают элементы целиком: их селектор имеет одну схему без данных и никогда не выполняет проекцию. JSON-оболочка для составления запросов отклоняет неизвестные параметры, включая `ids_projection`, `lane_id` и `dsid`. Сохранённый курсор существует только в процессе Torii, обслужившем первый запрос, поэтому отправляйте каждое продолжение тому же экземпляру, пока курсоры не закончатся; после перезапуска или переключения на резерв начните запрос заново.

| Параметр | Смысл |
| --- | --- |
| `limit`, `offset` | Сколько строк вернуть всего и сколько строк сначала пропустить. |
| `fetch_size` | Сколько строк вернуть в одном пакете. По умолчанию 100, максимум 10 000. |
| `sort_by_metadata_key`, `order` | Сортировать строки по ключу метаданных по возрастанию или по убыванию. |

Если остались ещё строки, ответ содержит курсор. Чтобы прочитать следующий пакет, отправьте этот курсор на ту же конечную точку Torii с подписью того же аккаунта.
