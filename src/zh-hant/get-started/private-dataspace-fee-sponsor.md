---
translation_locale: zh-hant
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 為私有資料空間贊助費用 {#sponsor-fees-for-a-private-dataspace}

費用贊助讓使用者不必持有 XOR 即可送出交易。交易仍由使用者簽署。已簽署的費用區段會指明贊助方案，而帳本會從贊助者存入該方案的餘額中扣除費用。

贊助方案是由單一帳戶擁有的鏈上記錄。它包含：

1. 修訂版，也就是一組固定的規則與支出限制
2. 金庫，也就是專門為此方案預留的餘額
3. 已加入的使用者，他們可以將費用記在此方案上

用戶端選擇一個確切的方案與修訂版：

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

如果贊助者無法付款，交易會遭到拒絕。帳本絕不會改向使用者收費。

本頁介紹兩種常見模式：

- **使用者免費寫入**：贊助者支付 XOR，使用者無需支付任何費用。
- **以本地代幣支付費用**：使用者以應用程式代幣付款給贊助者，贊助者則以 XOR 向網路付費。

::: warning 費用贊助僅適用於全域帳本
執行自有帳本根的私有資料空間仍然接入 SORA Nexus，但會自行設定費用貨幣，該貨幣只存在於該資料空間內，而且會拒絕贊助方案。其使用者必須持有該貨幣。
:::

請先在 Taira 或私有測試網路中演練贊助流程。新增私有資料空間屬於 SORA Nexus 上維運與治理層面的變更，無法透過用戶端設定建立。

## 範例值 {#example-values}

以下命令使用這些預留位置：

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

請使用規範的 I105 帳戶 ID，除非您的部署已為相同帳戶設定作用中的帳戶別名。

## 1. 準備資料空間 {#_1-prepare-the-dataspace}

請先完成[連線至 SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace)中說明的私有資料空間目錄與路由工作。供維運人員使用的設定片段如下：

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

通道分為 `public` 或 `restricted`。資料空間 ID 衍生自 `manifest_hash`。路由規則會比對一個確切的帳戶、一個指令名稱，或同時比對兩者。

資料空間目錄項目不會建立獨立簽署的根。擁有自己的根的資料空間仍然接入 SORA Nexus，但有自己的已提交費用貨幣與政策；公開贊助金庫不能授權支付該私有根的費用。設計贊助機制前，請先確立執行根。

在開始處理使用者交易之前，請確認：

- 私有通道出現在節點的 `/status` 回應中
- 使用者帳戶已透過您的私有開通流程獲得准入
- 贊助者帳戶已存在
- 網路的費用政策已指名贊助保管帳戶（步驟 5）

## 2. 在資料空間中註冊資產 {#_2-register-assets-in-the-dataspace}

在將資產定義接入應用程式邏輯之前，請先註冊使用者將在私有資料空間中持有的資產定義。針對以本地代幣支付費用的模式，本教學使用 `usage#billing.team`：

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

首先設定擁有該資產命名空間的網域與 SNS 租約。為 `$BILLING_DOMAIN` 建立不含機密資訊的 `AliasSetupPlanRequestV1` 意圖，其中包含 `team` 資料空間的數字 ID、規範擁有者、租期，以及目前的報價保護值：

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

然後註冊資產定義。規範的 `--id` 是網路層級的資產定義 ID。別名則是開發者與終端使用者在資料空間程式碼中應使用的名稱：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

在開通期間，為使用者鑄造或移轉本地代幣：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

檢查使用者的餘額：

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

資料空間中的應用程式資產也採用相同模式。為每種代幣註冊一個資產定義，各自指定一個資料空間別名，並在 SDK 程式碼中引用該別名，而不要將規範的資產定義 ID 寫死在程式碼中。

## 3. 註冊使用者別名 {#_3-register-user-aliases}

帳戶仍然使用規範的 I105 帳戶 ID。面向使用者的名稱是帳戶別名，而別名應是不含敏感資訊的名稱，例如 `alice@team` 或 `alice@members.team`。請勿使用電話號碼或電子郵件地址作為別名，這類資訊應透過下一節的私密識別碼流程處理。

別名設定使用與網域設定相同的宣告式規劃器。請讓 SDK 或開通服務建立不含機密資訊的 `AliasSetupPlanRequestV1` 意圖，其帳戶別名項目以 `$USER` 為目標、選擇主要角色、固定資料空間的數字 ID，並帶有目前的租約報價保護值。然後將其作為一筆原子交易進行規劃並套用：

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

如果使用者不應支付 XOR，請使用經核准且支援贊助者的開通服務，來建構並送出設定交易。請勿將取得租約與繫結別名拆成各自獨立的應用程式交易。

繫結別名之後，從 CLI 進行確認：

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

建立新帳戶時，建議使用開通服務，以穩定的 `uaid` 建構 `NewAccount`，並視需要加上初始 `label`。單純的 `account register --id` 命令只會註冊規範帳戶 ID。

## 4. 將電話號碼與電子郵件地址保密 {#_4-keep-phone-numbers-and-email-addresses-private}

帳戶別名是公開的名稱，不得包含私人電話號碼或電子郵件地址。請勿讓私人聯絡資料出現在交易中繼資料、日誌與世界狀態中。

如果必須能以電話號碼或電子郵件地址找到使用者，請使用 [RAM-LFE 識別碼宣告](/zh-hant/blockchain/ram-lfe.md#claim-an-identifier)。它只會在帳本上儲存不透明的識別碼，但政策擁有者與提供服務的節點會看到原始值。目前無法使用針對加密輸入的宣告。費用贊助並不依賴此步驟。

## 5. 檢查費用政策 {#_5-check-the-fee-policy}

費用屬於鏈上狀態，而不是節點設定。創世區塊會設定一個名為 `root_fees_v1` 的自訂參數：

| 欄位 | 意義 |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | 費用貨幣。在全域帳本上，這是該網路的 XOR |
| `fee_sink_account_id` | 接收以移轉方式處理（而非銷毀）之費用的帳戶 |
| `sponsor_vault_custody_account_id` | 持有所有贊助方案餘額的帳戶 |
| `successful_claim_fee_exempt_authorities` | 成功執行公開 XOR 領取時無須支付費用的帳戶 |
| `base_fee` | 每筆一般交易的收費 |
| `per_byte_fee` | 已簽署交易每個位元組的收費 |
| `per_instruction_fee` | 每個原生指令的收費 |
| `per_gas_unit_fee` | 每單位實測執行 gas 的收費 |

SORA Nexus 創世範本將 `per_instruction_fee` 設為 `0.001`，將 `per_gas_unit_fee` 設為 `0.00005`，另外兩項費率則設為 `0`。治理程序可以變更費率與費用接收帳戶；變更自下一個區塊起適用。費用貨幣與贊助保管帳戶在創世之後即無法變更。

網路費用會被銷毀。成功的交易會為其實際執行的工作付費，且絕不超過其簽署的上限。在執行期間遭到拒絕的交易，也會為其已執行的工作付費。在准入階段遭到拒絕的交易則不需付費。

## 6. 建立贊助者並存入資金 {#_6-create-and-fund-the-sponsor}

視需要產生贊助者金鑰對：

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

將公鑰轉換為您的網路所使用的帳戶格式：

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

透過您的私有開通流程註冊贊助者帳戶：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

從國庫、領取帳戶或其他已有資金的帳戶，將 XOR 傳送給贊助者：

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

贊助金庫的資產必須採用 `Global` 餘額政策。只為贊助者的一般帳戶注資，不會為隔離的方案金庫注資；一個方案也不能動用另一個方案的餘額。

在 Taira 上演練時，請依照[在 Taira 上取得測試網 XOR](/zh-hant/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) 的說明使用公開水龍頭。

### 撰寫修訂版 {#write-the-revision}

將規則與限制儲存為 `revision.json`。此修訂版會為應用程式代幣的移轉與日誌訊息付費，且僅限已加入的使用者：

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- 規則會列出確切的操作。沒有萬用字元，而且相符的拒絕規則優先於允許規則。選取器也可以指名已部署的合約及其程式碼雜湊與進入點、確切的 IVM 程式雜湊，或多重簽章操作。
- `per_transaction` 是單筆交易的費用上限。其他限制分別適用於一個區塊、整個方案，以及單一使用者在長度為 `epoch_length_blocks` 的一個紀元內的用量。四項限制都必須大於零。
- `reserve_floor` 是費用贊助不得動用的餘額。
- 修訂版無法編輯。若要變更規則或限制，請預備修訂版 2。

### 建立方案、存入資金並啟用 {#create-fund-and-activate-the-program}

贊助者依下列順序簽署這五個指令。CLI 沒有專用命令，因此此範例使用 Python SDK：

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` 是唯一能接收金庫提領款項的帳戶。它必須已註冊，且之後無法變更。`activate_at_height` 是修訂版最早可以生效的區塊。除非方案至少有一個已加入的使用者，或是資料空間的預設方案，且其金庫至少持有 `reserve_floor` 加上 `per_transaction` 的金額，否則啟用會遭到拒絕。

贊助者可以委派這項工作。`CanManageFeeSponsorProgram` 允許其他帳戶管理單一贊助者的所有方案。`CanEnrollFeeSponsorProgram` 允許帳戶在單一方案中加入及移除使用者。只有贊助者本身可以提領。

## 7. 將使用者加入方案 {#_7-enroll-a-user}

將其他每個使用者帳戶加入方案，例如從您的開通服務執行：

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

您可以在帳戶存在之前就將其帳戶 ID 加入方案。之後，只要規則允許該指令，該帳戶的第一筆受贊助交易就能註冊該帳戶。加入方案並不會授予執行任何指令的權限。

若要涵蓋所有交易路由至您資料空間的使用者，請將修訂版的資格模式設為 `enrolled_or_route_default`，並請維運人員在資料空間目錄中指名該方案：

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

拒絕規則優先於允許規則。資料空間的 `fee_sponsor_program_id` 只有在目前有效修訂版允許時，才會授予路由預設資格；交易仍須明確指定確切的方案與修訂版。啟用可能延後，直到前一修訂版尚未結清的配置額度到期。

對於開通服務，請在日誌中記錄：

- 使用者帳戶
- 贊助方案與修訂版
- 資料空間或應用程式
- 核准單或治理決策

## 8. 送出受贊助的交易 {#_8-submit-a-sponsored-transaction}

以全域費用選項選擇方案：

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

每次送出都遵循相同的步驟。CLI 與各 SDK 輔助工具會替您完成：

1. 以方案與修訂版建構確切的未簽署交易。
2. 以使用者的金鑰簽署 `POST /v1/fees/quote`。節點會回應各項收費、方案的剩餘額度，以及每項收費的上限。
3. 將這些上限放入交易，簽署後送出。

報價不會預留款項。節點在准入交易時會再次檢查，然後預留已簽署的上限金額，直到區塊最終確認為止。

| SDK | 選擇贊助者 | 取得報價並簽署 | 讀取方案 |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

請勿將費用設定放入交易中繼資料。`fee_sponsor`、`gas_asset_id` 與 `gas_limit` 等鍵會遭到拒絕。

## 模式 1：使用者不支付費用 {#pattern-1-users-pay-no-fees}

當應用程式或維運人員承擔所有網路費用時，請使用此模式。

開發者檢查清單：

1. 使用者的一般交易酬載維持不變。
2. 選擇贊助方案與修訂版作為費用支付者。
3. 取得報價，然後以使用者身分簽署。
4. 透過私有資料空間的路由送出。

使用者帳戶不需要 XOR 餘額。方案的金庫必須在 `reserve_floor` 之上保有足夠的 XOR，以支付費用。

## 模式 2：使用者以本地代幣支付 {#pattern-2-users-pay-a-local-token}

當使用者不應持有 XOR，但資料空間仍需要收取內部應用程式費用、扣除點數或使用配額代幣時，請使用此模式。

在此模式中，本地代幣是應用程式付款，而不是網路費用資產。贊助者仍以 XOR 支付網路費用。

例如，在私有資料空間中使用本地代幣：

```text
usage#billing.team
```

在開通、續訂或分配配額時，為使用者存入 `usage#billing.team`。然後讓使用者交易具有原子性：

1. 將本地代幣從使用者移轉給贊助者
2. 執行所請求的應用程式操作
3. 選擇贊助方案，由贊助者支付 XOR

最精簡的 CLI 冒煙測試，就是一筆以 XOR 贊助費用的本地代幣移轉：

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

在實際的應用程式中，請勿將本地代幣付款作為另一筆只求盡力而為的交易送出。請建構一筆同時包含付款與業務指令的已簽署交易，或提供一個合約進入點，先收取本地代幣，再套用業務操作。

將換算政策保留在您的應用程式或合約中：

- 哪項操作需要多少單位的本地代幣
- 本地代幣的流入量如何對應到贊助者 XOR 的補充
- 使用者餘額過低時如何處理
- 方案的金庫或預算用盡時會發生什麼情況

交易中的每個指令都必須符合方案修訂版的某條允許規則，包括代幣移轉。

## 偵錯失敗的受贊助交易 {#debug-failed-sponsored-transactions}

拒絕回應會附上穩定的代碼、重試是否有幫助、帳本高度，以及方案與修訂版：

| 代碼 | 檢查項目 |
| --- | --- |
| `program_not_found`、`revision_not_found` | 請求中的方案 ID 或修訂版編號。 |
| `program_not_active`、`revision_not_active` | 方案處於預備、暫停或關閉中的狀態，或目前啟用的是另一個修訂版。 |
| `beneficiary_not_eligible` | 使用者尚未加入方案，且該路由沒有相符的預設方案。 |
| `operation_not_allowed`、`operation_denied` | 某個指令沒有相符的允許規則，或符合某條拒絕規則。 |
| `fee_asset_not_covered` | 修訂版沒有該費用貨幣的預算。 |
| `program_transaction_limit_exceeded` | 費用高於 `per_transaction`。 |
| `program_block_budget_exhausted` | 等待下一個區塊。 |
| `program_epoch_budget_exhausted`、`beneficiary_epoch_budget_exhausted` | 等待下一個紀元，或啟用限制較高的修訂版。 |
| `vault_insufficient` | 為方案存入資金。餘額必須保持在 `reserve_floor` 之上。 |
| `invalid_gas_limit`, `signed_limit_exceeded` | 將 gas 上限與簽署的最高額度對照最新報價。 |
| `invalid_program_configuration` | 資料空間執行自有的帳本根，或方案記錄無效。 |

調查結果不明確的提交時，請保留原始交易雜湊及費用拒絕詳情。建立替代交易之前，先確認原交易的狀態。

偵錯模式 2 時，還要檢查贊助者用於補充金庫的可用 XOR，以及使用者的代幣餘額：

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## 維運贊助者帳戶 {#operate-the-sponsor}

將贊助者視為國庫帳戶：

- 為測試網、預備環境與主網使用各自獨立的贊助者金鑰
- 在金庫餘額降至 `reserve_floor` 之前發出警示
- 依照實測流量設定限制，並將 `per_beneficiary_epoch` 設得較低
- 在您的應用程式或閘道中，對受贊助的寫入套用速率限制
- 使用者離開資料空間時，將其移出方案
- 核對使用者交易雜湊、本地代幣付款，以及每筆交易結果中的費用收據

以 `UnenrollFeeSponsorBeneficiary` 停止贊助單一使用者。以 `PauseFeeSponsorProgram` 停止整個方案：

| 指令 | 效果 |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | 拒絕新的費用贊助。金庫可以提領 |
| `BeginCloseFeeSponsorProgram` | 開始關閉已暫停的方案 |
| `WithdrawFeeSponsorProgram` | 將已暫停或關閉中方案的金庫餘額傳送至撥付帳戶 |
| `CloseFeeSponsorProgram` | 永久關閉方案。其名稱無法再次使用 |

Python SDK 為每個指令都提供建構函式，例如 `Instruction.pause_fee_sponsor_program`。

## 相關頁面 {#related-pages}

- [連線至 SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md)
- [透過 CLI 操作 Iroha 3](/zh-hant/get-started/operate-iroha-via-cli.md)
- [資產](/zh-hant/blockchain/assets.md)
- [權限](/zh-hant/blockchain/permissions.md)
- [權限權杖](/zh-hant/reference/permissions.md)
- [費用政策、方案生命週期與報價協定](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [具型別的贊助方案指令](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
