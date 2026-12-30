---
translation_locale: zh-hans
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# 原生资产托管 {#native-asset-escrow}

## 结果 {#outcome}

在市场托管与绑定目标账户的资产锁定之间做出选择，使用 Rust 或 Python 执行当前带类型的生命周期，将每次锁定重试绑定到你实际观察到的剩余数量，并从 JavaScript 编译 Kotodama 的原生托管接口。

## 前提条件 {#prerequisites}

- 一个数值资产定义，以及一个拥有足够数量的创建者/卖方。
- 为提交步骤的每一方准备一个已注资的单密钥 I105 账户。每一方为自己的交易支付网络费用。
- 来自 Iroha 提交版本 `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` 的当前 Rust 或 Python SDK。
- 对于 JavaScript 编译器示例，需要 Node.js 24，以及在本地构建的 `@iroha/iroha-js` 软件包及其原生 `iroha_js_host`；按照 [JavaScript SDK 源代码构建设置](/zh-hans/guide/tutorials/javascript.md#build-from-source)操作。浏览器构建必须提供 `compilerUrl`，而不是加载原生宿主模块。
- 按照[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 生成的本地网络，或各方持有该资产的另一个网络。如果资产策略允许，资产所有者可以使用普通生命周期。裁决争议需要全局 `CanResolveEscrowDispute` 权限。

市场托管对卖方、买方、链下付款和释放进行建模。通用锁定指定一个目标账户，并可以选择指定一个不同的释放授权账户；它们支持部分支取、取消和过期。

## 步骤 {#steps}

### 1. 使用 Rust 完成市场托管 {#_1-complete-a-marketplace-escrow-with-rust}

此函数接收真实的带类型的 ID 和客户端。它开启 40 个单位的托管，由买方接受并标记链下付款，然后由卖方释放所保管的资产。每次提交都通过 `FeePaymentIntent` 指明由授权账户支付费用，`submit` 在交易变为 Applied 后返回。

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` 从名称派生托管 ID。保管账户由账本管理。授予普通的资产转移令牌，并不能使有效的保管资产在托管生命周期之外被取走。

### 2. 使用 Python 创建并部分支取通用锁定 {#_2-open-and-partially-draw-a-generic-lock-with-python}

释放授权账户在支取之前，通过已签名的查询读取原生记录。传入该 `remaining_amount` 的确切值可提供乐观并发控制：过时的并行请求会被拒绝，而不会对保管资产重复扣减。

为一个确切的网络创建客户端，如 [Python 教程](/zh-hans/guide/tutorials/python.md)所示：

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

该函数接收该客户端、各方的账户 ID 和原始私钥字节。SDK 通过对 `escrow_id` 文本进行哈希计算来派生账本托管 ID。

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

除非传入 `fee_payment`，否则由签名账户支付费用。

如果省略 `expected_remaining_amount`，Python SDK 可以自动查询；但传入观察到的值，可使已签名的经济前提条件在应用程序代码中清晰可见。

对于 Rust 锁定流程，当前的构造函数也需要观察到的数量：

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` 接收三个值；`CancelAssetLock::new` 接收两个值。如果锁定所持有的数量不同，两者都会拒绝请求。

### 3. 从 JavaScript 编译 Kotodama 托管接口 {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript 无需自行构造无类型的原生指令。当前编译器向 Kotodama 公开账本托管内置函数；部署随后遵循[构建并部署智能合约](./smart-contracts.md)。`open_offer` 入口点是 `authorize(Admin)`，因此执行器要求其调用者持有针对已部署地址和 `permission: "Admin"` 的 `CanUseContractPermission`。

将其保存为 `native_escrow.ko`：

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

将以下内容保存为 `compile-native-escrow.mjs`，并使用它从 Node.js 编译上述源代码：

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

在前提条件中所述的、从源代码构建的软件包环境中运行它：

```bash
node ./compile-native-escrow.mjs
```

## 验证 {#verify}

对于市场托管，在释放之后查询 `FindAssetEscrowById` 和双方持有的资产。该记录必须为 `Released`，指明接受托管的买方，并显示没有剩余的保管资产。对于上面的 Python 锁定，保留返回的 ID，并重复执行已签名的查询：

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

还要查询目标账户持有的资产，并确认其增加了四个单位。如果只有交易回执，而没有托管记录和目标账户操作后的状态，则验证是不完整的。

## 故障排除 {#troubleshooting}

- 开启时出现 `Not permitted`，通常表示授权账户无法将所选资产转入保管。裁决争议则另有全局的 `CanResolveEscrowDispute` 权限限制。
- `asset lock remaining amount changed since the drawdown was prepared`（或 `...since the cancellation was prepared`）是乐观并发冲突。请重新查询记录，判断另一个提取/取消是否为预期操作，并仅在新状态可接受时签名新指令。
- 只有所配置的释放授权账户可以支取受信任的锁定。目标账户不能仅因为将会收到资金就释放该锁定。
- 市场托管只有在被接受并处于付款已发送状态之后才能释放；取消仅限于生命周期中较早的状态。
- 过期以权威的账本时间为准。不要将本地时钟的超时视为 `ExpireAssetLock` 会通过的证明。
- 费用失败由提交该生命周期步骤的一方负责。分别为买方、卖方/创建者和释放授权账户注资。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的原生托管指令模型](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [固定提交版本中的原生托管集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [固定提交版本中的 Python 托管客户端方法](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [固定提交版本中的 Kotodama 原生托管示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [原生资产托管](/zh-hans/blockchain/escrow.md)
- [同质化资产](./fungible-assets.md)
- [权限与角色](./permissions-and-roles.md)
