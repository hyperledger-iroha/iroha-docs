---
translation_locale: he
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# תפעול Iroha 3 באמצעות ה-CLI {#operate-iroha-3-via-cli}

הקובץ הבינארי `iroha` הוא לקוח שורת הפקודה של Iroha 3. השתמשו בו כדי להריץ שאילתות על מצב ספר החשבונות, לשלוח עסקאות ולבחון נקודות קצה למפעילים.

## 1. דרישות מוקדמות {#_1-prerequisites}

הפעילו קודם רשת מקומית:

- [הפעלת Iroha 3](./launch-iroha.md)

הדוגמאות שלהלן מניחות ש-`iroha` נמצא ב-`PATH` שלכם, ומשתמשות בתצורת הלקוח שנוצרה עם הרשת המקומית ב[הפעלת Iroha 3](./launch-iroha.md):

```bash
./localnet/client.toml
```

## 2. הגדרה בסיסית של ה-CLI {#_2-basic-cli-setup}

הציגו את העזרה הראשית:

```bash
iroha --help
```

לכל קבוצה ולכל פקודה יש עזרה משלה, למשל `iroha ledger asset --help`. ה-CLI מחולק לקבוצות הפקודות הראשיות האלה:

| קבוצה | למה היא משמשת |
| --- | --- |
| `account` | חשבונות והמטא-נתונים, התפקידים, ההרשאות וההיסטוריה שלהם |
| `ledger` | דומיינים, נכסים, NFT, תפקידים, פרמטרים, חשבונות מרובי חתימות, בלוקים ואירועים |
| `tx` | סטטוס של עסקאות, אצוות וכלי עזר לעסקאות |
| `explorer` | עדכוני סייר הבלוקצ'יין עם מסננים ועימוד |
| `trigger` | רישום, בחינה והרצה של טריגרים |
| `contract` | קוד חוזים, כינויים, קריאות, פונקציות קריאה וניפוי שגיאות מקומי |
| `app` | כלי עזר של API ליישומים, כגון הגדרת כינויים וממשל |
| `dataspace` | תכנון, החלה ובדיקה של הגדרת מרחב נתונים |
| `ops` | אבחון למפעילים |
| `taira` | רשת הבדיקות Taira: אבחון, ברז והצטרפות |
| `tools` | המרת כתובות, כלי עזר למפתחות וכלים נוספים למפתחים |
| `offline`, `soracloud`, `sccp` | מקודדים ודוחות לא מקוונים, שירותי יישומים של SoraCloud, והעברות והוכחות בין שרשראות של SORA |

אפשרויות גלובליות נכתבות לפני שם הקבוצה:

| אפשרות | השפעה |
| --- | --- |
| `--config <PATH>` | בוחרת את קובץ תצורת הלקוח |
| `--fee-payer authority` | החשבון החותם משלם את עמלת העסקה; כל עסקה שנשלחת מחייבת משלם עמלה מפורש |
| `--output-format text` או `json` | בוחרת את פורמט הפלט; ברירת המחדל היא טקסט במסוף ו-JSON כשהפלט מופנה לתוכנית אחרת |
| `--machine` | מצב אוטומציה קפדני: פלט JSON וללא תצורה חלופית |

כדי שמממן ישלם במקומכם, השתמשו ב-`--fee-payer sponsor` עם `--fee-program` ו-`--fee-program-revision` של המממן.

## 3. ניסוי ברשת הבדיקות הציבורית Taira {#_3-try-the-public-taira-testnet}

אפשר לנסות בדיקות קריאה בלבד ב-Taira לפני שמריצים עמית מקומי או יוצרים חותם. הפקודות האלה משתמשות בנקודות קצה ציבוריות של JSON ב-Torii ואינן מוציאות XOR של רשת הבדיקות.

בדקו את הסטטוס של Taira:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

הצגת הדומיינים הגלויים לקורא שלא עבר אימות:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

הציגו כמה הגדרות נכסים ואת ההיצע הנוכחי שלהן:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

אם יש לכם הקובץ הבינארי הנוכחי של `iroha`, הריצו את כלי האבחון ל-Taira:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

צרו את `taira.client.toml` רק כשאתם מוכנים לבדוק פקודות חתומות. ראו [התחברות למרחבי הנתונים של SORA Nexus](/he/get-started/sora-nexus-dataspaces.md) לקובץ התצורה ו[קבלת XOR לבדיקות ב-Taira](/he/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) לברז. אל תריצו פקודות כתיבה מול Taira לפני שהברז הפקיד כספים בחשבון.

אחרי שהיתרה מופיעה, שלחו עסקה קטנה:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. פקודות בסיסיות לספר החשבונות {#_4-basic-ledger-commands}

הציגו את כל הדומיינים:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

לפקודות הרשימה יש אפשרויות משותפות: `--filter`, `--sort`, `--select`, `--limit` ו-`--cursor`. למשל, הציגו את הגדרות הנכסים עם שני שדות בלבד:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

קראו את יתרת ה-XOR של חשבון הלקוח:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

שלחו עסקת ping פשוטה:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

פקודה ששולחת עסקה מחשבת אומדן עמלה, חותמת, שולחת וממתינה עד שהעסקה מוחלת. הקבלה מכילה את ה-`hash` של העסקה. השתמשו בו כדי לאתר אותה שוב:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

קראו בלוק שנוצר לאחרונה או הירשמו לאירועי בלוקים:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` מדפיס כל אירוע כ-Norito בקידוד Base64. כדי לקרוא אירועים כ-JSON, השתמשו ב[נקודת הקצה של זרם האירועים](/he/cookbook/stream-events.md).

### יצירת דומיין {#create-a-domain}

דומיין הוא שם בחכירה, ולכן ל-`ledger domain` אין פקודת `register`. ארנק Musubi מחשב את דמי החכירה לשנה אחת, משלם אותם ורושם את הדומיין לחשבון שלכם:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` מעתיק את החותם למאגר הארנקים הפרטי של Musubi בשם `local`. בלי `--wallet`, שתי הפקודות משתמשות בארנק ששמו `default`.

לקוח `iroha` יכול לעשות את אותו הדבר מתוך הצהרת כוונה ב-JSON שאתם בודקים קודם. [ה-API של רשם SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) מתאר את הצהרת הכוונה. החילו את התוכנית בתוך דקה, או צרו אותה מחדש:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

הצהרת הכוונה מקבעת את מזהה מרחב הנתונים, את חשבון הבעלים הקנוני, את תקופת החכירה ואת תנאי האומדן הנוכחיים. אל תעתיקו ידנית ערכים של תנאי אומדן מרשת אחרת.

## 5. פקודות למפעילים {#_5-operator-commands}

פקודות קונצנזוס למפעילים דורשות מפתח שהמאמתים מקבלים. אל תשמרו אותו ב-`client.toml`; העבירו במפורש את הקובץ, שרק הבעלים יכול לקרוא. הנתיב חייב להיות מוחלט. הרשת המקומית שנוצרה כוללת מפתח כזה:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

אבחון לא מחייב של התור, של שרשרת העיבוד, של הבחירות ושל הנתיבים:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

נתיבי הקונצנזוס ומצבו של הצומת הזה בכל אחד מהם:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

ראיות שנרשמו להתנהגות פסולה של מאמתים:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

חלק מפקודות המפעיל, כגון `ops sumeragi params`, דורשות גם צומת עם [פרופיל הטלמטריה](/he/reference/torii-endpoints.md#telemetry-profiles) `developer` או `full`. הרשת המקומית שנוצרה משתמשת ב-`extended`. כדי לקרוא את הפרמטרים שבשרשרת בלי מפתח מפעיל, השתמשו בפקודה:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. לאן ממשיכים מכאן {#_6-where-to-go-next}

- [ספר המתכונים](/he/cookbook/)
- [מדריכים מעשיים ל-SDK](/he/guide/tutorials/)
- [נקודות הקצה של Torii](/he/reference/torii-endpoints.md)
- [עבודה עם הקבצים הבינאריים של Iroha](/he/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

כדי לכתוב את חומר העזר המלא של הפקודות לקובץ Markdown, הריצו:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
