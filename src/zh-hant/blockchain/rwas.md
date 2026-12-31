---
translation_locale: zh-hant
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 現實世界資產 {#real-world-assets}

現實世界資產（RWA）用於為在鏈上追蹤擁有權或控制權的鏈外資產建立模型。在 Iroha 中，RWA 是已註冊的帳本批次，具有自動產生的識別碼、擁有者帳戶、數量、業務中繼資料、來源資訊，以及選用的生命週期控制。

::: warning

預設執行器會拒絕每一個 RWA 指令，在創世區塊中也一樣。在使用該執行器的網路上，您可以讀取 RWA 資料，但由於沒有人能夠註冊批次，查詢不會回傳任何內容。若要使用 RWA，網路必須安裝會接受 `RwaInstructionBox` 的[執行器](/zh-hant/blockchain/permissions.md#runtime-validators)。本頁其餘部分說明這些指令在此類網路上的作用。

:::

若要在使用預設執行器的網路上代表鏈外資產，可分割的數量請使用[數值資產](/zh-hant/blockchain/assets.md)，單一項目請使用 [NFT](/zh-hant/blockchain/nfts.md)，債務則請使用[債券](/zh-hant/blockchain/financial-instruments.md#bonds)。

RWA 與數值資產餘額不同：

- 數值資產是帳戶所持有的同質化餘額
- NFT 是具有單一擁有者的唯一鏈上記錄
- RWA 是可以帶有業務中繼資料、數量、圈存、凍結、贖回狀態、來源資訊與控制者政策的批次

當帳本需要表示特定的鏈外批次，而不只是同質化餘額時，請使用 RWA。

## RWA 批次 {#rwa-lot}

RWA 批次包含：

- `id`：自動產生的規範 RWA 識別碼，顯示為 `<hash>$<domain>`
- `owned_by`：目前擁有該批次的帳戶
- `quantity`：該批次所代表的現存數量
- `spec`：數量規格，例如小數位數
- `primary_reference`：主要的鏈外收據、憑證、發票或登錄庫參照
- `status`：選用的業務狀態文字
- `metadata`：用於業務背景與索引的精簡 JSON 欄位
- `parents`：用來衍生此批次的來源批次
- `controls`：控制者帳戶、控制者角色，以及已啟用的控制者操作
- `is_frozen` 與 `held_quantity`：由執行階段強制執行的生命週期狀態

請讓鏈上酬載保持精簡。將大型法律文件、檢驗報告與稽核檔案包儲存在 WSV 之外，然後將摘要、URI、SoraFS 路徑或資訊清單參照放入 RWA 中繼資料。

## 識別碼 {#identifiers}

`RegisterRwa` 不接受由呼叫者選擇的 `id`，也不接受 `owner` 欄位。交易的授權主體會成為初始的 `owned_by` 帳戶，而執行階段會在目標網域中產生 `RwaId`。

RWA ID 的文字形式為：

```text
<generated-hash>$<domain>
```

例如：

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

應用程式應將其業務識別碼儲存在 `primary_reference` 或 `metadata` 中，並在交易提交後，從 `RwaEvent::Created`、`FindRwas`、`/v1/rwas` 或區塊瀏覽器路由組找出所產生的 `RwaId`。

## 生命週期 {#lifecycle}

常見的 RWA 工作流程包括：

| 操作 | 行為 |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | 在網域中建立自動產生 ID 的批次；交易的授權主體成為 `owned_by`。 |
| `TransferRwa` | 將數量移轉至另一個帳戶。全數移轉可以變更 `owned_by`。部分移轉則會建立一個具有自動產生 ID 的獨立子批次。 |
| `HoldRwa` | 圈存數量。需要已設定的控制者與 `hold_enabled`。 |
| `ReleaseRwa` | 解除已圈存的數量。需要已設定的控制者與 `hold_enabled`。 |
| `FreezeRwa` | 封鎖一般的擁有者操作。需要已設定的控制者與 `freeze_enabled`。 |
| `UnfreezeRwa` | 重新啟用一般的擁有者操作。需要已設定的控制者與 `freeze_enabled`。 |
| `RedeemRwa` | 從流通量中永久扣除數量。當 `redeem_enabled` 為 true 時，擁有者或控制者可以送出此指令。 |
| `MergeRwas` | 將網域與規格相同之父批次的數量，合併為一個產生的子批次。子批次沒有任何控制項。 |
| `ForceTransferRwa` | 透過控制者流程移轉數量。需要已設定的控制者與 `force_transfer_enabled`。 |
| `SetRwaControls` | 取代批次的控制政策。需要擁有者或控制者。 |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | 更新批次的中繼資料。需要擁有者或控制者；已凍結的批次則需要控制者。 |

已圈存的數量無法移轉、合併、贖回或強制移轉。批次凍結期間，只有控制者可以移轉、合併或贖回該批次。

沒有 `UnregisterRwa` 指令。當所代表的數量已交付、消耗、結算或以其他方式退出流通時，請使用 `RedeemRwa` 註銷鏈外批次。

## 中繼資料與控制 {#metadata-and-controls}

使用中繼資料記錄有助於應用程式識別與驗證批次的精簡事實：

- 資產類別、發行人、保管人或登錄庫參照
- 倉庫、保險庫、ISIN、發票或憑證識別碼
- 鑑證與法律文件的內容雜湊
- 較大型佐證檔案包的 SoraFS 路徑或資訊清單參照
- 鏈外服務使用的到期日、司法管轄區或合規標籤

`RwaControlPolicy` 具有下列欄位：

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

控制者帳戶與角色只能執行對應布林旗標所啟用的操作。此政策沒有移轉允許清單。

## 查詢、事件與 API {#queries-events-and-apis}

使用 [`FindRwas`](/zh-hant/reference/queries.md#assets-nfts-and-rwas) 列出已註冊的 RWA 批次。需要即時更新的應用程式可以訂閱 [`Rwa` 資料事件](/zh-hant/blockchain/filters.md#data-event-filters)，涵蓋建立、擁有者變更、分割、合併、贖回、凍結、解除凍結、圈存、解除圈存、強制移轉、控制項變更與中繼資料事件。

Torii 提供 `/v1/rwas` 與 `/v1/rwas/query` 等鏈狀態路由；啟用區塊瀏覽器路由系列時，還會提供 `/v1/explorer/rwas` 與 `/v1/explorer/rwas/{rwa_id}` 等路由。自動產生的用戶端應以即時的 [`/openapi.json`](/zh-hant/reference/torii-endpoints.md#common-endpoints) 文件為準，以取得節點所公開的確切回應格式。

### 在 Taira 上試用 {#try-it-on-taira}

檢查公開的 Taira 目前是否有已註冊的 RWA 批次：

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

列出即時 Taira OpenAPI 文件所公開的 RWA 路由：

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

網路沒有批次時，輸出空的 `items` 屬於預期結果。註冊、移轉、圈存、凍結與贖回都是已簽署的交易。

## 試試看 {#try-it}

下列範例使用[共用設定](/zh-hant/guide/tutorials/python.md#shared-setup)中的 Python SDK 介面。送出交易之前，請將帳戶 ID、私鑰與產生的批次 ID 替換為您自己網路中的值。會變更帳本的範例，只能在其執行器接受 RWA 指令的網路上運作。

這些範例共用兩個輔助項目。`NETWORK_ID` 與 `CHAIN_DISCRIMINANT` 用於識別您的網路，而 `authority_fee_payment` 會讓簽署的帳戶支付費用：

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### 探索 RWA API 路由 {#discover-rwa-api-routes}

以下唯讀範例會詢問執行中的 Torii 節點，啟用了哪些面向應用程式的 RWA 路由：

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

如果清單是空的，節點仍可能透過其他 Torii API 支援 RWA 指令與查詢，只是沒有公開選用的 JSON 路由系列。

### 註冊倉單 {#register-a-warehouse-receipt}

當一項業務動作應對應一筆已簽署的交易時，請使用草稿。業務收據編號放在 `primary_reference` 中；帳本 ID 則在交易提交之後產生。

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

交易提交後，列出該帳戶擁有的批次，以找出產生的 RWA ID：

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

啟用瀏覽器（explorer）路由的節點也可以回傳業務參考編號：

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### 驗證檢驗證明並分配費用 {#verify-an-inspection-and-split-fees}

請使用新的倉單及已啟用瀏覽器的節點。Alice在同一筆交易中以 `ROSE_ASSET` 支付創作者兩個單位、仲介一個單位，再將整批貨物的 100 個單位轉給Bob。請另外預留網路手續費。

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

此範例模擬檢驗員的操作。實際交付時，請將報告和已簽署的聲明保存在鏈下，並透過獨立管道取得檢驗員的公開金鑰。用戶端會驗證簽章。帳本會記錄聲明的摘要。

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

狀態為 `Applied` 後，請核對這筆交易的擁有者、摘要和兩筆入帳。若逾時，請先以顯示的雜湊值查詢，再決定是否重試。

### 附帶暫時圈存的移轉 {#transfer-with-a-temporary-hold}

請使用鏈所回傳的自動產生 RWA ID。此範例假設 `alice` 是擁有者，並且也已設定為具有 `hold_enabled` 的控制者。

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

在鏈外程序成功之後送出 `ReleaseRwa`：

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### 新增控制與稽核中繼資料 {#add-controls-and-audit-metadata}

控制項與中繼資料是分開的。控制項用於控制者政策，中繼資料則用於應用程式或稽核者需要顯示的事實：

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### 贖回或註銷數量 {#redeem-or-retire-quantity}

在所代表的鏈外資產已經交付、耗用、報廢或以其他方式退出流通之後，送出 `RedeemRwa`。這會從批次中永久扣除所送出的數量。該批次必須具有 `redeem_enabled`。簽署者必須是擁有者或控制者。

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### 在合規審查期間凍結 {#freeze-during-compliance-review}

當鏈外審查必須封鎖一般的擁有者操作時，送出 `FreezeRwa`。簽署者必須是控制者。該批次必須具有 `freeze_enabled`。

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

審查通過之後，送出 `UnfreezeRwa`：

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### 應收帳款發票 {#invoice-receivable}

若要以 RWA 批次表示發票，請將發票號碼儲存在 `primary_reference` 與中繼資料中。註冊之後，使用自動產生的 ID 進行移轉與贖回。

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

應收款項獲得融資或付清時，請使用自動產生的發票批次 ID：

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

鏈外結算之後，贖回所代表的金額：

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### 註銷碳權 {#carbon-credit-retirement}

送出 `RedeemRwa`，將已申領的碳權從流通中移除。將鏈外憑證或登錄庫證明儲存在中繼資料中：

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### 合併兩個批次 {#merge-two-lots}

當兩個鏈外部位合併時，請合併對應的批次。上層批次必須位於相同的網域，並使用相同的數量規格。子批次 ID 由執行階段產生。

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

完整的 Python 交易範例請參閱[現實世界資產](/zh-hant/guide/tutorials/python.md#real-world-assets)。

## 相關文件 {#related-docs}

- [資產](/zh-hant/blockchain/assets.md)
- [中繼資料](/zh-hant/blockchain/metadata.md)
- [Iroha 特殊指令](/zh-hant/blockchain/instructions.md)
- [查詢](/zh-hant/reference/queries.md#assets-nfts-and-rwas)
- [Torii 端點](/zh-hant/reference/torii-endpoints.md#app-and-sora-route-families)
