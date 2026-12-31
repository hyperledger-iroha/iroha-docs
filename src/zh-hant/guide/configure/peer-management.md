---
translation_locale: zh-hant
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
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

您可以隨時將觀察者新增到執行中的網路。它不需要在鏈上註冊。它所需的四個檔案只包含公開值。

在 `permissioned` 網路中，驗證節點還必須信任觀察者：將它加入驗證節點的 `trusted_peers` 清單，然後重新啟動一個驗證節點。`npos` 網路接受任何觀察者。

在這些範例中，`./network` 是 `kagami network create` 的輸出目錄，`203.0.113.9` 是新主機的位址。請先記錄網路的狀態，以便之後進行比較：

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` 計算連線到此驗證節點的節點數，不包括該驗證節點本身。在由四個驗證節點組成的網路中，它是 `3`。

### 在裸機上 {#on-bare-metal}

1. 在新主機上建立節點目錄，並將網路檔案複製到其中：

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. 設定角色：

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. 在 `permissioned` 網路中，[讓驗證節點接受它](#let-the-validators-accept-it)。

4. 檢查設定，然後啟動節點：

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### 使用 Docker 映像檔 {#with-a-docker-image}

1. 依照上述步驟建立目錄，但讓 Torii 在容器的所有網路介面上接聽：

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   接著以相同方式複製網路檔案、設定角色，並讓驗證節點接受觀察者。

2. 啟動一個容器。映像檔的 Iroha 版本必須與網路相同：

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` 會讓節點以該目錄擁有者的身分執行。`iroha3d` 會拒絕使用屬於其他使用者的私鑰。觀察者將其鏈保存在掛載的目錄中，因此您可以替換容器而不會遺失鏈。

3. 讀取日誌：

   ```bash
   docker logs --follow iroha-observer
   ```

### 讓驗證節點接受觀察者 {#let-the-validators-accept-it}

只有在 `permissioned` 網路中才需要此步驟。`kagami node init` 為觀察者輸出了一行 `validator:`。`=` 之前的部分是它的公鑰和位址。在每個驗證節點上，將這部分加入 `network.toml` 的清單：

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

然後重新啟動一個驗證節點，並等到其區塊高度與其他驗證節點一致。它會將自己對觀察者的信任傳給其他驗證節點，因此它們不必重新啟動就會接受觀察者。這項資訊只保存在記憶體中，所以請在所有驗證節點上修改此檔案。它們會在下次重新啟動時讀取。

請勿將觀察者的持有證明加入 `trusted_peers_pop`。該清單只列出驗證節點。沒有證明的受信任對等節點會視為觀察者。

如果驗證節點不信任觀察者，其日誌會顯示 `Dropping untrusted observer in permissioned network`，而觀察者的 `/readyz` 會回應 `503`。

### 檢查它是否已追上 {#check-that-it-has-caught-up}

觀察者會從創世區塊開始下載並執行整條鏈。請將其區塊高度與某個驗證節點進行比較：

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

當兩個高度相等，且 `/readyz` 回傳 `Ready` 時，它就已追上。在此之前，請勿將應用程式流量傳送給它。在閒置的網路上，請送出一筆交易，並檢查兩個高度是否都增加。

接著將網路與先前的狀態進行比較：

| | 之前 | 有觀察者時 | 移除觀察者之後 |
| --- | --- | --- | --- |
| 驗證節點 | 4 | 4 | 4 |
| 觀察者 | 0 | 1 | 0 |
| 驗證節點上的 `peers` | 3 | 4 | 3 |
| 一個區塊所需的票數 | 3 | 3 | 3 |

觀察者既不會提高也不會降低網路的容錯能力。未在鏈上註冊的觀察者在自己的 `/status` 中，`peers` 一律顯示 `0`。

若要限制哪些對等節點可以連線至某個節點，請設定 `network.allowlist_only = true`，並在 `network.allow_keys` 中列出其公鑰。`network.deny_keys` 用於封鎖個別對等節點。

### 移除觀察者 {#remove-the-observer}

請停止將流量傳送給它，然後停止該處理程序或容器：

```bash
docker stop iroha-observer
docker rm iroha-observer
```

鏈上不會有任何變更，因為觀察者從未註冊。如果您之後想再次啟動它，請保留其目錄。否則，請刪除該目錄，因為其中包含私鑰。也請從驗證節點的 `trusted_peers` 中移除觀察者那一行。

## 可以新增或移除多少個節點 {#how-many-nodes-you-can-add-or-remove}

| 節點 | 新增 | 移除或停止 |
| --- | --- | --- |
| 觀察者 | 任意數量。每個觀察者都會下載整條鏈，因此請逐一新增 | 任意數量，任何時候 |
| `permissioned` 網路中的驗證節點 | 不能新增。創世區塊固定了驗證節點群組 | 同時最多停止 `f` 個。如果停機的更多，網路會停止，直到它們恢復 |
| `npos` 網路中的候選者 | 任意數量。只有選舉才能賦予它們投票權 | 候選者是驗證節點期間不可以。它必須先[退出](/zh-hant/blockchain/staking.md) |

當有 `n = 3f + 1` 個驗證節點時，一個區塊需要 `2f + 1` 票：

| 驗證節點 | 可停機的數量（`f`） | 所需票數 |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

進行維護時，請一次只重新啟動一個驗證節點。等到其區塊高度與其他驗證節點一致後，再停止下一個。

## 部署工具能做什麼、不能做什麼 {#what-deployment-tools-can-and-cannot-do}

Kagami、Docker Compose 與 Kubernetes 會建立檔案並啟動處理程序。它們不會決定由誰投票：

| 工作 | 部署工具 | 鏈上 |
| --- | --- | --- |
| 為新網路建立金鑰、設定與創世區塊 | 可以 | — |
| 啟動、停止或搬移節點 | 可以 | — |
| 新增觀察者 | 可以 | — |
| 註冊候選者 | — | `ledger peer register` |
| 賦予候選者投票權 | — | `npos` 選舉 |
| 替換 `permissioned` 網路中的驗證節點 | 建立新網路 | — |

如果您以更大的對等節點數量再次執行產生器，您會得到另一個具有不同創世區塊的網路。這不會擴充執行中的網路。

## 註冊對等節點 {#registering-peers}

NPoS 網路接受新的驗證節點候選者。必須先在鏈上註冊候選者的金鑰，接著其維運人員必須註冊為驗證節點並進行質押。下一次選舉即可選中該候選者。

### 1. 授予使用者權限 {#_1-grant-the-user-permissions}

註冊對等節點的帳戶必須具有適當的 `Permission`。

::: info

預設執行器使用 `CanManagePeers` 權限權杖來註冊與取消註冊對等節點。它只在創世區塊中接受此權限的授予，因此請在建立網路之前決定由哪個帳戶管理對等節點。

:::

我們會在[另一章](/zh-hant/blockchain/permissions.md)更詳細地說明權限與角色。

### 2. 設定對等節點 {#_2-set-up-a-peer}

請依照[新增觀察者](#add-an-observer)中的說明準備新節點，但將 `role` 保留為預設值 `validator`。在選舉選中該節點之前，它會跟隨鏈的進度但不投票。請等到它[已追上](#check-that-it-has-caught-up)之後，再註冊它。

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
