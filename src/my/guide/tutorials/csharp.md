---
translation_locale: my
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# C# နှင့် .NET {#c-and-net}

[လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန်](/my/guide/tutorials/index.md#run-the-transfer)

C# SDK က .NET အက်ပ်များကို Torii နှင့် ချိတ်ဆက်ပေးသည်။ လယ်ဂျာအခြေအနေ ဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တည်ဆောက်၍ လက်မှတ်ထိုးရန်၊ အပြီးသတ်အတည်ပြုမှုကို စောင့်ရန်နှင့် ဖြစ်ရပ်များ ဆက်တိုက်ရယူရန် ၎င်းကို သုံးပါ။ မူရင်းကုဒ်သည် Iroha ကုဒ်သိုလှောင်ရာ၏ `csharp/` ဖိုင်တွဲတွင် ရှိသည်။

၎င်းသည် .NET 10 အတွက် ရည်ရွယ်ပြီး Ed25519 ကီးများဖြင့်သာ လက်မှတ်ထိုးသည်။ အခြားကီးအမျိုးအစားသုံး အကောင့်အတွက် [Rust](/my/guide/tutorials/rust.md) သို့မဟုတ် [JavaScript](/my/guide/tutorials/javascript.md) SDK ကို သုံးပါ။

## ထည့်သွင်းခြင်း {#install}

.NET 10 SDK လိုအပ်သည်။ `csharp/global.json` တွင် ကုဒ်သိုလှောင်ရာရှိ ကုဒ်ကို တည်ဆောက်ရာ၌ သုံးသည့် ဗားရှင်းကို ပုံသေသတ်မှတ်ထားသည်။ မိမိနုဒ်နှင့် ကုဒ်မူကွဲတူသည့် မူရင်းကုဒ်သိုလှောင်ရာကို ပုံတူကူးပြီး SDK ကို တည်ဆောက်ပါ။

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

မိမိအက်ပ်မှ ပရောဂျက်ကို ကိုးကားပါ။

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လိုက်ဘရီ {#native-library}

SDK က ရန်းတိုင်မ် စီမံပေးသည့် ကုဒ်ဖြင့် သာမန်ထရန်ဇက်ရှင်များကို ကုဒ်ပြောင်းပြီး လက်မှတ်ထိုးသည်။ အောက်ပါ လုပ်ဆောင်ချက်အချို့က စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လိုက်ဘရီ `connect_norito_bridge` ကို ခေါ်သုံးသည်။

- အများသုံးကီးမှ အကောင့် ID ဖန်တီးခြင်း
- ဒိုမိန်းအမည်များနှင့် မက်တာဒေတာကီးများကဲ့သို့ အမည်များကို ကုဒ်ပြောင်းခြင်း
- ကိုယ်ရေးအချက်အလက် ကာကွယ်ရေး လုပ်ဆောင်ချက်များ၊ လျှို့ဝှက်တိုကင်မှတ်တမ်းများနှင့် Kaigi သက်သေများ

ကုဒ်သိုလှောင်ရာ အမြစ်ဖိုင်တွဲမှ သတ်မှတ်ထားသည့် Rust ကိရိယာအစုဖြင့် လိုက်ဘရီကို တည်ဆောက်ပါ။

```bash
cargo build --locked --release -p connect_norito_bridge
```

ထို့နောက် `target/release` မှ မိမိအက်ပ်၏ အက်ဆမ်ဘလီဖိုင်များနှင့် တစ်နေရာတည်းသို့ ကူးပါ သို့မဟုတ် ထိုဖိုင်တွဲကို စနစ်၏ လိုက်ဘရီရှာဖွေရာ လမ်းကြောင်းထဲ ထည့်ပါ။

| စနစ် | ဖိုင် |
| --- | --- |
| Linux (x64၊ Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64၊ Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

လိုက်ဘရီသည် SDK နှင့် မူရင်းကုဒ်မူကွဲ တူရမည်။ ၎င်းမရှိလျှင် အထက်ပါ လုပ်ဆောင်ချက်များ မအောင်မြင်ဘဲ လိုနေသည့် လိုက်ဘရီအမည်ပါသော အမှားကို ပြသည်။

## ချိတ်ဆက်ခြင်း {#connect}

နမူနာများက [စက်တွင်းကွန်ရက် ပြင်ဆင်ခြင်း](/my/guide/tutorials/index.md#prepare-a-local-network) ပါ ပတ်ဝန်းကျင်ကိန်းရှင်များကို ဖတ်သည်။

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

`client.Torii` တွင် HTTP ခေါ်သုံးမှုများ ပါသည်။ `client.Ledger` က ထရန်ဇက်ရှင်များကို တည်ဆောက်၊ လက်မှတ်ထိုးပြီး တင်သွင်းသည်။ ဝန်ဆောင်ခ ခန့်မှန်းချက် တောင်းခြင်းကဲ့သို့ အကောင့်လက်မှတ်လိုသည့် တောင်းဆိုချက်များကို အထောက်အထားများဖြင့် လက်မှတ်ထိုးသည်။

`ToI105()` သည် လိပ်စာရှေ့ဆက်တန်ဖိုး၏ မူလသတ်မှတ်ချက်ဖြစ်သော 753 ကို သုံး၍ အကောင့် ID ကို ရေးထုတ်သည်။ Taira စမ်းသပ်ကွန်ရက်အတွက် ရှေ့ဆက်တန်ဖိုး 369 ကို သုံးသည့် `ToI105(AccountAddress.TestChainDiscriminant)` ကို ခေါ်သုံးပါ။ `AccountAddress` သည် `Hyperledger.Iroha.Address` အမည်နယ်ပယ်တွင် ရှိသည်။

ကီးအသစ် ဖန်တီးရန် `Ed25519KeyPair.Generate()` ကို ခေါ်ပြီး `ExportPrivateKeySeed()` ၏ ရလဒ်ကို လျှို့ဝှက်ဒေတာသိုလှောင်ရာတွင် သိမ်းပါ။ သုံးပြီးလျှင် ကီးအတွဲကို စနစ်တကျ စွန့်ပစ်ပါ။ ယင်းက ကီးအတွဲ၌ ရှိသည့် ကနဦးတန်ဖိုးမိတ္တူကို ရှင်းပေးသည်။

## ဖတ်ရှုခြင်း {#read}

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

ထပ်ကျော့လုပ်ငန်းစဉ်က နောက်စာမျက်နှာသို့ ရောက်သည့်အခါ `EnumerateAsync` က ထိုစာမျက်နှာကို တောင်းယူသည်။ တစ်မျက်နှာချင်း ကိုယ်တိုင်ဖတ်ရန် `GetPageAsync` ကို သုံးပါ။ `Items`၊ `NextCursor` နှင့် `Total` တို့ကို ပြန်ပေးသည်။ ဒေတာအစုတိုင်းအတွက် ဒေတာဖတ်ရန် တောင်းဆိုချက်အမျိုးအစား တစ်မျိုးတည်းကို သုံးနိုင်သည်။

| ဂုဏ်သတ္တိ သို့မဟုတ် မက်သဒ် | အတန်းများ |
| --- | --- |
| `Domains`၊ `Accounts`၊ `AssetDefinitions`၊ `Nfts`၊ `Rwas` | မှတ်ပုံတင်ထားသည့် အော့ဘ်ဂျက်များ |
| `AccountAssets(id)`၊ `AssetHolders(id)` | အကောင့်တစ်ခု သို့မဟုတ် ပိုင်ဆိုင်မှုတစ်ခု၏ လက်ကျန်များ |
| `Transactions`၊ `AccountTransactions(id)`၊ `AccountHistory(id)` | အပြီးသတ်အတည်ပြုပြီးသော မှတ်တမ်း၊ အသစ်ဆုံးမှ စသည် |
| `AccountPermissions(id)` | အကောင့်တစ်ခု၏ ခွင့်ပြုချက်များ |
| `RepoAgreements`၊ `SubscriptionPlans`၊ `Subscriptions` | ဘဏ္ဍာရေး သဘောတူညီချက်များ |
| `ContractActivity`၊ `ContractEvents` | စာချုပ်ခေါ်သုံးမှုများနှင့် ဖြစ်ရပ်များ |

အကွက်အမည်မှ စစ်ထုတ်ကိန်းကို တည်ဆောက်သည်။

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

အထောက်အထား မလိုသည့် စစ်ဆေးမှုအတွက် `client.Torii.GetHealthAsync()` ကို သုံးပါ။

## တင်သွင်းခြင်းနှင့် အတည်ပြုခြင်း {#submit-and-confirm}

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

`FeePaymentIntent.Authority` က လက်မှတ်ထိုးသည့် အကောင့်က ဝန်ဆောင်ခပေးမည်ဟု ဆိုလိုသည်။ ကန့်သတ်ချက်များ ဗလာဖြစ်နေသေးသည့် ပုံစံသည် မူကြမ်းဖြစ်သည်။ `QuoteAndSignAsync` က ဤပေးပို့သည့်ဒေတာအတွက် ဝန်ဆောင်ခ အတိအကျကို Torii ထံမှ တောင်းယူပြီး ပြန်ရသည့် ကန့်သတ်ချက်များကို ဒေတာထဲထည့်ကာ လက်မှတ်ထိုးသည်။ ကွန်ရက်က လက်မှတ်ထိုးထားသည့် ကန့်သတ်ချက်များထက် လုံးဝ ပိုမကောက်ပါ။

`SubmitAndWaitAsync` က ထရန်ဇက်ရှင် `Applied` ဖြစ်သည်အထိ အကြိမ်ကြိမ် မေးမြန်းစစ်ဆေးသည်။ မူလသတ်မှတ်ချက်အရ စက္ကန့် 30 ကြာ တစ်စက္ကန့်တစ်ကြိမ် စစ်သည်။ သတ်မှတ်ချိန်ကျော်လွန်မှု ဖြစ်ပြီးနောက် ရလဒ်စစ်နိုင်ရန် မတင်သွင်းမီ ဟက်ရှ်ကို သိမ်းပါ။

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` က တစ်ကြိမ်ခေါ်ရုံဖြင့် အဆင့်သုံးဆင့်လုံးကို လုပ်ဆောင်သည်။ `SetTimeToLiveMilliseconds` မခေါ်ထားလျှင် ထရန်ဇက်ရှင်သည် ဖန်တီးပြီး စက္ကန့် 100 တွင် သက်တမ်းကုန်သည်။

ထရန်ဇက်ရှင် တည်ဆောက်ပေးသည့် ကိရိယာတွင် အောက်ပါလုပ်ဆောင်ချက်များအတွက် ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် မက်သဒ်များ ပါသည်။

- ပိုင်ဆိုင်မှု၊ ဒိုမိန်း၊ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် သို့မဟုတ် NFT လွှဲပြောင်းခြင်း
- ပိုင်ဆိုင်မှု အသစ်ထုတ်ဝေခြင်းနှင့် ဖျက်သိမ်းခြင်း
- အကောင့်များ၊ ဒိုမိန်းများ၊ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များ၊ ပိုင်ဆိုင်မှုများ၊ NFT နှင့် ထရစ်ဂါများတွင် မက်တာဒေတာ သတ်မှတ်ခြင်းနှင့် ဖယ်ရှားခြင်း
- ထရစ်ဂါတစ်ခု လုပ်ဆောင်ခြင်းနှင့် ထပ်လုပ်မည့် အကြိမ်ရေ ပြောင်းခြင်း
- `AddContractCall` ဖြင့် စမတ်စာချုပ်ကို ခေါ်သုံးခြင်း
- ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းကို ပယ်ဖျက်ခြင်း၊ ပွင့်လင်းစွာပေးထားသည့် အုပ်ချုပ်မှုဆိုင်ရာ မဲကို ပြောင်းခြင်းနှင့် SoraFS မိတ္တူပွားရန် အမှာစာများ စီမံခြင်း

ဒိုမိန်း၊ အကောင့် သို့မဟုတ် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် မှတ်ပုံတင်ရန် ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် မက်သဒ် မပါပါ။ ယင်းတို့အတွက် [CLI](/my/get-started/operate-iroha-via-cli.md) သို့မဟုတ် အခြား SDK ကို သုံးပါ။

## ဖြစ်ရပ်များ ဆက်တိုက်ရယူခြင်း {#stream-events}

::: warning
ဒေတာစီးကြောင်းမှ လက်ရှိဖြစ်ရပ်များကိုသာ ရသည်။ မဖွင့်မီက ဖြစ်ခဲ့သည့် ဖြစ်ရပ်များကို ပြန်မပို့သဖြင့် မတင်သွင်းမီ ဖွင့်ထားပြီး ပြန်ချိတ်ဆက်ပြီးနောက် အခြေအနေ သို့မဟုတ် ထရန်ဇက်ရှင်မှတ်တမ်းကို ဖတ်ပါ။ ဖြစ်ရပ်တစ်ခုက နုဒ်တစ်ခု တွေ့ခဲ့သည့်အရာကို ပြောပြသည်။ ငွေပေးချေမှု အောင်မြင်ခြင်း ရှိမရှိ ဆုံးဖြတ်ရန် `SubmitAndWaitAsync` ကို သုံးပါ။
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

`StreamEventsAsync` က ဖြစ်ရပ်အမျိုးအစားအားလုံးကို ပြန်ပေးပြီး `StreamProofEventsAsync` က သက်သေ စစ်ဆေးအတည်ပြုမှု ဖြစ်ရပ်များကို ပြန်ပေးသည်။

## အမှားများ ကိုင်တွယ်ခြင်း {#handle-errors}

| ခြွင်းချက် | အဓိပ္ပာယ် |
| --- | --- |
| `ToriiApiException` | Torii က တောင်းဆိုချက်ကို ငြင်းပယ်သည်။ `StatusCode`၊ `Code`၊ `Message` နှင့် `RejectCode` ကို ဖတ်ပါ။ |
| `ListQueryException`၊ `FilterSyntaxException` | ဒေတာဖတ်ရန် တောင်းဆိုချက် အကျုံးမဝင်ပါ။ SDK က မပို့ခဲ့ပါ။ |
| `ToriiDataModelMismatchException`၊ `ToriiTransactionSchemaMismatchException` | SDK နှင့် နုဒ်၏ ကုဒ်မူကွဲ မတူပါ။ |
| `ToriiStreamException` | ဖြစ်ရပ်ဒေတာစီးကြောင်းသည် အမှားဖြင့် အဆုံးသတ်သွားသည်။ |
| စောင့်ဆိုင်းစဉ် ဖြစ်သည့် `InvalidOperationException` | ထရန်ဇက်ရှင်သည် `Rejected` သို့မဟုတ် `Expired` အဖြစ် အဆုံးသတ်သည်။ |
| စောင့်ဆိုင်းစဉ် ဖြစ်သည့် `TimeoutException` | ရလဒ် မသိရသေးပါ။ ဟက်ရှ်ကို စစ်ဆေးပါ။ ထရန်ဇက်ရှင်အသစ် မပို့ပါနှင့်။ |

## နမူနာ လုပ်ဆောင်ခြင်း {#run-the-sample}

ကုဒ်သိုလှောင်ရာတွင် ကွန်ဆိုးလ်သုံး နမူနာတစ်ခု ပါသည်။ ၎င်းက နုဒ်မှ ဖတ်ပြီးနောက် လွှဲပြောင်းမှုတစ်ခုအတွက် ဝန်ဆောင်ခ ခန့်မှန်းချက်ရယူ၍ လက်မှတ်ထိုးသော်လည်း မတင်သွင်းပါ။

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` တွင် လျှို့ဝှက်တိုကင်မှတ်တမ်းများကို ပြန်လည်ရွေးယူနည်း ပြထားသည်။

## အခြားလုပ်ဆောင်ချက်များ {#other-features}

SDK က အခြားသူက ကျခံပေးသည့် ဝန်ဆောင်ခများ၊ လက်မှတ်များစွာသုံး အဆိုပြုချက်များ၊ စာချုပ်ခေါ်သုံးမှုများနှင့် ဖတ်ရှုရန် မြင်ကွင်းများ၊ ဘလောက်ချိန်းကြည့်ရှုစနစ်၏ ဒေတာအစုများနှင့် ဒေတာစီးကြောင်းများ၊ အမည်ပွားများ၊ စမ်းသပ်ကွန်ရက် ငွေထုတ်ပေးသည့်စနစ်၊ Sora VPN၊ SoraFS ဂုဏ်သတင်းနှင့် QR ပုံကို စကင်ဖတ်၍ လွှဲပြောင်းခြင်းတို့ကိုလည်း ပံ့ပိုးသည်။

[Kaigi](/my/guide/tutorials/kaigi.md) အတွက် ခေါ်ဆိုမှုမှတ်တမ်းများ၊ အပ်နှံငွေများနှင့် အသုံးပြုခ တောင်းခံမှုများကိုသာ ပံ့ပိုးသည်။ C# SDK က ခေါ်ဆိုမှု အသံနှင့် ဗီဒီယိုကို ကုဒ်ဝှက်ခြင်း၊ ကုဒ်ဝှက်ဖြည်ခြင်း မပြုပါ။

မော်ဂျူးတစ်ခုစီ၏ API ကို [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) တွင် ကြည့်ပါ။
