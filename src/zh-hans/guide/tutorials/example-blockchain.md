---
translation_locale: zh-hans
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 示例网络：会员俱乐部 {#example-network-a-members-club}

本教程在本地网络上构建一个小而完整的应用。一个俱乐部有缴纳会费的会员、由两个人控制的金库，以及关于谁可以成为会员的自有规则。

你将把 Iroha 的以下部分结合起来使用：

| 俱乐部的需求 | Iroha 的对应部分 |
| --- | --- |
| 有人负责建立俱乐部 | [管理员账户](#_1-start-the-network) |
| 任何人都不能单独动用资金 | [多签金库](#_3-create-the-treasury) |
| 会员每月缴费，无需提醒 | [带有时间触发器的合约](#_4-collect-the-dues) |
| 会员之间无需互相信任即可交换资产 | [原子交换](#_5-exchange-two-assets) |
| 俱乐部有自己的访问规则 | [合约权限](#_6-add-your-own-access-rule) |

这段视频用两分半钟展示步骤 1 至 5。视频没有声音，文字为英文：

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

你需要 `iroha`、`iroha3d`、`kagami` 和 `musubi` 二进制文件，以及 `jq`。参见[安装 Iroha](/zh-hans/get-started/install-iroha.md)。在同一个终端和同一个新目录中运行所有命令。

## 1. 启动网络 {#_1-start-the-network}

Kagami 创建四个验证节点和一个已有资金的账户。该账户是俱乐部的管理员：

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

如果计算机较慢，需要更多时间，使用 `kagami localnet up --timeout 600`。

::: tip 密钥在哪里

账本从不包含私钥。每个密钥都保留在其所有者的文件或设备中，网络只能看到签名。不要将密钥、密码或个人文件放入[元数据](/zh-hans/blockchain/metadata.md)：每个节点都会存储它，而且你无法将它从历史记录中删除。参见[存储加密密钥](/zh-hans/guide/security/storing-cryptographic-keys.md)。

:::

## 2. 创建人员 {#_2-create-the-people}

为每个人创建一个客户端文件。转移操作为他们提供用于支付费用的资金，并注册他们的账户：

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

Alice 和 Bob 是会员。Carol 和 Dan 负责保管金库。

## 3. 创建金库 {#_3-create-the-treasury}

金库是一个[多签账户](/zh-hans/cookbook/multisig.md)。它没有私钥。只有两位保管人都同意，资金才能离开金库：

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

角色是另一种分担工作的方式。角色的每个持有者都可以**单独**行动。日常任务使用角色，需要多人共同完成的操作使用多签账户。

## 4. 收取会费 {#_4-collect-the-dues}

该合约保存会员列表。时间触发器每分钟调用一次 `collect`，这样你就可以观察它的工作过程。真正的俱乐部会使用 30 天：

<<< @/public/examples/contracts/dues.ko{kotodama}

定时器只在区块中运行，而空闲的网络不会产生区块。设置 `native_progress_attempts` 后，验证节点会在到了收取会费的时间时产生一个区块。参见[空闲网络上的计划](/zh-hans/blockchain/triggers.md#schedules-on-an-idle-network)。

在 Iroha 3 中，账户没有域，因此不存在“某个域的所有账户”。合约改为保存自己的列表。这样也更安全：一个人只有通过自己的签名才能成为会员。

将合约保存为 `dues.ko`。[Musubi](/zh-hans/guide/tutorials/musubi.md) 会构建并部署它，还会向它发送调用。合约的名称属于某个域，因此管理员先租用一个域。下面的两个函数可以减少之后的输入：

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

每次调用首先为其全部 gas 限额预留费用，此处约为 75 XOR。之后，它只为实际使用的 gas 付费，不到 1 XOR。

部署合约，并设置其初始状态：

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` 还会为它自己的示例创建一个测试。在运行 `musubi test` 之前，替换该测试。

合约以自己的账户身份执行操作。它需要两项权利，每一项都由相应对象的所有者授予：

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

在这里，所有人共用一个终端。在真正的俱乐部中，每个会员都有自己的一份软件包副本，并且只有自己的客户端文件。

等待一分钟以上，然后读取结果：

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` 显示两名会员和收取次数，其中包括第一名会员加入之前的收取。有两名会员时，金库每次增加 10 XOR。想要停止缴费的会员调用 `leave`，并撤销该权限。

::: warning 没有限额的权限

`CanTransferAsset` 没有最高金额。会员信任合约的代码，而合约的所有者可以替换该代码。将这类合约的所有权交给多签账户，并公开源代码。

:::

## 5. 交换两种资产 {#_5-exchange-two-assets}

Alice 和 Bob 想要交换资产，而不需要由第三人持有这两种资产。在此合约中，`accept` 在一笔交易中完成两笔转移。如果其中一笔失败，两笔都不会发生：

<<< @/public/examples/contracts/exchange.ko{kotodama}

首先，管理员创建第二种资产，即俱乐部的积分，并将其中 10 个积分交给 Alice：

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

将合约保存为 `exchange.ko`，并进行部署。它没有 `hajimari` 函数，因此你可以立即使用它。Alice 以 6 XOR 出售 3 个积分。每一方都只允许合约转移自己要付出的资产：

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

现在 Bob 有 3 个积分，Alice 有 7 个：

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

要查看这种保护，让 Alice 出售的积分多于她拥有的积分。网络会拒绝 Bob 的 `accept`。他保留自己的 6 XOR，只需支付手续费。对于机构之间的买卖交易，使用[结算指令](/zh-hans/blockchain/payments.md#settle-trades)。它们不需要合约。

## 6. 添加自己的访问规则 {#_6-add-your-own-access-rule}

俱乐部想要自己的规则：只有会员可以进入。为此，你不需要更改网络。一个具有自己权限的合约就足够了：

<<< @/public/examples/contracts/club.ko{kotodama}

[让合约管理访问权限](/zh-hans/blockchain/executor.md#let-a-contract-manage-access)说明了合约如何授予 `Member`。相比之下，适用于网络中**每一笔**交易的规则需要新的执行器。[替换执行器](/zh-hans/blockchain/executor.md#replace-the-executor)介绍了相关命令、风险和审查。

## 元数据还是密钥 {#metadata-or-keys}

俱乐部将三类数据存储在三个位置：

| 数据 | 位置 | 原因 |
| --- | --- | --- |
| 私钥 | 每个人的设备或文件 | 谁拥有密钥，谁就控制账户 |
| 会员列表、未成交的报价 | 合约的状态 | 每次更改都必须受到合约规则的保护 |
| 显示名称、俱乐部规则的链接 | 账户或域的[元数据](/zh-hans/blockchain/metadata.md) | 它描述一个对象，每个具有读取权限的人都能看到它 |

## 停止网络 {#stop-the-network}

```bash
kagami localnet down
```

账本保留在磁盘上。`kagami localnet up` 会从你停止的位置继续，而 `kagami localnet reset local` 会停用此账本。

## 相关页面 {#related-pages}

- [加权多签](/zh-hans/cookbook/multisig.md)
- [构建并部署智能合约](/zh-hans/cookbook/smart-contracts.md)
- [触发器](/zh-hans/blockchain/triggers.md)
- [权限与角色](/zh-hans/cookbook/permissions-and-roles.md)
