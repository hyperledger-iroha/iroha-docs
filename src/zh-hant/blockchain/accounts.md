---
translation_locale: zh-hant
translation_source: /blockchain/accounts.md
translation_source_hash: 69b907f86a37311116f259ff4f3309fce4729a5e5d3e4bae8d2fac1c4ce7226c
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 帳戶 {#accounts}

帳戶是可以簽署交易並擁有帳本狀態的授權主體。`AccountId` 是規範的，且不包含網域：它衍生自帳戶控制者，並以 [I105](/zh-hant/reference/i105.md) 進行規範編碼。便於人閱讀的網域與資料空間情境，屬於另外的帳戶別名繫結。

## 結構 {#structure}

已註冊的 `Account` 包含：

- `id`：規範的 `AccountId`
- `metadata`：任意的帳戶中繼資料
- `label`：選用的穩定別名
- `uaid`：選用的通用帳戶 ID，供 Nexus 流程使用
- `opaque_ids`：與帳戶的 UAID 繫結的不透明識別碼

用於建立帳戶的交易酬載是 `NewAccount`。它帶有與已註冊帳戶相同的身分、中繼資料、標籤、UAID 與不透明 ID 欄位，以及選用的 `controller`。

`uaid` 是對規範 `AccountId` 的補充，而不是取代。當 Nexus 服務需要跨資料空間的穩定使用者或組織代稱、保護隱私的加入機制，或服務權能查閱時，請使用它。執行階段會維護 UAID 與帳戶一對一的索引，要求不透明識別碼必須透過 UAID 附加，並拒絕重複或互相衝突的不透明識別碼。Nexus 服務層的流程請參閱 [FHE 與 UAID](/zh-hant/blockchain/sora-nexus-services.md#fhe-and-uaid)。

## 帳戶控制者 {#account-controllers}

控制者定義帳戶如何授權操作。控制者有兩種：

| 控制者 | 簽署方式 |
| --- | --- |
| 單一金鑰 | 由一組金鑰對代表帳戶簽署。預設的用戶端設定使用 Ed25519。 |
| 多重簽章 | 由多把金鑰簽署。每把金鑰都有權重，且交易所需簽章的權重總和必須達到門檻。 |

帳戶 ID 是對控制者的承諾：一個能識別金鑰或政策、但不會透露其內容的固定長度值。單一金鑰帳戶首次簽署時，網路會記錄其金鑰。多重簽章帳戶則必須在註冊時聲明其政策。請參閱[多重簽章帳戶](/zh-hant/cookbook/multisig.md)。

用戶端設定將簽署授權主體與網路對等節點設定分開儲存：

```toml
[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key = "802620..."
```

金鑰格式請參閱[用戶端設定](/zh-hant/guide/configure/client-configuration.md)與[產生金鑰](/zh-hant/guide/security/generating-cryptographic-keys.md)。

帳戶也可以變更其控制方式：

- `AddSignatory`、`RemoveSignatory` 與 `SetAccountQuorum` 會變更多重簽章政策。這些指令由帳戶本身簽署。
- `SetAccountRecoveryPolicy` 會為擁有別名的帳戶指定守護人。如果擁有者遺失金鑰，達到足夠數量的守護人即可核准新的金鑰。變更會在一段等待期之後生效，帳戶可以在此期間取消變更。
- `SetAccountSigningKeyV1` 會加入第二把金鑰，該金鑰只簽署 API 請求，絕不簽署交易。網路必須先啟用此功能。

請參閱[指令參考](/zh-hant/reference/instructions.md#accounts-and-aliases)。

## 在 Taira 上試用 {#try-it-on-taira}

從公開的 Taira 測試網列出幾個規範帳戶 ID：

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

若要檢查帳戶資產，請從第一個呼叫的結果複製帳戶 ID，並先進行 URL 編碼，再放入路徑中。以下 Python 程式碼片段會對列出的第一個帳戶執行此操作：

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

這些都是公開讀取。建立或更新帳戶則是已簽署的交易，需要先依照[連線至 SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md)的說明，備妥由水龍頭提供資金的 Taira 設定。

## 註冊與權限 {#registration-and-permissions}

帳戶以通用的 [`Register` 與 `Unregister`](/zh-hant/blockchain/instructions.md#un-register) 指令註冊及取消註冊。預設情況下，任何已註冊的帳戶都可以註冊其他帳戶。

只有帳戶本身，或持有該帳戶 `CanUnregisterAccount` 的帳戶，才能將其取消註冊。帳戶無法支付移除自身的費用，因為移除操作也會帶走用於支付費用的餘額。請使用費用贊助者，或將 `CanUnregisterAccount` 授予其他帳戶，再由該帳戶送出指令。

Iroha 也可以在帳戶首次收到資產或 NFT 時建立該帳戶。這由鏈參數 `iroha:default_account_admission_policy` 控制：

| 設定 | 意義 | 預設值 |
| --- | --- | --- |
| `mode` | `ImplicitReceive` 會在首次收款時建立帳戶。`ExplicitOnly` 則要求註冊。 | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | 單筆交易能以此方式建立的帳戶數上限 | 16 |
| `max_implicit_creations_per_block` | 單一區塊能以此方式建立的帳戶數上限 | 無限制 |
| `implicit_creation_fee` | 以此方式建立每個帳戶的費用 | 無 |
| `min_initial_amounts` | 各資產定義的首次收款最低金額 | 無 |
| `default_role_on_create` | 新帳戶獲得的角色 | 無 |

註冊之後，帳戶可以：

- 簽署交易
- 持有資產與 NFT
- 擁有網域、資產定義、觸發器與合約
- 取得角色與權限權杖
- 儲存中繼資料
- 在相應功能啟用時，參與別名、更換金鑰、復原與 Nexus 身分流程

## 身分問題疑難排解 {#troubleshooting-identity-issues}

如果交易意外遭到拒絕，請確認：

- 用戶端公鑰與用於簽署的私鑰相符
- 帳戶存在：已註冊，或曾收到資產
- 授權主體具有該指令所需的權限
- 嚴格帳戶欄位使用規範的 I105 帳戶 ID，而易讀名稱則透過作用中的帳戶別名繫結來解析

另請參閱：

- [權限](/zh-hant/blockchain/permissions.md)
- [中繼資料](/zh-hant/blockchain/metadata.md)
- [用戶端設定](/zh-hant/guide/configure/client-configuration.md)
- [SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md)
