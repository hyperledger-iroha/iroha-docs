---
translation_locale: zh-hans
translation_source: /guide/security/vpn.md
translation_source_hash: 10d5236f3c1b252f5b90347791580363e4fae1e5d306fc2aacdfffdf8cf94e9e
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 虚拟专用网络 {#virtual-private-networks}

<abbr title="Virtual Private Network">VPN</abbr> 是一种网络控制措施，用于限制谁可以访问 Iroha 服务。它最适合私有部署和联盟部署，在这类部署中，验证节点、应用程序后端和运维人员应通过私有地址通信，而不是经由开放的互联网路由。

VPN 不能取代 Iroha 对等节点密钥、账户密钥、权限、防火墙规则、监控或安全的密钥存储。应将其视为部署边界中的一层：VPN 缩小网络的可达范围，而 Iroha 配置和治理决定哪些对等节点和账户受信任。

## 何时使用 VPN {#when-to-use-a-vpn}

在以下情况下使用 VPN：

- 验证节点由不同的组织运营，或位于不同的托管环境中
- Torii 只应由应用程序后端、运维人员或受信任的客户端访问
- 指标、日志、SSH 或其他管理端点必须保留在私有的运维网络中
- 测试网络或预发布网络应采用与生产环境类似的访问控制，而不开放公共端点

并非每个部署都需要 VPN。公共网络可以有意通过公共网关、负载均衡器或反向代理开放 Torii。即使在这种情况下，也应尽可能将验证节点的点对点流量和管理端点保留在受限网络中。

::: tip

浏览器 VPN 只保护来自该浏览器的流量。它不会保护 `iroha3d`、CLI、SDK、SSH、指标或备份的流量，除非这些进程也经由同一个私有网络路由。

:::

## 部署模式 {#deployment-pattern}

对于私有的验证节点网状网络，为每个验证节点分配稳定的 VPN 地址或私有 DNS 名称。创建各个节点时传入 VPN 地址：

```bash
kagami node init --dir ./node \
  --public-address 10.20.0.11:1337 --api-address 10.20.0.11:8080
```

随后，`kagami network create` 会将每个 VPN 地址写入共享的 `network.toml`：

```toml
trusted_peers = [
  "PUBLIC_KEY_1@10.20.0.11:1337",
  "PUBLIC_KEY_2@10.20.0.12:1337",
  "PUBLIC_KEY_3@10.20.0.13:1337",
  "PUBLIC_KEY_4@10.20.0.14:1337",
]
```

在每个节点自己的 `config.toml` 中，还要将点对点监听器绑定到 VPN 地址。`kagami node init` 会将其绑定到所有接口，即 `0.0.0.0`：

```toml
[network]
address = "10.20.0.11:1337"
public_address = "10.20.0.11:1337"

[torii]
address = "10.20.0.11:8080"
```

在 `network.address` 和 `network.public_address` 中使用分配给当前对等节点的地址。`trusted_peers` 中的地址必须能够从每个对等节点的 VPN 路由表访问。

客户端配置和 CLI 配置应指向可通过 VPN 或受控的内部网关访问的 Torii 端点：

```toml
torii_url = "http://10.20.0.11:8080"
```

如果必须在 VPN 之外提供 Torii，将其置于提供 TLS、身份验证、速率限制和日志记录的反向代理或负载均衡器之后。避免将原始的点对点端口或管理端点直接暴露在公共互联网上。

## 防火墙规则 {#firewall-rules}

即使已有 VPN，也要使用主机防火墙规则和云防火墙规则：

| 服务 | 建议的访问范围 |
| --- | --- |
| 点对点端口 | 仅限其他验证节点的 VPN 地址 |
| Torii | 应用程序后端、运维人员或受信任客户端的 VPN 地址范围 |
| 指标和健康检查 | 运维网络中的监控系统 |
| SSH 和管理 | 堡垒主机、特权运维人员的 VPN 地址范围，或紧急访问流程 |
| 备份和存储复制 | 私有网络中的备份系统 |

默认拒绝的规则比宽泛的允许规则更易于审计。新的对等节点加入网络时，先更新 VPN 成员和防火墙允许列表，然后再启动该对等节点。

## 运维检查清单 {#operational-checklist}

- 选择经过审计且持续维护的 VPN 实现，例如 WireGuard、IPsec，或组织批准的托管式专用网络。
- 为每台主机和每名运维人员使用唯一的 VPN 凭据。不要在验证节点之间共享 VPN 密钥。
- 将 VPN 凭据与 Iroha 私钥和创世区块签名材料分开保存。
- 监控 VPN 的延迟、丢包、重新连接和路由变化。共识对持续的网络不稳定很敏感。
- 测试实际有效的 MTU。数据包分片可能表现为对等节点或 Torii 的间歇性故障。
- 记录哪些 VPN 地址范围可以访问点对点端点、Torii、指标端点、SSH 和备份端点。
- 当主机、运维账户或组织离开网络时，轮换 VPN 凭据。
- 避免将单个 VPN 网关作为验证节点之间的唯一路由。为生产网络规划冗余网关或站点到站点路由。
- 将 VPN 故障纳入安全事件响应演练，使运维人员知道何时应将网络分区与 Iroha 进程故障区分开来。

## 相关页面 {#related-pages}

- [安全原则](/zh-hans/guide/security/security-principles.md)
- [运维安全](/zh-hans/guide/security/operational-security.md)
- [网络部署密钥](/zh-hans/guide/configure/keys-for-network-deployment.md)
- [对等节点管理](/zh-hans/guide/configure/peer-management.md)
- [对等节点配置参考](/zh-hans/reference/peer-config/index.md)
