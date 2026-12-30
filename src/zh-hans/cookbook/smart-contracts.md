---
translation_locale: zh-hans
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# 构建并部署智能合约 {#build-and-deploy-a-smart-contract}

## 结果 {#outcome}

编写一个小型 Kotodama 合约，在你的计算机上测试它，将其部署到本地网络，然后调用它。该合约在账本状态中统计问候次数。

## 前提条件 {#prerequisites}

- 位于提交版本 `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` 的 Iroha 源码检出目录，并且 `PATH` 中有来自同一构建的 `kagami`、`iroha3d` 和 `iroha`。参见[安装 Iroha](/zh-hans/get-started/install-iroha.md)。
- `koto` 编译器，来自同一页面。
- `jq`.

你不需要已注资的账户。部署时，`kagami` 会创建一个带有已注资开发者账户的本地网络。

以下工具分担各项工作：

| 工具 | 用途 |
| --- | --- |
| `koto` | 检查、测试、格式化和编译单个 Kotodama 文件 |
| `kagami contract` | 在本地网络上部署和调用合约 |
| `musubi` | 将合约作为软件包管理，并将其部署到 Taira 或其他网络 |
| `iroha contract` | 在本地调试字节码，并读取任意网络上的合约 |

## 步骤 {#steps}

### 1. 编写合约 {#_1-write-the-contract}

在你的 Git 仓库中创建一个目录，并将以下文件保存为 `contracts/hello.ko`。它是 Iroha 仓库中的 [`hello` 示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko)：

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| 关键字 | 含义 |
| --- | --- |
| `seiyaku` | 合约 |
| `state` | 账本在各次调用之间保留的值 |
| `hajimari` | 设置初始状态的函数；只运行一次 |
| `kotoage fn` | 由交易调用的公开函数；可以更改状态 |
| `view fn` | 只读取状态的公开函数；不需要交易 |
| `authorize(anyone)` | 谁可以调用该函数；每个公开函数都必须声明这一点 |

Kotodama 编译为 Iroha 虚拟机（IVM）的字节码。它不是 WASM 或 EVM 源语言。

### 2. 测试合约 {#_2-test-it}

测试位于一个指明合约名称的单独模块中。将以下文件保存为 `tests/hello.test.ko`：

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

检查合约，然后运行测试。测试在本地 IVM 中运行已编译的合约，不需要网络：

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. 编译并检查字节码 {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` 会为你编译。如果要审查确切的构件，或在调试器中运行某个入口点，自行构建该文件：

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` 文件是字节码。清单列出入口点、它们的参数，以及谁可以调用它们。如果以后要确认这两个文件仍与源代码匹配，使用 `--verify` 重复该命令；它不会写入任何内容。

### 4. 将合约部署到本地网络 {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` 编译源代码，上传字节码，注册清单，并创建合约实例。它在你的计算机上对每笔交易签名，并等待其变为 Applied。合约获得别名 `Hello::universal`，即它在 `universal` 数据空间中的名称。

如果部署中途停止，`kagami contract saved` 会列出其日志文件。运行 `kagami contract deploy --resume <JOURNAL>`，继续使用相同的已签名交易。

### 5. 初始化并调用合约 {#_5-initialize-and-call-it}

部署不会运行 `hajimari`。在你运行它之前，合约会拒绝所有其他调用：

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

每次调用都是一笔需要支付费用的交易。`--max-fee` 设置你同意支付的最高金额；默认为该网络费用资产的 1000 个单位。`--readback` 在调用变为 Applied 后运行一个视图函数，并输出其结果。

以一个 JSON 对象传入参数。将 `int` 值写为十进制字符串，例如 `--args '{"step":"2"}'`。

### 6. 部署到 Taira {#_6-deploy-to-taira}

`kagami` 管理你自己的网络。对于 Taira，将合约放入 Musubi 软件包，该软件包会将合约绑定到钱包，以及你所拥有的域中的合约别名：

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

普通的已注资账户即可部署；不需要运维人员授权。域需要支付年租金，因此应先查看报价。关于调用、视图和升级，参见 [Musubi 软件包](/zh-hans/guide/tutorials/musubi.md)。

## 验证 {#verify}

不使用交易读取计数器：

```bash
kagami contract view Hello::universal --entrypoint count
```

一次问候之后，结果为 `"1"`。然后通过 `iroha` CLI 读取同一合约，该工具适用于任何网络和任何客户端配置：

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

该别名必须解析为 `build/deployment.json` 中的地址。使用 `kagami localnet down` 停止网络；它会保留账本。

## 故障排除 {#troubleshooting}

- `koto` 为每个编译器错误报告一个代码。`koto explain <CODE>` 显示其含义和修复方法。
- 如果调用在初始化之前被拒绝，表示 `hajimari` 尚未运行。部署输出会显示确切的命令。
- 如果入口点声明了权限（例如 `authorize(Increment)`），没有该权限的调用方会被拒绝。合约的所有者使用 `CanUseContractPermission` 授予该权限；参见[智能合约](/zh-hans/blockchain/smart-contracts.md)。
- 转移资产或更改其他账本对象的合约以自己的账户执行操作。将其所需的权限和余额授予该账户，而不是调用方。
- `kagami` 和 `iroha3d` 必须来自同一构建。如果重新构建后 `localnet up` 拒绝已存储的账本，运行 `kagami localnet reset local`。
- `deployment authority lacks CanManageAccountAlias` 或执行器的 `authority is not permitted to manage contract alias` 表示该账户不得绑定该别名。请使用您拥有的域名中的别名，或从该范围的所有者获取确切的别名授权或其域名或数据空间授权；在本地网络上，则在创世中授予。
- 清单或 ABI 不匹配表示字节码、清单和节点运行时描述的不是同一个构件。请在固定的提交上重新构建，然后使用 `--verify` 再次运行构建。
- 网络可以保护某个命名空间。其中的合约通过已批准的治理提案部署，直接部署会被拒绝。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的合约示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [固定提交版本中的 Kotodama 工具链命令](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [固定提交版本中的 Kagami 指南](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [固定提交版本中的合约部署规范](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [固定提交版本中的合约集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [智能合约](/zh-hans/blockchain/smart-contracts.md)
- [CLI 参考](/zh-hans/get-started/operate-iroha-via-cli.md)
