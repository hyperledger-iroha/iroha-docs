---
translation_locale: zh-hant
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[執行轉帳](/zh-hant/guide/tutorials/index.md#run-the-transfer)

`iroha-python` 是 Python SDK。您可以用它讀取帳本狀態、建構與簽署交易、等待最終性，以及串流事件。它需要 Python 3.10 或更新版本。應以與節點相同的原始碼修訂版建置，讓兩者使用相同的傳輸格式。

[快速入門](#quickstart)在本機網路上執行。後面的範例則以位於 `https://taira.sora.org` 的公開 Taira 為目標。即使是唯讀路由，也可能需要規範帳戶簽章或限定於確切網路的維運人員簽章；這些範例會另外標示。會變更狀態的範例是交易範本，送出之前需要真正的 Taira 授權主體、私鑰、具型別的費用支付意圖、足夠的測試網 XOR，以及目標路由所要求的認證。

依下列順序使用範例：

| 階段 | 能否對公開 Taira 執行？ | 所需條件 |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| 匿名讀取呼叫 | 可以 | 已安裝的 SDK wheel 與網路存取 |
| 經帳戶或維運人員身分驗證的讀取 | 僅限使用您自己已獲准入的身分 | 確切的 Taira `NetworkId` 與對應的帳戶或維運人員金鑰 |
| 本機簽署與指令建構器 | 在 `submit()` 之前沒有網路呼叫 | 原生擴充模組與您的金鑰資料 |
| 會變更狀態的交易與服務呼叫 | 僅限使用您自己已注資的帳戶 | 授權主體帳戶、私鑰、確切的 Taira `NetworkId`、具型別的費用意圖、費用資產餘額與路由權杖 |
| Connect 訊框編解碼器、密碼學與 GPU 輔助工具 | 僅限本機 | 原生擴充模組；GPU 輔助工具還需要支援 CUDA 的後端 |

## 安裝 {#install}

在 Iroha 儲存庫的根目錄中，以節點所執行的修訂版建置兩個 wheel。原生 wheel 需要固定版本的 Rust 工具鏈：

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

透過 WebSockets 串流還需要 `websocket-client` 套件，可由 `ws` 額外相依性安裝。確認原生匯出項目可以載入：

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

帳戶建構函式、精確 I105 剖析器、指令建構器、簽署、密碼學、SoraFS 原生輔助工具、GPU 輔助工具與 Connect 訊框編解碼器，都需要原生 wheel。帳戶驗證接受此發行版本的所有金鑰演算法與完整的加權多重簽章政策；它會拒絕前後帶有空白字元的輸入與格式錯誤的金鑰。缺少原生驗證時，會明確地失敗。獨立的 `iroha-torii-client` 套件可以在沒有原生 wheel 的情況下發出匿名 HTTP 請求，但其帳戶操作仍需要原生 wheel。

## 快速入門 {#quickstart}

此程式使用[準備本機網路](/zh-hant/guide/tutorials/index.md#prepare-a-local-network)中的變數。

### 連線 {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` 是帳戶 ID 作為位址前綴所帶的數字。在產生的本機網路上為 753，在 Taira 上為 369。

### 讀取 {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### 送出與確認 {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` 需要 HTTPS。此本機網路使用 HTTP，因此請透過 `charge_limits` 將手續費上限設為 1 XOR。使用 `draft.sign` 和 Ed25519 私鑰簽署含有此上限的交易。

`submit_transaction_envelope_and_wait` 會在交易成為 `Applied` 時回傳。送出之前應先儲存雜湊。如果連線中斷或等待逾時，請再次讀取狀態，而不要傳送新的交易：

```python
print(client.get_transaction_status(tx_hash))
```

### 串流事件 {#stream-events}

::: warning
此串流僅提供即時資料。它不會傳送開啟之前發生的事件，因此應在送出之前，先在另一個執行緒中開啟。
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### 處理錯誤 {#handle-errors}

| 例外狀況 | 意義 |
| --- | --- |
| `ToriiError` | Torii 拒絕了請求。讀取 `status`、`code`、`message` 與 `reject_code`。 |
| `ToriiQueryError`、`ListQueryError` | 集合查詢無效。 |
| `TransactionStatusError` | 交易遭到拒絕或已到期。讀取 `hash_hex` 與 `status`。 |
| `SseStreamError` | 事件串流因錯誤而結束。讀取 `code` 與 `dropped_messages`。 |

在已簽署的交易傳送之後才引發的錯誤，具有 `signed_transaction_hash_hex` 屬性。使用該屬性查詢結果。

## 共用設定 {#shared-setup}

會變更狀態的範本請使用此設定。送出之前，請將每個預留位置替換為您部署中的 Taira 授權主體、私鑰、權杖與資產或帳戶 ID。

`authority` 是簽署交易的帳戶，而 `private_key` 必須與其相符。這些範例從金鑰衍生帳戶 ID。交易會繫結至 Taira 衍生自創世區塊的確切 `NetworkId`；鏈 UUID 只是部署標籤，不是交易的識別依據。費用使用具型別的支付意圖與確切的即時報價，與應用程式中繼資料無關。下方的預留位置刻意設為無效，以免意外送出。

重設 Taira 會改變網路 ID。請將您的值與網路回報的值，以及維運人員公告的值進行比較：

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

`Instruction.*` 呼叫只會建構指令酬載。`submit()` 才是 SDK 取得即時費用報價、簽署與報價完全一致的酬載、將其傳送至 Torii 並等待狀態的時點。

## 費用與 gas {#fees-and-gas}

寫入交易需要具型別的 `FeePaymentIntent` 與已注資的費用資產餘額。在 Taira 上，公開水龍頭會提供測試網 XOR。Python SDK 會將固定且未簽署的酬載傳送至 Torii 以取得確切的費用報價，驗證該報價並未替換付款方或酬載，然後簽署已報價的意圖。不要將費用選擇放入交易中繼資料。

上方的 `submit()` 輔助函式以由授權主體付款的意圖開始，其費用限額刻意留空。`quote_and_sign()` 會在簽署之前，以即時報價填入這些限額：

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

傳送寫入操作之前，先確認授權主體帳戶擁有足夠的費用資產。資產 ID 因網路而異；以下是 Taira 上的 XOR：

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

確認即時報價以 `FEE_ASSET_DEFINITION` 收費；交易不會透過中繼資料選擇該資產。

應用程式中繼資料為選用，且不具任何與費用相關的語意：

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

如果您省略費用意圖、接受以非預期資產計價的報價、在取得報價後更改酬載，或以未注資的帳戶簽署，則不得送出該交易。

## 匿名讀取 Taira {#anonymous-taira-reads}

這些呼叫使用在目錄邊界上准入匿名讀取的 Taira 路由：

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

只有在請求設定 `include_total=True` 時，頁面才會有 `total`。

`/v1/time/status` 與每個 `/v1/sumeragi/*` 維運快照雖然不會變更狀態，仍需要限定於確切網路的維運人員簽章。若要取得匿名的節點狀態酬載，請使用 `request_json("GET", "/status")`；若要診斷共識或節點本機時鐘，請使用下方的維運設定。Connect 工作階段狀態是另一個協定路由，需要該工作階段的管理權杖。

## 指令建構器 {#instruction-builders}

SDK 為最常見的指令類別提供具型別的建構器。其他指令可以從 CLI 或其他 SDK [匯入](#json-escape-hatch)。下列程式碼片段是會變更帳本的交易範本。這些範本尚未送出至公開的 Taira 測試網，因為這需要簽署帳戶。

如果有具型別的輔助函式，應優先使用：它們會將 Python 值正規化，並在形式無效時及早失敗。只有在需要沒有 Python 輔助函式的指令變體時，才使用 `Instruction.from_json`。

| 指令類別 | Python 介面 |
| --- | --- |
| 註冊 | `register_account`、`register_asset_definition`、`register_dataspace_asset_definition`、`register_rwa`、`register_time_trigger`、`register_precommit_trigger`、`register_scheduled_contract_call`；`register_domain` 保留供創世區塊與啟動工具使用 |
| 取消註冊 | `unregister_trigger` |
| 鑄造與銷毀 | `mint_asset_quantity`、`burn_asset_quantity`、`mint_trigger_repetitions`、`burn_trigger_repetitions` |
| 移轉 | `transfer_asset_quantity`、`transfer_asset_batch`、`transfer_domain`、`transfer_asset_definition`、`transfer_nft`、`transfer_rwa`、`force_transfer_rwa` |
| 中繼資料與控制 | `set_account_key_value`、`remove_account_key_value`、`set_asset_transfer_availability`、`set_rwa_controls`、`set_rwa_key_value`、`remove_rwa_key_value` |
| 權限 | `grant_account_permission`、`revoke_account_permission` |
| RWA 生命週期 | `merge_rwas`、`redeem_rwa`、`freeze_rwa`、`unfreeze_rwa`、`hold_rwa`、`release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| 附買回與結算擴充 | `repo_initiate`、`repo_unwind`、`repo_margin_call`、`settlement_dvp`、`settlement_pvp` |
| 原生資產鎖定 | `open_asset_lock`、`drawdown_asset_lock`、`cancel_asset_lock`、`expire_asset_lock`，以及用戶端的 `*_and_wait` 輔助函式 |
| 條件式託管 | `open_conditional_escrow`、`attest_escrow_condition`、`expire_conditional_escrow`，以及用戶端的 `*_and_wait` 輔助函式 |
| 合約呼叫 | `TransactionDraft.add_contract_call` |
| 角色、NFT 註冊、參數與其他變體 | 搭配已編碼指令的 `Instruction.from_json` |

託管形式的條件式付款，請參閱[原生資產託管](/zh-hant/blockchain/escrow.md#python-asset-locks)。Python 有適用於一般資產鎖定與條件式託管的輔助函式，但沒有適用於市集託管的輔助函式。

### 先設定網域，再註冊帳戶與資產 {#set-up-domains-then-register-accounts-and-assets}

一般的網域建立會經由宣告式別名規劃器處理，以便一併檢查 SNS 租約、擁有者權能、報價保護值與網域狀態。使用您的 SDK 或開通服務，建立不含機密資訊的 `AliasSetupPlanRequestV1` 意圖，然後使用 `iroha app alias setup plan` 與 `iroha app alias setup apply`。在創世之後，預設執行器會拒絕 `Instruction.register_domain`。

網域設定計畫提交之後，註冊網域所擁有的物件。在 Taira 之類的共用網路上，請使用指派給您的網域與帳戶命名空間。

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

新的定義由交易的授權主體擁有。`balance_scope_policy` 為 `Global` 或 `DataspaceRestricted`。`mintable` 接受資料模型所允許的 `Infinitely`、`Once`、`Not` 或 `Limited(n)` 值。對於不受限制的數值資產，應省略 `scale`。

### 鑄造、銷毀與移轉資產 {#mint-burn-and-transfer-assets}

這些呼叫使用現有的資產 ID。先註冊資產定義，再為擁有該資產的帳戶建構具體的資產 ID：`<definition-id>#<account-id>`；若餘額限定於某個資料空間，則在其後加上 `#dataspace:<id>`。

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### 移轉擁有權 {#transfer-ownership}

擁有權移轉會改變網域、資產定義或 NFT 的控制者。請以目前的擁有者作為交易的授權主體。

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### 設定與移除中繼資料 {#set-and-remove-metadata}

中繼資料值必須可以序列化為 JSON。使用 `TransactionDraft` 時，`TransactionConfig` 中的授權主體會成為預設的目標帳戶。

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

高階的草稿輔助函式預設以交易的授權主體為目標：

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### 現實世界資產 {#real-world-assets}

預設執行器會拒絕 RWA 指令，因此這些範例需要執行器可准入這些指令的網路。請參閱[現實世界資產](/zh-hant/blockchain/rwas.md)。

RWA 輔助函式使用可序列化為 JSON 的酬載，存放資產專屬的中繼資料、來源資訊與控制者政策。`register_rwa` 不接受 `id` 或 `owner`：執行階段會產生 `RwaId`，而交易的授權主體會成為初始擁有者。

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

註冊交易提交之後，使用 `FindRwas`、`/v1/rwas`、RWA 事件或區塊瀏覽器路由組，找出所產生的 ID：

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

後續操作使用所產生的 `hash$domain` ID：

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

全額移轉可以變更現有批次的 `owned_by`。部分移轉與合併則會建立新產生的子批次。

### 觸發器 {#triggers}

當可執行內容是另一個指令序列時，請使用觸發器註冊輔助函式：

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` 只能執行呼叫式觸發器。對於時間觸發器與提交前觸發器，帳本會拒絕執行。Python 沒有可註冊呼叫式觸發器的輔助函式，因此請依照[觸發器範例](/zh-hant/cookbook/triggers.md)所示，使用 CLI 註冊。

Torii 沒有可列出已註冊觸發器的路由。節點維運人員可以使用[維運用戶端](#governance-runtime-and-admin-surfaces)讀取已完成執行的歷史記錄：

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` 為 `Success` 或 `Failure`。若要查詢已註冊的觸發器，請使用 CLI 或 Rust SDK。

### 附買回與結算指令 {#repo-and-settlement-instructions}

附買回與雙邊結算的輔助函式會附加領域專屬的指令變體，無須手動建構 Norito 酬載：

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

結算 ID 為 `<reference>$<account>`，其中的帳戶是該結算會扣款的帳戶之一。送出之前，其他每個遭扣款的帳戶都必須針對確切的條款，將 `CanExecuteSettlement` 權限授予授權主體。

### JSON 替代途徑 {#json-escape-hatch}

如果沒有可用的 Python 輔助函式，請使用其他工具建構指令，再將其匯入。`Instruction.from_json` 接受 CLI 使用 `--emit-instructions` 印出的編碼形式：一個 JSON 字串，其內容是已編碼指令的 Base64。對於 `Grant`、`Register` 或 `SetParameter`，它不接受手寫的 JSON 物件。

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` 接受以位元組表示的相同編碼指令。只能從您信任的工具匯入指令：編碼形式不會顯示指令的作用。

在交易邊界上應維持使用具型別的草稿路徑：它會保留確切的 `NetworkId`、費用支付意圖，以及先取得報價再簽署的不變條件。直接使用 `TransactionBuilder` 也需要相同的值，還必須明確驗證即時報價，因此它並不是應用程式程式碼的捷徑。

對於產生的或不透明的指令，在儲存測試資料之前，先透過 JSON 進行往返轉換：

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## 交易工作流程 {#transaction-workflows}

需要在簽署之前建構多個指令的應用程式，請使用 `TransactionDraft`。草稿可讓您將 `ttl_ms`、`nonce` 與中繼資料等交易層級設定集中在一處，然後只簽署一次：

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

匯出確定性的資訊清單，以供審查、稽核或交接給錢包：

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

當目標通道要求時，在簽署之前附上通道隱私證明：

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## 查詢 {#queries}

集合會回傳 dataclass，而不是原始的 JSON 字典。每個集合都有相同的方法：

| 方法 | 結果 |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | 一頁，包含 `items` 與 `next_cursor` |
| `iter(...)` | 逐頁取得所有相符的資料列 |
| `rows(select=, aggregate=, ...)` | 一頁 JSON 物件，包含選取或彙總的欄位 |
| `count(filter)` | 相符的資料列數量 |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

用戶端具有下列集合：`accounts`、`domains`、`asset_definitions`、`nfts`、`rwas`、`transactions`、`repo_agreements`、`subscription_plans`、`subscriptions`、`contract_activity` 與 `contract_events`。`transactions` 等歷史記錄集合的順序固定為由新到舊，並會拒絕 `sort` 與 `include_total`。

如果某個 Torii 端點沒有具型別的封裝器，請使用通用的請求輔助函式：

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

單一帳戶也有自己的集合。傳入規範的 I105 帳戶 ID：

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` 會列出持有某項資產的帳戶。

## 事件 {#events}

`stream_events` 會為每個事件回傳具型別的記錄，例如 `TransactionEvent`、`BlockEvent` 或 `ProofVerifiedEvent`。其他種類會以 `GenericEvent` 傳回。如果需要 SSE 事件名稱、id、重試提示與原始酬載，請傳入 `with_metadata=True`。規範的 `/v1/events/sse` 摘要流僅提供即時資料：它不會發出重放 ID，也不會保留重放日誌，因此這些輔助函式不提供游標或續傳引數。重新連線會開始新的訂閱，期間可能有缺漏；如果需要完整的帳本歷史記錄，請從已知高度使用 `/v1/blocks/stream`。

篩選條件可以使用 `tx_status`、`tx_hash`、`tx_block_height`、`tx_lane_id`、`tx_dataspace_id`、`block_status`、`block_height`、`proof_backend`、`proof_call_hash` 與 `proof_envelope_hash` 欄位。觸發器事件沒有篩選條件。這些範例會等待即時事件，因此應對已啟用串流且有活動的節點執行。

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## 金鑰與位址 {#keys-and-addresses}

對於編譯至原生擴充模組中的每種簽章演算法，此 SDK 都提供本機簽署輔助函式。這些輔助函式不會呼叫 Taira，但需要原生擴充模組：

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`、`derive_keypair_from_seed()` 與 `AccountAddress.from_account()` 會使用 ML-DSA-65（`ml-dsa`），除非您指定其他演算法。`draft.quote_and_sign()` 與 `draft.sign()` 只接受 Ed25519 金鑰。

使用 `supported_crypto_algorithms()` 查看您的 wheel 支援哪些演算法。通用輔助函式使用規範的演算法標籤；當 Ed25519、secp256k1、ML-DSA、GOST、BLS 與 SM2 已編譯在內時，可用於這些演算法：

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### 中國 SM 密碼學 {#chinese-sm-cryptography}

Python SDK 同時提供通用的 SM2 輔助函式與 SM2 專屬的便利輔助函式。請使用節點的能力公告，選取目標網路預期的 SM2 區分識別碼：

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` 表示節點目前的政策是否接受 SM 系列演算法。同一份公告也包含 SM 雜湊政策與加速狀態，有助於決定是否啟用 SM2 專屬流程：

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

對於已部署的節點，應以已驗證真實性的能力酬載為準。除非 `crypto.sm.enabled` 為 true，且所公告的簽署政策准入該交易，否則不要送出以 SM2 簽署的交易。

### GOST 與後量子金鑰 {#gost-and-post-quantum-keys}

對 GOST R 34.10-2012 參數集與 ML-DSA（`ml-dsa`）後量子簽章，請使用通用的密碼學 API。同一個金鑰對物件可處理簽署、驗證與 multihash 匯出：

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

應以節點已驗證真實性且具型別的能力公告，決定是否啟用 GOST 與後量子流程：

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

如果節點沒有公告支援您所需的演算法，該金鑰只能用於本機或離線工作流程。不要將以該演算法簽署的交易送出至該節點。

## 依設定建立用戶端 {#config-aware-client-creation}

當應用程式從檔案讀取節點設定，但仍需要環境專屬或測試專屬的覆寫值時，請使用 `resolve_torii_client_config`：

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## 訂閱 {#subscriptions}

訂閱的讀取功能與草稿建構器，繼承自 `iroha_python.ToriiClient` 所使用的共用 Torii 用戶端。每項變更都須以繫結請求本文的規範帳戶簽章准入，並回傳未簽署的草稿。Torii 絕不接受私鑰，也不會為您送出草稿。

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

對於方案或用量草稿，請將確切的酬載與待簽署訊息交給對應帳戶的本機錢包，在錢包中確認所請求的操作，組成已簽署的交易，然後透過一般交易管線送出。Python SDK 會驗證待簽署訊息是否為所回傳酬載的規範雜湊，但在簽署之前解碼並核准交易，仍是錢包的責任。對於其他草稿，Python SDK 沒有可將其 `tx_instructions` 加入交易的輔助函式。

## 連線 {#connect-1}

在本機建構並剖析 Connect URI。Connect 身分會將 SID 繫結至確切的 `NetworkId`、應用程式公鑰與 nonce：

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

只有在目標節點公開 Connect 時，才註冊該份完全相同的預覽。建立工作階段會回傳四個角色專屬的持有人權杖。各工作階段的狀態路由需要管理權杖；彙總狀態則是維運人員路由。

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

錢包會以帶有 ML-KEM-768 密文的 `ConnectControlApprove` 訊框回應。首先驗證錢包的簽章。接著使用預覽的私鑰復原工作階段金鑰，並以具狀態的工作階段加密訊息：

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## 治理、執行階段與管理介面 {#governance-runtime-and-admin-surfaces}

治理讀取需要帳戶身分驗證。使用[共用設定](#shared-setup)中的授權主體與金鑰對，將每個輔助函式呼叫繫結至 Taira 衍生自創世區塊的確切 `NetworkId`：

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

為維運讀取建立獨立的用戶端。在執行階段載入允許清單中的維運人員金鑰，並將其繫結至 Taira 的確切 `NetworkId`；持有人權杖與 `x-api-token` 不能取代此簽章：

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

網路透過由 SORA 議會排期的變更集來變更其執行階段。用戶端使用其 `OperatorSigningContext` 對這些操作員請求簽名。列出和發布呼叫回傳報告。提議、取消和證明呼叫只會起草指令：請在單獨的交易中簽名並提交回傳的 `tx_instructions`。

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

維運人員簽章不會授予任何鏈上權限。提交提案的帳戶需要 `CanProposeRuntimeChangeSet`。節點只會鑑證其發行版本所執行的後繼選用內容，而且只有在其金鑰為委員會成員時才會這樣做。沒有用於啟用的呼叫：網路會自行啟用已核准的變更集。通知期、背書與啟用規則，請參閱[變更集的各階段](/zh-hant/blockchain/governance.md#stages-of-a-change-set)。

## 狀態、共識與網路遙測 {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## SoraFS、UAID 與 Kaigi 輔助工具 {#sorafs-uaid-and-kaigi-helpers}

當目標節點提供相應的 SORA Nexus 端點時，即可使用這些輔助工具。空清單也是有效回應：公開 Taira 可能已啟用路由，但沒有範例清單或 UAID 對應的資料。

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Norito RPC 與 GPU 輔助工具 {#norito-rpc-and-gpu-helpers}

如果您已經有 Norito 位元組，並需要呼叫二進位的 Torii 端點，請使用 `NoritoRpcClient`。此範例需要先前交易範本所產生的已簽署封套：

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

後端無法使用時，CUDA 輔助函式會回傳 `None`，因此應用程式可以改用純量實作：

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## 目前涵蓋範圍 {#current-coverage}

Python SDK 包含下列用途的輔助函式：

- Torii 送出、狀態、查詢與管理流程
- 適用於常見 ISI 與領域專屬擴充的具型別指令建構器
- 交易草稿、資訊清單、簽署與已簽署交易封套的工作流程
- 即時事件串流與具型別的篩選器；已提交區塊串流可提供完整的歷史記錄
- 讀取訂閱與未簽署的訂閱草稿
- 私密通話與具型別 Kaigi 通話的建構器；請參閱 [Kaigi](/zh-hant/guide/tutorials/kaigi.md)
- 帳戶位址、適用於所有演算法的簽署輔助函式、multihash 往返轉換、SM2、GOST、ML-DSA、BLS 與機密金鑰處理
- Connect URI、工作階段、訊框、加密輔助函式與登錄庫管理
- 當節點提供相應功能時，用於治理、執行階段升級、Sumeragi、節點管理、SoraFS、UAID 和 Kaigi 端點的封裝器

它沒有 Kagemusha 離線現金錢包，沒有市集託管的建構器，也沒有以 Ed25519 以外的金鑰取得報價並簽署的輔助函式。

## 上游參考資料 {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

對於固定的工作區修訂版，這些檔案是 Python 介面的事實依據。
