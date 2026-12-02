---
translation_locale: zh-hant
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama 包裝 {#musubi-kotodama-packages}

Musubi 是首個發布版中用於 Kotodama 原始碼套件的套件管理器。它解析精確的鏈上依賴圖，認證 SoraFS 原始碼歸檔，編譯並測試所選工作空間，建置規範的 CAR 歸檔，並透過 Iroha 發布不可變的版本。它還會部署合約目標、啟用合約並呼叫其入口點。有關語言本身，請參閱 [Kotodama 語言之旅](/zh-hant/guide/tutorials/kotodama.md)。

使用 Musubi 當需要:

- 建立、測試、部署和呼叫 Kotodama 合約專案
- 為已編譯的合約生成帶型別的 TypeScript、Swift 或 Kotlin 用戶端
- 發布可重複使用的 Kotodama 程式庫
- 在 `Musubi.lock` 中刻出一個準確的過渡圖
- 從最終完成的 SoraFS 檔案承諾中重建依賴來源
- 構建和測試一個包裝或多包裝工作空間
- 透過連鎖登錄檔檢查,釋出,抽取,維護或名包

## 包裝名稱 {#package-names}

標準的包裝選擇器使用:

```text
namespace/package
```

準確釋出識別符號新增一個版本:

```text
namespace/package@version
```

命名空間前面沒有前導 `@`。命名空間要麼是 `universal` 這類資料空間根，要麼是 `dex.universal` 這類網域限定命名空間。在套件可被認領之前，帳本會將該結構化命名空間綁定到一個穩定的歸屬資料空間。

## 清單和鎖檔案 {#manifest-and-lockfile}

一個包裝使用封閉的第一版本 `Musubi.toml`方案.清單必須宣告`manifest-version = 1`, Kotodama 版 `"1"`和 IVM ABI 版本 `1`;沒有替代清單或 ABI 模式.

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

依賴性可以使用精確版本,關心或傾斜要求,像 `1.*`這樣的野生卡和逗號分離比較組,如 `>=1.0.0,<2.0.0`.依賴度表鍵是母本地進口別名;`package`始終是規範登錄檔選擇器.

`Musubi.lock`將圖表繫結到精確的創世來源 `NetworkId` 和一個最終的註冊錄影.它記錄了選定的工作空間根和不可變的釋放節點,包括髮布,原始碼,介面,檔案, ABI 以及精確的依賴邊緣承諾.當解決圖所要求時,允許並行版本.

## 建立合約專案 {#create-a-contract-project}

合約範例呼叫由同一 Iroha 修訂版本建置的 `musubi`、`koto` 和 `iroha` 執行檔。與下文的套件範例一樣，`cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` 可以在任意目錄中執行相同的 Musubi CLI。

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

預設合約範本會建立：

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku 包含一個整數計數器、一個 `hajimari` 啟用鉤子、一個受已宣告的 `Increment` 權限保護的 `increment` 入口點，以及一個公共的 `current` 檢視。四個測試分別覆蓋啟用、成功更新、名義合約錯誤以及拒絕未授權呼叫方。這些測試的準備步驟會顯式授予實例權限和生命週期權限，因此本地測試無需錢包、註冊表或正在執行的網路。

對於已有目錄，請使用 `musubi init .`；它會保留現有原始檔。`--name` 會覆蓋根據目錄推斷出的套件名。生成的清單如下：

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

每個合約目標指定一個 `.ko` 原始檔並生成一個製品。測試目標指定一個測試檔案或一個包含測試檔案的目錄。專案範本中的測試模組透過 `koto_test { target: "../contracts/counter.ko" }` 選擇其合約，其呼叫會傳入帶型別的參數記錄，例如 `arguments: { step: 2 }`。

本地建置使用 `dev` 建置設定，並將製品、其清單和公共介面寫入 `target/kotodama/local/counter/dev/` 下。`--profile NAME` 會選擇另一個輸出目錄；部署和呼叫使用 `production` 進行建置。佔位名稱空間 `local` 用於本地工作：在 `[package] namespace` 指定一個您有權發布的註冊表名稱空間之前，`musubi publish` 會拒絕發布。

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

對於支援語言伺服器協定的編輯器，請啟動：

```bash
musubi lsp --manifest-path Musubi.toml
```

該伺服器使用與建置相同的套件和鎖定資訊。它為合約和程式庫目標、未儲存的原始碼和清單緩衝區、診斷、導航以及測試程式碼透鏡提供服務。如果某個共享原始檔屬於多個合約，請使用 `--contract NAME` 選擇其語義目標。重新載入絕不會更改依賴：請先儲存依賴變更並執行 `musubi check`，然後再重新載入編輯器。

本地 `check`、`build` 和 `test` 預設使用帳戶地址鏈判別符 `753`。工作空間網路繫結、內建設定（例如 `--network taira`）、透過 `--config` 提供的用戶端設定，或顯式的 `--chain-discriminant` 都可以選擇其他值。`--zk` 為所選合約和測試啟用 Kotodama ZK 介面；編輯器伺服器也接受同一選項。

## 生成帶型別的用戶端 {#generate-typed-clients}

執行 `musubi build` 之後，從完整的製品生成用戶端：

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

將每個檔案與對應的 Iroha SDK 搭配使用。生成過程會驗證製品，並讀取其經過認證的參數和回傳值模式；不接受鬆散的清單。來自不同套件的名義型別保持相互區分。每個生成的建構器都攜帶確切的程式碼雜湊、入口點和模式，並回傳不同的檢視、呼叫、啟用（`hajimari`）或升級（`kaizen`）請求型別，以及經過檢查的結果解碼器。

建構器不會簽名、選擇費用或選擇部署地址。請選擇對應的 SDK 操作，並檢查目標的活動程式碼雜湊是否與生成的用戶端匹配。Kotodama 的 `int`、小數和數量值使用各 SDKs 的無損數值型別；不要將它們轉換為浮點數。TypeScript JSON 傳輸僅接受處於 JavaScript 安全整數範圍內的 `DataSpaceId`，而 Swift 和 Kotlin 會保留完整的無符號 64 位範圍。

如果合約的公共入口點能夠到達 `crypto::private_input`，則需要一個能夠提供原始私有見證的證明器或本地測試主機。建置會報告 `W_PROVER_PRIVATE_INPUT` 以及受影響的入口點，並且 Musubi 會拒絕部署該製品，因為生產共識主機無法提供這些見證。僅使用 `--zk` 不會觸發此情況。請在共識主機之外生成證明，並部署一個驗證公開證明的合約。有關確定性截止時間、公開紀元種子和完整的承諾範例，請參閱[確定性與隨機性](/zh-hant/guide/tutorials/randomness.md)。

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

## 繫結網路並部署 {#bind-a-network-and-deploy}

使用一個已注資的帳戶（其用戶端設定位於專案之外），以及它有權管理的別名。如[建置和部署智慧合約](/zh-hant/cookbook/smart-contracts.md#prerequisites)所述，執行器要求對確切別名或其父級範圍持有 `CanManageAccountAlias`。繫結網路和合約目標的別名：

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

部署會重新建置鎖定的原始碼，保留一份可恢復的已簽名交易計劃，並在驗證所儲存的製品和別名之後，列印包含合約地址的收據。由於該範本宣告了 `hajimari`，新實例在啟用前會拒絕所有其他呼叫和檢視，部署輸出會列印一條啟用命令，您需要為該命令新增下文所示的費用上限旗標。

呼叫 `increment` 之前，請向呼叫方授予實例作用域的 `Increment` 權限。將以下 JSON 儲存為 `increment-permission.json`，並將其中的地址替換為部署收據中的地址：

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

請保持巢狀的 `payload` 物件如範例所示的緊湊形式；CLI 會拒絕非規範 JSON 形式的權限載荷。

實例的目前帳戶所有者，或已經持有該確切權限的帳戶，可以授予該權限；議會所有權並不賦予授予權。請使用該授予方的用戶端設定和呼叫方的規範帳戶 ID：

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

然後啟用並使用該合約：

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` 參數是規範的十進位字串，因此 `step` 為 `"1"`。`--args-file PATH` 從檔案讀取同樣的具名參數物件。當設定的呼叫方尚未持有該權限時，啟用呼叫會先為 `hajimari` 準備確切的 `CanInvokeContractEntrypoint` 自我授權；呼叫工作流絕不會授予 `Increment`。`musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` 可透過一條命令完成部署和啟用。對於此範本，`Increment` 授權可以在啟用之後進行。

可變呼叫需要有限的總費用授權。上面的網路繫結記錄了費用支付方，但沒有記錄費用上限，因此請傳入費用上限旗標：將 `FEE_ASSET` 設定為被收費的資產定義 ID，將 `MAX_FEE` 設定為一個正數總上限，覆蓋該呼叫以及任何生命週期自我授權。`musubi call` 會在簽名前基於目前狀態進行模擬，並根據模擬消耗的 gas 加上餘量推導 gas 上限；`--gas-limit` 可顯式設定該值。首先授予自身生命週期權限的呼叫無法預先模擬，除非指定 `--gas-limit`，否則會使用 1,500,000 gas。

呼叫方權限與合約自身的效果權限相互獨立。向呼叫方授予已宣告的權限，並不能讓合約帳戶執行帳本操作；這些效果需要由合約自身持有的權限。

`--prepare` 會保留部署或呼叫計劃而不提交，並列印其日誌。`musubi deploy --resume JOURNAL` 或 `musubi call --resume JOURNAL` 可以恢復這些確切的已簽名交易，而無需重新建置或重新簽名。

## 配置 Taira SoraFS 取 {#configure-taira-sorafs-fetching}

Taira 是此工作流的公開測試網路.從一個 Taira 客戶端配置開始,包含已註冊連結和當前固定的創世來源網路身份,然後在下面新增供應商特定的認證搜尋鍵.一個 Taira 重置可以改變`NetworkId`;從簽署的部署配置檔案中更新它,而不是從穩定的鏈中推斷它 UUID.帳戶簽名材料和供應商操作員金鑰必須保留在僅所有者執行階段檔案中.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

在公共測試網根中發現 Taira 的受理供應商:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

提供商目錄提供提供商身份和廣告端點.從選擇的提供商獲得匹配操作員授權.執行階段使用該鍵請求有限流令牌;令牌既不是 CLI 引數也不是鎖檔案內容.

請勿將 Taira 驗證器的 pin URL 用作 `url`。簽入的驗證器已停用內嵌 SoraFS 儲存。其 `https://taira-validator-{1,2,3,4}.sora.org` 端點接受 pin 註冊，而 archive 讀取則使用所選且已獲準 provider 的 HTTPS origin。

## 地方工作流程 {#local-workflow}

從上游 Iroha 工作空間根,建立或輸入包目錄並透過Cargo執行 Musubi:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch`解決了最終的登錄檔圖,允許時更新`Musubi.lock`,並從認證的 SoraFS 地點填寫不可變的本地快取. `check`, `build`, `test`和 `package`在自己的工作之前執行相同的圖形和快取檢查.

使用 `--locked` 拒絕任何鎖檔案更改.只使用`--offline` 當登錄檔索引和所有需要的檔案都已經快取時. `--frozen` 結合了這兩個限制.離線快取失敗; Musubi 永遠不會寫一個未解決的鎖檔案.

依賴原始碼透過將限定呼叫（例如 `math::add()`）重寫為確定性的內部 Kotodama 名稱來進行連結。依賴呼叫未匯出的名稱會被拒絕。匯入的程式庫只公開其宣告的匯出項；本地 `[[contract]]` 和 `[[test]]` 目標仍是顯式的套件目標。

## 快取驗證和修復 {#cache-verification-and-repair}

公共快取命令執行在不可變的登錄檔提交檔案:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` 會隔離已損壞的受信任後代，並在最終確定的供應商證據允許時重新擷取完全相同的封存。對即時且非空的變更，修剪會刻意採用失敗關閉策略；請使用 `--dry-run` 檢查已分類的候選項。

## 包裝和出版 {#packaging-and-publishing}

在編寫檔案之前檢查清潔的正檔案集,然後構建規範包:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` 會寫入 `target/package/<namespace>-<name>-<version>.car`。CAR 會繫結規範套件資訊清單、語意化發行資訊清單、精確的驗證鎖、原始碼樹、介面摘要及 SoraFS 封存承諾。首個版本的 CLI 中沒有獨立的 `pack`、`--car-out`、`--sorafs-manifest-out` 或 `--source-plan-out` 命令。

釋出是一個已簽署且可恢復的網路工作流程。所選的 `client.toml` 必須包含所需的 `[musubi.publication]` 繫結，以及帳戶和 Taira 網路組態。僅封裝一個 workspace member：

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

操作日誌與種子輸入邊界持久化後，使用 `--detach` 返回。使用 `publish --resume <operation-id> --config client.toml` 繼續持久化的操作。範圍較窄的 `--recover <operation-id>` 路徑只會為未受更動的輸入前日誌重建遺失且不可變的 sidecar。發布沒有 `--dry-run` 或通用公開上傳後備路徑；請執行 `package --list` 與 `package` 進行本機預檢。

## 登記查詢和生命週期 {#registry-queries-and-lifecycle}

搜尋和檢查使用相同的 Taira 客戶端配置的最終登錄檔:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

揚金排除了從新解析度中不可改變的釋放,而現有的精確鎖仍然可複製.先閱讀當前的揚金修改,然後提交比較和設定突變:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

使用 `unyank` 與相同的包裝,版本和新閱讀修訂來逆轉該狀態. 包裝所有權和維護角色控制釋出,,後設資料,和檔案位置許可權. 全球別名有自己的價格註冊,重定位歷史,和比較和設定修訂;它們不是包裝所有權的快捷方式.

## Iroha 表面 {#iroha-surfaces}

Musubi 使用了首次釋出的 V1 說明和查詢:

|表面| 用途                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1`|繫結一個名字空間與其穩定的家庭資料空間.|
|`RegisterMusubiArchiveV1`|註冊不可變的身份認證源檔案承諾. |
|`AddMusubiArchiveLocationV1`|新增或更新已證明的 SoraFS 檔案位置. |
|`PublishMusubiReleaseV1`|要求或更新一個包,併釋出一個不可變的版本. |
|`SetMusubiReleaseYankV1`|進行比較並設定精確釋放的拉動狀態.|
|`InviteMusubiPackageMaintainerV1`|啟動明確的包裝角色邀請流. |
|`RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` |登記或重定位一個全球化名. |
|`AssertMusubiReleaseDigestV1`|確立一個不變的釋放摘要.|
|`FindMusubiExactPackageV1`|閱讀一個精確的包裝及其修訂.|
|`FindMusubiExactReleaseV1`|閱讀一個準確的釋放快照.|
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |解決或列出已完成的釋放候選人.|
|`FindMusubiArchiveLocationsV1`|閱讀提供商支援的最終檔案位置. |
|`FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` |閱讀當前的名目標或其不可變的歷史.|

Torii 顯示下面的應用程式路線家族 `/v1/musubi/*`. MCP 工具使用電流 `iroha.musubi.queries.*` 和 `iroha.musubi.instructions.*` 他們的名字. [Torii 端點](/zh-hant/reference/torii-endpoints.md) 和 [查詢參考](/zh-hant/reference/queries.md) 為更廣泛的 API 在地圖上.
