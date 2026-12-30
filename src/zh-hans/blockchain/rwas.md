---
translation_locale: zh-hans
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 现实世界资产 {#real-world-assets}

现实世界资产（RWA）用于对链下资产建模，其所有权或控制权在链上跟踪。在 Iroha 中，RWA 是已注册的账本批次，具有生成的标识符、所有者账户、数量、业务元数据、来源信息和可选的生命周期控制。

::: warning

默认执行器会拒绝每一条 RWA 指令，在创世区块中也是如此。在使用默认执行器的网络上，你可以读取 RWA 数据，但查询不会返回任何内容，因为没有人能够注册批次。要使用 RWA，网络必须安装允许 `RwaInstructionBox` 的[执行器](/zh-hans/blockchain/permissions.md#runtime-validators)。本页其余部分介绍这些指令在这类网络上的作用。

:::

要在使用默认执行器的网络上表示链下资产，可分割的数量使用[数值资产](/zh-hans/blockchain/assets.md)，单个物品使用 [NFT](/zh-hans/blockchain/nfts.md)，债务使用[债券](/zh-hans/blockchain/financial-instruments.md#bonds)。

RWA 与数值资产余额不同：

- 数值资产是账户持有的同质化余额
- NFT 是具有一个所有者的唯一链上记录
- RWA 是一个批次，可以携带业务元数据、数量、暂扣、冻结、赎回状态、来源信息和控制方策略

当账本需要表示特定的链下批次，而不仅仅是同质化余额时，使用 RWA。

## RWA 批次 {#rwa-lot}

RWA 批次包含：

- `id`：生成的规范 RWA 标识符，显示为 `<hash>$<domain>`
- `owned_by`：当前拥有该批次的账户
- `quantity`：该批次所代表的现存数量
- `spec`：数量规格，例如小数位数
- `primary_reference`：主要的链下单据、证书、发票或登记机构参考号
- `status`：可选的业务状态文本
- `metadata`：用于业务上下文和索引的紧凑 JSON 字段
- `parents`：用于派生该批次的来源批次
- `controls`：控制方账户、控制方角色和已启用的控制方操作
- `is_frozen` 和 `held_quantity`：由运行时强制执行的生命周期状态

保持链上载荷紧凑。将大型法律文件、检验报告和审计文件包存储在 WSV 之外，然后将摘要、URI、SoraFS 路径或清单引用放入 RWA 元数据。

## 标识符 {#identifiers}

`RegisterRwa` 不接受由调用方选择的 `id`，也不接受 `owner` 字段。交易的授权账户成为初始的 `owned_by` 账户，运行时在目标域中生成 `RwaId`。

RWA ID 的文本形式为：

```text
<generated-hash>$<domain>
```

例如：

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

应用应将其业务标识符存储在 `primary_reference` 或 `metadata` 中，然后在交易提交后，通过 `RwaEvent::Created`、`FindRwas`、`/v1/rwas` 或区块浏览器路由集查找生成的 `RwaId`。

## 生命周期 {#lifecycle}

常见的 RWA 工作流包括：

| 操作 | 行为 |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | 在域中创建使用生成 ID 的批次；交易的授权账户成为 `owned_by`。 |
| `TransferRwa` | 将数量转移到另一个账户。全部转移可以更改 `owned_by`。部分转移会创建一个使用生成 ID 的单独子批次。 |
| `HoldRwa` | 暂扣数量。需要已配置的控制方和 `hold_enabled`。 |
| `ReleaseRwa` | 解除对数量的暂扣。需要已配置的控制方和 `hold_enabled`。 |
| `FreezeRwa` | 阻止普通的所有者操作。需要已配置的控制方和 `freeze_enabled`。 |
| `UnfreezeRwa` | 重新启用普通的所有者操作。需要已配置的控制方和 `freeze_enabled`。 |
| `RedeemRwa` | 从流通中永久减去数量。当 `redeem_enabled` 为 true 时，所有者或控制方可以提交该指令。 |
| `MergeRwas` | 将具有相同域和规格的父批次中的数量合并到一个生成的子批次中。子批次没有控制设置。 |
| `ForceTransferRwa` | 通过控制方流程转移数量。需要已配置的控制方和 `force_transfer_enabled`。 |
| `SetRwaControls` | 替换批次的控制策略。需要所有者或控制方。 |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | 更新批次元数据。需要所有者或控制方；已冻结的批次需要控制方。 |

被暂扣的数量不能转移、合并、赎回或强制转移。批次处于冻结状态时，只有控制方可以转移、合并或赎回它。

没有 `UnregisterRwa` 指令。当所代表的数量已交付、已消耗、已结算或以其他方式退出流通时，使用 `RedeemRwa` 核销链下批次。

## 元数据与控制 {#metadata-and-controls}

将元数据用于帮助应用识别和验证批次的紧凑信息：

- 资产类别、发行方、保管方或登记机构参考号
- 仓库、金库、ISIN、发票或证书标识符
- 认证声明和法律文件的内容哈希值
- 较大证据文件包的 SoraFS 路径或清单引用
- 链下服务使用的到期、司法管辖区或合规标签

`RwaControlPolicy` 包含以下字段：

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

控制方账户和角色只能执行由相应布尔标志启用的操作。该策略没有转移允许列表。

## 查询、事件与 API {#queries-events-and-apis}

使用 [`FindRwas`](/zh-hans/reference/queries.md#assets-nfts-and-rwas) 列出已注册的 RWA 批次。需要实时更新的应用可以订阅 [`Rwa` 数据事件](/zh-hans/blockchain/filters.md#data-event-filters)，包括创建、所有者变更、拆分、合并、赎回、冻结、解冻、暂扣、释放、强制转移、控制设置变更和元数据事件。

Torii 公开链状态路由，例如 `/v1/rwas` 和 `/v1/rwas/query`；在启用区块浏览器路由族时，还公开 `/v1/explorer/rwas` 和 `/v1/explorer/rwas/{rwa_id}` 等路由。对于节点公开的确切响应结构，生成的客户端应优先以实时的 [`/openapi.json`](/zh-hans/reference/torii-endpoints.md#common-endpoints) 文档为准。

### 在 Taira 上试用 {#try-it-on-taira}

检查公共 Taira 当前是否有已注册的 RWA 批次：

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

列出实时 Taira OpenAPI 文档公开的 RWA 路由：

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

当网络中没有批次时，输出中的 `items` 为空是正常现象。注册、转移、暂扣、冻结和赎回都是已签名的交易。

## 试用 {#try-it}

下面的示例使用[共享设置](/zh-hans/guide/tutorials/python.md#shared-setup)中的 Python SDK 接口。在提交交易之前，将账户 ID、私钥和生成的批次 ID 替换为你自己网络中的值。更改账本的示例只能在执行器允许 RWA 指令的网络上运行。

它们共用两个辅助项。`NETWORK_ID` 和 `CHAIN_DISCRIMINANT` 标识你的网络，`authority_fee_payment` 让签名账户支付费用：

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### 发现 RWA API 路由 {#discover-rwa-api-routes}

这个只读示例询问正在运行的 Torii 节点启用了哪些面向应用的 RWA 路由：

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

如果列表为空，节点仍可能通过其他 Torii API 支持 RWA 指令和查询，但没有公开可选的 JSON 路由族。

### 注册仓单 {#register-a-warehouse-receipt}

当一个业务操作应成为一笔已签名的交易时，使用草稿。业务单据编号放在 `primary_reference` 中；账本 ID 在交易提交后生成。

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

交易提交后，列出该账户拥有的批次，以找到生成的 RWA ID：

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

启用了区块浏览器路由的节点还可以返回业务参考号：

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### 验证检验证明并分配费用 {#verify-an-inspection-and-split-fees}

请使用新的仓单和已启用浏览器的节点。Alice在同一笔交易中用 `ROSE_ASSET` 向创作者支付两个单位、向中介支付一个单位，再将整批货物的 100 个单位转给Bob。请另外预留网络手续费。

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

本示例模拟检验员的操作。实际交付时，请将报告和已签署的声明保存在链下，并通过独立渠道获取检验员的公钥。客户端会验证签名。账本会记录声明的摘要。

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

状态为 `Applied` 后，请核对这笔交易的所有者、摘要和两笔入账。若超时，请先用显示的哈希值查询，再决定是否重试。

### 转移并设置临时暂扣 {#transfer-with-a-temporary-hold}

使用链返回的生成 RWA ID。本示例假定 `alice` 是所有者，并且也被配置为启用了 `hold_enabled` 的控制方。

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

链下流程成功后，提交 `ReleaseRwa`：

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### 添加控制与审计元数据 {#add-controls-and-audit-metadata}

控制设置和元数据是分开的。将控制设置用于控制方策略，将元数据用于应用或审计方需要显示的信息：

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### 赎回或注销数量 {#redeem-or-retire-quantity}

当所代表的链下资产已交付、已消耗、已停用或以其他方式退出流通后，提交 `RedeemRwa`。这会从批次中永久减去所提交的数量。批次必须启用 `redeem_enabled`。签名者必须是所有者或控制方。

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### 在合规审查期间冻结 {#freeze-during-compliance-review}

当链下审查必须阻止普通的所有者操作时，提交 `FreezeRwa`。签名者必须是控制方。批次必须启用 `freeze_enabled`。

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

审查通过后，提交 `UnfreezeRwa`：

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### 发票应收款 {#invoice-receivable}

将发票编号存储在 `primary_reference` 和元数据中，即可用 RWA 批次表示发票。注册后，使用生成的 ID 进行转移和赎回。

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

当应收账款获得融资或已付款时，使用生成的发票批次 ID：

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

链下结算后，赎回所代表的金额：

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### 碳信用注销 {#carbon-credit-retirement}

提交 `RedeemRwa`，将已声明使用的碳信用从流通中移除。将链下证书或登记机构的证明存储在元数据中：

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### 合并两个批次 {#merge-two-lots}

当两个链下头寸合并时，合并对应的批次。父批次必须位于同一个域中，并使用相同的数量规格。运行时会生成子批次 ID。

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

完整的 Python 交易示例参见[现实世界资产](/zh-hans/guide/tutorials/python.md#real-world-assets)。

## 相关文档 {#related-docs}

- [资产](/zh-hans/blockchain/assets.md)
- [元数据](/zh-hans/blockchain/metadata.md)
- [Iroha 特殊指令](/zh-hans/blockchain/instructions.md)
- [查询](/zh-hans/reference/queries.md#assets-nfts-and-rwas)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md#app-and-sora-route-families)
