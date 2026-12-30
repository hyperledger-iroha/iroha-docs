---
translation_locale: zh-hans
translation_source: /guide/security/index.md
translation_source_hash: d9790d9ca7ea3e55f26c523da8e16d05977fe5effd9496d3368788f498d42fd4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 安全 {#security}

像保护任何处理敏感数据和价值的系统一样，保护 Iroha 部署的安全。保护签名密钥、网络访问、节点运维、监控和安全事件响应。使用账本并不意味着不再需要这些控制措施。

## 导航 {#navigation}

本节介绍保护 Iroha 网络安全的各个方面。要了解更多信息，从以下主题中选择一个：

- [安全原则](./security-principles.md)：

  保护数据和降低泄露风险的核心原则。

- [虚拟专用网络](./vpn.md)：

  如何在私有部署或联盟部署中，使用 VPN 限制对等节点之间的访问、Torii 访问和运维人员访问。

- [运维安全](./operational-security.md)：

  针对访问、监控、安全事件响应和运维人员工作站的日常控制措施。

- [欺诈监控](./fraud-monitoring.md)：

  如何使用账本事件、查询、权限和运维信号来检测可疑活动，并保留响应证据。

- [密码安全](./password-security.md)：

  密码熵、强密码的构造和常见的失效模式。

- [公钥密码学](./public-key-cryptography.md)：

  公钥加密、签名和经过认证的通信。

  - [生成加密密钥](./generating-cryptographic-keys.md)：

    使用 `kagami` 生成受支持的加密密钥。

  - [存储加密密钥](./storing-cryptographic-keys.md)：

    使用适合部署的分层控制措施存储加密密钥。
