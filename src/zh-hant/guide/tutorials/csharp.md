---
translation_locale: zh-hant
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# 與 .NET {#c-and-net}

[執行轉帳](/zh-hant/guide/tutorials/index.md#run-the-transfer)

C# SDK 可將 .NET 應用程式連線至 Torii。您可以用它讀取帳本狀態、建構與簽署交易、等待最終性，以及串流事件。原始碼位於 Iroha 儲存庫的 `csharp/` 目錄中。

它以 .NET 10 為目標平台，且僅使用 Ed25519 金鑰簽署。若帳戶使用其他金鑰類型，請使用 [Rust](/zh-hant/guide/tutorials/rust.md) 或 [JavaScript](/zh-hant/guide/tutorials/javascript.md) SDK。

## 安裝 {#install}

您需要 .NET 10 SDK。`csharp/global.json` 會固定建置儲存庫所用的版本。複製與節點相同修訂版的儲存庫，然後建置 SDK：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

從您的應用程式參考該專案：

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### 原生程式庫 {#native-library}

SDK 以受控程式碼編碼與簽署一般交易。部分功能則會呼叫原生的 `connect_norito_bridge` 程式庫：

- 從公鑰建立帳戶 ID
- 編碼名稱，例如網域名稱與中繼資料鍵
- 隱私函式、機密票據與 Kaigi 證明

在儲存庫根目錄中，使用固定版本的 Rust 工具鏈建置程式庫：

```bash
cargo build --locked --release -p connect_norito_bridge
```

接著將它從 `target/release` 複製到應用程式組件所在的位置，或將該目錄加入系統的程式庫搜尋路徑：

| 系統 | 檔案 |
| --- | --- |
| Linux（x64、Arm64） | `libconnect_norito_bridge.so` |
| macOS（x64、Arm64） | `libconnect_norito_bridge.dylib` |
| Windows（x64） | `connect_norito_bridge.dll` |

程式庫必須與 SDK 來自相同的原始碼修訂版。如果沒有該程式庫，上述功能會失敗，並顯示指明缺少哪個程式庫的錯誤。

## 連線 {#connect}

這些範例會讀取[準備本機網路](/zh-hant/guide/tutorials/index.md#prepare-a-local-network)中的環境變數。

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

`client.Torii` 包含 HTTP 呼叫。`client.Ledger` 負責建構、簽署與送出交易。認證資訊會用來簽署需要帳戶簽章的請求，例如費用報價。

`ToI105()` 會以預設的位址前綴 753 寫出帳戶 ID。若使用 Taira 測試網，請呼叫 `ToI105(AccountAddress.TestChainDiscriminant)`，其使用的前綴為 369。`AccountAddress` 位於 `Hyperledger.Iroha.Address` 命名空間。

若要建立新金鑰，請呼叫 `Ed25519KeyPair.Generate()`，並將 `ExportPrivateKeySeed()` 的結果存放在機密資訊儲存區。使用完畢後應處置該金鑰對；這會清除其持有的種子副本。

## 讀取 {#read}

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

`EnumerateAsync` 會在迴圈執行到下一頁時請求該頁。若要自行讀取單一頁面，請使用 `GetPageAsync`；它會回傳 `Items`、`NextCursor` 與 `Total`。同一種查詢型別適用於所有集合：

| 屬性或方法 | 資料列 |
| --- | --- |
| `Domains`、`Accounts`、`AssetDefinitions`、`Nfts`、`Rwas` | 已註冊的物件 |
| `AccountAssets(id)`、`AssetHolders(id)` | 某個帳戶的餘額，或某項資產的餘額 |
| `Transactions`、`AccountTransactions(id)`、`AccountHistory(id)` | 已提交的歷史記錄，由新到舊排列 |
| `AccountPermissions(id)` | 某個帳戶的權限 |
| `RepoAgreements`、`SubscriptionPlans`、`Subscriptions` | 金融協議 |
| `ContractActivity`、`ContractEvents` | 合約呼叫與事件 |

篩選條件由欄位名稱建構而成：

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

若要執行不需要認證資訊的檢查，請使用 `client.Torii.GetHealthAsync()`。

## 送出與確認 {#submit-and-confirm}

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

`FeePaymentIntent.Authority` 表示由簽署帳戶支付費用。空的限額是草稿。`QuoteAndSignAsync` 會向 Torii 查詢此酬載的確切費用，將回傳的限額放入酬載，然後簽署。網路收取的費用絕不會超過已簽署的限額。

`SubmitAndWaitAsync` 會持續輪詢，直到交易成為 `Applied`。預設為每秒輪詢一次，持續 30 秒。送出之前應先儲存雜湊，以便在逾時之後檢查結果：

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` 可在一次呼叫中執行全部三個步驟。除非您呼叫 `SetTimeToLiveMilliseconds`，否則交易會在建立後 100 秒到期。

交易建構器為下列動作提供具型別的方法：

- 移轉資產、網域、資產定義或 NFT
- 鑄造與銷毀資產
- 設定與移除帳戶、網域、資產定義、資產、NFT 與觸發器的中繼資料
- 執行觸發器，以及變更其重複次數
- 使用 `AddContractCall` 呼叫智慧合約
- 取消資產鎖定、變更一般的治理投票，以及管理 SoraFS 複寫工單

它沒有用於註冊網域、帳戶或資產定義的具型別方法。這些操作請使用 [CLI](/zh-hant/get-started/operate-iroha-via-cli.md) 或其他 SDK。

## 串流事件 {#stream-events}

::: warning
此串流僅提供即時資料。它不會重放開啟之前發生的事件，因此應在送出之前開啟，並在重新連線後讀取狀態或交易歷史記錄。事件只表示某一個節點所看到的情況；若要判斷付款是否成功，請使用 `SubmitAndWaitAsync`。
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

`StreamEventsAsync` 會回傳所有事件類型，而 `StreamProofEventsAsync` 會回傳證明驗證事件。

## 處理錯誤 {#handle-errors}

| 例外狀況 | 意義 |
| --- | --- |
| `ToriiApiException` | Torii 拒絕了請求。讀取 `StatusCode`、`Code`、`Message` 與 `RejectCode`。 |
| `ListQueryException`、`FilterSyntaxException` | 查詢無效。SDK 並未傳送該查詢。 |
| `ToriiDataModelMismatchException`、`ToriiTransactionSchemaMismatchException` | SDK 與節點來自不同的修訂版。 |
| `ToriiStreamException` | 事件串流因錯誤而結束。 |
| 等待時發生的 `InvalidOperationException` | 交易以 `Rejected` 或 `Expired` 結束。 |
| 等待時發生的 `TimeoutException` | 結果未知。檢查雜湊；不要傳送新的交易。 |

## 執行範例程式 {#run-the-sample}

儲存庫包含一個主控台範例程式。它會從節點讀取資料，然後為一筆移轉取得報價並簽署，但不會送出：

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` 示範如何贖回機密票據。

## 其他功能 {#other-features}

SDK 也涵蓋由贊助者支付的費用、多重簽章提案、合約呼叫與檢視函式、區塊瀏覽器的集合與串流、別名、測試網水龍頭、Sora VPN、SoraFS 信譽，以及光學 QR 傳輸。

對 [Kaigi](/zh-hant/guide/tutorials/kaigi.md) 的支援僅限於通話記錄、存款與用量請款。C# SDK 不會加密或解密通話的音訊與視訊。

各模組的 API 請參閱 [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md)。
