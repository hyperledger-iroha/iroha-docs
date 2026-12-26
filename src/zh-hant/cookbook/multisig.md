---
translation_locale: zh-hant
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 加權多重簽章 {#weighted-multisig}

## 成果 {#outcome}

建立一個由數人共同控制的帳戶。您將在本機網路上註冊一個由三位成員組成的加權多重簽章帳戶、提出一項中繼資料變更、以達到法定人數所需的權重核准該變更，並在多重簽章帳戶的狀態中驗證結果。

## 先決條件 {#prerequisites}

- [啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 中產生的本機網路（包含 `./localnet/client.toml`），以及 `iroha` 與 `kagami` 二進位檔。
- `jq` 與 `openssl`。

為每位成員建立一個用戶端。提案或核准的每位成員都須支付自己的交易費用，因此應為 A 與 C 注資。該筆移轉也會註冊每個帳戶：

```bash
CONFIG=./localnet/client.toml
SIGNERS=./localnet/signers

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir "$SIGNERS" --names signer-a,signer-b,signer-c

member_key() { awk -F'"' '/^public_key/ {print $2}' "$SIGNERS/$1.toml"; }
KEY_A="$(member_key signer-a)"
KEY_B="$(member_key signer-b)"
KEY_C="$(member_key signer-c)"

FUNDER="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")")"
for KEY in "$KEY_A" "$KEY_C"; do
  iroha --config "$CONFIG" --fee-payer authority \
    ledger asset transfer --definition-alias xor#universal \
    --account "$FUNDER" \
    --to "$(iroha tools address convert --network-prefix 753 "$KEY")" \
    --quantity 100
done
```

## 步驟 {#steps}

### 1. 註冊加權政策 {#_1-register-a-weighted-policy}

政策會列出成員公鑰、各成員的權重，以及法定人數。簽署成員 C 的權重為 2；A 與 B 的權重各為 1。因此，法定人數為 3 時，需要 C 再加上 A 或 B 其中之一。

```bash
iroha --config "$CONFIG" --output-format text --fee-payer authority \
  ledger multisig register \
  --signatories "$KEY_A" "$KEY_B" "$KEY_C" \
  --weights 1 1 2 \
  --quorum 3 \
  --transaction-ttl 1h |
  tee multisig-register.txt

MULTISIG_ACCOUNT="$(sed -n 's/^multisig account id: //p' multisig-register.txt)"
test -n "$MULTISIG_ACCOUNT"
```

帳戶 ID 衍生自政策，因此相同的金鑰、權重與法定人數一律會得到相同的帳戶。沒有控制者私鑰：多重簽章的權限只來自獲核准的提案。尚無帳戶的成員會獲得一個帳戶。`--transaction-ttl` 限制提案可收集核准的時間長度；預設為一小時。

### 2. 建構一個指令但不送出 {#_2-build-one-instruction-without-submitting-it}

全域的 `--emit-instructions` 開關會將指令陣列印到標準輸出。它不會送出交易，因此不會花費任何費用。該值必須是[規範 JSON](/zh-hant/blockchain/metadata.md#json-input-for-the-cli)，因此命令不會在其後傳送換行。

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. 以簽署者 A 的身分提案 {#_3-propose-as-signer-a}

提案者會自動貢獻自己的權重。nonce 用來識別此提案：應予保留，若必須重試，則使用相同的值。

```bash
NONCE="$(openssl rand -hex 32)"

iroha --config "$SIGNERS/signer-a.toml" \
  --output-format text \
  --fee-payer authority \
  ledger multisig propose \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-nonce "$NONCE" \
  < multisig-instructions.json |
  tee multisig-propose.txt

PROPOSAL_ID="$(sed -n 's/^proposal_id: //p' multisig-propose.txt)"
INSTRUCTIONS_HASH="$(sed -n 's/^instructions_hash: //p' multisig-propose.txt)"
test -n "$PROPOSAL_ID" && test -n "$INSTRUCTIONS_HASH"
```

核准時須指明兩個值：`proposal_id` 用來選擇提案，而 `instructions_hash` 則以密碼學方式繫結提案的確切內容。此處需要文字輸出，因為 JSON 收據不包含這兩個值。

列出待處理的提案，並在核准之前檢查其內容：

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. 以簽署者 C 的身分核准 {#_4-approve-as-signer-c}

A 的權重 1 加上 C 的權重 2，達到法定人數 3，並以多重簽章帳戶的身分執行所提議的指令。

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. 使用 Rust 執行相同的操作 {#_5-do-the-same-from-rust}

其中 `registrar`、`signer_a_client` 與 `signer_c_client` 是 `iroha::blocking::Client` 值，而 `key_a`、`key_b` 與 `key_c` 是各成員的 `PublicKey` 值：

```rust
use std::num::NonZeroU64;
use iroha::{
    data_model::{
        account::{MultisigMember, MultisigPolicy},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::isi::multisig::{
        MultisigApprove, MultisigProposalId, MultisigProposalNonce, MultisigPropose,
        MultisigRegister, MultisigSpec,
    },
};

let fee = FeePaymentIntent::authority(Vec::new(), None);
let policy = MultisigPolicy::new(
    3,
    vec![
        MultisigMember::new(key_a, 1)?,
        MultisigMember::new(key_b, 1)?,
        MultisigMember::new(key_c, 2)?,
    ],
)?;
let multisig_account = AccountId::new_multisig(policy.clone());
let spec = MultisigSpec::new(policy, NonZeroU64::new(3_600_000).unwrap());
registrar.submit::<InstructionBox>(
    MultisigRegister::with_account(
        multisig_account.clone(),
        None,
        spec,
    )
    .into(),
    fee.clone(),
)?;

let instructions = vec![SetKeyValue::account(
    multisig_account.clone(),
    "cookbook_quorum".parse()?,
    Json::from("approved"),
)
.into()];
let instructions_hash = HashOf::new(&instructions);
let nonce = MultisigProposalNonce::new(nonce_bytes)?;
let proposal_id = MultisigProposalId::derive(
    signer_a_client.client().network_id(),
    &multisig_account,
    &nonce,
);
signer_a_client.submit::<InstructionBox>(
    MultisigPropose::new(multisig_account.clone(), nonce, instructions, None).into(),
    fee.clone(),
)?;
signer_c_client.submit::<InstructionBox>(
    MultisigApprove::new(multisig_account, proposal_id, instructions_hash).into(),
    fee,
)?;
```

`nonce_bytes` 是非零的隨機 `[u8; 32]`。如果帳戶 ID 與政策不符，註冊會遭到拒絕。

## 驗證 {#verify}

讀取產生的狀態，並確認提案已不再處於待處理狀態：

```bash
iroha --config "$CONFIG" account meta get \
  --id "$MULTISIG_ACCOUNT" \
  --key cookbook_quorum

iroha --config "$SIGNERS/signer-a.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"

iroha --config "$CONFIG" ledger multisig inspect \
  --account "$MULTISIG_ACCOUNT" \
  --json |
  jq '{threshold, total_weight, weights: [.members[].weight]}'
```

中繼資料值必須為 `"approved"`，提案不得出現在清單中，而且所檢視的政策必須顯示門檻為 `3`、總權重為 `4`。

## 疑難排解 {#troubleshooting}

- `not qualified to propose multisig` 或 `not qualified to approve multisig` 表示該用戶端的金鑰不是政策的成員。
- `multisig occurrence already reserved` 表示使用此 nonce 的提案已到達帳本。使用新的 nonce 建立另一個提案之前，應先查找該提案。
- 如果多重簽章帳戶缺少執行所提議指令的權限，最後一次核准可能會遭到拒絕。請將授權授予多重簽章帳戶，而不只是授予其個別簽署者，然後讓尚未核准的簽署者重試。
- 找不到待處理的提案，可能表示已達到法定人數、TTL 已到期，或選擇了錯誤的帳戶。再次提案之前，先查詢產生的狀態。
- 重複核准不會增加權重。每個已註冊的簽署成員最多只能貢獻一次其所設定的權重。
- 若要撤回提案，請以提案的 ID 與雜湊以及新的 nonce 執行 `ledger multisig cancel`。取消本身也是一項提案，需要相同的法定人數。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的多重簽章整合測試](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [固定提交中的多重簽章資料模型](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [固定提交中的 CLI 多重簽章實作](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [交易](/zh-hant/blockchain/transactions.md)
- [權限與角色](./permissions-and-roles.md)
