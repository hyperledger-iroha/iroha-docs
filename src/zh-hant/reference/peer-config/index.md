---
translation_locale: zh-hant
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 設定 Iroha {#configuring-iroha}

本機對等節點設定以 TOML 檔案指定。這與透過 [`SetParameter`](/zh-hant/blockchain/instructions.md#setparameter) 指令變更的鏈上設定不同。正式環境的行為必須以設定檔或鏈上參數表示；環境變數不是功能開關。

本頁說明如何撰寫節點檔案、將其分割成多個檔案，以及檢查結果。如需簡介，請參閱[設定節點](/zh-hant/guide/configure/overview.md)。

使用 [`--config`](../iroha3d-cli#arg-config) CLI 引數指定設定檔的路徑。

若要讀取執行中節點向用戶端公開的設定，請使用獲授權的操作員金鑰為 [`GET /v1/configuration`](/zh-hant/reference/torii-endpoints.md#operator-request-protocol) 請求簽章。編輯 TOML 檔案後，請重新啟動節點。

`kagami node init` 會寫出可運作的節點檔案。最小的實用檔案會擴充所有節點共用的檔案，並加上單一節點的值：

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## 範本 {#template}

[設定參數](./params.md)說明常用的設定。[節點的所有設定](./all-parameters.md)列出每一項設定，並說明未知、已重新命名與已移除的設定會如何處理。

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## 組合設定檔 {#composing-configuration-files}

TOML 設定檔有額外的 `extends` 欄位，指向其他 TOML 檔案。它可以是單一路徑，也可以是多個路徑：

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha 會遞迴讀取 `extends` 中指定的所有檔案，並將它們組合成多個層，其中後面的層會在參數層級覆寫前面的層。例如，讀取 `config.toml` 時：

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

產生的設定會是來自 `a.toml` 的 `chain`、來自 `b.toml` 的 `max_content_len`，以及來自 `config.toml` 的 `torii.address`（覆寫 `b.toml`）。

下列規則也適用：

- `extends` 中的路徑以包含該項目的檔案所在目錄為起點。
- 使用 `--config` 啟動節點時，節點不會從環境變數讀取設定值。
- 清單視為單一值。較後面的檔案會取代整份清單。
- 一個節點檔案最多可以載入 64 個檔案，深度最多 32 層。這些檔案不能互相循環參照，也不能是符號連結。

## 疑難排解 {#troubleshooting}

在不啟動節點的情況下檢查檔案。此命令會回報缺少的設定、錯誤的設定與未知的設定：

```bash
iroha3d --config config.toml --check-config
```

傳入 [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI 旗標，即可查看設定讀取與剖析過程的追蹤資訊。
