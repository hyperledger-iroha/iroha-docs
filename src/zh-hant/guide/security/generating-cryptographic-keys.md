---
translation_locale: zh-hant
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 產生密碼學金鑰 {#generating-cryptographic-keys}

使用 `kagami keys` 為 Iroha 3 產生用戶端、對等節點與驗證節點的金鑰材料。若要準備完整的節點，請改用 `kagami node init`。它會建立驗證節點金鑰、傳輸金鑰與串流金鑰，以及一份初始設定。請參閱[網路部署金鑰](/zh-hant/guide/configure/keys-for-network-deployment.md)。

## 基本用法 {#basic-usage}

在簽出的 Iroha 原始碼中執行：

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

上層目錄必須已經存在，而目標目錄不得存在。Kagami 建立該目錄時，會設定為只有您可以開啟。`kagami` 會以模式 `0600` 寫入 `public.key` 與 `private.key`，且不會印出金鑰材料。若使用 `--pop`，還會寫入 `pop.hex`。

在 Kagami 無法強制執行這些僅限擁有者的檔案系統規則的平台上，`--out-dir` 一律拒絕執行。私鑰檔案是未加密的匯出檔，而不是硬體簽署裝置，也不是不可匯出的正式環境簽署者。請將其匯入經核准的保管範圍，並依照部署的程序移除匯出檔。

## 演算法 {#algorithms}

若未指定 `--algorithm`，Kagami 會建立 ML-DSA-65 金鑰。最常見的選擇如下：

| `--algorithm` | 名稱 | 用途 |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | 必須能抵抗量子電腦攻擊的帳戶與驗證節點。金鑰與簽章會大上許多 |
| `ed25519` | Ed25519 | 用戶端帳戶，以及每個節點的傳輸與串流身分 |
| `secp256k1` | secp256k1 | 需要此曲線的用戶端帳戶，例如為了沿用現有錢包 |
| `bls_normal` | BLS-normal | 驗證節點。這是 `kagami node init` 的預設值 |

Kagami 也提供 `ml-dsa-87`、`aigis-sig2-sm3`、`bls_small` 與 GOST R 34.10-2012 參數集。它不會產生 SM2 金鑰。

金鑰只能在允許其演算法的網路上使用。帳戶可用的演算法清單是鏈上參數 `crypto_admission_policy_v1`，在創世區塊中設定。您可以從任何節點讀取該參數。回應會在 `allowed_signing` 中列出這些演算法：

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

使用以下命令檢查您的建置版本所支援的確切演算法：

```bash
cargo run --bin kagami -- keys --help
```

## 確定性的開發金鑰 {#deterministic-development-keys}

若要取得可重現的測試資料，請傳入以 64 個十六進位字元編碼的 32 位元組種子。可以選擇加上 `0x` 前綴：

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

種子屬於私鑰資料。確定性種子只能用於本機開發與測試。若要以作業系統的隨機性產生正式環境金鑰，請省略 `--seed-hex`。

## BLS 共識金鑰與持有證明 {#bls-consensus-keys-and-proofs-of-possession}

驗證節點使用 BLS-normal 或 ML-DSA-65 金鑰，且同一網路的所有驗證節點使用相同的演算法。持有證明（PoP）可證明維運人員持有該私鑰。使用下列命令產生 BLS-normal 金鑰及其 PoP：

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` 只能與 `bls_normal` 及 `ml-dsa` 搭配使用；它會在保管目錄中加入 `pop.hex`。已簽署的創世區塊要求每個參與投票的驗證節點都有相符的 PoP。在對等節點設定中，`trusted_peers_pop` 會列出驗證節點及其 PoPs。不在該清單中的受信任對等節點是觀察者。空清單表示沒有定義任何驗證節點；如果 PoP 無效、重複，或屬於不受信任的對等節點，節點會予以拒絕。

## 金鑰保管輸出 {#custody-output}

`kagami keys` 需要 `--out-dir`，且絕不會將私鑰資料寫入標準輸出。請從所產生的目錄讀取 `public.key`、`private.key` 與選用的 `pop.hex`。每個檔案都包含一個規範值與結尾的換行字元，因此能夠直接以明確的檔案方式進行自動化：

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

若要取得 Markdown 格式的完整 Kagami 說明：

```bash
cargo run --bin kagami -- advanced markdown-help
```
