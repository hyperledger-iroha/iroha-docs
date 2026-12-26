---
translation_locale: zh-hans
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# FASTPQ {#fastpq}

FASTPQ 生成紧凑的证明，用于证明资产余额的变化与公开声明所述完全一致。持有该声明的人无需再次执行交易即可检查证明。该证明只使用哈希函数和域算术，因此不需要可信设置。

FASTPQ 是对共识的补充，而不是替代。交易通过 ISI 或 IVM 执行，并通过 Sumeragi 达到最终性。在本地通过验证的构件并不能确立来源授权、最终性或花费许可。

::: warning 尚未达到生产使用标准

证明器和验证器已经实现，但尚未通过独立的密码学审查。不要依赖 FASTPQ 证明来保护真实价值。

:::

构件有两种：

| 构件 | 证明内容 | 生成者 |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| 普通 | 一个账本条目中按顺序发生的转移、铸造、销毁和资产停用 | 节点，在区块最终确认后于后台生成 |
| AXT | 一笔原子跨交易（AXT）中的转移，并与其确切的上下文绑定 | 应用 |

## 开发者 API {#developer-api}

对于规范的普通数量构件或 AXT 数量构件，使用 `fastpq_prover::offline_compact`。节点的普通通道使用同样的带掩码生成者和有界验证器。调用方选择声明和资源限制；实现则选择固定的电路、交互记录、掩码和证明几何结构。

本示例生成并检查一个 AXT 构件：

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

生成者在返回之前会自行验证。独立的验证器从自己经过身份验证的声明派生 `ExpectedStatement::from_statement`，绝不从正在检查的构件中派生。AXT 上下文同样来自调用方自己经过身份验证的数据。`budget` 和 `reservation` 限制证明器可用于余额树的内存。

对于普通构件，使用 `prove_quantity_ordinary_artifact` 和 `verify_quantity_ordinary_artifact`。它们接受 `ExpectedExecutionEffects`，而不是 `ExpectedStatement`：其中包括调用方已通过最终性验证其真实性的账本条目来源记录，以及该条目各项效果的预期摘要。

## 声明与授权 {#statement-and-authority}

验证会绑定完整的有序声明、公开输入和构件标识。声明包括数据空间、时隙、所涉余额的根、权限上下文、交易承诺和排序承诺。这些根覆盖的是所涉余额的树，而不是完整的世界状态。

普通构件涵盖转移、铸造、销毁，以及供应量为零的资产的停用。AXT 构件只涵盖转移。两者都不证明权限变更或元数据更新。不透明的元数据承载项不是转移证明。仅凭 AXT 一致性并不能授权远程花费；外围应用必须强制执行经过身份验证的来源最终性、确切的意图、重放保护和持久的花费处理。

## 隐私与验证 {#privacy-and-verification}

生成者使用新的密码学熵，对私密的迹列、商多项式分块和组合多项式进行掩码处理。验证器检查经过认证的打开值、完整的绑定关系和 FRI，而无需重建私密见证数据。该构造仍需要对可靠性、隐藏性和量子随机预言机进行独立审查。公开声明的值仍然是公开的。

每个固定的子证明使用 Goldilocks 算术、四次扩域挑战值、六通道承诺、`65,536` 个迹行、`8,388,608` 个求值行和 `77` 个互不相同的查询。已承诺的迹有 `301` 个私密列；另外重建 `41` 个公开列。应用不选择这些参数。

## 资源与硬件 {#resources-and-hardware}

生成证明是开销很大的同步工作。在工作线程中运行它，并通过有界队列或重试策略处理 `ProvingError::Busy`。该实现只允许每个进程有一个生成者，并按顺序构建证明包的各个分段。

默认限制包括：每个子证明 `524,288` 字节、每个分段 `2 GiB` 的计费工作载荷，以及 `2^42` 个结构工作单位。完整构件、解码和源数据准备还有额外的限制。使用 `quantity_artifact_resources` 进行无需见证数据的规划；实际的生成者会独立检查其确切计划。载荷计费值并不是对进程内存的测量。

`ProvingLimits.digest_execution` 默认使用 CPU。显式选择设备时，会在处理私密数据之前检查设备是否可用；如果不可用，则直接失败，而不会静默回退。Metal 路径加速批量叶子节点和较低层的 Merkle 父节点；它不会将整个证明移到 GPU 上。设备内核必须保持与 CPU 相同的结果。仅有可用的硬件并不代表已通过合格性验证。

## 达标验证 {#qualification}

源代码仓库记录了一个完整的子证明，它在 CPU 上和使用 Metal 时都能逐字节重现，并通过了独立验证器的验证。最大应用规模、多个子证明的资源行为、最终的网络集成和独立的密码学审查仍是需要单独完成的资格认定工作。

参见该实现的 [API 和协议规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md)以及[与源代码绑定的验证记录](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md)。本地测试通过并不能证明已具备发布条件。
