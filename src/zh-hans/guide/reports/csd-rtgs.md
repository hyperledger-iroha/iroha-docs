---
translation_locale: zh-hans
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# CSD 与 RTGS 结算 {#csd-and-rtgs-settlement}

中央证券存管机构（CSD）记录证券归谁所有。实时全额结算（RTGS）系统转移用于支付证券的资金。如果两个系统在不同的时间操作，其中一方就要承担风险：可能交付了证券却没有收到资金，或者付了款却没有收到证券。

Iroha 在一个步骤中转移双方的资产和资金，从而消除这种风险。这种方法已在与亚洲开发银行和富士通合作、将 CSD 与 RTGS 系统相连接的概念验证中进行过试验。本页介绍如何使用 Iroha 3 构建这样的连接。

## 为两个系统建模 {#model-the-two-systems}

| 市场中的角色 | 在账本上 |
| --- | --- |
| 证券 | 由存管机构拥有的资产定义。如果账本还必须支付票息，使用[债券](/zh-hans/blockchain/financial-instruments.md#bonds)。 |
| 资金 | 由中央银行或其代理机构拥有的资产定义 |
| 参与方 | 同时持有两种资产的账户 |
| 标识符，例如 ISIN | 证券资产定义上的元数据 |
| 谁可以持有或发送的规则 | [权限](/zh-hans/blockchain/permissions.md)和[转移控制](/zh-hans/blockchain/financial-instruments.md#asset-transfer-controls) |

## 结算一笔交易 {#settle-a-trade}

券款对付（DvP）使用一条包含两个结算分支的指令 `DvpIsi`：

<FlowScene name="settlement">

1. 买方和卖方商定条款。双方根据条款计算出相同的哈希值。
2. 买方针对该哈希值授予 `CanExecuteSettlement`。
3. 卖方签署并提交结算。
4. 证券和现金在同一个步骤中变更所有者。如果一个分支失败，两者都不会转移。

</FlowScene>

完整的 Rust 示例参见[结算](/zh-hans/blockchain/financial-instruments.md#settlement)。在命令行中，卖方使用以下命令进行结算：

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

结算 ID 用 `$` 将你的参考编号与所有者账户连接起来。它只能成功一次，因此重复提交不会使同一笔交易结算两次。最后两个选项会为使用 ISO 20022 报文的系统写入该结算的 `sese.023` 预览。它们不会改变账本的操作。

要兑换两种货币，使用 `iroha app settlement pvp` 进行同步交收（PvP）。

## 保持两个系统相互独立 {#keep-the-two-systems-apart}

存管机构和中央银行通常无法共用一个账本。在 SORA Nexus 上为每一方提供自己的[数据空间](/zh-hans/blockchain/lanes-and-dataspaces.md)，各自拥有自己的规则和余额。一次结算仍可以涵盖两者：

- [原子隐私结算](/zh-hans/get-started/atomic-private-settlement.md)对位于不同私有数据空间的结算分支进行结算，并对金额保密。
- [通道与数据空间](/zh-hans/blockchain/lanes-and-dataspaces.md)说明一笔交易如何同时更改多个数据空间。

## 连接现有系统 {#connect-existing-systems}

Torii 具有一个 ISO 20022 桥接，并提供 `securities-csd` 配置方案。它接受以下证券报文：

| 报文 | 用途 |
| --- | --- |
| `sese.023` | 结算指令 |
| `sese.024` | 结算状态 |
| `sese.025` | 结算确认 |
| `colr.012` | 抵押品置换 |

桥接会根据运维人员提供的参考数据（例如金融工具、交易场所和结算账户）检查每条报文。它会记录报文及其状态，但自身不会连接到 CSD 或 RTGS 网络。该连接必须由运营方运行。参见 [ISO 20022 桥接](/zh-hans/reference/torii-endpoints.md#iso-20022-bridge)。

## 上线之前 {#before-you-go-live}

- 测试付款分支失败的情况，并检查证券没有转移。
- 测试缺少同意和金额被更改的情况。两者都必须使结算失败。
- 将两种资产与 CSD 和 RTGS 系统的记录进行核对。
- 决定谁可以冻结账户，并测试该控制措施。
- 完成[发布准备](/zh-hans/guide/best-practices/release-readiness.md)。
