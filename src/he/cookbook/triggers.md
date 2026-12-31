---
translation_locale: he
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# טריגרים {#triggers}

## תוצאה {#outcome}

שמרו תוכנית קטנה בספר החשבונות והריצו אותה מאוחר יותר. תרשמו טריגר שרשאי לרוץ שלוש פעמים, תפעילו אותו פעם אחת, תמתינו לסופיות במצב Applied ותוודאו בהיסטוריית הבלוקים שאושרו סופית שהוא הסתיים בהצלחה.

## דרישות מוקדמות {#prerequisites}

- רשת מקומית שנוצרה לפי [הפעלת Iroha](/he/get-started/launch-iroha.md), עם `./localnet/client.toml`, וה-CLI הנוכחי `iroha`.
- מפתח המפעיל של הרשת, להיסטוריית הסיומים. הרשת שנוצרה בכלי שומרת אותו ב-`./localnet/runtime/operator-signer.key`.

חשבון רשאי לרשום טריגרים משלו, להריץ אותם ולהסיר אותם בלי הרשאה מיוחדת. כדי להריץ את המתכון ב-Taira, השתמשו ב-`taira.client.toml` וקראו את הסיום כמתואר בשלב 3.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## שלבים {#steps}

### 1. רישום טריגר שמבוסס על הוראות {#_1-register-an-instruction-backed-trigger}

לטריגר יש פעולה, מסנן שקובע מתי הוא רץ, מספר חזרות וחשבון חותם. `--emit-instructions` מדפיס את ההוראות של פקודה במקום לשלוח אותן, ולכן אפשר להשתמש בכל פקודת כתיבה של ה-CLI כפעולה. הודעת יומן שומרת על הדוגמה הזאת קטנה:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` יוצר טריגר שרץ רק כשמישהו קורא לו. המסננים האחרים הם `time`, לשעת התחלה ולמרווח אופציונלי, ו-`data`, לאירועים בספר החשבונות כגון שינוי בחשבון או בנכס.

החשבון החותם של הטריגר הוא שמאשר את ההוראות שבתוך הפעולה. זהו החותם על העסקה, אלא אם אתם מעבירים `--authority`.

### 2. בחינת ההצהרה לפני ההרצה {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

ודאו את סמכות ה־I105, את מסנן ההפעלה, את מספר החזרות שנותרו ואת ההוראה המקודדת היחידה שב־`executable` לפני שתוציאו עמלה נוספת.

### 3. הרצה והמתנה לשתי השכבות {#_3-execute-and-wait-for-both-layers}

לעסקה ולפעולת הטריגר יש תוצאות נפרדות. `--wait` ממתין עד שהעסקה מגיעה למצב Applied. `--trace` קורא גם את סיום הטריגר מהיסטוריית הבלוקים, ולשם כך נחוץ מפתח המפעיל:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

ברשת שבה אינכם מפעילים, השמיטו את המפתח ואת `--trace`. הפעילו את הפקודה הזאת במסוף שני לפני שאתם מפעילים את הטריגר:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

לקוחות Rust בונים את אותן שתי הוראות עם טיפוסים. כאן `client` הוא `iroha::blocking::Client` שחותם בתור ה-`AccountId` שב-`authority`:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## אימות {#verify}

קראו את הסיום מהיסטוריית הבלוקים שאושרו סופית ובדקו שמספר החזרות ירד:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

לפחות סיום אחד חייב לדווח על הצלחה. הטריגר חייב להישאר פעיל עם שתי הפעלות נותרות. שליחה מוצלחת בלי סיום מוצלח של הטריגר אינה אימות מספיק.

הסירו את הטריגר בסיום:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## פתרון בעיות {#troubleshooting}

- `Can't register trigger owned by another account` פירושו ש-`--authority` נוקב בחשבון שאינו החותם. לשם כך נדרשת `CanRegisterTrigger` עבור החשבון שצוין. חשבון אחר זקוק ל-`CanExecuteTrigger` כדי להריץ את הטריגר שלכם ול-`CanUnregisterTrigger` כדי להסיר אותו.
- עסקה יכולה להגיע למצב Applied בעוד שפעולת הטריגר מדווחת על כשל. קראו את תוצאת הסיום ואת השגיאה, ואז בדקו את ההרשאות של החשבון החותם של הטריגר עבור כל הוראה מוטמעת.
- טריגר שאי אפשר למצוא פירושו שהרישום נדחה או שאתם משתמשים ברשת אחרת.
- שגיאה על סמכות מפעיל פירושה שקובץ המפתח חסר, שהנתיב שלו אינו מוחלט או שהצומת אינו מקבל את המפתח.
- כשמספר החזרות מגיע לאפס, הרשת מסירה את הטריגר. הוסיפו חזרות לפני כן באמצעות `trigger mint --id "$TRIGGER_ID" --repetitions 3`, או רשמו את הטריגר מחדש.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [בדיקות אינטגרציה של טריגרים שפועלים לפי קריאה בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [בדיקות אינטגרציה של אירועים וטריגרים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [ביצוע הוראות הטריגר בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [טריגרים](/he/blockchain/triggers.md)
- [דוגמאות לטריגרים](/he/blockchain/trigger-examples.md)
- [אירועים](./stream-events.md)
