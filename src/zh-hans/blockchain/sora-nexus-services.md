---
translation_locale: zh-hans
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# SORA Nexus 服务 {#sora-nexus-services}

SORA Nexus 在 Iroha 3 周围增加了面向应用的服务平面。这些服务并不是单独的账本，而是锚定在 Iroha 世界状态、Norito 清单、治理记录和 Torii 路由族中。

可用性取决于节点构建和网络配置方案。使用 [`/openapi.json`](/zh-hans/reference/torii-endpoints.md#app-and-sora-route-families) 查找目标节点上生成的应用 API 路由。公开的本地 SoraFS CID 路由和 well-known 路由挂载在该生成文档之外，因此检查部署时，应直接探测这些路由。

## 组件一览 {#component-map}

| 组件 | 作用 | 主要接口 |
| --- | --- | --- |
| [Soracloud](#soracloud) | 应用程序部署、托管服务和服务生命周期控制。 | `/v1/soracloud/*`、`/api/*`、`iroha soracloud ...` |
| [Inrou](#inrou) | 托管 HTTP 运行时，用于需要实时 HTTP 服务层的 Soracloud 服务修订版本。 | Soracloud 运行时配置、主机能力公告、副本运行时状态 |
| [SoraNet](#soranet) | 经三跳中继读取已固定的公开 SoraFS 内容，以及使用一个出口中继的付费 VPN。 | `iroha app sorafs private-read`、`/v1/vpn/*` |
| [数据可用性（DA）](#data-availability-da) | Nexus 通道、SoraFS 清单和证明流程所引用载荷的承诺和固定意图。 | `/v1/da/*`、`iroha app da`、`FindDaPinIntent*`、`[nexus.da]` |
| [SoraFS](#sorafs) | 内容寻址存储，用于清单、CAR 载荷、已固定内容、网关获取和可检索性证明。 | `/v1/sorafs/*`、`/sorafs/*`、`sorafs_cli`、`FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | 为 SORA 托管的服务和内容提供确定性命名和解析器认证声明。 | `/v1/soradns/*`、`/soradns/*`、解析器目录事件 |
| [内容托管](#content-hosting) | 存储在账本上并由 Torii 提供的小型静态文件包。 | `/v1/content/*`、`iroha app content` |
| [Kaigi](#kaigi) | 通话的账本记录：成员资格、用量和支付。 | `/v1/kaigi/*`、`iroha app kaigi` |
| [Taikai](#taikai) | 直播的已签名片段，通过 DA 发布。 | `iroha app taikai`、`/v1/da/ingest` |
| [Aitai](#aitai) | 应用层的法币与资产结算，由原生托管记录支持，而不是由单独的账本支持。 | `OpenAssetEscrow`、`FindAssetEscrow*`、`EscrowEventFilter`、Kotodama `escrow_*` 内置函数 |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## 常见流程 {#common-flows}

### 托管的拆分应用 {#hosted-split-application}

典型的混合平面应用会将所有组件结合使用：

<FlowScene name="hostedApp">

1. 浏览器打开公共主机，例如通过 SoraDNS 注册的 `<app>.sora`。
2. 静态前端资源来自 SoraFS，它们已在其中打包并固定。
3. Soracloud 将 `/api/v1/search` 路由到 Inrou HTTP 服务。
4. Soracloud 将 `/api/auth` 和 `/api/v1/user` 路由到确定性的 IVM 处理程序。

</FlowScene>

| 路径 | 支持平面 | 原因 |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | SoraFS 静态内容 | 可重现的内容根和网关缓存 |
| `/assets/*` | SoraFS 静态内容 | 内容寻址资源和清单证明 |
| `/api/auth*` | Soracloud IVM | 防重放的身份验证和钱包挑战状态 |
| `/api/v1/user*` | Soracloud IVM | 对治理敏感的状态变更 |
| `/api/v1/search*` | Soracloud Inrou | 拥有自己的缓存或索引的实时 HTTP 服务 |

### 内容发布 {#content-publication}

SoraFS 发布流程会先确立存储和最终性，然后才让名称指向内容：

<FlowScene name="sorafsPublish">

1. 发布者打包内容及其清单。
2. 发布者注册一项付费固定，账本分配提供方。
3. 发布者将分块上传到分配的提供方。
4. 每个提供方验证完整的载荷，并记录其完成情况。
5. 发布者读回内容，并检查每个摘要。

</FlowScene>

完整步骤如下：

1. 将载荷打包成确定性的 CAR、分块计划和 Norito 清单。
2. 注册付费固定，并根据所配置网络的、经过独立信任确认的检查点，验证其已最终确认的提供方分配。
3. 将经过认证的源分块上传到分配的提供方。每个提供方验证完整的载荷，并提交自己的原生完成记录。
4. 验证每个已分配提供方的完成记录都已最终确认，然后读回每个已打包的资源，并检查其摘要和长度。
5. 记录目标配置方案所需的任何额外 DA 证据，并将已验证的内容绑定到 SoraDNS 名称或 Soracloud 静态前端路由。

## Aitai {#aitai}

Aitai 是 SORA 应用层的兑换走廊，用于市场式结算：买方和卖方协调链下付款，而 Iroha 控制链上资产的保管。对于新的数值资产保管流程，它应使用原生托管指令族，而不是合约拥有的托管账户。

原生托管将保管留在账本中。卖方使用 `OpenAssetEscrow` 开启要约，买方使用 `AcceptAssetEscrow` 接受，并使用 `MarkEscrowPaymentSent` 标记链下付款，卖方则使用 `ReleaseAssetEscrow` 释放资产，或在标记付款之前取消。如果买卖双方存在分歧，任何一方都可以提出争议，由持有 `CanResolveEscrowDispute` 的裁决者分配锁定的金额。

完整的生命周期、通用资产锁定、匿名托管、查询、事件和 Rust 示例参见[原生资产托管](/zh-hans/blockchain/escrow.md)。

| Aitai 接口 | 用途 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow` | 透明的数值资产要约，包括以 XOR 计价的结算流程。 |
| `OpenAnonymousAssetEscrow`、`AcceptAnonymousAssetEscrow`、`MarkAnonymousEscrowPaymentSent`、`ReleaseAnonymousAssetEscrow`、`CancelAnonymousAssetEscrow` | 屏蔽要约，其注资和关闭时的资金移动使用证明附件。 |
| `OpenEscrowDispute`、`ResolveEscrowDispute`、`OpenAnonymousEscrowDispute`、`ResolveAnonymousEscrowDispute` | 提出争议和法庭式裁决。 |
| `FindAssetEscrowById`、`FindAssetEscrowsBySeller`、`FindAssetEscrowsByBuyer`、`FindAssetEscrowsByStatus` | 应用状态页面、对账作业和支持工具。 |
| `EscrowEventFilter` | 按托管 ID、卖方、买方、状态或事件类型实时订阅透明托管。 |
| Kotodama `escrow_open_offer`、`escrow_accept`、`escrow_mark_payment_sent`、`escrow_release`、`escrow_cancel`、`escrow_open_dispute`、`escrow_resolve_dispute` | 由 V1 托管系统调用支持的 Kotodama 合约调用。 |

在公共 Taira 或 Minamoto 上使用时，将链下支付渠道以及任何支持流程或法庭流程视为应用策略。Iroha 记录保管状态、生命周期事件、证据哈希值和最终的资产移动；它本身不会验证法定货币结算。

## 检查目标节点 {#check-a-target-node}

使用本页的示例之前，确认目标节点上存在相应的路由族：

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` 是规范的 OpenAPI 端点。确切的路由可用性取决于构建功能和网络配置。该文档不会列出公开的本地 SoraFS CID 路由和 well-known 路由；按照下文所述直接检查这些端点。

### Taira 只读冒烟检查 {#taira-read-only-smoke-checks}

公共 Taira 端点适合用于读取类检查，但不要将其用于会更改状态的示例，除非你正在操作获得授权的账户，并且确实打算更改公共测试网状态。

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira 可能会公开 OpenAPI 路径映射中未列出的、特定于部署的控制平面路由。对于 `/openapi.json` 所包含的路由，将其视为生成的规范；对于特定于部署的路由和公开的本地 SoraFS 路由，先直接确认，再在文档中将其记为可用。

## Soracloud {#soracloud}

Soracloud 是 SORA 的应用控制平面。它跟踪部署包、服务修订版本、路由、发布进度状态、权威配置条目、加密的服务机密、模型注册表记录和运行时回执。

Soracloud 使用两个执行平面：

| 执行平面 | 运行时 | 用途 |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | 身份验证、保管库状态、经过认证的读取、有序的邮箱处理程序、对治理敏感的变更 |
| `HttpService` | `Inrou` | 实时 HTTP API，以及由缓存或索引支持的服务 |

控制平面是权威的。部署、升级、回滚、配置、机密、模型和状态命令都通过 Torii 提交，并读取已提交的世界状态；它们不依赖 CLI 本地的单独镜像。公共路由基于最长前缀匹配，因此一个已注册的主机可以在托管 HTTP 路由和确定性 API 路由之间拆分流量。

Soracloud 还保存智能体、模型、训练作业和 Hugging Face 租约的账本记录（`iroha soracloud agent`、`model` 和 `hf`）。这些命令管理记录、构件和租约。Soracloud 不会在上传的模型或租用的 Hugging Face 模型上运行推理。

### 生成拆分应用模板 {#scaffold-a-split-app}

拆分应用模板会创建一个静态前端，以及一个托管的实时 API 和一个确定性的保管库/API 服务：

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` 输出路由拆分方式、子服务清单、工作区脚本路径和预期的前端发布模式。`doctor` 在涉及 Torii 之前验证本地的发布规范。

### 部署应用并检查其状态 {#deploy-and-inspect-app-state}

对同一发布版本的每次重试，都重复使用同一个未来的 SoraFS 保留纪元。由于拆分应用模板包含 Inrou 服务，在进行在线变更之前，先在选定的离线提供方存储中对其确切构件进行合格性验证：

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

对部署策略要求的每个提供方存储，重复使用 `--inrou-preseed-target`。`release` 构建并同步清单，运行应用诊断，提交一次规范的应用基础设施变更，核对权威状态，并验证所声明的实时目标。带有 Inrou 构件的应用需要预置回执，或者为每台计划使用的主机提供一份已签名的验证节点回执，并通过 `--inrou-host-receipt` 传入。

对于已部署的服务，使用限定于服务的命令：

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### 配置与机密数据 {#config-and-secret-material}

Soracloud 配置条目和机密条目是权威部署状态的一部分。如果必需的配置绑定或机密绑定缺失，或与活动清单不一致，部署、升级和回滚一律会被拒绝。

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

使用 CLI 帮助查看你的配置所需的确切凭据标志：

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou 是 Soracloud 使用的托管 HTTP 运行时。内嵌 Soracloud 运行时的 Iroha 节点将已准入的 Soracloud 状态投影为本地物化计划，以回环服务的形式启动分配给它的托管服务副本，并将副本运行时状态报告回权威模型。托管默认关闭。运维人员在能够运行来宾虚拟机的主机上，通过 `[soracloud_runtime.inrou] enabled = true` 将其开启。

将 Inrou 用于需要实时 HTTP 接口的工作负载，例如搜索 API 和由缓存支持的处理程序。副本可以响应请求，但不能建立出站网络连接，因此无法从其他站点收集数据。只有当副本运行在接收请求的节点上时，`text/event-stream` 响应才有效。必须能够通过任意节点工作的应用应改用轮询。

### 运行时要求 {#runtime-requirements}

- 容器清单的运行时必须是 `Inrou`。
- 服务清单的执行平面必须是 `HttpService`。
- `HttpService + Inrou` 要求恰好有一个挂载在 `/` 的 `PersistentRootLeaseVolume`。
- 一个服务最多可以添加 32 个数据卷。每个卷挂载在 `/var/lib/soracloud/volumes/<volume_name>`，其名称最多 15 个字节。
- 每个卷属于一个副本。副本之间不共享磁盘，因此应将所有副本都需要的状态保存在确定性服务中。
- 一个服务有一到四个副本，每个副本都需要自己的主机。
- 生产环境的托管节点应公布真实的 Inrou 容量，而不是仅作为代理运行。

### 清单片段 {#manifest-fragment}

下面的示例展示了两个清单的结构。它只是一个片段，而不是完整的部署包。`guest_images` 至少需要一种指令集。在发布步骤填入镜像的清单摘要和内容 ID 之前，`published_artifact` 保持为 `null`。

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

在运行时，每个已挂载的租约卷都通过由卷名派生的环境变量公开：

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet 是由位于客户端与服务之间的中继组成的网络。它有两种用途：公开 SoraFS 内容的隐私读取，以及付费 VPN。两者均已实现，但目前处于关闭状态。在 QUIC 传输通过发布合格性验证之前，客户端和中继都拒绝建立连接，并且不会回退到直接连接。

### 隐私读取 {#private-reads}

隐私读取通过入口、中间和出口三个中继获取一个已固定的公开 SoraFS 对象。入口中继看到是谁在读取，出口中继看到读取的是什么。没有任何一个中继能同时看到两者。这三个中继合作，或者观察者比较两端的时间和流量，仍然可以将读取者与内容关联起来。SoraNet 不提供抵御流量分析的保证。

账本通过自定义参数 `soranet_directory_v1` 绑定当前的中继目录。客户端依据该参数在某个已最终确认区块上的证明检查目录，然后在 30 天内保留一小组入口中继，称为守卫中继。默认使用两个守卫中继。

CLI 分为三个步骤：

| 命令 | 作用 |
| --- | --- |
| `iroha app sorafs private-read evidence` | 收集目录及其最终性证明 |
| `iroha app sorafs private-read update` | 验证该证据并更新本地目录归档 |
| `iroha app sorafs private-read fetch` | 通过中继读取一个对象 |

`fetch` 接受受信任的清单摘要和一份分块计划。它为清单和每组分块使用新的线路，与每个中继执行经过认证的混合握手，并验证取回的字节。对象最大可以是 64 MiB。Rust 应用程序可以使用 `sorafs_orchestrator` crate。

从 CLI 或 SDK 直接调用 SoraFS 网关时，`soranet-strict` 和 `upload-pq-only` 策略会在访问网络之前被拒绝。`RoutePlan` 只标识候选中继。

### 付费 VPN {#paid-vpn}

付费 VPN 通过一个中继将客户端的 IP 流量传送到公共互联网。该中继就是出口。其运营方可以看到每个目的地，并能将其与客户端的网络地址和支付关联起来，因此该 VPN 只对出口之前的网络隐藏流量。

1. 客户端从 `GET /v1/vpn/profile` 读取公开条款，并通过 `POST /v1/vpn/quotes` 请求价格。
2. 付款方使用 `OpenVpnLeaseEscrow` 锁定租约所需的 XOR。
3. `POST /v1/vpn/sessions` 返回用于该中继的票证。
4. 客户端为其使用量签署凭单。
5. 运营方提交 `SettleVpnLease`，收取已使用的金额并退回其余部分。如果运营方未在宽限期（默认 15 分钟）内结算，任何人都可以提交 `RefundExpiredVpnLease`，将全部费用退还给付款方。

账本会显示谁在何时向哪个运营方支付了多少，以及总字节数和服务时间。有关保护你自己的验证节点网络的 VPN，参见[虚拟专用网络](/zh-hans/guide/security/vpn.md)。

### 中继激励验证者名册 {#relay-incentive-verifier-roster}

中继激励的接收采用安全拒绝机制。当 `incentives.enable` 为 true 时，`incentives.trusted_verifier_ids` 必须至少包含一个规范账户 ID。即使激励功能已禁用，名册也绝不能超过 64 个条目。运行时将其存储为确定性的有序集合，并在中继启动期间拒绝结构无效的名册。

每个 `RelayBandwidthProofV1` 都在固定的帧预算和内存分配预算内解码，并且必须消耗完整的帧。在中继锁定或更改其性能累加器之前，证明的验证者账户必须存在于已配置的名册中，并且 `RelayBandwidthProofV1::verify_signature()` 必须成功。因此，来自不受信任签名者的证明，或签名无效/遭篡改的证明，不会贡献任何测量值，也无法产生激励快照。

## 数据可用性（DA） {#data-availability-da}

DA 是可用性证据层，适用于因过大、隐私敏感性过高或过于针对特定服务而不宜直接放入世界状态的载荷。它记录确定性的承诺和检索义务，使验证节点、网关和客户端能够就承诺了哪些字节以及适用哪项策略达成一致。

DA 不会取代 Kura 或 SoraFS：

- Kura 存储已最终确认的区块流和共识恢复数据。
- SoraFS 存储并提供内容寻址的字节、CAR 载荷和清单。
- DA 记录承诺、证明策略、证明打开值和固定意图，使这些字节可以被调度和审计，并与账本状态关联起来。

当应用或 Nexus 通道需要一项在账本上可见的保证，确保链下数据始终可检索时，使用 DA。常见示例包括：用于结算流程的通道载荷承诺、已发布内容的 SoraFS 固定意图、必须保留以供日后验证的证明包，以及公开状态应为摘要而非完整载荷的应用构件。

### 生命周期 {#lifecycle}

| 阶段 | 发生的情况 |
| --- | --- |
| 意图 | 生产者为某条通道、纪元和序号签署一个接收请求。节点返回一份已签名的回执，其中包含要求生产者批准的确切固定范围。 |
| 承诺 | 生产者签署该范围。随后，某个区块会包含一条承诺记录和一个固定意图，每个验证节点都会检查这两者。 |
| 存储 | SoraFS 提供方存储载荷，并提交各自的完成记录。 |
| 查询 | 客户端使用 `FindDaPinIntentByTicket`、`FindDaPinIntentByManifest`、`FindDaPinIntentByAlias` 或 `FindDaPinIntentByLaneEpochSequence` 查找固定意图。 |

在网络设置自定义参数 `iroha:da_ingest_admission_policy_v1` 之前，DA 数据接收处于关闭状态。该参数列出可以在每条通道上发布的账户，以及它们可以发布的纪元，由具有 `CanSetParameters` 的账户设置。随附的网络模板均未设置该参数。[Taikai](#taikai) 流是例外：它自行支付准入费用。

典型的由 DA 支持的发布流程如下：

1. 在 WSV 之外构建或接收载荷，例如 SoraFS CAR 文件或 Nexus 通道载荷。
2. 使用 `iroha app da submit` 或 `POST /v1/da/ingest` 发送它。第一个请求返回状态为 `pending_pin_authorization` 的回执。
3. 检查回执，签署返回的固定范围，然后带上该签名再次发送相同的请求。`iroha app da submit` 会执行这两个请求。
4. 等待包含该承诺和固定意图的区块。
5. 在正式启用依赖该载荷的别名、结算证明或网关路由之前，查询由此产生的固定意图或承诺。

### 算法模型 {#algorithmic-model}

DA 将载荷转换为已签名、防重放且按区块索引的承诺。其中的重要算法都是确定性的，因此验证节点和网关可以根据相同的字节重新计算出相同的摘要。

1. **将提交的载荷规范化。** Torii 接受的接收请求包含网络 ID、`(lane_id, epoch, sequence)`、载荷字节、压缩元数据、分块大小、纠删配置、保留策略、所有者账户和提交者签名。节点按请求解压 gzip、deflate 或 Zstandard 载荷，然后验证规范字节长度等于 `total_size`。载荷最大为 64 MiB。
2. **验证通道和分块参数。** 该通道必须存在于 Nexus 通道目录中。`chunk_size` 必须是 1 KiB 到 2 MiB 之间的 2 的幂，并且载荷最多可以有 1,024 个源分块。纠删配置包含 1 到 64 个数据分片、2 到 64 个校验分片，以及最多 64 个行校验条带。每条通道都使用 `sorafs_por_blake3` 证明方案，即基于 BLAKE3 分块树的可检索性证明。
3. **应用网络策略。** 节点对相应的 blob 类别强制执行已配置的复制基准和保留基准。公开元数据必须保持明文；仅供治理使用的元数据在写入清单之前，会使用节点配置的治理元数据密钥加密。
4. **分块并生成承诺。** 规范载荷按照由 `chunk_size` 派生的固定大小配置进行分块。Torii 计算载荷摘要、可检索性证明树的根，以及每个分块的承诺。数据分块带有对其字节的 BLAKE3 承诺。
5. **添加纠删码承诺。** 分块按每组 `data_shards` 个组成条带。计算校验时，最后一个条带中缺失的单元以零填充。RS(16) 校验生成行/全局校验分片；可选的 `row_parity_stripes` 在整个矩阵上增加列式条带校验。校验分片承诺是对小端 `u16` 符号计算的 BLAKE3 摘要。
6. **构建清单。** `DaManifestV1` 记录通道、纪元、blob 类别、编解码器、载荷摘要、分块根、分块大小、纠删配置、保留策略、租金报价、分块承诺、可选的 IPA 承诺、元数据和签发时间。存储票证是确定性的：节点先对票证为空的清单模板计算哈希值，然后将该指纹写回，作为最终的 `storage_ticket`。
7. **拒绝重放冲突。** 重放键为 `(lane_id, epoch, sequence, manifest_fingerprint)`。指纹相同的重复项是幂等的。序号过时，或序号相同但指纹不同时，会被拒绝。
8. **输出已签名的构件。** Torii 计算 PDP 承诺，并签署 `DaIngestReceipt`。生产者签署固定范围后，Torii 构建 `DaCommitmentRecord` 和固定意图，并将两者放入队列，等待纳入区块。回执游标按 `(lane_id, epoch)` 单调递增。

区块携带的是承诺记录。一条记录绑定：

- 通道、纪元和序号
- 调用方的 blob ID 和规范清单哈希值
- 通道的证明方案
- 分块根
- PDP/证明摘要（如果存在）
- 保留类别和存储票证
- Torii DA 确认签名

在区块嵌入 DA 记录之前，区块组装路径会验证该包：

- `(lane_id, epoch, sequence)` 在包内必须唯一。
- 清单哈希值和存储票证必须非零，并且在包内唯一。
- 承诺的证明方案必须与已配置的通道策略匹配。
- 记录必须按规范顺序排列。
- 固定意图会按照通道、清单哈希值、存储票证、所有者账户和别名冲突规则进行规范化、排序和过滤。

区块头存储 DA 证明策略、承诺和固定意图的哈希值。承诺哈希值涵盖版本、记录数量和 Merkle 根。叶节点是规范 Norito 编码的 `DaCommitmentRecord` 值的哈希值。父节点使用不同的域标签对左右子节点进行哈希计算，未配对的叶节点会原样提升到上一层。

### 证明验证 {#proof-verification}

`/v1/da/commitments/prove` 可以为区块中的一项承诺生成证明。该证明包含承诺、区块高度、在包中的索引、包哈希值、包长度、Merkle 根和兄弟路径。验证过程检查以下各项：

1. 证明中的包哈希值与区块头中的 DA 承诺哈希值匹配。
2. 证明中的区块高度与所引用的区块头匹配。
3. 索引在范围之内，并且兄弟路径的结构符合该索引和包长度的要求。
4. 证明策略与区块头中的哈希值匹配，并且通道策略接受该承诺。
5. 从承诺叶节点开始沿兄弟路径逐层折叠，可以重建所提供的根。
6. 版本、包长度和根一起计算出的哈希值，等于区块头中的 DA 承诺哈希值。

这证明特定的可用性承诺已包含在特定的区块载荷中；它并不证明每个副本都在线。实时可检索性通过 SoraFS 提供方的获取操作和可检索性证明检查来单独核实。

### 与共识的交互 {#consensus-interaction}

共识对区块有自己的数据可用性规则，与本页的 DA 记录相互独立。验证节点只有在持有完整的区块体之后才会为区块投票，签署证书的节点会向任何缺少该区块体的节点提供它。没有任何设置可以关闭此机制。参见[数据可用性与载荷恢复](/zh-hans/blockchain/consensus.md#data-availability-and-payload-recovery)。

### 运维说明 {#operator-notes}

要查找路由，从节点的 OpenAPI 文档开始：

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

当前的 DA 查询名称参见[查询参考](/zh-hans/reference/queries.md#nexus-data-availability-and-packages)；应用层 `[nexus.da]` 的接收、抽样、审计和恢复限制，以及本地 Sumeragi 区块和队列限制，参见[对等节点配置模板](/zh-hans/reference/peer-config/)。

## SoraFS {#sorafs}

SoraFS 是去中心化的内容寻址存储网络。它将字节打包成确定性分块、CAR 归档和 Norito 清单，这些清单绑定内容根、分块配置、固定策略和治理认证声明。存储提供方公布容量和内容可用性，而网关在提供内容之前会验证清单和分块承诺。

SoraFS 的典型用途包括静态应用资源、文档构建、区域文件包、模型引用或构件引用，以及治理证据包。Iroha 数据模型公开 SoraFS 网关事件，以及用于解析提供方所有权的 [`FindSorafsProviderOwner`](/zh-hans/reference/queries.md#nexus-data-availability-and-packages) 查询。

### Taira 测试网配置 {#taira-testnet-profile}

Taira 是规范的公共 SoraFS 测试网。其签入仓库的验证节点配置使用链 `fc56984b-2be7-431d-840e-21514d1883f0` 和链区分符 `369`。`NetworkId` 从已签名的创世区块派生，因此 Taira 重置可能会改变它，而链标签保持不变。切勿从链 UUID 派生它。读取端点提供的值：

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

在签署任何内容之前，将它与受信任部署配置中的值进行比较。Taira 实际生效的 SoraFS 设置为：

- 网关基础 URL：`https://taira.sora.org`
- 固定操作的 Torii URL：`https://taira-validator-1.sora.org` 到 `https://taira-validator-4.sora.org`
- 发现能力：`torii_gateway`、`chunk_range_fetch` 和 `potr_mldsa`
- 隔离的内容来源：`https://{cid}.sorafs.taira.sora.org/{path}`
- 公开固定策略：无需许可但需付费，并设置 `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

三个顶层网关值以及 `[sorafs.repair]` 和 `[sorafs.gc]` 表是继承的默认值；摘录中的所有其他值都在 Taira 签入仓库的配置中显式指定。每个得到处理的请求都必须携带清单封装，通过提供方准入，并使用已公告的能力。

Taira 验证节点禁用了内嵌的 SoraFS 存储、修复和垃圾回收。其配置的容量仍是验证节点磁盘预算检查的一部分；这并不意味着验证节点是存储提供方。测试之前，使用 `GET /v1/sorafs/storage/peers?limit=4` 读取当前配置的网关目标和固定目标。

Taira 的 schema 配置同时接受 `live` 和 `taira` 这两个 CID 主机后缀键。公共测试网的清单、来源检查和浏览器测试应使用 `sorafs.taira.sora.org`，使其来源明显与 Taira 绑定；不要因为 `live` 键被接受，就认为建议在看似生产环境的来源下发布测试网内容。其他部署必须使用自己的网络标识、治理密钥、固定端点和容量/修复策略。

### 公共本地 CID 与站点网关 {#public-local-cid-and-site-gateways}

每个启用 SoraFS 的 Torii 节点都会挂载以下匿名公开路由，即使未构建可选的应用 API 也是如此：

| 方法和端点 | 用途 |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | 返回由规范请求主机选定的清单 |
| `GET /v1/sorafs/cid/{cid}` | 返回一个 CID 的有界本地清单元数据和文件条目 |
| `GET /sorafs/cid/{cid}` | 提供一个本地内容寻址站点的根文档 |
| `GET /sorafs/cid/{cid}/{*path}` | 提供该 CID 下的一个规范化路径，或一个有界字节范围 |

这些路由绝不接受 `x-sorafs-stream-token` 或 `x-sorafs-token-id`。只要出现其中任一标头，就属于错误请求。节点权威本地存储中已有的规范清单，就是公开读取的能力凭据；缓存未命中并不会授权从远程提供方填充内容。受保护的提供方 CAR 路由和分块路由仍是单独的、需要身份验证的协议接口。

在读取字节之前，Torii 会验证本地清单的规范编码、语义约束、摘要和根 CID。然后，它要求具备权威的本地提供方身份、治理准入，并针对清单、CID 和提供方通过受治理的合规检查和下架检查。网关的速率策略/封禁策略使用客户端的实际地址，并且只有通过已配置的受信任代理转发的地址才会被采纳。如果策略、合规、下架、身份或准入状态缺失，则一律拒绝。

每个请求都持有一个端到端的公共网关许可；整个进程的上限是 64 个并发读取，超出的请求会返回 `503 Service Unavailable` 和 `Retry-After: 1`。清单响应的上限为 16 MiB，文件列表默认返回 50 个条目，最多返回 500 个，完整文件或单个字节范围的上限为 8 MiB。查询字符串的解析方式取决于构建。发布的 `app_api` 构建接受解码后的无符号 32 位 `limit`，忽略其他查询键，在 `limit` 重复出现时以最后一个为准，并将该值限制在 `1..=500` 范围内。不带 `app_api` 的最小功能构建只接受一个规范的 `limit=1..500` 键值对，并拒绝未知、重复、百分号编码或非规范的形式。如果要使行为在不同构建之间保持一致，只发送一个 `limit=<1..500>` 键值对。在这两种构建中，CID、主机、路径和范围标头都必须是规范的单一值。活动的 HTML、CSS、JavaScript、SVG、XML、PDF 或 Wasm 内容只从已配置的、由 CID 派生的隔离来源提供（或重定向到该来源），从而防止共享的路径网关来源执行不受信任的内容。

### 内容审核质疑 {#moderation-challenges}

SoraFS 内容审核质疑的经济规则属于共识状态。活动策略指定治理投票资产，以及用于托管和罚没的治理账户。每项质疑都需要恰好 150 个单位的该资产；提出质疑时，押金会以原子方式转入托管。案件会拒绝重复的质疑标识符、同一账户的第二次质疑，或重复使用的证据摘要，且不会更改余额或质疑计数器。案件一旦开启，其完整的策略快照就是注资和结算的权威依据。之后的治理配置修订或活动策略修订，都不能更改该案件的资产、保管账户、押金、罚没或宽限期。

提交质疑的截止时间与裁决质疑的截止时间是不同的。提交截止后，治理机制有恰好 24 小时来接受或拒绝待处理的质疑。待处理的质疑最多只会在该裁决截止时间之前阻止选票揭示：

- 质疑被接受时，案件停止，并退还全部押金；
- 质疑被拒绝时，案件继续进行，押金的 25% 发送给罚没接收方（按投票资产的精度向下取整），其余部分退还；以及
- 质疑未获裁决时，会在宽限期后过期，按默认放行处理，并退还全部押金。

`ExpireSorafsModerationChallenge` 无需许可，并且对已过期的质疑是幂等的。案件最终完成时也会执行相同的过期结算作为后备措施，因此即使维护者缺席，也不会使资金一直锁定，或使选票揭示一直受阻。每次结算都是原子的：如果任何退款分支或罚没分支失败，整个结算都会回滚。

每项待处理的质疑都会计入其确切的资产与托管余额的总负债。普通转移、销毁、批量移动以及其他协议保管释放（包括与之重叠的 SCCP 路由）都必须使这笔合并储备保持足额支持。只有该质疑的带类型退款和罚没结算才能动用其本金。只要当前或历史的内容审核状态仍需要相关账户和资产定义来验证或结算保管，它们就会一直保留，即使在活动策略轮换之后也是如此。

### 发布并验证完成情况 {#publish-and-verify-completion}

对于付费且自动批准的固定，将部署示例用于显式配置了 `sorafs.gateway.require_manifest_envelope = false` 的网关。付款、准入、能力、合规和最终性检查仍然适用。

默认值 `require_manifest_envelope = true` 要求提供一个封装，其确切摘要已由成功的 `ApprovePinManifest` 记录。原生批准会验证已配置的活动理事会名册和法定人数。本地内容验证不能代替理事会批准。

`sorafs_manifest_builder` 中的 `--manifest-signatures-out=PATH` 要求通过 `--council-signing-key-file=PATH` 提供一个仅所有者可访问的运行时种子文件（32 个原始 Ed25519 字节）。它对最终的规范清单摘要签名，与对未签名清单的内嵌签名是分开的。保留获批准的确切 JSON 字节，以用于网关请求。经过认证的软件保管不需要 HSM；仅有生成的签名并不能确立批准。

从 orchestrator crate 构建发布工具，并使用目标网络的客户端配置：

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

检查点是通过独立认证的渠道获得的规范 `SumeragiFinalityCheckpoint`。其从创世区块派生的 `network_id` 必须与客户端配置匹配。由不受信任的发布端点返回的检查点不是信任锚。检查点必须指定一个在发布断言之前已提交的区块，并且最多只能落后 256 个验证节点纪元。`/v1/sorafs/publish/proof` 只向签署该断言的账户返回证明，因此发布者不需要整个账本范围的读取权限。但它确实需要网络所要求的固定权限和费用余额。紧凑检查点保留已签名的创世区块、选定的初始名册、经过认证的链顶，以及最多两个前驱决定；验证过程会检查内嵌的 Commit 证书和已配置的 `chain`。

`deploy` 验证分配和完成的带挑战值原生断言，暂存大小受限的源分块，等待所有已分配提供方的原生完成记录，并验证每个已打包网关资源的摘要和长度。它在输出目录中保留分配证明、完成证明和经过验证的后继检查点。仅凭已提交的交易、HTTP 成功响应或清单查询，不能确定发布已经完成。发布的默认截止时间为十分钟；`--client-deadline-secs` 接受 60 到 86,400 秒。除非你选择其他过期时间，否则生成的清单在创建 48 小时后过期。之后的离线存储不会刷新该过期时间。较低层级的 `car pack`、`manifest build` 和 `manifest submit` 命令用于生成构件或提交注册，但不执行这一完整验证。

使用 `--name=site` 时，输出目录包含 `site.car`、`site.plan.json` 和 `site.manifest.to`。证明文件为 `publication.assigned.proof.to` 和 `publication.completed.proof.to`，各自与对应的 `.assertion.to` 文件放在一起。在命令完成之前，保持源目录不变，因为 `deploy` 在暂存分块时会再次读取它。

离线的 `sorafs_cli manifest build` 需要 `--pin-retention-epoch=UNIX_SECS`；`iroha app sorafs toolkit pack` 需要 `--retention-epoch=UNIX_SECS`。提供一个正的绝对 Unix 过期时间，该时间必须晚于计划的注册最终确认时间加上完整的接收 SLA。这些命令不读取时钟，因此可以保持输出的确定性。

### 提供方引导与恢复 {#provider-bootstrap-and-recovery}

初始准入由已签名的创世区块通过 `InitializeSorafsProviderAdmissionV1` 进行认证，它将与网络无关的提供方材料绑定到实际网络。后续的准入、续期和撤销使用原生的议会治理。本地公告或运维人员配置不会授予准入资格。提供方还需要具备受治理的容量、已注资的储备金、当前的所有者和完成策略，以及完成分配任务的权限。

标准守护进程支持经过认证的软件保管。使用 `sorafs.storage.provider_ingest_runtime.native_completion_credential` 选择它，其值是仅所有者可访问的私钥文件的绝对路径，该私钥必须与已配置的公开绑定和原生提供方所有者匹配。对于验证节点共识，以及 `proof_outcome`、`repair`、`reserve` 和 `orderbook` 交易角色，分别使用独立的凭据；它们的绑定接受 `software_credential`。文件系统检查点提供进程崩溃时的持久性，并排除并发写入者。恢复时仍会对已最终确认账本的重放进行认证；软件文件不提供防回滚的硬件封印。

发布者的上传使用 `/v1/sorafs/publish/source`，并在普通接收流程验证完整的 CAR 和承诺之前，一直暂存在服务索引之外。可选的 `native_source_origins` 使分配到的对等节点可以通过 `/v1/sorafs/provider/source` 每次获取一个经过验证的分块。修复使用单独的 `sorafs.repair.source` 配置和 `/v1/sorafs/repair/source`，后者需要当前有效的、获得授权的修复租约。两条来源路径都会在读取载荷之前和之后，强制检查当前的准入、权限、确切的原生分配或租约，以及已最终确认的祖先关系。生产环境的来源使用 HTTPS；明文 HTTP 仅限用于本地网络中明确指定的数字形式回环地址。

可选的 `[sorafs.repair.recovery]` 设置允许 `iroha3d` 在账本认证修复失败或升级处理之后，为列出的原始副本下达替换订单。使用一个具有 `CanIssueSorafsReplicationOrder` 的单独账户。只要其私有日志文件完好，该签发方对每个副本最多只会尝试提交一次。人工审查结果不确定的情况。签发订单并不表示接收已经成功。

要进行自动替换，修复报告及其账本提交所处的秒数都必须晚于原始副本完成时的秒数。对于更早或同一秒的报告，进行人工审查。签发方会检查备用提供方，以及至少一个仍保有已完成副本的提供方，确认它们当前经过认证的准入状态。在恢复期间，接收方会重新检查每个提供元数据或已验证分块的对等节点的授权，包括回退对等节点。

重启时，缺失或损坏的载荷会保留经过认证的清单元数据，并且在检索和证明中仍不可用。原生修复只有在重建载荷并验证其承诺之后，才会解除隔离。垃圾回收遵循已最终确认的保留授权；易失的最近访问记录并不构成保留授权。接受流令牌的网关必须记录其准入的每个请求。为此，网关还需要已配置的原子配额、定序器和信誉运行时提供程序。仅有原生软件签名器并不能满足这些要求。

### 打包、构建并提交 {#pack-build-and-submit}

下面的变更示例使用 Taira 的固定端点、副本数下限和治理策略。将 `TAIRA_NETWORK_ID` 设置为你在 [Taira 测试网配置](#taira-testnet-profile)中核对过的标识。使用有资金的测试网账户，以及仅所有者可访问的一次性密钥文件。Taira 允许任何人固定内容，无需理事会签名，但仍会收取受治理的费用。

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

保留纪元必须晚于 24 小时的接收窗口，否则账本会拒绝该固定。本示例将内容保留两天。

`manifest submit` 需要 `/v1/sorafs/pin/register`。如果目标节点没有提供该路由，命令会失败。

### 验证并获取 {#verify-and-fetch}

Torii 使用经过认证的账本状态和当前的提供方公告，在线解析 `/routing/v1/providers/{cid}` 和 `/routing/v1/peers/{peer_id}`。响应带有 `Cache-Control: no-store`。每次都请求新的路由。

受保护的获取元组特定于各个提供方。从 Taira 的提供方目录获取其提供方 ID 和公布的基础 URL，并通过该提供方的准入流程获取网关密钥和流令牌。这些值不是验证节点的存储设置。签入仓库的 Taira 验证节点配置禁用了内嵌存储，因此不要用验证节点的固定 URL 代替提供方 URL。

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

当归档包含多个文件时，`proof verify` 需要通过 `--payload` 指定原始源目录。

### 可检索性证明检查 {#proof-of-retrievability-checks}

运维人员可以检查、导出和报告可检索性证明的结果。挑战由网络的证明流水线调度；CLI 显示其结果。

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS 是 SORA 服务和内容的确定性命名层。它对名称进行规范化，将解析器目录更新锚定在 Iroha 中，并通过 SoraFS 分发已签名的区域文件包或解析器文件包。解析器和网关在信任发现元数据之前，会验证解析器认证声明文档。

对于浏览器访问，SoraDNS 根据已注册的 FQDN 派生网关主机。已注册的自定义主机名仍是应用的规范来源，而已部署的网关配置会为该来源公开浏览器路由和 Torii 回退路由。

### 主机名形式 {#host-forms}

| 形式 | 示例 | 用途 |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| 自定义来源 | `https://<fqdn>/<path>` | 记录在清单和发布说明中的规范应用 URL |
| Taira 浏览器网关 | `https://<fqdn>.mon.taira.sora.net/<path>` | 供有效别名使用的公共浏览器网关 |
| Torii 回退路径 | `https://taira.sora.org/soradns/<fqdn>/<path>` | 供有效别名使用的 Torii 调试和回退路由 |
| 规范哈希网关 | `<base32(blake3(name))>.gw.sora.id` | 确定性的网关身份和 GAR 验证 |

`/soradns/<alias>/...` 回退路径不是首选的公开 URL。工具、应用清单和前端配置应优先使用自定义主机名本身。如果某个别名在 Taira 上未处于活动状态，浏览器网关或回退路径可能会在应用路由开始之前返回 `404`，或发生 TLS 失败。

### 派生网关主机名 {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

GAR 载荷应涵盖规范哈希主机、规范通配符以及选定的易读主机名。

### 获取解析器目录快照 {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

构建者密钥和预期的根是你的信任锚。从已发布的治理决定中获取它们，而不是从你正在检查的节点获取。

如果解析器的认证声明文档缺失、已过期、未签名，或未锚定在最新的目录 Merkle 根中，网关应拒绝该解析器。在尚未发布解析器目录的网络上，即使路由已启用，`/v1/soradns/directory/latest` 也可能返回 `404`。

使用内置执行器时，用于发布目录、管理发布签名者和撤销解析器的指令只能在创世区块中运行。需要在之后更改其目录的网络，必须安装准入这些指令的执行器。

### 公共 DNS 委派 {#public-dns-delegation}

SoraDNS 主机派生不能取代常规的互联网 DNS 委派。如果公共 DNS 名称应指向 SoraDNS 网关：

- 对于子域名，发布指向选定易读主机名的 CNAME
- 对于根域名，使用 ALIAS/ANAME，或指向网关 anycast IP 的 A/AAAA 记录
- 将规范哈希主机保留在 SoraDNS 网关域名之下，以供 GAR 检查使用

## 内容托管 {#content-hosting}

内容托管将小型静态文件包存储在账本上，并由 Torii 提供其中的文件。将其用于每个节点都应持有的小型页面或文档集。任何更大的内容都应使用 [SoraFS](#sorafs)。文件包是一个 tar 归档，默认最大 1 MiB、最多 128 个文件，其 ID 是该归档的 BLAKE2b 哈希值。

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

响应带有 `ETag`，并支持字节范围请求。清单设置缓存规则以及谁可以读取：所有人、某个角色的持有者，或某个 UAID 对应的账户。

使用内置执行器时，在治理机制激活附加组件 `iroha.permission.content_publish.v1` 之前，`PublishContentBundle` 只能在创世区块中运行。激活之后，账户还需要直接获得 `CanPublishContentBundle` 授权。参见[治理与运行时升级](/zh-hans/blockchain/governance.md)。

## Kaigi {#kaigi}

Kaigi 保存通话在账本一侧的信息：由谁主持、谁可以加入、谁是成员，以及使用了多少服务。账本、验证节点和 Torii 都不传输音频或视频，因此应用程序需要自带媒体传输。通过 SoraNet 中继的加密媒体路由处于关闭状态，原因与 [SoraNet](#soranet) 相同。

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

通话使用两种房间策略之一。默认的需认证房间要求主持人向每个成员发出邀请。在公开房间中，参与者使用自己的签名加入。一次通话同时最多有 4,096 名成员，最长持续 24 小时。

通话还有隐私模式。`Transparent` 不需要证明。`ZkRosterV1` 要求每个操作都提供零知识证明。两种模式都不会隐藏谁在何时签署了交易。

治理机制激活附加组件 `iroha.kaigi.sessions.v1` 后，成员可以为通话付费：

1. 主持人使用 `SetKaigiTariffV1` 设置统一的每分钟价格和领取窗口。价格在通话期间不能更改。
2. 成员使用 `FundKaigiUsageV1` 存入资金。存款就是该成员可能损失的最高金额。
3. 在通话期间，成员为其获得的服务签署凭单。
4. 主持人使用 `ClaimKaigiUsageV1` 提交最新的凭单。
5. 其余金额通过 `RefundKaigiUsageV1` 退还给成员。

如果没有此附加组件，主持人可以使用 `RecordKaigiUsage` 记录用量，但不会移动任何资金。要构建客户端，参见[在 JavaScript 应用中集成 Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)。

## Taikai {#taikai}

Taikai 将直播发布为观众可以检查的已签名媒体片段。任何人都可以开启流。发布者通过一笔普通的付费交易为其付款，该交易的哈希值就是流的标识。

1. `iroha app taikai open-stream` 提交开启交易。
2. 编码器将 CMAF 片段（即短小的视频或音频片段）写入目录。
3. `iroha app taikai ingest watch` 将每个片段打包为 CAR 归档和签名封装，然后通过 `/v1/da/ingest` 发送。
4. 观众在播放片段之前，检查发布者的签名、清单和归档。

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` 打包单个片段。`published` 回执确认接收节点已存储该片段，并不证明其他提供方持有副本。[片段封装规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md)定义了这些格式。

## FHE 与 UAID {#fhe-and-uaid}

通用账户 ID（UAID）将一个账户与其标识符认领以及其在每个数据空间中的权利关联起来。全同态加密（FHE）让服务可以对加密值进行计算。本发布版本实现了 UAID，但不提供 FHE：可用的 BFV 加密配置方案不安全，因此除 Taira 测试网外，所有网络都会拒绝 FHE 状态、策略和作业。Taira 仅在使用公开测试密钥时接受它们。在 Taira 上使用 FHE 时，只能使用合成数据，因为任何人都可以将其解密。

### 通用账户 ID {#universal-account-ids}

账户可以认领电话号码或电子邮件地址，而无需在账本上写入该值。策略所有者将规范化后的值发送给节点，节点派生 `OpaqueAccountId` 并签署回执，然后 `ClaimIdentifier` 将该回执与目标账户的 UAID 绑定。所有者和节点都能看到该值。步骤和信任模型参见 [RAM-LFE](/zh-hans/blockchain/ram-lfe.md)。

UAID 是围绕该流程的身份和能力锚点。在数据模型中，`UniversalAccountId` 以哈希值为基础，显示为 `uaid:<hash>`，其中包含 64 个小写十六进制数字。解析器只接受这种形式。`Account` 和 `NewAccount` 包含可选的 `uaid` 和 `opaque_ids` 字段。运行时注册强制实行 UAID 到账户的一对一索引，拒绝重复或冲突的不透明标识符，也拒绝没有 UAID 的不透明标识符。每当 UAID 的账户绑定发生变化时，运行时都会重建该 UAID 的空间目录数据空间绑定。

空间目录清单将能力附加到 UAID。`AssetPermissionManifest` 指定 UAID、数据空间、激活纪元和可选的过期纪元，以及按数据空间、程序、方法、资产和 AMX 角色限定范围的有序允许/拒绝条目。求值采用拒绝优先：第一个匹配的拒绝条目会拒绝请求；否则，将最后一个匹配的允许候选条目与任何金额限制进行核对。使用 `iroha app space-directory manifest` 可以发布或撤销这些清单，或使其过期。签名者需要以下权限之一：

| 权限 | 范围 |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | 一个数据空间中的每份清单 |
| `CanPublishSpaceDirectoryManifestForUaid` | 一个数据空间中的一个 UAID |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | 一个数据空间中绑定到某个别名域的账户 |

### 加密的服务状态 {#encrypted-service-state}

Soracloud 服务状态接受明文值，以及客户端在提交之前已加密的值。下面的 schemas 描述 FHE 工作负载。你可以在本地构建和验证它们，并在上述限制范围内在 Taira 上使用它们：

| Schema | 控制的内容 |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 带有 `FheCiphertext` 的 `SoraStateBindingV1` | 声明某个状态键前缀下的值是 FHE 密文。 |
| `FheParamSetV1` | 指定加密方案、后端、模数链、多项式次数、槽位数量、安全目标、生命周期和参数摘要。 |
| `FheExecutionPolicyV1` | 限制密文大小、明文大小、输入/输出数量、乘法深度、旋转次数、自举次数和舍入模式。 |
| `FheGovernanceBundleV1` | 将一个参数集与一个执行策略组合在一起，用于准入验证。 |
| `FheJobSpecV1` | 描述对密文状态键和承诺执行的确定性 `Add`、`Multiply`、`RotateLeft` 或 `Bootstrap` 工作。 |
| `CiphertextQuerySpecV1` | 按服务、绑定、键前缀、结果限制、元数据级别和可选的包含证明，查询仅含密文的状态。 |
| `DecryptionRequestV1` | 根据解密授权策略，请求披露一项密文承诺。 |

`FheJobSpecV1::validate_for_execution` 在准入之前检查作业、执行策略和参数集是否一致。它还强制执行特定于操作的规则：加法和乘法至少需要两个输入，旋转和自举恰好需要一个输入，并且所请求的深度、旋转次数、自举次数、输入数量、载荷字节数和确定性输出大小都必须在策略限制之内。密文查询结果不得返回明文行。

UAID 既不是密文，也不是 FHE 策略本身。它是稳定的账户能力锚点，用于查找账户、不透明标识符认领，以及授权某个服务或数据空间流程的空间目录绑定。FHE schemas 则通过参数集、执行策略、密文承诺和解密授权策略，单独管理加密载荷的准入和执行。

相关的 Torii 接口包括：

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

公开元数据的边界在 schemas 中有明确规定：UAID 绑定、不透明标识符记录、清单生命周期、状态键摘要、密文大小、密文承诺、策略名称、参数集版本、作业操作、输出状态键和披露请求元数据都可能是可见的。标识符明文、解密后的状态、模型的输入和输出以及 FHE 私钥都不在这些公开查询记录之内。

## 运维检查清单 {#operational-checklist}

- 在目标 Torii 节点上使用 `/openapi.json` 确认生成的服务族，并直接探测公开的本地 SoraFS CID 路由和 well-known 路由。
- 将 Soracloud 部署清单、SoraFS 清单、SoraDNS 解析器目录记录、SoraNet 中继目录记录，以及 DA 固定意图或可用性承诺视为对治理敏感的构件。
- 在同一网络的所有验证节点上一致地使用相同的 SORA Nexus 配置方案。
- 在清单中管理 Inrou 根卷和数据卷，而不是依赖临时的节点本地路径。
- 在正式启用内容别名之前，使用 SoraFS 证明验证。
- 监控 Sumeragi 区块体状态和缺失载荷的恢复、SoraFS 网关拒绝、SoraDNS RAD 新鲜度，以及 Soracloud 发布进度的健康状况。
- 如果要使用公共测试网，使用 Taira 配置方案，并从[连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)开始。

相关内容：

- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
- [数据事件过滤器](/zh-hans/blockchain/filters.md#data-event-filters)
- [查询参考](/zh-hans/reference/queries.md#nexus-data-availability-and-packages)
- [固定提交版本中的规范 Taira 验证节点配置](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
