---
translation_locale: zh-hant
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: d92050e0023cd96d0f477afdef35bbfa854482e3e9f135011918de8c3d57a261
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# 網路部署金鑰 {#keys-for-network-deployment}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

每個網路都需要各自不同的金鑰資料，用於用戶端、驗證節點、對等節點連線與創世區塊簽署。本頁列出這些金鑰、各自的存放位置，以及建立方式。

## 金鑰的使用位置 {#where-keys-are-used}

| 金鑰 | 演算法 | 私鑰位置 | 公鑰位置 |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| 驗證節點身分 | BLS-normal 或 ML-DSA-65 | `<data_dir>/secrets/validator.key` | 節點檔案中的 `public_key`，以及 `network.toml` 中的 `trusted_peers` |
| 傳輸身分 | Ed25519 | `<data_dir>/secrets/transport.key` | 從私鑰衍生 |
| 串流身分 | Ed25519 | `<data_dir>/secrets/streaming.key` | 從私鑰衍生 |
| 創世區塊簽署金鑰 | ML-DSA-65 或 Ed25519 | 所建立網路的 `secrets/genesis.private_key` | `network.toml` 中的 `[genesis].public_key` |
| 用戶端帳戶金鑰 | 網路允許的任何演算法 | `client.toml` 中的 `private_key_file` 或 `private_key` | `[account].public_key`，以及在鏈上註冊的帳戶 |

節點檔案不包含私鑰。只有當金鑰檔案是僅有一個連結的一般檔案，且只有其擁有者可以讀取時，`iroha3d` 才會接受。首次啟動時，它會建立缺少的傳輸金鑰或串流金鑰，但絕不會建立或取代 `validator.key`。

每個驗證節點在 `trusted_peers_pop` 中還有一份持有證明，用來證明維運人員持有該驗證節點的私鑰。兩種共識模式都要求每個驗證節點各有一份：

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

沒有證明的受信任對等節點即為觀察者。如果清單為空，就沒有任何驗證節點。

## 本機網路 {#local-networks}

對於本機部署或測試部署，請讓 Kagami 一併產生所有這些檔案：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

## 位於不同機器上的網路 {#networks-on-separate-machines}

在將會使用金鑰的機器上建立各驗證節點的金鑰。在每部主機上執行：

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

這會將三把節點金鑰寫入 `./node/secrets/`，並寫入一份初始的 `./node/config.toml`。它會拒絕取代現有的金鑰。輸出的最後幾行包含一行只含公開值的 `validator:`。將該行傳送給建立網路的人，再由其執行：

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

此命令會在 `./network/secrets/` 中建立創世區塊簽署金鑰與維運人員帳戶金鑰。切勿散布該目錄。每個節點所需的檔案都不包含私鑰。完整程序（包括首次啟動）請參閱[對等節點管理](/zh-hant/guide/configure/peer-management.md#create-the-first-validators)。

若要為現有的 SORA Nexus 網路準備觀察者，請使用引導式流程：

```bash
kagami wizard
```

## 產生個別金鑰對 {#generate-individual-key-pairs}

若要產生獨立的金鑰資料，請使用 `kagami keys`：

```bash
kagami keys --algorithm ed25519 \
  --out-dir ./client-key
```

未指定 `--algorithm` 時，此命令會建立 ML-DSA-65 金鑰。

對於驗證節點的金鑰資料，請包含持有證明。`--pop` 可搭配 `bls_normal` 與 `ml-dsa` 使用：

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

只有在需要可重現的開發測試資料時，才使用 `--seed-hex`，並搭配長度恰好為 32 位元組的十六進位機密值。對於正式環境部署，請省略此選項，讓 Kagami 使用作業系統的隨機性，然後將未加密的私鑰匯出檔移至經核准的保管範圍內。此命令絕不會列印私鑰。

## 對等節點一致性 {#peer-consistency}

所有驗證節點都必須對相同的已簽署創世區塊、受信任對等節點公鑰與驗證節點持有證明達成一致。為每個節點提供相同的 `network.toml` 即可確保這一點。只要有一把對等節點金鑰缺少或不相符，就可能使網路無法啟動或無法達成共識。

網路至少需要四個驗證節點，且數量必須為 `3f + 1`：4、7、10，依此類推，最多 31。每個對等節點都必須有自己的私鑰，但每份對等節點設定都需要相同的受信任對等節點集合。

## 用戶端帳戶 {#client-accounts}

`client.toml` 中的用戶端帳戶必須已存在於鏈上。可以由創世資訊清單註冊，也可以由後續的交易註冊。請避免將創世簽署身分作為長期使用的應用程式帳戶；創世權限只在創世輪次期間適用，正式環境的用戶端應使用自己的帳戶與角色。
