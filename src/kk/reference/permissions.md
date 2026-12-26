---
translation_locale: kk
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Рұқсат токендері {#permission-tokens}

Рұқсат токені аккаунт орындай алатын бір операцияны және көбіне ол қолданылатын нақты нысанды көрсетеді. Бұл бетте орындаушы модульдің деректер моделіндегі барлық токен түрі, әрқайсысына қажет мазмұн және оны кім бере алатыны тізілген. Рөлдер мен рұқсаттардың тұжырымдамалық нұсқаулығын [Рұқсаттар](/kk/blockchain/permissions.md) бетінен қараңыз.

Рұқсаттарды тексеруді орындаушы модуль қамтамасыз етеді. Бұл беттегі ережелер әдепкі орындаушы модульді сипаттайды. Өз орындаушы модулін орнататын желі басқа ережелерді қолдануы мүмкін.

## Токен пішімі {#token-format}

Токен — `name` және `payload` өрістері бар JSON нысаны. Мазмұн токен қолданылатын нысанды көрсетеді:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Өрістері жоқ токеннің мазмұны — `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

Төмендегі кестелердің мазмұн бағанындағы сызықша `null` дегенді білдіреді. Токен атаулары мен мазмұндары дәлме-дәл салыстырылады. Белгісіз атаумен рұқсат беруді желі қабылдамайды.

## Әдепкі токендер {#default-tokens}

### Түйіндер, параметрлер, рөлдер және орындаушы модуль {#peers-parameters-roles-and-executor}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanManagePeers` | — | Түйіндерді тіркеу немесе тіркеуден шығару. |
| `CanSetParameters` | — | Блокчейндегі конфигурация параметрлерін орнату. |
| `CanSetHijiriParameters` | — | Hijiri комиссия саясатын және аккаунт тәуекелі жазбаларын жаңарту. Комиссияны есептеудің ешқайсысы бұл жазбаларды пайдаланбайды. |
| `CanManageRoles` | — | Рөлдерді тіркеу, тіркеуден шығару, беру немесе қайтарып алу. |
| `CanUpgradeExecutor` | — | Орындау ортасының орындаушы модулін жаңарту. |

### Домендер {#domains}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanRegisterDomain` | — | Доменді тіркеу. |
| `CanUnregisterDomain` | `domain` | Доменді тіркеуден шығару. |
| `CanModifyDomainMetadata` | `domain` | Домен метадеректерін өзгерту. |

### Аккаунттар және бүркеншік аттар {#accounts-and-aliases}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Домен ішінде аккаунт тіркеу. |
| `CanUnregisterAccount` | `account` | Аккаунтты тіркеуден шығару. |
| `CanModifyAccountMetadata` | `account` | Аккаунт метадеректерін өзгерту. |
| `CanReplaceAccountController` | `account` | Аккаунт контроллерін ауыстыру. |
| `CanManageAccountAlias` | `scope` | Ауқымдағы аккаунттардың бүркеншік аттарын тіркеу, байлау немесе жаңарту. |
| `CanResolveAccountAlias` | `scope` | Ауқымдағы аккаунттардың бүркеншік аттарын анықтау. |
| `CanDelegateAccountAliasResolution` | `scope` | Ауқымдағы бүркеншік аттарды анықтау құқығын беру немесе қайтарып алу. |

`scope` бір бүркеншік атты, бір доменді немесе бір деректер кеңістігінің түбіріндегі бүркеншік аттарды таңдайды. Бұл үш түр бір-біріне тәуелсіз: доменге қол жеткізу оның деректер кеңістігіне қол жеткізуді қамтымайды.

### Активтер {#assets}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Актив анықтамасын тіркеуден шығару. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Актив анықтамасының метадеректерін өзгерту. |
| `CanManageAssetDefinitionAlias` | `scope` | Ауқымдағы актив анықтамаларының бүркеншік аттарын тіркеу, байлау, тазарту немесе ауыстыру. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Актив анықтамасының құпиялық саясатын және тексеруші рөлдерін басқару. |
| `CanManageKagemushaWallet` | `asset_definition` | Қол қоюшының аккаунтын KAGEMUSHA схемасының резерві ретінде тіркеу. |
| `CanMintAssetWithDefinition` | `asset_definition` | Белгілі бір анықтаманың активтерін эмиссиялау. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Бір анықтаманың активін нақты бір аккаунтқа эмиссиялау. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Белгілі бір анықтаманың активтерін жою. |
| `CanBurnAsset` | `asset` | Белгілі бір баланстағы активті жою. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Белгілі бір анықтаманың активтерін аудару. |
| `CanTransferAsset` | `asset` | Белгілі бір баланстағы активті аудару. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Белгілі бір анықтама баланстарының метадеректерін өзгерту. |
| `CanModifyAssetMetadata` | `asset` | Белгілі бір актив балансының метадеректерін өзгерту. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Бір аккаунт пен актив үшін кіріс және шығыс аударымдарды қосу немесе өшіру. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Сол домен мен деректер кеңістігінде бүркеншік аты бар аккаунттарға күндік аударым шектеуін орнату. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Бір аккаунт ұстай алатын ең үлкен балансты орнату. |

Соңғы үш токен туралы [Актив аударымдарын бақылау](/kk/blockchain/financial-instruments.md#asset-transfer-controls) бөлімінен қараңыз.

### NFT {#nfts}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Доменде NFT тіркеу. |
| `CanUnregisterNft` | `nft` | NFT нысанын тіркеуден шығару. |
| `CanTransferNft` | `nft` | NFT нысанын аудару. |
| `CanModifyNftMetadata` | `nft` | NFT метадеректерін өзгерту. |

### Эскроу және есеп айырысу {#escrow-and-settlement}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Актив эскроуы бойынша дауды шешу. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Нақты бір есеп айырысу үшін бір баланстан қаражат алу. |
| `CanPrepareAmx` | `approval` | Деректер кеңістіктері арасындағы аударым үшін баланстан нақты бір соманы алуды дайындау. |
| `CanManageFxCorridors` | — | FX дәліздерін басқаруды тапсыру. |
| `CanSetFxCorridorPolicy` | `policy_id` | Бір FX дәлізі саясатының келесі редакциясын жариялау. |

### Триггерлер {#triggers}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Басқа аккаунт атынан орындалатын триггерді тіркеу. |
| `CanRegisterGlobalDataTrigger` | `authority` | Уәкілетті аккаунты иеленбейтін нысандарды бақылайтын деректер триггерін тіркеу. |
| `CanExecuteTrigger` | `trigger` | Триггерді орындау. |
| `CanUnregisterTrigger` | `trigger` | Триггерді тіркеуден шығару. |
| `CanModifyTrigger` | `trigger` | Триггердің қалған қайталау санын өзгерту. |
| `CanModifyTriggerMetadata` | `trigger` | Триггер метадеректерін өзгерту. |

### Смарт-келісімшарттар {#smart-contracts}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Пайдаланылмайтын келісімшарт байт-кодын алып тастау және өмірлік цикл хуктарын тапсыру. |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` рұқсатын беру немесе қайтарып алу. |
| `CanUseContractPermission` | `contract`, `permission` | Орналастырылған бір келісімшарт жариялаған рұқсатты пайдалану. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Орналастырылған бір келісімшарттың бір өмірлік цикл хугын орындау. |

Келісімшарт кодын тіркеуге токен қажет емес. Кез келген тіркелген аккаунт тексерілген артефактіні тіркеп, ол үшін төлей алады.

### Тізілім деректерін оқу {#reading-ledger-data}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Тізілімнің бүкіл күйін, соның ішінде аккаунт тізімдерін, баланстарды, транзакцияларды және блоктарды оқу. |
| `CanReadAccountData` | `account` | Бір аккаунттың құпия деректерін оқу. |
| `CanReadRestrictedDataspace` | `dataspace` | Бір деректер кеңістігінің жалпыға ашық емес деректерін оқу. |
| `CanReadCertifiedOriginals` | — | Ресурс атаулары мен уәкілетті аккаунттардың сертификатталған толық түпнұсқаларын оқу. |
| `CanReadStateRow` | `table`, `key_hex` | Жаһандық күйдің нақты бір жолын оқу. |
| `CanReadStateScope` | `scope` | Басқарылатын бір ауқымдағы күй жолдарын оқу. |

Қай сұрауларға бұл токендер қажет екені [Сұраулар](/kk/reference/queries.md#who-can-run-a-query) бетінде тізілген.

### Басқару {#governance}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Келісімшартты орналастыруды ұсыну. |
| `CanProposeRuntimeChangeSet` | — | Парламентке орындау ортасының өзгерістер жинағын жоспарлауды немесе оның күшін жоюды ұсыну. |
| `CanProposeSccpRouteGovernance` | — | Парламентке SCCP басқару ұсыныстарын жіберу. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Референдумға бюллетень жіберу. |
| `CanEnactGovernance` | — | Мақұлданған референдумды күшіне енгізу. |
| `CanManageParliament` | — | Парламент параметрлері мен мүшелігін басқару. |
| `CanSlashGovernanceLock` | `referendum_id` | Референдум бойынша басқару кепілінің құлыптарына слэшинг қолдану. |
| `CanRestituteGovernanceLock` | `referendum_id` | Слэшинг қолданылған басқару кепілінің құлыптарын апелляциядан кейін қайтару. |
| `CanManageVerifyingKeys` | — | Тексеру кілттерін тіркеу және ауыстыру. |
| `CanManageConsensusKeys` | — | Консенсус кілттері мен растау комитеттерін басқару. |
| `CanManageConfidentialParams` | — | Құпия операция параметрлерін жариялау және олардың өмірлік цикл күйін өзгерту. |
| `CanPublishContentBundle` | — | Генезистен кейін контент бумаларын жариялау. |

### Деректер кеңістіктері және комиссия демеушілері {#dataspaces-and-fee-sponsors}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Деректер кеңістігінің мүмкіндік манифестерін жариялау. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Бір әмбебап аккаунттың манифестін жариялау, ауыстыру, қайтарып алу немесе мерзімін аяқтау. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Бір доменде бүркеншік аты бар аккаунттардың манифестерін басқару. |
| `CanManageFeeSponsorProgram` | `sponsor` | Бір демеушінің комиссия демеушілігі бағдарламаларын басқару. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Бір демеуші бағдарламасының алушыларын тізімге қосу немесе алып тастау. |

### Soracloud {#soracloud}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud қызметтерін басқару. |
| `CanGovernSoracloudFhe` | — | Soracloud жүйесінің шифрланған есептеу саясатын басқару. |

### SoraFS {#sorafs}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Манифестің бүркеншік атын байлау немесе жаңарту. |
| `CanDeclareSorafsCapacity` | — | Провайдердің сақтау сыйымдылығын мәлімдеу. |
| `CanSubmitSorafsTelemetry` | — | Провайдердің сыйымдылық телеметриясын жіберу. |
| `CanFileSorafsCapacityDispute` | — | Сыйымдылық бойынша дау ашу. |
| `CanResolveSorafsCapacityDispute` | — | Сыйымдылық бойынша даудың түпкілікті нәтижесін жазу. |
| `CanIssueSorafsReplicationOrder` | — | Репликация тапсырыстарын беру. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Бір провайдердің репликация жұмысын аяқтау. |
| `CanSetSorafsPricing` | — | Баға кестелерін орнату. |
| `CanSetSorafsReservePolicy` | — | Резерв пен жалдау ақысының тізілімін басқару. |
| `CanUpsertSorafsProviderCredit` | — | Провайдер кредитінің жазбаларын жасау немесе жаңарту. |
| `CanOperateSorafsRepair` | `provider_id` | Бір провайдердің жөндеу өтінімдерін жүргізу. |
| `CanManageSorafsModeration` | — | Модерация бюллетеньдерін баптау, ашу, шешу және түпкілікті аяқтау. |
| `CanManageSorafsPopRegistry` | — | PoP эмитенті саясатын белсендіру немесе ауыстыру. |
| `CanOperateSorafsPopIssuer` | — | PoP тіркелгі деректерінің және олардың қайтарып алынуының күйін жариялау. |
| `CanManageSorafsProofOutcomePolicy` | — | Сақтау дәлелдемелерін тексеру кілттерін белсендіру немесе ауыстыру. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Бір провайдердің дәлелдеме нәтижелерін жазу. |
| `CanManageSorafsReputationJournalPolicy` | — | Бедел жазбаларын жүргізуші саясатын белсендіру немесе ауыстыру. |
| `CanRecordSorafsReputationJournal` | — | Бедел жазбаларын жіберу. |
| `CanManageSorafsStreamTokenGateway` | — | Ағын токендері шлюзінің саясаттары мен операторларын басқару. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Бір ағын токендері шлюзін пайдалану. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Бір ағын токендері шлюзін бақылаушы ретінде тексеру. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Ағын токендеріне қол қою кілтін сақтауды баптау, тізімге қосу немесе қайтарып алу. |
| `CanOperateSorafsStreamToken` | `provider_id` | Ағын токендері операцияларын резервтеу, аяқтау немесе мерзімін аяқтау. |
| `CanCheckSorafsStreamToken` | `provider_id` | Ағын токендері операцияларын бақылаушы ретінде тексеру. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Соңғы шығаруға өткізуге қол қою кілтін сақтауды баптау, тізімге қосу немесе қайтарып алу. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Соңғы шығаруға өткізу операцияларын резервтеу, аяқтау немесе мерзімін аяқтау. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Соңғы шығаруға өткізуге қол қоюды бақылаушы ретінде тексеру. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Транзакция аккаунтының кілтін сақтауды баптау, тізімге қосу немесе қайтарып алу. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Транзакция аккаунты кілтінің сақталуын бақылаушы ретінде тексеру. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Топологияға қол қоюшының кілтін сақтауды баптау, тізімге қосу немесе қайтарып алу. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Топология мақұлдауын резервтеу, аяқтау немесе мерзімін аяқтау. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Топология мақұлдауын бақылаушы ретінде тексеру. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Шығарылым манифестіне қол қою кілтін сақтауды баптау, тізімге қосу немесе қайтарып алу. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Шығарылым манифесті операцияларын резервтеу, аяқтау немесе мерзімін аяқтау. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Шығарылым манифестінің уәкілетті аккаунтын бақылаушы ретінде тексеру. |

### SoraNet және оракулдар {#soranet-and-oracles}

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | VPN комиссиясының алдын ала есептерін кім бере алатынын таңдау. |
| `CanIssueSoranetVpnQuote` | — | VPN жалға алудың қол қойылған алдын ала есептерін беру. |
| `CanIngestSoranetPrivacy` | — | SoraNet құпиялық оқиғаларын немесе үлестерін жіберу. |
| `CanRegisterOracleFeed` | — | Оракул деректері ағындарын тіркеу. |
| `CanProposeOracleChange` | — | Оракул деректері ағынына өзгерістер ұсыну. |
| `CanVoteOracleChangeStage` | `stage` | Оракул өзгерісінің бір кезеңінде дауыс беру. |
| `CanRollbackOracleChange` | — | Оракул өзгерісін кері қайтару. |
| `CanResolveOracleDispute` | — | Оракул дауларын шешу. |
| `CanManageTwitterBindings` | — | Twitter байланыстарын жазу немесе қайтарып алу. |

### NEVO DPN {#nevo-dpn}

Бұл токендер аккаунттарға NEVO DPN келісімшарттарындағы рөлдерін береді.

| Рұқсат токені | Мазмұны | Операция |
| --- | --- | --- |
| `DpnAdmin` | — | Келісімшарттарды әкімшілендіру және басқа DPN токендерін басқару. |
| `DpnUser` | — | Қолданба пайдаланушысы ретінде қатысу. |
| `DpnInori` | — | Inori жұмыс процесін жүргізу. |
| `DpnSettlement` | — | Есеп айырысуларға қол қою. |
| `DpnEprGuard` | — | EPR дереккөзінің күзетшісі болу. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Бір доменде бүркеншік аты бар аккаунттарға `DpnUser` рұқсатын беру. |

## Токенді кім бере алады {#who-can-grant-a-token}

Генезистен кейін аккаунттың екі түрі токенді бере алады немесе қайтарып ала алады:

- **Токенде аталған нысанның иесі.** Мысалы, актив анықтамасының иесі `CanMintAssetWithDefinition` рұқсатын, актив ұстаушысы `CanTransferAsset` рұқсатын, ал домен иесі `CanRegisterNft` рұқсатын бере алады.
- **Дәл сол токенді бұрыннан ұстайтын аккаунт.** Ол токенді басқаға бере алады.

Мына токендерді ұстаушы басқаға бере алмайды. Оларды тек көрсетілген аккаунт бере алады немесе қайтарып ала алады:

| Рұқсат токені | Кім береді |
| --- | --- |
| `CanReadAccountData` | Токенде аталған аккаунт. |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` ұстаушысы. |
| `CanResolveAccountAlias` | Бүркеншік ат ауқымының иесі немесе сол ауқымға `CanDelegateAccountAliasResolution` ұстаушысы. |
| Нақты бір бүркеншік атқа арналған `CanManageAssetDefinitionAlias` | Бүркеншік ат ауқымының иесі. |
| `CanExecuteSettlement`, `CanPrepareAmx` | Қаражат алынатын баланстың иесі. |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` ұстаушысы. |
| `CanManageFeeSponsorProgram` | Демеуші аккаунт. |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` ұстаушысы. |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` ұстаушысы. |
| `CanGrantDpnUserForAccountDomain` және `Dpn` токендері | `DpnAdmin` рұқсатын тікелей ұстайтын аккаунт. |

Кейбір ықпалды токендерді тек генезис блогында беруге немесе қайтарып алуға болады. Желіні іске қоспас бұрын олардың ұстаушыларын жоспарлаңыз:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Белсендіруді қажет ететін токендер {#tokens-that-need-activation}

Басқару бұл токендерді пайдаланатын мүмкіндікті белсендірмейінше, әдепкі орындаушы модуль оларды қабылдамайды:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` рұқсатын Парламент нақты бір аккаунтқа береді. Ол рөл құрамында бола алмайды.

## Иелік {#ownership}

Иеге қатысты рұқсат токендері ағымдағы деректер моделі пайдаланатын нысандардың канондық ID мәндеріне сілтеме жасауы тиіс. Мысалы, аккаунт рұқсаттары доменсіз канондық аккаунт ID мәндеріне, домен рұқсаттары `domain.dataspace` түріндегі домен ID мәндеріне, ал актив рұқсаттары канондық актив анықтамасы немесе актив ID мәндеріне сілтейді.

Транзакция авторизация қатесімен сәтсіз аяқталса, екі жағын да тексеріңіз:

- транзакцияға қол қойған аккаунт — күтілген канондық аккаунт
- рұқсат токені немесе рөл нұсқауда пайдаланылған нысанның дәл сол ID-іне берілген
