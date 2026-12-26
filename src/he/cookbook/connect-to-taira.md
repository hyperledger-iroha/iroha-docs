---
translation_locale: he
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# התחברות ל-Taira {#connect-to-taira}

## התוצאה {#outcome}

ודאו ש-Taira נגישה, גזרו את מזהה החשבון הקנוני I105 מתצורת לקוח מקומית, הפקידו בחשבון החותם XOR של רשת הבדיקות ושלחו עסקת בדיקה אחת עם אומדן עמלה. המתכון הזה לעולם אינו שולח כתיבה ל-Minamoto.

## דרישות מוקדמות {#prerequisites}

- `curl`, `jq`, Python 3.11 ואילך, והקבצים הבינאריים `iroha` ו-`kagami` מתוך [התקנת Iroha 3](/he/get-started/install-iroha.md).
- קובץ `taira.client.toml` שנוצר עם השרשרת, מזהה הרשת, נקודת הקצה ופרופיל החשבון של Taira ועם מפתח ייעודי לרשת הבדיקות. פעלו לפי [יצירת תצורת לקוח ל-Taira](/he/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config), ושמרו את הקובץ ואת המפתח שלו מחוץ לבקרת הגרסאות.

## שלבים {#steps}

### 1. הבחנה בין חיות למוכנות {#_1-separate-liveness-from-readiness}

`/livez` ו-`/readyz` הן בדיקות בטקסט פשוט, ו-`/status` מחזירה JSON. צומת פועל יכול להחזיר `503` מ-`/readyz` באופן תקין כשהוא עדיין אינו יכול להשתתף בקונצנזוס.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

השתמשו ב-`/livez` רק כדי לקבוע אם התהליך משיב. השתמשו ב-`/readyz` כדי להחליט אם להפנות אליו תעבורה. היא משיבה `Ready`, או `503` עם משפט אחד שמציין את הסיבה.

### 2. הרצת האבחון הציבורי {#_2-run-the-public-diagnostics}

הבדיקה הזאת היא לקריאה בלבד ואינה טוענת את תצורת החותם:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

אל תמשיכו לפעולת כתיבה כשכלי האבחון מדווח על כשל ודאי של DNS, TLS, השרשרת או נקודת הקצה. תור ציבורי רווי הוא מצב זמני; המתינו ונסו שוב לפי מדיניות עם מספר ניסיונות מוגבל.

### 3. גזירת מזהה החשבון ב-Taira בלי להדפיס סוד {#_3-derive-the-taira-account-id-without-printing-a-secret}

קראו מן התצורה רק את המפתח הציבורי, ואז קודדו אותו עם פרופיל I105 של Taira. מזהה חשבון אינו מכיל דומיין.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

הפלט הוא כתובת I105 קנונית בלי דומיין. שמות כגון `wallet@payments.universal` הם כינויים, וחובה לפענח אותם לפני שמשתמשים בהם בשדות חשבון קפדניים.

### 4. בקשה לקבלת XOR ברשת הבדיקות {#_4-claim-testnet-xor}

Taira גובה עמלות ב-XOR (`xor#universal`). קראו את מדיניות הברז, הכינו בקשה חתומה ושלחו אותה. הברז יוצר את החשבון שלכם אם אינו קיים ומשלם את העמלות של הבקשה.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` פותרת את חידת הוכחת העבודה של הברז ושומרת את הבקשה החתומה בתיקייה חדשה. `submit` שולחת אותה וממתינה לתוצאה. אחר כך קראו את היתרה:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` ואחריה `musubi wallet fund` מבצעות את אותה עבודה בשתי פקודות, עם מפתח ש-Musubi מנהל.

## אימות {#verify}

שלחו הוראת יומן, שמרו את קבלת ה-JSON והמתינו לסופיות במצב Applied. הבחירה המפורשת `--fee-payer authority` היא חלק ממה שאתם חותמים עליו, וה-CLI משיג אומדן עמלה מדויק לפני החתימה. כשמשמיטים את `--no-wait`, השליחה ממתינה לאישור; קריאת הסטטוס המפורשת מוכיחה את המצב הסופי בשרשרת העיבוד.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

הפקודה האחרונה מצליחה רק אחרי שהעסקה מגיעה למצב הסופי `Applied`. שמרו את הגיבוב בראיות הבדיקה; לעולם אל תשמרו איתו את המפתח הפרטי או את תצורת הלקוח המלאה.

## פתרון בעיות {#troubleshooting}

- `/readyz` עשויה להחזיר `503` בזמן ש-`/livez` ו-`/status` פועלות. המתינו לצומת; יצירת מפתחות מחדש לא תשנה את המוכנות שלו.
- תגובת `404` מן הברז פירושה שלפריסה אין ברז. `502` או פסק זמן הם כשל בשירות הציבורי; נסו שוב מאוחר יותר. אם `submit` נקטעה, הריצו `taira account faucet resume --journal ./taira-faucet-journal` לפני שאתם מכינים בקשה נוספת.
- שגיאה במזהה הרשת פירושה ש-Taira אופסה או שהתצורה מיועדת לרשת אחרת. השוו את `network_id` לערך שהמפעיל מפרסם.
- שגיאת קידומת של I105 פירושה שהמפתח הציבורי קודד עם הפרופיל הלא נכון. הריצו שוב את `iroha tools address convert --profile taira`.
- דחייה של אומדן העמלה פירושה בדרך כלל שלחשבון החותם אין XOR, או שלא נבחר במפורש משלם עמלה.
- רישום, הנפקה או ניהול של מרחבי שמות עדיין עלולים להידחות אחרי שהבדיקה הזאת מצליחה. הפעולות האלה דורשות הרשאות נפרדות בסביבת הריצה; תרגלו אותן ברשת המקומית שנוצרה בכלי כשלא הוענקה לכם גישה ב-Taira.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [קוד המקור של האבחון ושל הברז ב-CLI של Taira בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [קוד המקור של בחירת עמלה מפורשת ושליחה ב-CLI בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [המדריך לחשבון ולברז של Taira](/he/get-started/sora-nexus-dataspaces.md)
- [תצורת הלקוח](/he/guide/configure/client-configuration.md)
- [עסקאות](/he/blockchain/transactions.md)
