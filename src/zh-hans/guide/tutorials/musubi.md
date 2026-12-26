---
translation_locale: zh-hans
translation_source: /guide/tutorials/musubi.md
translation_source_hash: f707ebae6f79dcffd092d676f830ccd07cb4793a4ccfb2f2e2be2d923213f4f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Musubi Kotodama 软件包 {#musubi-kotodama-packages}

Musubi 是 Kotodama（Iroha 的智能合约语言）的包管理器和合约工具。它在你的计算机上创建、编译和测试合约，将合约部署到网络，并调用合约。

Musubi 还管理共享库。它解析精确的链上依赖图，验证 SoraFS 源代码归档的真实性，构建规范的 CAR 归档，并通过 Iroha 发布不可变的发布版本。

在需要执行以下操作时使用 Musubi：

- 创建、测试、部署和调用 Kotodama 合约
- 发布可重用的 Kotodama 函数库
- 在 `Musubi.lock` 中固定精确的传递依赖图
- 根据已最终确认的 SoraFS 归档承诺重建依赖项源代码
- 构建并测试单个软件包或包含多个软件包的工作区
- 通过链上注册表检查、发布、撤回和维护软件包，或为其设置别名

## 安装 Musubi {#install-musubi}

从 Iroha 仓库的根目录构建该命令：

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## 创建并测试合约 {#create-and-test-a-contract}

`musubi new` 创建一个开箱即用的软件包：一个计数器合约、四个测试、一个 README 和一个 `.gitignore`。

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` 查找错误，`test` 在你计算机上的 Iroha 虚拟机中运行测试，`build` 将字节码写入 `target/kotodama/local/counter/dev/counter.to`。这些命令都不需要网络或钱包。

要运行单个测试，使用 `musubi test --filter owner_raises_the_count --exact`。要在已有目录中创建软件包，使用 `musubi init`。

## 部署并调用合约 {#deploy-and-call-a-contract}

以下步骤使用 `../localnet` 中的[本地网络](/zh-hans/guide/tutorials/index.md#prepare-a-local-network)。首先为 Musubi 提供一个钱包，并获取一个用于合约名称的域：

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi 将钱包保存在项目之外的私有目录中。对于公共测试网，改用 `musubi wallet create` 和 `musubi wallet fund`：它们在 Taira 上创建账户，并通过水龙头为其注资。

将软件包绑定到网络，并为合约指定一个链上名称。然后部署合约：

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` 写入 `Musubi.networks.toml`。该文件存储网络 ID 和钱包配置的路径，绝不存储密钥。

`deploy` 使用 `production` 配置重新构建合约，显示费用，发送交易，并等待它们变为 `Applied`。该计数器声明了一个 `hajimari` 钩子，用于设置其初始状态。在该钩子运行之前，合约会拒绝所有其他调用。`--activate` 会在部署之后运行该钩子。

`--max-fee` 是你同意为该钩子支付的最高金额，以 `--max-fee-asset` 指定的资产计。上面的 ID 在生成的本地网络上是 XOR。合约调用首先为其全部 gas 限额预留费用（在该网络上约为 75 XOR），之后只为实际使用的 gas 付费；对于此合约，该费用不到 1 XOR。

该计数器只允许持有其 `Increment` 权限的账户更改计数。将以下文件保存为 `increment.json`，并填入 `deploy` 输出的合约地址：

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

将 `payload` 保持在一行内，不含空格。CLI 只接受[规范 JSON](/zh-hans/blockchain/metadata.md#json-input-for-the-cli) 形式的载荷。

向你的账户授予该权限，调用合约，并读取结果：

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

将 `int` 参数写为十进制字符串，例如 `"1"`。`call` 在签名之前模拟该调用，如果模拟失败则停止。`view` 读取状态，不产生任何费用。

### 恢复中断的部署 {#recover-an-interrupted-deployment}

`deploy` 和 `call` 在发送已签名的交易之前，会先将其保存到 `target/` 下的日志文件中。如果命令停止，使用该日志文件的路径继续：

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

随后，Musubi 会继续跟踪相同的交易，不会签署新的交易。`--prepare` 只创建日志文件而不发送，`--cancel <JOURNAL>` 丢弃从未发送的计划。

## 软件包名称 {#package-names}

规范的软件包选择器使用：

```text
namespace/package
```

精确的发布版本标识符还包含版本号：

```text
namespace/package@version
```

命名空间前没有 `@`。命名空间可以是数据空间根，例如 `universal`，也可以是以域限定的数据空间，例如 `dex.universal`。在软件包可以被认领之前，账本会将该结构化命名空间绑定到一个稳定的归属数据空间。

## 清单与锁文件 {#manifest-and-lockfile}

软件包使用首个发布版本的封闭式 `Musubi.toml` schema。清单必须声明 `manifest-version = 1`、Kotodama 版次 `"1"` 和 IVM ABI 版本 `1`；没有其他清单模式或 ABI 模式。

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

本示例是一个库。软件包也可以声明合约和测试：

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

`[lints]` 表为每个编译器 lint 设置级别，例如 `unused-local = "deny"`。`koto explain --list` 列出这些 lints。要一起构建多个软件包，将它们放在同一目录下，并在该目录的 `Musubi.toml` 中添加带有 `members` 的 `[workspace]` 表。

依赖项可以使用精确版本、插入符要求或波浪号要求、`1.*` 之类的通配符，以及 `>=1.0.0,<2.0.0` 之类以逗号分隔的比较符集合。依赖项表的键是父级软件包内的本地导入别名；`package` 始终是规范的注册表选择器。

`Musubi.lock` 将依赖图绑定到从创世区块派生的确切 `NetworkId` 和已最终确认的注册表快照。它记录所选的工作区根和不可变的发布版本节点，包括发布版本、源代码、接口、归档、ABI 以及精确依赖边的承诺。如果解析后的依赖图有此要求，允许多个版本并存。

## 配置从 Taira SoraFS 获取 {#configure-taira-sorafs-fetching}

只有当软件包依赖注册表中的库时，才需要阅读本节。

Taira 是用于此工作流的公共测试网。从 Taira 客户端配置开始，其中应包含已签入仓库的链，以及当前固定的、从创世区块派生的网络标识；然后添加下面特定于提供方的经过身份验证的获取绑定。Taira 重置可能会改变 `NetworkId`；应从已签名的部署配置中刷新它，而不要从稳定的链 UUID 推断。账户签名材料和提供方的运维密钥必须始终保存在仅所有者可访问的运行时文件中。

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"

[musubi.fetch]
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

使用此 `network_id` 之前，将其与节点报告的值以及运营方公告中的值进行对比：

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

从公共测试网的根端点查找 Taira 已准入的提供方：

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

提供方目录提供各提供方的身份和公布的端点。从所选的提供方获取匹配的运维授权。运行时使用该密钥请求有界的流令牌；这些令牌既不是 CLI 参数，也不是锁文件的内容。

不要将 Taira 验证节点用于登记固定内容的 URL 填入 `url`。仓库中配置的验证节点已禁用内嵌的 SoraFS 存储。它们的 `https://taira-validator-{1,2,3,4}.sora.org` 端点接受固定内容的登记，而归档读取使用所选的已准入提供方的 HTTPS 来源地址。

## 本地工作流 {#local-workflow}

创建一个库软件包，添加一个依赖项，并使用上一节中的客户端配置运行每个步骤：

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` 解析已最终确认的注册表依赖图，在允许时更新 `Musubi.lock`，并从经过认证的 SoraFS 位置填充不可变的本地缓存。`check`、`build`、`test` 和 `package` 在执行各自的工作之前，会执行相同的依赖图检查和缓存检查。

使用 `--locked` 拒绝对锁文件的任何更改。仅当注册表索引和每个必需的归档都已缓存时，才使用 `--offline`。`--frozen` 结合了这两项约束。离线时如果缓存未命中，操作会失败；Musubi 绝不会写入未解析的锁文件。

链接依赖项源代码时，会将 `math::add()` 之类的限定调用改写为确定性的 Kotodama 内部名称。对依赖项中未导出函数的调用会被拒绝。导入的库会公开函数；本地的 `[[contract]]` 目标和 `[[test]]` 目标仍是明确声明的软件包目标。

## 缓存验证与修复 {#cache-verification-and-repair}

公共缓存命令对已在注册表中提交的不可变归档进行操作：

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

当已最终确认的提供方证据允许时，`cache repair` 会隔离已损坏的受信任子项，并重新获取确切的归档。清理操作在设计上一律拒绝对非空缓存进行实际更改；使用 `--dry-run` 查看已分类的候选项。

## 打包与发布 {#packaging-and-publishing}

在写入归档之前，检查干净的包含文件集合，然后构建规范的软件包：

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` 写入 `target/package/<namespace>-<name>-<version>.car`。CAR 绑定规范的软件包清单、语义发布清单、确切的验证锁、源码树、接口摘要和 SoraFS 归档承诺。首个发布版本的 CLI 中没有单独的 `pack`、`--car-out`、`--sorafs-manifest-out` 或 `--source-plan-out` 命令。

发布是一个经过签名且可恢复的网络工作流。所选的 `client.toml` 必须包含必需的 `[musubi.publication]` 绑定，以及账户和 Taira 网络配置：

| 键 | 值 |
| --- | --- |
| `seed_ingress_url` | 接收归档的服务的 HTTPS 地址 |
| `storage_coordinator_url` | 固定并复制归档的服务的 HTTPS 地址 |
| `ingress_broker` | 已获准入的接收服务的账户 ID |
| `seed_provider` | 第一个 SoraFS 存储提供方的 ID |
| `expected_policy_revision` | 你预期的注册表策略修订号 |
| `provider_gateways` | 对于每个提供方：`provider_id`、`url` 和 `attestation_url` |
| `request_timeout_ms` | 可选的请求超时 |
| `namespace_delegation_file` | 可选的证明，表明命名空间所有者允许你发布 |

从注册表的运营方获取这些值。软件包的命名空间必须已在账本上注册，并且 `musubi publish` 会拒绝占位命名空间 `local`。每次只打包一个工作区成员：

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

使用 `--detach`，可在操作日志文件和种子接收边界持久化之后立即返回。使用 `publish --resume <operation-id> --config client.toml` 继续已持久化的操作。范围更窄的 `--recover <operation-id>` 路径只会为尚未进入接收阶段的原始日志文件重建缺失的不可变附属文件。发布没有 `--dry-run`，也没有通用的公开上传回退方式；使用 `package --list` 和 `package` 进行本地预检。

## 注册表查询与生命周期 {#registry-queries-and-lifecycle}

使用相同的 Taira 客户端配置搜索并检查已最终确认的注册表：

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

撤回会将不可变的发布版本排除在新的依赖解析之外，而现有的精确锁定仍可重现。先读取当前的撤回修订号，然后提交“比较并设置”变更。该修订号是 `/v1/musubi/queries/exact-release` 查询结果中的 `revisions.yank`：

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

要恢复该状态，使用 `unyank`，并提供相同的软件包、版本和刚刚读取的修订号。软件包所有权和维护者角色控制发布、撤回、元数据和归档位置的权限。全局别名有自己的付费注册、目标变更历史和“比较并设置”修订号；它们不是获得软件包所有权的捷径。

`musubi owner` 管理软件包的相关人员。`invite` 提供一个角色，`accept` 接受该角色，`list`、`set-role` 和 `remove` 管理成员。所有者可以控制一切。维护者可以获得以下四种权限中的任意几种：`--publish`、`--yank`、`--metadata` 和 `--archive-locations`。

## 生成客户端代码 {#generate-client-code}

`musubi bindgen` 读取已编译的合约，并为应用程序写入带类型的请求构建器和结果解码器：

```bash
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out counter.ts
```

`--language` 接受 `typescript`、`swift` 和 `kotlin`。生成的代码不会对交易签名，也不会选择费用；将其与匹配的 [SDK](/zh-hans/guide/tutorials/index.md) 配合使用。

## 编辑器与脚本 {#editors-and-scripts}

`musubi lsp` 是供编辑器使用的语言服务器。它为工作区中的合约和库提供诊断和导航。

对于脚本，`--format json` 将一个 JSON 文档写入标准输出。`check`、`build` 和 `test` 还接受 `--format sarif`，用于代码扫描工具。退出状态指明失败的类型：

| 状态 | 含义 |
| --- | --- |
| 0 | 成功 |
| 2 | 用法、清单或工作区错误 |
| 3 | 锁文件错误 |
| 4 | 依赖项错误，或离线模式下缺少文件 |
| 5 | 注册表或网络故障 |
| 6 | 未获授权 |
| 7 | 软件包、归档或缓存无效 |
| 8 | 编译器错误 |
| 9 | 发布失败 |
| 10 | 文件错误 |
| 11 | 有测试失败 |
| 70 | 内部错误 |

## Iroha 接口 {#iroha-surfaces}

Musubi 使用首个发布版本的 V1 指令和查询：

| 接口 | 用途 |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1` | 将命名空间绑定到其稳定的归属数据空间。 |
| `RegisterMusubiArchiveV1` | 注册经过认证的源代码归档的不可变承诺。 |
| `RegisterMusubiProviderBundleAttestationV1` | 记录存储提供方持有某个归档的证明。 |
| `AddMusubiArchiveLocationV1` | 添加或续期已证明的 SoraFS 归档位置。 |
| `RetireMusubiArchiveLocationV1` | 停用归档位置。 |
| `PublishMusubiReleaseV1` | 认领或更新软件包，并发布一个不可变的发布版本。 |
| `SetMusubiReleaseYankV1` | 以“比较并设置”方式更改确切发布版本的撤回状态。 |
| `SetMusubiPackageMetadataV1` | 更改可变的软件包元数据。 |
| `InviteMusubiPackageMaintainerV1` | 启动明确的软件包角色邀请流程。 |
| `RecoverMusubiPackageV1` | 通过治理恢复对软件包的控制权。 |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | 注册受治理的全局别名，或变更其目标。 |
| `SetMusubiArtifactTakedownV1` | 通过治理屏蔽或恢复构件。 |
| `AssertMusubiReleaseDigestV1` | 断言不可变发布版本的确切摘要。 |
| `FindMusubiExactPackageV1` | 读取一个确切的软件包及其修订号。 |
| `FindMusubiExactReleaseV1` | 读取一个确切的发布版本快照。 |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | 解析或列出已最终确认的候选发布版本。 |
| `FindMusubiMaintainersV1` | 列出软件包的成员。 |
| `FindMusubiArchiveLocationsV1` | 读取由提供方支持且已最终确认的归档位置。 |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | 读取别名的当前目标或其不可变的历史。 |
| `FindMusubiOrderedPrefixV1` | 按名称开头列出软件包。 |

Torii 在 `/v1/musubi/*` 下提供应用路由族。MCP 工具使用当前的 `iroha.musubi.queries.*` 和 `iroha.musubi.instructions.*` 名称。更完整的 API 概览参见 [Torii 端点](/zh-hans/reference/torii-endpoints.md)和[查询参考](/zh-hans/reference/queries.md)。
