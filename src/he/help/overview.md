---
translation_locale: he
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# פתרון בעיות {#troubleshooting}

השתמשו בכתובת URL ובתצורת לקוח של אותה רשת. החליפו את הערכים בין `<…>`.

[התשלום שלי הגיע?](/he/get-started/using-iroha.md#did-my-payment-arrive) · [הפעלת Iroha 3](/he/get-started/launch-iroha.md) · [נוהלי תפעול](/he/guide/best-practices/operations.md#runbooks) · [קבלת תמיכה](./index.md#community)

<DiagnosticGuide />

## העסקה שלי תקועה {#transaction-stuck}

אם השליחה מגיעה לפסק זמן אחרי שהוחזר גיבוב, הריצו שאילתה על הגיבוב הזה לפני שאתם בונים עסקה נוספת. שליחה חוזרת בלי בדיקה יוצרת מטען חדש, עם אומדן חדש וחתימה חדשה.

::: details בדיקות מהירות · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

הפקודה האחרונה מצליחה רק אחרי שהעסקה מגיעה למצב הסופי `Applied`. שמרו את הגיבוב בראיות הבדיקה; לעולם אל תשמרו איתו את המפתח הפרטי או את תצורת הלקוח המלאה.

:::

HTTP `202` או סטטוס של המתנה בתור מוכיחים קליטה בלבד. המשיכו לבדוק שוב ושוב את הסטטוס עם הטיפוס עד Applied, Rejected, Expired או עד פסק הזמן שנקבע.

[שליחת עסקאות ואימותן](/he/cookbook/submit-and-verify-transactions.md#verify)

## עסקאות נדחות {#transaction-rejected}

הסטטוס `Rejected` מציין שהביצוע נכשל. קראו את סיבת הדחייה לפני שתשנו את ההוראה, את ההרשאות, את אופן תשלום העמלות או את המצב שבו ההוראה תלויה.

::: details בדיקות מהירות · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

אומדן עמלה יכול להידחות לפני החתימה. בדקו את `--fee-payer authority`, את יתרת ה-XOR של החשבון החותם ואת מזהה הרשת.

:::

**אימות**

תקנו את הגורם שדווח. אם קיבלתם אישור לניסיון חדש, ודאו שהסטטוס של הגיבוב החדש הוא `Applied`.

[עסקאות נדחות](./integration-issues.md#transactions-are-rejected)

## היתרה שלי לא השתנתה {#balance-unchanged}

בדקו את הרשת, הנמען והנכס. לאחר `Applied` השוו את היתרה לסכום הצפוי. הדוגמה קוראת את יתרת XOR.

::: details בדיקות מהירות · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

תגובת `404` מן הסייר מיד אחרי Applied יכולה לנבוע מכך שהצומת שהגעתם אליו מפגר בבלוק אחד. נסו שוב את הקריאה; אל תשלחו מחדש את העסקה.

[שאילתות מחזירות תוצאות ריקות](./integration-issues.md#queries-return-empty-results)

## ה־SDK לא מצליח להתחבר {#sdk-connection}

בצעו את הבדיקות במארח היישום. תקנו את כתובת ה־URL, המתינו ל־`Ready` וחזרו על הקריאה דרך ה־SDK.

::: details בדיקות מהירות · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

השתמשו ב-`/livez` רק כדי לקבוע אם התהליך משיב. השתמשו ב-`/readyz` כדי להחליט אם להפנות אליו תעבורה. היא משיבה `Ready`, או `503` עם שגיאת `service_unavailable` שאינה מציינת סיבה. אם קיבלתם `503`, קראו את `/status` ואת היומן של העמית.

:::

אם העמית רץ ב-Docker או ב-Kubernetes, השתמשו בכתובת המחשב המארח או השירות שתהליך הלקוח יכול להגיע אליה. `127.0.0.1` בתוך קונטיינר אינו המחשב המארח.

[הלקוח אינו מצליח להתחבר](./integration-issues.md#client-cannot-connect)

## הבקשה לברז של Taira נכשלה {#faucet-failed}

תגובת `503` מן הברז עם הקוד `account_faucet_disabled` פירושה שלפריסה הזאת אין ברז. אם קיבלתם `502` או פסק זמן, המתינו עד שהשירות יחזור לפעול. אם `submit` נקטעה, המשיכו את הבקשה הקיימת באמצעות `taira account faucet resume --journal ./taira-faucet-journal` לפני שאתם מכינים בקשה נוספת.

::: details בדיקות מהירות · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

המדיניות מציינת את המנפיק, הנכס והסכום. לאחר הרצת `prepare` ו־`submit`, ודאו שהסכום שביקשתם נוסף ליתרה.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[בקשה לקבלת XOR ברשת הבדיקות](/he/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## זרמי אירועים או בלוקים נעצרים מוקדם מדי {#event-stream}

אירוע `stream_error` מציין שהשרת זיהה פיגור או מצב אחר שמסיים את הזרם. Torii שולח את האירוע הזה פעם אחת וסוגר את הזרם.

::: details בדיקות מהירות · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

בקשו זרם אירועים, עם JSON כחלופה לתגובות שגיאה. כבו את האגירה של curl. הפקודה מסתיימת אחרי 15 שניות; בתקופה שקטה תקין לקבל רק הערות פעימה.

:::

אל תשלחו `Last-Event-ID`. נקודת הקצה SSE של Torii היא זרם חי שמופץ לכל המאזינים, לא יומן לשליחה חוזרת, והיא דוחה בקשות לשליחה חוזרת.

פתחו זרם חדש ובדקו את המצב הנוכחי של ספר החשבונות כדי להשלים את הפער. השוו את האירוע הבא לקריאה ישירה של אותו אובייקט.

[הזרמת אירועים](/he/cookbook/stream-events.md#verify)

## הצומת שלי לא מייצר בלוקים {#no-blocks}

`blocks` הוא גובה ספר החשבונות, `peers` סופר את העמיתים המחוברים, ו-`queue_size` סופר את העסקאות הממתינות. מאמתים אינם יוצרים בלוקים ריקים, ולכן גובה שאינו משתנה ברשת לא פעילה הוא מצב תקין.

::: details בדיקות מהירות · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

אם יש עבודה בתור והגובה קפוא בכל הצמתים, בדקו שיש מניין חוקי ושחזרו את הקישוריות. אם קיבוע הבלוקים לא מתחדש, פנו לצוות התורן.

[קונצנזוס שנעצר](/he/guide/best-practices/operations.md#stalled-consensus) · [רוויית התור](/he/guide/best-practices/operations.md#queue-saturation) · [רשת חדשה אינה יוצרת בלוקים](./deployment-issues.md#new-network-creates-no-blocks)

## בדיקת המפתחות {#check-the-keys}

`iroha3d --config <file> --check-config` מדווח על מפתח פרטי שאינו תואם ל-`public_key`.

::: details בדיקות מהירות · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

מאמת את התצורה המחושבת ואת חומרי הבראשית הזמינים, ומסיים בלי לפתוח שקעי רשת. הדמון מדפיס `Ready` כשהתצורה ובלוק הבראשית תקינים, או `Pending` כשהתצורה תקינה אבל בלוק הבראשית אינו זמין מקומית. כמו בהפעלה אמיתית, זהות חסרה לתעבורה של SoraNet או להזרמה נוצרת קודם.

:::

- [`public_key`](/he/reference/peer-config/params.md#param-public-key) והמפתח שב-`secrets/validator.key` של הצומת
- [`trusted_peers`](/he/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/he/reference/peer-config/params.md#param-trusted-peers-pop), שחייב להכיל הוכחת החזקה לכל מאמת

[פתרון בעיות תצורה](./configuration-issues.md)
