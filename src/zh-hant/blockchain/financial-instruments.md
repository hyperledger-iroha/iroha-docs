---
translation_locale: zh-hant
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 金融工具 {#financial-instruments}

Iroha 內建適用於常見金融工作流程的指令。您可以安全地交換兩種資產、發行債券、以擔保品借入現金、收取訂閱費用，或限制帳戶可以送出的金額。這些規則由帳本強制執行，因此您不需要為此撰寫智慧合約。

| 工具 | 功能 | 在預設執行器上 |
| --- | --- | --- |
| [結算](#settlement) | 同時移動多筆餘額，否則一筆都不移動 | 可用 |
| [債券](#bonds) | 發行債務，並支付票息與贖回款項 | 可用 |
| [附買回協議](#repurchase-agreements) | 以擔保品貸出現金，直到固定日期 | 可用 |
| [資產移轉控制](#asset-transfer-controls) | 封鎖或限制單一帳戶對某資產的使用 | 可用 |
| [零售每日限額](#retail-daily-limits) | 限制同一人在所有帳戶中的每日支出 | 可用 |
| [訂閱](#subscriptions) | 依排程向帳戶收費 | 可用 |
| [NFT 出售要約](#nft-offers) | 以固定價格出售 NFT | 遭拒絕 |
| [DeFi 記錄](#defi-records) | 儲存金庫、市場與意圖的記錄 | 遭拒絕 |
| [隱私兌換](#private-swaps) | 以池價格兌換兩種隱私貨幣 | 需要啟用 |

「遭拒絕」表示網路必須安裝可准入這些指令的[執行器](/zh-hant/blockchain/permissions.md#runtime-validators)。「需要啟用」表示網路必須在創世區塊中選用該功能，或透過治理程序啟用。若要由單一方鎖定資金，或將資金鎖定至條件滿足為止，請參閱[原生資產託管](/zh-hant/blockchain/escrow.md)。

## 結算 {#settlement}

結算會在一個原子步驟中交換餘額。所有移動要麼全部成功，要麼全部不執行。任何一方都不必先送出再信任對方。

| 指令 | 用途 |
| --- | --- |
| `DvpIsi` | 款券同步交割（DvP）：以一種資產（例如債券）換取現金 |
| `PvpIsi` | 款對款同步收付（PvP）：以一種貨幣換取另一種貨幣 |
| `SettleAtomic` | 在一個步驟中執行最多 255 筆移轉與 16 個[條件式託管](/zh-hant/blockchain/escrow.md#conditional-escrow) |

### 同意 {#consent}

結算由一個帳戶簽署。在 DvP 或 PvP 中，該帳戶是第一個結算分支的傳送者。其他每個需要付出資產的帳戶，都必須事先同意確切的條款。同意的方式是授予 `CanExecuteSettlement` 權限，其中指明：

- 結算可以扣款的餘額
- 結算 ID
- 完整結算的雜湊

只要任何金額、帳戶或資產有所變更，雜湊就會改變，該權限也就不再適用。結算 ID 包含擁有者帳戶與參考編號，而且只能成功一次。

### 結算一筆買賣 {#settle-a-trade}

<FlowScene name="settlement">

1. 買方與賣方就條款達成一致。雙方都從這些條款計算出相同的雜湊。
2. 買方針對該雜湊授予 `CanExecuteSettlement`。
3. 賣方簽署並送出結算。
4. 證券與現金在同一個步驟中轉手。如果其中一個結算分支失敗，兩者都不會移動。

</FlowScene>

在此範例中，賣方交付 10 單位的證券，並收取 1,000 單位的現金。買方先授予同意，然後由賣方進行結算：

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

預設計畫會先執行負責交付的結算分支。原子性一律是全有或全無。CLI 提供 `iroha app settlement dvp` 與 `iroha app settlement pvp`。若要在之後讀取收據，請使用 `FindSettlementReceiptById` [查詢](/zh-hant/reference/queries.md)。

### FX 走廊 {#fx-corridors}

FX（外匯）走廊讓帳戶能依鏈上價格資料來源的匯率兌換兩種貨幣。維運人員以 `SetFxCorridorPolicy` 設定政策，以 `FundFxCorridorEscrow` 為託管存入資金，帳戶則以 `SettleFxCorridor` 進行結算。預設執行器會准入這些指令，但會拒絕發布匯率的預言機指令。因此，網路必須先具備可准入預言機指令的執行器，才能使用走廊。

## 債券 {#bonds}

債券是具有付款時程的數值型資產。資產定義就是該證券，每個整數單位代表一張債券。`RegisterBond` 會附加各項條款：發行人、付款代理人、付款資產、面額、票面利率、發行日與到期日，以及最多 400 筆現金流。

若要準備債券，發行人需註冊一個小數位數為零且使用全域餘額的資產定義，並將全部供應量鑄造至自己的帳戶。註冊債券之後，任何人都無法再鑄造更多單位。

每次票息與最終贖回都經過相同的步驟：

| 步驟 | 指令 | 執行者 | 時間 |
| --- | --- | --- | --- |
| 記錄持有者 | `RecordBondCashflow` | 任何帳戶 | 自登記日起。每次呼叫最多涵蓋 512 個項目；重複執行，直到狀態為 `Recorded`。 |
| 存入款項 | `FundBondCashflow` | 付款代理人或發行人 | 記錄之後。金額必須等於應付總額。 |
| 支付給持有者 | `ClaimBondCashflow` | 持有者，或代表持有者的付款代理人 | 自付款日起。 |
| 結案 | `CloseBondCashflow` | 付款代理人 | 自付款日起。尚未領取的持有者之後仍可領取。 |

從登記日起到完成持有者記錄為止，單位無法移動。託管中的單位計入開立該託管的帳戶。發行人持有的單位不會獲得任何收益。領取贖回款項會銷毀持有者的單位。

其他指令用於處理例外情況：

- `CallBond` 讓發行人在條款允許時提前贖回。
- `DeclareBondDefault` 讓付款代理人在寬限期之後記錄逾期未付的款項。
- `ReplaceBondPayingAgent` 讓發行人選擇其他付款代理人。
- `RetireBondTreasuryUnits` 讓發行人銷毀自己持有的單位。

條款還可以帶有識別碼（例如 ISIN），以及法律文件的雜湊。計息日數慣例只是標示：帳本會支付時程中的金額，不會計算利息。

可使用 `FindBondById` 與 `FindBonds` 讀取債券，或透過 `GET /v1/bonds`、`GET /v1/bonds/{bond_id}` 與 `GET /v1/bonds/{bond_id}/entitlements` 讀取。

## 附買回協議 {#repurchase-agreements}

在附買回協議（repo）中，一個帳戶借入現金，並交付資產作為擔保品。到期時，該帳戶會連同利息歸還現金，並取回擔保品。擔保品可以由貸方持有，也可以交由第三個帳戶（即保管人）持有。

| 指令 | 執行者 | 效果 |
| --- | --- | --- |
| `RepoIsi` | 借方（*發起方*） | 同時移動現金與擔保品，並記錄協議 |
| `RepoMarginCallIsi` | 任何參與者 | 記錄保證金檢查。不會移動任何資金。 |
| `ReverseRepoIsi` | 到期後為任何參與者；若條款允許，借方可以提前執行 | 連同利息償還現金，並歸還擔保品 |

借方在開始之前需要兩項 `CanExecuteSettlement` 權限：一項由貸方針對現金授予，另一項由將持有擔保品的帳戶授予，供之後釋放擔保品使用。

利息以實際天數除以一年 360 天計算，最多計至到期日，並向下捨入。折扣率、保證金檢查頻率與提前償還都是協議的一部分。協議 ID 只能使用一次，且在協議期間不能更換擔保品。

CLI 命令為 `iroha app repo initiate`、`unwind`、`margin`、`list` 與 `get`。應用程式可以讀取 `GET /v1/repo/agreements`。

## 資產移轉控制 {#asset-transfer-controls}

資產定義的擁有者可以限制單一帳戶使用該資產的方式：

| 指令 | 效果 | 供其他帳戶使用的權杖 |
| --- | --- | --- |
| `SetAssetTransferAvailability` | 開啟或關閉轉入與轉出 | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | 封鎖或允許轉出 | 無 |
| `SetAssetTransferControl` | 限制每日、每週或每月的轉出金額 | `CanSetAssetTransferDailyLimit`，僅適用於每日限額 |
| `SetAssetHoldingLimit` | 限制帳戶可持有的餘額上限 | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` 會取代該帳戶的所有限制，因此每次都要送出完整清單。時間範圍依照 UTC：一天從午夜開始，一週從星期一開始。

`SetAssetTransferAvailability` 帶有從 0 開始的修訂編號。如果其他變更搶先完成，修訂編號就會不同，指令也會失敗。鑄造與銷毀不受此設定影響。

權杖酬載請參閱[權限權杖](/zh-hant/reference/permissions.md)。

## 零售每日限額 {#retail-daily-limits}

針對單一帳戶的每日限額，無法限制擁有多個帳戶的人。零售每日限額則適用於個人：其所有帳戶共用每個 UTC 日的同一個額度。

1. `ActivateRetailDailyLimitV1` 會註冊新的資產定義，連同其限額、身分發行者，以及發行貨幣的帳戶。強制執行從下一個 UTC 日開始。
2. 身分發行者簽署一份聲明，指出某個帳戶屬於某個人。`BindRetailIdentityV1` 會加以記錄。此連結之後無法變更。
3. `RetailMonetaryMovementV1` 會鑄造至儲備、將款項記入零售帳戶、收回資金，或銷毀儲備。

該資產必須使用限定於資料空間的餘額與兩位小數，而且只能在其政策指明的私有資料空間中運作。

資產也可以針對同一人的所有帳戶設定政策，而不套用零售規則。請參閱[指令參考](/zh-hant/reference/instructions.md#assets)中的 `SetAssetUidPolicyV1`。

## 訂閱 {#subscriptions}

訂閱會依排程向訂閱者收費。它由一般的帳本物件組成：

- *方案*是資產定義上的中繼資料，位於鍵 `subscription_plan` 之下。
- *訂閱*是一個 NFT，其內容中含有鍵 `subscription`。
- [時間觸發器](/zh-hant/blockchain/triggers.md#time-triggers)負責執行計費，並將結果寫入鍵 `subscription_invoice`。

此方案會在每個月初收取 120 單位：

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

計費週期也可以是 `fixed_period`。若要依用量計價，請將 `pricing.kind` 設為 `usage`，並提供 `unit_price`、`unit_key` 與 `asset_definition`。提供者隨後會在該期間內記錄用量。

訂閱的狀態為 `active`、`paused`、`past_due`、`canceled` 或 `suspended`。收費失敗後，Iroha 會在 `retry_backoff_ms` 之後再次嘗試。當失敗次數達到 `max_failures` 時，它會暫停該訂閱。

應用程式使用下列 Torii 路由：

| 路由 | 用途 |
| --- | --- |
| `/v1/subscriptions/plans` | 建立或列出方案 |
| `/v1/subscriptions` | 建立或列出訂閱 |
| `/v1/subscriptions/{subscription_id}` | 讀取單一訂閱 |
| `/v1/subscriptions/{subscription_id}/pause`、`/resume`、`/cancel`、`/keep`、`/usage`、`/charge-now` | 變更訂閱或對其計費 |

`POST` 會回傳未簽署的交易。請在用戶端簽署並送出。Torii 絕不接受私鑰。CLI 命令位於 `iroha app subscriptions` 之下。

## NFT 出售要約 {#nft-offers}

NFT 出售要約會以固定價格出售一個 [NFT](/zh-hant/blockchain/nfts.md)。預設執行器會拒絕這些指令。

| 指令 | 執行者 | 效果 |
| --- | --- | --- |
| `OfferNftV1` | NFT 擁有者 | 將 NFT 移至協定保管，並公布價格、到期高度，以及選用的保留買方。 |
| `BuyNftV1` | 買方 | 在一個步驟中支付價款並取得 NFT。條款必須與要約完全相符。 |
| `CancelNftOfferV1` | 賣方；要約到期後則為任何人 | 將 NFT 歸還給賣方。 |

NFT 在要約出售期間，其內容無法變更。Iroha 沒有拍賣指令。`GET /v1/nft-offers/capabilities` 會回報 `qualified: false`，表示此發行版本不將該功能視為已可用於正式環境。

## DeFi 記錄 {#defi-records}

`DeFiInstructionBox` 會將借貸金庫、保證金市場、交易意圖與類似產品的記錄儲存在帳戶中繼資料中。這些記錄不會移動、鎖定或鑄造資產，而且預設執行器會拒絕此指令。Iroha 沒有內建的公開兌換池。若要建立兌換池，請撰寫[智慧合約](/zh-hant/blockchain/smart-contracts.md)。

## 隱私兌換 {#private-swaps}

當兩種貨幣都必須留在各自發行者的私有資料空間中時，隱私兌換可以交換這兩種貨幣。池擁有者提供兩種貨幣並設定價格。付款方在一個資料空間中付款，接收者則在第二個資料空間中收取另一種貨幣。觀察者可以看到某次兌換使用了哪個具名的池，以及跨越了哪些價格級距，但看不到金額或池的儲備。

此功能預設為關閉。新網路可以在創世區塊中選用，執行中的網路則可以透過治理程序啟用。請參閱[隱私兌換規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md)。

## 相關文件 {#related-docs}

- [資產](/zh-hant/blockchain/assets.md)
- [原生資產託管](/zh-hant/blockchain/escrow.md)
- [指令參考](/zh-hant/reference/instructions.md#financial-instruments)
- [查詢參考](/zh-hant/reference/queries.md)
- [權限權杖](/zh-hant/reference/permissions.md)
