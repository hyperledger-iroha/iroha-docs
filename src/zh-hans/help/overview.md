---
translation_locale: zh-hans
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 故障排除 {#troubleshooting}

本部分旨在帮助你解决使用 Iroha 时遇到的问题。如果出现问题，首先[检查密钥](#check-the-keys)。如果这没有帮助，查看各个阶段的故障排除说明：

- [排查安装问题](./installation-issues.md)
- [排查配置问题](./configuration-issues.md)
- [排查部署问题](./deployment-issues.md)
- [排查集成问题](./integration-issues.md)

如果此处没有描述你遇到的问题，通过 [Telegram](https://t.me/hyperledgeriroha) 联系我们。

## 检查密钥 {#check-the-keys}

大多数问题都是由密钥不匹配引起的。因此，我们建议遵循以下规则：**如果出现问题，首先检查密钥**。

简单说明如下：当对等节点的密钥与受信任对等节点数组中的密钥不匹配时，无法区分由此产生的错误消息，因为区分它们会暴露对等节点的公钥。在调查更高层的故障之前，先在每个对等节点上比较以下值：

- [`public_key`](/zh-hans/reference/peer-config/params.md#param-public-key) 与节点的 `secrets/validator.key` 中的密钥
- [`trusted_peers`](/zh-hans/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/zh-hans/reference/peer-config/params.md#param-trusted-peers-pop)，其中必须包含每个验证节点的持有证明

`iroha3d --config <file> --check-config` 会报告与 `public_key` 不匹配的私钥。

如有疑问，[生成一对新密钥](/zh-hans/guide/security/generating-cryptographic-keys.md)。
