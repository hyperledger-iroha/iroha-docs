---
translation_locale: he
translation_source: /blockchain/transactions.md
translation_source_hash: 7381d8d8b210157ea5e9e4689570f44a5a83682dfd5f7768fe8c8a632ba559e4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# עסקאות {#transactions}

**עסקה** היא בקשה חתומה לבצע עבודה בבלוקצ'יין. המטען לביצוע מקבל אחת מהצורות האלה:

| גרסה של `Executable` | תוכן |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | רצף מסודר של [הוראות](./instructions.md) |
| `ContractCall` | קריאה לנקודת כניסה אחת של חוזה שנפרס |
| `Batch` | תערובת מסודרת של הוראות וקריאות לחוזים |
| `Ivm` | בייטקוד IVM שרץ פעם אחת ואינו נפרס |
| `IvmProved` | בייטקוד IVM עם הוכחה של הביצוע שלו. הרשת אינה מקבלת אותו: התור דוחה כל עסקה כזאת |

ראו [חוזים חכמים](./smart-contracts.md) למודל הביצוע הנוכחי של חוזים.

עסקה היא אטומית. כל ההוראות והקריאות לחוזים שלה נכנסות לתוקף יחד, לפי הסדר, או שאף אחת מהן אינה נכנסת לתוקף.

עסקאות מבצעות עבודה שמשנה מצב או מריצה קוד. בחינה לקריאה בלבד משתמשת בשאילתות חתומות או בנקודות קצה ציבוריות לקריאה, ואינה יוצרת עסקה.

עסקה שנקלטה בבלוק שאושר סופית נשמרת עם תוצאת הביצוע שלה, גם אם הביצוע נדחה. בקשות שנדחו לפני הקליטה בבלוק, כגון מעטפת לא תקינה או עסקה שהתור סירב לקבל, אינן נשמרות בבלוק.

## מה עסקה מכילה {#what-a-transaction-contains}

השולח חותם על כל השדות האלה, ולכן איש אינו יכול לשנות אותם בדרך:

| שדה | משמעות |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | ה-`NetworkId`, שנגזר מבלוק הבראשית. עסקה שנחתמה לרשת אחת אינה תקפה בכל רשת אחרת, גם אם שתיהן משתמשות באותו מזהה שרשרת |
| `authority` | החשבון ששולח את העסקה ושההרשאות שלו חלות עליה |
| `creation_time_ms` | מתי הלקוח יצר את העסקה |
| `time_to_live_ms` | כמה זמן העסקה יכולה להמתין. אחר כך תוקפה פג. שדה חובה, ולכל היותר יום אחד כברירת מחדל |
| `nonce` | מספר אופציונלי שמבדיל בין שתי עסקאות זהות בכל השאר |
| `instructions` | המטען לביצוע |
| `fee_payment` | מי משלם את העמלות, ומה הסכום המרבי שהוא מסכים לשלם |
| `metadata` | [מטא-נתונים](./metadata.md) אופציונליים |
| `attachments` | הוכחות אופציונליות שההוראות משתמשות בהן |

`fee_payment` נוקב בחשבון החותם או בתוכנית מימון שבספר החשבונות. הוא יכול לקבוע חיוב מרבי לכל סוג של עמלה, והוא נושא את מגבלת הגז, שהיא חובה כשהעסקה מריצה חוזה או בייטקוד IVM. החתימה מכסה את המגבלה הזאת, ולכן עסקה לעולם אינה יכולה לעלות יותר ממה שהשולח שלה הסכים לו. מפתחות המטא-נתונים `fee_sponsor`, `gas_limit` ו-`gas_asset_id` נדחים.

חשבון שמפתח אחד שולט בו חותם פעם אחת. חשבון עם מדיניות מרובת חתימות נושא את החתימות של די חברים כדי לעמוד במדיניות.

הרשת מגבילה את הגודל של כל עסקה. ברירות המחדל הן פרמטרים בשרשרת שהממשל יכול לשנות:

| פרמטר | ברירת מחדל |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | יום אחד |

## מה קורה לעסקה {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. עמית מקבל את העסקה ומכניס אותה לתור.
2. מאמת לוקח אותה מהתור ומכניס אותה לבלוק.
3. אם כל ההוראות מצליחות, העסקה מאושרת.
4. אם הוראה אחת נכשלת, העסקה נדחית ואינה משנה דבר, מלבד עמלה אם יש.
5. אם היא ממתינה זמן רב יותר מאורך החיים שלה, תוקפה פג והיא לעולם אינה מתבצעת.

</FlowScene>

| סטטוס | משמעות |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | עמית קיבל את העסקה, והיא ממתינה לבלוק |
| `Expired` | היא המתינה זמן רב יותר מאורך החיים שלה ולא תתבצע |
| `Approved` | היא רצה בהצלחה בבלוק |
| `Rejected` | היא רצה בבלוק ונכשלה. היא לא שינתה דבר, מלבד עמלה אם יש, והסיבה נשמרת |

עסקה היא סופית כשהבלוק שלה מאושר סופית, ושאילתות רואות את ההשפעות שלה כשהבלוק מוחל. גם `submit_transaction_and_wait` של לקוח Rust וגם `iroha tx status --wait` ממתינות לנקודה הזאת. בקשת HTTP שהתקבלה פירושה רק שעמית אחד הכניס את העסקה לתור.

להעברת נכסים ששומרת על הפרטיות, ראו [עסקאות אנונימיות](./anonymous-transactions.md). עסקאות אנונימיות משתמשות בשטרות מוגנים של נכסים, בהתחייבויות, במאיינים ובהוכחות באפס ידיעה, במקום בשינויי יתרה ציבוריים בין חשבונות.

לראיות הוכחה על השפעות נבחרות של ביצוע גלוי, ראו [FastPQ](./fastpq.md). FastPQ משתמש בנתוני העד של הביצוע אחרי הרצה רגילה של עסקאות, ובונה אצוות הוכחה דטרמיניסטיות למעברי מצב נתמכים.

## ניסוי ב-Taira {#try-it-on-taira}

השתמשו בנקודות הקצה של הסייר כדי לבחון בלוקים אחרונים וסטטוסים של עסקאות ב-Taira הציבורית בלי חשבון לחתימה:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

הסייר כותב גיבוב בצורה `hash:<HEX>#<CHECKSUM>`. נקודת הקצה של הפרטים מקבלת רק את החלק ההקסדצימלי, וזה גם מה שה-CLI וה-SDK מדפיסים:

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

זו עדיין קריאה בלבד. שליחת עסקה דורשת מעטפת Norito חתומה לרשת Taira, תשלום עמלה וחשבון Taira שקיבל כספים מהברז.

לדוגמאות ב-Taira שמשלמות עמלה, שמרו את כלי העזר לברז מתוך [קבלת XOR לבדיקות ב-Taira](/he/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) בשם `taira_faucet_claim.py`, ואז הפקידו קודם כספים בחשבון החותם דרך הברז הציבורי:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

curl -fsS https://taira.sora.org/v1/accounts/faucet/puzzle | jq .
python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

אם נקודת הקצה של חידת הברז או של הבקשה מחזירה `502`, המתינו ונסו שוב לפני שאתם מנפים שגיאות בעסקה עצמה.

אחר כך שלחו עסקה קטנה. `--fee-payer authority` אומרת שהחשבון החותם משלם את העמלה. ה-CLI מבקש אומדן מהצומת, חותם על העסקה וממתין עד שהיא מוחלת:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

ראו [שליחת עסקאות ואימותן](/he/cookbook/submit-and-verify-transactions.md) למתכון המלא.

## עסקאות לא מקוונות {#offline-transactions}

ל-Iroha יש שני תהליכי עבודה לעסקאות לא מקוונות:

- **חתימה לא מקוונת** יוצרת עסקה חתומה רגילה בזמן שמכשיר החתימה מנותק. העסקה אינה מעובדת עד שלקוח מקוון שולח את המעטפת החתומה ל-Torii, ולכן היא עדיין צריכה מזהה רשת, חשבון חותם, הרשאות, עמלות ואורך חיים נכונים.
- **מזומן לא מקוון של Kagemusha** טוען כסף לארנק בזמן שהוא מקוון, מאפשר לשני ארנקים לשלם זה לזה כששניהם מנותקים, ומחזיר את הכסף לספר החשבונות מאוחר יותר. ספר החשבונות אינו יכול לראות תשלום לא מקוון עד שארנק חוזר להיות מקוון. התהליך הזה ממומש אבל עדיין אינו כשיר לכסף אמיתי. ראו [תשלום לא מקוון](/he/blockchain/payments.md#pay-offline).

## יצירת עסקה {#create-a-transaction}

זוהי דוגמה ליצירת עסקה חדשה עם ההוראה `Grant`. בעסקה הזאת Mouse מעניק ל-Alice את התפקיד שצוין (`role_id`). ראו את [הדוגמה המלאה](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` מגיע מתצורת הלקוח. ביישום, השתמשו בלקוח מתוך [המדריך המעשי ל-Rust](/he/guide/tutorials/rust.md), שגם מחשב את אומדן העמלה ושולח את העסקה.
