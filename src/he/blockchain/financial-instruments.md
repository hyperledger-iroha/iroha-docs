---
translation_locale: he
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# מכשירים פיננסיים {#financial-instruments}

ב-Iroha יש הוראות מובנות לתהליכים פיננסיים נפוצים. אפשר להחליף שני נכסים בבטחה, להנפיק איגרת חוב, ללוות מזומן כנגד בטוחה, לחייב על מינוי או להגביל את מה שחשבון יכול לשלוח. ספר החשבונות אוכף את הכללים, ולכן אינכם זקוקים לחוזה חכם בשבילם.

| מכשיר | מה הוא עושה | ברכיב הביצוע של ברירת המחדל |
| --- | --- | --- |
| [סליקה](#settlement) | מעבירה כמה יתרות יחד או אף אחת מהן | זמין |
| [איגרות חוב](#bonds) | מנפיקות חוב ומשלמות קופונים ופדיון | זמין |
| [הסכמי רכישה חוזרת](#repurchase-agreements) | מלווים מזומן כנגד בטוחה עד תאריך קבוע | זמין |
| [בקרות על העברת נכסים](#asset-transfer-controls) | חוסמות או מגבילות את השימוש של חשבון אחד בנכס | זמין |
| [מגבלות יומיות קמעונאיות](#retail-daily-limits) | מגבילות את ההוצאה היומית של אדם אחד בכל החשבונות שלו | זמין |
| [מינויים](#subscriptions) | מחייבים חשבון לפי לוח זמנים | זמין |
| [הצעות מכירה של NFT](#nft-offers) | מוכרות NFT במחיר קבוע | נדחה |
| [רשומות DeFi](#defi-records) | שומרות רשומות של כספות, שווקים וכוונות | נדחה |
| [החלפות פרטיות](#private-swaps) | ממירות בין שני מטבעות פרטיים במחיר של מאגר | דורש הפעלה |

"נדחה" פירושו שהרשת חייבת להתקין [רכיב ביצוע](/he/blockchain/permissions.md#runtime-validators) שמקבל את ההוראות. "דורש הפעלה" פירושו שהרשת חייבת לבחור את התכונה בבלוק הבראשית או להפעיל אותה באמצעות הממשל. כדי לנעול כספים אצל צד אחד או עד שתנאי מתקיים, ראו [נאמנות מובנית לנכסים](/he/blockchain/escrow.md).

## סליקה {#settlement}

סליקה מחליפה יתרות בצעד אטומי אחד. כל התנועות מצליחות, או שאף אחת מהן אינה מצליחה. אף צד אינו צריך לשלוח ראשון ולסמוך על האחר.

| הוראה | למה היא משמשת |
| --- | --- |
| `DvpIsi` | מסירה כנגד תשלום (DvP): נכס אחד, כגון איגרת חוב, כנגד מזומן |
| `PvpIsi` | תשלום כנגד תשלום (PvP): מטבע אחד כנגד אחר |
| `SettleAtomic` | עד 255 העברות ו-16 [נאמנויות מותנות](/he/blockchain/escrow.md#conditional-escrow) בצעד אחד |

### הסכמה {#consent}

חשבון אחד חותם על הסליקה. ב-DvP או ב-PvP, זהו השולח של החלק הראשון. כל חשבון אחר שמשלם משהו חייב להסכים קודם לתנאים המדויקים. הוא עושה זאת באמצעות ההרשאה `CanExecuteSettlement`, שמציינת:

- את היתרה שהסליקה רשאית לחייב
- את מזהה הסליקה
- גיבוב של הסליקה השלמה

אם סכום, חשבון או נכס כלשהו משתנה, הגיבוב משתנה וההרשאה כבר אינה מתאימה. מזהה סליקה מכיל חשבון בעלים ואסמכתה, והוא יכול להצליח פעם אחת בלבד.

### סליקת עסקת מסחר {#settle-a-trade}

<FlowScene name="settlement">

1. הקונה והמוכר מסכימים על התנאים. שניהם מחשבים מהם את אותו גיבוב.
2. הקונה מעניק `CanExecuteSettlement` עבור הגיבוב הזה.
3. המוכר חותם על הסליקה ושולח אותה.
4. נייר הערך והמזומן מחליפים בעלים באותו צעד. אם חלק אחד נכשל, אף אחד מהם אינו זז.

</FlowScene>

בדוגמה הזאת מוכר מוסר 10 יחידות של נייר ערך ומקבל 1,000 יחידות של מזומן. הקונה מעניק הסכמה, ואז המוכר סולק את העסקה:

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

תוכנית ברירת המחדל מריצה קודם את חלק המסירה. האטומיות היא תמיד הכול או כלום. ב-CLI יש `iroha app settlement dvp` ו-`iroha app settlement pvp`. כדי לקרוא את הקבלה מאוחר יותר, השתמשו ב[שאילתה](/he/reference/queries.md) `FindSettlementReceiptById`.

### מסדרונות FX {#fx-corridors}

מסדרון FX מאפשר לחשבונות להמיר בין שני מטבעות לפי שער ממקור מחירים בשרשרת. מפעיל קובע מדיניות באמצעות `SetFxCorridorPolicy`, מפקיד כספים בנאמנות באמצעות `FundFxCorridorEscrow`, והחשבונות סולקים באמצעות `SettleFxCorridor`. רכיב הביצוע של ברירת המחדל מקבל את ההוראות האלה אבל דוחה את הוראות האורקל שמפרסמות את השער. לכן רשת זקוקה לרכיב ביצוע שמקבל הוראות אורקל לפני שהיא יכולה להשתמש במסדרון.

## איגרות חוב {#bonds}

איגרת חוב היא נכס מספרי עם לוח תשלומים. הגדרת הנכס היא נייר הערך, וכל יחידה שלמה היא שטר אחד. `RegisterBond` מצרפת את התנאים: המנפיק, סוכן התשלומים, נכס התשלום, הערך הנקוב, שיעור הקופון, מועדי ההנפקה והפירעון ועד 400 תזרימי מזומנים.

כדי להכין את איגרת החוב, המנפיק רושם הגדרת נכס עם אפס ספרות אחרי הנקודה ועם יתרות גלובליות, ומנפיק את מלוא ההיצע לחשבון שלו. אחרי הרישום איש אינו יכול להנפיק יחידות נוספות.

כל קופון והפדיון הסופי עוברים את אותם שלבים:

| שלב | הוראה | מי | מתי |
| --- | --- | --- | --- |
| רישום המחזיקים | `RecordBondCashflow` | כל חשבון | מהמועד הקובע. כל קריאה מכסה עד 512 רשומות; חזרו עליה עד שהסטטוס הוא `Recorded`. |
| הפקדת הכסף | `FundBondCashflow` | סוכן התשלומים או המנפיק | אחרי הרישום. הסכום חייב להיות שווה לסך התשלום. |
| תשלום למחזיק | `ClaimBondCashflow` | המחזיק, או סוכן התשלומים עבור מחזיק | מיום התשלום. |
| סגירה | `CloseBondCashflow` | סוכן התשלומים | מיום התשלום. מחזיק שעדיין לא מימש יכול לממש גם אחר כך. |

אי אפשר להעביר יחידות מהמועד הקובע ועד שהמחזיקים נרשמים. יחידות בנאמנות נזקפות לחשבון שיצר את הנאמנות. יחידות שהמנפיק מחזיק אינן מזכות בתשלום. מימוש של פדיון שורף את היחידות של המחזיק.

הוראות אחרות מטפלות במקרים חריגים:

- `CallBond` מאפשרת למנפיק לפדות מוקדם, אם התנאים מתירים זאת.
- `DeclareBondDefault` מאפשרת לסוכן התשלומים לרשום תשלום שלא שולם אחרי תקופת החסד.
- `ReplaceBondPayingAgent` מאפשרת למנפיק לבחור סוכן תשלומים אחר.
- `RetireBondTreasuryUnits` מאפשרת למנפיק להשמיד יחידות שהוא מחזיק.

התנאים יכולים לכלול גם מזהים, כגון ISIN, וגיבוב של המסמך המשפטי. שיטת ספירת הימים היא תווית בלבד: ספר החשבונות משלם את הסכומים שבלוח התשלומים ואינו מחשב ריבית.

קראו איגרות חוב באמצעות `FindBondById` ו-`FindBonds`, או דרך `GET /v1/bonds`, `GET /v1/bonds/{bond_id}` ו-`GET /v1/bonds/{bond_id}/entitlements`.

## הסכמי רכישה חוזרת {#repurchase-agreements}

בהסכם רכישה חוזרת (ריפו), חשבון אחד לווה מזומן ומוסר נכס כבטוחה. במועד הפירעון הוא מחזיר את המזומן עם ריבית ומקבל בחזרה את הבטוחה. הבטוחה יכולה להישאר אצל המלווה או אצל חשבון שלישי, המשמורן.

| הוראה | מי | השפעה |
| --- | --- | --- |
| `RepoIsi` | הלווה (*היוזם*) | מעבירה יחד את המזומן ואת הבטוחה ורושמת את ההסכם |
| `RepoMarginCallIsi` | כל משתתף | רושמת בדיקה של כיסוי הבטוחה. היא אינה מעבירה כספים. |
| `ReverseRepoIsi` | כל משתתף ממועד הפירעון, או הלווה מוקדם יותר אם התנאים מתירים זאת | מחזירה את המזומן עם ריבית ומחזירה את הבטוחה |

הלווה זקוק לשתי הרשאות `CanExecuteSettlement` לפני שהוא מתחיל: אחת מהמלווה עבור המזומן, ואחת מהחשבון שיחזיק את הבטוחה, לצורך שחרורה בהמשך.

הריבית מחושבת לפי מספר הימים בפועל על בסיס שנה של 360 ימים, עד מועד הפירעון, ומעוגלת כלפי מטה. מקדם הביטחון, תדירות בדיקת הכיסוי והפירעון המוקדם הם חלק מההסכם. אפשר להשתמש במזהה הסכם פעם אחת, ואי אפשר להחליף את הבטוחה במהלך התקופה.

פקודות ה-CLI הן `iroha app repo initiate`, `unwind`, `margin`, `list` ו-`get`. יישומים יכולים לקרוא את `GET /v1/repo/agreements`.

## בקרות על העברת נכסים {#asset-transfer-controls}

בעל הגדרת הנכס יכול להגביל את האופן שבו חשבון אחד משתמש בנכס:

| הוראה | השפעה | אסימון לחשבון אחר |
| --- | --- | --- |
| `SetAssetTransferAvailability` | מפעילה או מכבה העברות נכנסות ויוצאות | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | חוסמת או מתירה העברות יוצאות | אין |
| `SetAssetTransferControl` | מגבילה את הסכום היוצא ליום, לשבוע או לחודש | `CanSetAssetTransferDailyLimit`, למגבלה יומית בלבד |
| `SetAssetHoldingLimit` | מגבילה את היתרה שהחשבון רשאי להחזיק | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` מחליפה את כל המגבלות של החשבון, ולכן שלחו בכל פעם את הרשימה המלאה. חלונות הזמן הם לפי UTC: יום מתחיל בחצות ושבוע ביום שני.

`SetAssetTransferAvailability` נושאת מספר מהדורה שמתחיל ב-0. אם שינוי אחר הקדים, המהדורה שונה וההוראה נכשלת. ההגדרה הזאת אינה משפיעה על הנפקה ועל שריפה.

ראו [אסימוני הרשאה](/he/reference/permissions.md) למטעני האסימונים.

## מגבלות יומיות קמעונאיות {#retail-daily-limits}

מגבלה יומית לחשבון אחד אינה עוצרת אדם שיש לו כמה חשבונות. מגבלה יומית קמעונאית חלה על האדם: כל החשבונות שלו חולקים סכום אחד לכל יום UTC.

1. `ActivateRetailDailyLimitV1` רושמת הגדרת נכס חדשה עם המגבלה שלה, עם מנפיק הזהויות ועם החשבון שמנפיק כסף. האכיפה מתחילה ביום ה-UTC הבא.
2. מנפיק הזהויות חותם על הצהרה שחשבון שייך לאדם. `BindRetailIdentityV1` רושמת אותה. אי אפשר לשנות את הקישור אחר כך.
3. `RetailMonetaryMovementV1` מנפיקה לרזרבה, מזכה חשבון קמעונאי, לוקחת כספים בחזרה או שורפת מהרזרבה.

הנכס חייב להשתמש ביתרות המוגבלות למרחב הנתונים ובשתי ספרות אחרי הנקודה, והוא פועל רק במרחב הנתונים הפרטי שהמדיניות שלו נוקבת בו.

לנכס יכולה להיות גם מדיניות לכל החשבונות של אדם אחד בלי הכללים הקמעונאיים. ראו `SetAssetUidPolicyV1` ב[חומר העזר להוראות](/he/reference/instructions.md#assets).

## מינויים {#subscriptions}

מינוי מחייב מנוי לפי לוח זמנים. הוא בנוי מאובייקטים רגילים של ספר החשבונות:

- *תוכנית* היא מטא-נתונים על הגדרת נכס, תחת המפתח `subscription_plan`.
- *מינוי* הוא NFT שבתוכן שלו נמצא המפתח `subscription`.
- [טריגר זמן](/he/blockchain/triggers.md#time-triggers) מריץ את החיוב וכותב את התוצאה למפתח `subscription_invoice`.

התוכנית הזאת גובה 120 יחידות בתחילת כל חודש:

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

הקצב יכול להיות גם `fixed_period`. למחירים לפי שימוש, הגדירו את `pricing.kind` ל-`usage` עם `unit_price`, `unit_key` ו-`asset_definition`. הספק רושם אז את השימוש במהלך התקופה.

מינוי הוא `active`, `paused`, `past_due`, `canceled` או `suspended`. אחרי חיוב שנכשל, Iroha מנסה שוב לאחר `retry_backoff_ms`. כשמספר הכישלונות מגיע ל-`max_failures`, היא משעה את המינוי.

יישומים משתמשים בנקודות הקצה האלה של Torii:

| נקודת קצה | מטרה |
| --- | --- |
| `/v1/subscriptions/plans` | יצירת תוכניות או הצגת הרשימה שלהן |
| `/v1/subscriptions` | יצירת מינויים או הצגת הרשימה שלהם |
| `/v1/subscriptions/{subscription_id}` | קריאת מינוי אחד |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | שינוי מינוי או חיוב עליו |

`POST` מחזיר עסקה לא חתומה. חתמו עליה אצל הלקוח ושלחו אותה. Torii לעולם אינו מקבל מפתח פרטי. פקודות ה-CLI נמצאות תחת `iroha app subscriptions`.

## הצעות מכירה של NFT {#nft-offers}

הצעת מכירה של NFT מוכרת [NFT](/he/blockchain/nfts.md) אחד במחיר קבוע. רכיב הביצוע של ברירת המחדל דוחה את ההוראות האלה.

| הוראה | מי | השפעה |
| --- | --- | --- |
| `OfferNftV1` | בעל ה-NFT | מעבירה את ה-NFT למשמורת הפרוטוקול ומפרסמת את המחיר, גובה תפוגה וקונה שמור אופציונלי. |
| `BuyNftV1` | הקונה | משלמת את המחיר ומקבלת את ה-NFT בצעד אחד. התנאים חייבים להתאים בדיוק להצעה. |
| `CancelNftOfferV1` | המוכר, או כל אחד אחרי שההצעה פגה | מחזירה את ה-NFT למוכר. |

אי אפשר לשנות את תוכן ה-NFT כל עוד הוא מוצע למכירה. ל-Iroha אין הוראת מכירה פומבית. `GET /v1/nft-offers/capabilities` מדווח `qualified: false`, כלומר בגרסה הזאת התכונה אינה נחשבת מוכנה לסביבת ייצור.

## רשומות DeFi {#defi-records}

`DeFiInstructionBox` שומרת במטא-נתונים של חשבון רשומות של כספות הלוואה, שווקי מינוף, כוונות מסחר ומוצרים דומים. הרשומות אינן מעבירות, נועלות או מנפיקות נכסים, ורכיב הביצוע של ברירת המחדל דוחה את ההוראה. ב-Iroha אין מאגר החלפה ציבורי מובנה. כדי לבנות מאגר כזה, כתבו [חוזה חכם](/he/blockchain/smart-contracts.md).

## החלפות פרטיות {#private-swaps}

החלפה פרטית ממירה בין שני מטבעות כשכל אחד מהם חייב להישאר במרחב הנתונים הפרטי של המנפיק שלו. בעל המאגר מספק את שני המטבעות וקובע את המחיר. המשלם משלם במרחב נתונים אחד, והנמען מקבל את המטבע השני במרחב הנתונים האחר. מי שצופה מהצד רואה שהחלפה השתמשה במאגר נקוב ואילו מדרגות מחיר היא חצתה, אבל לא את הסכומים או את הרזרבות של המאגר.

התכונה כבויה כברירת מחדל. רשת חדשה יכולה לבחור בה בבלוק הבראשית שלה, ורשת פועלת יכולה להפעיל אותה באמצעות הממשל. ראו את [מפרט ההחלפות הפרטיות](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md).

## מסמכים קשורים {#related-docs}

- [נכסים](/he/blockchain/assets.md)
- [נאמנות מובנית לנכסים](/he/blockchain/escrow.md)
- [חומר העזר להוראות](/he/reference/instructions.md#financial-instruments)
- [חומר עזר לשאילתות](/he/reference/queries.md)
- [אסימוני הרשאה](/he/reference/permissions.md)
