---
translation_locale: zh-hans
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 外部函数接口（FFI） {#foreign-function-interfaces-ffi}

Swift、Kotlin、Java 和 .NET SDK 通过一个原生库 `connect_norito_bridge` 调用 Iroha 的 Rust 代码。本页说明该库的作用、每个 SDK 如何加载它，以及如何从你自己的 C 兼容代码中调用它。

大多数应用程序从不直接调用该库。如果有适用于你所用语言的 [SDK](/zh-hans/guide/tutorials/index.md)，直接使用它即可。

## 为什么使用 FFI {#why-ffi}

外部函数接口（FFI）允许一种语言的代码调用另一种语言的代码。对于哪怕细微差异都会造成安全隐患的操作，Iroha 使用它来确保每个 SDK 都运行相同的 Rust 实现：

- 检查账户地址、域名称和其他名称
- 编码指令并对交易签名
- 为隐私转移和私密 Kaigi 通话创建并检查零知识证明
- 运行 Kagemusha 离线钱包

无法加载该库的 SDK 会为这些操作报告错误。它不会回退到其他实现。

## 每个 SDK 如何加载原生代码 {#how-each-sdk-loads-native-code}

| SDK | 原生库 | 加载方式 |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | 静态 `NoritoBridge.xcframework`，由 Swift Package Manager 链接 |
| Kotlin 和 Java | `connect_norito_bridge` | JNI。Android 软件包已包含该库；主机 JVM 测试读取 `IROHA_NATIVE_LIBRARY_PATH` 中的目录 |
| C# / .NET | `connect_norito_bridge` | P/Invoke。NuGet 软件包包含适用于 `linux-x64`、`linux-arm64`、`osx-x64`、`osx-arm64` 和 `win-x64` 的构建 |
| JavaScript / TypeScript | `iroha_js_host` | 使用 `npm run build:native` 构建的 Node.js 插件；浏览器入口点不使用它 |
| Python | `iroha_native._crypto` | 单独的 `iroha-native` wheel 中的 Python 扩展模块 |
| Rust | 无 | 应用程序直接使用 Rust crates |

JavaScript 库和 Python 库是单独的 Rust crates。本页其余部分介绍 `connect_norito_bridge`。

## 构建桥接库 {#build-the-bridge}

从与 SDK 和节点相同的源代码修订版本构建它：

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

该构建会生成一个动态库、一个静态库和一个 Rust 库。C 声明位于 [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) 中。对于 Apple 平台，使用 [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh)，它会将该库打包以供 Swift Package Manager 使用。

## 首先检查版本 {#check-the-version-first}

该库及其头文件共用一个 ABI（应用程序二进制接口）版本。在进行任何其他调用之前对比两者，如果不同则停止：

```c
#include <stdio.h>
#include "connect_norito_bridge.h"

int main(void) {
    if (connect_norito_bridge_abi_version() != CONNECT_NORITO_BRIDGE_ABI_VERSION) {
        fprintf(stderr, "bridge and header do not match\n");
        return 1;
    }
    return 0;
}
```

此修订版本中的版本号为 `34`。仅凭该数字不能证明某个函数存在，因此在运行时加载该库的程序还必须查找其所需的每个函数。

## 调用规则 {#calling-rules}

C 函数遵循相同的模式：

- **返回值。** `0` 表示成功。负数是错误代码。头文件列出这些代码的名称，并说明所有与此不同的函数。
- **输入。** 传入指针和长度。字符串采用 UTF-8 编码，不需要以零字节结尾。
- **输出。** 传入指针的地址和长度的地址。成功时，该库会分配缓冲区并填充这两个值。
- **所有权。** 返回的缓冲区归你所有，必须使用 `connect_norito_free` 释放。不要使用 C 的 `free` 函数。
- **隐私数据。** 使用 `iroha_privacy_free_buffer` 释放由 `iroha_privacy_*` 函数返回的缓冲区，该函数还会擦除内存。

::: warning

该库无法检查指针是否有效。长度错误、在释放后使用缓冲区，或输出与输入重叠，都属于未定义行为。

:::

## 示例 {#example}

以下函数检查某个网络的账户地址，并读取其 50 字节的账户 ID：

```c
#include <stdint.h>
#include <string.h>
#include "connect_norito_bridge.h"

int read_account_id(const char *address, uint16_t network, uint8_t account_id[50]) {
    uint8_t *canonical = NULL, *error = NULL;
    unsigned long canonical_len = 0, error_len = 0;
    uint16_t prefix = 0;

    int32_t status = connect_norito_account_address_parse(
        address, strlen(address), network, 1,
        &canonical, &canonical_len, &prefix, &error, &error_len);

    int ok = status == 0 && canonical_len == 50;
    if (ok) {
        memcpy(account_id, canonical, 50);
    }
    connect_norito_free(canonical);
    connect_norito_free(error);
    return ok ? 0 : -1;
}
```

第四个参数表示 `network` 是预期的链区分符。如果地址错误，该函数返回 `-200`，`error` 中包含 JSON 说明。格式参见 [I105 账户地址](./i105.md)。

## 常用函数 {#common-functions}

| 任务 | 函数 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 读取或写入账户地址 | `connect_norito_account_address_parse`、`connect_norito_account_address_render` |
| 从公钥派生账户之前检查该公钥 | `connect_norito_account_public_key_admit_v1` |
| 检查 `domain.dataspace` 名称 | `connect_norito_domain_id_validate_v1` |
| 检查名称 | `connect_norito_name_validate_v1` |
| 对已编码的交易载荷签名 | `connect_norito_sign_transaction_payload_v1` |
| 以 JSON 形式显示已签名的交易 | `connect_norito_decode_signed_transaction_json_v1` |
| 在两种 Norito 布局之间转换一条指令 | `connect_norito_transcode_instruction_v1` |

依赖 [Norito 布局](./norito.md)的函数将其作为参数接收：`CONNECT_NORITO_LAYOUT_CURRENT`（`0`）或 `CONNECT_NORITO_LAYOUT_DENSE`（`1`）。该库绝不会根据字节猜测布局。

头文件还声明了用于零售费用、已提交交易检查、隐私结算、Kaigi、议会选票、SoraFS 和 Kagemusha 钱包的函数。[桥接库 README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) 说明了它们的安全规则。
