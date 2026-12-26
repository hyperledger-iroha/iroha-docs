---
translation_locale: my
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Iroha အထူးညွှန်ကြားချက်များ {#iroha-special-instructions}

Iroha အထူးညွှန်ကြားချက် (ISI) ဆိုသည်မှာ လယ်ဂျာအခြေအနေကို ပြောင်းလဲသည့် ဒေတာအမျိုးအစား သတ်မှတ်ထားသော ကွန်မန်းဖြစ်သည်။ SDK နှင့် တွဲသုံးရမည့် အမည်အတိအကျကို ရှာနိုင်ရန် ဤစာမျက်နှာတွင် ဒေတာမော်ဒယ်၌ အသင့်ပါသည့် ညွှန်ကြားချက်တိုင်းကို စာရင်းပြထားသည်။ နမူနာများနှင့် လမ်းညွှန်ချက်များအတွက် [ညွှန်ကြားချက်များ](/my/blockchain/instructions.md) ကို ကြည့်ပါ။

## အသုံးပြုနိုင်မှု {#availability}

ဒေတာမော်ဒယ်တွင် ပါသော ညွှန်ကြားချက်တစ်ခုကို ကွန်ရက်တိုင်း၌ သုံးနိုင်မည်ဟု မဆိုနိုင်ပါ။ အောက်ပါဇယားများတွင် မူလသတ်မှတ်ချက်အရ သုံးသည့် ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်အောက်ရှိ အသုံးပြုနိုင်မှုကို ဤတန်ဖိုးများဖြင့် ဖော်ပြသည်။

| အသုံးပြုနိုင်မှု | အဓိပ္ပာယ် |
| --- | --- |
| မူလသတ်မှတ်ချက် | [ခွင့်ပြုချက်များ](/my/reference/permissions.md) နှင့် ကိုက်ညီလျှင် မည်သည့်ကွန်ရက်မဆို ညွှန်ကြားချက်ကို လက်ခံသည်။ |
| မူလဘလောက် | ကွန်ရက်က ညွှန်ကြားချက်ကို မူလဘလောက်တွင်သာ လက်ခံသည်။ |
| စတင်ဖွင့်ပေးရန်လို | အုပ်ချုပ်မှုလုပ်ငန်းစဉ်အရ ပြောင်းလဲချက်တစ်စုက သက်ဆိုင်ရာလုပ်ဆောင်ချက်ကို မဖွင့်ပေးမချင်း ကွန်ရက်က ညွှန်ကြားချက်ကို ငြင်းပယ်သည်။ |
| ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် | မူလသတ်မှတ်ချက်အရ သုံးသည့် ပရိုဂရမ်က ညွှန်ကြားချက်ကို ငြင်းပယ်သည်။ ကွန်ရက်တွင် ၎င်းကို လက်ခံသည့် ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်ကို ထည့်သွင်းရမည်။ |
| ပိတ်ထားသည် | ဒေတာမော်ဒယ်က ညွှန်ကြားချက်ကို ကုဒ်ဖြည်နိုင်သော်လည်း မည်သည့်ကွန်ရက်မျှ လုပ်ဆောင်၍ မရပါ။ |

## အဓိကညွှန်ကြားချက်များ {#core-instructions}

`RegisterBox` ကဲ့သို့သော အစုများက အော့ဘ်ဂျက်အမျိုးအစား အများအပြားအတွက် လုပ်ဆောင်ချက်တစ်မျိုးတည်းကို စုစည်းထားသည်။ ၎င်းတို့အားလုံးကို မူလသတ်မှတ်ချက်အရ သုံးနိုင်သည်။

| ညွှန်ကြားချက် | ပုံစံကွဲများ |
| --- | --- |
| [`RegisterBox`](/my/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/my/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/my/blockchain/instructions.md#mint-burn) | `Asset` ပမာဏ၊ `TriggerRepetitions` |
| [`BurnBox`](/my/blockchain/instructions.md#mint-burn) | `Asset` ပမာဏ၊ `TriggerRepetitions` |
| [`TransferBox`](/my/blockchain/instructions.md#transfer) | `Domain`၊ `AssetDefinition`၊ `Asset` ပမာဏ၊ `Nft` |
| [`TransferAssetBatch`](/my/blockchain/instructions.md#transfer) | ပိုင်ဆိုင်မှုလွှဲပြောင်းမှုများစွာကို ညွှန်ကြားချက်တစ်ခုတည်းဖြင့် လုပ်ဆောင်ခြင်း |
| [`SetKeyValueBox`](/my/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`၊ `Account`၊ `AssetDefinition`၊ `Nft`၊ `Trigger` တို့၏ မက်တာဒေတာ |
| [`RemoveKeyValueBox`](/my/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`၊ `Account`၊ `AssetDefinition`၊ `Nft`၊ `Trigger` တို့၏ မက်တာဒေတာ |
| `SetAssetKeyValue`၊ `RemoveAssetKeyValue` | ပိုင်ဆိုင်မှုလက်ကျန်တစ်ခု၏ မက်တာဒေတာ |
| [`GrantBox`](/my/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/my/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/my/blockchain/instructions.md#setparameter) | ချိန်းပါရာမီတာ မွမ်းမံခြင်း |
| [`ExecuteTrigger`](/my/blockchain/instructions.md#executetrigger) | ထရစ်ဂါ လုပ်ဆောင်ခြင်း |
| [`Upgrade`](/my/blockchain/instructions.md#other-instructions) | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်ကို အဆင့်မြှင့်ခြင်း |
| [`Log`](/my/blockchain/instructions.md#other-instructions) | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်၏ လုပ်ဆောင်မှုမှတ်တမ်းတစ်ခု |
| [`CustomInstruction`](/my/blockchain/instructions.md#other-instructions) | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်က သတ်မှတ်သော JSON ဖြင့် ပေးပို့သည့်ဒေတာ။ မူလသတ်မှတ်ချက်အရ သုံးသည့် ပရိုဂရမ်က လက်မှတ်များစွာသုံးစနစ်အတွက် ပေးပို့သည့်ဒေတာကိုသာ လက်ခံသည်။ |
| `Keepalive` | လုပ်ဆောင်ရမည့်အချိန် ရောက်နေပြီဖြစ်သော အုပ်ချုပ်မှု သို့မဟုတ် ချိန်းချင်းချိတ်ဆက်သည့် တံတားဆိုင်ရာ လုပ်ငန်းကို အကျိုးသက်ရောက်စေမည့် ဘလောက်တစ်ခု တောင်းသည် |

ယေဘုယျသုံး `Register<Domain>` အဖြစ် ပေးပို့သည့်ဒေတာကို မူလဘလောက်အတွက်သာ သီးသန့်ထားသည်။ မူလဘလောက်ပြီးနောက် ဒိုမိန်းများ ဖန်တီးရန် `EnsureAlias` ကို သုံးပါ။

မှတ်ပုံတင်စာရင်းတွင် `InvalidInstruction` လည်း ပါသည်။ နုဒ်က ကုဒ်မဖြည်နိုင်သည့် ညွှန်ကြားချက်ကို ကိုယ်စားပြုသည့် ယာယီတန်ဖိုးဖြစ်သည်။ ၎င်းကို မည်သည့်အခါမျှ မတင်သွင်းပါနှင့်။

## အကောင့်များနှင့် အမည်ပွားများ {#accounts-and-aliases}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `EnsureAlias` | ဒိုမိန်း၊ ဒေတာနေရာအမည်ပွား သို့မဟုတ် အကောင့်အမည်ပွား ဖန်တီးရန် သို့မဟုတ် ပြုပြင်ရန် | မူလသတ်မှတ်ချက် |
| `RenewAliasLease`၊ `ConfigureAliasAutoRenew` | အမည်ပွားငှားရမ်းခွင့်ကို ကိုယ်တိုင် သို့မဟုတ် အလိုအလျောက် သက်တမ်းတိုးရန် | မူလသတ်မှတ်ချက် |
| `RebindAccountAlias`၊ `CompareAndSetPrimaryAccountAlias` | အမည်ပွားကို အခြားအကောင့်သို့ ညွှန်ရန် သို့မဟုတ် အကောင့်၏ အဓိကအမည်ပွား ရွေးရန် | မူလသတ်မှတ်ချက် |
| `SetAssetDefinitionAlias`၊ `SetContractAlias` | အမည်ပွားကို ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် သို့မဟုတ် စာချုပ်နှင့် ချိတ်ရန် | မူလသတ်မှတ်ချက် |
| `AddSignatory`၊ `RemoveSignatory`၊ `SetAccountQuorum` | လက်မှတ်များစွာသုံး အကောင့်၏ အဖွဲ့ဝင်များ သို့မဟုတ် အထမြောက်မဲအလေးချိန် ပြောင်းရန် | မူလသတ်မှတ်ချက် |
| `ReplaceAccountController` | အကောင့်ကို ထိန်းချုပ်သည့် ကီး သို့မဟုတ် လက်မှတ်များစွာသုံး မူဝါဒကို အစားထိုးရန် | မူလသတ်မှတ်ချက် |
| `SetAccountRecoveryPolicy`၊ `ClearAccountRecoveryPolicy` | အကောင့်ကို ပြန်လည်ရယူပေးနိုင်သော အုပ်ထိန်းသူများ ရွေးရန် | မူလသတ်မှတ်ချက် |
| `ProposeAccountRecovery`၊ `ApproveAccountRecovery`၊ `CancelAccountRecovery`၊ `FinalizeAccountRecovery` | အကောင့်ပြန်လည်ရယူခြင်း တစ်ကြိမ် လုပ်ဆောင်ရန် | မူလသတ်မှတ်ချက် |
| `SetAccountSigningKeyV1` | ချိန်းပြင်ပ လက်မှတ်ထိုးကီး ထည့်သွင်းရန် သို့မဟုတ် ရုပ်သိမ်းရန် | စတင်ဖွင့်ပေးရန်လို |
| `RegisterIdentifierPolicy`၊ `ActivateIdentifierPolicy`၊ `ClaimIdentifier`၊ `RevokeIdentifier` | အကောင့်ကို ညွှန်းသည့် အီးမေးလ်လိပ်စာကဲ့သို့ ကိုယ်ရေးအမှတ်အသားများ စီမံရန် | မူလသတ်မှတ်ချက် |

[အကောင့်များ](/my/blockchain/accounts.md) နှင့် [ဒိုမိန်းများ](/my/blockchain/domains.md) ကို ကြည့်ပါ။

## ပိုင်ဆိုင်မှုများ {#assets}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | ဒေတာနေရာက တိုက်ရိုက်ပိုင်ဆိုင်သည့် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို မှတ်ပုံတင်ရန် | မူလသတ်မှတ်ချက် |
| `SetAssetTransferAvailability` | အကောင့်တစ်ခုအတွက် အဝင်နှင့် အထွက် လွှဲပြောင်းမှုများကို ဖွင့်ရန် သို့မဟုတ် ပိတ်ရန် | မူလသတ်မှတ်ချက် |
| `SetAssetTransferBlacklist` | အကောင့်တစ်ခုမှ အထွက်လွှဲပြောင်းမှုများကို ပိတ်ပင်ရန် သို့မဟုတ် ခွင့်ပြုရန် | မူလသတ်မှတ်ချက် |
| `SetAssetTransferControl` | နေ့စဉ်၊ အပတ်စဉ်နှင့် လစဉ် အထွက်လွှဲပြောင်းနိုင်သည့် ပမာဏများကို ကန့်သတ်ရန် | မူလသတ်မှတ်ချက် |
| `SetAssetHoldingLimit` | အကောင့်တစ်ခုတွင် ကိုင်ဆောင်နိုင်သည့် အများဆုံးလက်ကျန် သတ်မှတ်ရန် | မူလသတ်မှတ်ချက် |
| `ActivateRetailDailyLimitV1`၊ `BindRetailIdentityV1`၊ `RetailMonetaryMovementV1` | လူတစ်ဦးလျှင် နေ့စဉ်ကန့်သတ်ချက်တစ်ခုစီဖြင့် ပိုင်ဆိုင်မှု ထုတ်ဝေရန် | မူလသတ်မှတ်ချက် |
| `SetAssetUidPolicyV1`၊ `SetAssetUidPolicyReaderV1` | လူတစ်ဦးတည်း၏ အကောင့်အားလုံးတွင် မူဝါဒတစ်ခုတည်း ကျင့်သုံးရန် | မူလသတ်မှတ်ချက် |
| `ActivateAssetUidEnrollmentV1`၊ `SetAssetUidSystemAccountV1` | ပိုင်ဆိုင်မှုတစ်မျိုး ကိုင်ဆောင်သူတိုင်းကို မဖြစ်မနေ အမျိုးအစားခွဲစေရန် | မူလသတ်မှတ်ချက် |
| `SetAssetFiV1`၊ `SetAssetFiLinkAttestationV1`၊ `SetAssetFiLinkV1`၊ `TransferToLinkedFiV1` | ဝေါလက်များကို ငွေရေးကြေးရေးအဖွဲ့အစည်းများနှင့် ချိတ်ပြီး ချိတ်ထားသည့် အဖွဲ့အစည်းသို့ ငွေလွှဲရန် | မူလသတ်မှတ်ချက် |
| `AssertAssetFiContextV1`၊ `AssertAssetFiTransferReceiptV1` | အဖွဲ့အစည်းမှတ်တမ်း မကိုက်ညီလျှင် ထရန်ဇက်ရှင် မအောင်မြင်စေရန် | မူလသတ်မှတ်ချက် |
| `InitializeAssetEscrowReadScopeV1` | ပိုင်ရှင်က ကြားခံအပ်နှံမှုအားလုံးကို စာရင်းထုတ်နိုင်အောင် ပိုင်ဆိုင်မှုကို ပြင်ဆင်ရန် | မူလသတ်မှတ်ချက် |

[ပိုင်ဆိုင်မှုများ](/my/blockchain/assets.md) နှင့် [ဘဏ္ဍာရေးဆိုင်ရာ စာချုပ်စာတမ်းများ](/my/blockchain/financial-instruments.md) ကို ကြည့်ပါ။

## ကြားခံအပ်နှံမှု {#escrow}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| [ပိုင်ဆိုင်မှုများအတွက် စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု](/my/blockchain/escrow.md) | `OpenAssetEscrow`၊ `AcceptAssetEscrow`၊ `MarkEscrowPaymentSent`၊ `ReleaseAssetEscrow`၊ `CancelAssetEscrow`၊ `OpenEscrowDispute`၊ `ResolveEscrowDispute` | မူလသတ်မှတ်ချက် |
| [ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း](/my/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`၊ `DrawdownAssetLock`၊ `CancelAssetLock`၊ `ExpireAssetLock` | မူလသတ်မှတ်ချက် |
| [စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှု](/my/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`၊ `AttestEscrowCondition`၊ `ExpireConditionalEscrow` | မူလသတ်မှတ်ချက် |
| [စာချုပ်က ထိန်းချုပ်သည့် သော့ခတ်မှုများ](/my/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`၊ `DrawdownControlledAssetLockV1`၊ `CancelControlledAssetLockV1`၊ `ExpireControlledAssetLockV1` | မူလသတ်မှတ်ချက်၊ စာချုပ်မှ ခေါ်သုံးရန် |

## ဘဏ္ဍာရေးဆိုင်ရာ စာချုပ်စာတမ်းများ {#financial-instruments}

[ဘဏ္ဍာရေးဆိုင်ရာ စာချုပ်စာတမ်းများ](/my/blockchain/financial-instruments.md) တွင် အုပ်စုတစ်ခုချင်းစီကို ရှင်းပြထားသည်။

| ညွှန်ကြားချက် | မျိုးကွဲများ | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `BondInstructionBox` | `Register`၊ `RecordCashflow`၊ `FundCashflow`၊ `ClaimCashflow`၊ `CloseCashflow`၊ `Call`၊ `DeclareDefault`၊ `ReplacePayingAgent`၊ `RetireTreasuryUnits` | မူလသတ်မှတ်ချက် |
| `RepoInstructionBox` | `Initiate`၊ `Reverse`၊ `MarginCall` | မူလသတ်မှတ်ချက် |
| `SettlementInstructionBox` | `Dvp`၊ `Pvp`၊ `Atomic`၊ `SetFxCorridorPolicy`၊ `FundFxCorridorEscrow`၊ `RefundFxCorridorEscrow`၊ `SettleFxCorridor` | မူလသတ်မှတ်ချက် |
| [`RwaInstructionBox`](/my/blockchain/rwas.md) | `Register`၊ `Transfer`၊ `Merge`၊ `Redeem`၊ `Freeze`၊ `Unfreeze`၊ `Hold`၊ `Release`၊ `ForceTransfer`၊ `SetControls`၊ `SetKeyValue`၊ `RemoveKeyValue` | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `OfferNftV1`၊ `BuyNftV1`၊ `CancelNftOfferV1` | — | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `DeFiInstructionBox` | `SubmitIntent`၊ `SettleIntent`၊ `RegisterVault`၊ `VaultRequest`၊ `RegisterOperator`၊ `OperatorHeartbeat`၊ `ConfigureAmmHook`၊ `HookExecution`၊ `RegisterMarginMarket`၊ `UpdateMarginAccount`၊ `RegisterRwaMarket`၊ `ReportRwaNav` | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |

## စမတ်စာချုပ်များ {#smart-contracts}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `RegisterSmartContractBytes`၊ `RegisterSmartContractCode` | စာချုပ်ဘိုက်ကုဒ်ကို သိမ်းပြီးနောက် ၎င်း၏ အကြောင်းအရာဖော်ပြချက်ဖိုင်ကို သိမ်းရန် | မူလသတ်မှတ်ချက် |
| `UploadSmartContractCodeChunk`၊ `FinalizeSmartContractCodeUpload`၊ `CancelSmartContractCodeUpload` | အရွယ်ကြီးသည့် ဘိုက်ကုဒ်ကို အပိုင်းခွဲတင်ရန် | မူလသတ်မှတ်ချက် |
| `RemoveSmartContractBytes` | မသုံးသည့် ဘိုက်ကုဒ်ကို ဖယ်ရှားရန် | မူလသတ်မှတ်ချက် |
| `CommitContractDeployment` | သိမ်းထားသော ကုဒ်ကို စာချုပ်လိပ်စာအသစ် သို့မဟုတ် ရှိပြီးသားလိပ်စာတွင် တပ်ဆင်လည်ပတ်ရန် | မူလသတ်မှတ်ချက် |
| `ActivateContractInstance`၊ `DeactivateContractInstance` | ကုဒ်ကို စာချုပ်လိပ်စာနှင့် ချိတ်ရန် သို့မဟုတ် ခေတ္တရပ်ဆိုင်းရန် | မူလသတ်မှတ်ချက် |
| `OfferContractOwnership`၊ `AcceptContractOwnership`၊ `CancelContractOwnershipOffer` | စာချုပ်ကို အခြားပိုင်ရှင်ထံ လွှဲပြောင်းရန် | မူလသတ်မှတ်ချက် |
| `SetContractParliamentDelegation` | ပါလီမန်အား စာချုပ်ကို အဆင့်မြှင့်ခွင့် သို့မဟုတ် ခေတ္တရပ်ဆိုင်းခွင့် ပေးရန် သို့မဟုတ် ထိုခွင့်ကို ရုပ်သိမ်းရန် | မူလသတ်မှတ်ချက် |
| `RegisterCurrentBindingTriggerV1`၊ `ProposeCurrentBindingMultisigV1` | လုပ်ဆောင်ချိန်တွင် အသက်ဝင်နေသည့် ကုဒ်ကို သုံးမည့် ထရစ်ဂါ သို့မဟုတ် လက်မှတ်များစွာသုံး အဆိုပြုချက်ကို မှတ်ပုံတင်ရန် | စတင်ဖွင့်ပေးရန်လို |
| `RegisterSmartContractCodeC10V1`၊ `RegisterTriggerC10V1` | C10 ရန်းတိုင်မ်ဝန်ဆောင်မှုအတွက် ကုဒ်နှင့် ထရစ်ဂါများ မှတ်ပုံတင်ရန် | စတင်ဖွင့်ပေးရန်လို |

[စမတ်စာချုပ်များ](/my/blockchain/smart-contracts.md) ကို ကြည့်ပါ။

## လျှို့ဝှက်စာရင်းရှင်းလင်းမှုနှင့် လဲလှယ်မှုများ {#private-settlement-and-swaps}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| [အားလုံးအောင်မြင်မှသာ အကျိုးသက်ရောက်သည့် လျှို့ဝှက်စာရင်းရှင်းလင်းမှု](/my/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`၊ `RotatePrivateSettlementPoolPolicyV1`၊ `RegisterAtomicPrivateSettlementPrepareV1`၊ `FinalizeAtomicPrivateSettlementV1`၊ `AbortAtomicPrivateSettlementV1` | မူလသတ်မှတ်ချက်၊ သို့သော် နုဒ်ရှိ လုပ်ဆောင်ချက်ကို ပိတ်ထားသည် |
| အဖြည့်ဒေတာပါ စာရင်းရှင်းလင်းမှုအတွက် ရန်ပုံငွေအစုများ | `ActivatePaddedPrivateSettlementPoolV1`၊ `RotatePaddedPrivateSettlementPoolPolicyV1` | စတင်ဖွင့်ပေးရန်လို |
| လျှို့ဝှက်လဲလှယ်မှုများ | `RegisterPrivateSwapPoolV1`၊ `UpdatePrivateSwapPoolV1`၊ `RegisterPricedSettlementPrepareV1`၊ `RecordPricedSettlementCommitV1`၊ `ReleaseExpiredPricedSettlementV1` | စတင်ဖွင့်ပေးရန်လို |

## ကိုယ်ရေးလုံခြုံမှုနှင့် မူလအချက်အလက် ဖော်ပြရန်မလိုသည့် သက်သေများ {#privacy-and-zero-knowledge-proofs}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `VerifyProof`၊ `PruneProofs` | သက်သေကို စစ်ဆေးအတည်ပြုပြီး မှတ်တမ်းသိမ်းရန် သို့မဟုတ် မှတ်တမ်းဟောင်းများ ဖယ်ရှားရန် | မူလသတ်မှတ်ချက် |
| `RegisterVerifyingKey`၊ `UpdateVerifyingKey` | စစ်ဆေးအတည်ပြုသည့် ကီးများ စီမံရန် | မူလဘလောက် |
| `RegisterZkAsset`၊ `ScheduleConfidentialPolicyTransition`၊ `CancelConfidentialPolicyTransition` | ပိုင်ဆိုင်မှုတစ်မျိုးကို လျှို့ဝှက်ထား၍ ကိုင်ဆောင်နိုင်မည့်နည်း ရွေးရန် | မူလဘလောက် |
| `CreateElection`၊ `SubmitBallot`၊ `FinalizeElection` | မူလအချက်အလက် ဖော်ပြရန်မလိုသည့် သက်သေသုံး ရွေးကောက်ပွဲ ကျင်းပရန် | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `PublishPedersenParams`၊ `SetPedersenParamsLifecycle`၊ `PublishPoseidonParams`၊ `SetPoseidonParamsLifecycle` | လျှို့ဝှက်ထားသော ပါရာမီတာများ စီမံရန် | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `SubmitPrivacyProofV1`၊ `SubmitPrivacyZkX509CertificateV1` | ကိုယ်ရေးလုံခြုံမှု ပရိုတိုကောတစ်ခုသို့ သက်သေတင်သွင်းရန် | မူလသတ်မှတ်ချက် |
| `PublishPrivacyRootV1`၊ `SchedulePrivacyConsensusPolicyUpdateV1`၊ `SchedulePrivacyProtocolLimitsUpdateV1` | အမြစ်တန်ဖိုးများ ထုတ်ပြန်ပြီး မူဝါဒ သို့မဟုတ် ကန့်သတ်ချက်များ ပြောင်းလဲမည့်အချိန် သတ်မှတ်ရန် | မူလသတ်မှတ်ချက် |
| `BootstrapPrivacyOrchardPoolV1`၊ `BootstrapPrivacyProofManagedPoolV1`၊ `BootstrapPrivacyPgcAccountsV1`၊ `BootstrapPrivacyZkAmsRegistryV1` | ကိုယ်ရေးလုံခြုံမှု ပရိုတိုကော၏ ကနဦးအခြေအနေ ဖန်တီးရန် | မူလသတ်မှတ်ချက် |
| `RegisterPrivacyZkAcePolicyV1`၊ `RotatePrivacyZkAcePolicyV1`၊ `RevokePrivacyZkAcePolicyV1` | zkACE မူဝါဒများ စီမံရန် | မူလသတ်မှတ်ချက် |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`၊ `RotatePrivacyBootleLanternIssuerPolicyV1`၊ `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern ထုတ်ပေးသူဆိုင်ရာ မူဝါဒများ စီမံရန် | မူလသတ်မှတ်ချက် |
| `RegisterPrivacyVegaIssuerV1`၊ `RotatePrivacyVegaIssuerV1`၊ `RevokePrivacyVegaIssuerV1` | Vega ထုတ်ပေးသူများ စီမံရန် | မူလသတ်မှတ်ချက် |
| `RegisterPrivacyZkX509TrustAnchorV1`၊ `RotatePrivacyZkX509TrustAnchorV1`၊ `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 ယုံကြည်မှု အခြေခံအမှတ်များ စီမံရန် | မူလသတ်မှတ်ချက် |
| `RegisterPrivacyZkX509CertificatePolicyV1`၊ `RotatePrivacyZkX509CertificatePolicyV1`၊ `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 အသိအမှတ်ပြုလက်မှတ် မူဝါဒများ စီမံရန် | မူလသတ်မှတ်ချက် |
| `RegisterPrivacyZkX509CrlV1`၊ `RotatePrivacyZkX509CrlV1`၊ `RevokePrivacyZkX509CrlV1` | zk-X.509 လက်မှတ်ရုပ်သိမ်းစာရင်းများ စီမံရန် | မူလသတ်မှတ်ချက် |
| `BootstrapPrivacyIronwoodPoolV1`၊ `SubmitPrivacyIronwoodProofV1`၊ `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood အတွက် ရန်ပုံငွေအစုကို လည်ပတ်ရန် | စတင်ဖွင့်ပေးရန်လို |
| `RegisterRamLfeProgramPolicy`၊ `ActivateRamLfeProgramPolicy`၊ `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/my/blockchain/ram-lfe.md) ပရိုဂရမ်များ စီမံရန် | မူလသတ်မှတ်ချက် |

[အမည်မဖော်သော ထရန်ဇက်ရှင်များ](/my/blockchain/anonymous-transactions.md) ကို ကြည့်ပါ။

## peer များ၊ အာမခံတင်ခြင်းနှင့် ဝန်ဆောင်ခများ {#peers-staking-and-fees}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | ကော်မတီဝင် peer ကို ကီးလက်ဝယ်ရှိကြောင်း သက်သေဖြင့် မှတ်ပုံတင်ရန် | မူလသတ်မှတ်ချက် |
| `RegisterConsensusKey`၊ `RotateConsensusKey`၊ `DisableConsensusKey`၊ `ApplyThresholdKeyLifecycleCertificateV1` | အများသဘောတူညီမှု ရယူရေးကီးများ စီမံရန် | မူလသတ်မှတ်ချက် |
| `RegisterPublicLaneCandidate`၊ `RegisterPublicLaneValidator`၊ `ActivatePublicLaneValidator`၊ `ExitPublicLaneValidator`၊ `RebindPublicLaneValidatorPeer` | အတည်ပြုသူအဖြစ် အများသုံးလုပ်ဆောင်မှုလမ်းကြောင်းတွင် ပါဝင်ရန်၊ လည်ပတ်ရန်နှင့် ထွက်ခွာရန် | မူလသတ်မှတ်ချက် |
| `BondPublicLaneStake`၊ `SchedulePublicLaneUnbond`၊ `FinalizePublicLaneUnbond`၊ `ClaimPublicLaneRewards` | အာမခံတင်ရန်၊ အာမခံပြန်ထုတ်ရန်နှင့် ဆုကြေးများ ရယူရန် | မူလသတ်မှတ်ချက် |
| `SlashPublicLaneValidator` | အတည်ပြုသူ၏ အာမခံပမာဏကို ဒဏ်အဖြစ် လျှော့ချရန် | မူလဘလောက် |
| `CreateFeeSponsorProgram`၊ `StageFeeSponsorProgramRevision`၊ `ActivateFeeSponsorProgramRevision`၊ `PauseFeeSponsorProgram`၊ `BeginCloseFeeSponsorProgram`၊ `CloseFeeSponsorProgram` | အခြားအကောင့်များအတွက် ဝန်ဆောင်ခ ကျခံပေးသည့် အစီအစဉ်ကို စီမံရန် | မူလသတ်မှတ်ချက် |
| `EnrollFeeSponsorBeneficiary`၊ `UnenrollFeeSponsorBeneficiary`၊ `FundFeeSponsorProgram`၊ `WithdrawFeeSponsorProgram`၊ `RegisterVerifiedFeeSponsorVaultAllocation` | ဝန်ဆောင်ခ ကျခံပေးသည့် အစီအစဉ်၏ အကျိုးခံစားခွင့်ရှိသူများနှင့် ရန်ပုံငွေများ စီမံရန် | မူလသတ်မှတ်ချက် |

[အာမခံတင်ခြင်း](/my/blockchain/staking.md) နှင့် [သီးသန့်ဒေတာနေရာအတွက် ဝန်ဆောင်ခ ကျခံပေးသည့် အကောင့်](/my/get-started/private-dataspace-fee-sponsor.md) ကို ကြည့်ပါ။

## ဒေတာနေရာများ {#dataspaces}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `RegisterPrivateDataspace`၊ `AnchorPrivateDataspace` | သီးသန့်ဒေတာနေရာကို မှတ်ပုံတင်ပြီး ၎င်း၏ အခြေအနေကို အထောက်အထားအဖြစ် ချိတ်ဆက်မှတ်တမ်းတင်ရန် | မူလသတ်မှတ်ချက် |
| `PublishSpaceDirectoryManifest`၊ `RevokeSpaceDirectoryManifest`၊ `ExpireSpaceDirectoryManifest` | လုပ်ဆောင်နိုင်စွမ်းဆိုင်ရာ အကြောင်းအရာဖော်ပြချက်ဖိုင်များ စီမံရန် | မူလသတ်မှတ်ချက် |
| `RegisterAmxDataspaceV1`၊ `RegisterAmxParticipantV1`၊ `BeginAmxV1`၊ `PrepareAmxV1`၊ `SettleAmxV1`၊ `ExpireAmxV1`၊ `RelayAmxPreparedV1`၊ `RelayAmxHandoffV1`၊ `RelayGlobalAmxHandoffV1` | အားလုံးအောင်မြင်မှသာ အကျိုးသက်ရောက်သည့် ထရန်ဇက်ရှင်တစ်ခုတည်းဖြင့် ဒေတာနေရာများအကြား ပိုင်ဆိုင်မှုများ လွှဲပြောင်းရန် (AMX) | မူလသတ်မှတ်ချက် |
| `RegisterDomainCommittee`၊ `SetDomainEndorsementPolicy`၊ `SubmitDomainEndorsement` | ဒိုမိန်းဆိုင်ရာ ထောက်ခံချက်များ စီမံရန် | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |

[SORA Nexus ဝန်ဆောင်မှုများ](/my/blockchain/sora-nexus-services.md) ကို ကြည့်ပါ။

## အုပ်ချုပ်မှုနှင့် ရန်းတိုင်မ် {#governance-and-runtime}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `ProposeDeployContract`၊ `ProposeContractLifecycleGovernance`၊ `ProposeContractEmergencyHold` | ကာကွယ်ထားသည့် စာချုပ်တပ်ဆင်လည်ပတ်ခြင်း၊ သက်တမ်းအဆင့် ပြောင်းလဲခြင်း သို့မဟုတ် အရေးပေါ် ဆိုင်းငံ့ခြင်းကို အဆိုပြုရန် | မူလသတ်မှတ်ချက် |
| `ProposeGlobalDataTriggerPermissionGovernance` | စနစ်တစ်ခုလုံးသုံး ဒေတာထရစ်ဂါ ခွင့်ပြုချက် ပေးအပ်ရန် သို့မဟုတ် ရုပ်သိမ်းရန် အဆိုပြုရန် | မူလသတ်မှတ်ချက် |
| `ProposeRuntimeUpgradeProposal` | ရန်းတိုင်မ် ပြောင်းလဲချက်တစ်စုကို အဆိုပြုရန် | မူလသတ်မှတ်ချက် |
| `ProposeEndorsedRuntimeUpgradeProposal` | အတည်ပြုသူများ၏ ထောက်ခံချက်များနှင့်အတူ ရန်းတိုင်မ် ပြောင်းလဲချက်တစ်စုကို အဆိုပြုရန် | စတင်ဖွင့်ပေးရန်လို |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP၊ SoraFS ပံ့ပိုးသူ သို့မဟုတ် အတည်ပြုစစ်ဆေးခဆိုင်ရာ အပြောင်းအလဲများ အဆိုပြုခြင်း | မူလသတ်မှတ်ချက် |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | ပါလီမန်လုပ်ထုံးလုပ်နည်းတစ်ခု စတင်ပြီး နောက်အဆင့်သို့ ဆက်သွားခြင်း | မူလသတ်မှတ်ချက် |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | ဆန္ဒခံယူပွဲတွင် မဲပေးခြင်း | မူလသတ်မှတ်ချက် |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | အုပ်ချုပ်မှုအတွက် တင်ထားသည့် အာမခံငွေကို ဒဏ်အဖြစ် လျှော့ချခြင်း သို့မဟုတ် ပြန်ပေးခြင်း | မူလသတ်မှတ်ချက် |
| `RegisterCitizen`, `UnregisterCitizen` | နိုင်ငံသားစာရင်းတွင် စာရင်းသွင်းခြင်း သို့မဟုတ် စာရင်းမှ နုတ်ထွက်ခြင်း | မူလသတ်မှတ်ချက် |
| `SubmitAgendaProposal` | အစီအစဉ်ရေးဆွဲရေးကောင်စီသို့ အဆိုပြုချက် တင်သွင်းခြင်း | မူလသတ်မှတ်ချက် |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | အမည်မဖော်သည့် မဲလက်မှတ်များဖြင့် ပါလီမန်မဲပေးပွဲများ ကျင်းပခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | ရန်းတိုင်မ်အပြောင်းအလဲကို ပံ့ပိုးနိုင်ကြောင်း ထောက်ခံခြင်း သို့မဟုတ် ချို့ယွင်းသည့် ရန်းတိုင်မ်ကို ကန့်သတ်ခြင်း | မူလသတ်မှတ်ချက် |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | ရန်းတိုင်မ် ပြောင်းလဲသည့်အခါ ဆောင်ရွက်ဆဲတာဝန်ကို အပြီးသတ်ရန် လိုအပ်သည့် အဆင့်များကို ကာကွယ်ခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | ကွန်ရက်၏ ရန်းတိုင်မ်မှတ်တမ်းကို ထိန်းသိမ်းခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | လက်အောက်ခံကွန်ရက်၏ ရန်းတိုင်မ်ကို စီမံခန့်ခွဲခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | သီးခြားရန်းတိုင်မ်တစ်ခု စတင်အသုံးပြုမည့်အချိန် သတ်မှတ်ခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |

[အုပ်ချုပ်မှု](/my/blockchain/governance.md) ကို ကြည့်ပါ။

## ချိန်းချင်းချိတ်ဆက်သည့် တံတားများ {#bridges}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | ချိန်းချင်းချိတ်ဆက်သည့် တံတား၏ သက်သေကို တင်သွင်းပြီး သက်ဆိုင်ရာ အတည်ပြုမှတ်တမ်းကို သိမ်းဆည်းခြင်း | မူလသတ်မှတ်ချက် |
| `InitializeSccpV1` | SORA Cross-Chain Protocol (SCCP) ကို ပြင်ဆင်သတ်မှတ်ခြင်း။ အခြား SCCP ညွှန်ကြားချက်များအတွက် လိုအပ်သည်။ | မူလဘလောက် |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP မက်ဆေ့ချ်များ ပေးပို့၍ စာရင်းရှင်းလင်းခြင်း | မူလသတ်မှတ်ချက် |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | အရင်းအမြစ်အနည်းငယ်သာသုံးသည့် SCCP ကလိုင်းယင့်ကို မွမ်းမံခြင်း သို့မဟုတ် အချင်းချင်းကွဲလွဲနေသည့် ခေါင်းစီးများကို တင်ပြခြင်း | မူလသတ်မှတ်ချက် |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | အတုပြုလုပ်ထားသည့် SCCP မက်ဆေ့ချ်များကို တင်ပြခြင်း | မူလသတ်မှတ်ချက် |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP လမ်းကြောင်းတစ်ခုကို အမြန်ခေတ္တရပ်ခြင်း | မူလသတ်မှတ်ချက် |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | လမ်းကြောင်းတစ်ခု၏ စာရင်းညှိနှိုင်းမှုအတွက် ရန်ပုံငွေထည့်ခြင်း သို့မဟုတ် ကီးအစားထိုးလဲလှယ်ကြောင်း သက်သေပြခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |

## Soracloud {#soracloud}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | ဝန်ဆောင်မှုများ တပ်ဆင်လည်ပတ်၍ မွမ်းမံခြင်း | မူလသတ်မှတ်ချက် |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | ဝန်ဆောင်မှု၏ ပြင်ဆင်သတ်မှတ်ချက်၊ လျှို့ဝှက်အချက်အလက်နှင့် အခြေအနေကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | ဝန်ဆောင်မှု လည်ပတ်မှုနှင့် သုံးစွဲမှုကို မှတ်တမ်းတင်ခြင်း | မူလသတ်မှတ်ချက် |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou ကို လက်ခံလည်ပတ်ပေးသည့် စက်များနှင့် ပုံတူမိတ္တူများကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | အေးဂျင့်များ လည်ပတ်စေခြင်း | မူလသတ်မှတ်ချက် |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | အေးဂျင့်၏ သုံးစွဲငွေနှင့် မက်ဆေ့ချ်များကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | လေ့ကျင့်ရေးလုပ်ငန်းများကို ခြေရာခံခြင်း | မူလသတ်မှတ်ချက် |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | မော်ဒယ်များနှင့် အလေးချိန်တန်ဖိုးများကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | လက်ခံလည်ပတ်ပေးထားသည့် မော်ဒယ်တစ်ခု၏ ငှားရမ်းအသုံးပြုခွင့်ကို မျှဝေခြင်း | မူလသတ်မှတ်ချက် |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | ကုဒ်ဝှက်ထားသည့် ဒေတာပေါ်တွင် တွက်ချက်ခြင်း | မူလသတ်မှတ်ချက် |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | အစဉ်လိုက် စီထားသည့် စာပုံး | ပိတ်ထားသည် |

## SoraFS {#sorafs}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | အမြဲသိမ်းထားရန် မှတ်သားထားသည့် အကြောင်းအရာများကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | သိုလှောင်မှု ပံ့ပိုးသူတစ်ဦးကို ပြင်ဆင်သတ်မှတ်ခြင်း | မူလသတ်မှတ်ချက် |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်များ ပြောင်းလဲရန် အဆိုပြုခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | သိုလှောင်နိုင်စွမ်းကို ကြေညာခြင်းနှင့် ကန့်ကွက်ခြင်း | မူလသတ်မှတ်ချက် |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | မိတ္တူပွားရန် အမှာစာများကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `SetPricingSchedule`, `UpsertProviderCredit` | ဈေးနှုန်းများနှင့် ပံ့ပိုးသူ၏ ချေးငွေပမာဏကို သတ်မှတ်ခြင်း | မူလသတ်မှတ်ချက် |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | အမှာစာစာရင်းတွင် သိုလှောင်နေရာ အရောင်းအဝယ်ပြုလုပ်ခြင်း | မူလသတ်မှတ်ချက် |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | ပံ့ပိုးသူ၏ အရန်ငွေနှင့် ငှားရမ်းခကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | သိုလှောင်ထားသည့် ဒေတာကို ပြုပြင်ခြင်း | မူလသတ်မှတ်ချက် |
| `ApplySorafsRepairV1` | ပြုပြင်ရေးသတ်မှတ်ချက်များ ရွေးချယ်ပြီး SoraFS ပြုပြင်မှုကို ကွန်ရက်တစ်ခုလျှင် တစ်ကြိမ် စတင်ခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | သိုလှောင်မှုသက်သေ စစ်ဆေးရလဒ်များကို မှတ်တမ်းတင်ခြင်း | မူလသတ်မှတ်ချက် |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP အထောက်အထားများကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | ပံ့ပိုးသူ၏ ဂုဏ်သတင်းကို မှတ်တမ်းတင်ခြင်း | မူလသတ်မှတ်ချက် |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | အကြောင်းအရာ စိစစ်ရေးအမှုများ ဆောင်ရွက်ခြင်း | မူလသတ်မှတ်ချက် |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | ဒေတာစီးကြောင်းတိုကင်နှင့် ဗားရှင်းထုတ်ဝေမှုအတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်များကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | ပံ့ပိုးသူ၏ ပိုင်ဆိုင်ခွင့်၊ ထုတ်ဝေသည့်ဗားရှင်း၏ အကြောင်းအရာဖော်ပြချက်ဖိုင်နှင့် ကွန်ရက်ချိတ်ဆက်ပုံတို့အတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်များ | ပိတ်ထားသည် |

## အကြောင်းအရာ၊ SoraDNS နှင့် Musubi ပက်ကေ့ချ်များ {#content-soradns-and-musubi-packages}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | အကြောင်းအရာအစုတစ်ခုကို ထုတ်ဝေခြင်း သို့မဟုတ် အသုံးပြုမှုမှ ရပ်ဆိုင်းခြင်း | မူလဘလောက်တွင် သို့မဟုတ် နောက်ပိုင်းတွင် အုပ်ချုပ်မှုစနစ်က အကြောင်းအရာထုတ်ဝေခွင့် ဖွင့်ပေးပြီးနောက် |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS အမည်ဖြေရှင်းပေးသည့် စနစ်များ၏ လမ်းညွှန်စာရင်းကို စီမံခြင်း | မူလဘလောက် |
| `SubmitDirectoryDraft` | SoraDNS လမ်းညွှန်စာရင်းမူကြမ်း တင်သွင်းခြင်း | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/my/guide/tutorials/musubi.md) ပက်ကေ့ချ် ထုတ်ဝေခြင်း | မူလသတ်မှတ်ချက် |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | ပက်ကေ့ချ်များနှင့် မှတ်ပုံတင်စာရင်းကို ထိန်းသိမ်းခြင်း | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | ပက်ကေ့ချ်ထိန်းသိမ်းသူများကို စီမံခြင်း | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | စနစ်တစ်ခုလုံးသုံး ပက်ကေ့ချ်အမည်ပွားများကို စီမံခြင်း | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |

## ခေါ်ဆိုမှုများ၊ VPN၊ ဂိမ်းများ၊ ပြင်ပဒေတာ ပံ့ပိုးသည့်စနစ်များနှင့် အော့ဖ်လိုင်းသုံးငွေ {#calls-vpn-games-oracles-and-offline-money}

| ညွှန်ကြားချက်များ | ရည်ရွယ်ချက် | အသုံးပြုနိုင်မှု |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/my/guide/tutorials/kaigi.md) ခေါ်ဆိုမှုများ ပြုလုပ်ခြင်း | မူလသတ်မှတ်ချက် |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi တစ်ဆင့်ပို့စနစ်များကို စီမံခြင်း | မူလသတ်မှတ်ချက် |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | အဖွဲ့ဝင်တစ်ဦးချင်းစီအတွက် မီဒီယာကီးများနှင့် အခပေးခေါ်ဆိုမှုများ သုံးခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/my/guide/security/vpn.md) ငှားရမ်းခ ပေးချေခြင်း | မူလသတ်မှတ်ချက် |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | ပရိုဂရမ် လုပ်ဆောင်ခဲ့ကြောင်း သက်သေများကို စစ်ဆေးအတည်ပြုခြင်း | မူလသတ်မှတ်ချက် |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | ဂိမ်းတစ်ပွဲ ကစားစေပြီး အာမခံတင်ထားသည့် ပမာဏများကို စာရင်းရှင်းလင်းခြင်း | မူလသတ်မှတ်ချက် |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Stock ဂိမ်းတစ်ပွဲ ပြန်လည်လုပ်ဆောင်စဉ် ပြန်စနိုင်မည့်နေရာကို မှတ်သားပြီး စာရင်းရှင်းလင်းခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | ဂိမ်းတစ်ခုကို လယ်ဂျာများတွင် ခွဲ၍ လည်ပတ်စေပြီး လယ်ဂျာအချင်းချင်း ယူနစ်များ ရွှေ့ပြောင်းခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | ပြင်ပဒေတာ ပံ့ပိုးသည့်စနစ်မှ ဒေတာများ ဆက်တိုက်ပေးပို့စေခြင်း | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | လူမှုကွန်ရက်အကောင့်များ ချိတ်ဆက်ပြီး ထိုအကောင့်များသို့ ဆုကြေးပို့ခြင်း | ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ် |
| `KagemushaWalletLedgerV1` | KAGEMUSHA အော့ဖ်လိုင်းသုံးငွေ ဖြည့်သွင်းခြင်းနှင့် ပြန်လဲလှယ်ခြင်း | မူလသတ်မှတ်ချက် |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Spartan သက်သေများဖြင့် KAGEMUSHA ငွေ ပြန်လဲလှယ်ခြင်း | စတင်အသုံးပြုခွင့်ဖွင့်ခြင်း |

နုဒ်က အတည်ယူသည့် ဒေတာဖွဲ့စည်းပုံ သတ်မှတ်ချက်နှင့် ယင်းကို ထုတ်ယူနိုင်သည့် ကွန်မန်းအတွက် [ဒေတာမော်ဒယ်၏ ဒေတာဖွဲ့စည်းပုံ သတ်မှတ်ချက်](./data-model-schema.md) ကို ကြည့်ပါ။

::: details အဓိက ညွှန်ကြားချက်အုပ်စုများပြ ပုံကြမ်း

```mermaid
classDiagram
direction LR

class InstructionBox {
    RegisterBox
    UnregisterBox
    MintBox
    BurnBox
    TransferBox
    SetKeyValueBox
    RemoveKeyValueBox
    GrantBox
    RevokeBox
    SetParameter
    ExecuteTrigger
    Upgrade
    Log
    CustomInstruction
    NativeEscrowInstructions
}

class RegisterBox {
    Peer
    Domain
    Account
    AssetDefinition
    Nft
    Role
    Trigger
}

class TransferBox {
    Domain
    AssetDefinition
    Asset
    Nft
}

class MetadataBoxes {
    Domain
    Account
    AssetDefinition
    Nft
    Trigger
}

class NativeEscrowInstructions {
    OpenAssetEscrow
    OpenAssetLock
    OpenConditionalEscrow
    ResolveEscrowDispute
}

InstructionBox --> RegisterBox
InstructionBox --> TransferBox
InstructionBox --> MetadataBoxes
InstructionBox --> NativeEscrowInstructions
```

:::
