---
translation_locale: zh-hant
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Iroha 特殊指令 {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

在介紹 [Iroha 的運作方式](/zh-hant/blockchain/iroha-explained)時，我們提到 Iroha 特殊指令（ISI）會改變世界狀態。智慧合約也透過相同的指令改變世界狀態。如果您讀過本教學中特定語言的指南，就已經見過幾個指令：`Register<Account>` 與 `Mint<Quantity, Asset>`。

本頁說明大多數應用程式會使用的指令。[指令參考](/zh-hant/reference/instructions.md)列出所有指令，並說明網路預設接受哪些指令。

| 指令 | 說明 |
| --------------------------------------------------------- | ------------------------------------------------ |
| [註冊/取消註冊](#un-register) | 為區塊鏈上的新實體指定 ID。 |
| [Mint/Burn](#mint-burn) | 鑄造或銷毀數值資產，或增加、扣減觸發器的重複次數。 |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | 更新區塊鏈物件的中繼資料。 |
| [SetParameter](#setparameter) | 設定全鏈參數。 |
| [Grant/Revoke](#grant-revoke) | 授予或移除權限與角色。 |
| [Transfer](#transfer) | 移轉擁有權或資產價值。 |
| [原生託管與資產鎖定](#native-escrow-and-asset-locks) | 將數值資產鎖定於協定保管之中。 |
| [金融指令](#financial-instructions) | 結算買賣、操作債券與附買回協議，以及設定限制。 |
| [原子隱私結算](#atomic-private-settlement) | 治理機密池與原子組合。 |
| [ExecuteTrigger](#executetrigger) | 執行觸發器。 |
| [Log/Custom/Upgrade](#other-instructions) | 記錄日誌，或者擴充、升級執行階段行為。 |

首先概述 Iroha 特殊指令：每個指令可以針對哪些物件呼叫，以及每個物件可以使用哪些指令。

## 概要 {#summary}

每個指令都有一份可套用該指令的物件清單。例如，移轉的各種變體涵蓋可擁有的帳本物件與數值資產，而鑄造則涵蓋數值資產與觸發器重複次數。

有些指令需要指定目的地。例如，在移轉資產時，您一律必須指定要將資產移轉到哪一個帳戶。相反地，在註冊某個項目時，您只需要提供想要註冊的那個物件。

| 指令 | 物件 | 目的地 |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | 一般網域、資料空間別名與帳戶別名的設定 | |
| [註冊/取消註冊](#un-register) | 帳戶、資產定義、NFT、角色、觸發器、對等節點；移除網域 | |
| [Mint/Burn](#mint-burn) | 數值資產、觸發器重複次數 | 帳戶或觸發器 |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | 具有[中繼資料](./metadata.md)的物件：網域、帳戶、資產定義、NFT、RWA、觸發器 | |
| [SetParameter](#setparameter) | 鏈參數 | |
| [Grant/Revoke](#grant-revoke) | [角色、權限權杖](/zh-hant/blockchain/permissions.md) | 帳戶或角色 |
| [Transfer](#transfer) | 網域、資產定義、數值資產、NFT | 帳戶 |
| [原生託管與資產鎖定](#native-escrow-and-asset-locks) | 數值型資產託管、資產鎖定、條件式託管 | 買方、目的地或爭議分配 |
| [金融指令](#financial-instructions) | 結算分支、債券、附買回協議、資產移轉控制 | 帳戶 |
| [原子隱私結算](#atomic-private-settlement) | 限定於路由的機密池、政策輪替、已完成的組合與中止標記 | |
| [ExecuteTrigger](#executetrigger) | 觸發器 | |
| [Log/Custom/Upgrade](#other-instructions) | 日誌、執行器專用酬載、執行器升級 | |

也可以換個角度，從指令所涉及的帳本物件來看 ISI：

| 目標 | 指令 |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| 帳戶 | 註冊／取消註冊帳戶、接收資產、更新帳戶中繼資料、授予／撤銷權限與角色 |
| 網域 | 確保網域設定、取消註冊網域、移轉網域擁有權、更新網域中繼資料 |
| 資產定義 | 註冊／取消註冊定義、移轉擁有權、更新中繼資料 |
| 資產 | 鑄造／銷毀數值數量、移轉數值數量 |
| 託管 | 開立、接受、標記款項已送出、釋放、取消、提出爭議、解決、鑑證、提取原生保管記錄，或使其到期 |
| NFT | 註冊／取消註冊 NFT、移轉擁有權、更新中繼資料 |
| RWA | 註冊批次、移轉數量、圈存／解除圈存、凍結／解除凍結、贖回、合併、更新中繼資料與控制項 |
| 觸發器 | 註冊／取消註冊、增加／扣減觸發器重複次數、執行觸發器、更新觸發器中繼資料 |
| 世界狀態 | 註冊／取消註冊對等節點與角色、設定參數、升級執行器 |

## CLI 範例 {#cli-examples}

本頁的範例使用[本機網路](/zh-hant/get-started/launch-iroha.md)的 `iroha` 執行檔與用戶端設定：

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

每個會送出交易的命令都需要 `--fee-payer`。值 `authority` 表示由簽署的帳戶支付費用。將下列預留位置替換為您網路中的值：

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

若要在公開的 Taira 測試網上執行這些範例，請使用 Taira 用戶端設定，並先領取測試網 XOR。請參閱[在 Taira 上取得測試網 XOR](/zh-hant/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)。

## EnsureAlias {#ensurealias}

`EnsureAlias` 會建立網域及其 Sora Name Service（SNS）租約。它以宣告方式繫結確切的資料空間、擁有者、租期與報價保護值，然後以原子方式建立或修復所有必要的狀態。使用需要驗證身分的 `POST /v1/aliases/setup/plan` 端點，或對應的 CLI 工作流程：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

意圖與計畫都不含機密資訊，但套用步驟會以所設定的帳戶簽署並送出一般交易。計畫會與其網路、授權主體、即時狀態錨點及期限繫結；切勿在另一個網路上重複使用。

## 註冊/取消註冊 {#un-register}

註冊與取消註冊這兩種指令，用於為區塊鏈上的新實體指定 ID。

凡是可以註冊的項目，都同時是 `Registrable` 與 `Identifiable`，但並非所有 `Identifiable` 的項目都是 `Registrable`。大多數項目會直接註冊，但在某些情況下，區塊鏈中的表示形式會包含多得多的資料。基於安全性與效能考量，我們對這類資料結構使用建構器（例如 `NewAccount`），而對等節點註冊則有專用的持有證明指令。原則上，凡是可以註冊的項目也都可以取消註冊，但這並不是絕對的規則。

您可以註冊帳戶、資產定義、NFT、對等節點、角色與觸發器。網域設定使用 `EnsureAlias`；原始的 `Register::Domain` 酬載則保留給創世區塊與啟動程序使用。對等節點註冊使用 `RegisterPeerWithPop`，其中帶有對等節點金鑰的持有證明。實體名稱的限制請參閱[命名慣例](/zh-hant/reference/naming.md)。

RWA 批次透過專用的 `RegisterRwa` 指令建立。沒有 `UnregisterRwa` 指令；使用 `RedeemRwa` 來註銷所代表的數量。預設執行器會拒絕 RWA 指令，因此網路必須安裝會接受這些指令的執行器。請參閱[現實世界資產](/zh-hant/blockchain/rwas.md)。

::: info

任何已註冊的帳戶都可以註冊另一個帳戶。Iroha 也可以在帳戶首次收到資產時建立該帳戶。是否這樣做、一筆交易可以建立多少帳戶，以及適用哪種費用，都由網路的帳戶准入政策決定。請參閱[帳戶](/zh-hant/blockchain/accounts.md)。

:::

::: info

若要新增不在原始受信任對等節點集合中的對等節點，請註冊該節點。

:::

請依所用語言的指南註冊區塊鏈物件：

| 語言 | 指南 |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | 使用 [Iroha CLI](/zh-hant/get-started/operate-iroha-via-cli.md) 設定網域，並註冊帳戶與資產。 |
| Rust | 使用 [Rust 教學](/zh-hant/guide/tutorials/rust.md)。 |
| Kotlin/Java | 使用 [Kotlin/Java 教學](/zh-hant/guide/tutorials/kotlin-java.md)。 |
| Python | 使用 [Python 教學](/zh-hant/guide/tutorials/python.md)。 |
| JavaScript/TypeScript | 使用 [JavaScript/TypeScript 教學](/zh-hant/guide/tutorials/javascript.md)。 |

規劃並套用一般的網域設定，然後在不再需要該網域時將其取消註冊：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

註冊與取消註冊帳戶。若要取消註冊 `BOB`，簽署者需要該帳戶的 `CanUnregisterAccount`，而 `BOB` 可以授予此權限；請參閱[註冊與權限](/zh-hant/blockchain/accounts.md#registration-and-permissions)：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

註冊與取消註冊資產定義。只有網域擁有者可以在該網域中註冊定義：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

註冊與取消註冊 NFT。NFT 註冊會從標準輸入讀取其內容 JSON：

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

註冊與取消註冊角色：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

註冊與取消註冊觸發器。註冊觸發器需要已編譯的 IVM 位元組碼，或序列化的指令清單。此範例以 CLI 建構一個 `Log` 指令，並透過管道將其傳給觸發器註冊命令。此觸發器每小時觸發一次，共 24 次：

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

註冊與取消註冊對等節點。簽署者需要 `CanManagePeers`，而該權限只能由創世區塊授予；產生的本機網路並不包含此權限。如果您還沒有 BLS 金鑰與 PoP，請使用 `kagami` 產生：

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## 鑄造/銷毀 {#mint-burn}

鑄造與銷毀可以針對數值資產，也可以針對重複次數有限的觸發器。資產定義會設定其資產可以鑄造的次數：不限次數、一次、固定次數，或完全不可鑄造。

資產定義的擁有者可以鑄造至任何帳戶，持有[鑄造權限](/zh-hant/reference/permissions.md)的帳戶也可以。持有餘額的帳戶、定義擁有者，或具有銷毀權限的帳戶，都可以銷毀該餘額。資產數量不得為負，因此您絕不可能擁有 `$-1.0` 的資產，也無法藉由銷毀負數數量來達成鑄造。

請依所用語言的指南鑄造區塊鏈資產：

- [CLI](/zh-hant/get-started/operate-iroha-via-cli.md)
- [Rust](/zh-hant/guide/tutorials/rust.md)
- [Kotlin/Java](/zh-hant/guide/tutorials/kotlin-java.md)
- [Python](/zh-hant/guide/tutorials/python.md)
- [JavaScript/TypeScript](/zh-hant/guide/tutorials/javascript.md)

以下是銷毀資產的範例：

- [CLI](/zh-hant/get-started/operate-iroha-via-cli.md)
- [Rust](/zh-hant/guide/tutorials/rust.md)

鑄造與銷毀數值資產：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

增加與扣減觸發器重複次數：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## 移轉 {#transfer}

移轉會在帳戶之間轉移擁有權或價值。通用的移轉變體涵蓋網域、資產定義、數值資產與 NFT。RWA 數量的移動則使用專用的 `TransferRwa` 與 `ForceTransferRwa` 指令，詳見[現實世界資產](/zh-hant/blockchain/rwas.md)。

帳戶可以移轉自己的餘額。若要移動其他帳戶持有的餘額，則需要[移轉權限](/zh-hant/reference/permissions.md)。請參考使用 [CLI](/zh-hant/get-started/operate-iroha-via-cli.md) 或 [Rust](/zh-hant/guide/tutorials/rust.md) 移轉資產的範例。

移轉數值資產：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

移轉網域、資產定義與 NFT 的擁有權：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## 原生託管與資產鎖定 {#native-escrow-and-asset-locks}

原生託管指令會將數值資產鎖定在由帳本管理的協定保管中。這些指令用於市集式結算、通用資產鎖定與條件式付款。

市集託管使用 `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow`、`OpenEscrowDispute` 與 `ResolveEscrowDispute`。通用資產鎖定使用 `OpenAssetLock`、`DrawdownAssetLock`、`CancelAssetLock` 與 `ExpireAssetLock`。條件式託管使用 `OpenConditionalEscrow`、`AttestEscrowCondition` 與 `ExpireConditionalEscrow`。

CLI 沒有對應這些 ISI 的具型別命令。使用具型別的 SDK 建構器或序列化的指令酬載；生命週期細節、權限、查詢、事件與 Rust 範例請參閱[原生資產託管](/zh-hant/blockchain/escrow.md)。

## 金融指令 {#financial-instructions}

Iroha 具有適用於常見金融工作流程的原生指令：

- `DvpIsi`、`PvpIsi` 與 `SettleAtomic` 會在一個步驟中交換數筆餘額：所有結算分支不是全部移動，就是全部不移動。
- `RepoIsi` 及其搭配指令用於開立、檢查與了結附買回協議。
- `RegisterBond` 及其搭配指令用於發行債券，並支付其票息與贖回款項。
- `SetAssetTransferAvailability`、`SetAssetTransferControl` 與 `SetAssetHoldingLimit` 讓資產發行者可以暫停某個帳戶的移轉、限制其每日、每週或每月的轉出金額，或限制其餘額上限。

各項指令的生命週期與授權方式，請參閱[金融工具](/zh-hant/blockchain/financial-instruments.md)。

## 原子隱私結算 {#atomic-private-settlement}

受治理的原子隱私結算指令系列與透明的 Native AMX 彼此獨立。`ActivatePrivateSettlementPoolV1` 會依據經過遮蓋處理的治理投影與規範來源承諾，建立一個限定於單一路由的機密池。`RegisterAtomicPrivateSettlementPrepareV1` 會在委員會投票提交已準備好的組合之前，鎖定該組合所使用的狀態。`FinalizeAtomicPrivateSettlementV1` 會以原子方式套用一個經委員會完整認證的組合，而 `AbortAtomicPrivateSettlementV1` 只會發布由贊助者授權的公開終結標記。

`RotatePrivateSettlementPoolPolicyV1` 僅限隱私治理使用。它要求提供完全相符的目前治理摘要，保留路由、結算池、資產繫結承諾、狀態前緣、重放集合與已完成的收據，將公開修訂版遞增一，並使用較新的稽核者金鑰紀元。輪替會在其被納入的高度啟用，而且不能與同一路由／結算池的收據位於相同高度。公開的修訂版沿革可讓輪替前完成的收據在重新啟動後仍然有效，而對這類收據的完全相同重放會遭到拒絕，且不會變更狀態。只要結算池上仍註冊有已準備好的組合，輪替就會遭到拒絕。維運人員必須為已儲存的膠囊保留舊的解密金鑰，或在銷毀這些金鑰之前，先對膠囊重新包覆進行治理與測試。

在治理程序為各資料空間啟用結算池之前，此路徑不會有任何作用，而且也不具備正式環境資格。設定、授權、稽核、復原與發行要求請參閱[執行跨資料空間的原子隱私結算](/zh-hant/get-started/atomic-private-settlement)。

## 授予/撤銷 {#grant-revoke}

授予與撤銷指令用於帳戶的[權限與角色](permissions.md)。

`Grant` 會將單一權限或一組權限（「角色」）授予帳戶。在 `Revoke` 指令將其移除，或該權限所指名的物件取消註冊之前，授予會持續有效。授予權限時請謹慎。

授予與撤銷帳戶的角色：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

授予與撤銷權限權杖。權限命令會從標準輸入讀取權限物件：

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

授予與撤銷角色的權限：

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

這些指令會更新物件的[中繼資料](/zh-hant/blockchain/metadata.md)。使用 `SetKeyValue` 插入或取代中繼資料項目，使用 `RemoveKeyValue` 刪除中繼資料項目。

中繼資料的 `set` 命令會從標準輸入讀取 JSON 值：

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

相同的模式也適用於帳戶、資產定義、NFT、RWA 與觸發器：

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` 會變更由作用中的資料模型與執行器所公開的全鏈參數。

透過標準輸入傳入單一參數 JSON 物件即可設定參數。該物件會指明參數群組及其中的一個參數。此範例將區塊限制為 512 筆交易：

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

此指令用於執行[觸發器](./triggers.md)。

只有具備 `ExecuteTrigger` 篩選條件的呼叫式觸發器，才能以這種方式執行。您可以將 JSON 物件作為引數傳入：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## 其他指令 {#other-instructions}

Iroha 還提供較低階的指令，用於整合執行階段與執行器：

- `Log`：在執行期間發出日誌項目
- `CustomInstruction`：承載執行器專用的 JSON 酬載。預設執行器只接受自身的多重簽章酬載。
- `Upgrade`：安裝編譯為 IVM 位元組碼的[執行器](/zh-hant/blockchain/permissions.md#runtime-validators)。帳戶需要 `CanUpgradeExecutor`。

使用 ping 輔助工具送出 `Log` 指令：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

若要為您安裝的執行器送出自訂指令，請以序列化的 `InstructionBox` 形式送出。酬載的形式因執行器而異，因此請使用對應的 SDK 或執行器工具產生該指令：

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

使用已編譯的 IVM 位元組碼檔案升級執行器：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
