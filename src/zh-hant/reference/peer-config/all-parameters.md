---
translation_locale: zh-hant
translation_source: /reference/peer-config/all-parameters.md
translation_source_hash: fb201380cb5aad8ff02301397409bb8124b8a790ce448095d0d03060f447e570
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 節點的所有設定 {#all-node-settings}

本頁列出 `iroha3d` 節點接受的每一項設定。此清單是從本網站所記載之 Iroha 修訂版的設定原始碼產生，因此也包含只有少數節點才需要的設定。

大多數節點只設定其位址與金鑰。如果您是第一次撰寫節點檔案，請改從下列頁面開始：

- [設定 Iroha](./index.md) 說明如何撰寫與組合檔案。
- [設定參數](./params.md)以範例說明常用的設定。

## 如何閱讀項目 {#read-an-entry}

| 部分 | 意義 |
| ----------- | --------------------------------------------------------------------------------- |
| 設定 | `torii.address` 表示表格 `[torii]` 中的鍵 `address` |
| `[]` | 其前面的名稱是由表格組成的清單。請為每個項目撰寫一個 `[[name]]` 表格 |
| 類型 | 值的種類。如果只能使用一組固定的值，此欄會列出所有這些值 |
| 環境變數 | 用來提供該值的變數。使用 `--config` 啟動的節點會忽略該變數 |

**預設值**欄包含一個值，或下列其中一個詞：

| 詞 | 意義 |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | 您必須設定此項。在選用的表格中，只有當您的檔案包含該表格時，此要求才適用 |
| `none` | 此設定為選用，在您設定之前沒有值 |
| `as below` | 此表格的預設值來自它自己的各項設定，這些設定在清單中緊接其後 |
| `derived` | 節點會計算預設值，例如根據另一項設定或某個協定常數計算 |

設定的說明來自原始碼，因此為英文。

## 尋找設定 {#find-a-setting}

<ConfigReferenceTable />

相同的資料也以檔案形式提供，供指令碼使用：[`config-parameters.json`](https://docs.iroha.tech/config-parameters.json)。

## 不在此清單中的設定 {#settings-outside-this-list}

有三類值看起來像節點設定，但其實是在其他地方設定：

- **所有驗證節點共用的規則**（例如出塊時間與交易限制）是鏈上參數。這些參數最初在[創世區塊](/zh-hant/reference/genesis.md)中設定，之後透過 [`SetParameter`](/zh-hant/blockchain/instructions.md#setparameter) 變更。
- **用戶端設定**位於另一個檔案中。請參閱[用戶端設定](/zh-hant/guide/configure/client-configuration.md)。
- **僅用於單次啟動的選項**（例如檢查選項與復原旗標）是命令列選項。請參閱 [`iroha3d` CLI](/zh-hant/reference/iroha3d-cli.md)。

## 未知、已重新命名與已移除的設定 {#unknown-renamed-and-removed-settings}

Iroha 不會忽略它不認得的設定。包含這類設定的節點不會啟動，錯誤訊息會指出該設定的名稱：

```text
unknown parameter: `torii.adress`
```

當某個發行版本重新命名或移除設定時，同樣的規則也適用。舊名稱從該版本起不再有效：

- 沒有新舊名稱同時有效的過渡期。
- 舊名稱沒有別名，變更之前也沒有警告。
- 節點絕不會在遺漏您部分設定的情況下啟動。

因此，您在檢查檔案時就會看到變更，而不是等到節點以不同的行為執行之後才發現。

### 升級前檢查您的檔案 {#check-your-files-before-an-upgrade}

1. 安裝新的 `iroha3d`，與目前的版本並存。請先不要替換執行中節點的二進位檔。
2. 使用新的二進位檔檢查每個節點的設定：

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. 針對每個錯誤，在上方的清單中尋找該設定。接著更正名稱或移除該設定。
4. 重複檢查，直到印出 `Ready`。
5. 在已停止的節點上執行 [`--check-replay`](/zh-hant/reference/iroha3d-cli.md#arg-check-replay)，確認新的二進位檔能重現該節點的區塊。

請將設定納入版本控制。如此一來，當節點無法啟動時，您就能看出哪項設定有所變更。
