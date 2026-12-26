---
translation_locale: zh-hans
translation_source: /blockchain/ram-lfe.md
translation_source_hash: bd60a7643aef0f29ab77b909feca12c3235c7e255ea6cc7581492b3f69a03ce5
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# RAM-LFE {#ram-lfe}

RAM-LFE 是 Iroha 用于隐藏函数求值的策略和回执层。策略所有者在账本上注册一个程序，持有该程序秘密值的节点对输入求值，调用方则获得一个输出及其签名回执。它的主要用途是标识符认领：将电话号码或电子邮件地址与账户关联，而无需在账本上写入原始值。

目前可用的路径并非盲计算。策略所有者和提供服务的节点都能看到原始输入。在生产环境中不能对加密输入执行计算，因为 BFV 加密配置方案不安全，并且完整的隐藏程序证明关系尚未实现。

## 当前可用性 {#current-availability}

| 后端 | 当前行为 |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | 可与 `signed` 回执一起使用。节点对其收到的输入计算带密钥的哈希值。它不提供加密输入的隐私保护。 |
| `bfv-affine-v1` | 生产环境中的注册、激活、恢复、执行和回执准入都会拒绝此配置方案。 |
| `bfv-programmed-v1` | 生产环境中的注册、激活、恢复、执行和回执准入都会拒绝此配置方案。 |

后端名称是精确的协议值。策略元数据可能描述的是不可用的后端。对其进行解码并不会启用执行。Taira 只允许 `signed` 模式的 BFV 执行。`proof` 模式仍然不可用。

## 认领标识符 {#claim-an-identifier}

标识符策略指定一个命名空间（例如 `phone#retail` 或 `email#retail`）、一条规范化规则，以及将规范化后的值转换为不透明标识符的 RAM-LFE 程序。规范化规则包括 `Exact`、`LowercaseTrimmed`、`PhoneE164`、`EmailAddress` 和 `AccountNumber`。

1. 所有者使用 `RegisterRamLfeProgramPolicy` 注册程序，使用 `RegisterIdentifierPolicy` 注册标识符策略，然后分别使用 `ActivateRamLfeProgramPolicy` 和 `ActivateIdentifierPolicy` 激活它们。
2. 所有者为将要持有该标识符的账户签署 `POST /v1/accounts/{account_id}/identifiers/claim-receipt`。请求体携带规范化后的值和一个新的私密 nonce。第一次调用准备输出的打开值；第二次调用带上该打开值，返回认领回执。
3. 所有者或该账户在回执过期之前，使用它提交 `ClaimIdentifier`。该账户必须具有通用账户 ID（UAID）。
4. 之后，所有者调用 `POST /v1/identifiers/resolve` 查找某个值对应的账户。`RevokeIdentifier` 移除认领。

回执的有效期最长为 120 秒。`phone#retail` 中的电话号码认领还需要由另一个独立认证方签署的声明，证明该号码采用规范的 E.164 格式。

在 Python 中，使用 `ToriiClient` 上的 `prepare_identifier_claim`、`issue_identifier_claim_receipt` 和 `resolve_identifier`，以及 `TransactionDraft.claim_identifier`。在 JavaScript 中，使用 `issueIdentifierClaimReceipt` 和 `resolveIdentifier`。

### 谁能看到什么 {#who-sees-what}

| 读取方 | 可见内容 |
| --- | --- |
| 任何能读取账本的人 | 策略、不透明标识符、账户及其 UAID、回执哈希值，以及验证时间和过期时间。看不到电话号码或电子邮件地址。 |
| 策略所有者 | 由其提交的原始值 |
| 运行该程序的节点 | 原始值和程序秘密值 |
| 任何获得程序秘密值的人 | 足以验证猜测的信息。电话号码和电子邮件地址很容易枚举，因此应像对待这份名单本身一样对待该秘密值。 |

### 运行服务 {#run-the-service}

只有当 `[torii.ram_lfe]` 列出某个程序时，节点才会为其提供服务。`programs` 中的每个条目都包含 `program_id`、派生秘密值 `secret_hex`、`hidden_program_hex`、用于签署回执的 ML-DSA-87 密钥 `signer_private_key`，以及 `receipt_ttl_ms`。此文件必须保密。

策略所有者也可以直接运行程序。`POST /v1/ram-lfe/programs/{program_id}/execute` 在由所有者签名的请求中接受 `normalized_input`（最多 512 个字符）和 `input_nonce`（64 个小写十六进制字符）。`GET /v1/ram-lfe/program-policies` 和 `GET /v1/identifier-policies` 列出策略，`POST /v1/ram-lfe/receipts/verify` 检查回执。

## Torii 路由 {#torii-routes}

在 Taira 上，已注册且处于活动状态的 BFV 程序的所有者可以在 Rust 中，使用经过独立验证的策略调用 `Client::execute_taira_bfv_program(policy, input)`。客户端加密输入，对 `POST /v1/ram-lfe/programs/{program_id}/execute` 请求签名，并检查解析方的回执。

只使用公开的合成数据。Taira 上的 SoraCloud FHE 作业需要权限，并使用固定的测试密钥，任何人都可以用该密钥解密数据。这些测试不构成任何安全合格性验证。

**独立的已签名 RNS-BGV 挑战测试**

在 Taira 上，已注册的账户可以通过 `POST /v1/ram-lfe/taira/affine` 测试 RNS-BGV 乘法和仿射 RAM-LFE 求值。只使用公开的测试数据。节点可以看到全部 32 个输入字节，并且不签发回执。CLI 在本地检查结果。

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**生产环境限制**

Torii 不接受 HKDF 程序的加密输入。因已知不安全配置方案而拒绝时，返回 HTTP 503 和 `ram_lfe_encryption_unavailable`。本地 SDK 的明文加密辅助函数也会在处理输入之前拒绝。种子、噪声参数、回执模式和节点配置都无法启用该配置方案。

带类型的策略、密文请求和回执模型仍然可用。解码器会拒绝未知的后端名称和模式。构造密文请求并不能证明其安全性或可准入性。应将功能是否可用与 JSON 解码是否成功区分开来。

账户、别名和费用赞助的设置无需标识符认领即可进行。切勿将私人联系方式放入公开别名、交易元数据或世界状态中作为替代。

## 密文、打开值与回执 {#ciphertext-openings-and-receipts}

执行响应包含输出和执行回执。对于 HKDF 程序，输出是不透明的带密钥哈希数据。对于 BFV 程序，输出是密文，不含明文打开值。密文的哈希值不是明文的哈希值。解析方的签名只认证解析方的断言，并不证明加密执行或明文输出是正确的。

标识符验证会根据独立固定的授权账户、签名、程序身份、密文、参数摘要和求值密钥摘要以及有效期，检查单独提供的承诺打开值。应独立于不受信任的策略响应，获取网络、策略所有者、程序和授权账户的信任锚。

电话号码认领还要求由固定的规范性认证方签署认证声明，证明输入采用规范的 E.164 格式，并要求提供限定于网络的带密钥作废符。仅凭承诺的打开值，既不能证明输入已规范化，也不能证明其在随机化密文之间的唯一性。这些检查无法弥补不安全的加密。

## 生产环境无法使用加密的原因 {#why-encryption-is-unavailable}

该诊断用构造使密文模数和公钥误差都能被明文模数整除。约化到明文环会从公钥等式中消除误差。签名和执行证明无法恢复隐私。确定性的算术测试数据不是安全性的证据，绝不能用于加密应用数据。

## 激活要求 {#requirements-for-activation}

替代方案需要明确的输入隐私保证和函数隐私保证、经过审查的密钥/密文准入、解密行为、正确性/噪声界限以及程序限制。其证明必须约束完整的解释器，并绑定输入、输出、程序和权威的策略上下文。

激活需要在资源限制不变的前提下，提供真实的正向证明和对抗性证明，经过独立的密码学审查，并完成已发布的 SDK/节点的合格性验证。开发者 API 必须自动选择合格的配置方案、安全的随机数和秘密值的所有权；应用只需提供其程序和输入，而不需要提供交互记录的内部细节或加密种子。
