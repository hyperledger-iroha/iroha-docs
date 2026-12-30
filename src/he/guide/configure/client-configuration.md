---
translation_locale: he
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# תצורת הלקוח {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

לקוחות Iroha ב-CLI וב-SDK משתמשים בתצורת TOML. מאגר הקוד כולל את ברירת המחדל הנוכחית ב-`defaults/client.toml`; גם רשתות מקומיות שנוצרו כותבות `client.toml` תואם לתיקיית הפלט שלהן.

::: details תבנית תצורת הלקוח

<<< @/snippets/client.template.toml

:::

## בניית תצורת לקוח {#build-a-client-configuration}

בחר רשת והורד תבנית התחלה. החלף מצייני מיקום במחשב שלך. אמת את מזהי השרשרת והרשת מול המפעיל. שמור את המפתח הפרטי בקובץ נפרד.

<ClientTemplate />

## שדות הליבה {#core-fields}

תצורת לקוח מזהה לכל הפחות את השרשרת, את הרשת, את נקודת הקצה של Torii ואת החשבון החותם:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` בוחר את השרשרת שהעסקאות הנשלחות שייכות אליה.
- `network_id_file` נוקב בקובץ `genesis.expected_hash` ש-Kagami כותב ליד בלוק הבראשית החתום. כדי לכתוב את הערך בקובץ עצמו, השתמשו ב-`network_id = "hash:..."`. הגדירו בדיוק אחד מהשניים. מזהה הרשת נובע מבלוק הבראשית, ולכן הוא מבחין בין שתי רשתות עם אותו מזהה שרשרת.
- `network_id` הוא זהות הרשת הנגזרת מה־genesis, שאליה נקשרת כל בקשה חתומה. הגדירו בדיוק אחד מבין `network_id` ו־`network_id_file`; צומת מפרסם את הערך ב־`GET /v1/accounts/capabilities`.
- `torii_url` מצביע על HTTP API של Torii בעמית.
- `[account].chain_discriminant` בוחר את קידומת הרשת של [כתובות חשבון I105](/he/reference/i105.md). ברשת SORA ציבורית אפשר לכתוב במקום זאת `profile = "taira"` או `profile = "minamoto"`.
- `[account].public_key` והמפתח הפרטי שלו חותמים על עסקאות. הגדירו בדיוק אחד מבין `private_key_file` ו-`private_key`. קובץ מפתח חייב להיות קובץ רגיל שרק הבעלים שלו יכול לקרוא.

מפתחות לא מוכרים נדחים. במזהה חשבון אין דומיין, ולכן ל-`[account]` אין שדה `domain`.

החשבון חייב כבר להתקיים בשרשרת. ברשת המקומית של ברירת המחדל, מניפסט הבראשית המצורף מטפל בכך.

## אימות בסיסי {#basic-authentication}

הסעיף האופציונלי `[basic_auth]` מוסיף לבקשות הלקוח כותרת HTTP `Authorization`. עמיתי Iroha אינם מפרשים ישירות את פרטי האימות האלה; השתמשו בהם כש-Torii נמצא מאחורי פרוקסי הפוך כגון Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## הגדרות עסקאות {#transaction-settings}

את התנהגות העסקאות מגדירים בסעיף `[transaction]`:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` הוא משך החיים של העסקה באלפיות שנייה.
- `status_timeout_ms` קובע כמה זמן הלקוח ממתין לסטטוס של עסקה.
- `nonce = true` מבקש מהלקוח לכלול ערך חד-פעמי, כדי שעסקאות חוזרות יפיקו ערכי גיבוב שונים.

הערכים המוצגים הם ברירות המחדל. `time_to_live_ms` חייב להיות לפחות 1000, ו-`status_timeout_ms` אינו יכול להיות ארוך מ-`time_to_live_ms`.

התצורה אינה אומרת מי משלם את עמלות העסקאות. ב-CLI, בחרו את המשלם בכל פקודה ששולחת עסקה, למשל `--fee-payer authority`.

## דריסת ערכים באמצעות משתני סביבה {#environment-overrides}

ה-SDK וה-CLI קוראים את המשתנים האלה. משתנה מוגדר גובר על הקובץ:

| משתנה | שדה |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## הגדרות התור של Connect {#connect-queue-settings}

ה-CLI של `iroha` קורא גם סעיף אופציונלי `[connect]` עבור המצב המקומי של התור:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

ה-CLI משתמש בתיקייה הזאת כדי לבדוק ולייצא נתוני אבחון של התור של [Iroha Connect](/he/cookbook/wallet-connect.md). ברירת המחדל היא `~/.iroha/connect`. הסעיף שייך ל-CLI: תוכנית שטוענת את אותו קובץ באמצעות ה-SDK של Rust חייבת להסיר אותו קודם.

## יצירת קובצי תצורה {#generating-configurations}

לרשתות מקומיות זמניות, העדיפו את Kagami, מפני שהוא כותב קובצי תצורה תואמים של Iroha 3, בלוק בראשית, סקריפטים ו-README:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

הפעילו את העמיתים באמצעות `bash ./localnet/start.sh`, ואז השתמשו עם ה-CLI בקובץ `./localnet/client.toml` שנוצר:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

לרשת של מחשבים נפרדים, `kagami network create` כותבת `client.toml` לחשבון המפעיל. ראו [מפתחות לפריסת רשת](/he/guide/configure/keys-for-network-deployment.md).
