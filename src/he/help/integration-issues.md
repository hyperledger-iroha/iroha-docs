---
translation_locale: he
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# פתרון בעיות שילוב {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

[העסקה שלי תקועה](./overview.md#transaction-stuck) · [היתרה שלי לא השתנתה](./overview.md#balance-unchanged) · [הבקשה לברז של Taira נכשלה](./overview.md#faucet-failed)

## הלקוח אינו מצליח להתחבר {#client-cannot-connect}

בדקו שתצורת הלקוח מפנה לכתובת Torii של העמית:

```toml
torii_url = "http://127.0.0.1:8080/"
```

לבדיקות CLI, העבירו במפורש את אותו קובץ:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

אם העמית רץ ב-Docker או ב-Kubernetes, השתמשו בכתובת המחשב המארח או השירות שתהליך הלקוח יכול להגיע אליה. `127.0.0.1` בתוך קונטיינר אינו המחשב המארח.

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

לבדיקות מול Taira הציבורית, התחילו בבדיקה לא חתומה של נקודת הקצה:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

אם הפקודות האלה נכשלות עם `502` או עם שגיאות TLS, DNS או פסק זמן, תקנו את הגישה לרשת או המתינו לנקודת הקצה של רשת הבדיקות הציבורית לפני שאתם מחפשים תקלות במפתחות חשבון או במטעני עסקאות.

**אימות**

בצעו את הבדיקות במארח היישום. תקנו את כתובת ה־URL, המתינו ל־`Ready` וחזרו על הקריאה דרך ה־SDK.

## עסקאות נדחות {#transactions-are-rejected}

רוב כשלי העסקאות נגרמים מאי-התאמה של זהות או של הרשאה:

- הלקוח משתמש ב-`chain` או ב-`network_id` של רשת אחרת, למשל אחרי שיצרתם רשת מקומית חדשה
- החשבון אינו רשום בבלוק הבראשית או בעסקה קודמת
- לחשבון חסר אסימון ההרשאה או התפקיד שרכיב הביצוע דורש
- החשבון אינו יכול לשלם את עמלת העסקה
- במזהה דומיין חסרה השלמה המציינת את מרחב הנתונים, למשל `domain.dataspace`

[עסקאות נדחות](./overview.md#transaction-rejected)

## שאילתות מחזירות תוצאות ריקות {#queries-return-empty-results}

תוצאות ריקות של שאילתה אינן תמיד אומרות שהשאילתה נכשלה. בדקו:

- שהעסקה שאמורה ליצור את האובייקט אושרה סופית
- שמזהה הדומיין, הגדרת הנכס או החשבון בשאילתה הוא קנוני
- שהעימוד או המסננים אינם משמיטים את השורה הצפויה
- שהלקוח מחובר לרשת המיועדת, ולא לרשת מקומית אחרת

לבדיקות של דומיינים, התחילו בשאילתה הרחבה ביותר:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[היתרה שלי לא השתנתה](./overview.md#balance-unchanged)

## זרמי אירועים או בלוקים נעצרים מוקדם מדי {#event-or-block-streams-stop-early}

דוגמאות של זרמי בלוקים ואירועים מסתמכות על נקודות הקצה להזרמה של Torii. ודאו שהעמית עדיין פועל, ואז בדקו עם פסק זמן:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` מסיים את המינוי כולו אחרי פרק הזמן הזה, גם כשאירועים עדיין מגיעים. `ledger blocks` דורשת חשבון עם ההרשאה `CanReadAllLedgerData`. ללקוח של הרשת המקומית שנוצרה יש אותה.

[זרמי אירועים או בלוקים נעצרים מוקדם מדי](./overview.md#event-stream)

לשילובי HTTP, השוו את הנתיבים של נקודות הקצה שלכם ל[חומר העזר הנוכחי על נקודות הקצה של Torii](/he/reference/torii-endpoints.md).
