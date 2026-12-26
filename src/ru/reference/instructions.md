---
translation_locale: ru
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Специальные инструкции Iroha {#iroha-special-instructions}

Специальная инструкция Iroha (ISI) — это типизированная команда, которая изменяет состояние реестра. На этой странице перечислены все инструкции, встроенные в модель данных, чтобы вы могли найти точное имя для использования в SDK. Примеры и рекомендации см. в разделе [Инструкции](/ru/blockchain/instructions.md).

## Доступность {#availability}

Инструкция может присутствовать в модели данных, но не быть доступной в каждой сети. В таблицах ниже используются следующие значения, действующие при исполнителе по умолчанию:

| Доступность | Смысл |
| --- | --- |
| По умолчанию | Инструкцию принимает любая сеть при наличии нужных [разрешений](/ru/reference/permissions.md). |
| Генезис | Сеть принимает инструкцию только в генезис-блоке. |
| Активация | Сеть отклоняет инструкцию, пока утверждённый управлением набор изменений не активирует её функцию. |
| Исполнитель | Исполнитель по умолчанию отклоняет инструкцию. Сеть должна установить исполнитель, который её допускает. |
| Закрыта | Модель данных может декодировать инструкцию, но ни одна сеть не может её выполнить. |

## Основные инструкции {#core-instructions}

Контейнеры вроде `RegisterBox` объединяют одну операцию над несколькими типами объектов. Все они доступны по умолчанию.

| Инструкция | Варианты |
| --- | --- |
| [`RegisterBox`](/ru/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/ru/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/ru/blockchain/instructions.md#mint-burn) | количество `Asset`, `TriggerRepetitions` |
| [`BurnBox`](/ru/blockchain/instructions.md#mint-burn) | количество `Asset`, `TriggerRepetitions` |
| [`TransferBox`](/ru/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, количество `Asset`, `Nft` |
| [`TransferAssetBatch`](/ru/blockchain/instructions.md#transfer) | несколько переводов активов в одной инструкции |
| [`SetKeyValueBox`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) | метаданные `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| [`RemoveKeyValueBox`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue) | метаданные `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | метаданные баланса одного актива |
| [`GrantBox`](/ru/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/ru/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/ru/blockchain/instructions.md#setparameter) | обновление параметра цепочки |
| [`ExecuteTrigger`](/ru/blockchain/instructions.md#executetrigger) | выполнение триггера |
| [`Upgrade`](/ru/blockchain/instructions.md#other-instructions) | обновление исполнителя |
| [`Log`](/ru/blockchain/instructions.md#other-instructions) | запись исполнителя в журнал |
| [`CustomInstruction`](/ru/blockchain/instructions.md#other-instructions) | Полезная нагрузка JSON, которую определяет исполнитель. Исполнитель по умолчанию принимает только полезные нагрузки мультиподписи. |
| `Keepalive` | запрашивает блок, который применит работу управления или моста, срок которой уже наступил |

Обобщённая полезная нагрузка `Register<Domain>` зарезервирована для генезис-блока. После генезиса создавайте домены инструкцией `EnsureAlias`.

`InvalidInstruction` также есть в реестре типов. Это заполнитель, который обозначает инструкцию, которую узел не смог декодировать. Никогда её не отправляйте.

## Аккаунты и псевдонимы {#accounts-and-aliases}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `EnsureAlias` | Создать или исправить домен, псевдоним пространства данных или псевдоним аккаунта. | По умолчанию |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Продлить аренду псевдонима вручную или автоматически. | По умолчанию |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Привязать псевдоним к другому аккаунту или выбрать основной псевдоним аккаунта. | По умолчанию |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Привязать псевдоним к определению актива или к контракту. | По умолчанию |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Изменить участников или кворум аккаунта с мультиподписью. | По умолчанию |
| `ReplaceAccountController` | Заменить ключ или политику мультиподписи, которые управляют аккаунтом. | По умолчанию |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Выбрать опекунов, которые могут восстановить аккаунт. | По умолчанию |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Провести одно восстановление аккаунта. | По умолчанию |
| `SetAccountSigningKeyV1` | Установить или отозвать ключ подписи, используемый вне реестра. | Активация |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Управлять приватными идентификаторами, которые указывают на аккаунт, например адресом электронной почты. | По умолчанию |

См. [Аккаунты](/ru/blockchain/accounts.md) и [Домены](/ru/blockchain/domains.md).

## Активы {#assets}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Зарегистрировать определение актива, которым напрямую владеет пространство данных. | По умолчанию |
| `SetAssetTransferAvailability` | Включить или отключить входящие и исходящие переводы для одного аккаунта. | По умолчанию |
| `SetAssetTransferBlacklist` | Заблокировать или разрешить исходящие переводы с одного аккаунта. | По умолчанию |
| `SetAssetTransferControl` | Задать дневной, недельный и месячный лимиты исходящих переводов. | По умолчанию |
| `SetAssetHoldingLimit` | Задать наибольший баланс, который может хранить один аккаунт. | По умолчанию |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Выпустить актив с единым дневным лимитом на человека. | По умолчанию |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Применить одну политику ко всем аккаунтам одного человека. | По умолчанию |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Потребовать, чтобы каждый держатель актива был классифицирован. | По умолчанию |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Связать кошельки с финансовыми учреждениями и перевести средства в связанное учреждение. | По умолчанию |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Завершить транзакцию ошибкой, если запись учреждения не совпадает. | По умолчанию |
| `InitializeAssetEscrowReadScopeV1` | Подготовить актив, чтобы его владелец мог получить список всех его эскроу. | По умолчанию |

См. [Активы](/ru/blockchain/assets.md) и [Финансовые инструменты](/ru/blockchain/financial-instruments.md).

## Эскроу {#escrow}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| [Встроенный эскроу активов](/ru/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | По умолчанию |
| [Обычные блокировки активов](/ru/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | По умолчанию |
| [Условный эскроу](/ru/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | По умолчанию |
| [Блокировки под управлением контракта](/ru/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | По умолчанию, из контракта |

## Финансовые инструменты {#financial-instruments}

Каждое семейство описано в разделе [Финансовые инструменты](/ru/blockchain/financial-instruments.md).

| Инструкция | Варианты | Доступность |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | По умолчанию |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | По умолчанию |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | По умолчанию |
| [`RwaInstructionBox`](/ru/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Исполнитель |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Исполнитель |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Исполнитель |

## Смарт-контракты {#smart-contracts}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Сохранить байт-код контракта, затем его манифест. | По умолчанию |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Загрузить большой байт-код по частям. | По умолчанию |
| `RemoveSmartContractBytes` | Удалить неиспользуемый байт-код. | По умолчанию |
| `CommitContractDeployment` | Развернуть сохранённый код по новому или существующему адресу контракта. | По умолчанию |
| `ActivateContractInstance`, `DeactivateContractInstance` | Привязать код к адресу контракта или приостановить его. | По умолчанию |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Передать контракт другому владельцу. | По умолчанию |
| `SetContractParliamentDelegation` | Разрешить Парламенту обновлять или приостанавливать контракт либо отменить это разрешение. | По умолчанию |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Зарегистрировать триггер или предложение мультиподписи, использующие код, который активен в момент их выполнения. | Активация |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | Зарегистрировать код и триггеры для сервиса среды выполнения C10. | Активация |

См. [Смарт-контракты](/ru/blockchain/smart-contracts.md).

## Приватные расчёты и обмены {#private-settlement-and-swaps}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| [Атомарные приватные расчёты](/ru/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | По умолчанию, но функция узла выключена |
| Расчётные пулы с дополнением | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Активация |
| Приватные обмены | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Активация |

## Приватность и доказательства с нулевым разглашением {#privacy-and-zero-knowledge-proofs}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Проверить доказательство и сохранить запись о нём или удалить старые записи. | По умолчанию |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Управлять ключами проверки доказательств. | Генезис |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Выбрать, как можно конфиденциально хранить актив. | Генезис |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Провести выборы с нулевым разглашением. | Исполнитель |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Управлять конфиденциальными параметрами. | Исполнитель |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Отправить доказательство в протокол приватности. | По умолчанию |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Опубликовать корни и запланировать изменения политики или лимитов. | По умолчанию |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Создать начальное состояние протокола приватности. | По умолчанию |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | Управлять политиками zkACE. | По умолчанию |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Управлять политиками эмитентов Bootle–Lantern. | По умолчанию |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Управлять эмитентами Vega. | По умолчанию |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | Управлять якорями доверия zk-X.509. | По умолчанию |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | Управлять политиками сертификатов zk-X.509. | По умолчанию |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | Управлять списками отзыва zk-X.509. | По умолчанию |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Обслуживать пул Ironwood. | Активация |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | Управлять программами [RAM-LFE](/ru/blockchain/ram-lfe.md). | По умолчанию |

См. [Анонимные транзакции](/ru/blockchain/anonymous-transactions.md).

## Узлы, стейкинг и комиссии {#peers-staking-and-fees}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Зарегистрировать узел комитета с доказательством владения ключом. | По умолчанию |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Управлять ключами консенсуса. | По умолчанию |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Вступить в публичную полосу в качестве валидатора, работать в ней и выйти из неё. | По умолчанию |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Внести средства в стейк, вывести их и получить вознаграждения. | По умолчанию |
| `SlashPublicLaneValidator` | Списать стейк валидатора в наказание. | Генезис |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Управлять программой, которая платит комиссии за другие аккаунты. | По умолчанию |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Управлять получателями и средствами программы спонсирования. | По умолчанию |

См. [Стейкинг](/ru/blockchain/staking.md) и [Спонсор комиссий приватного пространства данных](/ru/get-started/private-dataspace-fee-sponsor.md).

## Пространства данных {#dataspaces}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Зарегистрировать приватное пространство данных и закрепить его состояние в реестре. | По умолчанию |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Управлять манифестами возможностей. | По умолчанию |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Переместить активы между пространствами данных в одной атомарной транзакции (AMX). | По умолчанию |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Управлять одобрениями доменов. | Исполнитель |

См. [Сервисы SORA Nexus](/ru/blockchain/sora-nexus-services.md).

## Управление и среда выполнения {#governance-and-runtime}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Предложить защищённое развёртывание контракта, изменение его жизненного цикла или экстренную приостановку. | По умолчанию |
| `ProposeGlobalDataTriggerPermissionGovernance` | Предложить выдачу или отзыв глобального разрешения на триггеры данных. | По умолчанию |
| `ProposeRuntimeUpgradeProposal` | Предложить набор изменений среды выполнения. | По умолчанию |
| `ProposeEndorsedRuntimeUpgradeProposal` | Предложить набор изменений среды выполнения с одобрениями валидаторов. | Активация |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | Предложить изменения SCCP, поставщиков SoraFS или комиссий за валидацию. | По умолчанию |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Начать процедуру Парламента и перевести её на следующий этап. | По умолчанию |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Проголосовать на референдуме. | По умолчанию |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Списать в наказание или вернуть залог, внесённый для управления. | По умолчанию |
| `RegisterCitizen`, `UnregisterCitizen` | Вступить в реестр граждан или выйти из него. | По умолчанию |
| `SubmitAgendaProposal` | Подать предложение в Совет по повестке. | По умолчанию |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Провести голосования Парламента с анонимными бюллетенями. | Активация |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Подтвердить поддержку изменения среды выполнения или ограничить неисправное изменение. | По умолчанию |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Защитить шаги, которые завершают открытое обязательство, при изменениях среды выполнения. | Активация |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Вести историю среды выполнения сети. | Активация |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Администрировать среду выполнения дочерней сети. | Активация |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Запланировать одну конкретную активацию среды выполнения. | Активация |

См. [Управление](/ru/blockchain/governance.md).

## Мосты {#bridges}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Отправить доказательство моста и записать его квитанцию. | По умолчанию |
| `InitializeSccpV1` | Настроить SORA Cross-Chain Protocol (SCCP). Эта инструкция нужна всем остальным инструкциям SCCP. | Генезис |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | Отправить сообщения SCCP и провести по ним расчёт. | По умолчанию |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | Обновить лёгкий клиент SCCP или сообщить о противоречащих друг другу заголовках. | По умолчанию |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Сообщить о поддельных сообщениях SCCP. | По умолчанию |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | Быстро приостановить маршрут SCCP. | По умолчанию |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Профинансировать сверку маршрута или доказать ротацию ключей. | Активация |

## Soracloud {#soracloud}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Развернуть и обновить сервисы. | По умолчанию |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Управлять конфигурацией, секретами и состоянием сервиса. | По умолчанию |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Записать выполнение и использование сервиса. | По умолчанию |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Управлять хостами и репликами Inrou. | По умолчанию |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Запустить агентов и управлять их работой. | По умолчанию |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Управлять расходами и сообщениями агентов. | По умолчанию |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Отслеживать задания обучения. | По умолчанию |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Управлять моделями и весами. | По умолчанию |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Совместно арендовать размещённую модель. | По умолчанию |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Выполнить вычисления над зашифрованными данными. | По умолчанию |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Упорядоченный почтовый ящик. | Закрыта |

## SoraFS {#sorafs}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Управлять закреплённым содержимым. | По умолчанию |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Настроить поставщика хранилища. | По умолчанию |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | Предложить изменения полномочных аккаунтов SoraFS. | Активация |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Заявить ёмкость хранилища или оспорить её. | По умолчанию |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Управлять заказами на репликацию. | По умолчанию |
| `SetPricingSchedule`, `UpsertProviderCredit` | Задать цены и кредит поставщика. | По умолчанию |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Торговать хранилищем через книгу заявок. | По умолчанию |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Управлять резервами и арендной платой поставщиков. | По умолчанию |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Восстановить сохранённые данные. | По умолчанию |
| `ApplySorafsRepairV1` | Выбрать определения восстановления и запустить восстановление SoraFS, один раз для каждой сети. | Активация |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Записать результаты доказательств хранения. | По умолчанию |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | Управлять учётными данными PoP. | По умолчанию |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Записать репутацию поставщиков. | По умолчанию |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Вести дела о модерации. | По умолчанию |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Управлять полномочными аккаунтами потоковых токенов и релизов. | По умолчанию |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Владение поставщиком, полномочные аккаунты манифеста релизов и топологии. | Закрыта |

## Контент, SoraDNS и пакеты Musubi {#content-soradns-and-musubi-packages}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Опубликовать бандл содержимого или вывести его из использования. | Генезис или позже, когда управление активирует публикацию содержимого |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | Управлять каталогом резолверов SoraDNS. | Генезис |
| `SubmitDirectoryDraft` | Отправить черновик каталога SoraDNS. | Исполнитель |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | Опубликовать пакет [Musubi](/ru/guide/tutorials/musubi.md). | По умолчанию |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Сопровождать пакеты и их реестр. | Исполнитель |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Управлять сопровождающими пакетов. | Исполнитель |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Управлять глобальными псевдонимами пакетов. | Исполнитель |

## Звонки, VPN, игры, оракулы и офлайн-деньги {#calls-vpn-games-oracles-and-offline-money}

| Инструкции | Назначение | Доступность |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | Проводить звонки [Kaigi](/ru/guide/tutorials/kaigi.md). | По умолчанию |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Управлять ретрансляторами Kaigi. | По умолчанию |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Использовать отдельные медиаключи для каждого участника и платные звонки. | Активация |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | Оплатить аренду [VPN](/ru/guide/security/vpn.md). | По умолчанию |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Проверить доказательства выполнения программ. | По умолчанию |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Провести игровую сессию и расчёт по её ставкам. | По умолчанию |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Создать контрольную точку сессии воспроизведения Stock и провести по ней расчёт. | Активация |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Разделить игру между несколькими реестрами и перемещать между ними игровые единицы. | Активация |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Обслуживать потоки данных оракулов. | Исполнитель |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Привязать аккаунты социальных сетей и отправить на них вознаграждения. | Исполнитель |
| `KagemushaWalletLedgerV1` | Загрузить и погасить офлайн-деньги KAGEMUSHA. | По умолчанию |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Погасить деньги KAGEMUSHA с помощью доказательств Spartan. | Активация |

Схему, достоверным источником которой служит сам узел, и команду для её получения см. в разделе [Схема модели данных](./data-model-schema.md).

::: details Схема: основные семейства инструкций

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
