---
translation_locale: he
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# פתרון בעיות שילוב {#troubleshooting-integration-issues}

המדור הזה מציע עצות לפתרון בעיות בשילוב של Iroha 3. אם הבעיה שלכם אינה מתוארת כאן, פנו אלינו דרך [Telegram](https://t.me/hyperledgeriroha).

## הלקוח אינו מצליח להתחבר {#client-cannot-connect}

בדקו שתצורת הלקוח מפנה לכתובת Torii של העמית:

```toml
torii_url = "http://127.0.0.1:8080/"
```

לבדיקות CLI, העבירו במפורש את אותו קובץ:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

אם העמית רץ ב-Docker או ב-Kubernetes, השתמשו בכתובת המחשב המארח או השירות שתהליך הלקוח יכול להגיע אליה. `127.0.0.1` בתוך קונטיינר אינו המחשב המארח.

לבדיקות מול Taira הציבורית, התחילו בבדיקה לא חתומה של נקודת הקצה:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

אם הפקודות האלה נכשלות עם `502` או עם שגיאות TLS, DNS או פסק זמן, תקנו את הגישה לרשת או המתינו לנקודת הקצה של רשת הבדיקות הציבורית לפני שאתם מחפשים תקלות במפתחות חשבון או במטעני עסקאות.

## עסקאות נדחות {#transactions-are-rejected}

רוב כשלי העסקאות נגרמים מאי-התאמה של זהות או של הרשאה:

- הלקוח משתמש ב-`chain` או ב-`network_id` של רשת אחרת, למשל אחרי שיצרתם רשת מקומית חדשה
- החשבון אינו רשום בבלוק הבראשית או בעסקה קודמת
- לחשבון חסר אסימון ההרשאה או התפקיד שרכיב הביצוע דורש
- החשבון אינו יכול לשלם את עמלת העסקה
- במזהה דומיין חסר מרחב הנתונים, למשל בצורה `domain.dataspace`

שלחו עסקת בדיקה. כל פקודת CLI ששולחת עסקה זקוקה ל-`--fee-payer`. השתמשו ב-`--output-format text` בזמן ניפוי שגיאות, כדי שיהיה קל יותר לקרוא את השגיאות:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## שאילתות מחזירות תוצאות ריקות {#queries-return-empty-results}

תוצאות ריקות של שאילתה אינן תמיד אומרות שהשאילתה נכשלה. בדקו:

- שהעסקה שאמורה ליצור את האובייקט אושרה סופית
- שמזהה הדומיין, הגדרת הנכס או החשבון בשאילתה הוא קנוני
- שהעימוד או המסננים אינם משמיטים את השורה הצפויה
- שהלקוח מחובר לרשת המיועדת, ולא לרשת מקומית אחרת

לבדיקות של דומיינים, התחילו בשאילתה הרחבה ביותר:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## זרמי אירועים או בלוקים נעצרים מוקדם מדי {#event-or-block-streams-stop-early}

דוגמאות של זרמי בלוקים ואירועים מסתמכות על נקודות הקצה להזרמה של Torii. ודאו שהעמית עדיין פועל, ואז בדקו עם פסק זמן:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` מסיים את המינוי כולו אחרי פרק הזמן הזה, גם כשאירועים עדיין מגיעים. `ledger blocks` דורשת חשבון עם ההרשאה `CanReadAllLedgerData`. ללקוח של הרשת המקומית שנוצרה יש אותה.

לשילובי HTTP, השוו את הנתיבים של נקודות הקצה שלכם ל[חומר העזר הנוכחי על נקודות הקצה של Torii](/he/reference/torii-endpoints.md).
