---
translation_locale: zh-hans
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 对等节点管理 {#peer-management}

对等节点是一个正在运行的 `iroha3d` 节点，由其公钥标识。有些对等节点是验证节点：它们提议区块并投票。其他对等节点是观察节点：它们跟随链并响应查询。本页说明如何为新网络选择验证节点、添加观察节点，以及注册或移除对等节点。

## 谁可以投票 {#who-can-vote}

| 共识模式 | 第一批验证节点 | 验证节点如何变化 |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | 在已签名的创世区块中列出 | 不会变化。要使用其他验证节点，创建新网络 |
| `npos` | 在已签名的创世区块中列出 | 每个纪元结束时，由选举从已注册并质押的候选人中选出 |

在两种模式下，验证节点组都恰好有 `3f + 1` 个成员，数量为 4 到 31，并且在最多 `f` 个成员发生故障时保持可用。每个验证节点都有一票。

在链上注册对等节点本身永远不会赋予它投票权。

## 创建第一批验证节点 {#create-the-first-validators}

每个运维人员都在自己的机器上创建密钥。私钥永远不会离开该机器。

<FlowScene name="networkCreation">

1. 每台验证节点主机创建自己的密钥。
2. 各主机只向网络创建者发送公开值。
3. 创建者检查每份持有证明，并签署创世区块。
4. 将相同的已签名文件发送到每台主机。
5. 每台主机检查其配置并启动。验证节点相互连接并提交区块。

</FlowScene>

1. 在每台验证节点主机上创建节点目录。使用其他验证节点能够访问的地址：

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. 每个运维人员将输出的 `validator:` 行发送给创建网络的人。该行只包含公开值：公钥、地址和持有证明，持有证明用于证明运维人员持有私钥。

3. 网络创建者使用所有这些行运行一个命令：

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami 验证每份证明，检查验证节点组的规模，并使用新密钥签署创世区块。

4. 将 `./network` 中的 `network.toml`、`genesis.signed.nrt`、`genesis.expected_hash` 和 `nexus-amx-context.v1.bin` 复制到每个节点目录。`./network/secrets/` 必须保密。

5. 在每台主机上检查配置并启动节点：

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

仅在新网络首次启动时使用 `--sumeragi-assert-fresh-key`。它声明该验证节点密钥从未签署过任何内容。验证节点丢失数据后，切勿使用它：该验证节点可能会签署两个相互冲突的投票。

:::

对于使用后量子 ML-DSA-65 密钥的验证节点，在每台主机上向 `kagami node init` 传入 `--validator-algorithm ml-dsa`。所有验证节点必须使用相同的算法。

## 添加观察节点 {#add-an-observer}

观察节点不需要注册，也没有投票权：

1. 在新主机上运行 `kagami node init`。
2. 将同样的四个网络文件复制到其节点目录。
3. 在其 `config.toml` 中设置角色：

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. 使用 `iroha3d --config node/config.toml` 启动它。

不要将观察节点的持有证明添加到 `trusted_peers_pop`。该列表只列出验证节点。没有证明的受信任对等节点会被视为观察节点。

要限制哪些对等节点可以连接到某个节点，设置 `network.allowlist_only = true`，并在 `network.allow_keys` 中列出它们的公钥。`network.deny_keys` 用于阻止个别对等节点。

## 注册对等节点 {#registering-peers}

NPoS 网络接受新的验证节点候选人。必须先在链上注册候选人的密钥，然后由其运维人员将其注册为验证节点并质押。下一次选举即可选中它。

### 1. 向用户授予权限 {#_1-grant-the-user-permissions}

注册对等节点的账户必须具有相应的 `Permission`。

::: info

默认执行器使用 `CanManagePeers` 权限令牌来注册和注销对等节点。它只接受在创世区块中授予此权限，因此要在创建网络之前决定由哪个账户管理对等节点。

:::

我们在[单独的章节](/zh-hans/blockchain/permissions.md)中更详细地讨论权限和角色。

### 2. 设置对等节点 {#_2-set-up-a-peer}

按照[添加观察节点](#add-an-observer)中的说明准备新节点，但将 `role` 保留为默认值 `validator`。在选举选中该节点之前，它只跟随链而不投票。

### 3. 提交指令 {#_3-submit-the-instruction}

将公钥与其持有证明一起注册：

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` 会将这两个值输出为 `public_key` 和 `pop_hex`。密钥必须使用 BLS-normal 或 ML-DSA-65。

::: tip

提交对等节点注册指令**不会**（也无法）启动*新的对等节点进程*。

:::

使用以下命令列出已注册的对等节点：

```bash
iroha --config client.toml ledger peer list all
```

## 注销对等节点 {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

当对等节点是当前的验证节点，或者已绑定到已质押的验证节点账户时，网络会拒绝此指令。NPoS 验证节点必须先退出，并等到其停用高度。

注销对等节点会停用其共识密钥，但不会停止进程。要同时切断连接，将该密钥添加到其他节点上的 `network.deny_keys`，并重启这些节点。

如果许可制网络中的某个验证节点行为不当，你无法通过投票将其移除。只要发生故障的验证节点最多为 `f` 个，网络就会继续工作。如果需要替换该验证节点，创建一个不包含它的新网络。
