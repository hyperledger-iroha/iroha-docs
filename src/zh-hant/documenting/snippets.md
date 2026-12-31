---
translation_locale: zh-hant
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 程式碼片段 {#code-snippets}

產生的程式碼片段，會讓範例與產生它們的 Iroha 修訂版中的程式碼、設定及結構描述保持關聯。

## 更新 Iroha 構件 {#refreshing-iroha-artifacts}

衍生自 Iroha 的程式碼片段已簽入儲存庫，因此一般的網站建置不需要網路存取，也不需要相鄰的儲存庫。請明確地重新整理它們：

```bash
pnpm refresh:iroha --source /path/to/iroha
```

已簽入的 `etc/refresh-iroha.ts` 工作流程會依 `provenance/iroha.json` 驗證乾淨的簽出原始碼，重新產生 `/src/snippets` 與 Torii OpenAPI 快照，並更新 SHA-256 雜湊。請一併審查內容與來源資訊的變更。一般的相依套件安裝與 VitePress 建置會使用已簽入的檔案，而不會擷取可變動的分支。

## 納入程式碼片段 {#including-snippets}

使用 [VitePress 程式碼片段語法](https://vitepress.dev/guide/markdown#import-code-snippets)納入產生的或本機的原始碼：

```md
<<< @/snippets/client.template.toml
```

附加區域名稱，即可納入具名的程式碼區域：

```md
<<< @/example_code/lorem.rs#ipsum
```

手寫範例應保持簡短。公開介面、設定範本、產生的結構描述與命令輸出，請優先使用重新整理後的原始碼構件。
