---
translation_locale: he
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# פיתוח על SORA Nexus באמצעות Taira ו־Minamoto {#build-on-sora-3-taira-and-minamoto}

SORA Nexus מבוססת על Iroha 3. תחילה פתחו ובדקו את היישום ב־Taira. העבירו את אותה תצורת לקוח ל־Minamoto רק לאחר שיש ברשותכם מפתחות נפרדים לרשת הראשית, XOR אמיתי לתשלום עמלות ואישור להפעלה בסביבת ייצור.

מדריך זה מסביר כיצד להגדיר לקוח Iroha עבור שתי הרשתות הציבוריות של SORA Nexus.

- רשת הבדיקות Taira בכתובת `https://taira.sora.org`
- הרשת הראשית Minamoto בכתובת `https://minamoto.sora.org`

השתמשו ב-Taira לבדיקות אינטגרציה, לפעולות כתיבה לבדיקה בכספים מהברז ולתרגולי פריסה. השתמשו ב-Minamoto רק לפעילות ברשת הראשית שמוכנה לסביבת ייצור. שתי הרשתות גובות עמלות ב-XOR:

- Taira משתמשת ב-XOR לבדיקות מהברז הציבורי.
- Minamoto משתמשת ב-XOR אמיתי. ל-Minamoto אין ברז.

## מסלול למפתחים {#builder-path}

| שלב | רשת הבדיקות Taira | הרשת הראשית Minamoto |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| תחילת קריאה של מצב הרשת | תשאול `/status` בלי מפתחות | תשאול `/status` בלי מפתחות |
|בחרו מרחב נתונים |השתמשו ב־`universal` הציבורי, אלא אם היישום זקוק למרחב נתונים מנוהל משלו |השתמשו באותו מרחב נתונים רק לאחר אישור ל־mainnet |
| קבלת נכס העמלה | השתמשו בברז הציבורי של Taira | קבלו XOR מחשבון Minamoto שיש בו יתרה או בתהליך קופה מאושר |
| פעולות כתיבה לבדיקה | השתמשו ב-XOR לבדיקות מהברז | אל תשתמשו בכלי בדיקה; פעולות כתיבה מוציאות XOR אמיתי |
| מעבר לשלב הבא | שמרו את לוגיקת הניסיונות החוזרים, את הניטור ואת הטיפול בחותמים | השתמשו במפתחות, בכספים ובבקרות שחרור נפרדים |

התהליך המעשי הוא:

1. פתחו את הלקוח מול Taira והשתמשו במרחב הנתונים הציבורי `universal`.
2. הוסיפו חותם והפקידו כספים בחשבונו באמצעות הברז של Taira.
3. הפעילו את הלוגיקה של היישום מול Taira עד שהכשלים צפויים וקלים לזיהוי.
4. צרו חותם נפרד ל-Minamoto, הפקידו בחשבונו XOR אמיתי, והעבירו לרשת הראשית רק את אותן פעולות שכבר הוכחו.

## המשך עם ספר המתכונים {#continue-with-the-cookbook}

השתמשו במדריך הזה כדי לבחור רשת, להגדיר חותם ולהפקיד כספים לעמלות. לאחר מכן המשיכו למתכון שמתאים להתנהגות היישום שאתם רוצים לבנות:

| מטרה | מתכון |
| --- | --- |
| לבדוק את Taira ולהגדיר לקוח | [התחברות ל-Taira](/he/cookbook/connect-to-taira.md) |
| לשלוח פעולת כתיבה ראשונה ולאמת את התוצאה שלה | [שליחת עסקאות ואימותן](/he/cookbook/submit-and-verify-transactions.md) |
| לרשום, להנפיק ולהעביר ערך | [נכסים חליפיים](/he/cookbook/fungible-assets.md) |
| לקרוא מצב יישום מסונן | [תשאול מצב ספר החשבונות](/he/cookbook/query-ledger-state.md) |
| להגיב לשינויים שאושרו סופית | [הזרמת אירועים](/he/cookbook/stream-events.md) |

ספר המתכונים ממקד כל תהליך עבודה, ומקשר בחזרה לכאן כשדרושים כספים ב-Taira או הקשר על רשת SORA Nexus.

## 1. מה אתם עומדים להגדיר {#_1-understand-what-you-are-setting-up}

ב־SORA Nexus, מרחב נתונים הוא הסביבה של המצב, הסמכות, הממשל, מדיניות הפרטיות והגישה והיישומים של מוסד או של יישום. נתיב מנתב, מפיץ ומאשר אצוות עסקאות עבור מרחב נתונים. קטלוג מרחבי הנתונים מגדיר מרחבי נתונים. קטלוג הנתיבים מגדיר נתיבים בנפרד: כל נתיב שייך למרחב נתונים אחד (ה־`LaneConfig.dataspace_id` שלו), ולמרחב נתונים יכולים להיות כמה נתיבים. `LaneId` ו־`DataSpaceId` הם מזהים נפרדים. השרשרת הגלובלית מסדרת את נתיב `0` ישירות; נתיבים ציבוריים פעילים אחרים מאשרים אצוות מסודרות שהשרשרת הגלובלית ממזגת ומבצעת מול המצב המשותף. שורש מרחב נתונים החתום באופן עצמאי, עם בלוק בראשית חתום, מצב, מופע קונצנזוס וסופיות מקומית משלו, הוא גבול ביצוע נפרד; רשומת קטלוג או נתיב לבדם אינם יוצרים שורש כזה. ראו את [מילון המונחים](/he/reference/glossary.md#data-space).

לקוח אינו יוצר מרחב נתונים ציבורי חדש רק באמצעות שינוי `client.toml`. הגדרת הלקוח עושה שני דברים:

1. מפנה את הלקוח לנקודת הקצה הנכונה של Torii
2. מקבע את מזהה הרשת ואת החשבון החותם

מזהה חשבון אינו קשור לדומיין או למרחב נתונים, וב-`client.toml` אין הגדרה לאף אחד מהם. את מרחב הנתונים בוחרים בשמות שמשתמשים בהם. ברוב היישומים, התחילו במרחב הנתונים הציבורי `universal`. שם דומיין הוא בתבנית `domain.dataspace`, למשל:

```text
wonderland.universal
```

אם אתם זקוקים למרחב נתונים ארגוני חדש, תכננו והחילו הגדרה של מרחב נתונים. ראו [הקמת מרחב נתונים חדש](#_8-provision-a-new-dataspace) בהמשך.

## 2. בדיקת נקודת הקצה הציבורית של Torii {#_2-check-the-public-torii-endpoint}

בדקו שנקודת הקצה של היעד פעילה לפני שאתם מגדירים חותם.

עבור Taira:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

עבור Minamoto:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

בדקו את תצוגת מרחבי הנתונים והנתיבים שהצומת חושף:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

לרשת הראשית, השתמשו באותה פקודה עם `https://minamoto.sora.org/status`.

## MCP של Taira לסוכנים {#taira-mcp-for-agents}

Taira חושפת גם גשר Model Context Protocol (MCP) שמובנה ב-Torii ומיועד לסביבות ריצה של סוכנים. השתמשו בו כשסוכן זקוק לקריאות חיות מרשת הבדיקות, לאבחון באמצעות סקריפטים או לתרגולי כתיבה בפיקוח צמוד, בלי לבנות קודם לקוח Torii מותאם.

| הגדרה | ערך |
| --- | --- |
| נקודת הקצה של MCP | `https://taira.sora.org/v1/mcp` |
| שורש הרשת | `https://taira.sora.org` |
| השימוש המיועד | קריאות מרשת הבדיקות Taira ותרגולי כתיבה בכספים מהברז |
| גרסת הפרוטוקול | `2026-07-28`, ללא שמירת מצב; נקודת הקצה מקבלת `POST` בלבד |
| המקבילה בסביבת הייצור | Minamoto משתמשת ב-`https://minamoto.sora.org/v1/mcp`. שמרו אותה כרשומה נפרדת לקריאה בלבד עד שבקרות השחרור שלכם יאשרו כתיבה |

בדקו את הגשר לפני שאתם מוסיפים חומר חתימה:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` פירושו שהפריסה אינה מפעילה MCP.

הגדירו את ה-URL כשרת MCP מקומי למשתמש בסביבת הריצה של הסוכן. אל תכניסו למאגר התיעוד הזה או למאגר של יישום תצורת MCP של סוכן, אסימוני API, כותרות אימות מועברות או ערכים של `authority` או `private_key`.

כללים להנחיית סוכנים שעובדים היטב עם Taira:

- קבלו את רשימת הכלים משרת ה-MCP לפני שאתם קוראים להם, וקבלו אותה שוב לפני כל תהליך עבודה חדש. השרת אינו שולח הודעות על שינויים בכלים.
- העדיפו את הכלים הנבחרים `iroha.*` על פני הכלים הגולמיים `torii.*`.
- התחילו בקריאה בלבד: בחנו סטטוס, חשבונות, נכסים, כינויים, בלוקים, מצב ממשל וסטטוס עסקאות לפני שאתם מציעים פעולות כתיבה.
- דרשו הוראה אנושית מפורשת לפני שינויים חיים ברשת הבדיקות. עבור מעטפות עסקה שנחתמו מראש, השתמשו ב-`iroha.transactions.submit_and_wait`, כדי שהסוכן ימתין לתוצאה ולא רק ישלח.
- סכמו בתשובת הסוכן את ערכי הגיבוב של העסקאות, את הסטטוס הסופי ואת שגיאות האימות של השרת.

### תהליך פיתוח עם סוכנים {#development-workflow-with-agents}

השתמשו בסוכנים כעוזרי פיתוח ללקוחות Iroha, לקוד שבונה עסקאות, לסקריפטים של אבחון ולנוהלי הפעלה ברשת הבדיקות. שמרו על סמכות מצומצמת לסוכן: הוא יכול לבחון קוד, לקרוא מצב מ-Taira, להציע שינויים ולהריץ בדיקות מקומיות, אבל אסור לו לשנות רשת חיה עד שאדם מאשר את הפעולה המדויקת.

תהליך עבודה מעשי הוא:

1. בקשו מהסוכן לבחון את התיעוד הרלוונטי, את קוד ה-SDK, את פקודת ה-CLI או את הסכמה של כלי ה-MCP לפני שהוא כותב קוד.
2. בקשו מהסוכן לכתוב קודם את מסלול הלקוח הקטן ביותר: בדיקת סטטוס, איתור חשבון, פענוח כינוי או בירור יתרה.
3. הוסיפו קוד שבונה עסקאות רק אחרי שבקשות לקריאה בלבד פועלות מול Taira.
4. הפעילו בדיקות מול רשת חיה רק לפי בחירה מפורשת, למשל באמצעות `TAIRA_LIVE=1`, כדי שהרצה רגילה של בדיקות יחידה לעולם לא תוציא כספים של רשת הבדיקות ולא תהיה תלויה בזמינות הרשת.
5. דרשו מהסוכן לדווח על שורש הרשת, השרשרת, החשבון החותם, סיכום ההוראות, נכס העמלה ושינוי המצב הצפוי לפני שהוא שולח עסקה כלשהי.
6. סקרו בקוד שנוצר את הטיפול בסודות, את הניסיונות החוזרים, את האידמפוטנטיות ואת הטיפול בדחיות לפני שאתם מעבירים אותו לשימוש ב-CI או בתהליכי הרשת הראשית.

כלי MCP שימושיים לקריאה בלבד במהלך הפיתוח כוללים איתור נכסים של חשבון, פענוח כינויים, איתור בלוק, איתור עסקה, רשימות עסקאות ובדיקות סטטוס בשרשרת העיבוד. השתמשו בהם כדי להשיג ביטחון לפני שאתם שולחים מטען חתום כלשהו.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### ביצוע עסקאות באמצעות סוכנים {#transaction-workflow-through-agents}

גשר ה-MCP יכול לשלוח עסקת Iroha חתומה, אבל הוא אינו מבטל את הדרישות הרגילות מעסקה. עסקה עדיין זקוקה לחשבון חותם נכון, להרשאות, לבחירת אופן תשלום העמלה, למזהה רשת ולחתימה.

עבור עסקאות Iroha גולמיות, בנו וחתמו קודם את מעטפת העסקה באמצעות SDK או CLI, ואז תנו לסוכן רק את הבתים הקנוניים של העסקה החתומה, מקודדים בתור `body_base64`. הסוכן יכול לשלוח את המעטפת באמצעות `iroha.transactions.submit_and_wait`, או לשלוח באמצעות `iroha.transactions.submit` ולבדוק שוב ושוב באמצעות `iroha.transactions.wait`.

אל תדביקו מפתחות פרטיים בהנחיה לסוכן. אם סוכן צריך לבנות עסקה, הפנו אותו לקוד מקומי שטוען סודות מסביבת ההרצה של המשתמש, ממחזיק המפתחות של המערכת, מחותם חומרה או מקובץ תצורה לרשת הבדיקות שבקרת הגרסאות מתעלמת ממנו. הסוכן לעולם אינו רשאי לכתוב את חומר המפתחות לתוך Markdown, נתוני בדיקה, יומנים או קומיטים.

לפני שליחת עסקה, בקשו מהסוכן להפיק תוכנית עסקה קצרה:

- `network`: שורש רשת הבדיקות Taira ומזהה הרשת
- `authority`: החשבון שחותם ומשלם עמלות
- `instructions`: סיכום של רישום, הנפקה, שריפה, העברה, מטא-נתונים, הרשאה או קריאה לחוזה
- `fee asset`: הנכס שיחויב ב-Taira
- `preflight reads`: בדיקות של חשבון, יתרת נכס, הרשאות, כינוי או בלוק שכבר בוצעו
- `expected result`: המצב שאמור להיות גלוי אחרי האישור
- `idempotency`: מה קורה אם מנסים שוב את אותה בקשה

אחרי השליחה, בקשו מהסוכן להמתין לסטטוס סופי, ואז לאמת את שינוי המצב בשאילתת קריאה. דוח סיום מועיל כולל:

- גיבוב העסקה
- סטטוס סופי: `Applied`, `Rejected` או `Expired`
- פרטי הבלוק או הסייר, כשהם זמינים
- תוצאות של קריאות האימות
- הודעת הדחייה, ואם הכשל נראה קשור להרשאות, לעמלות, לאימות, למצב לא עדכני או לזמינות נקודת הקצה

דוגמה להנחיה עם אמצעי הגנה:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

כשהמעטפת החתומה כבר מוכנה:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

התייחסו ל-MCP של Taira כאל ממשק שליטה ברשת בדיקות ציבורית. מפתחות Taira, XOR לבדיקות, חשבונות מהברז וחותמי בדיקה הם חד-פעמיים, וחייבים להישאר נפרדים ממפתחות Minamoto ומתהליכי השחרור לסביבת הייצור.

## דוגמאות פשוטות לניסוי מיידי {#toy-examples-you-can-try-now}

הדוגמאות האלה הן לקריאה בלבד, אלא אם צוין אחרת. הן פועלות עוד לפני שיצרתם מפתחות, ובטוח להריץ אותן מול שתי הרשתות הציבוריות.

השוו את התקינות של רשת הבדיקות Taira ושל הרשת הראשית Minamoto:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

הציגו כל נתיב של Taira יחד עם מרחב הנתונים שלו ומידת הנראות שלו:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

כשדרושה לכם התצוגה של הרשת הראשית, הריצו את אותה פקודה מול Minamoto:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

בנו בודק סטטוס קטן ב-Node.js עבור לוח מחוונים, בוט או בדיקת פריסה:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

ניסוי הכתיבה הראשון צריך להיות בקשה לקבלת כספים מהברז של Taira. הוא משתמש ב-XOR לבדיקות, ולעולם אין להפנות אותו אל Minamoto.

## 3. יצירת תצורת לקוח ל-Taira {#_3-create-a-taira-client-config}

הדרך המהירה ביותר היא ארנק Musubi. הוא יוצר מפתח, קורא את מזהה הרשת מ-Taira ושומר תצורת לקוח מוכנה מחוץ לפרויקט שלכם:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

העבירו את התצורה השמורה ללקוח `iroha`:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

אם אתם רוצים קובץ תצורה שאתם מנהלים בעצמכם, צרו זוג מפתחות:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

צרו את `taira.client.toml` ליד תיקיית המפתחות:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| הגדרה | משמעות |
| --- | --- |
| `chain` | מזהה השרשרת של Taira |
| `network_id` | הגיבוב של בלוק הבראשית של Taira; כל חתימה קשורה אליו |
| `[account].profile` | בוחר את פורמט הכתובת של Taira; מזהה השרשרת ושם המארח אינם בוחרים אותו |
| `public_key` | התוכן של `public.key` |

איפוס של Taira משנה את מזהה הרשת. השוו את הערך שלכם לערך שהרשת מדווחת עליו ולהודעה של המפעיל:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

הריצו בדיקה לקריאה בלבד:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

הריצו את האבחון הציבורי של Taira לפני בדיקות כתיבה:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

הפקידו כספים בחשבון Taira באמצעות הברז לפני שאתם שולחים עסקאות. ראו [קבלת XOR לבדיקות ב-Taira](#_4-get-testnet-xor-on-taira).

אחרי שיש בחשבון יתרה, שלחו עסקת בדיקה קטנה:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

הפקודה מחשבת אומדן עמלה, חותמת, שולחת וממתינה עד שהעסקה מוחלת. Taira היא רשת בדיקות ציבורית משותפת, ולכן תור עסקאות מלא עלול לעכב את העסקה או לדחות אותה. אם `taira doctor` מדווח על תור רווי, המתינו לפני שאתם מתייחסים לכשל כאל שגיאת תצורה. ממצאי אבחון של DNS, של TLS ושל `status = "fail"` אינם בעיות תור.

## יצירת מזהה חשבון של SORA Nexus {#generate-a-sora-nexus-account-id}

מזהה חשבון ב-SORA Nexus הוא כתובת I105 קנונית. הקידוד שלו מכיל התחייבות למפתח הציבורי של החשבון יחד עם הקידומת של רשת היעד, ולכן אינו מגלה את המפתח. אותו מפתח ציבורי מקודד למזהים שונים ב-Taira וב-Minamoto, ומשתמשים בסביבת ייצור צריכים ליצור זוג מפתחות נפרד עבור Minamoto.

צרו או טענו את זוג מפתחות Ed25519 שישלוט בחשבון:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

המירו את המפתח הציבורי למזהה חשבון ב-Taira:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

המירו מפתח ציבורי של Minamoto עם הקידומת של הרשת הראשית:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

השתמשו במזהה החשבון שנוצר בכל מקום שבו API או פקודת CLI של SORA Nexus מבקשים מזהה חשבון קנוני, למשל בשאילתות יתרה, בשדות חשבון מחמירים או בקישורי כינויים. שמרו את המפתח הפרטי התואם בתצורת הלקוח, ובחרו באותה רשת ציבורית באמצעות `[account].profile = "taira"` או `[account].profile = "minamoto"`.

יצירת המזהה אינה יוצרת כשלעצמה חשבון בשרשרת שיש בו יתרה. ב-Taira, הברז יכול ליצור את החשבון ולהפקיד בו כספים לפעולות כתיבה ברשת הבדיקות. ב-Minamoto, השתמשו בתהליך הצטרפות או קופה שאושר לרשת הראשית.

### אחסון המפתחות וגיבוים {#key-storage-and-backup}

אפשר לשתף את מזהה החשבון ואת המפתח הציבורי. חובה להתייחס למפתח הפרטי התואם, לביטוי הסיסמה, לערך הזרע ולחומר השחזור כאל סודות.

פעלו לפי השיטות האלה בחשבונות SORA Nexus:

- אחסנו מפתחות פרטיים במנהל סיסמאות מוצפן, במאגר מפתחות שמגובה בחומרה או בשירות חתימה ייעודי. אל תכניסו מפתחות לבקרת גרסאות, ואל תשאירו מפתחות של סביבת ייצור בהיסטוריית המעטפת, ביומנים, בצ'אט, בפניות או בגיבויים לא מוצפנים.
- השתמשו בביטוי סיסמה ייחודי בעל אנטרופיה גבוהה לכל כספת ולכל חותם של סביבת ייצור. אחסנו ביטויי סיסמה במנהל סיסמאות או בתהליך של משמורת מפוצלת, ולא באותו קובץ או באותה חבילת גיבוי כמו המפתח הפרטי המוצפן.
- שמרו על הפרדה בין המפתחות של Taira ושל Minamoto. התייחסו למפתחות Taira כאל חומר חד-פעמי של רשת בדיקות, ולמפתחות Minamoto כאל סמכות על כספים בסביבת הייצור.
- גבו את המפתח הפרטי, המפתח הציבורי, מזהה החשבון, פרופיל החשבון וכל הערה על שחזור או משמורת של החשבון שדרושה לשחזור החותם. קל להשתמש לא נכון במפתח פרטי בלי ההקשר של הרשת במהלך שחזור.
- שמרו לפחות גיבוי מוצפן אחד לא מקוון וגיבוי מוצפן אחד במיקום גאוגרפי נפרד עבור חותמים של סביבת ייצור. בדקו את השחזור בפעולת קריאה קטנה לפני שאתם מסתמכים על הגיבוי.
- החליפו את המפתחות או את החותם אם ייתכן שהמפתח הפרטי, ביטוי הסיסמה, מדיית הגיבוי או מחשב החתימה נחשפו.

לפרטים נוספים, ראו [אחסון מפתחות קריפטוגרפיים](/he/guide/security/storing-cryptographic-keys.md) ו[אבטחת סיסמאות](/he/guide/security/password-security.md).

## 4. קבלת XOR לבדיקות ב-Taira {#_4-get-testnet-xor-on-taira}

הברז של Taira שולח לחשבון שלכם XOR לבדיקות. הוא יוצר את החשבון אם אינו קיים, ומשלם את עמלות העסקה.

עם ארנק Musubi, פקודה אחת עושה הכול:

```bash
musubi wallet fund
musubi wallet balance
```

אם הפקודה נקטעת, היא מדפיסה את הנתיב של יומן הפעולות. העבירו את הנתיב הזה ל-`musubi wallet fund --resume <JOURNAL>` כדי להמשיך לעקוב אחרי אותה בקשה במקום להגיש בקשה שנייה.

כדי להפקיד כספים ישירות בחשבון שב-`taira.client.toml`:

1. קראו את מדיניות הברז.
2. הכינו את הבקשה וחתמו עליה. ה-CLI פותר את חידת הוכחת העבודה של הברז.
3. שלחו את הבקשה והמתינו לתוצאה.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

המדיניות מציינת מי מנפיק את הכספים וכמה. לפני שאתם מכינים בקשה, השוו את המנפיק לזה שמפעיל הרשת מפרסם. `503` עם הקוד `account_faucet_disabled` פירושו שלפריסה הזאת אין ברז.

המדיניות היא נתוני גילוי לא חתומים. אוטומציה צריכה לקבע את הסמכות, הגדרת הנכס והסכום שהיא מצפה להם, במקום לסמוך על כל תשובה. `prepare` מסרב לעסקה מוכנה השונה מהערכים שאתם מעבירים.

תיקיית יומן הפעולות חייבת להיות חדשה. היא מכילה את הבקשה החתומה, ולכן אפשר להמשיך בקשה שנקטעה בלי להגיש בקשה שנייה:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

ודאו את היתרה לפני שאתם שולחים עסקאות:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

אם הבקשה הוחלה אך הנכס עדיין אינו מוצג, המתינו ונסו שוב לקרוא לפני שליחת פעולות כתיבה.

הברז הוא שירות ציבורי. אם בקשה מחזירה `502` או חורגת מפסק הזמן, המתינו לפני שאתם משנים את המפתחות או את התצורה.

הברז מיועד רק לכספים של רשת הבדיקות Taira. אל תשתמשו ב-XOR לבדיקות, בחשבונות מהברז או בחותמי בדיקה של Taira בתהליכים של Minamoto.

## 5. יצירת תצורת לקוח ל-Minamoto {#_5-create-a-minamoto-client-config}

לפני השימוש ב־Minamoto, יש לאמת עם המפעיל את כתובת השירות ברשת הראשית ולוודא שתעודת ה־TLS תואמת לשם המארח.

השתמשו בזוג מפתחות נפרד עבור Minamoto. אל תשתמשו שוב במפתחות Taira ברשת הראשית.

צרו את `minamoto.client.toml`:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

`chain` ברמה העליונה הוא מזהה השרשרת של הרשת הראשית של SORA Nexus. `[account].profile = "minamoto"` בוחר את מבחין השרשרת של Minamoto לכתובות I105; שם המארח של נקודת הקצה ומזהה השרשרת אינם בוחרים אותו במשתמע.

קבלו את מזהה הרשת ממפעילי הרשת הראשית בערוץ שאתם סומכים עליו. גם נקודת הקצה מדווחת עליו ב-`/v1/accounts/capabilities`, אבל השתמשו בתגובה הזאת רק להשוואה: נקודת קצה אינה יכולה להוכיח את הזהות של עצמה.

המירו מפתח ציבורי של Minamoto למזהה החשבון הקנוני שלו בפורמט I105, עם הקידומת של הרשת הראשית:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

הריצו רק בדיקות קריאה עד שהחשבון מוקם ומקבל כספים בתהליך ההצטרפות או הממשל של הרשת הראשית:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

אל תריצו את פקודות הברז של Taira מול Minamoto.

## 6. הפקדת XOR בחשבון Minamoto {#_6-fund-a-minamoto-account-with-xor}

את עמלות Minamoto משלמים ב-XOR של סביבת הייצור, ול-Minamoto אין ברז ציבורי. הפקידו כספים בחשבון המוגדר באמצעות תהליך הצטרפות או העברה מהקופה שאושרו לרשת הראשית, או קבלו XOR מחשבון Minamoto קיים שיש בו יתרה.

ודאו את מזהה החשבון הקנוני ואת היתרה בבדיקות לקריאה בלבד לפני שאתם שולחים פעולת כתיבה. התייחסו ל-XOR של Minamoto כאל כספים בסביבת הייצור: תרגלו קודם את אותה פעולה ב-Taira, החזיקו מפתחות נפרדים לסביבת הייצור, ואל תניחו שאפשר לאפס עסקה ברשת הראשית.

אי אפשר לשלם עמלות של Minamoto ב-XOR של Taira. יתרות של רשת הבדיקות וכספים מהברז אינם עוברים ל-Minamoto.

## 7. עבודה בתוך מרחב נתונים קיים {#_7-work-inside-an-existing-dataspace}

השתמשו בשמות דומיין מלאים עבור אובייקטים בספר החשבונות הנמצאים במרחב נתונים. למשל, דומיין של פרויקט במרחב הנתונים הציבורי צריך להשתמש ב־:

```text
apps.universal
```

דומיין ניתן בחכירה. חשבון שיש בו יתרה יכול לקבל שם פנוי אם ישלם את דמי החכירה לשנה אחת ואת עמלות העסקה. ארנק Musubi מחשב את דמי החכירה ורושם את הדומיין בשלב אחד:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

הוסיפו `--prepare` כדי לחתום בלי לשלוח, ואז העבירו ל-`--submit` את נתיב יומן הפעולות שהודפס.

כדי לבדוק קודם את התוכנית כקובץ, תארו את הדומיין בהצהרת כוונה ב-JSON והשתמשו במתכנן של `iroha`. [ה-API של רשם SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) מתאר את שדות הצהרת הכוונה:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

החילו את התוכנית בתוך דקה, או צרו אותה מחדש. תוכנית קשורה לרשת שלה, לחשבון החותם שלה ולמצב ספר החשבונות שממנו נוצרה, ולכן תוכנית של Taira אינה פועלת ב-Minamoto. צרו ואשרו תוכנית נפרדת לרשת הראשית באמצעות `minamoto.client.toml`.

כינויי חשבונות משתמשים באותה סיומת של מרחב נתונים:

```text
alice@apps.universal
alice@universal
```

שדות חשבון קפדניים עדיין משתמשים במזהי חשבון I105 קנוניים. התייחסו לכינויים כאל קישורים קריאים שמפוענחים למזהי חשבון קנוניים.

## 8. הקצאת מרחב נתונים חדש {#_8-provision-a-new-dataspace}

מרחב נתונים חדש משנה את רשת האם, ולכן גם מפעיל רשת האם וגם בעלי מרחב הנתונים משתתפים בתהליך. אתם מתארים את מרחב הנתונים בקובץ TOML קטן, ופקודות `iroha dataspace` מתכננות, מחילות ובודקות אותו. המאמתים של רשת האם מריצים את מרחב הנתונים החדש.

מרחב נתונים חדש הוא שינוי קטלוג שנרשם ברשת האם שלו, ולא הגדרת לקוח. הפקודה הנתמכת היא `iroha dataspace plan|apply|status`. היא רושמת מרחב נתונים אחד עבור יישום פרטי על המאמתים הקיימים של רשת האם. סביבת זמן ריצה זו מחייבת רשת אם ב־HTTPS עם ארבעה מאמתי NPoS נוכחיים התואמים לרשימת בלוק הבראשית החתום, והיא דוחה ועדות שהבעלים מספק, הקצאה באמצעות SSH או בקצה הרשת, והגדרות `[monitor]`. המאמתים של רשת האם מאשרים בלוקים בנתיב של מרחב הנתונים החדש; השרשרת הגלובלית ממזגת את הבלוקים האלה באמצעות הפניה ומבצעת את העסקאות שלהם מול המצב המשותף, ולכן מרחב הנתונים אינו שורש מרחב נתונים החתום באופן עצמאי. נראות מוגבלת מסננת קריאות Torii והפצה בין צמתים, אך כל מאמת וצופה ברשת האם עדיין מבצע ומאחסן את הנתונים של אותו נתיב: מוגבל אינו פירושו חסוי.

תהליך העבודה הזה אינו כשיר לרשתות בסביבת ייצור. תרגלו אותו ברשת בדיקות.

### דרישות מוקדמות {#prerequisites}

| מי | מה נדרש |
| --- | --- |
| מפעיל רשת האם | ארבעה מאמתים שפועלים לפי הוכחת סטייק ומשרתים את Torii דרך HTTPS, עם אישורי `Committee` רשומים לכל מאמת |
| מפעיל רשת האם | קובץ פרופיל אמון שמזהה את הרשת ואת המאמתים שלה, שנשלח אליכם בערוץ שאתם סומכים עליו |
| בעלי מרחב הנתונים | חשבון שיש בו יתרה ומחזיק ב-`CanSetParameters`, שנדרש לרישום מרחב נתונים |
| בעלי מרחב הנתונים | מפתח מפעיל שהמאמתים מקבלים לקריאות מאומתות; זה אינו מפתח הבעלים |

הפקודות זקוקות גם לפרופיל אמון ציבורי. מפעיל הרשת מייצא אותו לכל רשת אם באמצעות `iroha dataspace export-profile`, מתוך בלוק הבראשית החתום, המפתח הציבורי של בלוק הבראשית, רשומות העמיתים של ארבעת המאמתים, ומזהה הרשת, מזהה השרשרת ומבחין החשבונות שנבחרו באופן עצמאי. השיגו אותו מהמפעיל דרך ערוץ מהימן: התגובות של נקודת קצה עצמה אינן יכולות לבחור את שורש האמון שלה. השתמשו שוב בפרופיל לפריסות חדשות באותה רשת אם כל עוד זהויות המאמתים וטביעות האצבע של הבנייה והתצורה שלהם עדיין תואמות. קריאות רשת מאומתות זקוקות גם לאישור גישה נפרד של המפעיל, שהמאמתים הנבחרים חייבים להכניס לרשימת ההיתרים; שמרו אותו בנפרד ממפתח הבעלים.

### תיאור מרחב הנתונים {#describe-the-dataspace}

צרו את `dataspaces/payments.toml`:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` מגביל את כל מה שאתם משלמים: את חכירת השמות ואת כל העסקאות. קובץ מפתח הבעלים חייב להיות קריא רק לכם. מרחב נתונים הוא פרטי כברירת מחדל, והשם שלו נחכר לשנה אחת.

### תכנון, החלה ובדיקה {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` בודק את המאמתים, את ההרשאות שלכם ואת הכספים שלכם. לאחר מכן הוא שומר תוכנית לבדיקה. הוא אינו שולח עסקה.
- `apply` רושם את מרחב הנתונים, מעניק את הבעלות עליו וחוכר את השם שלו.
- `status` קורא את התוצאה מהרשת ולעולם אינו שולח עסקאות.

הפקודות אינן מקבלות תצורת לקוח. הן שומרות את המצב שלהן ב-`~/.iroha-dataspaces`. שמרו את התיקייה הזאת: אחרי פסק זמן, הריצו שוב את אותה פקודה והיא תמשיך את אותה פעולה.

זהות הפעולה נגזרת מהרשת, מהבעלים ומשם מרחב הנתונים, ולכן מרחב נתונים ברשת אם אחרת, כגון Minamoto, זקוק להגדרה, לפרופיל אמון ולפעולה משלו; אי אפשר לקדם פעולה של Taira. ראו את [חוזה הפריסה](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) לכללי התכנון והשחזור המלאים.

הפעולה הושלמה כאשר `status` מדווח ש-`deployment_complete` הוא `true`. מרחב הנתונים החדש מופיע אז גם בקטלוג הציבורי:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[מפרט הפריסה של מרחב נתונים](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) מתאר בפירוט את פרופיל האמון, את השחזור ואת האימות. מפעילים יכולים גם לבדוק אם לכל נתיב יש מניפסט משלו:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## דפים קשורים {#related-pages}

- [התקנת Iroha 3](/he/get-started/install-iroha.md)
- [תפעול Iroha 3 באמצעות ה-CLI](/he/get-started/operate-iroha-via-cli.md)
- [מימון עמלות עבור מרחב נתונים פרטי](/he/get-started/private-dataspace-fee-sponsor.md)
- [נקודות הקצה של Torii](/he/reference/torii-endpoints.md)
- [חומר עזר על בלוק הבראשית](/he/reference/genesis.md)
- [הנייר הלבן של SORA Nexus](/downloads/sora-nexus-whitepaper.pdf) (PDF, באנגלית)
