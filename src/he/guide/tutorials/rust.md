---
translation_locale: he
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[ביצוע ההעברה](/he/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

ה-SDK של Rust הוא ה-crate `iroha`. הוא משתמש באותם טיפוסי נתונים כמו הצומת עצמו. השתמשו בו כדי לקרוא את מצב ספר החשבונות, לבנות עסקאות ולחתום עליהן, להמתין לסופיות ולהזרים אירועים מיישום Rust.

## מה מקבלים {#what-you-get}

מאגר המקור חושף כרגע:

- ה-crate `iroha`, לקוח Rust שכולל לקוח אסינכרוני ולקוח חוסם
- ה-CLI `iroha`, יישום שלם שבנוי על ה-crate הזה
- את ה-crates המשותפים של מודל הנתונים, הקריפטוגרפיה ו-Norito שבהם משתמשת שכבת ה-SDK

## נקודת התחלה מומלצת {#recommended-starting-point}

שכפלו את ה-workspace, עברו לקומיט שהרשת שלכם מריצה ובנו את ה-CLI. המאגר קובע את ערכת הכלים של Rust ב-`rust-toolchain.toml`:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

אחר כך [הכינו רשת מקומית](/he/guide/tutorials/index.md#prepare-a-local-network) והציגו את רשימת הדומיינים שלה עם תצורת הלקוח שנוצרה:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## ניסוי Taira בקריאה בלבד {#try-taira-read-only}

מאותו עותק של ה-workspace, נסו את כלי האבחון ל-Taira הציבורית:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

לבדיקות ברמת נקודת הקצה, השתמשו ישירות ב-JSON API של Torii:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

לאחר שיצרתם את `taira.client.toml`, אותו קובץ בינארי יכול לצרף חשבון ולממן אותו באמצעות `iroha taira account`, ולשלוח פקודות חתומות רגילות לספר החשבונות מול Taira. הפרידו אותן מבדיקות יחידה רגילות, משום שהן דורשות חשבון שמומן מה־faucet וזמינות של רשת הבדיקה החיה.

## שימוש ב-crate הלקוח של Rust {#using-the-rust-client-crate}

קבעו את גרסת הקוד של Iroha ב-Git לזו שהרשת שלכם משתמשת בה:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

לעותק מקומי של קוד המקור, השתמשו ב-`iroha = { path = "/path/to/iroha/crates/iroha" }`.

הדוגמאות שלהלן משתמשות בלקוח החוסם שב-`iroha::blocking`. ביישום אסינכרוני, השתמשו ב-`iroha::client::Client::builder(config).build()?` והוסיפו `.await` לקריאות הרשת. הלקוח החוסם מחזיר שגיאה כשקוראים לו בתוך סביבת ריצה אסינכרונית.

### התחברות {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

קובץ התצורה מציין את כתובת ה-URL של Torii, את מזהה הרשת ואת החשבון עם המפתח הפרטי שלו. הלקוח חותם על כל עסקה במפתח הזה.

כדי ליצור מזהה חשבון למפתח חדש:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` יוצרת מפתח ML-DSA-65.

### קריאה {#read}

```rust
use iroha::{
    collections::{Collection, ListQuery, field},
    data_model::prelude::AssetDefinitionId,
};

let me = client.client().account().clone();
let xor: AssetDefinitionId = "6TEAJqbb8oEPmLncoNiMRbLEK6tw".parse()?;

let query = ListQuery::new()
    .filter(field("asset").eq(xor.to_string()))
    .limit(10);
for balance in client.list(Collection::AccountAssets(me.clone()), query) {
    println!("{:?}", balance?.get("quantity"));
}
```

`list` מבקשת את העמוד הבא כשהלולאה מגיעה אליו. `list_page` קוראת עמוד אחד. `Collection` נותן שם לכל רשימה, כגון `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` ו-`Transactions`.

### שליחה ואישור {#submit-and-confirm}

```rust
use iroha::data_model::{
    prelude::{AccountId, AssetId, Transfer},
    transaction::FeePaymentIntent,
};

let recipient = AccountId::parse_encoded(&std::env::var("IROHA_RECIPIENT")?)?;
let transfer = Transfer::asset_quantity(AssetId::new(xor, me), 1_u32, recipient);

let hash = client.submit(transfer, FeePaymentIntent::authority(Vec::new(), None))?;
println!("Applied: {hash}");
```

ארגומנט העמלה קובע שהחשבון החותם משלם. `submit` בונה את העסקה, מבקשת מ-Torii את העמלה המדויקת שלה, מוסיפה את המגבלות שהתקבלו, חותמת, שולחת וממתינה עד שהעסקה מגיעה למצב `Applied`. `submit_all` מכניסה כמה הוראות לעסקה אחת.

כדי לשמור את הגיבוב לפני השליחה, בצעו את אותם שלבים בעצמכם:

```rust
use iroha::{
    client::{AccountTransactionDraft, FeeQuoteRequest},
    data_model::prelude::InstructionBox,
};

let account = client.account_client();
let instructions: Vec<InstructionBox> = vec![transfer.into()];
let mut payload = account.prepare_transaction(AccountTransactionDraft::new(
    instructions,
    FeePaymentIntent::authority(Vec::new(), None),
    Default::default(),
))?;
let quote = client.quote_fees(FeeQuoteRequest::AccountSignature { payload: &payload })?;
payload.fee_payment = quote.intent;

let transaction = account.sign_transaction(payload)?;
println!("Submitting {}", transaction.hash());
client.submit_transaction_and_wait(&transaction)?;
```

### הזרמת אירועים {#stream-events}

::: warning
פתחו את הזרם לפני השליחה. הוא פועל בזמן אמת בלבד: הוא אינו מתחבר מחדש ואינו שולח שוב אירועים קודמים. אחרי הפרעה, קראו את סטטוס העסקה.
:::

```rust
use iroha::{
    blocking::AccountClient,
    data_model::events::{
        EventBox,
        pipeline::{PipelineEventBox, TransactionEventFilter},
    },
};
use std::time::Duration;

let events = AccountClient::from_client(client.account_client().clone())?;
let mut stream = events
    .events()
    .subscribe([TransactionEventFilter::default().for_hash(transaction.hash())])?;

while let Some(event) = stream.recv(Some(Duration::from_secs(60)))? {
    if let EventBox::Pipeline(PipelineEventBox::Transaction(event)) = event {
        println!("{:?}", event.status());
    }
}
```

`account.blocks().subscribe(height)` מזרימה בלוקים מלאים. לחשבון נחוצה ההרשאה `CanReadAllLedgerData`.

### טיפול בשגיאות {#handle-errors}

קריאות וזרמים מחזירים `iroha::Error`:

| גרסה | משמעות |
| --- | --- |
| `Api` | Torii דחה את הבקשה. `code()` מחזירה את קוד השגיאה. |
| `InvalidListQuery` | השאילתה אינה תקינה. ה-SDK לא שלח אותה. |
| `Http` | לתגובה יש סטטוס שגיאה בלי שגיאה מובנית. |
| `Transport`, `Timeout` | הבקשה נכשלה או נמשכה זמן רב מדי. |
| `StreamClosed`, `StreamProtocol` | זרם האירועים הסתיים בשגיאה. |

`submit` מחזירה `eyre::Report`. בצעו לו downcast כדי למצוא את הסיבה. `TransactionRejectionReason` מכיל את סיבת הדחייה. `TransactionDispatchOutcomeUnknownError` פירושו שהעסקה עדיין עשויה להצליח: בדקו לפי הגיבוב שלה, ואל תשלחו עסקה חדשה.

## דוגמאות נוספות {#find-more-examples}

כדי לראות איך משתמשים בממשקי Rust בפועל, עיינו ב:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

ה-crate כולל גם סליקה פרטית, פעולות תשלום עמידות, קודי QR לתשלום, שאילתות על חבילות Musubi ו[שיחות Kaigi](/he/guide/tutorials/kaigi.md).

לתהליכי נאמנות המנוהלים בספר החשבונות, ראו [נאמנות נכסים מובנית](/he/blockchain/escrow.md#rust-sdk). מודל הנתונים של Rust מספק כיום את הכיסוי המלא ביותר בעל טיפוסים עבור נאמנות שוק, נעילות נכסים כלליות, נאמנות מותנית, שאילתות ואירועים.

כדי לכתוב לקובץ את חומר העזר המלא של ה-CLI, הריצו:

```bash
iroha tools markdown-help > iroha-cli.md
```
