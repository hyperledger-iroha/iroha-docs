---
translation_locale: zh-hans
translation_source: /blockchain/accounts.md
translation_source_hash: 69b907f86a37311116f259ff4f3309fce4729a5e5d3e4bae8d2fac1c4ce7226c
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 账户 {#accounts}

账户是可以签署交易并拥有账本状态的授权主体。`AccountId` 是规范的，不包含域：它由账户控制器派生，并以规范方式编码为 [I105](/zh-hans/reference/i105.md)。便于阅读的域和数据空间上下文属于单独的账户别名绑定。

## 结构 {#structure}

已注册的 `Account` 包含：

- `id`：规范的 `AccountId`
- `metadata`：任意账户元数据
- `label`：可选的稳定别名
- `uaid`：可选的通用账户 ID，供 Nexus 流程使用
- `opaque_ids`：绑定到该账户 UAID 的不透明标识符

用于创建账户的交易载荷是 `NewAccount`。它包含与已注册账户相同的身份、元数据、标签、UAID 和不透明 ID 字段，以及可选的 `controller`。

`uaid` 是对规范 `AccountId` 的补充，而不是替代。当 Nexus 服务需要跨数据空间使用稳定的用户或组织句柄、进行保护隐私的登记，或查找服务能力时，使用它。运行时维护 UAID 与账户之间的一对一索引，要求不透明标识符必须通过 UAID 附加，并拒绝重复或相互冲突的不透明标识符。Nexus 服务层的流程参见 [FHE 与 UAID](/zh-hans/blockchain/sora-nexus-services.md#fhe-and-uaid)。

## 账户控制器 {#account-controllers}

控制器定义账户如何授权操作。控制器有两种：

| 控制器 | 签名方式 |
| --- | --- |
| 单密钥 | 由一个密钥对为账户签名。默认客户端配置使用 Ed25519。 |
| 多签 | 由多个密钥签名。每个密钥都有权重，交易所需签名的权重总和必须达到阈值。 |

账户 ID 是对控制器的承诺：一个固定长度的值，可以标识密钥或策略，但不会将其泄露。单密钥账户首次签名时，网络会记录其密钥。多签账户在注册时必须声明其策略。参见[多签账户](/zh-hans/cookbook/multisig.md)。

客户端配置将签名授权主体与网络对等节点配置分开存储：

```toml
[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key = "802620..."
```

密钥格式参见[客户端配置](/zh-hans/guide/configure/client-configuration.md)和[密钥生成](/zh-hans/guide/security/generating-cryptographic-keys.md)。

账户还可以更改其控制方式：

- `AddSignatory`、`RemoveSignatory` 和 `SetAccountQuorum` 用于更改多签策略。这些指令由账户本身签署。
- `SetAccountRecoveryPolicy` 为拥有别名的账户指定监护人。如果所有者丢失密钥，足够数量的监护人可以批准新密钥。更改在等待期结束后生效，账户可以在等待期内将其取消。
- `SetAccountSigningKeyV1` 添加第二个密钥，该密钥用于签署 API 请求，但绝不签署交易。网络必须先激活此功能。

参见[指令参考](/zh-hans/reference/instructions.md#accounts-and-aliases)。

## 在 Taira 上试用 {#try-it-on-taira}

列出公共 Taira 测试网中的几个规范账户 ID：

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

要检查账户资产，从第一次调用的结果中复制一个账户 ID，并在将其放入路径之前进行 URL 编码。以下 Python 代码片段对列出的第一个账户执行此操作：

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

这些都是公开读取。创建或更新账户则是需要签名的交易，并且需要按照[连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)中的说明，完成由水龙头提供资金的 Taira 设置。

## 注册与权限 {#registration-and-permissions}

账户通过通用的 [`Register` 和 `Unregister`](/zh-hans/blockchain/instructions.md#un-register) 指令注册和注销。默认情况下，任何已注册的账户都可以注册其他账户。

只有账户本身，或持有针对该账户的 `CanUnregisterAccount` 权限的账户，才能将其注销。账户不能为注销自身支付费用，因为注销也会移除用于支付费用的余额。应使用费用赞助方，或将 `CanUnregisterAccount` 授予另一个账户，并由该账户发送指令。

Iroha 还可以在账户首次收到资产或 NFT 时创建该账户。链参数 `iroha:default_account_admission_policy` 对此进行控制：

| 设置 | 含义 | 默认值 |
| --- | --- | --- |
| `mode` | `ImplicitReceive` 在首次接收时创建账户。`ExplicitOnly` 要求先注册。 | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | 一笔交易可以通过这种方式创建的最大账户数 | 16 |
| `max_implicit_creations_per_block` | 一个区块可以通过这种方式创建的最大账户数 | 无限制 |
| `implicit_creation_fee` | 通过这种方式创建每个账户的费用 | 无 |
| `min_initial_amounts` | 每个资产定义的首次接收最低金额 | 无 |
| `default_role_on_create` | 新账户获得的角色 | 无 |

注册后，账户可以：

- 签署交易
- 持有资产和 NFT
- 拥有域、资产定义、触发器和合约
- 接收角色和权限令牌
- 存储元数据
- 在相应功能启用时，参与别名、密钥更换、恢复和 Nexus 身份流程

## 排查身份问题 {#troubleshooting-identity-issues}

如果交易意外被拒绝，检查以下各项：

- 客户端公钥与用于签名的私钥匹配
- 账户存在：它已被注册，或已收到某种资产
- 授权账户具有指令所需的权限
- 严格的账户字段使用规范的 I105 账户 ID，而可读名称通过有效的账户别名绑定解析

相关内容：

- [权限](/zh-hans/blockchain/permissions.md)
- [元数据](/zh-hans/blockchain/metadata.md)
- [客户端配置](/zh-hans/guide/configure/client-configuration.md)
- [SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)
