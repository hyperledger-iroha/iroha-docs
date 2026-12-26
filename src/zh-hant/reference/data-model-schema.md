---
translation_locale: zh-hant
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 資料模型結構描述 {#data-model-schema}

資料模型結構描述會列出 Iroha 在交易、查詢、事件與已儲存狀態中使用的所有型別。您可以用它為用戶端產生型別，或比較兩個建置版本。

## 取得完整的結構描述 {#get-the-full-schema}

Kagami 會以 JSON 寫入其自身建置版本的結構描述：

```bash
kagami advanced schema > iroha-data-model-schema.json
```

使用與整合目標節點相同的原始碼修訂版建置 `kagami`，並將該檔案與其所描述的建置版本放在一起。儲存庫也包含此修訂版的檔案，即 [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json)。

該檔案是一個 JSON 物件。每個鍵是型別名稱，而每個值描述該型別如何由其他型別組成。例如，尋找包含 `Transfer` 的名稱，然後印出其中一個定義：

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

加上 `--genesis-out <FILE>`，即可一併寫入創世資訊清單的結構描述。

## 檢查執行中的節點 {#check-a-running-node}

Torii 在 `GET /v1/schema` 提供摘要。其中包含各種類型別的數量，以及依字母順序排列的前 64 個型別名稱。摘要不包含型別定義。

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

數量不同，表示兩個節點執行不同的資料模型。數量相同並不能證明模型相同，因此若要確認這一點，請使用相符的原始碼修訂版。

此路由是預設 `iroha3d` 建置的一部分。若建置時沒有啟用 `schema-endpoint` Cargo 功能，則會回傳 `404`。

## 相關參考資料 {#related-references}

結構描述所描述的是型別，而不是 HTTP 路由。請求與回應請使用 [Torii API 主控台](./torii-api-console.md)。這些型別的二進位形式請參閱 [Norito](./norito.md)。
