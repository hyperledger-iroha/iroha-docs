---
translation_locale: zh-hant
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 事件觸發器範例 {#event-trigger-example}

本範例逐步規劃一個資料觸發器。資料觸發器會在帳本物件變更時執行動作。範例中的帳戶 ID 不包含網域。

假設某個網路具有：

- 一個由 Alice 的金鑰控制的規範帳戶
- 一個由 Mad Hatter 的金鑰控制的規範帳戶
- 一個在 `wonderland.universal` 之下投影為 `tea` 的資產定義
- 每個帳戶都持有的該資產餘額

目標是註冊一個觸發器，用於觀察 Alice 的茶餘額，並在發出相符的資料事件時，從 Mad Hatter 的帳戶移轉茶。

## 1. 準備帳戶與資產 {#_1-prepare-accounts-and-assets}

首先註冊參與的帳戶與資產定義。帳戶 ID 衍生自帳戶的控制者，例如其金鑰。網域使用 `domain.dataspace` 形式：

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

該資產定義仍具有規範的不透明位址。請在註冊之後儲存或查詢該位址，並在觸發器動作中使用。

## 2. 選擇觸發器的授權主體 {#_2-choose-the-trigger-authority}

觸發器的授權主體是觸發器執行時所使用的帳戶。對於資料觸發器，授權主體還決定了觸發器可以監看的對象。它必須擁有篩選條件所指名的確切物件。

若要監看 Alice 的茶餘額，授權主體可以是：

- Alice 的帳戶，因為它持有該餘額
- 擁有 `tea` 定義的帳戶

其他任何帳戶（例如專用的技術帳戶）都無法監看此餘額。例外情況是已由議會授予 `CanRegisterGlobalDataTrigger` 的授權主體。請參閱[資料觸發器範圍](/zh-hant/blockchain/triggers.md#data-trigger-scope-and-capacity)。

本範例使用 `tea` 定義的擁有者。該帳戶並不持有 Mad Hatter 的茶，因此需要移動這些茶的權限。Mad Hatter 會針對該確切餘額，將 `CanTransferAsset` 授予授權主體。

## 3. 定義可執行內容 {#_3-define-the-executable}

可執行內容是當事件篩選器相符時，觸發器所送出的指令序列。在此範例中，它包含一筆移轉：

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

最終的交易酬載請使用 SDK 的具型別建構器。在建構可執行內容之前，請先剖析或查詢規範 ID。

## 4. 定義事件篩選器 {#_4-define-the-event-filter}

使用資料事件篩選器，將事件範圍縮小至您關注的物件：

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

只比對您需要的事件，例如資產增加或減少。此移轉本身也會變更 Alice 的餘額。如果篩選條件也與該變更相符，觸發器就會一再觸發，直到達到深度上限，導致整筆交易失敗。在此處只比對資產減少，這樣增加茶的移轉就不會相符。

會比對所有資料事件的篩選條件需要 `CanRegisterGlobalDataTrigger`。

## 5. 註冊觸發器 {#_5-register-the-trigger}

使用以下內容註冊觸發器：

- 穩定的 `TriggerId`
- 可執行的指令序列
- `Repeats::Indefinitely` 或 `Repeats::Exactly(n)`
- 觸發器的授權主體
- 事件篩選器
- 選用的中繼資料

註冊觸發器本身就是一般交易。觸發器的授權主體可以簽署該交易。其他帳戶則需要針對該授權主體的 `CanRegisterTrigger`。

## 執行順序 {#execution-order}

資料觸發器會在引發事件的交易之內執行：

1. 執行交易中的指令並發出資料事件。
2. 將每個事件與已註冊的資料觸發器進行比對。
3. 相符的觸發器會立即執行。其指令可以發出更多事件，進而觸發更多觸發器。預設情況下，此連鎖最多可達三層觸發器。
4. 交易與所有觸發器會一起成功或一起失敗。如果 Mad Hatter 已沒有茶，觸發器就會失敗，而變更 Alice 餘額的交易也會隨之失敗。

如果觸發器使用 `Repeats::Exactly(n)`，Iroha 會在最後一次執行後將其移除。請在此之前鑄造更多重複次數，或重新註冊觸發器。
