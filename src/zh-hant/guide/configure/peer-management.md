---
translation_locale: zh-hant
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 對等節點管理 {#peer-management}

對等節點是執行中的 `iroha3d` 節點，以其公鑰識別。部分對等節點是驗證節點：它們提出區塊並投票。其他則是觀察者：它們跟隨鏈的進度並提供查詢服務。本頁說明如何為新網路選擇驗證節點、新增觀察者，以及註冊或移除對等節點。

## 誰可以投票 {#who-can-vote}

| 共識模式 | 最初的驗證節點 | 驗證節點如何變更 |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | 列於已簽署的創世區塊中 | 不會變更。若要使用其他驗證節點，請建立新網路 |
| `npos` | 列於已簽署的創世區塊中 | 在每個紀元結束時，由選舉從已註冊且已質押的候選者中選出 |

在兩種模式中，驗證節點群組都恰好有 `3f + 1` 個成員，數量介於 4 至 31 之間，並且只要其中故障的成員不超過 `f` 個，就能保持可用。每個驗證節點各有一票。

僅在鏈上註冊對等節點，絕不會使其獲得投票權。

## 建立第一批驗證節點 {#create-the-first-validators}

每位維運人員都在自己的機器上建立金鑰。私鑰絕不會離開該機器。

<FlowScene name="networkCreation">

1. 每部驗證節點主機建立自己的金鑰。
2. 各主機只將公開值傳送給網路建立者。
3. 建立者檢查每份持有證明，並簽署創世區塊。
4. 將相同的已簽署檔案送至每部主機。
5. 每部主機檢查自己的設定並啟動。驗證節點彼此連線並提交區塊。

</FlowScene>

1. 在每部驗證節點主機上建立節點目錄。使用其他驗證節點可以連線到的位址：

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. 每位維運人員將印出的 `validator:` 行傳送給建立網路的人。該行只包含公開值：公鑰、位址，以及用來證明維運人員持有私鑰的持有證明。

3. 網路建立者以所有這些行執行一個命令：

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami 會驗證每份證明、檢查群組的規模，並以新的金鑰簽署創世區塊。

4. 將 `network.toml`、`genesis.signed.nrt`、`genesis.expected_hash` 與 `nexus-amx-context.v1.bin` 從 `./network` 複製到每個節點目錄。請將 `./network/secrets/` 保密。

5. 在每部主機上檢查設定並啟動節點：

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

只有在首次啟動新網路時，才使用 `--sumeragi-assert-fresh-key`。它聲明驗證節點金鑰從未簽署過任何內容。驗證節點遺失資料之後，絕不要使用此選項：該驗證節點可能會簽署兩張互相衝突的票。

:::

對於使用後量子 ML-DSA-65 金鑰的驗證節點，請在每部主機上將 `--validator-algorithm ml-dsa` 傳給 `kagami node init`。所有驗證節點都必須使用相同的演算法。

## 新增觀察者 {#add-an-observer}

觀察者不需要註冊，也不需要投票權：

1. 在新主機上執行 `kagami node init`。
2. 將相同的四個網路檔案複製到其節點目錄。
3. 在其 `config.toml` 中設定角色：

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. 使用 `iroha3d --config node/config.toml` 啟動。

請勿將觀察者的持有證明加入 `trusted_peers_pop`。該清單只列出驗證節點。沒有證明的受信任對等節點會視為觀察者。

若要限制哪些對等節點可以連線至某個節點，請設定 `network.allowlist_only = true`，並在 `network.allow_keys` 中列出其公鑰。`network.deny_keys` 用於封鎖個別對等節點。

## 註冊對等節點 {#registering-peers}

NPoS 網路接受新的驗證節點候選者。必須先在鏈上註冊候選者的金鑰，接著其維運人員必須註冊為驗證節點並進行質押。下一次選舉即可選中該候選者。

### 1. 授予使用者權限 {#_1-grant-the-user-permissions}

註冊對等節點的帳戶必須具有適當的 `Permission`。

::: info

預設執行器使用 `CanManagePeers` 權限權杖來註冊與取消註冊對等節點。它只在創世區塊中接受此權限的授予，因此請在建立網路之前決定由哪個帳戶管理對等節點。

:::

我們會在[另一章](/zh-hant/blockchain/permissions.md)更詳細地說明權限與角色。

### 2. 設定對等節點 {#_2-set-up-a-peer}

依照[新增觀察者](#add-an-observer)中的說明準備新節點，但將 `role` 保留為預設值 `validator`。在選舉選中該節點之前，它會跟隨鏈的進度但不投票。

### 3. 送出指令 {#_3-submit-the-instruction}

將公鑰與其持有證明一起註冊：

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` 會將這兩個值印為 `public_key` 與 `pop_hex`。金鑰必須使用 BLS-normal 或 ML-DSA-65。

::: tip

送出對等節點註冊指令，**不會**（也無法）啟動*新的對等節點處理程序*。

:::

使用下列命令列出已註冊的對等節點：

```bash
iroha --config client.toml ledger peer list all
```

## 取消註冊對等節點 {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

當對等節點是目前的驗證節點，或仍與已質押的驗證節點帳戶繫結時，網路會拒絕此指令。NPoS 驗證節點必須先退出，並等待其停用高度。

取消註冊對等節點會停用其共識金鑰，但不會停止該處理程序。若也要切斷連線，請在其他節點上將該金鑰加入 `network.deny_keys`，並重新啟動這些節點。

如果許可制網路中的驗證節點行為不當，您無法以投票方式將其移除。只要故障的驗證節點不超過 `f` 個，網路就會繼續運作。如果需要替換該驗證節點，請建立不包含它的新網路。
