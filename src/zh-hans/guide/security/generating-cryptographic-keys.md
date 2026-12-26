---
translation_locale: zh-hans
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 生成加密密钥 {#generating-cryptographic-keys}

使用 `kagami keys` 为 Iroha 3 生成客户端、对等节点和验证节点的密钥材料。如果要准备一个完整的节点，则改用 `kagami node init`。它会同时创建验证节点密钥、传输密钥和流式传输密钥，以及一份初始配置。参见[网络部署密钥](/zh-hans/guide/configure/keys-for-network-deployment.md)。

## 基本用法 {#basic-usage}

在 Iroha 源码检出目录中运行：

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

父目录必须已存在，而目标目录不得存在。Kagami 会创建目标目录，并使其只能由你打开。`kagami` 以 `0600` 模式写入 `public.key` 和 `private.key`，并且不会输出密钥材料。使用 `--pop` 时，它还会写入 `pop.hex`。

在 Kagami 无法强制执行这些仅限所有者的文件系统规则的平台上，`--out-dir` 会一律拒绝执行。私钥文件是未加密的导出文件，而不是硬件签名器或不可导出的生产签名器。将其导入经批准的保管边界，并按照部署流程删除该导出文件。

## 算法 {#algorithms}

如果不指定 `--algorithm`，Kagami 会创建 ML-DSA-65 密钥。最常用的选项如下：

| `--algorithm` | 名称 | 用途 |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | 必须能够抵御量子计算机攻击的账户和验证节点。密钥和签名要大得多 |
| `ed25519` | Ed25519 | 客户端账户，以及每个节点的传输身份和流式传输身份 |
| `secp256k1` | secp256k1 | 需要此曲线的客户端账户，例如为了复用现有钱包 |
| `bls_normal` | BLS-normal | 验证节点。这是 `kagami node init` 的默认值 |

Kagami 还提供 `ml-dsa-87`、`aigis-sig2-sm3`、`bls_small` 和 GOST R 34.10-2012 参数集。它不生成 SM2 密钥。

密钥只能在允许其算法的网络上使用。账户可用的算法列表是链上参数 `crypto_admission_policy_v1`，在创世区块中设置。可以从任意节点读取该参数。响应在 `allowed_signing` 中列出这些算法：

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

使用以下命令检查你的构建所支持的确切算法：

```bash
cargo run --bin kagami -- keys --help
```

## 确定性开发密钥 {#deterministic-development-keys}

对于可重现的测试数据，传入一个编码为 64 个十六进制字符的 32 字节种子。可以选择添加 `0x` 前缀：

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

种子属于私钥材料。仅在本地开发和测试中使用确定性种子。省略 `--seed-hex`，即可使用操作系统提供的随机数生成生产密钥。

## BLS 共识密钥与持有证明 {#bls-consensus-keys-and-proofs-of-possession}

验证节点使用 BLS-normal 或 ML-DSA-65 密钥，并且同一网络的所有验证节点使用相同的算法。持有证明（PoP）表明运维人员持有该私钥。使用以下命令生成 BLS-normal 密钥及其 PoP：

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` 仅对 `bls_normal` 和 `ml-dsa` 有效；它会在保管目录中添加 `pop.hex`。已签名的创世区块要求每个投票的验证节点都有匹配的 PoP。在对等节点配置中，`trusted_peers_pop` 列出验证节点及其 PoPs。不在该列表中的受信任对等节点是观察节点。空列表表示未定义任何验证节点。节点会拒绝无效、重复或属于不受信任对等节点的 PoP。

## 保管输出 {#custody-output}

`kagami keys` 需要 `--out-dir`，并且绝不会将私钥材料写入标准输出。从生成的目录中读取 `public.key`、`private.key` 和可选的 `pop.hex`。每个文件包含一个规范值，后跟一个换行符，因此可以直接进行基于明确文件的自动化处理：

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

以 Markdown 格式输出完整的 Kagami 帮助：

```bash
cargo run --bin kagami -- advanced markdown-help
```
