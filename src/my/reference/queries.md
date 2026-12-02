---
translation_locale: my
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# query များ {#queries}

Iroha query တွေက blockchain ledger state ကို မပြောင်းဘဲ ဖတ်တယ်။ လက်ရှိ data model က query ပုံစံ နှစ်မျိုးကို ဖော်ပြပါတယ်။

- **တစ်ခုတည်းပြန်ပေးသော မေးမြန်းချက်များ** သည် အရာဝတ္ထုတစ်ခု သို့မဟုတ် တန်ဖိုးတစ်ခုကို ပြန်ပေးသည်။
- **ထပ်ခါတလဲလဲ ဖတ်နိုင်သော (iterable) မေးမြန်းချက်များ** သည် item အပြည့်အစုံများ၏ batch များကို ပြန်ပေးသည်။

SDK typeed builders (သို့) CLI ကို လက်နဲ့ query data container တွေကို တည်ဆောက်မယ့်အစား သုံးပါ။ အောက်ပါအမည်တွေက `iroha_data_model::query` က ဖော်ပြထားတဲ့ လက်ရှိ query အမျိုးအစားတွေပါ။

အက်ပ်စာရင်းများအတွက် filter လုပ်ခြင်း၊ sorting၊ ရွေးချယ်ထားသော field များ၊ aggregate များနှင့် cursor ဖြင့် စာမျက်နှာခွဲခြင်းကို ပံ့ပိုးသော [Torii collection query များ](/my/cookbook/query-ledger-state.md) ကို အသုံးပြုပါ။ လက်မှတ်ထိုးထားသော `POST /v1/query` သည် singular query များနှင့် iterable စတင်မှု ဆယ်မျိုးကို လက်ခံသည်။ `FindPeers`၊ `FindAssetFiTransferReceiptV1`၊ `FindAssetFiContextV1` နှင့် `FindAssetEscrowsByAssetDefinitionV1` တို့သည် ephemeral cursor mode လိုအပ်ပြီး ယင်းသည် ပထမ batch ကို ဆက်လက်ဖတ်ရှုမှုမပါဘဲ ပြန်ပေးသည်။ `FindAccountIds`၊ `FindTriggers`၊ `FindActiveTriggerIds`၊ `FindAssetUidPoliciesV1`၊ `FindAssetUidEnrollmentV1` နှင့် `FindAssetFiLinkV1` တို့သည် သိမ်းဆည်းထားသော cursor များကိုလည်း လက်ခံသည်။ ဆယ်မျိုးလုံးသည် အားလုံးကိုက်ညီသော predicate၊ ကန့်သတ်ထားသော ရေတွက်မှု၊ သုည offset နှင့် metadata sorting မရှိခြင်းတို့ကို လိုအပ်သည်။ Torii သည် အခြား iterable ပုံစံတိုင်းကို HTTP 400 `query_validation_failed` နှင့် `signed_query_shape_not_admitted` ဖြင့် စတင်ပြီး query ကို အမည်ဖော်ပြကာ collection endpoint များကို ဖော်ပြသော မက်ဆေ့ချ်ဖြင့် ငြင်းပယ်သည်။ အောက်ပါ ကတ်တလောက်တွင် ကွင်းဆက်ပေါ် လုပ်ဆောင်မှုက အသုံးပြုသော query များလည်း ပါဝင်သည်။ ဤနေရာတွင် query တစ်ခု ပါဝင်ခြင်းသည် လက်မှတ်ထိုးထားသော `/v1/query` က ၎င်းကို လက်ခံသည်ဟု မဆိုလိုပါ။

## ဆော့ဖ်ဝဲ အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်နှင့် ဖွဲ့စည်းပုံ {#runtime-and-configuration}

|ဒေတာရှာဖွေတောင်းဆိုချက်|ရည်ရွယ်ချက်|
| --- | --- |
|`FindAbiVersion` |အကောင်အထည်ဖော်သူ ABI ကို ပြန်ပို့ပါ။ |
|`FindExecutorDataModel` |အကောင်အထည်ဖော်သူ ဒေတာပုံစံ သရုပ်ဖော်ချက်ကို ပြန်ပို့ပါ။ |
| `FindParameters` | ဘလော့ခ်ချိန်းပေါ်ရှိ လုပ်ဆောင်ပေးသူ၏ ပြင်ဆင်သတ်မှတ်မှုပါရာမီတာများကို ပြန်ပေးခြင်း။ |

## အကောင့်များနှင့် ခွင့်ပြုချက်များ {#accounts-and-permissions}

|ဒေတာရှာဖွေတောင်းဆိုချက်|ရည်ရွယ်ချက်|
| --- | --- |
|`FindAccountById` |Single Protocol Standard Account ID ကို သုံးပြီး account တစ်ခုကို ရှာပါ။ |
| `FindAccountByAlias` | အကောင့် alias မှ အကောင့်ကို ရှာဖွေဖြေရှင်းခြင်း။ |
|`FindAccounts` |မှတ်ပုံတင်ထားတဲ့ အကောင့်တွေကို စာရင်းပေးပါ။ |
|`FindAccountIds` |မှတ်ပုံတင်ထားတဲ့ အကောင့် ID တွေကို စာရင်းပေးပါ။ |
|`FindAccountsWithAsset` |သတ်မှတ်ထားတဲ့ အရင်းအမြစ် အဓိပ္ပါယ်ဖွင့်ဆိုချက် ရှိတဲ့ အကောင့်တွေကို စာရင်းပေးပါ။ |
| `FindAliasesByAccountId` | အကောင့်တစ်ခုနှင့် ချိတ်ထားသော alias များကို စာရင်းပြခြင်း။ |
| `FindAccountRecoveryPolicyByAlias` | alias အတွက် ပြန်လည်ရယူရေးမူဝါဒကို ရှာဖွေခြင်း။ |
| `FindAccountRecoveryRequestByAlias` | alias အတွက် ပြန်လည်ရယူရေးတောင်းဆိုမှုကို ရှာဖွေခြင်း။ |
|`FindRoles` |အခန်းကဏ္ဍတွေကို စာရင်းပေးပါ။|
|`FindRoleIds` |အခန်းကဏ္ဍ ID တွေကို စာရင်းပေးပါ။ |
|`FindRolesByAccountId` |အကောင့်ကို ပေးအပ်သော အခန်းကဏ္ဍများကို စာရင်းပေးပါ။ |
|`FindPermissionsByAccountId` |အကောင့်ကို ပေးထားတဲ့ ခွင့်ပြုချက်များကို စာရင်းထည့်ပါ။ |

## ဒိုမင်များနှင့် ကွန်ရက်ပြိုင်ဘက်များ {#domains-and-peers}

|ဒေတာရှာဖွေတောင်းဆိုချက်|ရည်ရွယ်ချက်|
| --- | --- |
|`FindDomainById` |`DomainId` ကို domain တစ်ခုရှာပါ။ |
|`FindDomains` |မှတ်ပုံတင်ထားတဲ့ domain တွေကို စာရင်းပေးပါ။ |
|`FindDomainsByAccountId` |အကောင့်တစ်ခုပိုင်ဆိုင်တဲ့ ဒိုမင်တွေကို စာရင်းပေးပါ။ |
|`FindDomainEndorsements` |ဒိုမင်မှတ်ပုံတင် မှတ်တမ်းတွေကို စာရင်းပေးပါ။ |
|`FindDomainEndorsementPolicy` |Domain ထောက်ခံမှု မူဝါဒကို ပြန်ပို့ပါ။ |
|`FindDomainCommittee` |Domain ကော်မတီကို ပြန်ပေးပါ။|
| `FindPeers` | လယ်ဂျာက သိရှိထားသော ယုံကြည်ရသည့်နိုဒ်များကို စာရင်းပြသည်။ |

## အရင်းအမြစ်များ NFTs နှင့် RWAs {#assets-nfts-and-rwas}

|ဒေတာရှာဖွေတောင်းဆိုချက်|ရည်ရွယ်ချက်|
| --- | --- |
|`FindAssets` |အရင်းအမြစ်လက်ကျန်စာရင်း။ |
|`FindAssetDefinitions` |အရင်းအမြစ် အဓိပ္ပါယ်ဖွင့်ဆိုချက်တွေကို စာရင်းပေးပါ။ |
|`FindAssetsByAccountId` |အကောင့်တစ်ခုမှာရှိတဲ့ အရင်းအမြစ်တွေကို စာရင်းပေးပါ။ |
|`FindAssetById` |`AssetId` ကနေ အရင်းအမြစ်စာရင်းတစ်ခုရှာပါ။ |
|`FindAssetDefinitionById` |ID နဲ့ အရင်းအမြစ် အဓိပ္ပါယ်ဖွင့်ဆိုချက် တစ်ခု ရှာပါ။ |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | ပိုင်ဆိုင်မှု သတ်မှတ်ချက်တစ်ခုအတွက် UID မူဝါဒများကို စာရင်းပြပါ။ လိုအပ်ပါက UID အလိုက် စစ်ထုတ်နိုင်သည်။ ထိုမူဝါဒများကို ပိုင်ဆိုင်မှု သတ်မှတ်ချက်၏ ပိုင်ရှင်သာ ဖတ်ရှုနိုင်သည်။ |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | ပိုင်ဆိုင်မှု ကိုင်ဆောင်သူအားလုံးအတွက် UID မဖြစ်မနေ စာရင်းသွင်းရသည့် စနစ်ကို ဖွင့်ထားခြင်း ရှိမရှိ ပိုင်ဆိုင်မှု သတ်မှတ်ချက်၏ ပိုင်ရှင်အား ပြသပါ။ |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | ဘဏ္ဍာရေးအဖွဲ့အစည်း၏ အရည်အချင်းပြည့်မီမှု၊ အချက်အလက်ကို မဖော်ပြသော ရည်ညွှန်းချက်တစ်ခုအတွက် ထိုအဖွဲ့အစည်း၏ အတည်ပြုချက်နှင့် ပိုက်ဆံအိတ်၏ လက်ရှိချိတ်ဆက်မှုကို ဖတ်ရှုပါ။ |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | ပိုင်ဆိုင်မှု သတ်မှတ်ချက်၊ ၎င်း၏ သီးခြားမူ၊ ငွေလွှဲသည့် ပိုက်ဆံအိတ်၊ လုပ်ဆောင်ရန် ခေါ်ဆိုမှု၏ ဟက်ရှ်တန်ဖိုးနှင့် ခေါ်ဆိုမှုမှတ်တမ်းရှိ အစဉ်ညွှန်းတို့ဖြင့် ပြောင်းလဲ၍မရသော ငွေလွှဲပြေစာကို ရှာပါ။ |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | မျှော်မှန်းထားသော ပိုင်ဆိုင်မှုမူနှင့် UID ကို ပေးပြီး သီးခြားချိတ်ဆက်မှု အတည်ပြုချက်တစ်ခု သို့မဟုတ် ငွေလွှဲမှုတစ်ခုအတွက် ဘဏ္ဍာရေးအဖွဲ့အစည်း၏ လက်ရှိအခြေအနေကို ဖတ်ရှုပါ။ |
|`FindNfts` |စာရင်း NFTs. |
|`FindNftsByAccountId` |စာရင်းပိုင်ဆိုင်သူ NFTs ။ |
|`FindRwas` |မှတ်ပုံတင်ထားတဲ့ ကမ္ဘာစစ် အရင်းအမြစ်တွေကို စာရင်းပေးပါ။|

## အာမခံစာရင်းနှင့် သက်သေခံစာရင်းများ {#escrow-and-proof-records}

Escrow မေးမြန်းချက်များသည် [မူလပိုင်ဆိုင်မှု escrow ISIs](/my/blockchain/escrow.md) က ဖန်တီးထားသော မှတ်တမ်းများကို စစ်ဆေးသည်။ ၎င်းတို့တွင် စျေးကွက် escrow များ၊ ယေဘုယျ ပိုင်ဆိုင်မှု lock များနှင့် အခြေအနေအလိုက် escrow များ ပါဝင်သည်။

|ဒေတာရှာဖွေတောင်းဆိုချက်|ရည်ရွယ်ချက်|
| --- | --- |
|`FindAssetEscrows` |အရင်းအမြစ် အလှူခံ မှတ်တမ်းတွေကို စာရင်းပေးပါ။ |
|`FindAssetEscrowById` |ID နဲ့ အရင်းအမြစ် တစ်ခုကို ရှာပါ။ |
|`FindAssetEscrowsBySeller` |ရောင်းသူအလိုက် အရင်းအမြစ်တွေကို မှတ်ပုံတင်ပါ။ |
|`FindAssetEscrowsByBuyer` |အရင်းအမြစ်များကို ဝယ်ယူသူအလိုက် မှတ်တမ်းတင်ပါ။ |
|`FindAssetEscrowsByStatus` |အရင်းအမြစ်များကို အခြေအနေအလိုက် စာရင်းပေးပါ။ |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | ပိုင်ဆိုင်မှု၏ သီးခြားမူတစ်ခုအတွက် စတင်သတ်မှတ်ထားသော ကြားခံအပ်နှံမှု နယ်ပယ်နှင့် ၎င်း၏ မှတ်တမ်းအားလုံးကို ဖတ်ရှုပါ။ မှတ်တမ်းအရေအတွက် သုညဖြစ်ချိန်တွင်လည်း ဖတ်ရှုနိုင်သည်။ |
|`FindProofRecordById` |အထောက်အထား မှတ်တမ်း တစ်ခုကို ID နဲ့ ရှာပါ။|
|`FindProofRecords` |အထောက်အထား မှတ်တမ်းတွေကို စာရင်းပေးပါ။|
|`FindProofRecordsByBackend` |အထောက်အထား backend တစ်ခုအတွက် သက်သေခံ မှတ်တမ်းတွေကို စာရင်းပေးပါ။ |
|`FindProofRecordsByStatus` |အခြေအနေအလိုက် မှတ်တမ်းတွေကို စာရင်းပေးပါ။ |

## SORA Nexus, ဒေတာရရှိနိုင်မှုနှင့် Packages {#nexus-data-availability-and-packages}

|ဒေတာရှာဖွေတောင်းဆိုချက်|ရည်ရွယ်ချက်|
| --- | --- |
| `FindRepoAgreements` | ကွင်းဆက်ပေါ်တွင် သိမ်းဆည်းထားသော repo နှင့် reverse-repo သဘောတူညီချက်များကို စာရင်းပြုသည်။ |
|`FindTwitterBindingByHash` |Cryptographic hash ဖြင့် Twitter binding ကို ဖြေရှင်းပါ။ |
|`FindDaPinIntentByTicket` |Ticket ကေန Data Availability pin intent ကို ရှာပါ။ |
|`FindDaPinIntentByManifest` |Technical Manifesto Reference နဲ့ pin intent ကို ရှာပါ။ |
| `FindDaPinIntentByAlias` | alias ဖြင့် pin ရည်ရွယ်ချက်ကို ရှာဖွေခြင်း။ |
|`FindDaPinIntentByLaneEpochSequence` |အပြီးသတ်မှုလမ်းကြောင်း၊ ခေတ်နဲ့ အစဉ်အတန်းကနေ pin intent ကိုရှာပါ။ |
|`FindSorafsProviderOwner` |SoraFS ပေးသွင်းသူ၏ ပိုင်ရှင်ကို ဖြေရှင်းပါ။ |
| `FindDataspaceNameOwnerById` | ဒေတာနေရာ alias တစ်ခု၏ လက်ရှိ SNS ပိုင်ရှင်ကို ရှာဖွေဖော်ထုတ်သည်။ |
|`FindMusubiExactPackageV1` |တိကျတဲ့ package record တစ်ခုနဲ့ လက်ရှိ ပြင်ဆင်ချက်တွေကို ဖတ်ပါ။|
|`FindMusubiExactReleaseV1` |တိကျတဲ့ ထုတ်လွှင့်ချက် တစ်ပုံကို ဖတ်ပါ။|
|`FindMusubiProviderBundleAttestationV1` |ပေးသွင်းသူတစ်ဦးရဲ့ မှတ်တမ်းစု အထောက်အထားကို ဖတ်ပါ။ |
|`FindMusubiResolverIndexV1` |နောက်ဆုံးသတ်မှတ်ထားတဲ့ Resolver Index ကို Page လုပ်ပါ။ |
|`FindMusubiVersionsV1` |စာမျက်နှာ တစ်ခုအတွက် နောက်ဆုံးပြုလုပ်ထားသော မူကွဲများ။ |
|`FindMusubiMaintainersV1` |Page က Maintenance တွေနဲ့ စောင့်ဆိုင်းနေတဲ့ ဖိတ်ကြားချက်တွေကို လက်ခံခဲ့ပါတယ်။ |
|`FindMusubiArchiveLocationsV1` |စာမျက်နှာတစ်ခုအတွက် SoraFS တည်နေရာများကို နောက်ဆုံးသတ်မှတ်ခဲ့သည်။ |
|`FindMusubiArchiveRetentionV1` |စာမျက်နှာ မှတ်တမ်းတင်မှတ်တမ်းများ။|
|`FindMusubiAliasV1` |Global alias ရဲ့ လက်ရှိ ရည်မှန်းချက်နဲ့ ပြင်ဆင်မှုကို ဖတ်ပါ။ |
|`FindMusubiAliasHistoryV1` |Global alias တစ်ခုရဲ့ မပြောင်းလဲနိုင်တဲ့ retarget သမိုင်းကို Page လုပ်ပါ။ |
|`FindMusubiOrderedPrefixV1` |စာမျက်နှာပက်ကတ်များမှာ စီစဉ်ထားသော အဆောက်အအုံ ကြိုတင်စာရင်းတစ်ခုပါ |

## ကြိုးပမ်းချက်များ၊ စာချုပ်များ၊ ငွေပေးချေမှုများနှင့် ပိတ်ပင်ခြင်း {#triggers-contracts-transactions-and-blocks}

|ဒေတာရှာဖွေတောင်းဆိုချက်|ရည်ရွယ်ချက်|
| --- | --- |
|`FindActiveTriggerIds` |Active trigger ID တွေကို စာရင်းထည့်ပါ။ |
|`FindTriggers` |List trigger တွေ။|
|`FindTriggerById` |ID နဲ့ trigger တစ်ခုရှာပါ။ |
| `FindContractManifestByArtifactId` | စမတ်စာချုပ်မန်နီဖက်စ်ကို ၎င်း၏ ဒေတာနေရာ artifact ID ဖြင့် ရှာသည်။ |
|`FindTransactions` |ပြီးဆုံးသွားတဲ့ ငွေပေးချေမှုစာရင်း။|
|`FindBlocks` |စာရင်းအင်းတွေ။|
|`FindBlockHeaders` |Block headers တွေကို စာရင်းပေးပါ။|

## စစ်ဆေးခြင်းနှင့် စာမျက်နှာတင်ခြင်း {#filtering-and-pagination}

Filter လုပ်ရန်၊ sort လုပ်ရန်၊ field များကို ရွေးချယ်ရန်နှင့် စာရင်း cursor များကို လိုက်ရန် collection SDK builder များ သို့မဟုတ် CLI `list` command များကို သုံးပါ။ လက်မှတ်ထိုးထားသော iterable query များသည် item အပြည့်အစုံကို ပြန်ပေးသည်- ၎င်းတို့၏ selector တွင် ဒေတာမပါသော layout တစ်မျိုးတည်းသာ ရှိပြီး ဘယ်သောအခါမျှ project မလုပ်ပါ။ JSON ရေးသားမှု envelope သည် `ids_projection`၊ `lane_id` နှင့် `dsid` အပါအဝင် မသိသော parameter များကို ပယ်ချသည်။ သိမ်းဆည်းထားသော cursor သည် ပထမတောင်းဆိုမှုကို ဝန်ဆောင်မှုပေးခဲ့သော Torii process ထဲတွင်သာ တည်ရှိသောကြောင့် cursor မကျန်တော့သည်အထိ ဆက်လက်တောင်းဆိုမှုတိုင်းကို ထို instance ထံသို့သာ ပို့ပါ။ ပြန်လည်စတင်ခြင်း သို့မဟုတ် failover ဖြစ်ပြီးနောက် query ကို ပြန်စပါ။
