---
translation_locale: zh-hant
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 驗證節點與質押 {#validators-and-staking}

驗證節點是負責提出、檢查並最終確認區塊的對等節點。在提名權益證明（NPoS）網路上，帳戶藉由鎖定 XOR 取得執行驗證節點的資格。其他帳戶可以將自己的 XOR 委派給驗證節點以提供支持。本頁說明如何加入、選舉與獎勵的運作方式、如何提領，以及驗證節點違反規則時會發生什麼情況。

本頁適用於其已簽署創世區塊選用 NPoS 共識的網路，例如 SORA Nexus。在許可制網路上，由管理員選擇驗證節點，且沒有人進行質押。請參閱[治理許可制網路](/zh-hant/blockchain/governance.md#governing-a-permissioned-network)與[對等節點管理](/zh-hant/guide/configure/peer-management.md)。

::: warning 發行狀態

註冊、質押、選舉、有資金支應的獎勵與懲罰都已實作。在紀元之間輪替驗證節點的功能，尚不具備正式環境網路資格。

:::

## 術語 {#terms}

| 術語 | 意義 |
| --- | --- |
| 驗證節點帳戶 | 擁有驗證節點註冊及其自有質押的帳戶 |
| 對等節點身分 | 代表該驗證節點投票之節點的共識金鑰 |
| 自有質押 | 驗證節點帳戶為自己質押的 XOR |
| 提名 | 其他帳戶委派給驗證節點的 XOR |
| 紀元 | 兩次選舉之間的固定區塊數，預設為 3,600 |
| 委員會 | 在一個紀元期間投票的驗證節點 |
| 託管 | 持有已質押 XOR 的帳本帳戶 |
| 通道 | 執行通道。通道 `0` 是選舉主要委員會的全域通道 |

所有質押都使用創世區塊為該網路固定的 XOR 資產。金額最多可以有九位小數。

## 選舉的運作方式 {#how-elections-work}

<EpochTimeline>

1. 目前的委員會在紀元 `E` 期間投票。
2. 紀元 `E` 的最後一個區塊會凍結候選者，並選出下一屆委員會。
3. 在紀元 `E + 1` 期間，獲選的驗證節點準備其金鑰。
4. 如果全部都已就緒，它們就會從紀元 `E + 2` 開始時投票。否則，目前的委員會會留任。

</EpochTimeline>

選舉需要兩個紀元，讓新的驗證節點可以在投票之前準備金鑰。對於在紀元 `E` 結束時舉行的選舉：

1. **凍結候選者**：在紀元 `E` 的最後一個區塊，帳本會從該區塊之前的狀態讀取已註冊的驗證節點。
2. **篩選**：如果候選者的註冊涵蓋整個目標紀元、其金鑰與持有證明有效，且其自有質押達到 `min_self_bond`，就會留在候選池中。
3. **排名**：帳本會依據網路、紀元、隨機種子與對等節點身分的雜湊，為每個剩餘的候選者排定名次。該種子來自網路的門檻隨機信標。
4. **選出**：排名最前的候選者組成下一屆委員會，最多 `max_validators` 個。委員會規模一律為 `3f + 1`：4、7、10，依此類推，最多 31。
5. **準備**：在紀元 `E + 1` 期間，獲選的驗證節點建立其共用信標金鑰，並證明自己持有這些金鑰。
6. **啟用或留任**：在紀元 `E + 1` 結束時，目前的委員會認證結果。如果每個獲選的驗證節點都已就緒，新的委員會就會在紀元 `E + 2` 投票。只要缺少一個，目前的委員會就會留任。

質押使驗證節點具備資格，但不能換取額外的票數或更高的機率：每個符合資格的候選者機會均等，而每個委員會成員各有一票。

例如，假設有 12 個符合資格的候選者，且 `max_validators` 為 31。帳本會選出 10 個，因為 10 是 12 個候選者所能填滿的最大 `3f + 1` 規模。

錯過就緒證明的驗證節點會取得 `AwaitingReadiness` 狀態。在其擁有者以 `iroha app staking rebind` 更新註冊之前，新的選舉會略過該驗證節點。

## 成為驗證節點 {#become-a-validator}

您需要一個已同步的節點、其共識私鑰，以及一個持有足夠 XOR 的驗證節點帳戶，用以支付自有質押與費用。

### 1. 準備計畫 {#_1-prepare-a-plan}

每筆質押付款都需要一份資金計畫：這是一個小型檔案，用於固定確切的帳戶、金額與到期高度。您會將其與交易一起簽署，因此只要其中任何一項事實有所變更，帳本就會拒絕該筆付款。將您的請求寫入檔案：

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

接著向節點請求計畫：

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

回答包含所觀察到的區塊、您的餘額與計畫。請加以檢查，並將 `plan.value` 物件儲存為 `candidate-plan.json`。此命令只會讀取帳本。

`valid_for_blocks` 最多為一個紀元。其他操作種類為 `Bond`、`FinalizeUnbond` 與 `ClaimRewards`。

### 2. 註冊 {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

啟用高度必須與計畫中的高度相符。金鑰檔案必須以絕對路徑指定，且只有您可以讀取（模式 `0600`）。此命令會以對等節點金鑰簽署註冊，因此未經您的同意，任何人都無法註冊您的對等節點。

`--delegation-limit-xor` 與 `--operator-commission-bps` 用於設定您的委派條款。上限會限制所有提名的總額。佣金是在支付給質押者之前，您從獎勵中取得的份額，以萬分之一為單位，因此 `500` 即為 5%。這些條款在該次註冊期間固定不變。如果不接受任何提名，請省略這兩個選項。

### 3. 為加入委員會做準備 {#_3-prepare-for-the-committee}

您的註冊一開始為 `PendingActivation`，並在啟用高度變為 `Active`。當選舉選中您時，您的節點必須在下一個紀元期間參與金鑰儀式。使用下列命令追蹤進度：

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

使用 `iroha app nexus public-lane committee-submit --file operation.json` 送出您的認證資訊與就緒證明。對於從高度 `H` 開始的委員會，請在 `H - 3` 之前讓認證資訊納入區塊，並在 `H - 2` 之前讓就緒證明納入區塊。

### 驗證節點狀態 {#validator-statuses}

| 狀態 | 意義 |
| --- | --- |
| `PendingActivation` | 已註冊，正在等待啟用高度 |
| `Active` | 具備參選資格 |
| `AwaitingReadiness` | 錯過就緒證明，必須更新註冊 |
| `Exiting` | 正在退出，等待釋放時間 |
| `Exited` | 釋放時間已過，且沒有剩餘的委員會職責 |
| `Slashed` | 已受懲罰，並從新的選舉中移除 |

## 委派給驗證節點 {#delegate-to-a-validator}

首先讀取驗證節點的條款：

```bash
iroha app nexus public-lane validators --lane 0
```

準備 `Bond` 計畫，然後以驗證節點所註冊的相同條款簽署提名：

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

簽署條款可證明您已同意這些條款。如果條款不同、提名會超過驗證節點的上限，或您最終的質押低於 `min_nomination_bond`，帳本就會拒絕該提名。

您所提名的驗證節點可能受到懲罰，此時您的質押也可能損失價值。委派之前，請先閱讀[懲罰](#penalties)。

## 獎勵 {#rewards}

驗證節點從使用者支付的費用中獲得收入。協定不會為獎勵建立新的 XOR。

1. 依據受治理的驗證費政策，網路會對使用該政策付款資產的付款收取費用。
2. 受治理的合約將收取的費用轉換為 XOR。
3. 帳本將收到的 XOR 放入受保護的獎勵池，並依每個驗證節點在每個曆月中服務的區塊數進行分配。
4. 對於每個驗證節點，會先支付佣金。其餘部分則依已質押數量的比例，由該驗證節點與其提名者分配。

例如，某個驗證節點在一個月內賺得 100 XOR。它持有已質押數量的 20%，而兩位提名者分別持有 30% 與 50%：

| 佣金 | 驗證節點 | 第一位提名者 | 第二位提名者 |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

獎勵會依您當時持有的質押自動累積。正在提領的質押，會從您排定提領的區塊起停止賺取獎勵。

只有在治理程序施行驗證費政策與撥付設定之後，網路才會支付獎勵。請參閱 [SORA 議會](/zh-hant/blockchain/governance.md#sora-parliament)。

### 領取獎勵 {#claim-rewards}

透過 Torii 的 `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>` 檢查您的餘額。當金額達到政策的付款門檻時，`claimable` 欄位即為 true。較小的金額會繼續為您保留並持續累加。

準備 `ClaimRewards` 計畫，然後領取：

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

只有接收者可以簽署領取請求。領取沒有期限。

## 提領質押 {#withdraw-stake}

提領需要兩筆交易，兩者之間有一段等待期：

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

選擇一個唯一的請求雜湊並加以保存，因為第二個命令需要它。釋放時間必須在第一筆交易之後至少 `unbonding_delay_ms`。只有同時符合下列兩個條件時，帳本才會撥付款項：

- 釋放時間已過
- 該質押不會再因其曾支持的區塊而受到懲罰

第二個條件所需的時間可能比第一個更長。使用預設參數時，會在該質押所支持的最後一個區塊之後再加上 10,800 個區塊。已期滿的提領沒有期限。

部分提領後剩餘的提名必須至少為 `min_nomination_bond`。否則請全部提領。

## 離開驗證節點集合 {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

退出會將驗證節點從之後的選舉中移除，但不會終止已排定的服務。請讓節點持續執行，直到目前的委員會完成交接：在此之前，驗證節點仍會投票，也仍可能受到懲罰。如果沒有已就緒的接替委員會，目前的委員會就會留任。

然後依上述方式提領自有質押。提領最後一筆自有質押也會啟動退出程序。只有在該註冊的所有質押都撥付完畢之後，帳本才會釋出對等節點身分。若之後要重新加入，請以新的對等節點身分註冊。

## 懲罰 {#penalties}

當已簽署的佐證資料證明驗證節點違反共識規則時，該驗證節點就會受到懲罰，也就是罰沒。

| 佐證資料 | 驗證節點所簽署的內容 |
| --- | --- |
| 提案雙重簽署 | 針對相同高度與視圖的兩個不同提案 |
| 投票雙重簽署 | 同一輪中的兩張不同的票 |
| 逾時雙重簽署 | 針對相同視圖的兩則互相衝突的逾時訊息 |
| 無效提案 | 已簽署欄位違反協定的提案 |
| 互相衝突的憑證 | 同一視圖中不同區塊的 Commit 憑證 |

來自不同視圖的兩份 Commit 憑證也能證明發生了安全性失效，但無法顯示是由誰造成的。帳本會加以記錄，但不施加懲罰。離線不算是佐證資料，也不會遭到罰沒。

### 從佐證資料到懲罰 {#from-evidence-to-penalty}

1. 對等節點透過共識網路交換佐證資料。沒有任何交易或 API 可用來送出佐證資料。
2. 驗證節點將佐證資料納入區塊，每個驗證節點都會檢查其簽章。帳本會以 `pending` 狀態記錄該佐證資料。在違規之後的 `evidence_horizon_blocks` 之內，都會接受佐證資料。
3. 經過 `slashing_delay_blocks` 之後，帳本會在某個區塊開始時施加懲罰，並將佐證資料標記為 `applied`。沒有任何方式可以取消懲罰。

懲罰為在違規高度支持該驗證節點之質押的 `max_slash_bps`。創世範本中的預設政策為 10,000，即 100%。首先由驗證節點的自有質押承擔。其餘不足的部分，由提名者依其質押比例分擔。違規之後加入的質押不受影響，但正在提領的質押仍可能遭到罰沒。遭罰沒的資金會轉入政策的接收帳戶。懲罰也會將該驗證節點從之後的選舉中移除。

維運人員可以讀取已記錄的佐證資料：

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

資料模型還定義了用於手動懲罰的 `SlashPublicLaneValidator`。內建執行器只在創世區塊中接受此指令。

## 參數 {#parameters}

質押由兩個鏈上參數控制。兩者都由創世區塊設定。

`sumeragi_npos_parameters` 控制選舉與佐證資料：

| 欄位 | 預設值 | 意義 |
| --- | --- | --- |
| `max_validators` | `31` | 委員會的最大規模，為 4 至 31 之間的 `3f + 1` 值 |
| `min_self_bond` | `1000` | 可以當選的最低自有質押 |
| `min_nomination_bond` | `1` | 最低提名金額 |
| `epoch_length_blocks` | `3600` | 一個紀元的區塊數，創世之後即固定 |
| `evidence_horizon_blocks` | `7200` | 接受佐證資料的期間長度，創世之後即固定 |
| `slashing_delay_blocks` | `3600` | 施加懲罰之前的等待時間，創世之後即固定 |

`public_lane_staking_v1` 控制資金。下列值為創世工具所寫入的預設值：

| 欄位 | 預設值 | 意義 |
| --- | --- | --- |
| `min_validator_stake` | `1` | 最低初始質押。`min_self_bond` 也同時適用 |
| `unbonding_delay_ms` | `0` | 可以支付提領款項之前的最短時間 |
| `max_slash_bps` | `10000` | 懲罰比例，以萬分之一為單位 |
| `max_stake_shares_per_validator` | `256` | 每個驗證節點的質押者數量 |
| `max_pending_unbonds_per_share` | `8` | 每位質押者在每個驗證節點上未完成的提領數量 |

各網路會選擇自己的值。例如，Taira 創世範本將 `unbonding_delay_ms` 設為 1,814,400,000，即 21 天。使用 `iroha ledger parameter list all` 讀取目前生效的值。

每個節點的 `[nexus.staking]` 設定會選擇通道取得驗證節點的方式。公開通道使用 `public_validator_mode = "stake_elected"`，受限制的通道則使用 `restricted_validator_mode = "admin_managed"`。

## API 與監控 {#apis-and-monitoring}

| 路由 | 回傳內容 |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | 驗證節點、對等節點、質押與狀態 |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | 質押份額與待處理的提領 |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | 單一帳戶尚未領取的獎勵 |
| `POST /v1/nexus/staking/prepare` | 單筆質押付款的確切計畫 |
| `GET /v1/sumeragi/evidence` | 已記錄的佐證資料，供維運人員使用 |

實用的 Prometheus 指標包括 `nexus_public_lane_validator_total`、`nexus_public_lane_validator_activation_total`、`nexus_public_lane_stake_bonded`、`nexus_public_lane_unbond_pending` 與 `nexus_public_lane_slash_total`。

質押指令列於[資料模型原始碼](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs)中。

## 相關主題 {#related-topics}

- [共識](/zh-hant/blockchain/consensus.md)
- [治理與執行階段升級](/zh-hant/blockchain/governance.md)
- [效能與指標](/zh-hant/guide/advanced/metrics.md)
- [公開通道質押規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
