---
translation_locale: dz
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Iroha གི་དམིགས་བསལ་བཀོད་རྒྱ་ཚུ {#iroha-special-instructions}

Iroha བཀོད་རྒྱ་དམིགས་བསལ་ (ISI) འདི་རྩིས་དེབ་ཀྱི་གནས་སྟངས་བསྒྱུར་མི་རིགས་ངེས་ཅན་གྱི་བརྡ་བཀོད་ཅིག་ཨིན། SDK དང་གཅིག་ཁར་ལག་ལེན་འཐབ་དགོ་མི་མིང་ངེས་ཏིག་དེ་འཚོལ་ཐོབ་ཐབས་ལུ་ ཤོག་ལེབ་འདི་ནང་གནད་སྡུད་དཔེ་གཞིའི་ནང་སྦྲགས་བཀོད་རྒྱ་ག་ར་ཐོ་བཀོད་འབད་ཡོད། དཔེ་མཚོན་དང་ལམ་སྟོན་གྱི་དོན་ལས་ [བཀོད་རྒྱ་ཚུ](/dz/blockchain/instructions.md) བལྟ།

## ལག་ལེན་འཐབ་ཚུགས་པའི་གནས་སྟངས {#availability}

བཀོད་རྒྱ་ཅིག་གནད་སྡུད་དཔེ་གཞི་ནང་ཡོད་རུང་ ཡོངས་འབྲེལ་ལ་ལོ་ཅིག་གུ་ལག་ལེན་འཐབ་མི་ཚུགསཔ་འོང་སྲིད། སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་ལག་ལེན་འཐབ་སྐབས་ འོག་གི་ཐིག་ཁྲམ་ཚུ་ནང་གནས་གོང་འདི་ཚུ་ལག་ལེན་འཐབ་ཨིན།

| ལག་ལེན་འཐབ་ཚུགས་ཚད | གོ་དོན |
| --- | --- |
| སྔོན་སྒྲིག | [གནང་བ་ཚུ](/dz/reference/permissions.md) དང་འཁྲིལ་ཏེ་ཡོངས་འབྲེལ་ག་གིས་ཡང་བཀོད་རྒྱ་དེ་ངོས་ལེན་འབདཝ་ཨིན། |
| འགོ་ཐོག་སྡེབ་ཚན | ཡོངས་འབྲེལ་གྱིས་བཀོད་རྒྱ་དེ་འགོ་ཐོག་སྡེབ་ཚན་ནང་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན། |
| ཤུགས་ལྡན་བཟོ་དགོཔ | གཞུང་སྐྱོང་གི་འོག་ལུ་བསྒྱུར་བཅོས་ཆ་ཚན་ཅིག་གིས་ཁྱད་ཆོས་དེ་ཤུགས་ལྡན་མ་བཟོ་ཚུན་ ཡོངས་འབྲེལ་གྱིས་བཀོད་རྒྱ་དེ་ངོས་ལེན་མི་འབད། |
| ལག་བསྟར་འབད་མི | སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་བཀོད་རྒྱ་དེ་ངོས་ལེན་མི་འབད། ཡོངས་འབྲེལ་གྱིས་དེ་ངོས་ལེན་འབད་མི་ལག་བསྟར་འབད་མི་ཅིག་གཞི་བཙུགས་འབད་དགོ། |
| བཀག་ཡོདཔ | གནད་སྡུད་དཔེ་གཞི་གིས་བཀོད་རྒྱ་དེ་ཌི་ཀོཌི་འབད་ཚུགས་རུང་ ཡོངས་འབྲེལ་ག་གིས་ཡང་གཡོག་བཀོལ་མི་ཚུགས། |

## གཞི་རྩའི་བཀོད་རྒྱ་ཚུ {#core-instructions}

`RegisterBox` བཟུམ་མའི་སྒྲོམ་ཚུ་གིས་དངོས་པོའི་རིགས་ལེ་ཤ་ལུ་འབད་མི་ལཱ་གཅིག་པ་དེ་སྡེ་ཚན་གཅིག་ནང་བསྡུཝ་ཨིན། འདི་ཚུ་ག་ར་སྔོན་སྒྲིག་སྦེ་ལག་ལེན་འཐབ་ཚུགས།

| བཀོད་རྒྱ | རྣམ་གྲངས |
| --- | --- |
| [`RegisterBox`](/dz/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/dz/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/dz/blockchain/instructions.md#mint-burn) | `Asset` གི་འབོར་ཚད་ `TriggerRepetitions` |
| [`BurnBox`](/dz/blockchain/instructions.md#mint-burn) | `Asset` གི་འབོར་ཚད་ `TriggerRepetitions` |
| [`TransferBox`](/dz/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset` གི་འབོར་ཚད་ `Nft` |
| [`TransferAssetBatch`](/dz/blockchain/instructions.md#transfer) | བཀོད་རྒྱ་གཅིག་ནང་རྒྱུ་དངོས་སྤོ་སོར་ཐེངས་ལེ་ཤ་འབད་ནི |
| [`SetKeyValueBox`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` གི་མེ་ཊ་ཌེ་ཊ |
| [`RemoveKeyValueBox`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` གི་མེ་ཊ་ཌེ་ཊ |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་གཅིག་གི་མེ་ཊ་ཌེ་ཊ |
| [`GrantBox`](/dz/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/dz/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/dz/blockchain/instructions.md#setparameter) | སྡེབ་ཐག་གི་ཚད་བཟུང་དུས་མཐུན་བཟོ་ནི |
| [`ExecuteTrigger`](/dz/blockchain/instructions.md#executetrigger) | སྐུལ་རྟེན་ལག་བསྟར |
| [`Upgrade`](/dz/blockchain/instructions.md#other-instructions) | ལག་བསྟར་འབད་མིའི་རིམ་པ་ཡར་སེང་ |
| [`Log`](/dz/blockchain/instructions.md#other-instructions) | ལག་བསྟར་འབད་མིའི་དྲན་ཐོ་ཅིག |
| [`CustomInstruction`](/dz/blockchain/instructions.md#other-instructions) | ལག་བསྟར་འབད་མི་གིས་ངེས་འཛིན་འབད་མི་ JSON ནང་དོན་གནད་སྡུད། སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་མིང་རྟགས་སྣ་མང་གི་ནང་དོན་གནད་སྡུད་ཚུ་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན། |
| `Keepalive` | དུས་ཚོད་རན་ཚར་མི་གཞུང་སྐྱོང་ཡང་ན་ཟམ་གྱི་ལཱ་ལག་བསྟར་འབད་མི་སྡེབ་ཚན་ཅིག་ཞུཝ་ཨིན། |

སྤྱིར་བཏང་གི་ `Register<Domain>` ནང་དོན་གནད་སྡུད་འདི་འགོ་ཐོག་སྡེབ་ཚན་ལུ་ཟུར་བཞག་འབད་ཡོད། འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཤུལ་ལས་ `EnsureAlias` གིས་མངའ་ཁོངས་ཚུ་བཟོ།

ཐོ་མཛོད་ནང་ `InvalidInstruction` ཡང་ཡོད། འདི་མཐུད་མཚམས་ཀྱིས་ཌི་ཀོཌི་འབད་མ་ཚུགས་མི་བཀོད་རྒྱ་ཅིག་གི་ཚབ་ལུ་བཞག་མི་རྟགས་ཅིག་ཨིན། འདི་ནམ་ཡང་མ་ཕུལ།

## རྩིས་ཐོ་དང་མིང་གཞན་ཚུ {#accounts-and-aliases}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `EnsureAlias` | མངའ་ཁོངས་ཡང་ན་གནད་སྡུད་ས་ཁོངས་ཀྱི་མིང་གཞན་ ཡང་ན་རྩིས་ཐོའི་མིང་གཞན་བཟོ་ནི་ཡང་ན་ཉམས་བཅོས་འབད་ནི། | སྔོན་སྒྲིག |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | མིང་གཞན་གླ་ཁར་ལེན་པའི་དུས་ཡུན་རང་གིས་ཡང་ན་རང་བཞིན་གྱིས་བསྐྱར་གསོ་འབད་ནི། | སྔོན་སྒྲིག |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | མིང་གཞན་ཅིག་རྩིས་ཐོ་གཞན་ཅིག་ལུ་གཏད་ནི་ ཡང་ན་རྩིས་ཐོའི་མིང་གཞན་གཙོ་བོ་གདམ་ཁ་རྐྱབ་ནི། | སྔོན་སྒྲིག |
| `SetAssetDefinitionAlias`, `SetContractAlias` | མིང་གཞན་ཅིག་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཡང་ན་གན་རྒྱ་ཅིག་དང་བསྡམ་ནི། | སྔོན་སྒྲིག |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | མིང་རྟགས་སྣ་མང་རྩིས་ཐོའི་འཐུས་མི་ཡང་ན་ཚོགས་གྲངས་བསྒྱུར་ནི། | སྔོན་སྒྲིག |
| `ReplaceAccountController` | རྩིས་ཐོ་ཚད་འཛིན་འབད་མི་ལྡེ་མིག་ཡང་ན་མིང་རྟགས་སྣ་མང་གི་སྲིད་བྱུས་བརྗེ་སོར་འབད་ནི། | སྔོན་སྒྲིག |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | རྩིས་ཐོ་སླར་གསོ་འབད་ཚུགས་མི་སྲུང་སྐྱོབ་པ་ཚུ་གདམ་ཁ་རྐྱབ་ནི། | སྔོན་སྒྲིག |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | རྩིས་ཐོ་སླར་གསོ་ཐེངས་གཅིག་འབད་ནི། | སྔོན་སྒྲིག |
| `SetAccountSigningKeyV1` | སྡེབ་ཐག་ཕྱི་ཁར་མིང་རྟགས་བཀོད་ནིའི་ལྡེ་མིག་གཞི་བཙུགས་ཡང་ན་ཕྱིར་ལེན་འབད་ནི། | ཤུགས་ལྡན་བཟོ་དགོཔ |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | གློག་འཕྲིན་ཁ་བྱང་བཟུམ་མའི་རྩིས་ཐོ་ཅིག་ལུ་གཏད་མི་གསང་བའི་ངོ་རྟགས་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |

[རྩིས་ཐོ](/dz/blockchain/accounts.md) དང་ [མངའ་ཁོངས་ཚུ](/dz/blockchain/domains.md) བལྟ།

## རྒྱུ་དངོས་ཚུ {#assets}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | གནད་སྡུད་ས་ཁོངས་ཀྱིས་ཐད་ཀར་དུ་བདག་དབང་འཛིན་མི་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཅིག་ཐོ་བཀོད་འབད་ནི། | སྔོན་སྒྲིག |
| `SetAssetTransferAvailability` | རྩིས་ཐོ་གཅིག་ལུ་ནང་ན་ལེན་ནི་དང་ཕྱི་ཁར་གཏང་ནིའི་སྤོ་སོར་ཚུ་ལྕོགས་ཅན་ཡང་ན་ལྕོགས་མིན་བཟོ་ནི། | སྔོན་སྒྲིག |
| `SetAssetTransferBlacklist` | རྩིས་ཐོ་གཅིག་ལས་ཕྱི་ཁར་སྤོ་སོར་འབད་ནི་བཀག་ནི་ཡང་ན་གནང་བ་བྱིན་ནི། | སྔོན་སྒྲིག |
| `SetAssetTransferControl` | ཉིན་བསྟར་དང་བདུན་ཕྲག་རེ་ ཟླ་རིམ་བཞིན་ཕྱི་ཁར་གཏང་ཆོག་པའི་ཚད་མཚམས་ཚུ་བཀོད་ནི། | སྔོན་སྒྲིག |
| `SetAssetHoldingLimit` | རྩིས་ཐོ་གཅིག་ནང་བཞག་ཆོག་པའི་ལྷག་ལུས་མཐོ་ཤོས་བཀོད་ནི། | སྔོན་སྒྲིག |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | མི་རེ་ལུ་ཉིན་བསྟར་གྱི་ཚད་མཚམས་རེ་བཀོད་དེ་རྒྱུ་དངོས་ཅིག་བཏོན་ནི། | སྔོན་སྒྲིག |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | མི་གཅིག་གི་རྩིས་ཐོ་ག་ར་ལུ་སྲིད་བྱུས་གཅིག་པ་འཇུག་ནི། | སྔོན་སྒྲིག |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | རྒྱུ་དངོས་ཅིག་འཆང་མི་ག་ར་ངེས་པར་དབྱེ་ཁག་ཕྱེ་བཅུག་ནི། | སྔོན་སྒྲིག |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | དངུལ་ཁུག་ཚུ་དངུལ་འབྲེལ་གཙུག་སྡེ་ཚུ་དང་མཐུད་དེ་མཐུད་མི་གཙུག་སྡེ་ལུ་མ་དངུལ་སྤོ་ནི། | སྔོན་སྒྲིག |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | གཙུག་སྡེའི་ཐོ་མ་མཐུན་པ་ཅིན་ཚོང་འབྲེལ་འཐུས་ཤོར་འབྱུང་བཅུག་ནི། | སྔོན་སྒྲིག |
| `InitializeAssetEscrowReadScopeV1` | ཇོ་བདག་གིས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར་ག་ར་ཐོ་བཏོན་ཚུགསཔ་སྦེ་རྒྱུ་དངོས་དེ་གྲ་སྒྲིག་འབད་ནི། | སྔོན་སྒྲིག |

[རྒྱུ་དངོས་ཚུ](/dz/blockchain/assets.md) དང་ [དངུལ་འབྲེལ་ཡིག་ཆ](/dz/blockchain/financial-instruments.md) བལྟ།

## བར་གཏོགས་བདག་ཉར {#escrow}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| [རང་ལུགས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར](/dz/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | སྔོན་སྒྲིག |
| [སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ](/dz/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | སྔོན་སྒྲིག |
| [ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར](/dz/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | སྔོན་སྒྲིག |
| [གན་རྒྱ་གིས་ཚད་འཛིན་འབད་མི་བཀག་སྡོམ](/dz/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | སྔོན་སྒྲིག་ གན་རྒྱ་ཅིག་ལས |

## དངུལ་འབྲེལ་ཡིག་ཆ་ཚུ {#financial-instruments}

[དངུལ་འབྲེལ་ཡིག་ཆ](/dz/blockchain/financial-instruments.md) ནང་དབྱེ་ཁག་རེ་རེ་གི་སྐོར་ལས་བཤད་ཡོད།

| བཀོད་རྒྱ | རིགས་སོ་སོ | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | སྔོན་སྒྲིག |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | སྔོན་སྒྲིག |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | སྔོན་སྒྲིག |
| [`RwaInstructionBox`](/dz/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | ལག་བསྟར་འབད་མི |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | ལག་བསྟར་འབད་མི |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | ལག་བསྟར་འབད་མི |

## རིག་རྩལ་གན་རྒྱ་ཚུ {#smart-contracts}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | ཧེ་མ་གན་རྒྱའི་བཱའིཊི་ཀོཌི་དང་དེ་ལས་དེའི་ཁ་གསལ་ཡིག་སྣོད་གསོག་འཇོག་འབད་ནི། | སྔོན་སྒྲིག |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | བཱའིཊི་ཀོཌི་སྦོམ་ཆ་ཤས་སྦེ་བགོ་སྟེ་ཡར་བཙུགས་འབད་ནི། | སྔོན་སྒྲིག |
| `RemoveSmartContractBytes` | ལག་ལེན་མ་འཐབ་པའི་བཱའིཊི་ཀོཌི་རྩ་བསྐྲད་གཏང་ནི། | སྔོན་སྒྲིག |
| `CommitContractDeployment` | གསོག་འཇོག་འབད་མི་ཀོཌི་དེ་གན་རྒྱའི་ཁ་བྱང་གསརཔ་ཡང་ན་ཧེ་མ་ལས་ཡོད་མི་ཅིག་གུ་བཀྲམ་སྤེལ་འབད་ནི། | སྔོན་སྒྲིག |
| `ActivateContractInstance`, `DeactivateContractInstance` | ཀོཌི་གན་རྒྱའི་ཁ་བྱང་ཅིག་དང་བསྡམ་ནི་ ཡང་ན་དེ་གནས་སྐབས་ཅིག་བཀག་བཞག་ནི། | སྔོན་སྒྲིག |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | གན་རྒྱ་ཅིག་གི་བདག་དབང་ཇོ་བདག་གཞན་ཅིག་ལུ་སྤོ་ནི། | སྔོན་སྒྲིག |
| `SetContractParliamentDelegation` | སྤྱི་ཚོགས་ལུ་གན་རྒྱ་ཅིག་རིམ་པ་ཡར་སེང་འབད་ནི་ཡང་ན་གནས་སྐབས་བཀག་བཞག་ནིའི་གནང་བ་སྤྲོད་ནི་ ཡང་ན་གནང་བ་དེ་ཕྱིར་ལེན་འབད་ནི། | སྔོན་སྒྲིག |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | གཡོག་བཀོལ་བའི་སྐབས་ལུ་ཤུགས་ལྡན་ཡོད་མི་ཀོཌི་ལག་ལེན་འཐབ་མི་སྐུལ་རྟེན་ཡང་ན་མིང་རྟགས་སྣ་མང་གི་གྲོས་འཆར་ཐོ་བཀོད་འབད་ནི། | ཤུགས་ལྡན་བཟོ་དགོཔ |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | C10 གཡོག་བཀོལ་མ་ལག་གི་ཞབས་ཏོག་ལུ་ཀོཌི་དང་སྐུལ་རྟེན་ཚུ་ཐོ་བཀོད་འབད་ནི། | ཤུགས་ལྡན་བཟོ་དགོཔ |

[རིག་རྩལ་གན་རྒྱ་ཚུ](/dz/blockchain/smart-contracts.md) བལྟ།

## གསང་བའི་རྩིས་སྤྲོད་དང་བརྗེ་སོར {#private-settlement-and-swaps}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| [ཁ་དབྱེ་མ་བཏུབ་པའི་གསང་བའི་རྩིས་སྤྲོད](/dz/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | སྔོན་སྒྲིག་ཨིན་རུང་མཐུད་མཚམས་ཀྱི་ཁྱད་ཆོས་བཀག་བཞག་ཡོད |
| གནད་སྡུད་ཁ་བསྐངས་པའི་རྩིས་སྤྲོད་མཛོད་ཚུ | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | ཤུགས་ལྡན་བཟོ་དགོཔ |
| གསང་བའི་བརྗེ་སོར | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | ཤུགས་ལྡན་བཟོ་དགོཔ |

## སྒེར་གསང་དང་ཤེས་བྱ་ཀླད་ཀོར་གྱི་བདེན་ཁུངས {#privacy-and-zero-knowledge-proofs}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | བདེན་ཁུངས་ཅིག་བདེན་དཔྱད་འབད་དེ་དེའི་ཐོ་བཞག་ནི་ ཡང་ན་ཐོ་རྙིངམ་ཚུ་རྩ་བསྐྲད་གཏང་ནི། | སྔོན་སྒྲིག |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | བདེན་དཔྱད་ཀྱི་ལྡེ་མིག་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | འགོ་ཐོག་སྡེབ་ཚན |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | རྒྱུ་དངོས་ཅིག་གསང་བའི་ཐོག་ལས་ག་དེ་སྦེ་བཞག་ཆོག་ག་གདམ་ཁ་རྐྱབ་ནི། | འགོ་ཐོག་སྡེབ་ཚན |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | ཤེས་བྱ་ཀླད་ཀོར་གྱི་བཙག་འཐུ་ཅིག་འགོ་འདྲེན་འཐབ་ནི། | ལག་བསྟར་འབད་མི |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | གསང་བའི་ཚད་བཟུང་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | ལག་བསྟར་འབད་མི |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | སྒེར་གསང་གི་གནས་སྤེལ་ལམ་ལུགས་ཅིག་ལུ་བདེན་ཁུངས་ཅིག་ཕུལ་ནི། | སྔོན་སྒྲིག |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | རྩ་བ་ཚུ་ཡོངས་གྲགས་སྦེ་བཏོན་ཏེ་སྲིད་བྱུས་ཡང་ན་ཚད་མཚམས་བསྒྱུར་ནིའི་དུས་ཚོད་བཀོད་ནི། | སྔོན་སྒྲིག |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | སྒེར་གསང་གི་གནས་སྤེལ་ལམ་ལུགས་ཅིག་གི་འགོ་ཐོག་གནས་སྟངས་བཟོ་ནི། | སྔོན་སྒྲིག |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | zkACE སྲིད་བྱུས་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern སྤྲོད་མིའི་སྲིད་བྱུས་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Vega སྤྲོད་མི་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 བློ་གཏད་གཞི་རྟེན་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 ལག་ཁྱེར་གྱི་སྲིད་བྱུས་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | zk-X.509 ཕྱིར་ལེན་འབད་མི་ཚུ་གི་ཐོ་ཡིག་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood མཛོད་གཡོག་བཀོལ་ནི། | ཤུགས་ལྡན་བཟོ་དགོཔ |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/dz/blockchain/ram-lfe.md) ལས་རིམ་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |

[མིང་མེད་པའི་ཚོང་འབྲེལ་ཚུ](/dz/blockchain/anonymous-transactions.md) བལྟ།

## མཉམ་རོགས་དང་གཏའ་མ་བཙུགས་ནི་ དེ་ལས་འཐུས {#peers-staking-and-fees}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | བདག་དབང་གི་བདེན་ཁུངས་དང་གཅིག་ཁར་ཚོགས་ཆུང་གི་མཉམ་རོགས་ཅིག་ཐོ་བཀོད་འབད་ནི། | སྔོན་སྒྲིག |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | མོས་མཐུན་གྱི་ལྡེ་མིག་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | བདེན་དཔྱད་པ་སྦེ་མི་མང་གི་ལམ་ཕྲན་ཅིག་ནང་འཛུལ་ནི་ དེ་གཡོག་བཀོལ་ནི་དང་དེ་ལས་ཕྱིར་འཐོན་ནི། | སྔོན་སྒྲིག |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | གཏའ་མ་བཙུགས་ནི་དང་གཏའ་མ་བཏོན་ནི་ དེ་ལས་གསོལ་རས་ལེན་ནི། | སྔོན་སྒྲིག |
| `SlashPublicLaneValidator` | བདེན་དཔྱད་པ་ཅིག་གི་གཏའ་མ་ཉེས་ཆད་སྦེ་བཏོག་ནི། | འགོ་ཐོག་སྡེབ་ཚན |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | རྩིས་ཐོ་གཞན་ཚུ་གི་འཐུས་ཚབ་སྤྲོད་འབད་མི་ལས་རིམ་ཅིག་འཛིན་སྐྱོང་འཐབ་ནི། | སྔོན་སྒྲིག |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | འཐུས་ཚབ་སྤྲོད་ལས་རིམ་གྱི་ ཕན་ཐོགས་ཐོབ་མི་དང་མ་དངུལ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |

[གཏའ་མ་བཙུགས་ནི](/dz/blockchain/staking.md) དང་ [སྒེར་གྱི་གནད་སྡུད་ས་ཁོངས་ཀྱི་འཐུས་ཚབ་སྤྲོད་འབད་མི་རྩིས་ཐོ](/dz/get-started/private-dataspace-fee-sponsor.md) ལུ་བལྟ།

## གནད་སྡུད་ས་ཁོངས {#dataspaces}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | སྒེར་གྱི་གནད་སྡུད་ས་ཁོངས་ཐོ་བཀོད་འབད་དེ་ དེའི་གནས་སྟངས་གཞི་རྟེན་སྦེ་བཀོད། | སྔོན་སྒྲིག |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | ལྕོགས་གྲུབ་ཀྱི་ཁ་གསལ་ཡིག་སྣོད་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | ཁ་དབྱེ་མ་བཏུབ་པའི་ཚོང་འབྲེལ་གཅིག་ (AMX) ནང་ གནད་སྡུད་ས་ཁོངས་ཚུ་གི་བར་ན་ རྒྱུ་དངོས་སྤོ་སོར་འབད། | སྔོན་སྒྲིག |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | མངའ་ཁོངས་ཀྱི་རྒྱབ་སྐྱོར་ངོས་སྦྱོར་ཚུ་འཛིན་སྐྱོང་འཐབ། | ལག་བསྟར་འབད་མི |

[SORA Nexus ཀྱི་ཞབས་ཏོག་ཚུ](/dz/blockchain/sora-nexus-services.md) ལུ་བལྟ།

## གཞུང་སྐྱོང་དང་གཡོག་བཀོལ་མ་ལག {#governance-and-runtime}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | སྲུང་སྐྱོབ་ཅན་གྱི་གན་རྒྱ་བཀྲམ་སྤེལ་འབད་ནི་དང་ གན་རྒྱའི་འཁོར་རིམ་བསྒྱུར་ནི་ ཡང་ན་ གློ་བུར་གནས་སྟངས་ལུ་གནས་སྐབས་བཀག་བཞག་ནིའི་གྲོས་འཆར་བཙུགས། | སྔོན་སྒྲིག |
| `ProposeGlobalDataTriggerPermissionGovernance` | ཡོངས་ཁྱབ་གནད་སྡུད་སྐུལ་རྟེན་གྱི་གནང་བ་སྤྲོད་ནི་ ཡང་ན་ ཕྱིར་ལེན་འབད་ནིའི་གྲོས་འཆར་བཙུགས། | སྔོན་སྒྲིག |
| `ProposeRuntimeUpgradeProposal` | གཡོག་བཀོལ་མ་ལག་གི་བསྒྱུར་བཅོས་ཚན་གཅིག་གྲོས་འཆར་སྦེ་བཙུགས། | སྔོན་སྒྲིག |
| `ProposeEndorsedRuntimeUpgradeProposal` | གཡོག་བཀོལ་མ་ལག་གི་བསྒྱུར་བཅོས་ཚན་གཅིག་ བདེན་དཔྱད་པའི་རྒྱབ་སྐྱོར་ངོས་སྦྱོར་དང་སྦྲགས་ཏེ་གྲོས་འཆར་སྦེ་བཙུགས། | ཤུགས་ལྡན་བཟོ་ནི |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP དང་ SoraFS ཞབས་ཏོག་སྤྲོད་མི་ ཡང་ན་ བདེན་དཔྱད་འཐུས་ལུ་བསྒྱུར་བཅོས་འབད་ནིའི་གྲོས་འཆར་བཙུགས། | སྔོན་སྒྲིག |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | སྤྱི་ཚོགས་ཀྱི་བྱ་རིམ་ཅིག་འགོ་བཙུགས་ཏེ་ གོ་རིམ་ཤུལ་མམ་ལུ་སྤོ། | སྔོན་སྒྲིག |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | མི་དམངས་འོས་བསྡུ་ནང་ཚོགས་རྒྱན་བཙུགས། | སྔོན་སྒྲིག |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | གཞུང་སྐྱོང་གི་གཏའ་མ་ ཉེས་ཆད་སྦེ་བཏོག་ ཡང་ན་ ལོག་སྤྲོད། | སྔོན་སྒྲིག |
| `RegisterCitizen`, `UnregisterCitizen` | མི་ཁུངས་ཐོ་མཛོད་ནང་མིང་བཙུགས་ ཡང་ན་ མིང་བཏོན། | སྔོན་སྒྲིག |
| `SubmitAgendaProposal` | གྲོས་གཞིའི་ཚོགས་སྡེ་ལུ་གྲོས་འཆར་ཕུལ། | སྔོན་སྒྲིག |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | མིང་མེད་རྒྱན་ཤོག་ལག་ལེན་འཐབ་སྟེ་ སྤྱི་ཚོགས་ཀྱི་ཚོགས་རྒྱན་བསྡུ། | ཤུགས་ལྡན་བཟོ་ནི |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | གཡོག་བཀོལ་མ་ལག་གི་བསྒྱུར་བཅོས་ལུ་རྒྱབ་སྐྱོར་ཡོདཔ་ངེས་གཏན་འབད་ ཡང་ན་ སྐྱོན་ཡོད་མི་ལུ་བཀག་ཆ་འབད། | སྔོན་སྒྲིག |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | གཡོག་བཀོལ་མ་ལག་བསྒྱུར་རུང་ འགན་འཁྲི་ལུས་ཡོད་མི་འགྲུབ་ནིའི་རིམ་པ་ཚུ་སྲུང་སྐྱོབ་འབད། | ཤུགས་ལྡན་བཟོ་ནི |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | ཡོངས་འབྲེལ་གྱི་གཡོག་བཀོལ་མ་ལག་གི་ལོ་རྒྱུས་བདག་འཛིན་འཐབ། | ཤུགས་ལྡན་བཟོ་ནི |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | ཡན་ལག་ཡོངས་འབྲེལ་གྱི་གཡོག་བཀོལ་མ་ལག་འཛིན་སྐྱོང་འཐབ། | ཤུགས་ལྡན་བཟོ་ནི |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | གཡོག་བཀོལ་མ་ལག་བྱེ་བྲག་གཅིག་ཤུགས་ལྡན་བཟོ་ནིའི་དུས་ཚོད་བཟོ། | ཤུགས་ལྡན་བཟོ་ནི |

[གཞུང་སྐྱོང་](/dz/blockchain/governance.md) ལུ་བལྟ།

## ཟམ {#bridges}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | ཟམ་གྱི་བདེན་ཁུངས་ཕུལ་ཏེ་ དེའི་འཛིན་ཤོག་ཐོ་བཀོད་འབད། | སྔོན་སྒྲིག |
| `InitializeSccpV1` | SORA Cross-Chain Protocol (SCCP) གཞི་སྒྲིག་འབད། SCCP གི་བཀོད་རྒྱ་གཞན་ཚུ་ལུ་འདི་དགོ། | འགོ་ཐོག་སྡེབ་ཚན |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP འཕྲིན་དོན་ཚུ་བཏང་སྟེ་རྩིས་སྤྲོད་འབད། | སྔོན་སྒྲིག |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | SCCP ཞབས་ཏོག་ལེན་མི་ཡང་བ་དུས་མཐུན་བཟོ་ ཡང་ན་ མགོ་ཡིག་འགལ་བ་ཡོད་མི་ཚུ་སྙན་ཞུ་འབད། | སྔོན་སྒྲིག |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | SCCP འཕྲིན་དོན་རྫུས་མ་ཚུ་སྙན་ཞུ་འབད། | སྔོན་སྒྲིག |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP འགྲུལ་ལམ་ཅིག་འཕྲལ་རང་གནས་སྐབས་བཀག་བཞག། | སྔོན་སྒྲིག |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | འགྲུལ་ལམ་གྱི་རྩིས་མཐུན་སྒྲིག་ལུ་མ་དངུལ་བཙུགས་ ཡང་ན་ ལྡེ་མིག་བརྗེ་སོར་འབད་ཡོད་པའི་བདེན་ཁུངས་སྟོན། | ཤུགས་ལྡན་བཟོ་ནི |

## Soracloud {#soracloud}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | ཞབས་ཏོག་ཚུ་བཀྲམ་སྤེལ་འབད་དེ་དུས་མཐུན་བཟོ། | སྔོན་སྒྲིག |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | ཞབས་ཏོག་གི་རིམ་སྒྲིག་དང་ གསང་བ་ གནས་སྟངས་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | ཞབས་ཏོག་གཡོག་བཀོལ་མི་དང་ལག་ལེན་འཐབ་མི་ཐོ་བཀོད་འབད། | སྔོན་སྒྲིག |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou ཧོསཊི་གློག་རིག་དང་འདྲ་བཤུས་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | ངོ་ཚབ་ལས་རིམ་ཚུ་གཡོག་བཀོལ། | སྔོན་སྒྲིག |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | ངོ་ཚབ་ལས་རིམ་གྱི་ཟད་འགྲོ་དང་འཕྲིན་དོན་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | སྦྱོང་བརྡར་གྱི་ལཱ་ཚུ་རྗེས་འདེད་འབད། | སྔོན་སྒྲིག |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | དཔེ་གཞི་དང་ལྗིད་ཚད་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | ཧོསཊི་གློག་རིག་ནང་བཞག་མི་དཔེ་གཞིའི་གླ་ཁར་ལེན་པའི་གན་རྒྱ་མཉམ་སྤྱོད་འབད། | སྔོན་སྒྲིག |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | གསང་བཟོ་འབད་ཡོད་པའི་གནད་སྡུད་གུ་རྩིས་བརྐྱབ། | སྔོན་སྒྲིག |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | གོ་རིམ་ཅན་གྱི་འཕྲིན་སྒྲོམ། | བཀག་ཡོདཔ |

## SoraFS {#sorafs}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | གཏན་འཇགས་སྦེ་བཞག་པའི་ནང་དོན་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | གསོག་འཇོག་ཞབས་ཏོག་སྤྲོད་མི་ཅིག་གཞི་སྒྲིག་འབད། | སྔོན་སྒྲིག |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS གི་འགན་འཁུར་མི་རྩིས་ཐོ་ཚུ་བསྒྱུར་ནིའི་གྲོས་འཆར་བཙུགས། | ཤུགས་ལྡན་བཟོ་ནི |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | གསོག་འཇོག་ལྕོགས་ཚད་གསལ་བསྒྲགས་འབད་ནི་དང་ དེ་ལུ་རྩོད་བཤེར་འབད། | སྔོན་སྒྲིག |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | འདྲ་བཤུས་བརྐྱབ་ནིའི་བཀའ་རྒྱ་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `SetPricingSchedule`, `UpsertProviderCredit` | གོང་ཚད་དང་ཞབས་ཏོག་སྤྲོད་མིའི་བུན་ཐོབ་གཏན་འཁེལ་བཟོ། | སྔོན་སྒྲིག |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | མངག་ཐོ་ནང་གསོག་འཇོག་ས་སྟོང་ཉོ་བཙོང་འབད། | སྔོན་སྒྲིག |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | ཞབས་ཏོག་སྤྲོད་མིའི་ཟུར་གསོག་དང་གླ་ཆ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | གསོག་འཇོག་འབད་ཡོད་པའི་གནད་སྡུད་ཉམས་བཅོས་འབད། | སྔོན་སྒྲིག |
| `ApplySorafsRepairV1` | ཡོངས་འབྲེལ་རེ་ལུ་ཐེངས་རེ་ ཉམས་བཅོས་ཀྱི་ངེས་འཛིན་ཚུ་གདམ་སྟེ་ SoraFS ཉམས་བཅོས་འགོ་བཙུགས། | ཤུགས་ལྡན་བཟོ་ནི |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | གསོག་འཇོག་བདེན་ཁུངས་ཀྱི་གྲུབ་འབྲས་ཐོ་བཀོད་འབད། | སྔོན་སྒྲིག |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP ངོ་སྤྲོད་ཡིག་ཆ་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | ཞབས་ཏོག་སྤྲོད་མིའི་མིང་གཏམ་ཐོ་བཀོད་འབད། | སྔོན་སྒྲིག |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | ནང་དོན་ཚད་འཛིན་གྱི་གནད་དོན་ཚུ་འགོ་འདྲེན་འཐབ། | སྔོན་སྒྲིག |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | རྒྱུན་སྤེལ་ཊོ་ཀེན་དང་གསར་བཏོན་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | ཞབས་ཏོག་སྤྲོད་མིའི་བདག་དབང་དང་ གསར་བཏོན་ཁ་གསལ་ཡིག་སྣོད་ མཐུད་བཀོད་ཀྱི་འགན་འཁུར་མི་རྩིས་ཐོ་ཚུ། | བཀག་ཡོདཔ |

## ནང་དོན་དང་ SoraDNS དེ་ལས་ Musubi ཐུམ་སྒྲིལ {#content-soradns-and-musubi-packages}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | ནང་དོན་གྱི་ཆག་པ་ཅིག་དཔར་བསྐྲུན་འབད་ ཡང་ན་ ལག་ལེན་ལས་བཏོན། | འགོ་ཐོག་སྡེབ་ཚན་ནང་ ཡང་ན་ ཤུལ་ལས་གཞུང་སྐྱོང་གིས་ནང་དོན་དཔར་བསྐྲུན་ཤུགས་ལྡན་བཟོ་ཞིནམ་ལས |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS མིང་གི་ཁ་བྱང་འཚོལ་མིའི་ཐོ་དེབ་འཛིན་སྐྱོང་འཐབ། | འགོ་ཐོག་སྡེབ་ཚན |
| `SubmitDirectoryDraft` | SoraDNS ཐོ་དེབ་ཀྱི་ཟིན་བྲིས་ཕུལ། | ལག་བསྟར་འབད་མི |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/dz/guide/tutorials/musubi.md) ཐུམ་སྒྲིལ་ཅིག་དཔར་བསྐྲུན་འབད། | སྔོན་སྒྲིག |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | ཐུམ་སྒྲིལ་ཚུ་དང་ཐོ་མཛོད་བདག་འཛིན་འཐབ། | ལག་བསྟར་འབད་མི |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | ཐུམ་སྒྲིལ་བདག་འཛིན་འཐབ་མི་ཚུ་འཛིན་སྐྱོང་འཐབ། | ལག་བསྟར་འབད་མི |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | ཐུམ་སྒྲིལ་གྱི་ཡོངས་ཁྱབ་མིང་གཞན་ཚུ་འཛིན་སྐྱོང་འཐབ། | ལག་བསྟར་འབད་མི |

## ཁ་པར་དང་ VPN རྩེདམོ་ ཕྱིའི་གནད་སྡུད་སྤྲོད་མི་ ཡོངས་འབྲེལ་མེད་པའི་དངུལ {#calls-vpn-games-oracles-and-offline-money}

| བཀོད་རྒྱ་ཚུ | དམིགས་དོན | ལག་ལེན་འཐབ་ཚུགས་ཚད |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/dz/guide/tutorials/kaigi.md) ཁ་པར་གཏང་། | སྔོན་སྒྲིག |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi བརྒྱུད་སྐྱེལ་ཚུ་འཛིན་སྐྱོང་འཐབ། | སྔོན་སྒྲིག |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | འཐུས་མི་རེ་རེའི་བརྡ་བརྒྱུད་ལྡེ་མིག་དང་འཐུས་སྤྲོད་དགོ་པའི་ཁ་པར་ལག་ལེན་འཐབ། | ཤུགས་ལྡན་བཟོ་ནི |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/dz/guide/security/vpn.md) གླ་ཁར་ལེན་པའི་དངུལ་སྤྲོད། | སྔོན་སྒྲིག |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | ལས་རིམ་གཡོག་བཀོལ་ཡོད་པའི་བདེན་ཁུངས་ཚུ་ཞིབ་དཔྱད་འབད། | སྔོན་སྒྲིག |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | རྩེདམོ་ཐེངས་གཅིག་འགོ་འདྲེན་འཐབ་སྟེ་ དེའི་གཏའ་མ་ཚུ་རྩིས་སྤྲོད་འབད། | སྔོན་སྒྲིག |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Stock བསྐྱར་གཡོག་བཀོལ་ཐེངས་ཅིག་གི་ཞིབ་དཔྱད་མཚམས་བཟོ་སྟེ་རྩིས་སྤྲོད་འབད། | ཤུགས་ལྡན་བཟོ་ནི |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | རྩེདམོ་ཅིག་རྩིས་དེབ་སོ་སོར་བགོ་སྟེ་ དེ་ཚུ་གི་བར་ན་ཆ་ཕྲན་ཚུ་སྤོ། | ཤུགས་ལྡན་བཟོ་ནི |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | ཕྱིའི་གནད་སྡུད་སྤྲོད་མིའི་གནད་སྡུད་རྒྱུན་ཚུ་གཡོག་བཀོལ། | ལག་བསྟར་འབད་མི |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | མི་སྡེའི་བརྡ་བརྒྱུད་ཀྱི་རྩིས་ཐོ་ཚུ་སྦྲེལ་ཏེ་ དེ་ཚུ་ལུ་གསོལ་རས་གཏང་། | ལག་བསྟར་འབད་མི |
| `KagemushaWalletLedgerV1` | KAGEMUSHA ཡོངས་འབྲེལ་མེད་པའི་དངུལ་བཙུགས་ནི་དང་བརྗེ་ལེན་འབད། | སྔོན་སྒྲིག |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Spartan བདེན་ཁུངས་ལག་ལེན་འཐབ་སྟེ་ KAGEMUSHA དངུལ་བརྗེ་ལེན་འབད། | ཤུགས་ལྡན་བཟོ་ནི |

མཐུད་མཚམས་ཀྱིས་གཏན་འཁེལ་བཟོ་མི་གནད་སྡུད་བཀོད་རིས་དང་ དེ་བཏོན་ནིའི་བརྡ་བཀོད་ཀྱི་དོན་ལུ་ [གནད་སྡུད་དཔེ་གཞིའི་གནད་སྡུད་བཀོད་རིས](./data-model-schema.md) ལུ་བལྟ།

::: details དཔེ་རིས་: བཀོད་རྒྱའི་སྡེ་རིགས་གཙོ་བོ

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
