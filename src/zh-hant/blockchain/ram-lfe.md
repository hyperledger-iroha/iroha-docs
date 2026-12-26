---
translation_locale: zh-hant
translation_source: /blockchain/ram-lfe.md
translation_source_hash: bd60a7643aef0f29ab77b909feca12c3235c7e255ea6cc7581492b3f69a03ce5
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# RAM-LFE {#ram-lfe}

RAM-LFE 是 Iroha 用於隱藏函式求值的政策與收據層。政策擁有者在帳本上註冊程式，持有該程式秘密的節點對輸入求值，呼叫者則取得輸出與已簽署的收據。其主要用途是識別碼宣告：將電話號碼或電子郵件地址連結至帳戶，而不將原始值寫入帳本。

目前可運作的路徑並非盲化。政策擁有者與提供服務的節點都能看到原始輸入。由於 BFV 加密設定檔並不安全，正式環境無法對加密輸入執行；完整的隱藏程式證明關係也尚未實作。

## 目前的可用性 {#current-availability}

| 後端 | 目前行為 |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | 可搭配 `signed` 收據使用。節點會對收到的輸入計算帶金鑰的雜湊。不提供加密輸入的隱私保護。 |
| `bfv-affine-v1` | 正式環境的註冊、啟用、還原、執行與收據准入都會拒絕此設定檔。 |
| `bfv-programmed-v1` | 正式環境的註冊、啟用、還原、執行與收據准入都會拒絕此設定檔。 |

後端名稱是精確的協定值。政策中繼資料可以描述無法使用的後端。能夠解碼該中繼資料，並不代表可以執行。Taira 只允許以 `signed` 模式執行 BFV。`proof` 模式仍無法使用。

## 宣告識別碼 {#claim-an-identifier}

識別碼政策會指明命名空間（例如 `phone#retail` 或 `email#retail`）、正規化規則，以及將正規化後的值轉換為不透明識別碼的 RAM-LFE 程式。正規化規則包括 `Exact`、`LowercaseTrimmed`、`PhoneE164`、`EmailAddress` 與 `AccountNumber`。

1. 擁有者以 `RegisterRamLfeProgramPolicy` 註冊程式，並以 `RegisterIdentifierPolicy` 註冊識別碼政策，然後分別以 `ActivateRamLfeProgramPolicy` 與 `ActivateIdentifierPolicy` 加以啟用。
2. 擁有者為將持有該識別碼的帳戶簽署 `POST /v1/accounts/{account_id}/identifiers/claim-receipt`。本文包含正規化後的值與全新的私密 nonce。第一次呼叫會準備輸出的開啟值；帶有該開啟值的第二次呼叫則會回傳宣告收據。
3. 擁有者或該帳戶在收據到期之前，以該收據送出 `ClaimIdentifier`。該帳戶必須具有通用帳戶 ID (UAID)。
4. 之後，擁有者呼叫 `POST /v1/identifiers/resolve` 來查詢某個值所對應的帳戶。`RevokeIdentifier` 會移除宣告。

收據的有效時間最長為 120 秒。`phone#retail` 中的電話宣告還需要由另一位鑑證者提供額外的已簽署聲明，證明該號碼採用規範的 E.164 格式。

在 Python 中，使用 `ToriiClient` 上的 `prepare_identifier_claim`、`issue_identifier_claim_receipt` 與 `resolve_identifier`，以及 `TransactionDraft.claim_identifier`。在 JavaScript 中，使用 `issueIdentifierClaimReceipt` 與 `resolveIdentifier`。

### 誰能看到什麼 {#who-sees-what}

| 讀取者 | 可見內容 |
| --- | --- |
| 任何能讀取帳本的人 | 政策、不透明識別碼、帳戶及其 UAID、收據雜湊，以及驗證時間與到期時間。看不到電話號碼或電子郵件地址。 |
| 政策擁有者 | 由其自行送出的原始值 |
| 執行程式的節點 | 原始值與程式秘密 |
| 任何取得程式秘密的人 | 足以驗證猜測的資訊。電話號碼與電子郵件地址很容易逐一列舉，因此請以對待清單本身的方式保護該秘密。 |

### 執行服務 {#run-the-service}

只有在 `[torii.ram_lfe]` 列出某個程式時，節點才會提供該程式的服務。`programs` 中的每個項目都包含 `program_id`、`secret_hex` 衍生秘密、`hidden_program_hex`、用於簽署收據的 ML-DSA-87 `signer_private_key`，以及 `receipt_ttl_ms`。請將此檔案保密。

政策擁有者也可以直接執行程式。`POST /v1/ram-lfe/programs/{program_id}/execute` 在由擁有者簽署的請求中接受 `normalized_input`（最多 512 個字元）與 `input_nonce`（64 個小寫十六進位字元）。`GET /v1/ram-lfe/program-policies` 與 `GET /v1/identifier-policies` 會列出政策，而 `POST /v1/ram-lfe/receipts/verify` 會檢查收據。

## Torii 路由 {#torii-routes}

在 Taira 上，作用中且已註冊的 BFV 程式擁有者，可以在 Rust 中以經過獨立驗證的政策呼叫 `Client::execute_taira_bfv_program(policy, input)`。用戶端會加密輸入、簽署 `POST /v1/ram-lfe/programs/{program_id}/execute`，並檢查解析者的收據。

只能使用公開的合成資料。Taira 上的 SoraCloud FHE 工作需要權限，並使用一把固定的測試金鑰，任何人都可以用該金鑰解密資料。這些測試不構成任何安全性資格驗證。

**獨立的已簽署 RNS-BGV 挑戰**

在 Taira 上，已註冊的帳戶可以在 `POST /v1/ram-lfe/taira/affine` 測試 RNS-BGV 乘法與仿射 RAM-LFE 求值。只能使用公開的測試資料。節點會看到全部 32 個輸入位元組，而且不會簽發收據。CLI 會在本機檢查結果。

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**正式環境限制**

Torii 不接受 HKDF 程式的加密輸入。已知因設定檔不安全而產生的拒絕，會回傳 HTTP 503 與 `ram_lfe_encryption_unavailable`。本機 SDK 的明文加密輔助函式也會在處理輸入之前拒絕。種子、雜訊參數、收據模式與節點設定都無法啟用該設定檔。

具型別的政策、密文請求與收據模型仍可使用。解碼器會拒絕未知的後端名稱與模式。能夠建構密文請求，並不代表其具有安全性或可獲准入。請將功能是否可用與 JSON 解碼是否成功分開看待。

帳戶、別名與費用贊助的設定無須識別碼宣告即可進行。切勿將私人聯絡資訊放入公開別名、交易中繼資料或世界狀態中作為替代。

## 密文、開啟值與收據 {#ciphertext-openings-and-receipts}

執行回應包含輸出與執行收據。對於 HKDF 程式，輸出是不透明的帶金鑰雜湊資料。對於 BFV 程式，輸出是密文，且沒有明文的開啟值。密文雜湊並不是明文雜湊。解析者的簽章可驗證解析者所作聲明的真實性，但不能證明加密執行或明文輸出正確無誤。

識別碼驗證會將另行提供的開啟值，與獨立固定的授權主體、簽章、程式身分、密文、參數摘要與求值金鑰摘要，以及有效期限進行核對。請透過獨立於不受信任政策回應的途徑，取得網路、政策擁有者、程式與授權主體的信任錨點。

電話宣告還需要由固定的規範性授權主體提供鑑證，證明輸入為規範的 E.164 格式，並需要限定於網路範圍的帶金鑰作廢符。僅憑開啟值，既不能證明已經過正規化，也不能證明在隨機化密文之間的唯一性。這些檢查無法修補不安全的加密。

## 為何無法在正式環境中使用加密 {#why-encryption-is-unavailable}

此診斷用建構會使密文模數與公鑰誤差都能被明文模數整除。化簡至明文環時，會從公鑰方程式中消去誤差。簽章與執行證明無法恢復隱私。確定性的算術測試資料並不是安全性的依據，也不得用來加密應用程式資料。

## 啟用要求 {#requirements-for-activation}

替代方案需要明確的輸入隱私與函式隱私保證、經過審查的金鑰／密文准入、解密行為、正確性／雜訊界限，以及程式限制。其證明必須約束完整的直譯器，並繫結輸入、輸出、程式與具權威性的政策情境。

啟用時，必須在資源限制維持不變的條件下，提供真實的正向證明與對抗性證明，並通過獨立的密碼學審查，以及已出貨 SDK／節點的資格驗證。開發者 API 必須自動選擇合格的設定檔、安全的隨機性與機密資訊擁有權；應用程式只需提供自己的程式與輸入，而不必提供抄本（transcript）內部資料或加密種子。
