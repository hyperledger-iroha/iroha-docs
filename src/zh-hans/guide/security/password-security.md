---
translation_locale: zh-hans
translation_source: /guide/security/password-security.md
translation_source_hash: 093be5b91700b9a6f85b45dc873c8c29d90397d5c9e3c842a77bfb03e97b37da
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 密码安全 {#password-security}

密码可以保护运维控制台、机密存储、备份和本地密钥文件。密码只是其中一项控制措施。应将它与安全的密钥保管、访问控制以及可用的多因素身份验证结合使用。

## 使用唯一的随机生成密码 {#use-unique-generated-passwords}

- 为每个账户和环境生成不同的密码。
- 使用密码管理器创建并存储较长的随机密码。
- 只有当各个单词是从足够大的词表中随机选出时，才使用由多个单词组成的密码短语。
- 不要在密码中使用姓名、日期、地址、引文、键盘排列规律或重复使用的片段。
- 如果服务支持，使用由服务生成的令牌或加密密钥，而不是由人输入的密码。

长度和不可预测性比装饰性的字符替换更重要。在容易猜到的单词中加入一个符号，并不能使结果变得安全。

## 保护基于密码的账户 {#protect-password-based-accounts}

- 在可用时启用能够抵御网络钓鱼的多因素身份验证。
- 对反复出现的身份验证失败应用速率限制、锁定策略和告警。
- 只通过经过身份验证的加密信道发送密码。
- 不要让密码和恢复码出现在日志、命令行、源代码仓库、配置文件、工单和聊天中。
- 在服务器端存储密码验证值时，使用加盐且内存困难的密码哈希函数，并采用适合该部署的参数。

## 存储、恢复与更换 {#storage-recovery-and-replacement}

- 使用经过审计的密码管理器，并对其进行加密备份，备份应经过测试。
- 将恢复码与其所恢复的设备分开存放。对于恢复材料，受到保护的离线纸质副本可能是合适的做法。
- 限制对密码管理器导出文件和备份介质的访问。
- 在怀疑密码泄露、发现未经授权的重复使用，或发生策略要求更换密码的事件后，更换密码。
- 在生产环境上线前测试账户恢复流程。

::: warning

用于解锁私钥的密码，并不能使该私钥已泄露的副本变得安全。如果怀疑私钥泄露，按照部署的密钥更换或吊销流程操作。

:::

参见[运维安全](./operational-security.md)和[存储加密密钥](./storing-cryptographic-keys.md)。
