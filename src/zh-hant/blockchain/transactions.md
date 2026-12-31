---
translation_locale: zh-hant
translation_source: /blockchain/transactions.md
translation_source_hash: 0d69da8272b9edf46dac7f98045effdf064abdeef65300deb5b85fa99e0fa5f1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# 交易 {#transactions}

**交易**是要求在區塊鏈上執行工作的已簽署請求。可執行酬載採用下列其中一種形式：

| `Executable` 變體 | 內容 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | 有序的[指令](./instructions.md)序列 |
| `ContractCall` | 對已部署合約之單一進入點的呼叫 |
| `Batch` | 由指令與合約呼叫依序混合組成 |
| `Ivm` | 只執行一次且不會部署的 IVM 位元組碼 |
| `IvmProved` | 附有執行證明的 IVM 位元組碼。網路不接受此形式：佇列會拒絕每一筆此類交易 |

目前的合約執行模型請參閱[智慧合約](./smart-contracts.md)。

交易具有原子性。其中所有指令與合約呼叫會依序一起生效，否則全部不生效。

交易會執行變更狀態的工作或可執行的工作。唯讀檢查則使用已簽署的查詢或公開讀取端點，不會建立交易。

獲准納入已提交區塊的交易，會連同其執行結果（包括執行遭到拒絕的結果）一併儲存。在區塊准入之前就遭到拒絕的請求，例如無效的封套或佇列拒絕接受的交易，則不會儲存在區塊中。

## 交易的內容 {#what-a-transaction-contains}

傳送者會簽署下列所有欄位，因此任何人都無法在傳送途中加以變更：

| 欄位 | 意義 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | 衍生自創世區塊的 `NetworkId`。為某個網路簽署的交易在其他所有網路上都無效，即使兩者使用相同的鏈 ID 也一樣 |
| `authority` | 傳送交易的帳戶，並適用該帳戶的權限 |
| `creation_time_ms` | 用戶端建立交易的時間 |
| `time_to_live_ms` | 交易可以等待的時間長度，超過後即到期。此為必要欄位，預設最長為一天 |
| `nonce` | 選用的數字，用於區分兩筆在其他方面完全相同的交易 |
| `instructions` | 可執行酬載 |
| `fee_payment` | 由誰支付費用，以及其同意支付的最高金額 |
| `metadata` | 選用的[中繼資料](./metadata.md) |
| `attachments` | 供指令使用的選用證明 |

`fee_payment` 會指名授權主體，或帳本上的某個贊助方案。它可以為每種費用設定收費上限，並帶有 gas 上限；當交易執行合約或 IVM 位元組碼時，gas 上限為必要項目。簽章涵蓋此上限，因此交易的成本絕不會超過其傳送者所同意的金額。中繼資料鍵 `fee_sponsor`、`gas_limit` 與 `gas_asset_id` 會遭到拒絕。

由單一金鑰控制的帳戶只需簽署一次。具有多重簽章政策的帳戶，則需附上足以符合該政策的成員簽章。

網路會限制每筆交易的大小。預設值為治理程序可以變更的鏈上參數：

| 參數 | 預設值 |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 天 |

## 交易的處理過程 {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. 對等節點接受交易並將其排入佇列。
2. 驗證節點從佇列中取出交易，並將其放入區塊。
3. 如果每個指令都成功，交易即獲核准。
4. 如果其中一個指令失敗，交易就會遭到拒絕，且除了任何費用之外不會變更任何內容。
5. 如果等待時間超過其存續時間，交易就會到期，且絕不會執行。

</FlowScene>

| 狀態 | 意義 |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | 對等節點已接受交易，交易正在等待區塊 |
| `Expired` | 等待時間超過存續時間，將不會執行 |
| `Approved` | 已在區塊中成功執行 |
| `Rejected` | 已在區塊中執行但失敗。除了任何費用之外沒有變更任何內容，並已儲存原因 |

交易在其區塊提交時即最終確認，而查詢會在該區塊套用後看到交易的效果。Rust 用戶端的 `submit_transaction_and_wait` 與 `iroha tx status --wait` 都會等到該時間點。HTTP 請求獲接受，僅表示某一個對等節點已將交易排入佇列。

若要以保護隱私的方式移動資產，請參閱[匿名交易](./anonymous-transactions.md)。匿名交易使用遮蔽的資產票據、承諾、作廢符與零知識證明，而不是公開的帳戶間餘額變更。

如需針對特定透明執行效果的證明資料，請參閱 [FastPQ](./fastpq.md)。FastPQ 會在一般交易執行之後取用執行見證資料，並為受支援的狀態轉換建構確定性的證明批次。

### Merkle 樹（雜湊樹） {#merkle-tree-hash-tree}

由雜湊組成的樹。它可以證明某個項目屬於一個大型集合，而不必傳送整個集合。區塊標頭包含其交易的 Merkle 根，因此用戶端可以檢查某筆交易是否位於該區塊中。更多詳細資訊請參閱 [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree)。

若有三個葉節點，最後一個雜湊值會原樣上移。驗證者只需要一個兄弟節點的雜湊值，但必須同時確認根雜湊和葉節點數量的真實性。快取中間雜湊值可減少後續產生證明時的運算量。請另外檢查交易的執行結果。

在記憶體中，`MerkleTree` 以 `None` 表示缺少的節點。空槽也會佔用記憶體。樹不會以全為零的雜湊值代替缺少的節點。若兩個子節點都不存在，就會略過父節點的雜湊值計算。

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## 在 Taira 上試用 {#try-it-on-taira}

使用區塊瀏覽器路由，無需簽署帳戶即可檢視 Taira 最近的公開區塊與交易狀態：

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{next_cursor, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

瀏覽器（explorer）會將雜湊寫成 `hash:<HEX>#<CHECKSUM>`。詳細資料路由只接受十六進位部分，這也是 CLI 與 SDK 所印出的內容：

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

這仍然是唯讀操作。送出交易需要適用於 Taira 網路的已簽署 Norito 封套、費用付款，以及由水龍頭提供資金的 Taira 帳戶。

1. [建立 Taira 用戶端設定](/zh-hant/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
2. [衍生 Taira 帳戶 ID 而不輸出機密](/zh-hant/cookbook/connect-to-taira.md#_3-derive-the-taira-account-id-without-printing-a-secret)
3. [申領測試網 XOR](/zh-hant/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

接著送出一筆小型交易。`--fee-payer authority` 表示由簽署的帳戶支付費用。CLI 會向節點取得報價、簽署交易，並等待交易套用：

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

完整範例請參閱[送出並驗證交易](/zh-hant/cookbook/submit-and-verify-transactions.md)。

## 離線交易 {#offline-transactions}

Iroha 有兩種離線交易工作流程：

- **離線簽署**會在簽署裝置中斷連線的狀態下建立一般的已簽署交易。在連線的用戶端將已簽署的封套送至 Torii 之前，不會處理該交易，因此它仍需要正確的網路 ID、授權主體、權限、費用與交易存續時間。
- **Kagemusha 離線現金**會在錢包連線時將資金儲值至錢包，讓兩個都處於離線狀態的錢包可以互相付款，之後再將資金轉回帳本。在錢包重新連線之前，帳本無法看到離線付款。此工作流程已經實作，但尚不具備用於真實資金的資格。請參閱[離線付款](/zh-hant/blockchain/payments.md#pay-offline)。

## 建立交易 {#create-a-transaction}

以下範例使用 `Grant` 指令建立新交易。在這筆交易中，Mouse 將指定的角色（`role_id`）授予 Alice。請參閱[完整範例](./permissions.md#register-a-new-role)。

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` 來自用戶端設定。在應用程式中，請使用 [Rust 教學](/zh-hant/guide/tutorials/rust.md)中的用戶端，它也會估算費用並送出交易。
