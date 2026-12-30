---
translation_locale: he
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 7b6766959fe3a1882fd6b20188a6ceb1d3ac25a976d17b14230cdb686f16a675
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# הגדרת הלקוח {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

לקוחות Iroha CLI ו SDK משתמשים בקונפיגירציה של TOML. האספנה שולחת את ההפסד הנוכחי ל `defaults/client.toml`; רשתות מקומיות שנוצרות כותבות גם קישור מתאים `client.toml` בתיקון ההוצאת שלהם.

::: details תבנית תיקון הלקוח

<<< @/snippets/client.template.toml

:::

## שדות הליבה {#core-fields}

לכל הפחות, קונפיגורציה של לקוח מזהה את שרשרת, נקודת סוף Torii ואת חשבון החתימה:

```toml
chain = "00000000-0000-0000-0000-000000000000"
torii_url = "http://127.0.0.1:8080"

[account]
domain = "wonderland.universal"
public_key = "ed0120..."
private_key = "802620..."
```

- `chain` בוחר את שרשרת העסקאות המוצעות אליהן.
- `torii_url` מצביע על ה־API של Torii בצומת, הזמין דרך HTTP.
- `[account].domain` משמשת על ידי קיצוצים CLI וקידוד בוחר כתובת; הקאנוניקלי `AccountId` עצמו הוא ללא תחום .
- `[account].public_key` ו `[account].private_key` חותמים על עסקאות.

החשבון חייב כבר להתקיים בשרשרת. ברשת המקומית המוגדרת כברירת מחדל, מניפסט ה־genesis המצורף מטפל בכך.

::: info רגישות המקרה

שמות Iroha הם רגישים למקרה לאחר ניתוח קנוני. לדוגמה, `wonderland.universal`, `Wonderland.universal`, ו `looking_glass.universal` הם דומנים פשוטים נפרדים.

:::

## אימות בסיסי {#basic-authentication}

הסעיף האופציונלי `[basic_auth]` מוסיף כותרת HTTP מסוג `Authorization` לבקשות הלקוח. צומתי Iroha אינם מפרשים את פרטי ההזדהות האלה ישירות; השתמשו בהם כאשר Torii נמצא מאחורי proxy הפוך כגון Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## הגדרות העסקאות {#transaction-settings}

התנהגותו של העסקה מותאמת בקטע `[transaction]`:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` הוא תוחלת העסקה במילי שניות.
- `status_timeout_ms` שולטת כמה זמן הלקוח מחכה למצב העסקה.
- `nonce = true` מבקשת מהלקוח להוסיף סעיף כלשהו כדי שהמעשי חוזרים על עצמם יצרו חישובים שונים.

## קישור הגדרות {#connect-queue-settings}

לקוחות Iroha הנוכחיים יכולים גם להשתמש בקטע `[connect]` בחופשי למצב הזדר המקומי:

```toml
[connect]
queue_root = "./queue"
```

השתמש בזה כאשר זרימת עבודה זקוקה לאחסון קבוע בצד הלקוח.

## יצירת הגדרות {#generating-configurations}

עבור רשתות מקומיות חד פעמיות, מעדיפים Kagami כי הוא כותב קונפיג'ים מתאימים Iroha 3, גנזה, תסריטים, ו README:

```bash
kagami localnet --peers 4 --out-dir ./localnet
```

השתמשו ב- `./localnet/client.toml` עם CLI:

```bash
iroha --config ./localnet/client.toml ledger domain list all
```
