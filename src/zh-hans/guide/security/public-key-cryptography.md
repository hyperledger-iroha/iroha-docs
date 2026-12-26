---
translation_locale: zh-hans
translation_source: /guide/security/public-key-cryptography.md
translation_source_hash: c1cb678143fd2ccb8acb38549dfa34d3f09156bc99a11ee41dffef10849f585b
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 公钥密码学 {#public-key-cryptography}

公钥密码学使用一对相互关联的公钥和私钥。公钥可以共享。私钥必须始终由授权账户控制。安全性取决于使用受支持的算法、以安全的随机性生成密钥，以及保护私钥。

## 数字签名 {#digital-signatures}

签名者使用私钥创建数字签名。验证者使用对应的公钥检查该签名。

有效的签名表明已签名的字节没有被更改，并且私钥的持有者批准了这些字节。签名本身并不能识别某个人的身份。身份取决于公钥或账户控制器的注册和治理方式。

签名为完整性和授权提供证据。它们不会加密已签名的内容。

Iroha 支持多种签名算法，包括 Ed25519、secp256k1 和 ML-DSA-65。ML-DSA-65 旨在抵御量子计算机的攻击。每个网络自行决定其账户可以使用哪些算法。参见[算法](./generating-cryptographic-keys.md#algorithms)。

## 公钥加密 {#public-key-encryption}

某些公钥方案使用接收方的公钥加密数据。接收方使用对应的私钥解密该数据。加密和签名是相互独立的操作，可以使用不同的密钥或算法。

Iroha 交易签名不会使公开的账本数据变为机密。如果载荷内容必须保密，使用部署所批准的保密机制。

## 客户端侧的密钥 {#keys-on-the-client-side}

每笔交易都必须满足所配置的账户控制器策略。简单账户可以使用一个签名密钥。受治理的账户可以使用更复杂的控制器策略。

客户端软件必须保护私钥和其他控制器材料。明文客户端配置只适用于本地开发和受控测试。生产环境的集成应使用机密管理器、由硬件支持的密钥存储、隔离的签名服务，或其他经过审计的签名边界。

为不同的环境和用途使用不同的密钥。重复使用同一个密钥会将这些用途关联起来，并扩大密钥泄露的影响。

参见[生成加密密钥](./generating-cryptographic-keys.md)、[存储加密密钥](./storing-cryptographic-keys.md)和[运维安全](./operational-security.md)。
