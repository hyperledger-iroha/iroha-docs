---
translation_locale: he
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 7ee9f4ca3641323302fe3ba14cee800f8ebb9c2b22a81f10a0cfdd4b11daf206
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# שליחת עסקאות ואימותן {#submit-and-verify-transactions}

## התוצאה {#outcome}

בצעו בדיקה מוקדמת של עסקה ב-Taira, קבלו אומדן עמלה מדויק, חתמו על העסקה ושלחו אותה, המתינו לסופיות במצב Applied, ואמתו לפי הגיבוב את העסקה שאושרה סופית.

<FlowScene name="feeQuote">

1. הלקוח שולח את העסקה הלא חתומה אל Torii ומבקש אומדן עמלה.
2. Torii מחזיר את העמלה המדויקת.
3. הלקוח מוסיף את האומדן לעסקה וחותם עליה.
4. הלקוח שולח את העסקה החתומה פעם אחת.
5. המאמתים מאשרים אותה סופית בבלוק.
6. הלקוח מבקש את הסטטוס עד שמתקבל `Applied`.

</FlowScene>

## דרישות מוקדמות {#prerequisites}

- קובץ `taira.client.toml` של חשבון שיש בו יתרה ו-`TAIRA_ACCOUNT_ID`, שניהם מתוך [התחברות ל-Taira](./connect-to-taira.md).
- ה-CLI הנוכחי `iroha` ו-`jq`.
- חותם זמני ב-Taira. אל תשתמשו במפתח שלו או בפקודות הכתיבה האלה ב-Minamoto.

## שלבים {#steps}

### 1. בדיקה מקדימה של נקודת הקצה, החשבון החותם ויתרת העמלות {#_1-preflight-the-endpoint-authority-and-fee-balance}

קראו קודם את תמונת המצב של התור, ואז הוכיחו שיתרת העמלה של החשבון החותם נראית.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

עצרו אם החשבון או יתרת העמלה חסרים. הוראה תקינה אינה יכולה לעבור את בדיקת העמלה בקליטה כשהחשבון החותם שלה אינו יכול לשלם.

### 2. חישוב אומדן, חתימה ושליחה פעם אחת {#_2-quote-sign-and-submit-once}

ה-CLI שולח את המטען המדויק והלא חתום כדי לקבל אומדן עמלה, קושר לעסקה את הצהרת הכוונה לתשלום שהתקבלה, חותם ושולח. מצב JSON מחזיר יחד את גיבוב העסקה, את העסקה החתומה ואת האומדן שהתקבל.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

אל תשתמשו ב-`--no-wait` במתכון הזה. הפקודה ממתינה לאישור לפני שהיא כותבת קבלה מוצלחת.

### 3. המתנה למצב עיבוד סופי {#_3-wait-for-terminal-pipeline-state}

השתמשו בכלי העזר לסטטוס עם טיפוסים, במקום להסיק הצלחה מקבלת בקשת HTTP או מקליטה לתור. עם `--wait`, הפקודה שואלת את הרשת כולה ומצליחה רק כשהעסקה במצב Applied.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` ו-`Expired` הם כשלים סופיים, לא מצבי הצלחה שאפשר לנסות שוב. תעדו את הסיבה שלהם לפני שאתם משנים את העסקה או בונים אותה מחדש.

### 4. קריאת העסקה השמורה {#_4-read-the-stored-transaction}

סטטוס העיבוד עונה על השאלה אם העיבוד הסתיים. שאילתה על העסקה מוודאת שהעסקה שנקלטה שמורה תחת אותו גיבוב.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

הסייר הוא תצוגה שנייה, לקריאה בלבד, של אותה עסקה. הוא כותב את הגיבוב באותיות גדולות עם סכום ביקורת, בתור `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

כדי לשלוח הוראות משלכם, הזרימו מערך JSON שלהן אל `tx stdin`. כל פקודת כתיבה של ה-CLI מדפיסה את ההוראות שלה במקום לשלוח אותן כשמוסיפים `--emit-instructions`, ו-`--stdin-instructions` מציב את ההוראות שהוזרמו לפני ההוראות של הפקודה עצמה. הדוגמה הזאת שולחת שתי הוראות בעסקה אטומית אחת:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

אחרי הוראה שמשנה מצב, סיימו בשאילתה על האובייקט ששונה. המתכונים [מטא-נתונים](./metadata.md), [נכסים חליפיים](./fungible-assets.md) ו-[NFT](./nfts.md) כוללים את הקריאות האלה של המצב אחרי הפעולה.

## אימות {#verify}

בדקו ששלוש הרשומות מסכימות על אותו גיבוב, ושהסייר כבר אינו מדווח על מצב ממתין:

```bash
test "$(jq -r '.hash' taira-submission.json)" = "$TAIRA_TX_HASH"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | contains($hash)) and .status == "Committed"'
```

שמרו את קבלת השליחה ואת הסטטוס הסופי כראיות של הבדיקה. הם מכילים חומר ציבורי של העסקה, לא את מפתח החתימה.

## פתרון בעיות {#troubleshooting}

- HTTP `202` או סטטוס של המתנה בתור מוכיחים קליטה בלבד. המשיכו לבדוק שוב ושוב את הסטטוס עם הטיפוס עד Applied, Rejected, Expired או עד פסק הזמן שנקבע.
- אם השליחה מגיעה לפסק זמן אחרי שהוחזר גיבוב, הריצו שאילתה על הגיבוב הזה לפני שאתם בונים עסקה נוספת. שליחה חוזרת בלי בדיקה יוצרת מטען חדש, עם אומדן חדש וחתימה חדשה.
- תשלום שאסור לשלוח פעמיים, חתמו עליו באמצעות `tx prepare --journal <DIR> < instructions.json`, ואז שלחו אותו באמצעות `tx submit --journal <DIR>`. אחרי הפרעה, `tx resume` עוקבת אחרי אותה עסקה חתומה ולעולם אינה שולחת עסקה חדשה.
- אומדן עמלה יכול להידחות לפני החתימה. בדקו את `--fee-payer authority`, את יתרת ה-XOR של החשבון החותם ואת מזהה הרשת.
- `Rejected` מצביע בדרך כלל על בעיה באימות ההוראות, בהרשאות או בעמלות, או על מצב לא מעודכן. זוהי ראיה שאושרה סופית להרצה שנכשלה, ואין לסווג אותה מחדש כניסיון חוזר של התעבורה.
- תגובת `404` מן הסייר מיד אחרי Applied יכולה לנבוע מכך שהצומת שהגעתם אליו מפגר בבלוק אחד. נסו שוב את הקריאה; אל תשלחו מחדש את העסקה.
- אם הוראה מיוחסת עובדת ברשת מקומית שנוצרה בכלי אבל Taira דוחה אותה, השיגו את ההרשאה המדויקת ב-Taira או את הקצאת מרחב השמות שבשליטת הממשל. התוצאה המקומית אינה מעניקה סמכות ברשת הציבורית.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [מימוש שליחת העסקאות ואומדן העמלה בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [המימוש והבדיקות של אישור עסקאות בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/src/client.rs)
- [עסקאות](/he/blockchain/transactions.md)
- [מדריך ה-CLI](/he/get-started/operate-iroha-via-cli.md)
- [נקודות הקצה של Torii](/he/reference/torii-endpoints.md)
