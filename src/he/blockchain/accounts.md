---
translation_locale: he
translation_source: /blockchain/accounts.md
translation_source_hash: 05ab9cf2fa63de6ce76c3dbfbcb818b80873f8bb83845a47f0a5d7d9ebf2ec88
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# חשבונות {#accounts}

חשבון הוא ישות שיכולה לחתום על עסקאות ולהחזיק בבעלותה חלקים ממצב ספר החשבונות. `AccountId` הוא קנוני ואינו מכיל דומיין: הוא נגזר מבקר החשבון ומקודד באופן קנוני כ-[I105](/he/reference/i105.md). הקשר קריא של דומיין ומרחב נתונים שייך לקישורים נפרדים של כינויי חשבון.

## מבנה {#structure}

`Account` רשום מכיל:

- `id`: ה-`AccountId` הקנוני
- `metadata`: מטא-נתונים שרירותיים של החשבון
- `label`: כינוי יציב אופציונלי
- `uaid`: מזהה חשבון אוניברסלי אופציונלי המשמש בתהליכים של SORA Nexus
- `opaque_ids`: מזהים אטומים שקשורים ל-UAID של החשבון

מטען העסקה שמשמש ליצירת חשבון הוא `NewAccount`. הוא כולל את אותם שדות זהות, מטא-נתונים, תווית, UAID ומזהה אטום שבהם משתמש החשבון הרשום, וכן `controller` אופציונלי.

`uaid` משלים את `AccountId` הקנוני ואינו מחליף אותו. השתמשו בו כאשר שירותי SORA Nexus זקוקים למזהה יציב של משתמש או ארגון בין מרחבי נתונים, לרישום שומר פרטיות או לחיפוש יכולות שירות. סביבת הריצה שומרת אינדקס חד־חד־ערכי בין UAID לחשבון, מחייבת צירוף של מזהים אטומים באמצעות UAID ודוחה מזהים אטומים כפולים או מתנגשים. ראו [FHE ו־UAID](/he/blockchain/sora-nexus-services.md#fhe-and-uaid) לתהליך בשכבת השירותים של SORA Nexus.

## בקרי חשבון {#account-controllers}

הבקר מגדיר איך החשבון מאשר פעולות. יש שני סוגים:

| בקר | איך הוא חותם |
| --- | --- |
| מפתח יחיד | זוג מפתחות אחד חותם עבור החשבון. תצורת ברירת המחדל של הלקוח משתמשת ב-Ed25519. |
| מרובה חתימות | כמה מפתחות חותמים. לכל מפתח יש משקל, ועסקה זקוקה לחתימות שסכום המשקלים שלהן מגיע לסף. |

מזהה החשבון הוא התחייבות לבקר: ערך באורך קבוע שמזהה את המפתח או את המדיניות אך אינו חושף אותם. הרשת רושמת את המפתח של חשבון בעל מפתח יחיד כשהחשבון חותם לראשונה. חשבון מרובה חתימות חייב להצהיר על המדיניות שלו בעת הרישום. ראו [חשבונות מרובי חתימות](/he/cookbook/multisig.md).

תצורת הלקוח שומרת את החשבון החותם בנפרד מתצורת העמית:

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

לפורמטים של המפתחות, ראו [תצורת הלקוח](/he/guide/configure/client-configuration.md) ו[יצירת מפתחות](/he/guide/security/generating-cryptographic-keys.md).

חשבון יכול גם לשנות את אופן השליטה בו:

- `AddSignatory`, `RemoveSignatory` ו-`SetAccountQuorum` משנות מדיניות מרובת חתימות. החשבון עצמו חותם עליהן.
- `SetAccountRecoveryPolicy` ממנה אפוטרופוסים לחשבון שיש לו כינוי. אם הבעלים מאבד את המפתח, מספר מספיק של אפוטרופוסים יכול לאשר מפתח חדש. השינוי נכנס לתוקף אחרי תקופת המתנה, שבמהלכה החשבון יכול לבטל אותו.
- `SetAccountSigningKeyV1` מוסיפה מפתח שני שחותם על בקשות API אך לעולם לא על עסקאות. הרשת חייבת להפעיל קודם את התכונה הזאת.

ראו את [חומר העזר להוראות](/he/reference/instructions.md#accounts-and-aliases).

## ניסוי ב-Taira {#try-it-on-taira}

הציגו כמה מזהי חשבון קנוניים מרשת הבדיקות הציבורית Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

כדי לבחון את הנכסים של חשבון, העתיקו מזהה חשבון מהקריאה הראשונה וקודדו אותו ל-URL לפני שאתם מציבים אותו בנתיב. קטע ה-Python הזה עושה זאת עבור החשבון הראשון ברשימה:

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

אלו פעולות קריאה ציבוריות. יצירה או עדכון של חשבון הם עסקה חתומה, ולכן נדרשת הגדרת Taira עם מימון משירות חלוקת כספי הניסוי, כמתואר ב־[פיתוח על SORA Nexus באמצעות Taira ו־Minamoto](/he/get-started/sora-nexus-dataspaces.md).

## רישום והרשאות {#registration-and-permissions}

רישום וביטול רישום של חשבונות נעשים באמצעות ההוראות הכלליות [`Register` ו-`Unregister`](/he/blockchain/instructions.md#un-register). כברירת מחדל, כל חשבון רשום יכול לרשום חשבון אחר.

רק החשבון עצמו, או חשבון שמחזיק ב-`CanUnregisterAccount` עבורו, יכול לבטל את הרישום שלו. חשבון אינו יכול לשלם את העמלה על ההסרה של עצמו, מפני שההסרה מוחקת גם את היתרה שממנה משולמת העמלה. השתמשו במממן עמלות, או העניקו `CanUnregisterAccount` לחשבון אחר ותנו לו לשלוח את ההוראה.

Iroha יכולה גם ליצור חשבון כשהוא מקבל לראשונה נכס או NFT. פרמטר השרשרת `iroha:default_account_admission_policy` שולט בכך:

| הגדרה | משמעות | ברירת מחדל |
| --- | --- | --- |
| `mode` | `ImplicitReceive` יוצר חשבונות בקבלה הראשונה. `ExplicitOnly` מחייב רישום. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | המספר המרבי של חשבונות שעסקה אחת יכולה ליצור בדרך הזאת | 16 |
| `max_implicit_creations_per_block` | המספר המרבי של חשבונות שבלוק אחד יכול ליצור בדרך הזאת | ללא הגבלה |
| `implicit_creation_fee` | העמלה על כל חשבון שנוצר בדרך הזאת | אין |
| `min_initial_amounts` | הסכום הקטן ביותר בקבלה הראשונה, לכל הגדרת נכס | אין |
| `default_role_on_create` | התפקיד שהחשבון החדש מקבל | אין |

אחרי הרישום, חשבון יכול:

- לחתום על עסקאות
- להחזיק נכסים ו-NFT
- להיות הבעלים של דומיינים, הגדרות נכסים, טריגרים וחוזים
- לקבל תפקידים ואסימוני הרשאה
- לשמור מטא-נתונים
- להשתתף בתהליכי כינויים, החלפת מפתחות, שחזור וזהות של SORA Nexus כאשר תכונות אלו מופעלות

## פתרון בעיות זהות {#troubleshooting-identity-issues}

אם עסקה נדחית באופן לא צפוי, בדקו ש:

- המפתח הציבורי של הלקוח תואם למפתח הפרטי שמשמש לחתימה
- החשבון קיים: הוא נרשם, או שקיבל נכס
- לחשבון החותם יש ההרשאות שההוראה דורשת
- שדות חשבון קפדניים משתמשים במזהה חשבון I105 קנוני, ואילו שמות קריאים מפוענחים באמצעות קישור פעיל של כינוי חשבון

ראו גם:

- [הרשאות](/he/blockchain/permissions.md)
- [מטא-נתונים](/he/blockchain/metadata.md)
- [תצורת הלקוח](/he/guide/configure/client-configuration.md)
- [מרחבי הנתונים של SORA Nexus](/he/get-started/sora-nexus-dataspaces.md)
