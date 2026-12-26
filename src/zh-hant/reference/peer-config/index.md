---
translation_locale: zh-hant
translation_source: /reference/peer-config/index.md
translation_source_hash: d82e506560e46db46767c35e94fd37786856596f36d1dd2de6e1dce0b057a6d7
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# 配置 Iroha {#configuring-iroha}

當地對等節點配置設定在 TOML 檔案中.這與透過[`SetParameter`](/zh-hant/blockchain/instructions.md#setparameter)指令改變的鏈上配置不同.生產行為必須在一個配置檔案或鏈上引數中表示;環境變數不是特徵門

使用[`--config`](../iroha3d-cli#arg-config) CLI 引數來指定配置檔案的路徑.

若要讀取執行中節點向用戶端公開的設定，請使用獲授權的操作員金鑰為 [`GET /v1/configuration`](/zh-hant/reference/torii-endpoints.md#configuration-reads-and-updates) 請求簽章。編輯 TOML 檔案後，請重新啟動節點。

## 模板 {#template}

對於每個引數的詳細描述,請參見 [引數](./params.md)參考文獻.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## 編寫配置檔案 {#composing-configuration-files}

TOML 配置檔案具有一個額外的 `extends` 欄位,指向其他 TOML 檔案. 它可能是單個路徑或多個路徑:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha 將反覆閱讀`extends`中指定的所有檔案,並將它們組建成層次,後者在引數級別上重寫之前的檔案.例如,如果閱讀`config.toml`:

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

結果的配置將是 `chain` 來自 `a.toml`, `max_content_len` 來自 `b.toml`, 和 `torii.address` 來自 `config.toml` (重寫) `b.toml`).

## 解決問題 {#troubleshooting}

透過[`--trace-config`](../iroha3d-cli#arg-trace-config) CLI 旗,檢視配置如何閱讀和解析的痕跡.
