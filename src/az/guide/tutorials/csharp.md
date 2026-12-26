---
translation_locale: az
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# və .NET {#c-and-net}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

C# SDK-sı .NET tətbiqlərini Torii-yə qoşur. Ondan reyestrin vəziyyətini oxumaq, tranzaksiyaları qurmaq və imzalamaq, yekunluğu gözləmək və hadisələri axınla oxumaq üçün istifadə edin. Mənbə kodu Iroha repozitoriyasının `csharp/` qovluğundadır.

O, .NET 10 üçün nəzərdə tutulub və yalnız Ed25519 açarları ilə imzalayır. Açar növü başqa olan hesab üçün [Rust](/az/guide/tutorials/rust.md) və ya [JavaScript](/az/guide/tutorials/javascript.md) SDK-sından istifadə edin.

## Quraşdırma {#install}

Sizə .NET 10 SDK-sı lazımdır. `csharp/global.json` repozitoriyanın yığıldığı versiyanı bərkidir. Repozitoriyanı qovşağınızla eyni reviziyada klonlayın, sonra SDK-nı yığın:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Tətbiqinizdən layihəyə istinad əlavə edin:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Nativ kitabxana {#native-library}

SDK adi tranzaksiyaları idarə olunan kodda kodlaşdırır və imzalayır. Bəzi funksiyalar isə bunun əvəzinə nativ `connect_norito_bridge` kitabxanasını çağırır:

- açıq açardan hesab ID-si yaratmaq
- domen adları və metaməlumat açarları kimi adları kodlaşdırmaq
- məxfilik funksiyaları, konfidensial qeydlər və Kaigi sübutları

Kitabxananı repozitoriyanın kök qovluğundan bərkidilmiş Rust alətlər dəsti ilə yığın:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Sonra onu `target/release` qovluğundan tətbiqinizin assembly fayllarının yanına kopyalayın və ya həmin qovluğu sistemin kitabxana axtarış yoluna əlavə edin:

| Sistem | Fayl |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

Kitabxana SDK ilə eyni mənbə reviziyasından olmalıdır. Onsuz yuxarıdakı funksiyalar çatışmayan kitabxananın adını göstərən xəta ilə dayanır.

## Qoşulma {#connect}

Nümunələr mühit dəyişənlərini [Lokal şəbəkənin hazırlanması](/az/guide/tutorials/index.md#prepare-a-local-network) bölməsindən oxuyur.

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

`client.Torii` HTTP çağırışlarını ehtiva edir. `client.Ledger` tranzaksiyaları qurur, imzalayır və göndərir. Giriş məlumatları komissiya təxmini kimi hesab imzası tələb edən sorğuları imzalayır.

`ToI105()` hesab ID-sini standart 753 ünvan prefiksi ilə yazır. Taira test şəbəkəsi üçün `ToI105(AccountAddress.TestChainDiscriminant)` çağırışından istifadə edin; bu çağırış 369 prefiksini tətbiq edir. `AccountAddress` sinfi `Hyperledger.Iroha.Address` ad məkanındadır.

Yeni açar yaratmaq üçün `Ed25519KeyPair.Generate()` çağırın və `ExportPrivateKeySeed()` nəticəsini məxfi dəyərlər anbarında saxlayın. İşi bitirəndə açar cütü obyektini azad edin; bu, onun saxladığı ilkin dəyər (seed) nüsxəsini təmizləyir.

## Oxuma {#read}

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

`EnumerateAsync` dövr növbəti səhifəyə çatanda onu istəyir. Bir səhifəni özünüz oxumaq üçün `GetPageAsync` metodundan istifadə edin; o, `Items`, `NextCursor` və `Total` qaytarır. Eyni sorğu növü bütün kolleksiyalar üçün işləyir:

| Xassə və ya metod | Sətirlər |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | qeydiyyatdan keçmiş obyektlər |
| `AccountAssets(id)`, `AssetHolders(id)` | bir hesabın və ya bir aktivin balansları |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | təsdiqlənmiş tarixçə, əvvəlcə ən yenilər |
| `AccountPermissions(id)` | bir hesabın icazələri |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | maliyyə razılaşmaları |
| `ContractActivity`, `ContractEvents` | müqavilə çağırışları və hadisələri |

Filtr sahə adından qurulur:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Giriş məlumatları tələb etməyən yoxlama üçün `client.Torii.GetHealthAsync()` metodundan istifadə edin.

## Göndərmə və nəticənin yoxlanması {#submit-and-confirm}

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

`FeePaymentIntent.Authority` komissiyanın imzalayan hesab tərəfindən ödənildiyini bildirir. Boş limitlər qaralamadır. `QuoteAndSignAsync` Torii-dən bu məzmun üçün dəqiq komissiyanı soruşur, qaytarılan limitləri məzmuna yazır və imzalayır. Şəbəkə heç vaxt imzalanmış limitlərdən artıq tutmur.

`SubmitAndWaitAsync` tranzaksiya `Applied` olana qədər statusu təkrar-təkrar yoxlayır. O, standart olaraq 30 saniyə ərzində saniyədə bir dəfə yoxlayır. Vaxt aşımından sonra nəticəni yoxlaya bilmək üçün göndərməzdən əvvəl heşi yadda saxlayın:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` hər üç addımı bir çağırışda yerinə yetirir. `SetTimeToLiveMilliseconds` çağırmasanız, tranzaksiyanın vaxtı yaradılmasından 100 saniyə sonra bitir.

Tranzaksiya qurucusunda bu əməliyyatlar üçün tipləşdirilmiş metodlar var:

- aktivi, domeni, aktiv tərifini və ya NFT-ni köçürmək
- aktivi emissiya etmək və məhv etmək
- hesabların, domenlərin, aktiv təriflərinin, aktivlərin, triggerlərin və NFT üçün metaməlumatı təyin etmək və silmək
- triggeri icra etmək və təkrar sayını dəyişmək
- `AddContractCall` ilə smart müqaviləni çağırmaq
- aktiv kilidini ləğv etmək, adi idarəetmə səsini dəyişmək və SoraFS replikasiya sifarişlərini idarə etmək

Onda domeni, hesabı və ya aktiv tərifini qeydiyyatdan keçirmək üçün tipləşdirilmiş metod yoxdur. Bunlar üçün [CLI-dən](/az/get-started/operate-iroha-via-cli.md) və ya başqa SDK-dan istifadə edin.

## Hadisələrin axınla oxunması {#stream-events}

::: warning
Axın yalnız canlıdır. O, açılmazdan əvvəl baş vermiş hadisələri təkrar göndərmir, ona görə də onu tranzaksiyanı göndərməzdən əvvəl açın, yenidən qoşulduqdan sonra isə statusu və ya tranzaksiya tarixçəsini oxuyun. Hadisə bir qovşağın nə gördüyünü bildirir; ödənişin uğurlu olub-olmadığına qərar vermək üçün `SubmitAndWaitAsync` metodundan istifadə edin.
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

`StreamEventsAsync` bütün hadisə növlərini, `StreamProofEventsAsync` isə sübutların yoxlanması hadisələrini qaytarır.

## Xətaların emalı {#handle-errors}

| İstisna | Mənası |
| --- | --- |
| `ToriiApiException` | Torii sorğunu rədd edib. `StatusCode`, `Code`, `Message` və `RejectCode` dəyərlərini oxuyun. |
| `ListQueryException`, `FilterSyntaxException` | Sorğu yanlışdır. SDK onu göndərməyib. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK və qovşaq fərqli reviziyalardandır. |
| `ToriiStreamException` | Hadisə axını xəta ilə bitib. |
| Gözləmə zamanı `InvalidOperationException` | Tranzaksiya `Rejected` və ya `Expired` ilə bitib. |
| Gözləmə zamanı `TimeoutException` | Nəticə məlum deyil. Heşi yoxlayın; yeni tranzaksiya göndərməyin. |

## Nümunə proqramın işə salınması {#run-the-sample}

Repozitoriyada konsol nümunəsi var. O, qovşaqdan oxuyur, sonra köçürmənin komissiyasını təxmin edir və köçürməni imzalayır, lakin göndərmir:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` konfidensial qeydlərin necə açıq balansa çevrildiyini göstərir.

## Digər imkanlar {#other-features}

SDK sponsorun ödədiyi komissiyaları, çoximzalı təklifləri, müqavilə çağırışlarını və oxuma funksiyalarını, eksplorer kolleksiyalarını və axınlarını, ləqəbləri, test şəbəkəsinin faucet xidmətini, Sora VPN-ni, SoraFS reputasiyasını və optik QR köçürməsini də əhatə edir.

[Kaigi](/az/guide/tutorials/kaigi.md) dəstəyi zəng qeydləri, depozitlər və istifadə tələbləri ilə məhdudlaşır. C# SDK-sı zəngin audio və videosunu şifrələmir və deşifrə etmir.

Hər modulun API-si üçün [C# SDK README faylına](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) baxın.
