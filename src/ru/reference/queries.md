---
translation_locale: ru
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Запросы {#queries}

Iroha запросы считывают состояние распределённого реестра блокчейна без его изменения. Текущая модель данных предлагает две основные формы запросов:

- единственные запросы, которые возвращают один объект или одно значение
- **итерируемые запросы**, которые возвращают пакеты целых элементов

Используйте типизированные построители SDK или CLI вместо ручного создания контейнеров данных запроса. Ниже приведены названия текущих типов запросов, доступных через `iroha_data_model::query`.

Для списков в приложениях используйте [запросы к коллекциям Torii](/ru/cookbook/query-ledger-state.md), которые поддерживают фильтрацию, сортировку, выбор полей, агрегаты и постраничный просмотр по курсору. Подписанный `POST /v1/query` допускает одиночные запросы и десять итерируемых запусков. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` и `FindAssetEscrowsByAssetDefinitionV1` требуют режима эфемерного курсора, который возвращает первый пакет без продолжения. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` и `FindAssetFiLinkV1` также допускают сохранённые курсоры. Все десять требуют предиката, совпадающего со всем, ограниченного подсчёта, нулевого смещения и отсутствия сортировки по метаданным. Torii отклоняет любую другую итерируемую форму с HTTP 400 `query_validation_failed` и сообщением, которое начинается с `signed_query_shape_not_admitted`, называет запрос и перечисляет конечные точки коллекций. Приведённый ниже каталог также охватывает запросы, используемые при исполнении в блокчейне; наличие запроса здесь не означает, что подписанный `/v1/query` его допускает.

## время выполнения программного обеспечения и конфигурация {#runtime-and-configuration}

|Запрос|Цель|
| --- | --- |
| `FindAbiVersion` |Вернуть версию исполнителя ABI.|
| `FindExecutorDataModel` |Вернуть описание модели данных исполнителя.|
| `FindParameters` |Возврат параметров конфигурации исполнителя в цепочке.|

## Учётные записи и разрешения {#accounts-and-permissions}

|Запрос|Цель|
| --- | --- |
| `FindAccountById` |Найдите один аккаунт по каноническому идентификатору аккаунта.|
| `FindAccountByAlias` |Разрешить псевдоним аккаунта в аккаунт.|
| `FindAccounts` |Список зарегистрированных аккаунтов.|
| `FindAccountIds` |Список зарегистрированных идентификаторов аккаунтов.|
| `FindAccountsWithAsset` |Перечислите счета, которые имеют заданное определение актива.|
| `FindAliasesByAccountId` |Список псевдонимов, связанных с учетной записью.|
| `FindAccountRecoveryPolicyByAlias` |Найдите политику восстановления для псевдонима.|
| `FindAccountRecoveryRequestByAlias` |Найдите запрос на восстановление для псевдонима.|
| `FindRoles` |Составьте список ролей.|
| `FindRoleIds` |Список идентификаторов ролей.|
| `FindRolesByAccountId` |Перечислить роли, предоставленные учетной записи.|
| `FindPermissionsByAccountId` |Перечислите разрешения, предоставленные учетной записи.|

## Домены и сетевые узлы {#domains-and-peers}

|Запрос|Цель|
| --- | --- |
| `FindDomainById` |Найдите один домен по `DomainId`.|
| `FindDomains` |Список зарегистрированных доменов.|
| `FindDomainsByAccountId` |Перечислить домены, принадлежащие аккаунту.|
| `FindDomainEndorsements` |Список записей одобрения домена.|
| `FindDomainEndorsementPolicy` |Вернуть политику одобрения домена.|
| `FindDomainCommittee` |Вернуть доменный комитет.|
| `FindPeers` |Перечислите доверенных участников сети, известных распределенному реестру блокчейна.|

## Активы, NFTs, и RWAs {#assets-nfts-and-rwas}

|Запрос|Цель|
| --- | --- |
| `FindAssets` |Список балансов активов.|
| `FindAssetDefinitions` |Список определений активов.|
| `FindAssetsByAccountId` |Перечислите активы, находящиеся на счету.|
| `FindAssetById` |Найдите один баланс актива по `AssetId`.|
| `FindAssetDefinitionById` |Найти определение одного актива по ID.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Получить список политик UID для одного определения актива с необязательной фильтрацией по UID. Читать их может только владелец определения. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Показать владельцу определения актива, действует ли обязательная регистрация по UID для всех держателей. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Проверить допуск финансовой организации, выданное ею подтверждение для непрозрачного идентификатора и текущую привязку кошелька. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Найти неизменяемую квитанцию о переводе по определению и экземпляру актива, исходному кошельку, хешу вызова и индексу в протоколе его выполнения. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Прочитать текущий контекст финансовой организации для конкретного одобрения привязки или перевода, указав ожидаемый экземпляр актива и ожидаемый UID. |
| `FindNfts` |Список NFTs.|
| `FindNftsByAccountId` |Список NFTs, принадлежащий аккаунту.|
| `FindRwas` |Список зарегистрированных лотов реальных активов.|

## Эскроу и доказательные записи {#escrow-and-proof-records}

Запросы эскроу проверяют записи, созданные [эскроу для родного актива ISIs](/ru/blockchain/escrow.md), включая эскроу на рынке, общие блокировки активов и условные эскроу.

|Запрос|Цель|
| --- | --- |
| `FindAssetEscrows` |Список записей условного депонирования активов.|
| `FindAssetEscrowById` |Найти один эскроу-актив по ID.|
| `FindAssetEscrowsBySeller` |Перечислить эскроу-активы по продавцу.|
| `FindAssetEscrowsByBuyer` |Список условных депозитов активов по покупателю.|
| `FindAssetEscrowsByStatus` |Список условных депозитов активов по статусу.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Прочитать инициализированную область условного депонирования и все её записи для одного экземпляра актива, даже если число записей равно нулю. |
| `FindProofRecordById` |Найдите одну запись доказательства по идентификатору.|
| `FindProofRecords` |Список записей доказательств.|
| `FindProofRecordsByBackend` |Список записей доказательств для подсистемы доказательств.|
| `FindProofRecordsByStatus` |Список записей доказательств по статусу.|

## SORA Nexus, Доступность данных и пакеты {#nexus-data-availability-and-packages}

|Запрос|Цель|
| --- | --- |
| `FindRepoAgreements` |Перечислить соглашения репо и обратного репо, хранящиеся в цепочке.|
| `FindTwitterBindingByHash` |Разрешить привязку Twitter с помощью криптографического хеша.|
| `FindDaPinIntentByTicket` |Найдите намерение закрепить доступность данных по билету.|
| `FindDaPinIntentByManifest` |Найдите намерение PIN по ссылке на технический манифест.|
| `FindDaPinIntentByAlias` |Найти намерение пина по псевдониму.|
| `FindDaPinIntentByLaneEpochSequence` |Найдите намерение пина по линии выполнения, эпохе и последовательности.|
| `FindSorafsProviderOwner` |Определите владельца поставщика SoraFS.|
| `FindDataspaceNameOwnerById` |Определите активного владельца SNS для псевдонима пространства данных.|
| `FindMusubiExactPackageV1` |Прочитайте одну точную запись пакета и её текущие версии.|
| `FindMusubiExactReleaseV1` |Прочитайте один точный снимок выпуска.|
| `FindMusubiProviderBundleAttestationV1` |Прочитайте аттестацию архива-пакета одного поставщика.|
| `FindMusubiResolverIndexV1` |Пролистайте окончательный индекс разрешителей.|
| `FindMusubiVersionsV1` |Страницы окончательных версий для одного пакета.|
| `FindMusubiMaintainersV1` |Страница принятых участников и ожидающих приглашений.|
| `FindMusubiArchiveLocationsV1` |Страница завершена SoraFS местоположений для одного архива.|
| `FindMusubiArchiveRetentionV1` |Страница архивирования записей.|
| `FindMusubiAliasV1` |Прочитайте текущую цель и редакцию глобального псевдонима.|
| `FindMusubiAliasHistoryV1` |Страница неизменяемой истории повторного назначения глобального псевдонима.|
| `FindMusubiOrderedPrefixV1` |Страницы упакованы под одним упорядоченным структурным префиксом.|

## Триггеры, Контракты, Транзакции и Блоки {#triggers-contracts-transactions-and-blocks}

|Запрос|Цель|
| --- | --- |
| `FindActiveTriggerIds` |Список активных идентификаторов триггеров.|
| `FindTriggers` |Составьте список триггеров.|
| `FindTriggerById` |Найдите один триггер по идентификатору.|
| `FindContractManifestByArtifactId` |Найдите технический манифест смарт-контракта по его идентификатору артефакта пространства данных.|
| `FindTransactions` |Список завершённых транзакций.|
| `FindBlocks` |Список блоков.|
| `FindBlockHeaders` |Список заголовков блоков.|

## Фильтрация и постраничная навигация {#filtering-and-pagination}

Используйте построители SDK для коллекций или команды CLI `list`, чтобы фильтровать, сортировать, выбирать поля и следовать курсорам списков. Подписанные итерируемые запросы возвращают элементы целиком: их селектор имеет одну схему без данных и никогда не выполняет проекцию. JSON-оболочка для составления запросов отклоняет неизвестные параметры, включая `ids_projection`, `lane_id` и `dsid`. Сохранённый курсор существует только в процессе Torii, обслужившем первый запрос, поэтому отправляйте каждое продолжение тому же экземпляру, пока курсоры не закончатся; после перезапуска или переключения на резерв начните запрос заново.
