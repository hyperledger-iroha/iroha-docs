---
translation_locale: zh-hans
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[执行转账](/zh-hans/guide/tutorials/index.md#run-the-transfer)

`iroha-python` 是 Python SDK。使用它读取账本状态、构建并签名交易、等待最终性，以及流式接收事件。它需要 Python 3.10 或更高版本。从与节点相同的源代码修订版本构建它，使两者采用相同的传输格式。

[快速入门](#quickstart)针对本地网络运行。后面的示例以 `https://taira.sora.org` 上的公共 Taira 为目标。路由即使是只读的，也可能需要规范的账户签名或针对确切网络的运维签名；这些示例会单独标明。会更改状态的示例是交易模板，在提交之前需要真实的 Taira 授权账户、私钥、带类型的费用支付意图、足够的测试网 XOR，以及目标路由所要求的身份验证。

按以下顺序使用示例：

| 阶段 | 是否针对公共 Taira 运行？ | 所需条件 |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| 匿名读取调用 | 是 | 已安装的 SDK wheel 和网络访问 |
| 使用账户或运维身份验证的读取 | 仅限使用你自己已获准入的身份 | 确切的 Taira `NetworkId`，以及对应的账户密钥或运维密钥 |
| 本地签名和指令构建器 | 在 `submit()` 之前不进行网络调用 | 原生扩展和你的密钥材料 |
| 会更改状态的交易和服务调用 | 仅限使用你自己的有资金账户 | 授权账户、私钥、确切的 Taira `NetworkId`、带类型的费用意图、费用资产余额和路由令牌 |
| Connect 帧编解码器、密码学辅助函数和 GPU 辅助函数 | 仅限本地 | 原生扩展；GPU 辅助函数还需要支持 CUDA 的后端 |

## 安装 {#install}

从 Iroha 仓库的根目录，按照你的节点所运行的修订版本构建两个 wheel。原生 wheel 需要固定版本的 Rust 工具链：

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

通过 WebSockets 进行流式传输还需要 `websocket-client` 软件包，它由 `ws` 附加项安装。确认原生导出可以加载：

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

账户构造函数、精确 I105 解析器、指令构建器、签名、密码学功能、SoraFS 原生辅助函数、GPU 辅助函数和 Connect 帧编解码器都需要原生 wheel。账户验证接受此发布版本的所有密钥算法和完整的加权多签策略；它拒绝首尾空白和格式错误的密钥。缺少原生验证功能时会明确失败。单独的 `iroha-torii-client` 软件包可以在没有原生 wheel 的情况下发出匿名 HTTP 请求，但其账户操作仍然需要原生 wheel。

## 快速入门 {#quickstart}

此程序使用[准备本地网络](/zh-hans/guide/tutorials/index.md#prepare-a-local-network)中的变量。

### 连接 {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` 是账户 ID 携带的地址前缀数字。在生成的本地网络上为 753，在 Taira 上为 369。

### 读取 {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### 提交并确认 {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` 需要 HTTPS。此本地网络使用 HTTP，因此请通过 `charge_limits` 将手续费上限设为 1 XOR。使用 `draft.sign` 和 Ed25519 私钥签署包含此上限的交易。

`submit_transaction_envelope_and_wait` 在交易变为 `Applied` 时返回。在提交之前保存哈希值。如果连接断开或等待超时，重新读取状态，而不要发送新交易：

```python
print(client.get_transaction_status(tx_hash))
```

### 流式接收事件 {#stream-events}

::: warning
事件流只提供实时数据。它不会发送打开之前发生的事件，因此应在提交之前在另一个线程中打开它。
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### 处理错误 {#handle-errors}

| 异常 | 含义 |
| --- | --- |
| `ToriiError` | Torii 拒绝了请求。读取 `status`、`code`、`message` 和 `reject_code`。 |
| `ToriiQueryError`、`ListQueryError` | 集合查询无效。 |
| `TransactionStatusError` | 交易被拒绝或已过期。读取 `hash_hex` 和 `status`。 |
| `SseStreamError` | 事件流因错误而结束。读取 `code` 和 `dropped_messages`。 |

在已签名的交易发送之后引发的错误带有 `signed_transaction_hash_hex` 属性。使用它查询结果。

## 共享设置 {#shared-setup}

将此设置用于会更改状态的模板。提交之前，将每个占位值替换为你的部署中的 Taira 授权账户、私钥、令牌以及资产 ID 和账户 ID。

`authority` 是对交易签名的账户，`private_key` 必须与其匹配。示例从密钥派生账户 ID。交易绑定到 Taira 从创世区块派生的确切 `NetworkId`；链 UUID 是部署标签，不是交易标识。费用使用带类型的支付意图和确切的实时报价，与应用程序元数据无关。下面的占位值故意设为无效，以免被意外提交。

Taira 重置会更改网络 ID。将你的值与网络报告的值以及运维人员公布的值进行比较：

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

`Instruction.*` 调用只构造指令载荷。SDK 在调用 `submit()` 时才会获取实时费用报价、对获得报价的确切载荷签名、将其发送到 Torii 并等待状态。

## 费用与 gas {#fees-and-gas}

写入交易需要带类型的 `FeePaymentIntent` 和足够的费用资产余额。在 Taira 上，公共水龙头提供测试网 XOR。Python SDK 将固定的未签名载荷发送到 Torii 以获取确切的费用报价，验证报价没有替换支付方或载荷，然后对获得报价的意图签名。不要在交易元数据中选择费用。

上面的 `submit()` 辅助函数从由授权账户支付费用的意图开始，其费用限额有意留空。`quote_and_sign()` 会在签名之前根据实时报价填入这些限额：

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

在发送写入操作之前，确保授权账户拥有足够的费用资产。资产 ID 因网络而异；以下是 Taira 上的 XOR：

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

确认实时报价以 `FEE_ASSET_DEFINITION` 收费；交易不会通过元数据选择该资产。

应用程序元数据是可选的，不具有任何费用语义：

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

如果省略费用意图、接受了以非预期资产计价的报价、在获取报价后更改了载荷，或使用没有资金的账户签名，则不得提交该交易。

## 匿名读取 Taira {#anonymous-taira-reads}

以下调用使用的 Taira 路由，其目录边界允许匿名读取：

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

只有当请求设置 `include_total=True` 时，页面才包含 `total`。

`/v1/time/status` 和每个 `/v1/sumeragi/*` 运维快照都需要针对确切网络的运维签名，尽管它们不会更改状态。使用 `request_json("GET", "/status")` 获取匿名的节点状态载荷，并使用下面的运维设置进行共识诊断或节点本地时钟诊断。Connect 会话状态是单独的协议路由，需要该会话的管理令牌。

## 指令构建器 {#instruction-builders}

SDK 为最常用的指令系列提供带类型的构建器。其他指令可以从 CLI 或另一个 SDK [导入](#json-escape-hatch)。以下代码片段是会更改账本的交易模板。它们尚未提交到公共 Taira 测试网，因为这需要签名账户。

如果有带类型的辅助函数，优先使用它们：它们会规范化 Python 值，并在数据形状无效时尽早失败。仅当所需的指令变体没有 Python 辅助函数时，才使用 `Instruction.from_json`。

| 指令系列 | Python 接口 |
| --- | --- |
| 注册 | `register_account`、`register_asset_definition`、`register_dataspace_asset_definition`、`register_rwa`、`register_time_trigger`、`register_precommit_trigger`、`register_scheduled_contract_call`；`register_domain` 仅供创世区块/引导工具使用 |
| 注销 | `unregister_trigger` |
| 铸造/销毁 | `mint_asset_quantity`、`burn_asset_quantity`、`mint_trigger_repetitions`、`burn_trigger_repetitions` |
| 转移 | `transfer_asset_quantity`、`transfer_asset_batch`、`transfer_domain`、`transfer_asset_definition`、`transfer_nft`、`transfer_rwa`、`force_transfer_rwa` |
| 元数据和控制 | `set_account_key_value`、`remove_account_key_value`、`set_asset_transfer_availability`、`set_rwa_controls`、`set_rwa_key_value`、`remove_rwa_key_value` |
| 权限 | `grant_account_permission`、`revoke_account_permission` |
| RWA 生命周期 | `merge_rwas`、`redeem_rwa`、`freeze_rwa`、`unfreeze_rwa`、`hold_rwa`、`release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| 回购/结算扩展 | `repo_initiate`、`repo_unwind`、`repo_margin_call`、`settlement_dvp`、`settlement_pvp` |
| 原生资产锁定 | `open_asset_lock`、`drawdown_asset_lock`、`cancel_asset_lock`、`expire_asset_lock`，以及客户端的 `*_and_wait` 辅助函数 |
| 条件托管 | `open_conditional_escrow`、`attest_escrow_condition`、`expire_conditional_escrow`，以及客户端的 `*_and_wait` 辅助函数 |
| 合约调用 | `TransactionDraft.add_contract_call` |
| 角色、NFT 注册、参数和其他变体 | 使用已编码指令的 `Instruction.from_json` |

对于托管式的条件支付，参见[原生资产托管](/zh-hans/blockchain/escrow.md#python-asset-locks)。Python 为通用资产锁定和条件托管提供辅助函数，但没有用于市场托管的辅助函数。

### 先设置域，再注册账户与资产 {#set-up-domains-then-register-accounts-and-assets}

普通的域创建通过声明式别名规划器进行，以便一并检查 SNS 租约、所有者能力、报价保护和域状态。使用你的 SDK 或接入服务创建不含机密信息的 `AliasSetupPlanRequestV1` 意图，然后使用 `iroha app alias setup plan` 和 `iroha app alias setup apply`。创世区块之后，默认执行器会拒绝 `Instruction.register_domain`。

域设置计划提交后，注册归该域所有的对象。在 Taira 等共享网络上，使用分配给你的域和账户命名空间。

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

交易授权账户拥有新的定义。`balance_scope_policy` 为 `Global` 或 `DataspaceRestricted`。`mintable` 接受数据模型所支持的 `Infinitely`、`Once`、`Not` 或 `Limited(n)` 值。对于不受约束的数值资产，省略 `scale`。

### 铸造、销毁和转移资产 {#mint-burn-and-transfer-assets}

这些调用使用现有的资产 ID。首先注册资产定义，然后为拥有该资产的账户构建具体的资产 ID：`<definition-id>#<account-id>`；如果余额仅限于一个数据空间，则在其后加上 `#dataspace:<id>`。

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### 转移所有权 {#transfer-ownership}

所有权转移会改变由谁控制域、资产定义或 NFT。使用当前所有者作为交易的授权账户。

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### 设置和删除元数据 {#set-and-remove-metadata}

元数据值必须能够序列化为 JSON。使用 `TransactionDraft` 时，`TransactionConfig` 中的授权账户会成为默认的目标账户。

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

高层草稿辅助函数默认以交易的授权账户为目标：

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### 现实世界资产 {#real-world-assets}

默认执行器会拒绝 RWA 指令，因此这些示例需要一个其执行器允许这些指令的网络。参见[现实世界资产](/zh-hans/blockchain/rwas.md)。

RWA 辅助函数使用可序列化为 JSON 的载荷表示特定于资产的元数据、来源和控制方策略。`register_rwa` 不接受 `id` 或 `owner`：运行时会生成 `RwaId`，而交易的授权账户成为初始所有者。

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

注册交易提交后，使用 `FindRwas`、`/v1/rwas`、RWA 事件或区块浏览器路由集查找生成的 ID：

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

后续操作使用生成的 `hash$domain` ID：

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

全部转移可以更改现有批次的 `owned_by`。部分转移和合并会创建自动生成的子批次。

### 触发器 {#triggers}

如果可执行内容是另一个指令序列，使用触发器注册辅助函数：

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` 只能运行按调用触发的触发器。对于时间触发器和预提交触发器，账本会拒绝该指令。Python 没有用于注册按调用触发的触发器的辅助函数，因此按照[触发器示例](/zh-hans/cookbook/triggers.md)所示使用 CLI 注册。

Torii 没有列出已注册触发器的路由。节点的运维人员可以使用[运维客户端](#governance-runtime-and-admin-surfaces)读取已完成运行的历史记录：

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` 为 `Success` 或 `Failure`。使用 CLI 或 Rust SDK 查询已注册的触发器。

### 回购与结算指令 {#repo-and-settlement-instructions}

回购和双边结算辅助函数可以追加特定于业务领域的指令变体，无需手工构造 Norito 载荷：

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

结算 ID 为 `<reference>$<account>`，其中的账户是该结算所扣减的账户之一。在提交之前，其他每个被扣减的账户都必须就确切条款向授权账户授予 `CanExecuteSettlement` 权限。

### JSON 备用方式 {#json-escape-hatch}

如果没有可用的 Python 辅助函数，使用其他工具构建指令并将其导入。`Instruction.from_json` 接受 CLI 使用 `--emit-instructions` 输出的编码形式：一个 JSON 字符串，其中包含已编码指令的 Base64。对于 `Grant`、`Register` 或 `SetParameter`，它不接受手写的 JSON 对象。

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` 以字节形式接受相同的已编码指令。只导入来自你信任的工具的指令：编码形式不会显示指令的作用。

在交易边界上坚持使用带类型的草稿路径：它保留确切的 `NetworkId`、费用支付意图，以及先获取报价再签名这一不变条件。直接使用 `TransactionBuilder` 需要相同的值，还需要对实时报价进行显式验证，因此它不是应用程序代码的捷径。

对于生成的指令或不透明的指令，在存储测试数据之前，先通过 JSON 进行往返转换：

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## 交易工作流 {#transaction-workflows}

对于在签名之前构建多条指令的应用程序，使用 `TransactionDraft`。借助草稿，你可以将 `ttl_ms`、`nonce` 和元数据等交易级设置集中保存在一处，然后只签名一次：

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

导出确定性清单，用于审查、审计或移交给钱包：

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

如果目标通道有此要求，在签名之前附加通道隐私证明：

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## 查询 {#queries}

集合返回 dataclass 对象，而不是原始 JSON 字典。每个集合都有相同的方法：

| 方法 | 结果 |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | 一页，包含 `items` 和 `next_cursor` |
| `iter(...)` | 所有匹配的行，逐页返回 |
| `rows(select=, aggregate=, ...)` | 一页 JSON 对象，包含选定或聚合的字段 |
| `count(filter)` | 匹配的行数 |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

客户端提供以下集合：`accounts`、`domains`、`asset_definitions`、`nfts`、`rwas`、`transactions`、`repo_agreements`、`subscription_plans`、`subscriptions`、`contract_activity` 和 `contract_events`。`transactions` 等历史记录集合按从新到旧的固定顺序排列，并拒绝 `sort` 和 `include_total`。

如果某个 Torii 端点没有带类型的封装器，使用通用请求辅助函数：

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

单个账户有自己的集合。传入规范的 I105 账户 ID：

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` 列出持有某种资产的账户。

## 事件 {#events}

`stream_events` 为每个事件返回带类型的记录，例如 `TransactionEvent`、`BlockEvent` 或 `ProofVerifiedEvent`。其他种类的事件以 `GenericEvent` 形式到达。如果需要 SSE 事件名称、id、重试提示和原始载荷，传入 `with_metadata=True`。规范的 `/v1/events/sse` 数据流只提供实时数据：它不发出用于重放的 ID，也不保留重放日志，因此这些辅助函数不提供游标参数或续传参数。重新连接会启动新的订阅，并且可能出现缺口；需要完整的账本历史记录时，从已知高度开始使用 `/v1/blocks/stream`。

过滤器可以使用以下字段：`tx_status`、`tx_hash`、`tx_block_height`、`tx_lane_id`、`tx_dataspace_id`、`block_status`、`block_height`、`proof_backend`、`proof_call_hash` 和 `proof_envelope_hash`。没有用于触发器事件的过滤器。这些示例会等待实时事件，因此应针对已启用事件流且有活动的节点运行它们。

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## 密钥与地址 {#keys-and-addresses}

对于编译到原生扩展中的每一种签名算法，SDK 都提供本地签名辅助函数。这些辅助函数不会调用 Taira，但需要原生扩展：

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

除非你指定其他算法，否则 `generate_keypair()`、`derive_keypair_from_seed()` 和 `AccountAddress.from_account()` 使用 ML-DSA-65（`ml-dsa`）。`draft.quote_and_sign()` 和 `draft.sign()` 只接受 Ed25519 密钥。

使用 `supported_crypto_algorithms()` 查看你的 wheel 支持哪些算法。通用辅助函数使用规范的算法标签；如果已编译相应的算法，它们适用于 Ed25519、secp256k1、ML-DSA、GOST、BLS 和 SM2：

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### 国密 SM 算法 {#chinese-sm-cryptography}

Python SDK 同时提供通用的 SM2 辅助函数和专用于 SM2 的便捷辅助函数。使用节点的功能公告，选择目标网络所要求的 SM2 可辨别标识符：

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` 说明节点的当前策略是否接受 SM 系列算法。同一份公告还包括 SM 哈希策略和加速状态，有助于决定是否启用专用于 SM2 的流程：

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

对于已部署的节点，以经过认证的功能载荷为准。除非 `crypto.sm.enabled` 为 true，并且所公布的签名策略允许，否则不要提交使用 SM2 签名的交易。

### GOST 与后量子密钥 {#gost-and-post-quantum-keys}

对于 GOST R 34.10-2012 参数集和 ML-DSA（`ml-dsa`）后量子签名，使用通用密码学 API。同一个密钥对对象可以处理签名、验证和 multihash 导出：

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

根据节点经过认证且带类型的功能公告，决定是否启用 GOST 流程和后量子流程：

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

如果节点未公布你需要的算法，则只将该密钥用于本地或离线工作流。不要向该节点提交使用该算法签名的交易。

## 基于配置创建客户端 {#config-aware-client-creation}

如果应用程序从文件中读取节点设置，但仍需要针对特定环境或特定测试进行覆盖，使用 `resolve_torii_client_config`：

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## 订阅 {#subscriptions}

订阅读取和草稿构建器继承自 `iroha_python.ToriiClient` 使用的共享 Torii 客户端。每项变更都通过绑定请求正文的规范账户签名获得准入，并返回未签名的草稿。Torii 绝不接受私钥，也不会为你提交草稿。

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

对于计划草稿或用量草稿，将确切的载荷和签名消息交给相应账户的本地钱包，在钱包中核实所请求的操作，组装已签名的交易，并通过普通交易流水线提交。Python SDK 会验证签名消息是所返回载荷的规范哈希，但在签名之前解码并批准交易仍由钱包负责。Python SDK 没有将其他草稿的 `tx_instructions` 添加到交易的辅助函数。

## Connect {#connect-1}

在本地构建并解析 Connect URI。Connect 标识将 SID 绑定到确切的 `NetworkId`、应用公钥和 nonce：

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

只有当目标节点提供 Connect 时，才注册与该预览完全一致的内容。创建会话会返回四个特定于角色的 bearer 令牌。单个会话的状态路由需要管理令牌；汇总状态则是运维路由。

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

钱包以携带 ML-KEM-768 密文的 `ConnectControlApprove` 帧作出响应。首先验证钱包的签名。然后使用预览的私钥恢复会话密钥，并通过有状态的会话加密消息：

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## 治理、运行时与管理接口 {#governance-runtime-and-admin-surfaces}

治理读取需要账户身份验证。使用[共享设置](#shared-setup)中的授权账户和密钥对，将每个辅助函数调用绑定到 Taira 从创世区块派生的确切 `NetworkId`：

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

为运维读取创建单独的客户端。在运行时加载已列入允许列表的运维密钥，并将其绑定到 Taira 的确切 `NetworkId`；bearer 令牌和 `x-api-token` 不能取代此签名：

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

网络通过由 SORA 议会排期的变更集来变更其运行时。客户端使用其 `OperatorSigningContext` 对这些操作员请求签名。列出和发布调用返回报告。提议、取消和证明调用只会起草指令：请在单独的交易中签名并提交返回的 `tx_instructions`。

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

运维签名不授予任何链上权限。提交提案的账户需要 `CanProposeRuntimeChangeSet`。节点只为其发布版本所执行的后继选集作出认证声明，而且只有在其密钥为委员会成员时才会这样做。没有用于激活的调用：网络会自行激活已批准的变更集。有关通知期、认可和激活规则，参见[变更集的各个阶段](/zh-hans/blockchain/governance.md#stages-of-a-change-set)。

## 状态、共识与网络遥测 {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## SoraFS、UAID 与 Kaigi 辅助函数 {#sorafs-uaid-and-kaigi-helpers}

目标节点提供相应的 SORA Nexus 端点时，这些辅助方法才可用。空列表也是有效响应：公开 Taira 可能已启用路由，但并无示例清单或 UAID 对应的数据。

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Norito RPC 与 GPU 辅助函数 {#norito-rpc-and-gpu-helpers}

如果你已有 Norito 字节，并且需要调用二进制 Torii 端点，使用 `NoritoRpcClient`。该示例需要前面某个交易模板生成的签名封装：

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

如果后端不可用，CUDA 辅助函数会返回 `None`，因此应用程序可以回退到标量实现：

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## 当前覆盖范围 {#current-coverage}

Python SDK 包含用于以下功能的辅助函数：

- Torii 的提交、状态、查询和管理流程
- 用于常见 ISI 和特定领域扩展的带类型的指令构建器
- 交易草稿、清单、签名和已签名交易封装的工作流
- 实时事件流和带类型的过滤器；已提交区块的流提供完整的历史记录
- 订阅读取和未签名的订阅草稿
- 私密通话和带类型的 Kaigi 通话的构建器；参见 [Kaigi](/zh-hans/guide/tutorials/kaigi.md)
- 账户地址、适用于所有算法的签名辅助函数、multihash 往返转换、SM2、GOST、ML-DSA、BLS 和机密密钥处理
- Connect URI、会话、帧、加密辅助函数和注册表管理
- 当节点提供相应功能时，用于治理、运行时升级、Sumeragi、节点管理、SoraFS、UAID 和 Kaigi 端点的封装器

它没有 Kagemusha 离线现金钱包，没有市场托管的构建器，也没有使用 Ed25519 以外的密钥获取报价并签名的辅助函数。

## 上游参考 {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

对于固定的工作区修订版本，这些文件是 Python 接口的权威来源。
