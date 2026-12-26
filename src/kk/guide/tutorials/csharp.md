---
translation_locale: kk
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# және .NET {#c-and-net}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

C# SDK .NET қолданбаларын Torii қызметіне қосады. Оны тізілім күйін оқу, транзакцияларды құрастыру және оларға қол қою, түпкіліктілікті күту және оқиғаларды ағынмен алу үшін пайдаланыңыз. Бастапқы коды Iroha репозиторийінің `csharp/` каталогында орналасқан.

Ол .NET 10 нұсқасына арналған және тек Ed25519 кілттерімен қол қояды. Кілтінің түрі басқа аккаунт үшін [Rust](/kk/guide/tutorials/rust.md) немесе [JavaScript](/kk/guide/tutorials/javascript.md) SDK құралын пайдаланыңыз.

## Орнату {#install}

Сізге .NET 10 SDK қажет. `csharp/global.json` файлы репозиторий құрастырылатын нұсқаны бекітеді. Репозиторийді түйініңізбен бірдей ревизияда клондап, содан кейін SDK құралын құрастырыңыз:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Қолданбаңыздан жобаға сілтеме қосыңыз:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Нативті кітапхана {#native-library}

SDK қарапайым транзакцияларды басқарылатын кодта кодтайды және оларға сонда қол қояды. Кейбір мүмкіндіктер оның орнына нативті `connect_norito_bridge` кітапханасын шақырады:

- ашық кілттен аккаунт ID-ін жасау
- домен атаулары мен метадерек кілттері сияқты атауларды кодтау
- құпиялық функциялары, құпия ноталар және Kaigi дәлелдемелері

Кітапхананы репозиторийдің түбірінен, нұсқасы бекітілген Rust құралдар жинағымен құрастырыңыз:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Содан кейін оны `target/release` каталогынан қолданбаңыздың жинақтарының (assembly) қасына көшіріңіз немесе сол каталогты жүйенің кітапхана іздеу жолына қосыңыз:

| Жүйе | Файл |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

Кітапхана SDK-мен бірдей бастапқы код ревизиясынан алынуы тиіс. Онсыз жоғарыдағы мүмкіндіктер жетіспейтін кітапхананы атап көрсететін қатемен аяқталады.

## Қосылу {#connect}

Мысалдар орта айнымалыларын [Жергілікті желіні дайындау](/kk/guide/tutorials/index.md#prepare-a-local-network) бөлімінен оқиды.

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

`client.Torii` ішінде HTTP шақырулары бар. `client.Ledger` транзакцияларды құрастырады, оларға қол қояды және жібереді. Тіркелгі деректері комиссияның алдын ала есебі сияқты аккаунт қолтаңбасын қажет ететін сұраныстарға қол қояды.

`ToI105()` аккаунт ID-ін әдепкі мекенжай префиксімен, яғни 753 мәнімен жазады. Taira сынақ желісі үшін `ToI105(AccountAddress.TestChainDiscriminant)` әдісін шақырыңыз; ол 369 префиксін пайдаланады. `AccountAddress` түрі `Hyperledger.Iroha.Address` атаулар кеңістігінде орналасқан.

Жаңа кілт жасау үшін `Ed25519KeyPair.Generate()` әдісін шақырып, `ExportPrivateKeySeed()` нәтижесін құпия деректер қоймасында сақтаңыз. Жұмыс аяқталғанда кілттер жұбын Dispose арқылы босатыңыз; бұл оның сид көшірмесін тазалайды.

## Оқу {#read}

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

`EnumerateAsync` цикл келесі бетке жеткенде сол бетті сұратады. Бір бетті өзіңіз оқу үшін `GetPageAsync` әдісін пайдаланыңыз; ол `Items`, `NextCursor` және `Total` мәндерін қайтарады. Бірдей сұрау түрі барлық жинақпен жұмыс істейді:

| Қасиет немесе әдіс | Жолдары |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | тіркелген нысандар |
| `AccountAssets(id)`, `AssetHolders(id)` | бір аккаунттың немесе бір активтің баланстары |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | бекітілген тарих, ең жаңасы бірінші |
| `AccountPermissions(id)` | бір аккаунттың рұқсаттары |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | қаржылық келісімдер |
| `ContractActivity`, `ContractEvents` | келісімшарт шақырулары мен оқиғалары |

Сүзгі өріс атауынан құрылады:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Тіркелгі деректерін қажет етпейтін тексеру үшін `client.Torii.GetHealthAsync()` әдісін пайдаланыңыз.

## Жіберу және растау {#submit-and-confirm}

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

`FeePaymentIntent.Authority` комиссияны қол қоятын аккаунт төлейтінін білдіреді. Бос шектеулер — нобай ғана. `QuoteAndSignAsync` дәл осы мазмұнның нақты комиссиясын Torii-ден сұрап, қайтарылған шектеулерді мазмұнға енгізеді және қол қояды. Желі қол қойылған шектеулерден артық комиссияны ешқашан алмайды.

`SubmitAndWaitAsync` транзакция `Applied` болғанға дейін мәртебені сұрап тұрады. Әдепкі бойынша ол 30 секунд бойы секундына бір рет сұрайды. Тайм-ауттан кейін нәтижені тексере алу үшін хэшті жібермес бұрын сақтап қойыңыз:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` үш қадамның бәрін бір шақыруда орындайды. `SetTimeToLiveMilliseconds` шақырылмаса, транзакцияның мерзімі жасалғаннан кейін 100 секундтан соң өтеді.

Транзакция құрастырушысында мына әрекеттерге арналған типтелген әдістер бар:

- активті, доменді, актив анықтамасын немесе NFT аудару
- активті эмиссиялау және жою
- аккаунттардың, домендердің, актив анықтамаларының, активтердің, NFT нысандарының және триггерлердің метадеректерін орнату және алып тастау
- триггерді орындау және оның қайталану санын өзгерту
- `AddContractCall` арқылы смарт-келісімшартты шақыру
- актив құлпының күшін жою, басқарудағы ашық дауысты өзгерту және SoraFS репликация тапсырыстарын басқару

Онда доменді, аккаунтты немесе актив анықтамасын тіркейтін типтелген әдіс жоқ. Олар үшін [CLI](/kk/get-started/operate-iroha-via-cli.md) құралын немесе басқа SDK пайдаланыңыз.

## Оқиғаларды ағынмен алу {#stream-events}

::: warning
Ағын тек нақты уақытта жұмыс істейді. Ол ашылғанға дейін болған оқиғаларды қайта жібермейді, сондықтан ағынды транзакцияны жібермес бұрын ашыңыз, ал қайта қосылған соң мәртебені немесе транзакциялар тарихын оқыңыз. Оқиға бір түйіннің не көргенін ғана білдіреді; төлемнің сәтті өткенін анықтау үшін `SubmitAndWaitAsync` әдісін пайдаланыңыз.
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

`StreamEventsAsync` оқиғалардың барлық түрін, ал `StreamProofEventsAsync` дәлелдемені тексеру оқиғаларын қайтарады.

## Қателерді өңдеу {#handle-errors}

| Ерекше жағдай | Мағынасы |
| --- | --- |
| `ToriiApiException` | Torii сұранысты қабылдамады. `StatusCode`, `Code`, `Message` және `RejectCode` мәндерін оқыңыз. |
| `ListQueryException`, `FilterSyntaxException` | Сұрау жарамсыз. SDK оны жіберген жоқ. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK мен түйін әртүрлі ревизиялардан алынған. |
| `ToriiStreamException` | Оқиға ағыны қатемен аяқталды. |
| Күту кезіндегі `InvalidOperationException` | Транзакция `Rejected` немесе `Expired` мәртебесімен аяқталды. |
| Күту кезіндегі `TimeoutException` | Нәтиже белгісіз. Хэшті тексеріңіз; жаңа транзакция жібермеңіз. |

## Үлгіні іске қосу {#run-the-sample}

Репозиторийде консольдік үлгі бар. Ол түйіннен деректер оқиды, содан кейін аударымның комиссиясын алдын ала есептеп, оған қол қояды, бірақ оны жібермейді:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` құпия ноталарды жалпыға ашық балансқа қайтару жолын көрсетеді.

## Басқа мүмкіндіктер {#other-features}

SDK сондай-ақ демеуші төлейтін комиссияларды, көп қолтаңбалы ұсыныстарды, келісімшарт шақырулары мен оқу функцияларын, блокчейн шолғышының жинақтары мен ағындарын, бүркеншік аттарды, сынақ желісінің faucet қызметін, Sora VPN-ді, SoraFS беделін және оптикалық QR арқылы аударуды қамтиды.

[Kaigi](/kk/guide/tutorials/kaigi.md) қолдауы қоңырау жазбаларымен, депозиттермен және пайдалану өтінімдерімен шектеледі. C# SDK қоңыраудың аудиосы мен бейнесін шифрламайды және шифрын ашпайды.

Әр модульдің API сипаттамасын [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) файлынан қараңыз.
