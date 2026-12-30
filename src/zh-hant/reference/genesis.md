---
translation_locale: zh-hant
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 創世區塊參考 {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

在目前的 Iroha 3 工作流程中，`genesis.json` 資訊清單描述網路啟動時將套用的第一批交易與參數。

分發給對等節點的已簽署構件，是由 `kagami genesis sign` 產生並以 Norito 編碼的 `.nrt` 檔案。

本頁列出資訊清單欄位，並說明如何手動產生、簽署及分發創世區塊。若為開發網路，`kagami localnet up` 會為您完成所有工作。若驗證節點位於不同機器，請依照[創世區塊指南](/zh-hant/guide/configure/genesis.md)所述，使用 `kagami node init` 與 `kagami network create`。

## 主要欄位 {#main-fields}

創世資訊清單可以定義：

- `chain`：鏈識別碼
- `chain_discriminant`：資訊清單中帳戶 ID 的 [I105 網路前綴](/zh-hant/reference/i105.md)
- `executor`：選用的執行器升級位元組碼路徑
- `ivm_dir`：觸發器與升級所使用的 IVM 程式庫
- `consensus_mode`：網路所使用的共識模式，即 `Permissioned` 或 `Npos`
- `wire_protocol_version`：共識協定版本，其值為 `1`
- `consensus_fingerprint`：共識參數的選用指紋
- `sumeragi_context`：每個節點都必須共用的共識設定，例如資料可用性配置與政策雜湊
- `transactions`：依序排列的參數更新、指令、觸發器與拓撲
- `crypto_admission_policy`：帳戶可以使用的簽署演算法；此欄位為必填

在 `transactions` 中，拓撲項目會將對等節點 ID 與 PoPs 配對：

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP（持有證明）顯示對等節點持有其驗證節點身分的私鑰。編輯資訊清單時可以缺少此項，但在簽署之前必須提供。拓撲必須恰好包含 `3f + 1` 個驗證節點，數量為 4 到 31 個。

## 產生資訊清單 {#generate-a-manifest}

使用 Kagami 產生範本：

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

為政策中的每種演算法重複使用 `--allowed-signing`。Kagami 不會補上您遺漏的任何項目。將 `--profile` 與 `iroha3-dev`、`iroha3-taira` 或 `iroha3-nexus` 搭配使用，可選擇已知網路的鏈 ID、區塊時序與共識模式。

公開的 SORA Nexus 資料空間預期使用 `npos` 共識模式。其他 Iroha 3 部署則可依目標設定檔採用許可制或 NPoS。

## 簽署資訊清單 {#sign-the-manifest}

編輯並驗證 JSON 之後，將其簽署為可部署的 `.nrt` 區塊：

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` 從由擁有者保管、硬連結數為 1 的一般檔案中的私鑰衍生創世金鑰對，以產生可部署的簽名區塊。傳入 `--expected-public-key` 可要求其與已發布的創世公鑰相符。該檔案必須包含一個規範的私鑰 multihash，後接一個換行符；Kagami 拒絕符號連結以及權限模式不是 `0600` 的檔案。命令列不接受原始私鑰。產生的檔案就是對等節點應在設定中引用的檔案。

`genesis.expected_hash` 包含網路 ID：即已簽署創世區塊的雜湊，並附有總和檢查碼。請透過節點維運人員與用戶端使用者所信任的管道，將其傳送給他們。他們每個人都可以藉此確認某個創世區塊屬於預期的網路。

## 設定 `iroha3d` {#configure-iroha3d}

將常駐程式指向已簽署的創世區塊：

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

即使節點已有已簽署的檔案，仍需要預期雜湊。設定 `expected_hash_file` 或 `expected_hash` 其中之一。用戶端使用同一個檔案作為其 `network_id_file`。

## 相關工具 {#related-tools}

| 命令 | 用途 |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | 檢查資訊清單，並回報無效的識別碼 |
| `kagami genesis validate-prepared` | 檢查資訊清單、已簽署的區塊、簽署者與網路 ID 是否彼此相符 |
| `kagami genesis normalize` | 展開資訊清單，並顯示最終排序後的交易 |
| `kagami genesis embed-pop` | 將持有證明加入資訊清單 |
| `kagami genesis materialize` | 以 NPoS 驗證節點所質押的資產補全來源範本 |
| `kagami verify` | 依照具名設定檔檢查資訊清單 |
| `kagami localnet generate` | 產生包含已簽署創世區塊的完整本機檔案包 |
| `cargo xtask kagami-profiles` | 產生各具名設定檔的檔案包 |

產生器的實作與命令細節請參閱 [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)。
