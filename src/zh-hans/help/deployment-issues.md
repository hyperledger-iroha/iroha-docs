---
translation_locale: zh-hans
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# 排查部署问题 {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

[节点没有出块](./overview.md#no-blocks) · [运维手册](/zh-hans/guide/best-practices/operations.md#runbooks)

## 从生成的构件入手 {#start-with-generated-artifacts}

对于本地部署和测试部署，优先使用 Kagami 生成的构件，而不是手写的对等节点文件：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

生成的目录包含对等节点配置、创世材料、启动脚本，以及适用于 Iroha 3 构建系列的 README。如果验证节点位于不同的机器上，使用 `kagami node init` 和 `kagami network create`。参见[网络部署密钥](/zh-hans/guide/configure/keys-for-network-deployment.md)。

## 对等节点无法启动 {#peer-does-not-start}

先让守护进程检查配置。它会报告第一个问题，并且不会启动节点：

```bash
iroha3d --config ./config.toml --check-config
```

验证解析后的配置和可用的创世材料，然后退出，不绑定网络套接字。配置和创世区块均有效时，守护进程输出 `Ready`；配置有效但本地没有创世区块时，输出 `Pending`。与真正启动时一样，如果缺少 SoraNet 传输身份或流式传输身份，会先创建该身份。

然后检查以下各项：

- `iroha3d --config <path>` 指向该对等节点自己的 TOML 文件。
- 对等节点配置中的 `public_key` 与 `<data_dir>/secrets/validator.key` 中的私钥相对应。
- 只有运行 `iroha3d` 的用户才能读取 `<data_dir>/secrets/` 中的文件。
- `genesis.public_key` 与用于签署创世交易的密钥匹配，并且 `genesis.expected_hash_file` 指定与其一起创建的哈希文件。
- 验证节点的对等节点身份使用 BLS-Normal 或 ML-DSA-65 密钥，并且 `trusted_peers_pop` 包含每个验证节点的持有证明条目。观察节点没有条目。
- 配置中不包含未知键。
- Torii 和 P2P 的端口尚未被其他进程占用。
- Kura 存储目录属于同一条链，并且不是从另一个网络配置方案复制而来的。

如果守护进程读取多个 TOML 层，使用配置跟踪：

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## 新网络不产生区块 {#new-network-creates-no-blocks}

`blocks` 是账本高度，`peers` 是已连接的对等节点数，`queue_size` 是等待中的交易数。验证节点不会创建空区块，因此空闲网络的高度保持不变是正常现象。

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

如果对等节点已连接，但区块高度停留在 1，在日志中查找 `this validator key has no safety record for this chain`。新网络首次启动时，每个验证节点都必须使用 `--sumeragi-assert-fresh-key` 启动一次：

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Kagami 生成的启动脚本和 Compose 文件会替你传递该标志。

切勿对丢失数据的验证节点使用该标志。在正在运行的对等节点重新记录其密钥之前，此类验证节点不会签署任何内容。在 `kagami localnet generate` 生成的文件包中，创建空文件 `nodes/peerN/state/sumeragi-reanchor`，即可以这种方式启动一次该验证节点。

**验证**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` 只用于判断进程是否响应。使用 `/readyz` 进行流量准入。它会返回 `Ready`，或返回 `503` 以及一个不说明原因的 `service_unavailable` 错误。如果收到 `503`，查看 `/status` 和节点日志。

[恢复验证节点](/zh-hans/guide/best-practices/operations.md#validator-recovery)

## Docker 与 Compose {#docker-and-compose}

根据当前的 Kagami 本地网络输出生成 Compose，使命令行参数和配置文件与已检出的代码匹配：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

请参阅 [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md#docker-kit)，使用同一版本的可执行文件，在 Docker 中构建并启动四个验证节点。

在工具包目录中运行 `python3 poc.py logs` 即可查看验证节点的日志。

如果 Compose 部署启动后停滞，检查守护进程日志中是否存在以下情况：

- `chain` 不匹配
- 某个对等节点使用不同的创世交易或创世清单
- 所公布的 P2P 地址只在容器网络内部有效
- 重新生成创世区块后仍重复使用旧的对等节点状态

生成的 Compose 文件会挂载本地网络文件包中每个对等节点的 `nodes/peerN` 目录。测试新的创世区块时，停止整个栈，删除整个文件包，然后重新生成文件包和 Compose 文件。对等节点不能将旧的区块存储与新的创世区块一起使用。

## Kubernetes {#kubernetes}

[在 Kubernetes 上运行 Iroha](/zh-hans/guide/advanced/kubernetes.md) 提供完整的清单文件和操作步骤。将每个验证节点视为有状态的基础设施：

- 为每个对等节点提供稳定的身份密钥和稳定的持久卷。切勿使用同一个验证节点密钥运行两个 Pod
- 公布其他对等节点可以从集群内部解析的 P2P 地址
- 将配置文件、创世文件和密钥文件复制到卷中。如果节点文件或私钥是符号链接，`iroha3d` 会拒绝使用，而 Kubernetes 挂载的文件正是符号链接
- 有计划地发布所有创世区块变更或拓扑变更，而不是通过 config-map 的自动刷新进行

如果某个 pod 反复重新启动，将该 pod 中渲染后的配置与预期的 [`peer.template.toml`](/zh-hans/reference/peer-config/index.md#template) 进行比较，并检查对等节点是否正在重放旧的 Kura 数据。

## SORA Nexus 配置模式 {#sora-profile}

启用 SoraFS、自定义通道或多通道路由的私有或本地 Iroha 3 部署，必须在启用 Sora 配置的情况下启动标准守护进程。如果没有 `--sora`，守护进程会拒绝使用此类配置启动：

```bash
iroha3d --config ./config.toml --sora
```

同一网络中的所有验证节点应一致使用相同的 Sora 配置。不要将 `--sora` 与包含 `profile` 键的节点文件一起使用。该键已经选择了一个完整的内置配置。

公共 Taira 验证节点使用专用启动器，该启动器强制执行 Taira 确切的链、名册、已禁用的内嵌 SoraFS 存储和运行时签名器配置方案。启动之前，验证渲染后的 Taira 配置：

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

不要使用通用的 `iroha3d` 启动公共 Taira 验证节点；所强制执行的配置方案参见 [`iroha3d` CLI 参考](/zh-hans/reference/iroha3d-cli.md)。
