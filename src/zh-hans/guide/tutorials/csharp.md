---
translation_locale: zh-hans
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# 与 .NET {#c-and-net}

[执行转账](/zh-hans/guide/tutorials/index.md#run-the-transfer)

C# SDK 将 .NET 应用程序连接到 Torii。使用它读取账本状态、构建并签名交易、等待最终性，以及流式接收事件。源代码位于 Iroha 仓库的 `csharp/` 目录中。

它以 .NET 10 为目标平台，并且只使用 Ed25519 密钥签名。如果账户使用其他密钥类型，则使用 [Rust](/zh-hans/guide/tutorials/rust.md) 或 [JavaScript](/zh-hans/guide/tutorials/javascript.md) SDK。

## 安装 {#install}

你需要 .NET 10 SDK。`csharp/global.json` 固定了构建该仓库所用的版本。克隆与你的节点修订版本相同的仓库，然后构建 SDK：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

从你的应用程序中引用该项目：

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### 原生库 {#native-library}

SDK 使用托管代码对普通交易进行编码和签名。某些功能则会调用原生的 `connect_norito_bridge` 库：

- 从公钥创建账户 ID
- 对名称进行编码，例如域名称和元数据键
- 隐私函数、机密票据和 Kaigi 证明

从仓库根目录使用固定版本的 Rust 工具链构建该库：

```bash
cargo build --locked --release -p connect_norito_bridge
```

然后将其从 `target/release` 复制到应用程序的程序集旁边，或将该目录添加到系统的库搜索路径：

| 系统 | 文件 |
| --- | --- |
| Linux（x64、Arm64） | `libconnect_norito_bridge.so` |
| macOS（x64、Arm64） | `libconnect_norito_bridge.dylib` |
| Windows（x64） | `connect_norito_bridge.dll` |

该库必须与 SDK 来自同一源代码修订版本。如果没有该库，上述功能会失败，并返回指明缺失库名称的错误。

## 连接 {#connect}

示例会读取[准备本地网络](/zh-hans/guide/tutorials/index.md#prepare-a-local-network)中的环境变量。

```csharp
using Hyperledger.Iroha;
using Hyperledger.Iroha.Crypto;
using Hyperledger.Iroha.Http;
using Hyperledger.Iroha.Query;
using Hyperledger.Iroha.Torii;
using Hyperledger.Iroha.Transactions;

static string Env(string name) =>
    Environment.GetEnvironmentVariable(name)
    ?? throw new InvalidOperationException($"Set {name}.");

var networkId = NetworkId.Parse(Env("IROHA_NETWORK_ID"));
var seed = Convert.FromHexString(Env("IROHA_PRIVATE_KEY_HEX"));

using var keyPair = Ed25519KeyPair.FromSeed(seed);
var accountId = keyPair.ToAccountAddress().ToI105();

using var credentials = new CanonicalRequestCredentials(accountId, seed);
using var client = new IrohaClient(
    new Uri(Env("IROHA_TORII_URL")),
    new ToriiClientOptions
    {
        NetworkId = networkId,
        CanonicalRequestCredentials = credentials,
    });
```

`client.Torii` 包含 HTTP 调用。`client.Ledger` 用于构建、签名和提交交易。凭据用于对需要账户签名的请求（例如费用报价）进行签名。

`ToI105()` 使用默认地址前缀 753 写出账户 ID。对于 Taira 测试网，调用 `ToI105(AccountAddress.TestChainDiscriminant)`，它使用的前缀是 369。`AccountAddress` 位于 `Hyperledger.Iroha.Address` 命名空间中。

要创建新密钥，调用 `Ed25519KeyPair.Generate()`，并将 `ExportPrivateKeySeed()` 的结果保存到机密存储中。使用完毕后释放该密钥对，这会清除它持有的种子副本。

## 读取 {#read}

```csharp
var capabilities = await client.Torii.GetNodeCapabilitiesAsync();
Console.WriteLine(
    $"ABI {capabilities.AbiVersion}, data model {capabilities.DataModelVersion}");

await foreach (var balance in client.Torii
    .AccountAssets(accountId)
    .EnumerateAsync(new ListQuery { Limit = 100 }))
{
    Console.WriteLine($"{balance.Asset} {balance.Quantity}");
}
```

循环到达下一页时，`EnumerateAsync` 会请求该页。要自行读取单独一页，使用 `GetPageAsync`；它返回 `Items`、`NextCursor` 和 `Total`。同一种查询类型适用于所有集合：

| 属性或方法 | 行 |
| --- | --- |
| `Domains`、`Accounts`、`AssetDefinitions`、`Nfts`、`Rwas` | 已注册的对象 |
| `AccountAssets(id)`、`AssetHolders(id)` | 一个账户的余额，或一种资产的余额 |
| `Transactions`、`AccountTransactions(id)`、`AccountHistory(id)` | 已提交的历史记录，最新的在前 |
| `AccountPermissions(id)` | 一个账户的权限 |
| `RepoAgreements`、`SubscriptionPlans`、`Subscriptions` | 金融协议 |
| `ContractActivity`、`ContractEvents` | 合约调用和事件 |

过滤器从字段名开始构建：

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

如果需要不使用凭据的检查，使用 `client.Torii.GetHealthAsync()`。

## 提交并确认 {#submit-and-confirm}

```csharp
var transaction = client.Ledger
    .BuildTransaction(
        networkId,
        accountId,
        FeePaymentIntent.Authority(Array.Empty<FeeChargeLimit>()))
    .TransferAsset(Env("IROHA_ASSET_DEFINITION"), "1", Env("IROHA_RECIPIENT"));

var signed = await client.Ledger.QuoteAndSignAsync(transaction, seed);
var hash = signed.Transaction.TransactionHashHex;
Console.WriteLine($"Submitting {hash}");

var status = await client.Ledger.SubmitAndWaitAsync(
    signed.Transaction,
    new PipelineSubmitOptions { Timeout = TimeSpan.FromSeconds(60) });
Console.WriteLine($"Applied in block {status.BlockHeight}");
```

`FeePaymentIntent.Authority` 表示由签名账户支付费用。空的限额是草稿。`QuoteAndSignAsync` 向 Torii 请求此载荷的确切费用，将返回的限额填入载荷，然后签名。网络收取的费用绝不会超过已签名的限额。

`SubmitAndWaitAsync` 会持续轮询，直到交易变为 `Applied`。默认每秒轮询一次，持续 30 秒。在提交之前保存哈希值，以便在超时后检查结果：

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` 在一次调用中执行全部三个步骤。除非调用 `SetTimeToLiveMilliseconds`，否则交易会在创建 100 秒后过期。

交易构建器为以下操作提供带类型的方法：

- 转移资产、域、资产定义或 NFT
- 铸造和销毁资产
- 设置和移除账户、域、资产定义、资产、NFT 和触发器的元数据
- 执行触发器并更改其重复次数
- 使用 `AddContractCall` 调用智能合约
- 取消资产锁定、更改普通治理投票，以及管理 SoraFS 复制订单

它没有用于注册域、账户或资产定义的带类型方法。这些操作应使用 [CLI](/zh-hans/get-started/operate-iroha-via-cli.md) 或其他 SDK。

## 流式接收事件 {#stream-events}

::: warning
事件流只提供实时数据。它不会重放打开之前发生的事件，因此应在提交之前打开它，并在重新连接后读取状态或交易历史记录。事件只说明一个节点看到了什么；要判断支付是否成功，使用 `SubmitAndWaitAsync`。
:::

```csharp
using var stop = new CancellationTokenSource(TimeSpan.FromMinutes(1));

var filter = Filter.Field("tx_hash").Eq(hash)
    & Filter.Field("tx_status").In("Approved", "Rejected");

await foreach (var item in client.Torii.StreamPipelineEventsAsync(filter, stop.Token))
{
    if (item is ToriiTransactionEvent update)
    {
        Console.WriteLine($"{update.Hash} {update.Status} {update.RejectionCode}");
        break;
    }
}
```

`StreamEventsAsync` 返回所有事件类型，`StreamProofEventsAsync` 返回证明验证事件。

## 处理错误 {#handle-errors}

| 异常 | 含义 |
| --- | --- |
| `ToriiApiException` | Torii 拒绝了请求。读取 `StatusCode`、`Code`、`Message` 和 `RejectCode`。 |
| `ListQueryException`、`FilterSyntaxException` | 查询无效。SDK 没有发送该查询。 |
| `ToriiDataModelMismatchException`、`ToriiTransactionSchemaMismatchException` | SDK 和节点来自不同的修订版本。 |
| `ToriiStreamException` | 事件流因错误而结束。 |
| 等待时抛出的 `InvalidOperationException` | 交易以 `Rejected` 或 `Expired` 状态结束。 |
| 等待时抛出的 `TimeoutException` | 结果未知。检查哈希值；不要发送新交易。 |

## 运行示例程序 {#run-the-sample}

仓库包含一个控制台示例程序。它从节点读取数据，然后获取报价并对一笔转移交易签名，但不会提交该交易：

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` 展示如何赎回机密票据。

## 其他功能 {#other-features}

SDK 还涵盖赞助费用、多签提案、合约调用和视图、区块浏览器的集合和流、别名、测试网水龙头、Sora VPN、SoraFS 信誉和光学 QR 传输。

对 [Kaigi](/zh-hans/guide/tutorials/kaigi.md) 的支持仅限于通话记录、存款和用量付款领取。C# SDK 不对通话的音频和视频进行加密或解密。

各模块的 API 参见 [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md)。
