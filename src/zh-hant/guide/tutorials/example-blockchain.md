---
translation_locale: zh-hant
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 範例網路：會員俱樂部 {#example-network-a-members-club}

本教學會在本機網路上建置一個小型但完整的應用程式。一個俱樂部有繳交會費的會員、由兩個人控制的金庫，以及關於誰可以成為會員的自有規則。

您會將 Iroha 的下列部分結合使用：

| 俱樂部的需求 | Iroha 的對應部分 |
| --- | --- |
| 有人負責建立俱樂部 | [管理員帳戶](#_1-start-the-network) |
| 任何人都不能單獨動用資金 | [多重簽章金庫](#_3-create-the-treasury) |
| 會員每月繳費，無需提醒 | [具有時間觸發器的合約](#_4-collect-the-dues) |
| 會員之間無需互相信任即可交換資產 | [原子交換](#_5-exchange-two-assets) |
| 俱樂部有自己的存取規則 | [合約權限](#_6-add-your-own-access-rule) |

這部影片用兩分半鐘展示步驟 1 至 5。影片沒有聲音，文字為英文：

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

您需要 `iroha`、`iroha3d`、`kagami` 與 `musubi` 二進位檔，以及 `jq`。請參閱[安裝 Iroha](/zh-hant/get-started/install-iroha.md)。請在同一個終端機與同一個新目錄中執行所有命令。

## 1. 啟動網路 {#_1-start-the-network}

Kagami 會建立四個驗證節點，以及一個已有資金的帳戶。此帳戶是俱樂部的管理員：

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

如果電腦速度較慢而需要更多時間，請使用 `kagami localnet up --timeout 600`。

::: tip 金鑰在哪裡

帳本絕不包含私鑰。每把金鑰都保留在其擁有者的檔案或裝置中，網路只會看到簽章。請勿將金鑰、密碼或個人文件放入[中繼資料](/zh-hant/blockchain/metadata.md)：每個節點都會儲存它，而且您無法將它從歷史記錄中移除。請參閱[儲存密碼學金鑰](/zh-hant/guide/security/storing-cryptographic-keys.md)。

:::

## 2. 建立人員 {#_2-create-the-people}

請為每個人建立一個用戶端檔案。移轉操作會為他們提供支付費用所需的資金，並註冊他們的帳戶：

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice 與 Bob 是會員。Carol 與 Dan 負責保管金庫。

## 3. 建立金庫 {#_3-create-the-treasury}

金庫是一個[多重簽章帳戶](/zh-hant/cookbook/multisig.md)。它沒有私鑰。只有在兩位保管人都同意時，資金才能離開金庫：

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

角色是另一種分擔工作的方式。角色的每位持有者都可以**單獨**行動。日常工作請使用角色，需要多人共同完成的動作請使用多重簽章帳戶。

## 4. 收取會費 {#_4-collect-the-dues}

此合約會保存會員清單。時間觸發器每分鐘呼叫一次 `collect`，讓您可以觀察它的運作。真正的俱樂部會使用 30 天：

<<< @/public/examples/contracts/dues.ko{kotodama}

計時器只在區塊中執行，而閒置的網路不會產生區塊。設定 `native_progress_attempts` 後，驗證節點會在到了收取會費的時間時產生一個區塊。請參閱[閒置網路上的排程](/zh-hant/blockchain/triggers.md#schedules-on-an-idle-network)。

在 Iroha 3 中，帳戶沒有網域，因此不存在「某個網域的所有帳戶」。合約改為保存自己的清單。這樣也更安全：一個人只有透過自己的簽章才能成為會員。

請將合約儲存為 `dues.ko`。[Musubi](/zh-hant/guide/tutorials/musubi.md) 會建置並部署它，也會向它送出呼叫。合約的名稱屬於某個網域，因此管理員要先租用一個網域。下列兩個函式可以減少之後的輸入：

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

每次呼叫會先為整個 gas 上限預留費用，此處約為 75 XOR。之後只支付實際使用的 gas，不到 1 XOR。

部署合約，並設定其初始狀態：

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` 也會為它自己的範例建立一個測試。執行 `musubi test` 之前，請先替換該測試。

合約以自己的帳戶身分執行動作。它需要兩項權利，每一項都由相應物件的擁有者授予：

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

在這裡，所有人共用一個終端機。在真正的俱樂部中，每位會員都有自己的一份套件副本，而且只有自己的用戶端檔案。

請等待一分鐘以上，然後讀取結果：

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` 會顯示兩位會員與收取次數，其中包括第一位會員加入之前的收取。有兩位會員時，金庫每次增加 10 XOR。想要停止繳費的會員應呼叫 `leave`，並撤銷該權限。

::: warning 沒有限額的權限

`CanTransferAsset` 沒有最高金額。會員信任合約的程式碼，而合約的擁有者可以替換該程式碼。請將這類合約的擁有權交給多重簽章帳戶，並公開原始碼。

:::

## 5. 交換兩種資產 {#_5-exchange-two-assets}

Alice 與 Bob 想要交換資產，而不需要由第三人持有這兩種資產。在此合約中，`accept` 會在一筆交易中完成兩筆移轉。如果其中一筆失敗，兩筆都不會發生：

<<< @/public/examples/contracts/exchange.ko{kotodama}

首先，管理員建立第二種資產，也就是俱樂部的點數，並將其中 10 點交給 Alice：

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

請將合約儲存為 `exchange.ko`，並加以部署。它沒有 `hajimari` 函式，因此您可以立即使用它。Alice 以 6 XOR 出售 3 點。每一方都只允許合約移轉自己要付出的資產：

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

現在 Bob 有 3 點，Alice 有 7 點：

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

若要查看這項保護，請讓 Alice 出售的點數多於她所擁有的點數。網路會拒絕 Bob 的 `accept`。他保留自己的 6 XOR，只需支付手續費。對於機構之間的買賣，請使用[結算指令](/zh-hant/blockchain/payments.md#settle-trades)。它們不需要合約。

## 6. 新增自己的存取規則 {#_6-add-your-own-access-rule}

俱樂部想要自己的規則：只有會員可以進入。為此，您不需要變更網路。一個具有自己權限的合約就已足夠：

<<< @/public/examples/contracts/club.ko{kotodama}

[讓合約管理存取權](/zh-hant/blockchain/executor.md#let-a-contract-manage-access)說明了合約如何授予 `Member`。相較之下，適用於網路中**每一筆**交易的規則需要新的執行器。[替換執行器](/zh-hant/blockchain/executor.md#replace-the-executor)說明了相關命令、風險與審查。

## 中繼資料還是金鑰 {#metadata-or-keys}

俱樂部將三類資料儲存在三個位置：

| 資料 | 位置 | 原因 |
| --- | --- | --- |
| 私鑰 | 每個人的裝置或檔案 | 誰擁有金鑰，誰就控制帳戶 |
| 會員清單、未成交的報價 | 合約的狀態 | 每次變更都必須受到合約規則的保護 |
| 顯示名稱、俱樂部規則的連結 | 帳戶或網域的[中繼資料](/zh-hant/blockchain/metadata.md) | 它描述一個物件，每個具有讀取權限的人都能看到它 |

## 停止網路 {#stop-the-network}

```bash
kagami localnet down
```

帳本會保留在磁碟上。`kagami localnet up` 會從您停止的地方繼續，而 `kagami localnet reset local` 會淘汰此帳本。

## 相關頁面 {#related-pages}

- [加權多重簽章](/zh-hant/cookbook/multisig.md)
- [建置與部署智慧合約](/zh-hant/cookbook/smart-contracts.md)
- [觸發器](/zh-hant/blockchain/triggers.md)
- [權限與角色](/zh-hant/cookbook/permissions-and-roles.md)
