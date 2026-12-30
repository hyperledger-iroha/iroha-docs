---
translation_locale: zh-hant
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 用戶端設定 {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

Iroha CLI 與 SDK 用戶端使用 TOML 設定。儲存庫在 `defaults/client.toml` 中提供目前的預設設定；產生的本機網路也會將相符的 `client.toml` 寫入其輸出目錄。

::: details 用戶端設定範本

<<< @/snippets/client.template.toml

:::

## 建置客戶端配置 {#build-a-client-configuration}

選擇網路並下載起始模板。替換您自己機器上的佔位符。與運營商驗證鍊和網路標識符。將私鑰保存在單獨的檔案中。

<ClientTemplate />

## 核心欄位 {#core-fields}

用戶端設定至少必須識別鏈、網路、Torii 端點與簽署的帳戶：

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` 選擇所送出的交易屬於哪一條鏈。
- `network_id_file` 指定 `genesis.expected_hash` 檔案，該檔案由 Kagami 寫在已簽署的創世區塊旁邊。若要將值直接寫入設定檔本身，請使用 `network_id = "hash:..."`。這兩者必須恰好設定其中一個。網路 ID 來自創世區塊，因此能夠區分共用同一個鏈 ID 的兩個網路。
- `network_id` 是由創世資料衍生、每個簽署請求都會綁定的網路身分。請在 `network_id` 與 `network_id_file` 之間恰好設定其中一項；節點會透過 `GET /v1/accounts/capabilities` 公布此值。
- `torii_url` 指向對等節點的 Torii HTTP API。
- `[account].chain_discriminant` 選擇 [I105 帳戶位址](/zh-hant/reference/i105.md)的網路前綴。對於公開的 SORA 網路，您可以改為寫入 `profile = "taira"` 或 `profile = "minamoto"`。
- `[account].public_key` 及其私鑰用於簽署交易。`private_key_file` 與 `private_key` 必須恰好設定其中一個。金鑰檔案必須是一般檔案，且只有其擁有者可以讀取。

未知的鍵會遭到拒絕。帳戶 ID 不含網域，因此 `[account]` 沒有 `domain` 欄位。

該帳戶必須已存在於鏈上。對於預設的本機網路，隨附的創世資訊清單會處理這一點。

## 基本身分驗證 {#basic-authentication}

選用的 `[basic_auth]` 區段會在用戶端請求中加入 HTTP `Authorization` 標頭。Iroha 對等節點不會直接解讀這些認證資訊；請在 Torii 位於 Nginx 等反向代理之後時使用。

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## 交易設定 {#transaction-settings}

交易行為以 `[transaction]` 區段設定：

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` 是以毫秒為單位的交易存續時間。
- `status_timeout_ms` 控制用戶端等待交易狀態的時間。
- `nonce = true` 要求用戶端加入 nonce，讓重複的交易產生不同的雜湊。

所示的值為預設值。`time_to_live_ms` 必須至少為 1000，而 `status_timeout_ms` 不能長於 `time_to_live_ms`。

此設定不會指明由誰支付交易費用。使用 CLI 時，請在每個送出交易的命令上選擇支付者，例如 `--fee-payer authority`。

## 環境變數覆寫 {#environment-overrides}

SDK 與 CLI 會讀取下列變數。已設定的變數優先於檔案：

| 變數 | 欄位 |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect 佇列設定 {#connect-queue-settings}

`iroha` CLI 還會讀取選用的 `[connect]` 區段，用於本機佇列狀態：

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI 使用此目錄來檢視並匯出 [Iroha Connect](/zh-hant/cookbook/wallet-connect.md) 佇列診斷資訊。預設為 `~/.iroha/connect`。此區段屬於 CLI：以 Rust SDK 載入同一檔案的程式必須先將其移除。

## 產生設定 {#generating-configurations}

對於可隨時捨棄的本機網路，建議使用 Kagami，因為它會寫入彼此相符的 Iroha 3 設定檔、創世區塊、指令碼與 README：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

使用 `bash ./localnet/start.sh` 啟動對等節點，然後在 CLI 中使用產生的 `./localnet/client.toml`：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

對於由不同機器組成的網路，`kagami network create` 會為維運人員帳戶寫入 `client.toml`。請參閱[網路部署金鑰](/zh-hant/guide/configure/keys-for-network-deployment.md)。
