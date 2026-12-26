---
translation_locale: uz
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# va .NET {#c-and-net}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

C# SDK to‘plami .NET ilovalarini Torii xizmatiga ulaydi. Undan reyestr holatini o‘qish, tranzaksiyalarni tuzish va imzolash, yakuniylikni kutish hamda hodisalar oqimini o‘qish uchun foydalaning. Manba kodi Iroha repozitoriysining `csharp/` katalogida joylashgan.

U .NET 10 uchun mo‘ljallangan va faqat Ed25519 kalitlari bilan imzolaydi. Kalit turi boshqa bo‘lgan hisob uchun [Rust](/uz/guide/tutorials/rust.md) yoki [JavaScript](/uz/guide/tutorials/javascript.md) SDK to‘plamidan foydalaning.

## O‘rnatish {#install}

Sizga .NET 10 SDK kerak. Repozitoriy qaysi versiya bilan yig‘ilishi `csharp/global.json` faylida qat’iy belgilangan. Repozitoriyni tuguningiz bilan bir xil reviziyada klonlang, so‘ngra SDK to‘plamini yig‘ing:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Ilovangizdan loyihaga havola qo‘shing:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Nativ kutubxona {#native-library}

SDK oddiy tranzaksiyalarni boshqariladigan kodda kodlaydi va imzolaydi. Ayrim funksiyalar esa nativ `connect_norito_bridge` kutubxonasini chaqiradi:

- ochiq kalitdan hisob identifikatorini yaratish
- domen nomlari va metama’lumot kalitlari kabi nomlarni kodlash
- maxfiylik funksiyalari, maxfiy yozuvlar va Kaigi isbotlari

Kutubxonani repozitoriy ildizidan versiyasi qat’iy belgilangan Rust vositalar to‘plami bilan yig‘ing:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Keyin uni `target/release` katalogidan ilovangiz yig‘malari yoniga nusxalang yoki shu katalogni tizimning kutubxonalarni qidirish yo‘liga qo‘shing:

| Tizim | Fayl |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

Kutubxona SDK bilan bir xil manba kodi reviziyasidan olinishi shart. Usiz yuqoridagi funksiyalar yetishmayotgan kutubxona nomi ko‘rsatilgan xato bilan tugaydi.

## Ulanish {#connect}

Misollar [Mahalliy tarmoqni tayyorlash](/uz/guide/tutorials/index.md#prepare-a-local-network) bo‘limidagi muhit o‘zgaruvchilarini o‘qiydi.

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

`client.Torii` obyektida HTTP chaqiruvlari joylashgan. `client.Ledger` tranzaksiyalarni tuzadi, imzolaydi va yuboradi. Hisobga kirish ma’lumotlari hisob imzosini talab qiladigan so‘rovlarni, masalan, komissiya smetasini imzolaydi.

`ToI105()` hisob identifikatorini standart manzil prefiksi, ya’ni 753 bilan yozadi. Taira sinov tarmog‘i uchun `ToI105(AccountAddress.TestChainDiscriminant)` ni chaqiring; u 369 prefiksidan foydalanadi. `AccountAddress` turi `Hyperledger.Iroha.Address` nomlar fazosida joylashgan.

Yangi kalit yaratish uchun `Ed25519KeyPair.Generate()` ni chaqiring va `ExportPrivateKeySeed()` natijasini sirlar omborida saqlang. Ish tugagach, kalitlar jufti obyektini yo‘q qiling (Dispose): shunda undagi boshlang‘ich qiymat nusxasi tozalanadi.

## O‘qish {#read}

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

`EnumerateAsync` sikl keyingi sahifaga yetganda uni so‘raydi. Bitta sahifani o‘zingiz o‘qish uchun `GetPageAsync` dan foydalaning; u `Items`, `NextCursor` va `Total` ni qaytaradi. Bir xil so‘rov turi har bir to‘plam uchun ishlaydi:

| Xossa yoki metod | Qatorlar |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | ro‘yxatdan o‘tkazilgan obyektlar |
| `AccountAssets(id)`, `AssetHolders(id)` | bitta hisob yoki bitta aktiv balanslari |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | yakunlangan tarix, eng yangisi birinchi |
| `AccountPermissions(id)` | bitta hisobning ruxsatlari |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | moliyaviy kelishuvlar |
| `ContractActivity`, `ContractEvents` | shartnoma chaqiruvlari va hodisalari |

Filtr maydon nomidan tuziladi:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Hisobga kirish ma’lumotlarini talab qilmaydigan tekshiruv uchun `client.Torii.GetHealthAsync()` dan foydalaning.

## Yuborish va tasdiqlash {#submit-and-confirm}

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

`FeePaymentIntent.Authority` komissiyani imzolovchi hisob to‘lashini bildiradi. Bo‘sh cheklovlar — qoralama. `QuoteAndSignAsync` Torii xizmatidan aynan shu foydali yukning aniq komissiyasini so‘raydi, qaytgan cheklovlarni unga joylaydi va imzolaydi. Tarmoq hech qachon imzolangan cheklovlardan ortiq undirmaydi.

`SubmitAndWaitAsync` tranzaksiya `Applied` holatiga o‘tguncha uni so‘rab turadi. Standart holatda u 30 soniya davomida soniyada bir marta so‘raydi. Taym-autdan keyin natijani tekshira olish uchun yuborishdan oldin xeshni saqlab qo‘ying:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` uchala bosqichni bitta chaqiruvda bajaradi. `SetTimeToLiveMilliseconds` chaqirilmasa, tranzaksiya muddati yaratilganidan 100 soniya o‘tgach tugaydi.

Tranzaksiya tuzuvchisida quyidagi amallar uchun tiplangan metodlar bor:

- aktiv, domen, aktiv ta’rifi yoki NFT o‘tkazish
- aktivni zarb qilish va yo‘q qilish
- hisoblar, domenlar, aktiv ta’riflari, aktivlar, NFT tokenlari va triggerlar metama’lumotlarini belgilash hamda olib tashlash
- triggerni bajarish va uning takrorlanish sonini o‘zgartirish
- `AddContractCall` bilan aqlli shartnomani chaqirish
- aktiv qulfini bekor qilish, ochiq boshqaruv ovozini o‘zgartirish va SoraFS replikatsiya buyurtmalarini boshqarish

Unda domen, hisob yoki aktiv ta’rifini ro‘yxatdan o‘tkazish uchun tiplangan metod yo‘q. Bular uchun [CLI](/uz/get-started/operate-iroha-via-cli.md) yoki boshqa SDK to‘plamidan foydalaning.

## Hodisalar oqimini o‘qish {#stream-events}

::: warning
Oqim faqat jonli uzatiladi. U ochilishidan oldin yuz bergan hodisalarni qayta yubormaydi, shuning uchun uni tranzaksiyani yuborishdan oldin oching, qayta ulangandan keyin esa holatni yoki tranzaksiyalar tarixini o‘qing. Hodisa bitta tugun nimani ko‘rganini bildiradi; to‘lov muvaffaqiyatli o‘tganini aniqlash uchun `SubmitAndWaitAsync` dan foydalaning.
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

`StreamEventsAsync` barcha hodisa turlarini, `StreamProofEventsAsync` esa isbotni tekshirish hodisalarini qaytaradi.

## Xatolarni qayta ishlash {#handle-errors}

| Istisno | Ma’nosi |
| --- | --- |
| `ToriiApiException` | Torii so‘rovni rad etdi. `StatusCode`, `Code`, `Message` va `RejectCode` ni o‘qing. |
| `ListQueryException`, `FilterSyntaxException` | So‘rov yaroqsiz. SDK uni yubormadi. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK va tugun turli reviziyalardan olingan. |
| `ToriiStreamException` | Hodisalar oqimi xato bilan tugadi. |
| Kutish paytidagi `InvalidOperationException` | Tranzaksiya `Rejected` yoki `Expired` holatida tugadi. |
| Kutish paytidagi `TimeoutException` | Natija noma’lum. Xeshni tekshiring; yangi tranzaksiya yubormang. |

## Namunani ishga tushirish {#run-the-sample}

Repozitoriyda konsol namunasi bor. U tugundan ma’lumot o‘qiydi, keyin o‘tkazma komissiyasini oldindan hisoblaydi va uni imzolaydi, lekin yubormaydi:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` maxfiy yozuvlarni qanday qaytarib almashtirishni ko‘rsatadi.

## Boshqa imkoniyatlar {#other-features}

SDK homiy to‘laydigan komissiyalar, ko‘p imzoli takliflar, shartnoma chaqiruvlari va ko‘rish funksiyalari, eksplorer to‘plamlari va oqimlari, taxalluslar, sinov tarmog‘i krani, Sora VPN, SoraFS obro‘si va optik QR uzatishni ham qamrab oladi.

[Kaigi](/uz/guide/tutorials/kaigi.md) imkoniyatlari qo‘ng‘iroq yozuvlari, depozitlar va foydalanish uchun to‘lov talablari bilan cheklangan. C# SDK qo‘ng‘iroqning audio va videosini shifrlamaydi va shifrini ochmaydi.

Har bir modul API interfeysi uchun [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) fayliga qarang.
