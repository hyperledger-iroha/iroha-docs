---
translation_locale: he
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# פתרון בעיות פריסה {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

[הצומת שלי לא מייצר בלוקים](./overview.md#no-blocks) · [נוהלי תפעול](/he/guide/best-practices/operations.md#runbooks)

## התחלה מן הארטיפקטים שנוצרו {#start-with-generated-artifacts}

בפריסות מקומיות ובפריסות בדיקה, העדיפו ארטיפקטים ש-Kagami יוצר על פני קובצי עמית שנכתבו ידנית:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

התיקייה שנוצרה מכילה את קובצי התצורה של העמיתים, את חומרי הבראשית, סקריפטי הפעלה וקובץ README עבור קו הבנייה של Iroha 3. למאמתים במחשבים נפרדים, השתמשו ב-`kagami node init` וב-`kagami network create`. ראו [מפתחות לפריסת רשת](/he/guide/configure/keys-for-network-deployment.md).

## העמית אינו מופעל {#peer-does-not-start}

תנו קודם לדמון לבדוק את התצורה. הוא מדווח על הבעיה הראשונה ואינו מפעיל את הצומת:

```bash
iroha3d --config ./config.toml --check-config
```

מאמת את התצורה המחושבת ואת חומרי הבראשית הזמינים, ומסיים בלי לפתוח שקעי רשת. הדמון מדפיס `Ready` כשהתצורה ובלוק הבראשית תקינים, או `Pending` כשהתצורה תקינה אבל בלוק הבראשית אינו זמין מקומית. כמו בהפעלה אמיתית, זהות חסרה לתעבורה של SoraNet או להזרמה נוצרת קודם.

אחר כך בדקו את הפריטים האלה:

- `iroha3d --config <path>` מפנה לקובץ ה-TOML של העמית עצמו.
- `public_key` בתצורת העמית שייך למפתח הפרטי שב-`<data_dir>/secrets/validator.key`.
- רק המשתמש שמריץ את `iroha3d` יכול לקרוא את הקבצים שב-`<data_dir>/secrets/`.
- `genesis.public_key` תואם למפתח ששימש לחתימה על עסקת הבראשית, ו-`genesis.expected_hash_file` מציין את קובץ הגיבוב שנוצר יחד איתה.
- זהויות העמיתים של המאמתים משתמשות במפתחות BLS-Normal או ML-DSA-65, ו-`trusted_peers_pop` מכיל רשומה של הוכחת החזקה לכל מאמת. למשקיף אין רשומה.
- התצורה אינה מכילה מפתחות לא מוכרים.
- תהליך אחר אינו משתמש כבר בפורטים של Torii ושל P2P.
- תיקיית האחסון של Kura שייכת לאותה שרשרת, ולא הועתקה מפרופיל רשת אחר.

השתמשו במעקב אחר התצורה כשהדמון קורא יותר משכבת TOML אחת:

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## רשת חדשה אינה יוצרת בלוקים {#new-network-creates-no-blocks}

`blocks` הוא גובה ספר החשבונות, `peers` סופר את העמיתים המחוברים, ו-`queue_size` סופר את העסקאות הממתינות. מאמתים אינם יוצרים בלוקים ריקים, ולכן גובה שאינו משתנה ברשת לא פעילה הוא מצב תקין.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

אם העמיתים מתחברים אבל גובה הבלוק נשאר 1, חפשו ביומנים את `this validator key has no safety record for this chain`. באתחול הראשון של רשת חדשה, יש להפעיל כל מאמת פעם אחת עם `--sumeragi-assert-fresh-key`:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

סקריפט ההפעלה וקובץ ה-Compose ש-Kagami יוצר מעבירים את הדגל הזה עבורכם.

לעולם אל תשתמשו בדגל הזה עבור מאמת שאיבד את הנתונים שלו. מאמת כזה אינו חותם על דבר עד שהעמיתים הפעילים רושמים שוב את המפתח שלו. בחבילה שנוצרה באמצעות `kagami localnet generate`, צרו את הקובץ הריק `nodes/peerN/state/sumeragi-reanchor` כדי להפעיל את המאמת פעם אחת בדרך הזאת.

**אימות**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

השתמשו ב-`/livez` רק כדי לקבוע אם התהליך משיב. השתמשו ב-`/readyz` כדי להחליט אם להפנות אליו תעבורה. היא משיבה `Ready`, או `503` עם שגיאת `service_unavailable` שאינה מציינת סיבה. אם קיבלתם `503`, קראו את `/status` ואת היומן של העמית.

[שחזור מאמת](/he/guide/best-practices/operations.md#validator-recovery)

## Docker ו-Compose {#docker-and-compose}

צרו את קובץ ה-Compose מהפלט הנוכחי של הרשת המקומית ב-Kagami, כדי שהארגומנטים של שורת הפקודה וקובצי התצורה יתאימו לקוד שבעותק שלכם:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

במדריך [השקה Iroha 3](/he/get-started/launch-iroha.md#docker-kit) מוסבר כיצד לבנות ולהפעיל ארבעה מאמתים ב־Docker באמצעות קבצים בינאריים מאותה גרסת מקור.

מתיקיית הערכה, הריצו `python3 poc.py logs` כדי לעיין ביומני המאמתים.

אם פריסת compose מתחילה ואז נתקעת, חפשו ביומני הדמון:

- `chain` שאינו תואם
- עמית אחד שמשתמש בעסקת בראשית או במניפסט בראשית אחרים
- כתובות P2P מפורסמות שפועלות רק בתוך רשת הקונטיינרים
- שימוש חוזר במצב ישן של עמית אחרי יצירה מחדש של בלוק הבראשית

קובץ ה-Compose שנוצר מעגן את התיקייה `nodes/peerN` של כל עמית מתוך חבילת הרשת המקומית. כשאתם בודקים בלוק בראשית חדש, עצרו את הקונטיינרים, מחקו את החבילה כולה וצרו מחדש גם את החבילה וגם את קובץ ה-Compose. עמית אינו יכול להשתמש באחסון בלוקים ישן עם בלוק בראשית חדש.

## Kubernetes {#kubernetes}

בדף [הפעלת Iroha ב-Kubernetes](/he/guide/advanced/kubernetes.md) יש מניפסטים מלאים והנחיות. התייחסו לכל מאמת כאל תשתית ששומרת מצב:

- תנו לכל עמית מפתח זהות קבוע ואמצעי אחסון מתמיד וקבוע. לעולם אל תריצו שני pods עם אותו מפתח מאמת
- חשפו כתובות P2P שעמיתים אחרים יכולים לאתר מתוך האשכול
- העתיקו את קובצי התצורה, הבראשית והמפתחות לאמצעי האחסון. `iroha3d` דוחה קובץ צומת או מפתח פרטי שהוא קישור סימבולי, והקבצים ש-Kubernetes מעגן הם קישורים סימבוליים
- פרסו כל שינוי בבלוק הבראשית או בטופולוגיה בכוונה תחילה, ולא כרענון אוטומטי של config-map

אם pod מופעל מחדש שוב ושוב, השוו את התצורה שנוצרה ב-pod לקובץ הצפוי [`peer.template.toml`](/he/reference/peer-config/index.md#template), ובדקו אם העמית מריץ מחדש נתוני Kura ישנים.

## פרופיל SORA Nexus {#sora-profile}

פריסות פרטיות או מקומיות של Iroha 3 שמפעילות SoraFS, נתיבים מותאמים או ניתוב מרובה נתיבים חייבות להפעיל את הדמון הרגיל עם הפרופיל של Sora. בלי `--sora`, הדמון מסרב לפעול עם תצורה כזאת:

```bash
iroha3d --config ./config.toml --sora
```

השתמשו באותו פרופיל בכל המאמתים של אותה רשת. אל תשלבו את `--sora` עם קובץ צומת שמכיל את המפתח `profile`. המפתח הזה כבר בוחר פרופיל מובנה שלם.

מאמתים ציבוריים של Taira משתמשים בתוכנת ההפעלה הייעודית, שאוכפת את השרשרת המדויקת של Taira, את רשימת החברים, את ההשבתה של אחסון SoraFS המוטמע ואת פרופיל החותם של זמן הריצה. אמתו את תצורת Taira שנוצרה לפני שאתם מפעילים את המאמת:

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

אל תפעילו מאמת ציבורי של Taira עם `iroha3d` הכללי; ראו את [חומר העזר על ה-CLI של `iroha3d`](/he/reference/iroha3d-cli.md) לגבי הפרופיל שנאכף.
