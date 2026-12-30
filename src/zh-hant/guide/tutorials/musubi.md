---
translation_locale: zh-hant
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Musubi Kotodama 套件 {#musubi-kotodama-packages}

Musubi 是 Iroha 智慧合約語言 Kotodama 的套件管理工具與合約工具。它可在您的電腦上建立、編譯與測試合約，將合約部署到網路，並呼叫合約。

Musubi 也負責管理共用程式庫。它會解析精確的鏈上相依性圖、驗證 SoraFS 原始碼封存檔的真實性、建置規範 CAR 封存檔，並透過 Iroha 發布不可變的發行版本。

需要執行下列工作時，請使用 Musubi：

- 建立、測試、部署及呼叫 Kotodama 合約
- 為已編譯的合約生成帶型別的 TypeScript、Swift 或 Kotlin 用戶端
- 發布可重複使用的 Kotodama 程式庫
- 在 `Musubi.lock` 中固定精確的遞移相依性圖
- 從已最終確認的 SoraFS 封存檔承諾重建相依套件的原始碼
- 建置與測試單一套件或包含多個套件的工作區
- 透過鏈上登錄庫檢視、發布、撤下、維護套件，或為套件設定別名

## 安裝 Musubi {#install-musubi}

在 Iroha 儲存庫的根目錄中建置此命令：

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## 建立與測試合約 {#create-and-test-a-contract}

`musubi new` 會建立一個可直接運作的套件：一個計數器合約、四項測試、一份 README，以及一個 `.gitignore`。

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` 會找出錯誤，`test` 會在您電腦上的 Iroha 虛擬機器中執行測試，而 `build` 會將位元組碼寫入 `target/kotodama/local/counter/dev/counter.to`。這些命令都不需要網路或錢包。

`Counter` seiyaku 包含一個整數計數器、一個 `hajimari` 啟用鉤子、一個受已宣告的 `Increment` 權限保護的 `increment` 入口點，以及一個公共的 `current` 檢視。四個測試分別覆蓋啟用、成功更新、名義合約錯誤以及拒絕未授權呼叫方。這些測試的準備步驟會顯式授予實例權限和生命週期權限，因此本地測試無需錢包、註冊表或正在執行的網路。

若要執行單一測試，請使用 `musubi test --filter owner_raises_the_count --exact`。若要在現有目錄中建立套件，請使用 `musubi init`。

## 檢查、測試和檢視 {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

在工作空間中，`--workspace` 選擇所有成員，`-p namespace/package` 選擇一個套件。`--manifest-path PATH` 指定一個顯式清單，而不是向上級目錄查詢。`--format json` 輸出一份帶版本的文件；`--format sarif` 適用於 `check`、`build` 和 `test`，並攜帶相同的 Kotodama 診斷資訊。

Kotodama 的程式碼檢查項預設只發出警告。`[lints]` 表按檢查項名稱設定級別：

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

沒有自己的表的套件會使用其工作空間根目錄的表。`musubi check`、`build` 和 `test` 接受 `--deny-warnings`，僅作用於單次執行。`koto explain --list` 列出診斷代碼和檢查項，`koto explain K5013` 解釋其中一項；另請參閱 [Kotodama 診斷](/zh-hant/reference/kotodama-diagnostics.md)。

本地 `check`、`build` 和 `test` 預設使用帳戶地址鏈判別符 `753`。工作空間網路繫結、內建設定（例如 `--network taira`）、透過 `--config` 提供的用戶端設定，或顯式的 `--chain-discriminant` 都可以選擇其他值。`--zk` 為所選合約和測試啟用 Kotodama ZK 介面；編輯器伺服器也接受同一選項。

如果合約的公共入口點能夠到達 `crypto::private_input`，則需要一個能夠提供原始私有見證的證明器或本地測試主機。建置會報告 `W_PROVER_PRIVATE_INPUT` 以及受影響的入口點，並且 Musubi 會拒絕部署該製品，因為生產共識主機無法提供這些見證。僅使用 `--zk` 不會觸發此情況。請在共識主機之外生成證明，並部署一個驗證公開證明的合約。有關確定性截止時間、公開紀元種子和完整的承諾範例，請參閱[確定性與隨機性](/zh-hant/guide/tutorials/randomness.md)。

## 產生用戶端程式碼 {#generate-client-code}

`musubi bindgen` 會讀取已編譯的合約，並為應用程式寫入具型別的請求建構器與結果解碼器：

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

將每個檔案與對應的 Iroha SDK 搭配使用。生成過程會驗證製品，並讀取其經過認證的參數和回傳值模式；不接受鬆散的清單。來自不同套件的名義型別保持相互區分。每個生成的建構器都攜帶確切的程式碼雜湊、入口點和模式，並回傳不同的檢視、呼叫、啟用（`hajimari`）或升級（`kaizen`）請求型別，以及經過檢查的結果解碼器。

建構器不會簽名、選擇費用或選擇部署地址。請選擇對應的 SDK 操作，並檢查目標的活動程式碼雜湊是否與生成的用戶端匹配。Kotodama 的 `int`、小數和數量值使用各 SDKs 的無損數值型別；不要將它們轉換為浮點數。TypeScript JSON 傳輸僅接受處於 JavaScript 安全整數範圍內的 `DataSpaceId`，而 Swift 和 Kotlin 會保留完整的無符號 64 位範圍。

## 重複使用原始碼程式庫 {#reuse-source-libraries}

在合約專案旁邊建立一個帶有顯式公共介面的程式庫：

```bash
cd ..
musubi new arithmetic --template library --export twice
```

程式庫清單包含：

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

替換 `arithmetic/src/lib.ko` 中生成的 TODO 函式：

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

程式庫是一個 `module`。它可以匯出函式、常數、結構體、列舉和錯誤列舉；其他宣告保持私有。模組和套件的身份仍是名義型別身份的一部分。持久狀態和生命週期鉤子屬於 `seiyaku` 合約目標。

回到合約專案並新增本地依賴：

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

路徑依賴必須位於同一個工作空間根目錄之下。對於兩個獨立的同級套件，`--create-workspace` 會寫入一個父級 `Musubi.toml`，將兩者都列為成員。它會拒絕已經持有網路繫結、部署或呼叫日誌或發布狀態的套件，並列出工作空間不再讀取的所有成員 `Musubi.lock`，以便您刪除它們。如果工作空間已經存在，請將兩個套件都列入其 `members`，並省略 `--create-workspace`。

依賴別名使匯出的名稱可供合約使用，因此其原始碼可以呼叫 `arithmetic::twice(3)`。呼叫未匯出的名稱會被拒絕。註冊表依賴使用規範的套件選擇器和版本要求，如[本地工作流](#local-workflow)所示。

已編譯介面匯入 `import seiyaku "./interfaces/pool.to" as Pool;` 會從匯入方套件中讀取完整的 `.to` 製品。Musubi 會將這些確切位元組納入套件的原始碼清單和承諾中；鬆散的 JSON 清單不能替代該製品。[語言之旅](/zh-hant/guide/tutorials/kotodama.md#typed-contract-calls-and-events)展示了如何透過匯入的介面進行帶型別的呼叫。

## 部署與呼叫合約 {#deploy-and-call-a-contract}

這些步驟使用位於 `../localnet` 的[本機網路](/zh-hant/guide/tutorials/index.md#prepare-a-local-network)。首先為 Musubi 提供錢包，並取得用於合約名稱的網域：

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi 會將錢包保存在專案之外的私有目錄中。若使用公開測試網，請改用 `musubi wallet create` 與 `musubi wallet fund`：這兩個命令會在 Taira 上建立帳戶，並從水龍頭為其注資。

將套件繫結至網路，並為合約指定鏈上名稱。然後部署：

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` 會寫入 `Musubi.networks.toml`。它會儲存網路 ID 與錢包設定的路徑，絕不會儲存金鑰。

`deploy` 會以 `production` 設定檔重新建置合約、顯示費用、傳送交易，並等待這些交易成為 `Applied`。計數器宣告了 `hajimari` 掛鉤，用來設定其初始狀態。在該掛鉤執行之前，合約會拒絕所有其他呼叫。`--activate` 會在部署之後執行該掛鉤。

`--max-fee` 是您同意為該掛鉤支付的上限，以 `--max-fee-asset` 所指定的資產計算。上述 ID 是所產生本機網路上的 XOR。合約呼叫會先為整個 gas 上限預留費用，在該網路上約為 75 XOR，之後只支付實際使用的 gas；就此合約而言，金額不到 1 XOR。

只有持有計數器 `Increment` 權限的帳戶才能變更計數器。將此檔案儲存為 `increment.json`，並填入 `deploy` 所印出的合約位址：

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload` 應保持在同一行，且不含空格。CLI 只接受[規範 JSON](/zh-hant/blockchain/metadata.md#json-input-for-the-cli) 形式。

將權限授予您的帳戶，呼叫合約，然後讀取結果：

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

`int` 引數應寫成十進位字串，例如 `"1"`。`call` 會在簽署之前模擬呼叫，並在模擬失敗時停止。`view` 會讀取狀態，且不收取任何費用。

呼叫方權限與合約自身的效果權限相互獨立。向呼叫方授予已宣告的權限，並不能讓合約帳戶執行帳本操作；這些效果需要由合約自身持有的權限。

### 復原中斷的部署 {#recover-an-interrupted-deployment}

`deploy` 與 `call` 在傳送已簽署的交易之前，會先將其儲存在 `target/` 之下的操作日誌中。如果命令中止，請使用該操作日誌的路徑繼續：

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi 隨後會追蹤相同的交易，不會簽署新的交易。`--prepare` 會建立操作日誌但不傳送，而 `--cancel <JOURNAL>` 會捨棄從未傳送的計畫。

## 繫結網路並部署 {#bind-a-network-and-deploy}

使用一個已注資的帳戶（其用戶端設定位於專案之外），以及它有權管理的別名。如[建置和部署智慧合約](/zh-hant/cookbook/smart-contracts.md#troubleshooting)所述，執行器要求對確切別名或其父級範圍持有 `CanManageAccountAlias`。繫結網路和合約目標的別名：

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

將 `counter::your-domain.universal` 替換為您所擁有的域中的別名（`name::domain.dataspace`）。該繫結會記錄網路身份、地址設定、費用支付方、用戶端設定引用和目標別名，並成為工作空間的預設值。套件名稱空間和部署別名相互獨立地選擇。

可變呼叫需要有限的總費用授權。上面的網路繫結記錄了費用支付方，但沒有記錄費用上限，因此請傳入費用上限旗標：將 `FEE_ASSET` 設定為被收費的資產定義 ID，將 `MAX_FEE` 設定為一個正數總上限，覆蓋該呼叫以及任何生命週期自我授權。`musubi call` 會在簽名前基於目前狀態進行模擬，並根據模擬消耗的 gas 加上餘量推導 gas 上限；`--gas-limit` 可顯式設定該值。首先授予自身生命週期權限的呼叫無法預先模擬，除非指定 `--gas-limit`，否則會使用 1,500,000 gas。

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

JSON `int` 參數是規範的十進位字串，因此 `step` 為 `"1"`。`--args-file PATH` 從檔案讀取同樣的具名參數物件。當設定的呼叫方尚未持有該權限時，啟用呼叫會先為 `hajimari` 準備確切的 `CanInvokeContractEntrypoint` 自我授權；呼叫工作流絕不會授予 `Increment`。`musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` 可透過一條命令完成部署和啟用。對於此範本，`Increment` 授權可以在啟用之後進行。

## 套件名稱 {#package-names}

規範的套件選取器使用：

```text
namespace/package
```

精確的發行版本識別碼會加上版本：

```text
namespace/package@version
```

命名空間之前沒有 `@`。命名空間可以是 `universal` 之類的資料空間根，也可以是 `dex.universal` 之類帶有網域限定的資料空間。在可以主張套件的擁有權之前，帳本會先將該結構化命名空間繫結至一個穩定的主資料空間。

## 資訊清單與鎖定檔 {#manifest-and-lockfile}

套件使用首個發行版本的封閉式 `Musubi.toml` 結構描述。資訊清單必須宣告 `manifest-version = 1`、Kotodama 版次 `"1"` 與 IVM ABI 版本 `1`；沒有替代的資訊清單或 ABI 模式。

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

此範例是一個程式庫。套件也可以宣告合約與測試：

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

每個合約目標指定一個 `.ko` 原始檔並生成一個製品。測試目標指定一個測試檔案或一個包含測試檔案的目錄。專案範本中的測試模組透過 `koto_test { target: "../contracts/counter.ko" }` 選擇其合約，其呼叫會傳入帶型別的參數記錄，例如 `arguments: { step: 2 }`。

`[lints]` 表格可為每項編譯器 lint 設定層級，例如 `unused-local = "deny"`。`koto explain --list` 會列出這些 lint。若要一併建置多個套件，請將它們放在同一個目錄下，並在該目錄的 `Musubi.toml` 中加入含有 `members` 的 `[workspace]` 表格。

相依套件可以使用精確版本、插入號或波浪號版本需求、`1.*` 之類的萬用字元，以及 `>=1.0.0,<2.0.0` 之類以逗號分隔的比較子集合。相依套件表格的鍵是父套件內的本機匯入別名；`package` 一律是規範的登錄庫選取器。

`Musubi.lock` 會將相依性圖繫結至衍生自創世區塊的確切 `NetworkId`，以及已最終確認的登錄庫快照。它會記錄所選的工作區根與不可變的發行版本節點，包括發行版本、原始碼、介面、封存檔、ABI 與確切相依性邊的承諾。當解析後的相依性圖需要時，可以同時存在多個版本。

## 設定 Taira SoraFS 擷取 {#configure-taira-sorafs-fetching}

只有在套件相依於登錄庫中的程式庫時，才需要閱讀本節。

Taira 是此工作流程的公開測試網。請從 Taira 用戶端設定開始，使用儲存庫中已簽入的鏈與目前固定的創世衍生網路身分，然後加入下方提供者專屬、經過身分驗證的擷取繫結。Taira 重設可能會變更 `NetworkId`；請從已簽署的部署設定檔更新該值，而不要從穩定的鏈 UUID 推斷。帳戶簽署資料與提供者的維運人員金鑰必須保存在僅限擁有者存取的執行階段檔案中。

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

重設 Taira 會改變網路 ID。請將您的值與網路回報的值，以及維運人員公告的值進行比較：

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

從公開測試網的根位址探索 Taira 已准入的提供者：

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

提供者目錄會提供各提供者的身分與所公布的端點。請向所選的提供者取得相符的維運授權。執行階段會使用該金鑰請求有界的串流權杖；這些權杖既不是 CLI 引數，也不是鎖定檔的內容。

不要將 Taira 驗證節點的釘選 URL 用作 `url`。已簽入設定的驗證節點停用了內嵌的 SoraFS 儲存。它們的 `https://taira-validator-{1,2,3,4}.sora.org` 端點接受釘選註冊，而封存檔的讀取則使用所選已准入提供者的 HTTPS 來源。

## 本機工作流程 {#local-workflow}

建立程式庫套件、加入相依套件，並使用上一節的用戶端設定執行各個步驟：

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` 會解析已最終確認的登錄庫相依性圖，在允許時更新 `Musubi.lock`，並從已驗證真實性的 SoraFS 位置填入不可變的本機快取。`check`、`build`、`test` 與 `package` 在執行各自的工作之前，會執行相同的相依性圖與快取檢查。

使用 `--locked` 拒絕任何鎖定檔變更。只有在登錄庫索引與每個必要的封存檔都已在快取中時，才使用 `--offline`。`--frozen` 結合這兩項限制。離線時如果快取中沒有所需內容，操作就會失敗；Musubi 絕不會寫入未解析的鎖定檔。

依賴原始碼透過將限定呼叫（例如 `math::add()`）重寫為確定性的內部 Kotodama 名稱來進行連結。依賴呼叫未匯出的名稱會被拒絕。匯入的程式庫只公開其宣告的匯出項；本地 `[[contract]]` 和 `[[test]]` 目標仍是顯式的套件目標。

## 快取驗證與修復 {#cache-verification-and-repair}

公開的快取命令會處理已提交至登錄庫的不可變封存檔：

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` 會隔離損毀的受信任下層項目，並在已最終確認的提供者佐證資料允許時，重新擷取確切的封存檔。對於使用中且非空的快取，清除操作刻意設計為一律拒絕變更；請使用 `--dry-run` 檢視分類後的候選項目。

## 封裝與發布 {#packaging-and-publishing}

在寫入封存檔之前，先檢視乾淨且明確列入的檔案集合，然後建置規範套件：

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` 會寫入 `target/package/<namespace>-<name>-<version>.car`。CAR 會繫結規範的套件資訊清單、語意發行資訊清單、確切的驗證鎖定、原始碼樹、介面摘要與 SoraFS 封存檔承諾。首個發行版本的 CLI 沒有獨立的 `pack`、`--car-out`、`--sorafs-manifest-out` 或 `--source-plan-out` 命令。

發布是一個經過簽署且可續行的網路工作流程。所選的 `client.toml` 除了帳戶與 Taira 網路設定之外，還必須包含必要的 `[musubi.publication]` 繫結：

| 鍵 | 值 |
| --- | --- |
| `seed_ingress_url` | 接收封存檔之服務的 HTTPS 位址 |
| `storage_coordinator_url` | 釘選並複寫封存檔之服務的 HTTPS 位址 |
| `ingress_broker` | 獲准入的接收服務的帳戶 ID |
| `seed_provider` | 第一個 SoraFS 儲存提供者的 ID |
| `expected_policy_revision` | 您預期的登錄庫政策修訂版 |
| `provider_gateways` | 每個提供者的 `provider_id`、`url` 與 `attestation_url` |
| `request_timeout_ms` | 選用的請求逾時 |
| `namespace_delegation_file` | 選用的證明，表示命名空間擁有者允許您發布 |

這些值應向登錄庫的維運人員取得。套件的命名空間必須已在帳本上註冊，而且 `musubi publish` 會拒絕預留位置命名空間 `local`。恰好封裝一個工作區成員：

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

使用 `--detach`，可讓命令在操作日誌與種子接收邊界已持久保存之後立即結束。若要繼續已持久保存的操作，請使用 `publish --resume <operation-id> --config client.toml`。範圍較窄的 `--recover <operation-id>` 路徑，只會為尚未進入接收階段且未經變動的操作日誌重建缺少的不可變附屬檔案。發布沒有 `--dry-run`，也沒有通用的公開上傳備援；若要在本機預檢，請執行 `package --list` 與 `package`。

## 登錄庫查詢與生命週期 {#registry-queries-and-lifecycle}

使用相同的 Taira 用戶端設定，搜尋並檢視已最終確認的登錄庫：

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

撤下會將不可變的發行版本排除在新的解析之外，而現有的精確鎖定仍可重現。先讀取目前的撤下修訂版，然後送出「比較並設定」變更。該修訂版是 `/v1/musubi/queries/exact-release` 查詢結果中的 `revisions.yank`：

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

若要還原該狀態，請使用 `unyank`，並指定相同的套件、版本與剛讀取的修訂版。套件擁有權與維護者角色控制發布、撤下、中繼資料與封存檔位置的權限。全域別名有各自的付費註冊、重新指向歷史記錄與「比較並設定」修訂版；它們不是取得套件擁有權的捷徑。

`musubi owner` 用來管理套件的人員。`invite` 會提供一個角色，`accept` 會接受該角色，而 `list`、`set-role` 與 `remove` 則用來管理成員。擁有者可以控制一切。維護者可獲得四項權限中的任意幾項：`--publish`、`--yank`、`--metadata` 與 `--archive-locations`。

## 編輯器與指令碼 {#editors-and-scripts}

對於支援語言伺服器協定的編輯器，請啟動：

```bash
musubi lsp --manifest-path Musubi.toml
```

該伺服器使用與建置相同的套件和鎖定資訊。它為合約和程式庫目標、未儲存的原始碼和清單緩衝區、診斷、導航以及測試程式碼透鏡提供服務。如果某個共享原始檔屬於多個合約，請使用 `--contract NAME` 選擇其語義目標。重新載入絕不會更改依賴：請先儲存依賴變更並執行 `musubi check`，然後再重新載入編輯器。

若用於指令碼，`--format json` 會將一份 JSON 文件寫入標準輸出。`check`、`build` 與 `test` 也接受 `--format sarif`，以供程式碼掃描工具使用。結束狀態會表示失敗的類型：

| 狀態 | 意義 |
| --- | --- |
| 0 | 成功 |
| 2 | 用法、資訊清單或工作區錯誤 |
| 3 | 鎖定檔問題 |
| 4 | 相依性問題，或離線模式下缺少檔案 |
| 5 | 登錄庫或網路失敗 |
| 6 | 未獲授權 |
| 7 | 套件、封存檔或快取無效 |
| 8 | 編譯器錯誤 |
| 9 | 發布失敗 |
| 10 | 檔案錯誤 |
| 11 | 有測試失敗 |
| 70 | 內部錯誤 |

## Iroha 介面 {#iroha-surfaces}

Musubi 使用首個發行版本的 V1 指令與查詢：

| 介面 | 用途 |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1`|繫結一個名字空間與其穩定的家庭資料空間.|
| `RegisterMusubiArchiveV1` | 註冊不可變且已驗證真實性的原始碼封存檔承諾。 |
| `RegisterMusubiProviderBundleAttestationV1` | 記錄儲存提供者持有封存檔的證明。 |
| `AddMusubiArchiveLocationV1` | 新增或續期已證明的 SoraFS 封存檔位置。 |
| `RetireMusubiArchiveLocationV1` | 將封存檔位置除役。 |
| `PublishMusubiReleaseV1` | 主張套件的擁有權或更新套件，並發布一個不可變的發行版本。 |
| `SetMusubiReleaseYankV1` | 以「比較並設定」方式變更確切發行版本的撤下狀態。 |
| `SetMusubiPackageMetadataV1` | 變更可變的套件中繼資料。 |
| `InviteMusubiPackageMaintainerV1` | 啟動明確的套件角色邀請流程。 |
| `RecoverMusubiPackageV1` | 透過治理程序還原套件的控制權。 |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | 註冊受治理的全域別名，或將其重新指向。 |
| `SetMusubiArtifactTakedownV1` | 透過治理程序封鎖或還原構件。 |
| `AssertMusubiReleaseDigestV1` | 斷言確切的不可變發行版本摘要。 |
| `FindMusubiExactPackageV1` | 讀取一個確切的套件及其修訂版。 |
| `FindMusubiExactReleaseV1` | 讀取一個確切的發行版本快照。 |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | 解析或列出已最終確認的候選發行版本。 |
| `FindMusubiMaintainersV1` | 列出套件的成員。 |
| `FindMusubiArchiveLocationsV1` | 讀取已最終確認且由提供者支援的封存檔位置。 |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | 讀取目前的別名目標或其不可變的歷史記錄。 |
| `FindMusubiOrderedPrefixV1` | 依名稱開頭列出套件。 |

Torii 在 `/v1/musubi/*` 之下公開應用程式路由系列。MCP 工具使用目前的 `iroha.musubi.queries.*` 與 `iroha.musubi.instructions.*` 名稱。更完整的 API 對照請參閱 [Torii 端點](/zh-hant/reference/torii-endpoints.md)與[查詢參考](/zh-hant/reference/queries.md)。
