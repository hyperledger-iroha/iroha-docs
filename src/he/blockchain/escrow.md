---
translation_locale: he
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# נאמנות מובנית לנכסים {#native-asset-escrow}

נאמנות מובנית היא מנגנון משמורת לנכסים מספריים שמנוהל בידי ספר החשבונות. במקום לשלוח נכסים לחשבון שבבעלות היישום ולהסתמך על קוד היישום שיגן עליו, ISI של נאמנות מעבירות ערך לחשבון משמורת דטרמיניסטי של הפרוטוקול ורושמות את מחזור החיים של הנאמנות במצב העולם.

השתמשו בנאמנות מובנית לסליקה בזירות מסחר, לתיאום תשלומים מחוץ לשרשרת בסגנון Aitai, לנעילות לפי אבני דרך ולתשלומים שמשתחררים כשחשבונות נקובים מצהירים שהתנאים מולאו. כל רשומה היא חלק ציבורי ממצב ספר החשבונות.

## מושגים {#concepts}

| מושג | תיאור |
| --- | --- |
| `EscrowId` | מזהה שהצד הקורא בוחר ושעוטף ערך גיבוב. הוא חייב להיות ייחודי בין כל הנאמנויות והנעילות ברשת. |
| `AssetEscrowRecord` | רשומה של נאמנות אחת או נעילה אחת. הסוג שלה הוא `Marketplace`, `Lock` או `Conditional`. |
| חשבון משמורת | חשבון פרוטוקול דטרמיניסטי שנגזר ממזהה הרשת, ממזהה הנאמנות ומהגדרת הנכס. לאיש אין מפתח עבורו. |
| ערכי גיבוב של ראיות | ערכי גיבוב של ראיות יכולים לזהות חשבוניות, פסקי דין, הודעות, מניפסטים של אחסון או ראיות אחרות מחוץ לשרשרת. מטען הראיות עצמו אינו נשמר ברשומת הנאמנות. |

הרשומות מכילות את המוכר, קונה אופציונלי, הגדרת הנכס, הסכום הכולל, חשבון המשמורת, סטטוס מחזור החיים, סוג ההתנהגות, הסכום שנותר, חשבון אופציונלי המוסמך לשחרור, חותמת זמן אופציונלית לתפוגה, ערכי גיבוב של ראיות, תנאים, חותמות זמן ופרטי הכרעה אופציונליים.

סכומי נאמנות חייבים להיות כמויות נכס מספריות חיוביות, ולהתאים למפרט המספרי של הגדרת הנכס. כל עוד נאמנות או נעילה פעילה, העברות נכסים כלליות אינן יכולות לרוקן את חשבון המשמורת; דרכי היציאה מהמשמורת הן ה-ISI של הנאמנות, המתוארות בהמשך. אי אפשר לבטל רישום של הגדרת נכס כל עוד נאמנות פעילה משתמשת בה.

## נאמנות לזירת מסחר {#marketplace-escrow}

נאמנות לזירת מסחר מתאמת בין שחרור נכס בשרשרת לבין תהליך תשלום או אספקה מחוץ לשרשרת.

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | מי שולח אותה | השפעה |
| --- | --- | --- |
| `OpenAssetEscrow` | המוכר | נועלת את הנכס המספרי של המוכר במשמורת הפרוטוקול ויוצרת רשומת זירת מסחר במצב `Open`. |
| `AcceptAssetEscrow` | הקונה | רושמת את הקונה ומעבירה מ-`Open` ל-`Accepted`. המוכר אינו יכול לקבל את הנאמנות של עצמו. |
| `MarkEscrowPaymentSent` | הקונה שהתקבל | מעבירה מ-`Accepted` ל-`PaymentSent` אחרי שהקונה שולח את התשלום מחוץ לשרשרת. |
| `ReleaseAssetEscrow` | המוכר | מעבירה מ-`PaymentSent` ל-`Released` ומעבירה לקונה את מלוא הסכום שבנאמנות. |
| `CancelAssetEscrow` | המוכר | מעבירה מ-`Open` או מ-`Accepted` ל-`Cancelled` ומחזירה את הסכום למוכר לפני שהתשלום סומן. |
| `OpenEscrowDispute` | המוכר או הקונה שהתקבל | מעבירה מ-`Accepted` או מ-`PaymentSent` ל-`Disputed` ומוסיפה ערכי גיבוב של ראיות. |
| `ResolveEscrowDispute` | חשבון עם `CanResolveEscrowDispute` | מעבירה מ-`Disputed` ל-`Resolved` ומחלקת את הסכום בין הקונה למוכר. |

הסכומים בהכרעת מחלוקת אינם יכולים להיות שליליים, ו-`buyer_amount + seller_amount` חייב להיות שווה לסכום הנאמנות. חלקים בערך אפס מותרים, אבל החלוקה כולה חייבת לכסות את היתרה הנעולה.

### דוגמה ב-Rust {#rust-example}

הדוגמה הזאת מניחה שחשבונות המוכר והקונה כבר קיימים, שהגדרת הנכס רשומה כמספרית ושלמוכר יש יתרה מספקת. כל חשבון משלם את עמלת העסקה שלו. `submit` חוזרת אחרי שהעסקה סופית.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

כדי לקרוא את התוצאה, ראו [שאילתות ואירועים](#queries-and-events).

## נעילות נכסים כלליות {#generic-asset-locks}

נעילות נכסים משתמשות באותו סוג של רשומת משמורת, אבל הן אינן הצעות בין קונה למוכר. הן נועלות כספים עבור חשבון יעד, ויכולות לדרוש חשבון נפרד שמוסמך לשחרור כדי למשוך את הכספים.

| ISI | מי שולח אותה | השפעה |
| --- | --- | --- |
| `OpenAssetLock` | חשבון המקור | נועלת סכום חיובי, רושמת את היעד כקונה ברשומה וקובעת את הסטטוס ל-`Locked`. |
| `DrawdownAssetLock` | החשבון המוסמך לשחרור, או היעד כשלא הוגדר חשבון כזה | מעבירה ליעד חלק מהמשמורת שנותרה או את כולה. |
| `CancelAssetLock` | החשבון שיצר את הנעילה | מבטלת נעילה פעילה ומחזירה לאותו חשבון את הסכום שנותר. |
| `ExpireAssetLock` | כל חשבון שחותם על עסקה אחרי המועד האחרון | מפקיעה נעילה כשזמן הבלוק מגיע ל-`expires_at_ms` ומחזירה את הסכום שנותר לחשבון שיצר את הנעילה. נעילה בלי `expires_at_ms` אינה יכולה לפקוע. |

גם `DrawdownAssetLock` וגם `CancelAssetLock` נושאות את הסכום שנותר לפי ציפיית החותם. אם עסקה אחרת שינתה את הנעילה קודם, הסכומים שונים וההוראה נכשלת. לכן ניסיון חוזר אינו יכול לשלם פעמיים.

`DrawdownAssetLock` משאירה את הרשומה במצב `Locked` כל עוד נותר סכום כלשהו. כשהסכום שנותר מגיע לאפס, הסטטוס הופך ל-`DrawnDown` והרשומה נסגרת.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

לנעילה עם מועד אחרון, העבירו `Some(expires_at_ms)` כשאתם יוצרים אותה. אחרי הזמן הזה, כל חשבון יכול לשלוח `ExpireAssetLock::new(lock_id)`.

## נאמנות מותנית {#conditional-escrow}

נאמנות מותנית נועלת כספים עד שחשבונות נקובים, הנקראים מצהירים, מאשרים רשימה של תנאים. אף צד אינו צריך לשחרר את הכספים ידנית: ההצהרה התואמת האחרונה משלמת את הסכום כולו למוטב.

| ISI | מי שולח אותה | השפעה |
| --- | --- | --- |
| `OpenConditionalEscrow` | חשבון המקור | נועלת סכום חיובי ורושמת את המוטב, את התנאים ואת זמן התפוגה. הסטטוס הוא `Locked`. |
| `AttestEscrowCondition` | המצהיר שהתנאי נוקב בשמו | רושמת ערך לתנאי הבא. התנאי האחרון משחרר את הסכום המלא למוטב וקובע `Released`. |
| `ExpireConditionalEscrow` | כל חשבון שחותם על עסקה אחרי המועד האחרון | מחזירה את הסכום המלא לחשבון שיצר את הנאמנות וקובעת `Expired`. |

<FlowScene name="conditionalEscrow">

1. החשבון שיוצר את הנאמנות נועל את הכספים בחשבון משמורת שאיש אינו יכול לחתום בשמו.
2. כל מצהיר מאשר את התנאי שלו, לפי הסדר.
3. האישור האחרון משלם את הסכום כולו למוטב.
4. אם המועד האחרון חולף קודם, כל אחד יכול להפעיל את ההחזר לחשבון שיצר את הנאמנות.

</FlowScene>

יש שני סוגי תנאים:

- `Oracle` נוקב במצהיר אחד, במספר סידורי ובמבחן. המבחן הוא `Equals`, שמשווה ערך בוליאני, ערך טקסט או ערך כמות, או `QuantityAtMost`, שמקבל כמות עד למגבלה.
- `Within` קובע חלון זמן, שנספר מהבלוק שבו נוצרה הנאמנות. בנאמנות יכול להיות לכל היותר אחד כזה.

הכללים האלה חלים:

- לנאמנות יש 1 עד 64 תנאים עם מזהים ייחודיים, ולפחות אחד מהם הוא `Oracle`. היא יכולה לשאת עד 64 ערכי גיבוב של ראיות.
- המספרים הסידוריים מתחילים ב-1 ואין בהם פערים. המצהירים חייבים לפעול בסדר הזה.
- הצהרה עם ערך שאינו עומד במבחן נדחית ואינה משנה דבר.
- המועד האחרון הוא `expires_at_ms` או סוף החלון של `Within`, המוקדם מביניהם. הצהרות נדחות אחריו.
- החשבון שיצר את הנאמנות אינו יכול לבטל או לשנות אותה.

בדוגמה הזאת מחסן מאשר מסירה, ואז בודק מדווח על טמפרטורה של 8 מעלות לכל היותר:

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

נאמנות מותנית יכולה להיות גם חלק אחד של סליקה אטומית. ראו [מכשירים פיננסיים](/he/blockchain/financial-instruments.md#settlement).

## נעילות בשליטת חוזה {#contract-controlled-locks}

חוזה חכם יכול להחזיק נעילה שרק החוזה יכול להזיז. המשלם חותם על קריאה לחוזה, והחוזה יוצר את הנעילה באותה עסקה. אחרי זה, לא המשלם ולא היעד יכולים למשוך מתוך הנעילה, לבטל אותה או להפקיע אותה ישירות: כל שינוי חייב לבוא מאותו חוזה פרוס.

חוזי Kotodama משתמשים בפונקציות האלה:

| פונקציה | השפעה |
| --- | --- |
| `ledger::asset_lock::open` | נועלת סכום תחת מפתח שהחוזה בוחר. |
| `ledger::asset_lock::drawdown` | משלמת ליעד חלק מהסכום שנותר או את כולו. |
| `ledger::asset_lock::cancel` | מחזירה למשלם את הסכום שנותר. |
| `ledger::asset_lock::expire` | מחזירה את הסכום שנותר אחרי `expires_at_ms`. |

`release_until_ms` קובע את הזמן האחרון שבו החוזה יכול לשלם. `cancel_not_before_ms` קובע את הזמן הראשון שבו הוא יכול לבטל. שניהם נקבעים כשהנעילה נוצרת ואינם משתנים. ה-ISI התואמות, כגון `OpenControlledAssetLockV1`, נדחות כשחשבון שולח אותן מחוץ לקריאה לחוזה.

## מחלוקות {#disputes}

נאמנות לזירת מסחר יכולה להיכנס למחלוקת מ-`Accepted` או מ-`PaymentSent`. רק המוכר או הקונה הרשומים יכולים לפתוח את המחלוקת. ההכרעה דורשת `CanResolveEscrowDispute`, שהוענקה ישירות לחשבון המכריע או התקבלה דרך תפקיד.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## שימוש ב-SDK {#sdk-usage}

ה-SDK מכסים חלקים שונים של הנאמנות המובנית. ל-Rust יש מודל הנתונים המלא עם הטיפוסים.

| SDK | הממשק לשימוש | היקף |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | כל ההוראות, השאילתות והאירועים של נאמנות ונעילה. |
| [Python](#python-asset-locks) | השיטות של `TransactionDraft` וכלי העזר `*_and_wait` של הלקוח | נעילות נכסים כלליות ונאמנות מותנית, וכן שאילתות רשומות. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | הפונקציות `build*Instruction`, ו-`compileKotodamaProgram` מתוך `@iroha/iroha-js/kotodama-compiler` | נאמנות מותנית, ביטול נעילת נכס וקריאות נאמנות בתוך חוזי Kotodama. |
| [Kotlin / JVM](#kotlin-and-jvm) | המחלקות `InstructionTemplate` ב-`org.hyperledger.iroha.sdk.core.model.instructions` | נאמנות לזירת מסחר. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` וכלי העזר `IrohaSDK.build*Escrow*` | נאמנות לזירת מסחר וביטול נעילת נכס. |

הדוגמאות שלהלן מתמקדות בבניית ההוראות. הפקדת הכספים בחשבון, ניהול החתימות ושליחת העסקה נעשים בתהליך הרגיל של כל SDK.

### Rust SDK {#rust-sdk}

השתמשו ב-SDK של Rust כשאתם זקוקים לכיסוי מלא של היכולות המובנות או לתמיכה בשאילתות ובאירועים. הדוגמאות שלמעלה מראות שחרור בזירת מסחר, משיכה מנעילה כללית, שחרור מותנה והכרעה במחלוקת באמצעות `iroha::data_model::isi::escrow`.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` מחייבת את ההרשאה `CanReadAllLedgerData`. מוכר או קונה שאין לו ההרשאה יכול להשתמש ב-`FindAssetEscrowsBySeller` או ב-`FindAssetEscrowsByBuyer` לרשומות שלו עצמו.

### נעילות נכסים ב-Python {#python-asset-locks}

ה-SDK של Python כולל כלי עזר מלאים לנעילות נכסים כלליות. השתמשו בהם לתשלומים לפי אבני דרך, למשיכות בידי החשבון המוסמך לשחרור, לביטול בידי החשבון שיצר את הנעילה ולהחזרים אחרי תפוגה. תצורת הלקוח בוחרת את הרשת, ו-`fee_payment` קובע מי משלם את העמלה.

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

לנעילה בין שני צדדים, השמיטו את `release_authority`; חשבון היעד יכול אז לשלוח `drawdown_asset_lock`. אם אתם משמיטים את `expected_remaining_amount` במשיכה, הלקוח קורא קודם את הרשומה ומשתמש בערך הנוכחי שלה. `cancel_asset_lock_and_wait` תמיד מחייבת את הארגומנט הזה.

לנאמנות מותנית, השתמשו ב-`open_conditional_escrow_and_wait`, ב-`attest_escrow_condition_and_wait` וב-`expire_conditional_escrow_and_wait`. בנו את התנאים באמצעות `OracleCondition` ו-`DeadlineCondition` מתוך `iroha_python.settlement`.

### Kotodama ב-JavaScript וב-TypeScript {#javascript-and-typescript-kotodama}

ה-SDK של JavaScript בונה ישירות הוראות של נאמנות מותנית:

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` בונה את ההחזר שאחרי המועד האחרון, ו-`buildCancelAssetLockInstruction` מבטלת נעילת נכס כללית.

לנאמנות לזירת מסחר, הדרו חוזה Kotodama שקורא ל-`ledger::escrow`:

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

הפונקציות האחרות הן `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` ו-`resolve_dispute`. [הדוגמה לנאמנות מובנית](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) מכסה את כל מחזור החיים בזירת מסחר.

המהדר מפיק את מטא־נתוני הגישה של כל נקודת כניסה מתוך הפעולות שלה, ולכן קוד המקור אינו נושא רמזי גישה. כל נקודת כניסה מסוג `kotoage` מציינת מדיניות `authorize(...)`. הפעלת נקודת הכניסה אינה מעניקה את הרשאות ספר החשבונות שכל פעולת נאמנות זקוקה להן; הן נבדקות בנפרד.

### Kotlin ו-JVM {#kotlin-and-jvm}

ה-SDK של Kotlin/JVM מייצג נאמנות מובנית כתבניות של הוראות מותאמות. כל תבנית מאמתת את שדות החובה וחושפת את מפת הארגומנטים הקנונית שבונה העסקאות משתמש בה.

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

צד קורא שכתוב ב-Java ל-Android יכול להשתמש בפונקציות הבנייה התואמות `NativeEscrowInstructions.*` מתוך הארטיפקט של Android.

### Swift ו-iOS {#swift-and-ios}

ה-SDK של Swift בונה הוראות נאמנות כמטעני JSON של Norito. השתמשו ב-`NativeEscrowInstructionBuilders` ישירות, או קראו לפונקציית העזר המקבילה `IrohaSDK.build*Escrow*` כשהיישום שלכם כבר מחזיק מופע של `IrohaSDK`.

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` מבטלת נעילת נכס כללית. אסימון ההרשאה של מכריע המחלוקות זמין בשם `NativeEscrowPermissions.canResolveEscrowDispute`.

## שאילתות ואירועים {#queries-and-events}

השתמשו בשאילתות נאמנות לדפי סטטוס, למשימות התאמה ולכלי תמיכה:

| שאילתה | מטרה | מי יכול להריץ אותה |
| --- | --- | --- |
| `FindAssetEscrowById` | קריאת נאמנות או נעילה אחת לפי `EscrowId`. | מחזיק ב-`CanReadAllLedgerData` |
| `FindAssetEscrows` | רשימה של רשומות נאמנות ונעילה. | מחזיק ב-`CanReadAllLedgerData` |
| `FindAssetEscrowsByStatus` | רשימה של רשומות לפי `AssetEscrowStatus`. | מחזיק ב-`CanReadAllLedgerData` |
| `FindAssetEscrowsBySeller` | רשימה של רשומות שפתח מוכר או החשבון שיצר נעילה. | אותו מוכר |
| `FindAssetEscrowsByBuyer` | רשימה של נאמנויות בזירת מסחר שקונה קיבל, או של נעילות ונאמנויות מותנות שמשלמות ליעד. | אותו קונה |
| `FindAssetEscrowsByAssetDefinitionV1` | רשימה של כל הנאמנויות שמחזיקות הגדרת נכס אחת. | בעל הגדרת הנכס |

לפני השאילתה הראשונה של `FindAssetEscrowsByAssetDefinitionV1`, הבעלים שולח `InitializeAssetEscrowReadScopeV1` פעם אחת עבור אותה הגדרת נכס.

`EscrowEventFilter` יכול להירשם לאירועי נאמנות ונעילה לפי מזהה נאמנות, מוכר, קונה, סטטוס ומסכת קבוצות אירועים. משפחת האירועים כוללת את `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` ו-`Resolved`. משיכה מנעילה פולטת `Released`.

## הערות תפעול {#operational-notes}

- אחסנו חשבוניות גדולות, יומני צ'אט, פסקי דין או חבילות ביקורת מחוץ לרשומת הנאמנות, וצרפו את ערכי הגיבוב שלהם כראיות.
- השתמשו ביישומים בגזירה יציבה של `EscrowId`, כדי שניסיונות חוזרים לא יוכלו ליצור נאמנויות כפולות לאותה הצעה.
- העניקו `CanResolveEscrowDispute` רק לחשבונות או לתפקידים שמפעילים את תהליך המחלוקות.
- התייחסו לאימות של תשלום מחוץ לשרשרת כאל מדיניות של היישום. Iroha רושמת משמורת ומעברים במחזור החיים; היא אינה מאמתת בעצמה כסף פיאט או מערכות תשלום חיצוניות.
