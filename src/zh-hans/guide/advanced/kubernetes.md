---
translation_locale: zh-hans
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 在 Kubernetes 上运行 Iroha {#run-iroha-on-kubernetes}

本指南在 Kubernetes 上运行一个由四个验证节点组成的网络。每个验证节点都有自己的 StatefulSet、卷、密钥以及在网络中的名称。

你需要：

- 一个集群，其中有可提供持久卷的 StorageClass
- 你自己机器上的 `kubectl`，以及 `kagami` 和 `iroha` 二进制文件
- 一个镜像，其中的 `iroha3d` 与 `kagami` 来自同一次构建。通过摘要引用该镜像，这样即使标签指向其他镜像，验证节点也不会改变

如果你只想试用 Iroha，使用[本地网络](/zh-hans/get-started/launch-iroha.md)。它不需要集群。

## Kubernetes 上有何不同 {#what-is-different-on-kubernetes}

验证节点不是无状态服务。以下规则解释了下文的清单文件为何这样编写：

| 规则 | 原因 |
| --- | --- |
| 每个验证节点使用一个只有一个副本的 StatefulSet | 每个验证节点都有自己的密钥。在第一个 pod 消失之前，StatefulSet 绝不会启动第二个 pod |
| 绝不要将验证节点扩展到一个以上的副本 | 使用同一密钥的两个 pod 可能会签署两个相互冲突的投票 |
| 绝不要强制删除位于无响应集群节点上的 pod | 旧 pod 可能仍在使用同一密钥运行 |
| 启动之前将文件复制到卷中 | Kubernetes 以符号链接的形式挂载 Secrets 和 ConfigMaps。`iroha3d` 拒绝使用作为符号链接的节点文件或私钥 |
| 不要设置 `fsGroup` | 它会使某个用户组可以写入该卷。`iroha3d` 拒绝使用位于此类目录中的私钥 |
| 公布尚未就绪的 pod 的地址 | 即使部分验证节点正在启动或追赶链进度，验证节点也必须能够找到彼此 |

增加副本不会使网络变快。要更改验证节点的数量，你需要创建新网络；在 NPoS 网络中，则需要进行选举。参见[对等节点管理](/zh-hans/guide/configure/peer-management.md)。

## 1. 创建密钥和创世区块 {#_1-create-the-keys-and-genesis}

在你自己的机器上运行以下命令。验证节点的公开地址是其 Service 将使用的 DNS 名称。Torii 必须接受来自其他 pod 的连接，因此它在所有网络接口上监听：

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

每条命令都会输出一行 `validator:`，其中只包含公开值。使用这四行创建网络：

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

将网络文件放到每个节点自己的文件旁边，然后检查结果。此检查要求你的机器上有来自同一次构建的 `iroha3d`：

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

在生产环境中，每个组织自行运行 `kagami node init`，并且只发送其 `validator:` 行。这样，组织的密钥永远不会离开自己的集群。

## 2. 将文件加载到集群中 {#_2-load-the-files-into-the-cluster}

为每个验证节点创建一个 Secret，并为其公开文件创建一个 ConfigMap。函数 `load_files` 也会替换现有的 ConfigMap，因此你可以在更改之后再次调用它：

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Secret 的保密程度不会高于你的集群。启用静态加密，并限制谁可以在该命名空间中读取 Secret 和运行命令。如需更强的保护，让机密管理器提供同样的文件。

目录 `nodes` 和 `network` 包含私钥，`network/client.toml` 和 `network/secrets` 中也有私钥。不要将它们提交到版本控制系统，并且只将上述文件加载到集群中。

:::

## 3. 添加启动脚本 {#_3-add-the-start-scripts}

`prepare.sh` 在节点之前运行。它将文件复制到卷中，并设置 `iroha3d` 要求的所有者和权限模式。`start.sh` 启动节点。

将此文件保存为 `scripts.yaml`：

<<< @/public/examples/kubernetes/scripts.yaml

这些脚本会谨慎处理首次启动。新的验证节点必须声明其密钥从未签署过任何内容。丢失了卷的验证节点绝不能这样声明，因为它的密钥以前可能签署过投票。脚本无法分辨这两种情况，因此卷为空的 pod 会一直等待，直到你做出决定。

## 4. 添加验证节点 {#_4-add-the-validators}

将此文件保存为 `validator.yaml`。它是单个验证节点的模板：

<<< @/public/examples/kubernetes/validator.yaml

`prepare` 以 root 身份运行，因为只有 root 才能将文件的所有权交给运行节点的用户。节点本身以用户 1001 的身份运行，没有额外特权。强制执行 `restricted` Pod Security 级别的命名空间会拒绝此 init 容器。使用 `baseline` 级别。

应用脚本和全部四个验证节点：

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. 首次启动网络 {#_5-start-the-network-for-the-first-time}

现在，所有 pod 都在 `prepare` 容器中等待：

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

这是一个新网络，因此还没有任何密钥签署过内容。为每个验证节点创建首次启动标记文件：

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

启动脚本只使用该标记文件一次，然后将其删除。等待所有验证节点就绪：

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. 检查网络 {#_6-check-the-network}

将一个验证节点的 Torii 端口转发到你的机器：

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

在另一个终端中读取其状态：

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

重复执行该命令，直到 `peers` 为 `3`：此时该验证节点已连接到其他三个验证节点。建立连接可能需要几秒钟。然后使用 `kagami network create` 创建的客户端发送第一笔交易：

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## 探针 {#probes}

| 探针 | 路径 | 含义 |
| --- | --- | --- |
| 启动探针、存活探针 | `/livez` | 进程有响应。这不能说明共识的状况 |
| 就绪探针 | `/readyz` | 节点自身的共识进程正在运行。否则，它返回 `503`，节点的日志会显示原因 |

不要将 `/readyz` 用作存活探针。正在启动或正在追赶链进度的节点会有一段时间未就绪。如果这样使用，Kubernetes 就会在它完成之前将其重启。

`Ready` 并不表示网络正在推进。如果四个验证节点中有两个停机，另外两个仍会返回 `Ready`，但不会应用任何交易。还要关注 `/status` 中的 `blocks`。

## 为应用提供访问 {#give-applications-access}

不要将公共流量发送到验证节点。为公共流量运行一个或多个观察节点：

1. 使用 `kagami node init` 创建观察节点的文件，并按上述方式复制网络文件。
2. 在其 `config.toml` 的 `[sumeragi]` 表中设置 `role = "observer"`，并让验证节点接受它。[添加观察节点](/zh-hans/guide/configure/peer-management.md#add-an-observer)说明了这两个步骤。
3. 创建与验证节点相同的对象。观察节点从不投票，因此要创建标记文件 `sumeragi-reanchor`，而不是 `sumeragi-first-boot`。
4. 让启用 TLS 的 Ingress 或负载均衡器指向观察节点的 8080 端口。

仅允许节点之间使用 1337 端口。[NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) 可以强制执行此限制。

## 位于不同集群中的验证节点 {#validators-in-different-clusters}

以 `.svc.cluster.local` 结尾的名称只在一个集群内部有效。如果验证节点位于不同的集群中，为每个验证节点的 1337 端口提供一个稳定的公开名称或地址，例如使用类型为 `LoadBalancer` 的 Service。在创建网络之前，在 `--public-address` 中使用该名称。

## 更改正在运行的网络 {#change-a-running-network}

每次只处理一个验证节点。由四个验证节点组成的网络在一个验证节点停机时仍然可用，但两个停机时则不可用。当有人腾空集群节点时，`scripts.yaml` 中的 PodDisruptionBudget 也会为你提供保护。

**更改设置。** 编辑文件，检查文件，替换 ConfigMap，然后重启 pod：

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**升级 `iroha3d`。** 首先检查新的构建能否重现链。按照[升级前检查你的文件](/zh-hans/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade)操作。然后在一个 StatefulSet 上设置新镜像，等到 pod 就绪且其区块高度与其他验证节点一致，再继续处理下一个。

**不要更改**正在运行的网络的创世文件或密钥。使用其他创世区块的验证节点属于另一个网络。

## 卷丢失或还原时 {#when-a-volume-is-lost-or-restored}

卷为空时，pod 会再次在 `prepare` 中等待。此时不要创建标记文件 `sumeragi-first-boot`：该密钥已经签署过投票。

- **卷已丢失。** 创建重新锚定标记文件。节点会下载链，并且在正在运行的验证节点重新记录其密钥之前，不会签署任何内容：

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **你还原了卷的快照。** 快照可能包含旧的安全记录。在还原后的首次启动之前，创建存储已还原标记文件：

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  只有在缺少这些记录时，pod 才会等待决定。还原之前，将 StatefulSet 缩减到零，并针对这次启动在 `validator.yaml` 中将 `WAIT_FOR_DECISION` 设置为 `always`。

四个验证节点中，每次最多修复一个。参见[恢复验证节点](/zh-hans/guide/best-practices/operations.md#validator-recovery)。

## 故障排除 {#troubleshooting}

| 现象 | 检查内容 |
| --- | --- |
| pod 停留在 `Init:0/1` | 阅读 `prepare` 日志。pod 正在等待你对首次启动做出决定 |
| 日志显示某个目录可由其他用户写入 | 从 pod 中移除 `fsGroup` |
| 日志显示某个文件是符号链接 | 节点直接读取了挂载的 Secret 或 ConfigMap。像 `prepare.sh` 那样，先复制文件 |
| 某个 pod 正在运行，但始终未就绪 | 阅读其日志。日志会显示原因 |
| `peers` 一直低于 `3` | 检查每个 Service 的 DNS 名称能否解析、pod 之间的 1337 端口是否开放，以及所有验证节点上的 `genesis.expected_hash` 是否相同 |
| 某个验证节点已就绪但不投票 | 它没有首次启动标记文件，或者丢失了数据。参见[恢复验证节点](/zh-hans/guide/best-practices/operations.md#validator-recovery) |

## 相关页面 {#related-pages}

- [对等节点管理](/zh-hans/guide/configure/peer-management.md)
- [在裸机上运行](/zh-hans/guide/advanced/running-iroha-on-bare-metal.md)
- [性能与指标](/zh-hans/guide/advanced/metrics.md)
- [`iroha3d` CLI](/zh-hans/reference/iroha3d-cli.md)
