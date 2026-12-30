---
translation_locale: zh-hant
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# 建置與部署智慧合約 {#build-and-deploy-a-smart-contract}

## 成果 {#outcome}

撰寫一個小型的 Kotodama 合約，在您的電腦上測試，將其部署到本機網路，然後呼叫。此合約會在帳本狀態中計算問候次數。

## 先決條件 {#prerequisites}

- 簽出至提交 `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` 的 Iroha 原始碼，以及 `PATH` 上來自同一次建置的 `kagami`、`iroha3d` 與 `iroha`。請參閱[安裝 Iroha](/zh-hant/get-started/install-iroha.md)。
- `koto` 編譯器，可從同一頁面取得。
- `jq`.

您不需要已注資的帳戶。部署時，`kagami` 會建立一個本機網路，並附有已注資的開發者帳戶。

下列工具各有分工：

| 工具 | 用途 |
| --- | --- |
| `koto` | 檢查、測試、格式化及編譯單一 Kotodama 檔案 |
| `kagami contract` | 在本機網路上部署及呼叫合約 |
| `musubi` | 以套件形式管理合約，並將其部署到 Taira 或其他網路 |
| `iroha contract` | 在本機偵錯位元組碼，並讀取任何網路上的合約 |

## 步驟 {#steps}

### 1. 撰寫合約 {#_1-write-the-contract}

在您的 Git 儲存庫中建立一個目錄，並將此檔案儲存為 `contracts/hello.ko`。它是 Iroha 儲存庫中的 [`hello` 範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko)：

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| 關鍵字 | 意義 |
| --- | --- |
| `seiyaku` | 合約 |
| `state` | 帳本在各次呼叫之間保留的值 |
| `hajimari` | 設定初始狀態的函式；只執行一次 |
| `kotoage fn` | 由交易呼叫的公開函式；可以變更狀態 |
| `view fn` | 只讀取狀態的公開函式；不需要交易 |
| `authorize(anyone)` | 誰可以呼叫此函式；每個公開函式都必須註明 |

Kotodama 會編譯為 Iroha 虛擬機器（IVM）的位元組碼。它不是 WASM 或 EVM 的原始碼語言。

### 2. 測試合約 {#_2-test-it}

測試位於指明合約名稱的獨立模組中。將此檔案儲存為 `tests/hello.test.ko`：

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

檢查合約，然後執行測試。測試會在本機 IVM 中執行編譯後的合約，不需要網路：

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. 編譯並檢視位元組碼 {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` 會為您進行編譯。如果要審查確切的構件，或在偵錯工具中執行某個進入點，請自行建置該檔案：

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` 檔案就是位元組碼。資訊清單會列出進入點、其引數，以及誰可以呼叫。若要在日後確認這兩個檔案仍與原始碼相符，請加上 `--verify` 重新執行命令；它不會寫入任何內容。

### 4. 部署到本機網路 {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` 會編譯原始碼、上傳位元組碼、註冊資訊清單，並建立合約執行個體。它會在您的電腦上簽署每筆交易，並等待交易成為 Applied。合約會獲得別名 `Hello::universal`：即其在 `universal` 資料空間中的名稱。

如果部署中途停止，`kagami contract saved` 會列出其操作日誌。執行 `kagami contract deploy --resume <JOURNAL>`，即可使用相同的已簽署交易繼續。

### 5. 初始化並呼叫合約 {#_5-initialize-and-call-it}

部署時不會執行 `hajimari`。在您執行該函式之前，合約會拒絕所有其他呼叫：

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

每次呼叫都是一筆需支付費用的交易。`--max-fee` 設定您同意支付的上限；預設為 1000 單位的網路費用資產。`--readback` 會在呼叫成為 Applied 之後執行一個檢視函式，並印出其結果。

以單一 JSON 物件傳入引數。`int` 值應寫成十進位字串，例如 `--args '{"step":"2"}'`。

### 6. 部署到 Taira {#_6-deploy-to-taira}

`kagami` 管理您自己的網路。若使用 Taira，請將合約放入 Musubi 套件，套件會將合約繫結至錢包，以及您所擁有網域中的合約別名：

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

一般的已注資帳戶即可部署；不需要維運人員授權。網域需支付年租金，因此應先查看報價。呼叫、檢視函式與升級請參閱 [Musubi 套件](/zh-hant/guide/tutorials/musubi.md)。

## 驗證 {#verify}

不使用交易讀取計數器：

```bash
kagami contract view Hello::universal --entrypoint count
```

問候一次之後，結果為 `"1"`。接著透過 `iroha` CLI 讀取同一個合約；這種方式適用於任何網路與任何用戶端設定：

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

別名必須解析為 `build/deployment.json` 中的位址。使用 `kagami localnet down` 停止網路；帳本會予以保留。

## 疑難排解 {#troubleshooting}

- `koto` 會為每個編譯器錯誤回報代碼。`koto explain <CODE>` 會顯示其意義與修正方式。
- 如果呼叫在初始化之前遭到拒絕，表示 `hajimari` 尚未執行。部署輸出會印出確切的命令。
- 如果進入點宣告了權限，例如 `authorize(Increment)`，沒有該權限的呼叫者會遭到拒絕。合約擁有者可透過 `CanUseContractPermission` 授予該權限；請參閱[智慧合約](/zh-hant/blockchain/smart-contracts.md)。
- 移轉資產或變更其他帳本物件的合約，會以自己的帳戶執行動作。應將所需的權限與餘額授予該帳戶，而不是授予呼叫者。
- `kagami` 與 `iroha3d` 必須來自同一次建置。如果 `localnet up` 在重新建置後拒絕已儲存的帳本，請執行 `kagami localnet reset local`。
- `deployment authority lacks CanManageAccountAlias` 或執行器的 `authority is not permitted to manage contract alias` 表示該帳戶不得繫結該別名。請使用您擁有的域名中的別名，或從該範圍的所有者取得確切的別名授權或其域名或資料空間授權；在本地網路上，則在創世中授予。
- 清單或 ABI 不相符表示位元組碼、清單和節點執行環境描述的不是同一個構件。請在固定的提交上重新建置，然後使用 `--verify` 再次執行建置。
- 網路可以保護命名空間。該處的合約須透過獲核准的治理提案部署，直接部署會遭到拒絕。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的合約範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [固定提交中的 Kotodama 工具鏈命令](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [固定提交中的 Kagami 指南](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [固定提交中的合約部署規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [固定提交中的合約整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [智慧合約](/zh-hant/blockchain/smart-contracts.md)
- [CLI 參考](/zh-hant/get-started/operate-iroha-via-cli.md)
