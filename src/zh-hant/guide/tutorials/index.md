---
translation_locale: zh-hant
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# SDK 教學 {#sdk-tutorials}

這些頁面概述隨主要工作區提供的 Iroha 3 用戶端進入點，包括規範的套件名稱、安裝路徑與最精簡的起點。

## 建議順序 {#recommended-order}

1. [安裝 Iroha 3](/zh-hant/get-started/install-iroha.md)
2. [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md)
3. 選擇 SDK：
   - [Rust](/zh-hant/guide/tutorials/rust.md)
   - [Python](/zh-hant/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/zh-hant/guide/tutorials/javascript.md)
   - [Kotlin、Android 與 Java](/zh-hant/guide/tutorials/kotlin-java.md)
   - [Swift 與 iOS](/zh-hant/guide/tutorials/swift.md)
   - [C# 與 .NET](/zh-hant/guide/tutorials/csharp.md)
4. 需要完整的用戶端應用程式作為參考時，請檢視[範例應用程式](/zh-hant/guide/tutorials/sample-apps.md)。
5. 使用 [Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)，將繫結證明的會議生命週期動作與已驗證真實性的帳本狀態整合。
6. 從 [Kotodama 語言之旅](/zh-hant/guide/tutorials/kotodama.md)開始編寫合約，然後使用 [Musubi 套件](/zh-hant/guide/tutorials/musubi.md)管理可重複使用的 Kotodama 原始碼程式庫，並固定其鏈上註冊表依賴。

## 選擇 SDK {#choose-an-sdk}

每個 SDK 都應以與所連線節點相同的原始碼修訂版建置。

| SDK | 套件 | 需求 | 簽署用的金鑰演算法 |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` 建置版本所啟用的全部演算法 |
| Python | `iroha-python` | Python 3.10 或更新版本 | 已取得報價的交易使用 Ed25519；其他演算法透過密碼學輔助工具使用 |
| JavaScript | `@iroha/iroha-js` | Node.js 24、ESM | 預設為 ML-DSA-65，另有 Ed25519 等 |
| Kotlin 與 Java | `core-jvm`、`client-android` | Java 8 API 層級，或 Android API 24 | ML-DSA-65、Ed25519 等 |
| Swift | `IrohaSwift` | iOS 15 或 macOS 12、Swift tools 5.9 | 預設為 ML-DSA-65，另有 Ed25519 等 |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | 僅限 Ed25519 |

除了 Rust crate 之外，每個 SDK 都會使用從 Iroha 原始碼建置的原生程式庫，來處理部分或全部的帳戶、編碼與簽署工作。各頁面會列出哪些功能需要該程式庫。

## 共用範例 {#the-shared-example}

每個 SDK 頁面都使用相同的小程式：

1. 連線至一個 Torii 端點。
2. 讀取節點狀態與某個帳戶的餘額。
3. 移轉一單位的資產。
4. 等待直到交易成為 `Applied`。
5. 確認新收款人的餘額為 `1 XOR`。

交易會指明其所屬的網路，因此除了端點之外，用戶端還需要三個值：網路 ID、私鑰，以及該金鑰所控制的帳戶。網路 ID 是該網路創世區塊的雜湊，而不是用戶端設定中的 `chain` UUID。

### 執行轉帳 {#run-the-transfer}

先建置 SDK。使用 JavaScript 時，請用剛簽出且未經修改的工作樹，以便在建置原生元件時記錄原始碼未經修改的狀態。若使用 CLI，可略過建置 SDK 的步驟。

啟動[產生的網路](/zh-hant/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)。將壓縮檔儲存到 Iroha 儲存庫的根目錄。

[下載含原始碼的專案](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

使用 Python 3.11 或更新版本執行單一分頁中的命令。每次執行都會向一位新收款人轉帳 `1 XOR`。

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

檢查最後兩行。如要另外驗證餘額，請將 `<RECIPIENT>` 換成輸出中的地址。

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### 準備本機網路 {#prepare-a-local-network}

只有在單獨執行程式碼片段時，才需要以下設定。

[產生並啟動本機網路](/zh-hant/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)，然後建立接收者金鑰，並匯出範例所讀取的值。產生的用戶端具有 Ed25519 金鑰與已注資的 XOR 餘額：

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

在設定中，`802620` 標示 Ed25519 私鑰，`ed0120` 標示 Ed25519 公鑰。各前綴之後的 64 個十六進位數字，就是各 SDK 所接受的原始金鑰。此資產為 XOR，在這個網路上也用來支付網路費用。在預設帳戶政策下，該筆移轉會建立接收者帳戶。

::: warning
環境變數中只應使用可隨時捨棄的金鑰。正式環境的應用程式應從金鑰儲存區或機密資訊管理服務載入金鑰。
:::

### 「完成」的意義 {#what-done-means}

HTTP 請求獲得接受，並不代表交易已經完成。所有 SDK 都只有在節點的全域狀態顯示該交易在區塊中成為 `Applied` 之後，才會回報成功。`Rejected` 與 `Expired` 是最終的失敗狀態。

如果送出之後連線中斷，結果就是未知的。保留交易雜湊並查詢其狀態。不要建構並傳送第二筆交易：兩筆可能都會套用。

## 範例程式 {#samples}

上游工作區包含 JavaScript 範例、Swift/iOS 與 Android 範例專案，以及 C# 主控台範例程式。

- [範例應用程式概覽](/zh-hant/guide/tutorials/sample-apps.md)
- [JavaScript 應用程式中的 Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)
- [Kotodama 中的確定性與隨機性](/zh-hant/guide/tutorials/randomness.md)

## 權威來源 {#source-of-truth}

此處所有 SDK 頁面都源自目前的上游工作區：

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android`（以 Kotlin 為優先的 Android 介面的 Java 鏡像）
- `IrohaSwift`
- `csharp`
- `crates/musubi`

如有疑問，請以這些目錄中的 README 與套件中繼資料為準；它們描述的是您正在建置的原始碼修訂版。
