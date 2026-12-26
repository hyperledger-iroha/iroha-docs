---
translation_locale: zh-hans
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama 包装 {#musubi-kotodama-packages}

Musubi 是首个发布版中用于 Kotodama 源码包的包管理器。它解析精确的链上依赖图，认证 SoraFS 源码归档，编译并测试所选工作空间，构建规范的 CAR 归档，并通过 Iroha 发布不可变的版本。它还会部署合约目标、激活合约并调用其入口点。有关语言本身，请参阅 [Kotodama 语言之旅](/zh-hans/guide/tutorials/kotodama.md)。

使用 Musubi 当需要:

- 创建、测试、部署和调用 Kotodama 合约项目
- 为已编译的合约生成带类型的 TypeScript、Swift 或 Kotlin 客户端
- 发布可复用的 Kotodama 库
- 在 `Musubi.lock` 中刻出一个准确的过渡图
- 从最终完成的 SoraFS 档案承诺中重建依赖来源
- 构建和测试一个包装或多包装工作空间
- 通过连锁注册表检查,发布,抽取,维护或名包

## 包装名称 {#package-names}

标准的包装选择器使用:

```text
namespace/package
```

准确发布标识符添加一个版本:

```text
namespace/package@version
```

命名空间前面没有前导 `@`。命名空间要么是 `universal` 这样的数据空间根，要么是 `dex.universal` 这样的域限定命名空间。在包可以被认领之前，账本会将该结构化命名空间绑定到一个稳定的归属数据空间。

## 清单和锁文件 {#manifest-and-lockfile}

一个包装使用封闭的第一版本 `Musubi.toml`方案.清单必须声明`manifest-version = 1`, Kotodama 版 `"1"`和 IVM ABI 版本 `1`;没有替代清单或 ABI 模式.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

依赖性可以使用精确版本,关心或倾斜要求,像 `1.*`这样的野生卡和逗号分离比较组,如 `>=1.0.0,<2.0.0`.依赖度表键是母本地进口别名;`package`始终是规范注册表选择器.

`Musubi.lock`将图表绑定到精确的创世来源 `NetworkId` 和一个最终的注册录像.它记录了选定的工作空间根和不可变的释放节点,包括发布,源代码,界面,档案, ABI 以及精确的依赖边缘承诺.当解决图所要求时,允许并行版本.

## 创建合约项目 {#create-a-contract-project}

合约示例调用由同一 Iroha 修订版本构建的 `musubi`、`koto` 和 `iroha` 可执行文件。与下文的包示例一样，`cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` 可以在任意目录中运行相同的 Musubi CLI。

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

默认合约模板会创建：

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku 包含一个整数计数器、一个 `hajimari` 激活钩子、一个受已声明的 `Increment` 权限保护的 `increment` 入口点，以及一个公共的 `current` 视图。四个测试分别覆盖激活、成功更新、名义合约错误以及拒绝未授权调用方。这些测试的准备步骤会显式授予实例权限和生命周期权限，因此本地测试无需钱包、注册表或正在运行的网络。

对于已有目录，请使用 `musubi init .`；它会保留现有源文件。`--name` 会覆盖根据目录推断出的包名。生成的清单如下：

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

每个合约目标指定一个 `.ko` 源文件并生成一个制品。测试目标指定一个测试文件或一个包含测试文件的目录。项目模板中的测试模块通过 `koto_test { target: "../contracts/counter.ko" }` 选择其合约，其调用会传入带类型的参数记录，例如 `arguments: { step: 2 }`。

本地构建使用 `dev` 构建配置，并将制品、其清单和公共接口写入 `target/kotodama/local/counter/dev/` 下。`--profile NAME` 会选择另一个输出目录；部署和调用使用 `production` 进行构建。占位命名空间 `local` 用于本地工作：在 `[package] namespace` 指定一个您有权发布的注册表命名空间之前，`musubi publish` 会拒绝发布。

## 检查、测试和查看 {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

在工作空间中，`--workspace` 选择所有成员，`-p namespace/package` 选择一个包。`--manifest-path PATH` 指定一个显式清单，而不是向上级目录查找。`--format json` 输出一份带版本的文档；`--format sarif` 适用于 `check`、`build` 和 `test`，并携带相同的 Kotodama 诊断信息。

Kotodama 的代码检查项默认只发出警告。`[lints]` 表按检查项名称设置级别：

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

没有自己的表的包会使用其工作空间根目录的表。`musubi check`、`build` 和 `test` 接受 `--deny-warnings`，仅作用于单次运行。`koto explain --list` 列出诊断代码和检查项，`koto explain K5013` 解释其中一项；另请参阅 [Kotodama 诊断](/zh-hans/reference/kotodama-diagnostics.md)。

对于使用语言服务器协议的编辑器,请启动:

```bash
musubi lsp --manifest-path Musubi.toml
```

该服务器使用与构建相同的包和锁定信息。它为合约和库目标、未保存的源代码和清单缓冲区、诊断、导航以及测试代码透镜提供服务。如果某个共享源文件属于多个合约，请使用 `--contract NAME` 选择其语义目标。重新加载绝不会更改依赖：请先保存依赖变更并运行 `musubi check`，然后再重新加载编辑器。

本地 `check`、`build` 和 `test` 默认使用账户地址链判别符 `753`。工作空间网络绑定、内置配置（例如 `--network taira`）、通过 `--config` 提供的客户端配置，或显式的 `--chain-discriminant` 都可以选择其他值。`--zk` 为所选合约和测试启用 Kotodama ZK 接口；编辑器服务器也接受同一选项。

## 生成带类型的客户端 {#generate-typed-clients}

运行 `musubi build` 之后，从完整的制品生成客户端：

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

将每个文件与对应的 Iroha SDK 搭配使用。生成过程会验证制品，并读取其经过认证的参数和返回值模式；不接受松散的清单。来自不同包的名义类型保持相互区分。每个生成的构建器都携带确切的代码哈希、入口点和模式，并返回不同的视图、调用、激活（`hajimari`）或升级（`kaizen`）请求类型，以及经过检查的结果解码器。

构建器不会签名、选择费用或选择部署地址。请选择对应的 SDK 操作，并检查目标的活动代码哈希是否与生成的客户端匹配。Kotodama 的 `int`、小数和数量值使用各 SDKs 的无损数值类型；不要将它们转换为浮点数。TypeScript JSON 传输仅接受处于 JavaScript 安全整数范围内的 `DataSpaceId`，而 Swift 和 Kotlin 会保留完整的无符号 64 位范围。

如果合约的公共入口点能够到达 `crypto::private_input`，则需要一个能够提供原始私有见证的证明器或本地测试主机。构建会报告 `W_PROVER_PRIVATE_INPUT` 以及受影响的入口点，并且 Musubi 会拒绝部署该制品，因为生产共识主机无法提供这些见证。仅使用 `--zk` 不会触发此情况。请在共识主机之外生成证明，并部署一个验证公开证明的合约。有关确定性截止时间、公开纪元种子和完整的承诺示例，请参阅[确定性与随机性](/zh-hans/guide/tutorials/randomness.md)。

## 重新使用源库 {#reuse-source-libraries}

在合约项目旁边创建一个带有显式公共接口的库：

```bash
cd ..
musubi new arithmetic --template library --export twice
```

库清单包含：

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

替换 `arithmetic/src/lib.ko` 中生成的 TODO 函数：

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

库是一个 `module`。它可以导出函数、常量、结构体、枚举和错误枚举；其他声明保持私有。模块和包的身份仍是名义类型身份的一部分。持久状态和生命周期钩子属于 `seiyaku` 合约目标。

回到合约项目并添加本地依赖：

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

路径依赖必须位于同一个工作空间根目录之下。对于两个独立的同级包，`--create-workspace` 会写入一个父级 `Musubi.toml`，将两者都列为成员。它会拒绝已经持有网络绑定、部署或调用日志或发布状态的包，并列出工作空间不再读取的所有成员 `Musubi.lock`，以便您删除它们。如果工作空间已经存在，请将两个包都列入其 `members`，并省略 `--create-workspace`。

依赖别名使导出的名称可供合约使用，因此其源代码可以调用 `arithmetic::twice(3)`。调用未导出的名称会被拒绝。注册表依赖使用规范的包选择器和版本要求，如[本地工作流](#local-workflow)所示。

已编译接口导入 `import seiyaku "./interfaces/pool.to" as Pool;` 会从导入方包中读取完整的 `.to` 制品。Musubi 会将这些确切字节纳入包的源代码清单和承诺中；松散的 JSON 清单不能替代该制品。[语言之旅](/zh-hans/guide/tutorials/kotodama.md#typed-contract-calls-and-events)展示了如何通过导入的接口进行带类型的调用。

## 绑定网络并部署 {#bind-a-network-and-deploy}

使用一个已注资的账户（其客户端配置位于项目之外），以及它有权管理的别名。如[构建和部署智能合约](/zh-hans/cookbook/smart-contracts.md#prerequisites)所述，执行器要求对确切别名或其父级范围持有 `CanManageAccountAlias`。绑定网络和合约目标的别名：

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

将 `counter::your-domain.universal` 替换为您所拥有的域中的别名（`name::domain.dataspace`）。该绑定会记录网络身份、地址配置、费用支付方、客户端配置引用和目标别名，并成为工作空间的默认值。包命名空间和部署别名相互独立地选择。

部署会重新构建锁定的源代码，保留一份可恢复的已签名交易计划，并在验证所存储的制品和别名之后，打印包含合约地址的回执。由于该模板声明了 `hajimari`，新实例在激活前会拒绝所有其他调用和视图，部署输出会打印一条激活命令，您需要为该命令添加下文所示的费用上限标志。

调用 `increment` 之前，请向调用方授予实例作用域的 `Increment` 权限。将以下 JSON 保存为 `increment-permission.json`，并将其中的地址替换为部署回执中的地址：

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

请保持嵌套的 `payload` 对象如示例所示的紧凑形式；CLI 会拒绝非规范 JSON 形式的权限载荷。

实例的当前账户所有者，或已经持有该确切权限的账户，可以授予该权限；议会所有权并不赋予授予权。请使用该授予方的客户端配置和调用方的规范账户 ID：

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

然后激活并使用该合约：

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` 参数是规范的十进制字符串，因此 `step` 为 `"1"`。`--args-file PATH` 从文件读取同样的具名参数对象。当配置的调用方尚未持有该权限时，激活调用会先为 `hajimari` 准备确切的 `CanInvokeContractEntrypoint` 自我授权；调用工作流绝不会授予 `Increment`。`musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` 可通过一条命令完成部署和激活。对于此模板，`Increment` 授权可以在激活之后进行。

可变调用需要有限的总费用授权。上面的网络绑定记录了费用支付方，但没有记录费用上限，因此请传入费用上限标志：将 `FEE_ASSET` 设置为被收费的资产定义 ID，将 `MAX_FEE` 设置为一个正数总上限，覆盖该调用以及任何生命周期自我授权。`musubi call` 会在签名前基于当前状态进行模拟，并根据模拟消耗的 gas 加上余量推导 gas 上限；`--gas-limit` 可显式设置该值。首先授予自身生命周期权限的调用无法预先模拟，除非指定 `--gas-limit`，否则会使用 1,500,000 gas。

调用方权限与合约自身的效果权限相互独立。向调用方授予已声明的权限，并不能让合约账户执行账本操作；这些效果需要由合约自身持有的权限。

`--prepare` 会保留部署或调用计划而不提交，并打印其日志。`musubi deploy --resume JOURNAL` 或 `musubi call --resume JOURNAL` 可以恢复这些确切的已签名交易，而无需重新构建或重新签名。

## 配置 Taira SoraFS 取 {#configure-taira-sorafs-fetching}

Taira 是此工作流的公开测试网络.从一个 Taira 客户端配置开始,包含已注册链接和当前固定的创世来源网络身份,然后在下面添加供应商特定的认证搜索键.一个 Taira 重置可以改变`NetworkId`;从签署的部署配置文件中更新它,而不是从稳定的链中推断它 UUID.帐户签名材料和供应商操作员密钥必须保留在仅所有者运行时文件中.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

在公共测试网根中发现 Taira 的受理供应商:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

提供商目录提供提供商身份和广告端点.从选择的提供商获得匹配操作员授权.运行时使用该键请求有限流令牌;令牌既不是 CLI 参数也不是锁文件内容.

请勿将 Taira 验证器的 pin URL 用作 `url`。签入的验证器已停用内嵌 SoraFS 存储。其 `https://taira-validator-{1,2,3,4}.sora.org` 端点接受 pin 注册，而 archive 读取则使用所选且已获准 provider 的 HTTPS origin。

## 地方工作流程 {#local-workflow}

从上游 Iroha 工作空间根,创建或输入包目录并通过Cargo运行 Musubi:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch`解决了最终的注册表图,允许时更新`Musubi.lock`,并从认证的 SoraFS 地点填写不可变的本地缓存. `check`, `build`, `test`和 `package`在自己的工作之前执行相同的图形和缓存检查.

使用 `--locked` 拒绝任何锁文件更改.只使用`--offline` 当注册表索引和所有需要的档案都已经缓存时. `--frozen` 结合了这两个限制.离线缓存失败; Musubi 永远不会写一个未解决的锁文件.

依赖源代码通过将限定调用（例如 `math::add()`）重写为确定性的内部 Kotodama 名称来进行链接。依赖调用未导出的名称会被拒绝。导入的库只公开其声明的导出项；本地 `[[contract]]` 和 `[[test]]` 目标仍是显式的包目标。

## 缓存验证和修复 {#cache-verification-and-repair}

公共缓存命令运行在不可变的注册表提交档案:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` 会隔离已损坏的受信任后代，并在最终确定的提供方证据允许时重新获取完全相同的归档。对于实时且非空的变更，修剪会刻意采用失败关闭策略；请使用 `--dry-run` 检查已分类的候选项。

## 包装和出版 {#packaging-and-publishing}

在编写档案之前检查清洁的正文件集,然后构建规范包:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` 会写入 `target/package/<namespace>-<name>-<version>.car`。CAR 会绑定规范的软件包清单、语义化发布清单、精确的验证锁、源代码树、接口摘要和 SoraFS 归档承诺。首个版本的 CLI 中没有独立的 `pack`、`--car-out`、`--sorafs-manifest-out` 或 `--source-plan-out` 命令。

发布是一个已签名且可恢复的网络工作流。所选的 `client.toml` 必须包含所需的 `[musubi.publication]` 绑定，以及账户和 Taira 网络配置。仅打包一个 workspace member：

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

操作日志和种子输入边界持久化后，使用 `--detach` 返回。使用 `publish --resume <operation-id> --config client.toml` 继续持久化的操作。范围较窄的 `--recover <operation-id>` 路径只会为未受改动的输入前日志重建缺失且不可变的 sidecar。发布没有 `--dry-run` 或通用公共上传后备路径；请运行 `package --list` 和 `package` 进行本地预检。

## 登记查询和生命周期 {#registry-queries-and-lifecycle}

搜索和检查使用相同的 Taira 客户端配置的最终注册表:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

扬金排除了从新分辨率中不可改变的释放,而现有的精确锁仍然可复制.先阅读当前的扬金修改,然后提交比较和设置突变:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

使用 `unyank` 与相同的包装,版本和新阅读修订来逆转该状态. 包装所有权和维护角色控制发布,,元数据,和档案位置权限. 全球别名有自己的价格注册,重定位历史,和比较和设置修订;它们不是包装所有权的快捷方式.

## Iroha 表面 {#iroha-surfaces}

Musubi 使用了首次发布的 V1 说明和查询:

|表面| 用途                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1`|绑定一个名字空间与其稳定的家庭数据空间.|
|`RegisterMusubiArchiveV1`|注册不可变的身份认证源档案承诺. |
|`AddMusubiArchiveLocationV1`|添加或更新已证明的 SoraFS 档案位置. |
|`PublishMusubiReleaseV1`|要求或更新一个包,并发布一个不可变的版本. |
|`SetMusubiReleaseYankV1`|进行比较并设置精确释放的拉动状态.|
|`InviteMusubiPackageMaintainerV1`|启动明确的包装角色邀请流. |
|`RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` |登记或重定位一个全球化名. |
|`AssertMusubiReleaseDigestV1`|确立一个不变的释放摘要.|
|`FindMusubiExactPackageV1`|阅读一个精确的包装及其修订.|
|`FindMusubiExactReleaseV1`|阅读一个准确的释放快照.|
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |解决或列出已完成的释放候选人.|
|`FindMusubiArchiveLocationsV1`|阅读提供商支持的最终档案位置. |
|`FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` |阅读当前的名目标或其不可变的历史.|

Torii 显示下面的应用程序路线家族 `/v1/musubi/*`. MCP 工具使用电流 `iroha.musubi.queries.*` 和 `iroha.musubi.instructions.*` 他们的名字. [Torii 端点](/zh-hans/reference/torii-endpoints.md) 和 [查询参考](/zh-hans/reference/queries.md) 为更广泛的 API 在地图上.
