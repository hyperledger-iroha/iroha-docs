---
translation_locale: zh-hans
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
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

你可以随时向正在运行的网络添加观察节点。它不需要在链上注册。它需要的四个文件只包含公开值。

在 `permissioned` 网络中，验证节点还必须信任观察节点：将它加入验证节点的 `trusted_peers` 列表，然后重启一个验证节点。`npos` 网络接受任何观察节点。

在这些示例中，`./network` 是 `kagami network create` 的输出目录，`203.0.113.9` 是新主机的地址。先记录网络的状态，以便之后进行比较：

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` 统计连接到此验证节点的节点数，不包括该验证节点本身。在由四个验证节点组成的网络中，它为 `3`。

### 在裸机上 {#on-bare-metal}

1. 在新主机上创建节点目录，并将网络文件复制到其中：

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. 设置角色：

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. 在 `permissioned` 网络中，[让验证节点接受它](#let-the-validators-accept-it)。

4. 检查配置，然后启动节点：

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### 使用 Docker 镜像 {#with-a-docker-image}

1. 按照上述步骤创建目录，但让 Torii 在容器的所有网络接口上监听：

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   然后以相同方式复制网络文件、设置角色，并让验证节点接受观察节点。

2. 启动一个容器。镜像的 Iroha 版本必须与网络相同：

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` 使节点以该目录所有者的身份运行。`iroha3d` 拒绝使用属于其他用户的私钥。观察节点将其链保存在挂载的目录中，因此你可以替换容器而不会丢失链。

3. 读取日志：

   ```bash
   docker logs --follow iroha-observer
   ```

### 让验证节点接受观察节点 {#let-the-validators-accept-it}

只有在 `permissioned` 网络中才需要此步骤。`kagami node init` 为观察节点输出了一行 `validator:`。`=` 之前的部分是它的公钥和地址。在每个验证节点上，将这部分加入 `network.toml` 的列表：

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

然后重启一个验证节点，并等到其区块高度与其他验证节点一致。它会把自己对观察节点的信任传给其他验证节点，因此它们无需重启就会接受观察节点。这一信息只保存在内存中，所以请在所有验证节点上修改此文件。它们会在下次重启时读取。

不要将观察节点的持有证明添加到 `trusted_peers_pop`。该列表只列出验证节点。没有证明的受信任对等节点会被视为观察节点。

如果验证节点不信任观察节点，其日志会显示 `Dropping untrusted observer in permissioned network`，而观察节点的 `/readyz` 会返回 `503`。

### 检查它是否已追上 {#check-that-it-has-caught-up}

观察节点从创世区块开始下载并执行整条链。将其区块高度与某个验证节点进行比较：

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

当两个高度相等，并且 `/readyz` 返回 `Ready` 时，它就已追上。在此之前，不要向它发送应用流量。在空闲的网络上，提交一笔交易，并检查两个高度是否都增加。

然后将网络与之前的状态进行比较：

| | 之前 | 有观察节点时 | 移除观察节点之后 |
| --- | --- | --- | --- |
| 验证节点 | 4 | 4 | 4 |
| 观察节点 | 0 | 1 | 0 |
| 验证节点上的 `peers` | 3 | 4 | 3 |
| 一个区块所需的票数 | 3 | 3 | 3 |

观察节点既不会提高也不会降低网络的容错能力。未在链上注册的观察节点在自己的 `/status` 中，`peers` 始终显示 `0`。

要限制哪些对等节点可以连接到某个节点，设置 `network.allowlist_only = true`，并在 `network.allow_keys` 中列出它们的公钥。`network.deny_keys` 用于阻止个别对等节点。

### 移除观察节点 {#remove-the-observer}

停止向它发送流量，然后停止该进程或容器：

```bash
docker stop iroha-observer
docker rm iroha-observer
```

链上不会发生任何变化，因为观察节点从未注册。如果你以后想再次启动它，保留其目录。否则，删除该目录，因为其中包含私钥。同时从验证节点的 `trusted_peers` 中删除观察节点那一行。

## 可以添加或移除多少个节点 {#how-many-nodes-you-can-add-or-remove}

| 节点 | 添加 | 移除或停止 |
| --- | --- | --- |
| 观察节点 | 任意数量。每个观察节点都会下载整条链，因此要逐个添加 | 任意数量，任何时候 |
| `permissioned` 网络中的验证节点 | 不能添加。创世区块固定了验证节点组 | 同时最多停止 `f` 个。如果停机的更多，网络会停止，直到它们恢复 |
| `npos` 网络中的候选人 | 任意数量。只有选举才能赋予它们投票权 | 候选人是验证节点期间不可以。它必须先[退出](/zh-hans/blockchain/staking.md) |

当有 `n = 3f + 1` 个验证节点时，一个区块需要 `2f + 1` 票：

| 验证节点 | 可停机的数量（`f`） | 所需票数 |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

进行维护时，每次只重启一个验证节点。等到其区块高度与其他验证节点一致后，再停止下一个。

## 部署工具能做什么、不能做什么 {#what-deployment-tools-can-and-cannot-do}

Kagami、Docker Compose 和 Kubernetes 会创建文件并启动进程。它们不决定由谁投票：

| 任务 | 部署工具 | 链上 |
| --- | --- | --- |
| 为新网络创建密钥、配置和创世区块 | 可以 | — |
| 启动、停止或迁移节点 | 可以 | — |
| 添加观察节点 | 可以 | — |
| 注册候选人 | — | `ledger peer register` |
| 赋予候选人投票权 | — | `npos` 选举 |
| 替换 `permissioned` 网络中的验证节点 | 创建新网络 | — |

如果你使用更大的对等节点数量再次运行生成器，你会得到另一个具有不同创世区块的网络。这不会扩展正在运行的网络。

## 注册对等节点 {#registering-peers}

NPoS 网络接受新的验证节点候选人。必须先在链上注册候选人的密钥，然后由其运维人员将其注册为验证节点并质押。下一次选举即可选中它。

### 1. 向用户授予权限 {#_1-grant-the-user-permissions}

注册对等节点的账户必须具有相应的 `Permission`。

::: info

默认执行器使用 `CanManagePeers` 权限令牌来注册和注销对等节点。它只接受在创世区块中授予此权限，因此要在创建网络之前决定由哪个账户管理对等节点。

:::

我们在[单独的章节](/zh-hans/blockchain/permissions.md)中更详细地讨论权限和角色。

### 2. 设置对等节点 {#_2-set-up-a-peer}

按照[添加观察节点](#add-an-observer)中的说明准备新节点，但将 `role` 保留为默认值 `validator`。在选举选中该节点之前，它只跟随链而不投票。等到它[已追上](#check-that-it-has-caught-up)之后，再注册它。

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
