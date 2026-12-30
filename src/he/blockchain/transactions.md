---
translation_locale: he
translation_source: /blockchain/transactions.md
translation_source_hash: 4a8623105d3a3852421bdfeca9a8cdae90aa1b0668afc5601b63eba4dbd8947b
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# עסקאות {#transactions}

**עסקה** היא בקשה חתומה לביצוע עבודה בשרשרת. תוכן הבקשה יכול להיות רצף מסודר של [הוראות](./instructions.md), קריאה לחוזה, קוד בתים של IVM או ביצוע מוכח של IVM. למודל ההפעלה של חוזים ראו [חוזים חכמים](./smart-contracts.md).

עסקים מבצעים עבודות שינויים במצב או ביצועיות. בדיקת קריאה בלבד משתמשת בשאילתות חתומות או נקודות קצה קריאה ציבוריות ולא יוצרת עסקאות.

עסקאות שנערכו בבלוק commit מאוחסרות עם תוצאה ביצועה, כולל סירוב ביצוע. בקשות שנערכו לפני קבלת הבלוק, כגון מעטפה לא חוקית או עסקאות שנסרבו על ידי השורה, אינן מאוחסות בלוק.

עבור תנועת נכסים שמרות על פרטיות, ראה [עסקים אנונימיים](./anonymous-transactions.md). עסקי אנונימיים משתמשים בנקודות נכסים מחוסרות, התחייבויות, ביטוליות וראיות של ידע אפס במקום שינויים בשווי חשבונות ציבוריים.

עבור ראיות הוכחה על אפקטים יישומים שקופים נבחרים, ראה [FastPQ](./fastpq.md). FastPQ צורך עדים ביצוע לאחר ביצוע עסקאות נורמלי ובונה סוגי ראיות דטרמיסטיות עבור המעברים של מצב תומכים.

בעץ בעל שלושה עלים, ערך הגיבוב של העלה האחרון עובר לרמה הבאה ללא שינוי. למאמת דרוש ערך גיבוב של צומת אח אחד, ועליו לאמת הן את השורש והן את מספר העלים. שמירת ערכי הביניים של הגיבוב במטמון מצמצמת את החישובים הנדרשים להוכחות הבאות. בדקו את תוצאת הביצוע בנפרד.

בזיכרון, `MerkleTree` מסמן צמתים חסרים באמצעות `None`. גם תא ריק תופס מקום בזיכרון. העץ לעולם אינו מחליף צומת חסר בערך גיבוב שכולו אפסים. אם שני צומתי הבן חסרים, מדלגים על חישוב ערך הגיבוב של צומת האב.

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## נסה את זה על Taira {#try-it-on-taira}

השתמשו במסלול Explorer כדי לבחון בלוקים ציבוריים Taira ומצבים של עסקאות חדשים ללא חשבון חתימה:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?page=1&per_page=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?page=1&per_page=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

כדי לעקוב אחר עסקאות שהפליקציה שלך הוציאה קודם לכן, עותק את `hash` מהרשימה ולבדוק את מסלול הפרטים של המחקור:

```bash
TX_HASH='<transaction-hash>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

זו עדיין פעולת קריאה בלבד. שליחת עסקה דורשת מעטפת Norito חתומה, מזהי שרשרת ורשת נכונים, משלם עמלות מפורש וחשבון Taira שמומן משירות חלוקת כספי הניסוי.

בדוגמאות הכרוכות בעמלה ב־Taira, מַמנו את החותם באמצעות התהליך המוכן שב־[קבלת XOR לניסוי ב־Taira](/he/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira), ואז בדקו את יתרת נכס העמלות:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET="$(
  curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
    | jq -er '.asset_definition_id'
)"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

אם מסלול של שירות חלוקת כספי הניסוי מחזיר `502`, המתינו ונסו שוב לפני שמתחילים לאבחן את העסקה עצמה.

לאחר מכן בחרו את משלם העמלות בעת שליחת העסקה. עם `--fee-payer authority`, החשבון החותם משלם, וה־CLI מציג את העמלה המדויקת בנכס העמלות של Taira לפני החתימה:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

## עסקאות לא מקוונות {#offline-transactions}

Iroha יש שתי זלילי עבודה של עסקאות מקוונת:

- **חתימה לא מקוונת** יוצרת עסקה חתומה רגילה בזמן שמכשיר החתימה מנותק. העסקה אינה מעובדת עד שלקוח מקוון שולח את המעטפה החתומה ל-Torii, ולכן היא עדיין זקוקה ל-chain ID הנכון, לסמכות, להרשאות, לעמלות ולמשך חיי העסקה הנכונים.
- **מזומן לא מקוון של Kagemusha** טוען ערך לארנק רשום הנתמך בחומרה בזמן שהוא מקוון, מאפשר תשלומים בין ארנקים כאשר שניהם לא מקוונים, ופורק את הערך הנותר לחשבון בספר החשבונות כשהארנק חוזר להיות מקוון.

Torii חושף מסלול שינוי אחד של Kagemusha, `POST /v1/kagemusha/enrollment`. הוא מקבל מסגרות רישום מסוג `application/x-norito` המאומתות באמצעות החשבון, ומחזיר תגובות פרטיות שאסור לשמור במטמון. מסלולי קריאה של ה־SDK החתומים באמצעות החשבון תחת `/v1/kagemusha/{scheme}/wallets/{wallet}/` מחזירים קבלות Load וראיות סופיות עבור פעולות Load ועבור ניסיונות Activate ו־Unload של המתקשר; הם אינם מופיעים ב־`/openapi.json`. תגובה לבדה אינה מבססת סופיות: ליבת הארנק הנטיבית המשותפת ל־Swift ול־Android SDKs מאמתת את תעודת ה־commit של Sumeragi מול בלוק הבראשית ותקופות המאמתים שאומתו אצלה באופן עצמאי, לפני שהיא משתמשת בפעולת Load או מאשרת ניסיון. הצד של ספר החשבונות במחזור החיים משתמש בעסקאות חתומות רגילות הנושאות הוראת `KagemushaWalletLedgerV1`:

| פעולה | מטרה |
| --- | --- |
| `Activate` | הפעלת ארנק רשום; אימות האתחול הנטיבי הוא חובה |
| `IssueLoad` | חיוב המשלם ורישום פעולת Load הבאה של הארנק באופן אטומי |
| `Unload` | תשלום תביעת Unload מלאה לחשבון שאליו היא קשורה, לכל היותר פעם אחת |
| `ClaimFee` | תשלום תביעת עמלה מלאה למוטב הקבוע שלה |
| `Abandon` | ביטול רישום שלא נעשה בו שימוש |

זרימת הטיפוסית היא:

1. רשמו את הארנק באמצעות `/v1/kagemusha/enrollment` עם ארנק בעל ממשק טיפוסים מוגדר ל־Swift או ל־Android, ואז הפעילו אותו.
2. שלחו עסקת `IssueLoad`. הביצוע בודק את המספר הסידורי הצפוי של פעולת Load הבאה ואת מזהה הבקשה שאינו אפס, ולכן ניסיון חוזר מיושן או ששונה נכשל. לאחר אובדן תגובה, קראו את קבלת Load המקורית במקום לחתום על פעולת Load נוספת.
3. החליפו ואמתו תשלומים מקומית בין הארנקים בזמן שהם לא מקוונים, ושמרו את מצב הארנק באופן עמיד לפני אישור כל העברה.
4. כשהארנק חוזר להיות מקוון, שלחו את תביעת Unload שלו והמתינו לסופיות.

פעולת Send שנרשמה מחייבת את המשלם לצמיתות. אין החזר, ביטול או היפוך עקב פסק זמן; לאחר אובדן אישור מסירה, המשלם יכול רק להציג שוב את אותם בייטים של Payment לנמען הקשור. פעולת Receive הופכת את הערך לבבעלות עמידה של הנמען, ללא התאמה או סליקה מאוחרות יותר. הנמען יכול להמשיך ולהוציא אותו במצב לא מקוון ברגע שהוכחת השושלת המקומית שלו מגיעה למצב הארנק הנוכחי שלו; הוכחה זו אינה זקוקה לרשת או לצד שכנגד. Payment קנוני הוא לכל היותר 10,034 בייטים, ללא תלות בהיסטוריית התשלומים. בקרות רגולטוריות אופציונליות, כגון מגבלות יומיות או חודשיות ותפוגת אישורים, מושבתות כברירת מחדל, ורק בקרה מופעלת יכולה לחייב ארנק לא מקוון להתחבר מחדש.

ערבויות אלה מניחות שימוש באפליקציית הארנק שפורסמה, על מערכת OS מקורית ולא פרוצה בטלפון. מפתחות תשלום המגובים בחומרה מגינים על המשמורת של מפתח החתימה, ואילו מצב התוכנה העמיד של האפליקציה אוכף יתרות והגנה מפני שידור חוזר. ראו את [התכנון של Kagemusha](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_single_design_proposal.md) המקובע.

Kagemusha עדיין לא עבר הסמכה לשחרור: ההסמכה המוניטרית בסביבה חיה, סקירת הטיעון המורכב לפרטיות ההוכחות, עמידות המצב ב־iOS והתנהגות השחזור, וכן רישום טלפונים, הפעלתם ותשלום באמצעותם במכשירים פיזיים, עדיין פתוחים. ראו את [יעדי ההסמכה](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_first_release_goals.md) המקובעים.

הנה דוגמה של יצירת עסקאות חדשות עם ההוראה `Grant`. בעסקה זו, Mouse מעניק ל-Alice את התפקיד המפורט (`role_id`). בדוק [הדוגמה המלאה ](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```
