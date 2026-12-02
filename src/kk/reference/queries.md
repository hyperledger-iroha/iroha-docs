---
translation_locale: kk
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Сұраулар {#queries}

Iroha сұраулар блокчейн тіркелімінің күйін өзгеріссіз оқиды. Қазіргі деректер моделі екі негізгі сұрау түрін ұсынады:

- бір объектіні немесе бір мәнді қайтаратын дара сұраныстар
- **итерацияланатын сұраулар**, олар тұтас элементтердің топтамаларын қайтарады

Сұрау деректер контейнерлерін қолмен құрудың орнына SDK типіндегі құрастырғыштарды немесе CLI қолданыңыз. Төменде көрсетілген атаулар - бұл `iroha_data_model::query` арқылы ашылатын ағымдағы сұрау түрлері.

Қолданбалардағы тізімдер үшін сүзуді, сұрыптауды, таңдалған өрістерді, агрегаттарды және курсор арқылы беттеуді қамтамасыз ететін [Torii жинақ сұрауларын](/kk/cookbook/query-ledger-state.md) пайдаланыңыз. Қол қойылған `POST /v1/query` дара сұрауларды және итерацияланатын сұраулардың он бастамасын қабылдайды. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` және `FindAssetEscrowsByAssetDefinitionV1` уақытша курсор режимін талап етеді, ол бірінші топтаманы жалғасусыз қайтарады. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` және `FindAssetFiLinkV1` сақталған курсорларды да қабылдайды. Осы онның барлығы бәріне сәйкес келетін предикатты, шектелген санауды, нөлдік ығысуды және метадеректер бойынша сұрыптаудың болмауын талап етеді. Torii басқа кез келген итерацияланатын пішінді HTTP 400 `query_validation_failed` қатесімен және `signed_query_shape_not_admitted` деп басталатын, сұрауды атайтын және жинақ соңғы нүктелерін тізіп беретін хабарламамен қабылдамайды. Төмендегі каталог тізбектегі орындау пайдаланатын сұрауларды да қамтиды; сұраудың мұнда болуы қол қойылған `/v1/query` оны қабылдайды дегенді білдірмейді.

## бағдарламалық қамтамасыз етуді орындау ортасы және конфигурация {#runtime-and-configuration}

|Сұрау|Мақсат|
| --- | --- |
| `FindAbiVersion` |Атқарушының ABI нұсқасын қайтарыңыз.|
| `FindExecutorDataModel` |Орындаушының деректер моделі сипаттамасын қайтарыңыз.|
| `FindParameters` |Он-чейн орындаушы конфигурация параметрлерін қайтарады.|

## Есепшоттар және рұқсаттар {#accounts-and-permissions}

|Сұрау|Мақсат|
| --- | --- |
| `FindAccountById` |Бір протокол-стандартты тіркелгі идентификаторы бойынша бір тіркелгіні табыңыз.|
| `FindAccountByAlias` |Есептік жазба лақап атын есептік жазбаға түрлендіріңіз.|
| `FindAccounts` |Тіркелген есептік жазбаларды тізімдеу.|
| `FindAccountIds` |Тіркелген есептік жазбалар идентификаторларын тізімдеңіз.|
| `FindAccountsWithAsset` |Белгілі актив анықтамасын сақтайтын тіркелгілерді тізімдеңіз.|
| `FindAliasesByAccountId` |Есептік жазбаға байланысқан лақап аттарды тізімдеңіз.|
| `FindAccountRecoveryPolicyByAlias` |Лақап ат үшін қалпына келтіру саясатын табыңыз.|
| `FindAccountRecoveryRequestByAlias` |Лақап ат үшін қалпына келтіру сұрауын табыңыз.|
| `FindRoles` |Рөлдерді тізімде.|
| `FindRoleIds` |Рөл идентификаторларын тізімдеңіз.|
| `FindRolesByAccountId` |Есептік жазбаға берілген рөлдерді тізімдеңіз.|
| `FindPermissionsByAccountId` |Есептік жазбаға берілген рұқсаттарды тізімдеңіз.|

## Домендер және желілік әріптестер {#domains-and-peers}

|Сұрау|Мақсат|
| --- | --- |
| `FindDomainById` |`DomainId` арқылы бір доменді табыңыз.|
| `FindDomains` |Тіркелген домендерді тізімдеңіз.|
| `FindDomainsByAccountId` |Есептік жазбаға тиесілі домендерді тізімдеу.|
| `FindDomainEndorsements` |Доменді қолдау жазбаларын тізімдеңіз.|
| `FindDomainEndorsementPolicy` |Доменді қолдау саясатын қайтарыңыз.|
| `FindDomainCommittee` |Домендік комитетті қайтарыңыз.|
| `FindPeers` |Блокчейн тіркелгішінде белгілі сенімді желі әріптестерінің тізімін жасаңыз.|

## Активтер, NFTs, және RWAs {#assets-nfts-and-rwas}

|Сұрау|Мақсат|
| --- | --- |
| `FindAssets` |Активтер қалдықтарын тізімдеңіз.|
| `FindAssetDefinitions` |Активтердің анықтамаларын тізімдеңіз.|
| `FindAssetsByAccountId` |Есепшотта сақталатын активтерді тізімдеңіз.|
| `FindAssetById` |`AssetId` бойынша бір актив қалдығын табыңыз.|
| `FindAssetDefinitionById` |ID бойынша бір актив анықтамасын табыңыз.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Бір актив анықтамасының UID саясаттарын тізімдеңіз. Қажет болса, оларды UID бойынша сүзіңіз. Бұл саясаттарды актив анықтамасының иесі ғана оқи алады. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Активті ұстаушылардың барлығы үшін міндетті UID тіркеуі қосылғанын не қосылмағанын актив анықтамасының иесіне көрсетіңіз. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Қаржы ұйымының талаптарға сәйкестігін, мазмұны ашылмайтын сілтеме бойынша берген растауын және әмиянның ағымдағы байланысын оқыңыз. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Актив анықтамасы, активтің нақты данасы, жіберуші әмиян, орындау шақыруының хэші және аударымның орындау хаттамасындағы индексі бойынша өзгермейтін аударым түбіртегін табыңыз. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Активтің күтілетін данасы мен UID мәнін көрсетіп, нақты байланысты мақұлдауға немесе аударымға қатысты қаржы ұйымының ағымдағы контекстін оқыңыз. |
| `FindNfts` |Тізім NFTs.|
| `FindNftsByAccountId` |Есептік жазбаға тиесілі NFTs тізімі.|
| `FindRwas` |Тіркелген нақты активтерді тізімдеңіз.|

## Эскроу және дәлел жазбалары {#escrow-and-proof-records}

Эскроу сұраулары [түпнұсқа актив депозиті ISIs](/kk/blockchain/escrow.md) жасаған жазбаларды, соның ішінде нарықтық эскроуларды, жалпы активтерді құлыптауды және шартты эскроуларды тексереді.

|Сұрау|Мақсат|
| --- | --- |
| `FindAssetEscrows` |Активтердің депозиттік жазбаларын тізімдеңіз.|
| `FindAssetEscrowById` |ID бойынша бір активтік эскроу табыңыз.|
| `FindAssetEscrowsBySeller` |Сатушы бойынша активтік кепілдіктерді тізімдеу.|
| `FindAssetEscrowsByBuyer` |Сатып алушы бойынша активтер депозиттерін тізімдеу.|
| `FindAssetEscrowsByStatus` |Активтердің сенімхаттарын мәртебесіне қарай тізімдеңіз.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Активтің бір данасына арналған, бастапқы күйі орнатылған эскроу ауқымын және оның барлық жазбаларын, тіпті жазбалар саны нөл болғанда да, оқыңыз. |
| `FindProofRecordById` |ID бойынша бір дәлел жазбасын табыңыз.|
| `FindProofRecords` |Дәлелдеу жазбаларын тізімдеңіз.|
| `FindProofRecordsByBackend` |Дәлелдің артқы бөлімі үшін дәлел жазбаларын тізімдеңіз.|
| `FindProofRecordsByStatus` |Көрсетілген мәртебеге қарай дәлел жазбаларын тізімдеңіз.|

## SORA Nexus, Деректердің қолжетімділігі және Пакеттер {#nexus-data-availability-and-packages}

|Сұрау|Мақсат|
| --- | --- |
| `FindRepoAgreements` |Блокчейнде сақталған репо және кері репо келісімдерін тізімдеңіз.|
| `FindTwitterBindingByHash` |Твиттерді шифрлық хэш арқылы байланыстыруды шешіңіз.|
| `FindDaPinIntentByTicket` |Билетті пайдаланып деректердің қолжетімділігі пинін іздеңіз.|
| `FindDaPinIntentByManifest` |Техникалық манифест сілтемесі арқылы PIN ниетін тауып алыңыз.|
| `FindDaPinIntentByAlias` |Лақап аты бойынша PIN ниетін табыңыз.|
| `FindDaPinIntentByLaneEpochSequence` |Өткізу жолы, кезең және тізбек бойынша PIN ниетін табыңыз.|
| `FindSorafsProviderOwner` |SoraFS провайдерінің иесін анықтаңыз.|
| `FindDataspaceNameOwnerById` |Деректер кеңістігі лақап атының белсенді SNS иесін анықтаңыз.|
| `FindMusubiExactPackageV1` |Бір нақты пакет жазбасы мен оның ағымдағы түзетулерін оқыңыз.|
| `FindMusubiExactReleaseV1` |Бір нақты шығарылым снэпшотын оқыңыз.|
| `FindMusubiProviderBundleAttestationV1` |Бір провайдердің архив-бандл растамасын оқыңыз.|
| `FindMusubiResolverIndexV1` |Аяқталған шешуші индексті беттеу.|
| `FindMusubiVersionsV1` |Бір қаптамаға арналған беттің соңғы нұсқалары.|
| `FindMusubiMaintainersV1` | Бет қабылданған қолдаушылар мен күтіп тұрған шақыруларды көрсетеді. |
| `FindMusubiArchiveLocationsV1` |Бет аяқталды SoraFS бір мұрағатқа арналған орындар.|
| `FindMusubiArchiveRetentionV1` |Бет архивтеу-сақтау жазбалары.|
| `FindMusubiAliasV1` |Ғаламдық ластықтың ағымдағы мақсатын және қайта қарауын оқыңыз.|
| `FindMusubiAliasHistoryV1` |Бет ғаламдық ластаушының өзгермейтін қайта бағыттау тарихын көрсетеді.|
| `FindMusubiOrderedPrefixV1` | Бетті бір реттелген құрылымдық префикс астында пакеттеу. |

## Триггерлер, Келісімшарттар, Транзакциялар және Блоктар {#triggers-contracts-transactions-and-blocks}

|Сұрау|Мақсат|
| --- | --- |
| `FindActiveTriggerIds` |Белсенді триггер идентификаторларын тізімдеңіз.|
| `FindTriggers` |Триггерлер тізімін жасаңыз.|
| `FindTriggerById` |ID арқылы бір триггерді табыңыз.|
| `FindContractManifestByArtifactId` |Смарт-келісімшарт манифестін оның деректер кеңістігіндегі артефакт ID-і бойынша табыңыз.|
| `FindTransactions` |Аяқталған мәмілелердің тізімін жасаңыз.|
| `FindBlocks` |Блоктарды тізімдеңіз.|
| `FindBlockHeaders` |Блок тақырыптарын тізімдеу.|

## Сүзу және беттеу {#filtering-and-pagination}

Сүзу, сұрыптау, өрістерді таңдау және тізім курсорларын бақылау үшін жинақтарға арналған SDK құрастырғыштарын немесе CLI `list` командаларын пайдаланыңыз. Қол қойылған итерацияланатын сұраулар тұтас элементтерді қайтарады: олардың селекторының деректерсіз бір ғана пішімі бар және ол ешқашан проекция жасамайды. JSON авторлық конверті белгісіз параметрлерді, соның ішінде `ids_projection`, `lane_id` және `dsid` параметрлерін қабылдамайды. Сақталған курсор тек бірінші сұрауға қызмет көрсеткен Torii процесінде ғана өмір сүреді, сондықтан курсор қалмағанша әр жалғасуды сол данаға жіберіңіз; қайта іске қосудан немесе резервке ауысудан кейін сұрауды қайтадан бастаңыз.
