---
translation_locale: he
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# ו-.NET {#c-and-net}

[ביצוע ההעברה](/he/guide/tutorials/index.md#run-the-transfer)

ה-SDK של C# מחבר יישומי .NET אל Torii. השתמשו בו כדי לקרוא את מצב ספר החשבונות, לבנות עסקאות ולחתום עליהן, להמתין לסופיות ולהזרים אירועים. קוד המקור נמצא בתיקייה `csharp/` של מאגר Iroha.

הוא מיועד ל-.NET 10 וחותם במפתחות Ed25519 בלבד. לחשבון עם סוג מפתח אחר, השתמשו ב-SDK של [Rust](/he/guide/tutorials/rust.md) או של [JavaScript](/he/guide/tutorials/javascript.md).

## התקנה {#install}

תזדקקו ל-.NET 10 SDK. הקובץ `csharp/global.json` קובע את הגרסה שבה המאגר נבנה. שכפלו את המאגר באותה גרסת קוד כמו הצומת שלכם, ואז בנו את ה-SDK:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

הוסיפו ביישום שלכם הפניה לפרויקט:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### ספריית native {#native-library}

ה-SDK מקודד עסקאות רגילות וחותם עליהן בקוד מנוהל. תכונות אחדות קוראות במקום זאת לספריית ה-native `connect_norito_bridge`:

- יצירת מזהה חשבון ממפתח ציבורי
- קידוד שמות, כגון שמות דומיינים ומפתחות מטא-נתונים
- פונקציות פרטיות, שטרות חסויים והוכחות Kaigi

בנו את הספרייה עם ערכת הכלים הקבועה של Rust מתוך תיקיית השורש של המאגר:

```bash
cargo build --locked --release -p connect_norito_bridge
```

אחר כך העתיקו אותה מ-`target/release` אל התיקייה של קובצי ה-assembly של היישום, או הוסיפו את התיקייה הזאת לנתיב חיפוש הספריות של המערכת:

| מערכת | קובץ |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

הספרייה חייבת לבוא מאותה גרסת קוד כמו ה-SDK. בלעדיה התכונות שלמעלה נכשלות עם שגיאה שנוקבת בשם הספרייה החסרה.

## התחברות {#connect}

הדוגמאות קוראות את משתני הסביבה מתוך [הכנת רשת מקומית](/he/guide/tutorials/index.md#prepare-a-local-network).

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

`client.Torii` מרכז את קריאות ה-HTTP. `client.Ledger` בונה עסקאות, חותם עליהן ושולח אותן. פרטי האימות חותמים על הבקשות שדורשות חתימת חשבון, כגון אומדן עמלה.

`ToI105()` כותב את מזהה החשבון עבור קידומת הכתובת של ברירת המחדל, 753. לרשת הבדיקות Taira, קראו ל-`ToI105(AccountAddress.TestChainDiscriminant)`, שמשתמש בקידומת 369. `AccountAddress` נמצא במרחב השמות `Hyperledger.Iroha.Address`.

כדי ליצור מפתח חדש, קראו ל-`Ed25519KeyPair.Generate()` ושמרו את התוצאה של `ExportPrivateKeySeed()` במאגר סודות. בסיום, שחררו את זוג המפתחות באמצעות Dispose; כך נמחק העותק שלו של ערך הזרע.

## קריאה {#read}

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

`EnumerateAsync` מבקש את העמוד הבא כשהלולאה מגיעה אליו. השתמשו ב-`GetPageAsync` כדי לקרוא עמוד אחד בעצמכם; הוא מחזיר `Items`, `NextCursor` ו-`Total`. אותו סוג שאילתה עובד לכל אוסף:

| מאפיין או שיטה | שורות |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | אובייקטים רשומים |
| `AccountAssets(id)`, `AssetHolders(id)` | יתרות של חשבון אחד, או של נכס אחד |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | היסטוריה שאושרה סופית, מן החדש לישן |
| `AccountPermissions(id)` | הרשאות של חשבון אחד |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | הסכמים פיננסיים |
| `ContractActivity`, `ContractEvents` | קריאות לחוזים ואירועים שלהם |

מסנן נבנה משם של שדה:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

לבדיקה שאינה דורשת פרטי אימות, השתמשו ב-`client.Torii.GetHealthAsync()`.

## שליחה ואישור {#submit-and-confirm}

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

`FeePaymentIntent.Authority` קובע שהחשבון החותם משלם את העמלה. המגבלות הריקות הן טיוטה. `QuoteAndSignAsync` מבקש מ-Torii את העמלה המדויקת של המטען הזה, מכניס לתוכו את המגבלות שהתקבלו וחותם. הרשת לעולם אינה גובה יותר מן המגבלות החתומות.

`SubmitAndWaitAsync` בודק שוב ושוב עד שהעסקה מגיעה למצב `Applied`. כברירת מחדל הוא בודק פעם בשנייה במשך 30 שניות. שמרו את הגיבוב לפני השליחה, כדי שתוכלו לבדוק את התוצאה אחרי פסק זמן:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` מבצע את כל שלושת השלבים בקריאה אחת. תוקף העסקה פג 100 שניות אחרי יצירתה, אלא אם קוראים ל-`SetTimeToLiveMilliseconds`.

לבונה העסקאות יש שיטות עם טיפוסים לפעולות האלה:

- העברה של נכס, דומיין, הגדרת נכס או NFT
- הנפקה ושריפה של נכס
- הגדרה והסרה של מטא-נתונים בחשבונות, בדומיינים, בהגדרות נכסים, בנכסים, ב-NFT ובטריגרים
- הפעלת טריגר ושינוי מספר החזרות שלו
- קריאה לחוזה חכם, באמצעות `AddContractCall`
- ביטול נעילת נכס, שינוי של הצבעת ממשל רגילה וניהול של הזמנות שכפול ב-SoraFS

אין לו שיטה עם טיפוסים לרישום של דומיין, חשבון או הגדרת נכס. לשם כך השתמשו ב-[CLI](/he/get-started/operate-iroha-via-cli.md) או ב-SDK אחר.

## הזרמת אירועים {#stream-events}

::: warning
הזרם פועל בזמן אמת בלבד. הוא אינו שולח שוב אירועים שקרו לפני שנפתח, ולכן פתחו אותו לפני השליחה, ואחרי התחברות מחדש קראו את הסטטוס או את היסטוריית העסקאות. אירוע מספר לכם מה ראה צומת אחד; כדי לקבוע אם תשלום הצליח, השתמשו ב-`SubmitAndWaitAsync`.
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

`StreamEventsAsync` מחזיר אירועים מכל הסוגים, ו-`StreamProofEventsAsync` מחזיר אירועים של אימות הוכחות.

## טיפול בשגיאות {#handle-errors}

| חריגה | משמעות |
| --- | --- |
| `ToriiApiException` | Torii דחה את הבקשה. קראו את `StatusCode`, `Code`, `Message` ו-`RejectCode`. |
| `ListQueryException`, `FilterSyntaxException` | השאילתה אינה תקינה. ה-SDK לא שלח אותה. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | ה-SDK והצומת באים מגרסאות קוד שונות. |
| `ToriiStreamException` | זרם האירועים הסתיים בשגיאה. |
| `InvalidOperationException` בהמתנה | העסקה הסתיימה בתור `Rejected` או `Expired`. |
| `TimeoutException` בהמתנה | התוצאה אינה ידועה. בדקו לפי הגיבוב; אל תשלחו עסקה חדשה. |

## הרצת הדוגמה {#run-the-sample}

המאגר מכיל דוגמה ליישום מסוף. היא קוראת מן הצומת, ואחר כך מחשבת אומדן להעברה וחותמת עליה, אבל אינה שולחת אותה:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` מראה איך להחזיר שטרות חסויים ליתרה הציבורית.

## תכונות נוספות {#other-features}

ה-SDK כולל גם עמלות ממומנות, הצעות מרובות חתימות, קריאות לחוזים ופונקציות קריאה, האוספים והזרמים של הסייר, כינויים, הברז של רשת הבדיקות, Sora VPN, מוניטין ב-SoraFS והעברה אופטית ב-QR.

התמיכה ב-[Kaigi](/he/guide/tutorials/kaigi.md) מוגבלת לרשומות של שיחות, להפקדות ולדרישות תשלום על שימוש. ה-SDK של C# אינו מצפין ואינו מפענח את האודיו והווידאו של השיחה.

ה-API של כל מודול מתואר ב-[README של ה-SDK של C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md).
