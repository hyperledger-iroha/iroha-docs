---
translation_locale: am
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# C# እና .NET {#c-and-net}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

የC# SDK የ .NET መተግበሪያዎችን ከTorii ጋር ያገናኛል። የመዝገቡን ሁኔታ ለማንበብ፣ ግብይቶችን ለመገንባትና ለመፈረም፣ የመጨረሻ ውሳኔ እስኪያገኙ ለመጠበቅና ክስተቶችን በዥረት ለመቀበል ይጠቀሙበት። ምንጭ ኮዱ በIroha ኮድ ማከማቻ ውስጥ በ`csharp/` ማውጫ ይገኛል።

ለ .NET 10 የተዘጋጀ ሲሆን የሚፈርመው በEd25519 ቁልፎች ብቻ ነው። ሌላ ዓይነት ቁልፍ ላለው መለያ የ[Rust](/am/guide/tutorials/rust.md) ወይም የ[JavaScript](/am/guide/tutorials/javascript.md) SDK ይጠቀሙ።

## መጫን {#install}

የ .NET 10 SDK ያስፈልግዎታል። `csharp/global.json` የማከማቻው ኮድ የሚገነባበትን ትክክለኛ ስሪት ይወስናል። የኮድ ማከማቻውን ኖድዎ በሚጠቀምበት ክለሳ ይቅዱና SDK-ውን ይገንቡ፦

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

በመተግበሪያዎ ውስጥ ወደ ፕሮጀክቱ የሚጠቁም ማጣቀሻ ያክሉ፦

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### ለሥርዓቱ በቀጥታ የተገነባ ላይብረሪ {#native-library}

SDK መደበኛ ግብይቶችን ኮድ የሚያደርገውና የሚፈርመው በራንታይሙ በሚተዳደር ኮድ ነው። አንዳንድ ተግባራት ግን ለሥርዓቱ በቀጥታ የተገነባውን `connect_norito_bridge` ላይብረሪ ይጠራሉ፦

- ከይፋዊ ቁልፍ የመለያ ID መፍጠር
- እንደ ጎራ ስሞችና የሜታዳታ ቁልፎች ያሉ ስሞችን ኮድ ማድረግ
- የግላዊነት ተግባራት፣ ሚስጥራዊ ኖቶችና የKaigi ማስረጃዎች

በኮድ ማከማቻው ሥር ማውጫ ውስጥ ሆነው ስሪቱ የተወሰነውን የRust መሣሪያዎች ስብስብ በመጠቀም ላይብረሪውን ይገንቡ፦

```bash
cargo build --locked --release -p connect_norito_bridge
```

ከዚያ ከ`target/release` ወደ መተግበሪያዎ አሰምብሊዎች አጠገብ ይቅዱት ወይም ያንን ማውጫ በሥርዓቱ የላይብረሪ መፈለጊያ ዱካ ውስጥ ያክሉ፦

| ሥርዓት | ፋይል |
| --- | --- |
| Linux (x64፣ Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64፣ Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

ላይብረሪው ከSDK ጋር ከአንድ የምንጭ ኮድ ክለሳ የተገነባ መሆን አለበት። ከሌለ ከላይ የተጠቀሱት ተግባራት አይሳኩም፣ የጎደለውን ላይብረሪ በስም የሚጠቅስ ስህተትም ይታያል።

## መገናኘት {#connect}

ምሳሌዎቹ [የአካባቢ አውታረ መረብ ማዘጋጀት](/am/guide/tutorials/index.md#prepare-a-local-network) በሚለው ክፍል የተገለጹትን የአካባቢ ተለዋዋጮች ያነባሉ።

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

`client.Torii` የHTTP ጥሪዎችን ይይዛል። `client.Ledger` ግብይቶችን ይገነባል፣ ይፈርማል፣ ያስገባል። የማንነት ማረጋገጫዎቹ እንደ የአገልግሎት ክፍያ ግምት ጥያቄ ያሉ የመለያ ፊርማ የሚፈልጉ ጥያቄዎችን ለመፈረም ያገለግላሉ።

`ToI105()` የመለያውን ID ሲጽፍ ነባሪውን የአድራሻ ቅድመ ቅጥያ 753 ይጠቀማል። ለTaira የሙከራ መረብ `ToI105(AccountAddress.TestChainDiscriminant)` ይጥሩ። ይህ ጥሪ 369 የሚለውን ቅድመ ቅጥያ ይጠቀማል። `AccountAddress` በ`Hyperledger.Iroha.Address` የስም ክልል ውስጥ ይገኛል።

አዲስ ቁልፍ ለመፍጠር `Ed25519KeyPair.Generate()` ይጥሩና የ`ExportPrivateKeySeed()` ውጤትን በሚስጥር ማከማቻ ውስጥ ያስቀምጡ። ሲጨርሱ የቁልፍ ጥንዱን ከማስታወሻ ያስወግዱ። ይህም ጥንዱ የያዘውን የመነሻ እሴት ቅጂ ያጠፋል።

## ማንበብ {#read}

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

ድግግሞሹ ወደ ቀጣዩ ገጽ ሲደርስ `EnumerateAsync` ያንን ገጽ ይጠይቃል። አንድ ገጽ በራስዎ ለማንበብ `GetPageAsync` ይጠቀሙ። ይህም `Items`፣ `NextCursor` እና `Total` ይመልሳል። ተመሳሳይ የንባብ ጥያቄ ዓይነት ለሁሉም ስብስቦች ይሠራል፦

| ባህሪ ወይም ዘዴ | ረድፎች |
| --- | --- |
| `Domains`፣ `Accounts`፣ `AssetDefinitions`፣ `Nfts`፣ `Rwas` | የተመዘገቡ አካላት |
| `AccountAssets(id)`፣ `AssetHolders(id)` | የአንድ መለያ ወይም የአንድ ንብረት ቀሪ ሒሳቦች |
| `Transactions`፣ `AccountTransactions(id)`፣ `AccountHistory(id)` | የጸደቁ ግብይቶች ታሪክ፣ ከአዲሱ ጀምሮ |
| `AccountPermissions(id)` | የአንድ መለያ ፈቃዶች |
| `RepoAgreements`፣ `SubscriptionPlans`፣ `Subscriptions` | የፋይናንስ ስምምነቶች |
| `ContractActivity`፣ `ContractEvents` | የውል ጥሪዎችና ክስተቶች |

ማጣሪያ የሚገነባው ከመስክ ስም ነው፦

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

የማንነት ማረጋገጫ ለማይፈልግ ፍተሻ `client.Torii.GetHealthAsync()` ይጠቀሙ።

## ማስገባትና ማረጋገጥ {#submit-and-confirm}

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

`FeePaymentIntent.Authority` የአገልግሎት ክፍያውን የሚከፍለው ፈራሚው መለያ መሆኑን ይገልጻል። ባዶዎቹ ገደቦች ረቂቅ ናቸው። `QuoteAndSignAsync` ለዚህ ይዘት የሚከፈለውን ትክክለኛ የአገልግሎት ክፍያ ከTorii ይጠይቃል፣ በምላሹ የተመለሱትን ገደቦች በይዘቱ ውስጥ ያስገባል፣ ከዚያም ይፈርማል። አውታረ መረቡ ከተፈረመባቸው ገደቦች በላይ ፈጽሞ አያስከፍልም።

`SubmitAndWaitAsync` የግብይቱ ሁኔታ `Applied` እስኪሆን ድረስ በየጊዜው ይጠይቃል። በነባሪ ለ30 ሰከንዶች በየሰከንዱ አንድ ጊዜ ይጠይቃል። የመጠበቂያ ጊዜው ካበቃ በኋላ ውጤቱን መፈተሽ እንዲችሉ ግብይቱን ከማስገባትዎ በፊት ሃሹን ያስቀምጡ፦

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` ሦስቱንም ደረጃዎች በአንድ ጥሪ ያስፈጽማል። `SetTimeToLiveMilliseconds` ካልጠሩ በስተቀር ግብይቱ ከተፈጠረ ከ100 ሰከንዶች በኋላ ጊዜው ያበቃል።

የግብይት መገንቢያው ለሚከተሉት ክዋኔዎች የውሂብ ዓይነት የተወሰነላቸው ዘዴዎች አሉት፦

- ንብረት፣ ጎራ፣ የንብረት ዓይነት መግለጫ ወይም NFT ማስተላለፍ
- የንብረት አዲስ ዩኒቶችን መፍጠርና ዩኒቶችን ከስርጭት ማስወጣት
- በመለያዎች፣ በጎራዎች፣ በንብረት ዓይነት መግለጫዎች፣ በንብረቶች፣ በNFT እና በቀስቅሴዎች ላይ ሜታዳታ ማስቀመጥና ማስወገድ
- ቀስቅሴ ማስፈጸምና የድግግሞሹን ብዛት መቀየር
- በ`AddContractCall` ስማርት ውል መጥራት
- የንብረት እገዳን ማንሳት፣ በግልጽ የተሰጠ የአስተዳደር ድምፅን መቀየርና የSoraFS ቅጂ ማባዣ ትእዛዞችን ማስተዳደር

ጎራ፣ መለያ ወይም የንብረት ዓይነት መግለጫ ለመመዝገብ የውሂብ ዓይነት የተወሰነለት ዘዴ የለውም። ለእነዚህ [CLI](/am/get-started/operate-iroha-via-cli.md) ወይም ሌላ SDK ይጠቀሙ።

## ክስተቶችን በዥረት መቀበል {#stream-events}

::: warning
ዥረቱ በወቅቱ የሚከሰተውን ብቻ ያሳያል። ከመከፈቱ በፊት የተከሰቱትን እንደገና ስለማይልክ ግብይቱን ከማስገባትዎ በፊት ይክፈቱት። እንደገና ሲገናኙ ሁኔታውን ወይም የግብይት ታሪኩን ያንብቡ። ክስተት የሚገልጸው አንድ ኖድ ያየውን ነው። ክፍያ መሳካቱን ለማወቅ `SubmitAndWaitAsync` ይጠቀሙ።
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

`StreamEventsAsync` ሁሉንም የክስተት ዓይነቶች ይመልሳል፣ `StreamProofEventsAsync` ደግሞ የማስረጃ ማረጋገጫ ክስተቶችን ይመልሳል።

## ስህተቶችን ማስተናገድ {#handle-errors}

| ልዩ ሁኔታ | ትርጉም |
| --- | --- |
| `ToriiApiException` | Torii ጥያቄውን ውድቅ አድርጎታል። `StatusCode`፣ `Code`፣ `Message` እና `RejectCode` ያንብቡ። |
| `ListQueryException`፣ `FilterSyntaxException` | የንባብ ጥያቄው ትክክለኛ አይደለም። SDK አልላከውም። |
| `ToriiDataModelMismatchException`፣ `ToriiTransactionSchemaMismatchException` | SDK እና ኖዱ ከተለያዩ የምንጭ ኮድ ክለሳዎች የተገነቡ ናቸው። |
| `ToriiStreamException` | የክስተት ዥረቱ በስህተት ተቋርጧል። |
| በመጠበቅ ላይ ሳሉ `InvalidOperationException` | ግብይቱ በ`Rejected` ወይም `Expired` ሁኔታ ተጠናቋል። |
| በመጠበቅ ላይ ሳሉ `TimeoutException` | ውጤቱ አይታወቅም። ሃሹን ይፈትሹ፣ አዲስ ግብይት አይላኩ። |

## ምሳሌውን ማስኬድ {#run-the-sample}

በኮድ ማከማቻው ውስጥ በኮንሶል የሚሠራ ምሳሌ አለ። ከኖዱ ያነባል፣ ከዚያም ንብረት ለማስተላለፍ የአገልግሎት ክፍያ ግምት አግኝቶ ግብይቱን ይፈርማል፣ ግን አያስገባውም፦

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` ሚስጥራዊ ኖቶችን ወደ ይፋዊው ቀሪ ሒሳብ እንዴት መመለስ እንደሚቻል ያሳያል።

## ሌሎች ባህሪያት {#other-features}

SDK በተጨማሪም በሌላ ወገን የሚሸፈኑ የአገልግሎት ክፍያዎችን፣ ባለብዙ ፊርማ የውሳኔ ሐሳቦችን፣ የውል ጥሪዎችንና እይታዎችን፣ የመዝገብ አሳሹን ስብስቦችና ዥረቶች፣ ተለዋጭ ስሞችን፣ የሙከራ መረቡን የቶከን ማከፋፈያ፣ የSora VPN አገልግሎትን፣ የSoraFS ተዓማኒነት ደረጃንና በብርሃን የሚነበብ QR በመጠቀም ማስተላለፍን ይደግፋል።

ለ[Kaigi](/am/guide/tutorials/kaigi.md) የሚሰጠው ድጋፍ በጥሪ መዝገቦች፣ በተቀማጮችና በአጠቃቀም ላይ በሚመሠረቱ የይገባኛል ጥያቄዎች የተወሰነ ነው። የC# SDK የጥሪ ድምፅንና ቪዲዮን አይመሰጥርም፣ ምስጠራቸውንም አይፈታም።

የእያንዳንዱን ሞጁል API ለማወቅ [የC# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) ይመልከቱ።
