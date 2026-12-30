---
translation_locale: zh-hans
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# 账户与别名 {#accounts-and-aliases}

## 结果 {#outcome}

安全地使用不含域的规范 I105 账户 ID，以及单独绑定的可读别名（例如 `treasury@payments.universal`）。你将查看 Taira 账户，派生自己的规范 ID，并解析别名。在本地网络上，你还将注册第二个账户，并为自己的账户设置别名。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Python 3.11 或更高版本，以及当前的 `iroha` CLI。
- 查看自己的账户时，需要来自[连接到 Taira](./connect-to-taira.md) 的 `taira.client.toml`。
- 通过 Taira 水龙头或网络受治理的接入流程开通的账户；在此之前，不要期望针对特定账户的读取会成功。
- 对于写入步骤，需要[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 中的本地网络，以及 `kagami` 和 `musubi` 二进制文件。

## 步骤 {#steps}

### 1. 查看 Taira 上的规范账户 {#_1-inspect-canonical-accounts-on-taira}

公开账户列表始终返回规范的 I105 ID。别名是可选的。使用 `select` 请求别名：

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` 中的 ID 可用于要求严格的账户字段。不要在其后附加域。别名是面向用户的查找键，而不是另一个规范身份。

### 2. 派生并规范化你的 Taira I105 ID {#_2-derive-and-normalize-your-taira-i105-id}

只从本地配置中读取公钥。对于不同的公共网络配置方案，同一公钥的编码也不同，因此应显式选择 `taira`。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

规范化后的值应与 `TAIRA_ACCOUNT_ID` 完全相同。该 ID 是对公钥的承诺：它标识账户，但不会透露公钥。

### 3. 读取账户及其资产 {#_3-read-the-account-and-its-assets}

账户开通后，直接查询该账户，并列出一页有界的资产。在路径中使用 I105 值之前，先对其进行 URL 编码。

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

在最后一页上，`next_cursor` 为 `null`。否则，将其作为 `cursor` 传回。

### 4. 查找绑定到账户的别名 {#_4-look-up-aliases-bound-to-the-account}

逆解析器接受一个准确的规范帐户 ID.公开数据空间行可以在没有请求签名标题的情况下读取;限制的数据空间需要授权签署的请求.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` 是有效结果：账户并不需要别名。如果存在绑定，解析其确切的完全限定别名，并比较返回的账户 ID：

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. 在本地网络上注册账户 {#_5-register-an-account-on-a-local-network}

Kagami 可以使用新密钥创建客户端配置。以下命令在 `./localnet/clients/alice.toml` 中为 `alice` 创建一份配置。输出目录必须是新目录或空目录，因此以后创建更多配置时，应使用另一个 `--out-dir`：

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` 是所生成本地网络的地址前缀。如果注册的 ID 对应的私钥已丢弃，创建的账户将无法使用，因此将 `alice.toml` 与你的其他本地密钥一起保存。

### 6. 在本地网络上绑定别名 {#_6-bind-an-alias-on-a-local-network}

与域一样，别名是租用的名称。首先获取一个用于容纳别名的域：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

然后为客户端账户描述别名 `treasury@docs.universal`。报价保护为租金设定上限，并指明你接受的价格策略：

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` 是账户别名价格策略的 ID。为变更生成计划，查看报价中的租金，并在一分钟内应用该计划：

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

解析得到的 `account_id` 是 `OWNER` 的值。

::: warning 权限边界

Taira 水龙头可以创建领取者的账户，但这并不授予一般的账户注册权限或别名管理权限。注册另一个账户可能需要 `CanRegisterAccount`。别名还需要有效的租约，以及对其所在域或数据空间的权限。

:::

## 验证 {#verify}

证明配置中的公钥、I105 编码和别名绑定都指向同一个规范账户 ID：

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

存储规范账户 ID。对签名、权限和交易指令使用规范 ID。在应用程序边界解析别名。保留该操作所使用的规范账户 ID。

## 故障排除 {#troubleshooting}

- 解析错误或前缀错误通常表示地址是针对另一个网络配置方案编码的。使用 `--profile taira` 进行规范化，并拒绝不匹配的地址。
- 账户返回 `404` 表示该账户尚不存在。在发送写入操作之前，先完成水龙头领取。
- 反向解析器返回 `total: 0` 表示没有绑定可见的别名，并不表示账户查找失败。
- `401`或`403`来自一个别名路线表示数据空间有限或精确解析权限不足.不要作为倒退使用宽的前搜索.
- 在要求规范 I105 ID 的地方，并非都接受可读的 `name@domain.dataspace` 值。应先解析它。
- 如果本地账户注册成功，但 Taira 拒绝注册，区别在于授权。应获取 `CanRegisterAccount`；不要通过更改账户 ID 来绕过验证。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的规范账户地址实现](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- 固定提交中的[账户端点 Torii 冒烟测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs)与[别名路由测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [账户](/zh-hans/blockchain/accounts.md)
- [数据模型别名](/zh-hans/blockchain/data-model.md#aliases)
- [命名约定](/zh-hans/reference/naming.md)
- [权限令牌](/zh-hans/reference/permissions.md)
