---
translation_locale: he
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# שירותי SORA Nexus {#sora-nexus-services}

SORA Nexus מוסיפה סביב Iroha 3 מישורי שירות ליישומים. השירותים האלה אינם ספרי חשבונות נפרדים. הם מעוגנים במצב העולם של Iroha, במניפסטים של Norito, ברשומות ממשל ובמשפחות של נקודות קצה ב-Torii.

הזמינות תלויה בבניית הצומת ובפרופיל הרשת. השתמשו ב-[`/openapi.json`](/he/reference/torii-endpoints.md#app-and-sora-route-families) כדי לגלות בצומת היעד את נקודות הקצה שנוצרו עבור API היישומים. נקודות הקצה הציבוריות והמקומיות של SoraFS ל-CID ול-well-known מחוברות מחוץ למסמך הזה, ולכן פנו אליהן ישירות כשאתם בודקים פריסה.

## מפת הרכיבים {#component-map}

| רכיב | תפקיד | ממשקים עיקריים |
| --- | --- | --- |
| [Soracloud](#soracloud) | פריסת יישומים, שירותים מתארחים ובקרה על מחזור החיים של שירותים. | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | סביבת ריצה מתארחת ל-HTTP עבור מהדורות שירות של Soracloud שצריכות מישור HTTP חי. | תצורת סביבת הריצה של Soracloud, פרסומי יכולות של מחשבים מארחים, מצב הריצה של הרפליקות |
| [SoraNet](#soranet) | קריאות בשלושה ממסרים של תוכן SoraFS ציבורי נעוץ, ו-VPN בתשלום עם ממסר יציאה אחד. | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [זמינות נתונים (DA)](#data-availability-da) | התחייבויות וכוונות נעיצה למטענים שנתיבי Nexus, מניפסטים של SoraFS ותהליכי הוכחה מפנים אליהם. | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | אחסון לפי כתובת תוכן עבור מניפסטים, מטעני CAR, תוכן נעוץ, הבאה דרך שערים והוכחות של יכולת אחזור. | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | מתן שמות דטרמיניסטי והצהרות של פותרי שמות עבור שירותים ותוכן שמתארחים ב-SORA. | `/v1/soradns/*`, `/soradns/*`, אירועים של מדריך הפותרים |
| [אירוח תוכן](#content-hosting) | חבילות סטטיות קטנות ששמורות בספר החשבונות ומוגשות בידי Torii. | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | רשומות של שיחות בספר החשבונות: חברות, שימוש ותשלום. | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | מקטעים חתומים של שידור חי, שמתפרסמים דרך DA. | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | סליקה של כסף פיאט ושל נכסים ברמת היישום, בגיבוי רשומות נאמנות מובנות ולא באמצעות ספר חשבונות נפרד. | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`, הפונקציות המובנות `escrow_*` של Kotodama |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## תהליכים נפוצים {#common-flows}

### יישום מפוצל באירוח {#hosted-split-application}

יישום טיפוסי שמשלב מישורים משתמש בכל החלקים יחד:

<FlowScene name="hostedApp">

1. דפדפן פותח את המארח הציבורי, למשל `<app>.sora`, שרשום באמצעות SoraDNS.
2. קבצים סטטיים של הממשק מגיעים מ-SoraFS, שם הם נארזו וננעצו.
3. Soracloud מנתב את `/api/v1/search` לשירות HTTP של Inrou.
4. Soracloud מנתב את `/api/auth` ואת `/api/v1/user` לרכיבי טיפול דטרמיניסטיים ב-IVM.

</FlowScene>

| נתיב | המישור שמאחוריו | סיבה |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | תוכן סטטי ב-SoraFS | שורש תוכן שניתן לשחזור ושמירה במטמון בשער |
| `/assets/*` | תוכן סטטי ב-SoraFS | קבצים לפי כתובת תוכן והוכחות מניפסט |
| `/api/auth*` | Soracloud IVM | מצב אימות ואתגרי ארנק שמוגן מפני שימוש חוזר |
| `/api/v1/user*` | Soracloud IVM | שינויי מצב שרגישים לממשל |
| `/api/v1/search*` | Soracloud Inrou | שירות HTTP חי עם מטמון או אינדקס משלו |

### פרסום תוכן {#content-publication}

פרסום ב-SoraFS מבסס אחסון וסופיות לפני ששם כלשהו מצביע עליו:

<FlowScene name="sorafsPublish">

1. המפרסם אורז את התוכן ואת המניפסט שלו.
2. המפרסם רושם נעיצה בתשלום, וספר החשבונות מקצה ספקים.
3. המפרסם מעלה את המקטעים לספקים שהוקצו.
4. כל ספק מאמת את המטען המלא ורושם את ההשלמה שלו.
5. המפרסם קורא את התוכן בחזרה ובודק כל תקציר.

</FlowScene>

ההליך המלא הוא:

1. ארזו את המטען ל-CAR דטרמיניסטי, לתוכנית מקטעים ולמניפסט Norito.
2. רשמו את הנעיצה בתשלום, ואמתו את הקצאת הספקים הסופית שלה מול נקודת ביקורת של הרשת המוגדרת שאתם סומכים עליה באופן עצמאי.
3. העלו מקטעי מקור מאומתים לספקים שהוקצו. כל ספק מאמת את המטען השלם ושולח בעצמו את ההשלמה המובנית שלו.
4. ודאו השלמה סופית אצל כל ספק שהוקצה, ואז קראו בחזרה כל קובץ ארוז ובדקו את התקציר ואת האורך שלו.
5. רשמו כל ראיית DA נוספת שפרופיל היעד דורש, וקשרו את התוכן המאומת לשם SoraDNS או למסלול של ממשק סטטי ב-Soracloud.

## Aitai {#aitai}

Aitai הוא מסדרון היישומים של SORA לסליקה בסגנון זירת מסחר, שבה קונה ומוכר מתאמים תשלום מחוץ לשרשרת ו-Iroha שולטת במשמורת הנכסים בשרשרת. בתהליכי משמורת חדשים של נכסים מספריים הוא צריך להשתמש במשפחת ההוראות של נאמנות מובנית, ולא בחשבון נאמנות שבבעלות חוזה.

נאמנות מובנית שומרת את המשמורת בספר החשבונות. המוכר פותח הצעה באמצעות `OpenAssetEscrow`, הקונה מקבל אותה ומסמן את התשלום מחוץ לשרשרת באמצעות `AcceptAssetEscrow` ו-`MarkEscrowPaymentSent`, והמוכר משחרר באמצעות `ReleaseAssetEscrow` או מבטל לפני שהתשלום סומן. אם הקונה והמוכר חלוקים, כל צד יכול לפתוח מחלוקת, ומכריע שמחזיק ב-`CanResolveEscrowDispute` יכול לחלק את הסכום הנעול.

למחזור החיים המלא, לנעילות נכסים כלליות, לנאמנות אנונימית, לשאילתות, לאירועים ולדוגמאות ב-Rust, ראו [נאמנות מובנית לנכסים](/he/blockchain/escrow.md).

| ממשק Aitai | למה הוא משמש |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow` | הצעות גלויות של נכסים מספריים, כולל תהליכי סליקה שנקובים ב-XOR. |
| `OpenAnonymousAssetEscrow`, `AcceptAnonymousAssetEscrow`, `MarkAnonymousEscrowPaymentSent`, `ReleaseAnonymousAssetEscrow`, `CancelAnonymousAssetEscrow` | הצעות מוגנות, שמשתמשות בהוכחות מצורפות עבור תנועות ההפקדה והסגירה. |
| `OpenEscrowDispute`, `ResolveEscrowDispute`, `OpenAnonymousEscrowDispute`, `ResolveAnonymousEscrowDispute` | פתיחת מחלוקת והכרעה בסגנון של בית משפט. |
| `FindAssetEscrowById`, `FindAssetEscrowsBySeller`, `FindAssetEscrowsByBuyer`, `FindAssetEscrowsByStatus` | דפי סטטוס ביישום, משימות התאמה וכלי תמיכה. |
| `EscrowEventFilter` | מינויים חיים לאירועי נאמנות גלויה לפי מזהה נאמנות, מוכר, קונה, סטטוס או סוג אירוע. |
| Kotodama `escrow_open_offer`, `escrow_accept`, `escrow_mark_payment_sent`, `escrow_release`, `escrow_cancel`, `escrow_open_dispute`, `escrow_resolve_dispute` | קריאות בחוזי Kotodama, שמבוססות על קריאות המערכת V1 לנאמנות. |

בשימוש ב-Taira או ב-Minamoto הציבוריות, התייחסו למערכת התשלום מחוץ לשרשרת ולכל תהליך של תמיכה או של בית משפט כאל מדיניות של היישום. Iroha רושמת את מצב המשמורת, את אירועי מחזור החיים, את ערכי הגיבוב של הראיות ואת תנועת הנכס הסופית; היא אינה מאמתת בעצמה סליקה של כסף פיאט.

## בדיקת צומת היעד {#check-a-target-node}

לפני שאתם משתמשים בדוגמאות מהדף הזה, ודאו שמשפחת נקודות הקצה קיימת בצומת שאליו אתם פונים:

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` היא נקודת הקצה הקנונית של OpenAPI. הזמינות המדויקת של נקודות הקצה תלויה באפשרויות הבנייה ובתצורת הרשת. המסמך אינו מונה את נקודות הקצה הציבוריות והמקומיות של SoraFS ל-CID ול-well-known; בדקו אותן ישירות כמתואר בהמשך.

### בדיקות בסיסיות לקריאה בלבד ב-Taira {#taira-read-only-smoke-checks}

נקודת הקצה הציבורית של Taira שימושית לבדיקות קריאה, אבל אל תשתמשו בה לדוגמאות שמשנות מצב, אלא אם אתם מפעילים חשבון מורשה ומתכוונים לשנות את המצב הציבורי של רשת הבדיקות.

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

ייתכן ש-Taira תחשוף נקודות קצה של מישור הבקרה שמיוחדות לפריסה ואינן מופיעות במפת הנתיבים של OpenAPI. התייחסו ל-`/openapi.json` כאל המפרט שנוצר עבור נקודות הקצה שהוא מכיל, ואז בדקו ישירות את נקודות הקצה המיוחדות לפריסה ואת נקודות הקצה הציבוריות והמקומיות של SoraFS לפני שאתם מתעדים אותן כזמינות.

## Soracloud {#soracloud}

Soracloud הוא מישור הבקרה של היישומים ב-SORA. הוא עוקב אחרי חבילות פריסה, מהדורות של שירותים, ניתוב, מצב ההשקה, רשומות תצורה סמכותיות, סודות מוצפנים של שירותים, רשומות במרשם המודלים וקבלות של סביבת הריצה.

Soracloud משתמש בשני מישורי ביצוע:

| מישור ביצוע | סביבת ריצה | למה הוא משמש |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | אימות, מצב כספת, קריאות מאושרות בתעודה, רכיבי טיפול בתיבת הודעות מסודרת, שינויים שרגישים לממשל |
| `HttpService` | `Inrou` | HTTP API חיים ושירותים בגיבוי מטמון או אינדקס |

מישור הבקרה הוא הגורם המוסמך. פקודות הפריסה, השדרוג, החזרה לגרסה קודמת, התצורה, הסודות, המודלים והסטטוס נשלחות דרך Torii וקוראות את מצב העולם שאושר סופית; הן אינן מסתמכות על עותק מקומי נפרד של ה-CLI. הניתוב הציבורי נקבע לפי הקידומת הארוכה ביותר, ולכן מארח רשום אחד יכול לפצל תעבורה בין נקודות קצה מתארחות של HTTP לבין נקודות קצה דטרמיניסטיות של API.

Soracloud גם מנהל רשומות בספר החשבונות עבור סוכנים, מודלים, משימות אימון וחכירות של Hugging Face (`iroha soracloud agent`, `model` ו-`hf`). הפקודות האלה מנהלות רשומות, ארטיפקטים וחכירות. Soracloud אינו מריץ הסקה על מודל שהועלה או על מודל חכור של Hugging Face.

### יצירת שלד ליישום מפוצל {#scaffold-a-split-app}

תבנית היישום המפוצל יוצרת ממשק סטטי, API חי מתארח אחד ושירות דטרמיניסטי אחד של כספת ו-API:

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` מדפיסה את חלוקת נקודות הקצה, את המניפסטים של שירותי המשנה, את הנתיבים לסקריפטים של ה-workspace ואת מצב הפרסום הצפוי של הממשק. `doctor` מאמתת את מפרט הגרסה המקומי לפני שאתם מערבים את Torii.

### פריסה ובדיקת מצב היישום {#deploy-and-inspect-app-state}

השתמשו באותה תקופת שמירה עתידית אחת של SoraFS בכל ניסיון חוזר של שחרור הגרסה. תבנית היישום המפוצל כוללת שירות Inrou, ולכן אשרו את כשירותו של הארטיפקט המדויק שלו במאגרי הספקים הלא מקוונים שנבחרו לפני השינוי המקוון:

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

חזרו על `--inrou-preseed-target` לכל מאגר ספק שמדיניות הפריסה דורשת. `release` בונה ומסנכרנת את המניפסטים, מריצה את בדיקת התקינות של היישום, שולחת שינוי קנוני אחד של תשתית היישום, מיישבת את הסטטוס הסמכותי ומאמתת את היעדים החיים שהוצהרו. יישום עם ארטיפקטים של Inrou צריך את קבלת הטעינה המוקדמת, או קבלת מאמת חתומה אחת לכל מחשב מארח מתוכנן, שמועברת באמצעות `--inrou-host-receipt`.

לשירות שכבר פרוס, השתמשו בפקודות בהיקף השירות:

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### תצורה וסודות {#config-and-secret-material}

רשומות התצורה והסודות של Soracloud הן חלק ממצב הפריסה המוסמך. פריסה, שדרוג וחזרה לגרסה קודמת נדחים כשקישורי תצורה או סודות נדרשים חסרים, או כשאינם תואמים למניפסטים הפעילים.

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

היעזרו בעזרה של ה-CLI כדי לראות את הדגלים המדויקים של פרטי האימות שהפרופיל שלכם דורש:

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou היא סביבת הריצה המתארחת ל-HTTP ש-Soracloud משתמש בה. צומת Iroha עם סביבת הריצה המוטמעת של Soracloud ממיר את המצב שנקלט ב-Soracloud לתוכנית יישום מקומית, מפעיל את הרפליקות של השירותים המתארחים שהוקצו לו כשירותי לולאה מקומית, ומדווח על מצב הריצה של הרפליקות בחזרה למודל הסמכותי. האירוח כבוי כברירת מחדל. מפעיל מדליק אותו באמצעות `[soracloud_runtime.inrou] enabled = true` במחשב מארח שיכול להריץ את המכונות הווירטואליות האורחות.

השתמשו ב-Inrou לעומסי עבודה שצריכים ממשק HTTP חי, כגון API לחיפוש ורכיבי טיפול בגיבוי מטמון. רפליקה משיבה לבקשות אבל אינה יכולה לפתוח חיבורי רשת יוצאים, ולכן אינה יכולה לאסוף נתונים מאתרים אחרים. תגובת `text/event-stream` פועלת רק כשהרפליקה רצה בצומת שמקבל את הבקשה. יישום שחייב לפעול דרך כל צומת צריך במקום זאת לבדוק שוב במרווחים קבועים.

### דרישות סביבת הריצה {#runtime-requirements}

- סביבת הריצה במניפסט הקונטיינר חייבת להיות `Inrou`.
- מישור הביצוע במניפסט השירות חייב להיות `HttpService`.
- `HttpService + Inrou` דורש בדיוק `PersistentRootLeaseVolume` אחד שמחובר ב-`/`.
- שירות יכול להוסיף עד 32 כרכי נתונים. כל כרך מחובר בנתיב `/var/lib/soracloud/volumes/<volume_name>`, ובשם שלו יש לכל היותר 15 בתים.
- כל כרך שייך לרפליקה אחת. לרפליקות אין דיסק משותף, ולכן שמרו מצב שכל הרפליקות צריכות בשירות דטרמיניסטי.
- לשירות יש מרפליקה אחת עד ארבע רפליקות, וכל רפליקה צריכה מחשב מארח משלה.
- צומתי אירוח בסביבת ייצור צריכים לפרסם קיבולת Inrou אמיתית, ולא לפעול רק כפרוקסי.

### מקטע מניפסט {#manifest-fragment}

הדוגמה שלהלן מראה את המבנה של שני המניפסטים. זהו קטע, לא חבילת פריסה שלמה. `guest_images` צריך לפחות ארכיטקטורת מעבד אחת. `published_artifact` נשאר `null` עד ששלב הפרסום ממלא את תקציר המניפסט ואת מזהה התוכן של התמונה.

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

בזמן הריצה, כל כרך חכירה מחובר נחשף באמצעות משתני סביבה שנגזרים משם הכרך:

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet היא רשת של ממסרים שעומדים בין לקוח לשירות. יש לה שני שימושים: קריאות פרטיות של תוכן SoraFS ציבורי, ו-VPN בתשלום. שניהם ממומשים אבל סגורים. הלקוח והממסר מסרבים לפתוח חיבור עד שתעבורת QUIC תוכשר לשחרור, ואין חלופה של חיבור ישיר.

### קריאות פרטיות {#private-reads}

קריאה פרטית מביאה אובייקט SoraFS ציבורי נעוץ דרך ממסר כניסה, ממסר אמצעי וממסר יציאה. ממסר הכניסה רואה מי קורא, וממסר היציאה רואה מה נקרא. אף ממסר יחיד אינו רואה את שניהם. שלושת הממסרים יחד, או משקיף שמשווה תזמון ונפח בשני הקצוות, עדיין יכולים לקשר את הקורא לתוכן. SoraNet אינה מציעה שום ערובה מפני ניתוח תעבורה.

ספר החשבונות מתחייב למדריך הממסרים הנוכחי בפרמטר המותאם `soranet_directory_v1`. הלקוח בודק מדריך מול הוכחה של הפרמטר הזה בבלוק סופי, ואז שומר למשך 30 ימים קבוצה קטנה של ממסרי כניסה, הנקראים שומרים. כברירת מחדל הוא משתמש בשני שומרים.

ל-CLI יש שלושה שלבים:

| פקודה | מה היא עושה |
| --- | --- |
| `iroha app sorafs private-read evidence` | אוספת את המדריך ואת הוכחת הסופיות שלו |
| `iroha app sorafs private-read update` | מאמתת את הראיות האלה ומעדכנת את ארכיון המדריך המקומי |
| `iroha app sorafs private-read fetch` | קוראת אובייקט אחד דרך הממסרים |

`fetch` מקבלת את התקציר המהימן של המניפסט ותוכנית מקטעים. היא משתמשת במעגל חדש למניפסט ולכל קבוצת מקטעים, מבצעת לחיצת יד היברידית מאומתת עם כל ממסר, ומאמתת את הבתים שהיא מקבלת בחזרה. אובייקט יכול להיות בגודל של עד 64 MiB. יישומי Rust יכולים להשתמש ב-crate בשם `sorafs_orchestrator`.

קריאות ישירות לשער SoraFS מתוך CLI או SDK דוחות את המדיניות `soranet-strict` ואת המדיניות `upload-pq-only` לפני גישה לרשת. `RoutePlan` רק מזהה ממסרים מועמדים.

### VPN בתשלום {#paid-vpn}

ה-VPN בתשלום נושא את תעבורת ה-IP של לקוח דרך ממסר אחד לאינטרנט הציבורי. הממסר הזה הוא היציאה. המפעיל שלו רואה כל יעד ויכול לקשר אותו לכתובת הרשת של הלקוח ולתשלום, ולכן ה-VPN מסתיר תעבורה רק מהרשתות שלפני היציאה.

1. הלקוח קורא את התנאים הציבוריים ב-`GET /v1/vpn/profile` ומבקש מחיר באמצעות `POST /v1/vpn/quotes`.
2. המשלם נועל את ה-XOR עבור החכירה באמצעות `OpenVpnLeaseEscrow`.
3. `POST /v1/vpn/sessions` מחזירה כרטיס לממסר.
4. הלקוח חותם על שוברים עבור מה שהוא צורך.
5. המפעיל שולח `SettleVpnLease` כדי לגבות את הסכום שנוצל ולהחזיר את השאר. אם המפעיל אינו סולק בתוך זמן החסד, 15 דקות כברירת מחדל, כל אחד יכול לשלוח `RefundExpiredVpnLease` כדי להחזיר את העמלה כולה למשלם.

ספר החשבונות מראה מי שילם לאיזה מפעיל, מתי וכמה, ואת סך כל הבתים וזמן השירות. ל-VPN שמגן על רשת המאמתים שלכם, ראו [רשתות פרטיות וירטואליות](/he/guide/security/vpn.md).

### רשימת המאמתים של תמריצי הממסרים {#relay-incentive-verifier-roster}

קליטת התמריצים של הממסרים דוחה כל מקרה של ספק. כש-`incentives.enable` הוא true, `incentives.trusted_verifier_ids` חייב להכיל לפחות מזהה חשבון קנוני אחד. הרשימה לעולם אינה יכולה לכלול יותר מ-64 רשומות, גם כשהתמריצים מושבתים. סביבת הריצה שומרת אותה כקבוצה מסודרת ודטרמיניסטית, ודוחה מבנה רשימה לא תקין בזמן הפעלת הממסר.

כל `RelayBandwidthProofV1` מפוענחת במסגרת תקציב קבוע של מסגרת והקצאות, וחייבת לנצל את המסגרת כולה. לפני שהממסר נועל או משנה את צובר הביצועים שלו, חשבון המאמת של ההוכחה חייב להופיע ברשימת החברים המוגדרת, ו-`RelayBandwidthProofV1::verify_signature()` חייבת להצליח. לכן חותם לא מהימן, או הוכחה שזויפה או שחתימתה אינה תקינה, אינם תורמים שום מדידה ואינם יכולים להפיק תמונת מצב של תמריצים.

## זמינות נתונים (DA) {#data-availability-da}

DA היא שכבת הראיות לזמינות עבור מטענים שהם גדולים מדי, רגישים מדי מבחינת פרטיות או ייחודיים מדי לשירות מסוים מכדי לשים אותם ישירות במצב העולם. היא רושמת התחייבויות דטרמיניסטיות וחובות אחזור, כדי שמאמתים, שערים ולקוחות יוכלו להסכים אילו בתים הובטחו ואיזו מדיניות חלה.

DA אינה מחליפה את Kura או את SoraFS:

- Kura שומרת את זרם הבלוקים הסופיים ואת נתוני השחזור של הקונצנזוס.
- SoraFS מאחסנת ומגישה בתים לפי כתובת תוכן, מטעני CAR ומניפסטים.
- DA רושמת התחייבויות, מדיניויות הוכחה, פתיחות של הוכחות וכוונות נעיצה, שמאפשרות לתזמן את הבתים האלה, לבקר אותם ולקשר אותם בחזרה למצב ספר החשבונות.

השתמשו ב-DA כאשר יישום או מסלול Nexus זקוקים להבטחה גלויה בפנקס שהנתונים שמחוץ לשרשרת יישארו ניתנים לאחזור. דוגמאות נפוצות כוללות התחייבויות למטעני מסלול עבור תהליכי סליקה, כוונות הצמדה של SoraFS לתוכן שפורסם, חבילות הוכחה שיש לשמור לצורך אימות מאוחר יותר, ופריטי יישום שמצבם הציבורי צריך להיות תקציר ולא המטען המלא.

### מחזור החיים {#lifecycle}

| שלב | מה קורה |
| --- | --- |
| כוונה | היצרן חותם על בקשת קליטה לנתיב, תקופה ומספר רצף. הצומת מחזיר קבלה חתומה עם היקף הנעיצה המדויק שהוא מבקש מהיצרן לאשר. |
| התחייבות | היצרן חותם על ההיקף הזה. אחר כך בלוק כולל רשומת התחייבות וכוונת נעיצה, וכל מאמת בודק את שתיהן. |
| אחסון | ספקי SoraFS מאחסנים את המטען ושולחים את רשומות ההשלמה שלהם. |
| שאילתה | לקוחות מאתרים כוונות נעיצה באמצעות `FindDaPinIntentByTicket`, `FindDaPinIntentByManifest`, `FindDaPinIntentByAlias` או `FindDaPinIntentByLaneEpochSequence`. |

הקליטה של DA סגורה עד שהרשת מגדירה את הפרמטר המותאם `iroha:da_ingest_admission_policy_v1`, שמפרט את החשבונות שמותר להם לפרסם בכל נתיב ואת התקופות שבהן מותר להם לעשות זאת. חשבון עם `CanSetParameters` מגדיר אותו. שום תבנית רשת מצורפת אינה עושה זאת. זרם [Taikai](#taikai) הוא היוצא מן הכלל: הוא משלם על הקליטה של עצמו.

תהליך פרסום טיפוסי בגיבוי DA הוא:

1. בנו או קבלו את המטען מחוץ ל-WSV, למשל קובץ CAR של SoraFS או מטען של נתיב Nexus.
2. שלחו אותה באמצעות `iroha app da submit`, או באמצעות `POST /v1/da/ingest`. הבקשה הראשונה מחזירה קבלה עם הסטטוס `pending_pin_authorization`.
3. בדקו את הקבלה, חתמו על היקף הנעיצה שהוחזר, ושלחו שוב את אותה בקשה עם החתימה הזאת. `iroha app da submit` מבצעת את שתי הבקשות.
4. המתינו לבלוק שכולל את ההתחייבות ואת כוונת הנעיצה.
5. לפני קידום כינוי, הוכחת סליקה או נתיב שער שתלויים במטען, בצעו שאילתה על כוונת ההצמדה או ההתחייבות שנוצרה.

### מודל אלגוריתמי {#algorithmic-model}

DA הופכת מטען להתחייבות חתומה, מוגנת מפני שימוש חוזר ומאונדקסת לפי בלוק. האלגוריתמים החשובים דטרמיניסטיים, ולכן מאמתים ושערים יכולים לחשב מחדש את אותם תקצירים מאותם בתים.

1. **הבאת המטען שנשלח לצורה קנונית.** Torii מקבל בקשת קליטה עם מזהה הרשת, `(lane_id, epoch, sequence)`, בתי המטען, מטא-נתוני הדחיסה, גודל המקטע, פרופיל המחיקה, מדיניות השמירה, חשבון הבעלים וחתימת השולח. הצומת פורס מטענים בדחיסת gzip, deflate או Zstandard כשמבקשים זאת, ואז מוודא שהאורך הקנוני בבתים שווה ל-`total_size`. גודל המטען הוא לכל היותר 64 MiB.
2. **אימות פרמטרי הנתיב והמקטעים.** הנתיב חייב להיות קיים בקטלוג הנתיבים של Nexus. `chunk_size` חייב להיות חזקה של שתיים בין 1 KiB ל-2 MiB, ובמטען יכולים להיות לכל היותר 1,024 מקטעי מקור. בפרופיל המחיקה יש 1 עד 64 רסיסי נתונים, 2 עד 64 רסיסי זוגיות ולכל היותר 64 רצועות של זוגיות שורה. כל נתיב משתמש בסכמת ההוכחה `sorafs_por_blake3`, הוכחה של יכולת אחזור על עץ המקטעים של BLAKE3.
3. **החלת מדיניות הרשת.** הצומת אוכף את רף השכפול והשמירה המוגדר למחלקת הגוש. מטא-נתונים ציבוריים חייבים להישאר גלויים; מטא-נתונים שמיועדים לממשל בלבד מוצפנים במפתח המטא-נתונים של הממשל שהוגדר בצומת, לפני שהם נכתבים למניפסט.
4. **חלוקה למקטעים ויצירת התחייבויות.** המטען הקנוני מחולק למקטעים לפי פרופיל בגודל קבוע שנגזר מ-`chunk_size`. Torii מחשב את תקציר המטען, את שורש עץ ההוכחה של יכולת האחזור ואת ההתחייבויות לכל מקטע. מקטעי נתונים נושאים התחייבויות BLAKE3 על הבתים שלהם.
5. **הוספת התחייבויות מחיקה.** המקטעים מקובצים לרצועות של `data_shards`. תאים חסרים ברצועה האחרונה מרופדים באפסים לחישוב הזוגיות. זוגיות RS(16) יוצרת רסיסי זוגיות של שורה/גלובליים; `row_parity_stripes` האופציונלי מוסיף זוגיות רצועות בסגנון עמודות לאורך המטריצה. ההתחייבויות של רסיסי הזוגיות הן תקצירי BLAKE3 של סמלי `u16` בסדר little-endian.
6. **בניית המניפסט.** `DaManifestV1` רושם את הנתיב, התקופה, מחלקת הגוש, הקודק, תקציר המטען, שורש המקטעים, גודל המקטע, פרופיל קוד המחיקה, מדיניות השמירה, אומדן דמי החכירה, התחייבויות המקטעים, התחייבות IPA אופציונלית, המטא-נתונים וזמן ההנפקה. כרטיס האחסון דטרמיניסטי: הצומת מחשב תחילה גיבוב של תבנית מניפסט עם כרטיס ריק, ואז כותב את טביעת האצבע הזאת בתור `storage_ticket` הסופי.
7. **דחיית התנגשויות של שימוש חוזר.** מפתח ההגנה מפני שימוש חוזר הוא `(lane_id, epoch, sequence, manifest_fingerprint)`. כפילות עם אותה טביעת אצבע היא אידמפוטנטית. מספר רצף ישן, או אותו מספר רצף עם טביעת אצבע אחרת, נדחים.
8. **הפקת ארטיפקטים חתומים.** Torii מחשב התחייבות PDP וחותם על `DaIngestReceipt`. אחרי שהיצרן חתם על היקף הנעיצה, Torii בונה `DaCommitmentRecord` וכוונת נעיצה ומכניס את שניהם לתור לבלוק. סמן הקבלות מתקדם באופן מונוטוני לכל `(lane_id, epoch)`.

הבלוקים נושאים רשומות התחייבות. כל רשומה קושרת:

- נתיב, תקופה ומספר רצף
- מזהה הגוש של הצד הקורא וגיבוב המניפסט הקנוני
- סכמת ההוכחה של הנתיב
- שורש המקטעים
- תקציר PDP/ההוכחה, אם קיים
- מחלקת השמירה וכרטיס האחסון
- חתימת אישור הקבלה של Torii עבור DA

לפני שבלוק מטמיע רשומות DA, תהליך הרכבת הבלוק מאמת את החבילה:

- הצירוף `(lane_id, epoch, sequence)` חייב להיות ייחודי בתוך החבילה.
- ערכי הגיבוב של המניפסטים וכרטיסי האחסון חייבים להיות שונים מאפס וייחודיים בתוך החבילה.
- סכמת ההוכחה של ההתחייבות חייבת להתאים למדיניות הנתיב המוגדרת.
- הרשומות חייבות להיות בסדר קנוני.
- כוונות נעיצה מובאות לצורה קנונית, ממוינות ומסוננות לפי נתיב, גיבוב המניפסט, כרטיס האחסון, חשבון הבעלים וכללי ההתנגשות של כינויים.

כותרת הבלוק שומרת ערכי גיבוב של מדיניות ההוכחה, ההתחייבויות וכוונות הנעיצה של DA. גיבוב ההתחייבויות מכסה גרסה, את מספר הרשומות ושורש Merkle. העלים הם ערכי גיבוב של ערכי `DaCommitmentRecord` קנוניים בקידוד Norito. צמתי הורה מגבבים את הילד השמאלי ואת הילד הימני עם תג תחום אחר, ועלה ללא בן זוג עולה לשכבה הבאה ללא שינוי.

### אימות הוכחות {#proof-verification}

`/v1/da/commitments/prove` יכולה להפיק הוכחה להתחייבות אחת בבלוק. ההוכחה מכילה את ההתחייבות, גובה הבלוק, האינדקס בחבילה, גיבוב החבילה, אורך החבילה, שורש Merkle ונתיב האחים. האימות בודק:

1. גיבוב החבילה שבהוכחה תואם לגיבוב התחייבויות DA שבכותרת הבלוק.
2. גובה הבלוק שבהוכחה תואם לכותרת הבלוק שאליה היא מפנה.
3. האינדקס נמצא בטווח, ולנתיב האחים יש המבנה שהאינדקס ואורך החבילה האלה מחייבים.
4. מדיניות ההוכחה תואמת לגיבוב שבכותרת הבלוק, ומדיניות הנתיב מקבלת את ההתחייבות.
5. קיפול נתיב האחים החל מעלה ההתחייבות בונה מחדש את השורש שסופק.
6. הגיבוב המשותף של הגרסה, אורך החבילה והשורש שווה לגיבוב התחייבויות DA שבכותרת הבלוק.

כך מוכיחים שהתחייבות זמינות מסוימת נכללה במטען של בלוק מסוים; אין בכך הוכחה שכל עותק מקוון. יכולת האחזור בפועל נבדקת בנפרד, באמצעות הבאה מספקי SoraFS ובדיקות של הוכחות יכולת אחזור.

### האינטראקציה עם הקונצנזוס {#consensus-interaction}

לקונצנזוס יש כלל זמינות נתונים משלו עבור בלוקים, שנפרד מרשומות DA שבדף הזה. מאמת מצביע על בלוק רק אחרי שהוא מחזיק בגוף הבלוק המלא, והצמתים שחתמו על תעודה מספקים את הגוף הזה לכל צומת שהחמיץ אותו. אין הגדרה שמכבה זאת. ראו [זמינות נתונים ושחזור מטענים](/he/blockchain/consensus.md#data-availability-and-payload-recovery).

### הערות למפעילים {#operator-notes}

כדי לגלות נקודות קצה, התחילו במסמך OpenAPI של הצומת:

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

השתמשו ב[חומר העזר לשאילתות](/he/reference/queries.md#nexus-data-availability-and-packages) לשמות הנוכחיים של שאילתות DA, וב[תבנית תצורת העמית](/he/reference/peer-config/) למגבלות של `[nexus.da]` ברמת היישום על קליטה, דגימה, ביקורת ושחזור, וכן למגבלות המקומיות של Sumeragi על הבלוק והתור.

## SoraFS {#sorafs}

SoraFS היא תשתית אחסון מבוזרת לפי כתובת תוכן. היא אורזת בתים למקטעים דטרמיניסטיים, לארכיוני CAR ולמניפסטים של Norito שקושרים שורשי תוכן, פרופילי חלוקה למקטעים, מדיניויות נעיצה והצהרות ממשל. ספקי האחסון מפרסמים קיבולת וזמינות תוכן, והשערים מאמתים מניפסטים והתחייבויות מקטעים לפני שהם מגישים תוכן.

שימושים טיפוסיים ב-SoraFS כוללים קבצים סטטיים של יישומים, בניות של תיעוד, חבילות אזורים, הפניות למודלים או לארטיפקטים וחבילות ראיות של ממשל. מודל הנתונים של Iroha חושף אירועי שער של SoraFS ושאילתת [`FindSorafsProviderOwner`](/he/reference/queries.md#nexus-data-availability-and-packages) לאיתור הבעלים של ספק.

### פרופיל רשת הבדיקות Taira {#taira-testnet-profile}

Taira היא רשת הבדיקות הציבורית הקנונית של SoraFS. פרופיל המאמת שלה, ששמור במאגר הקוד, משתמש בשרשרת `fc56984b-2be7-431d-840e-21514d1883f0` ובמבחין השרשרת `369`. ה-`NetworkId` נגזר מבלוק הבראשית החתום, ולכן איפוס של Taira יכול לשנות אותו גם כשתווית השרשרת נשארת זהה. לעולם אל תגזרו אותו מה-UUID של השרשרת. קראו את הערך שנקודת הקצה מגישה:

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

השוו אותו לערך מפרופיל פריסה מהימן לפני שאתם חותמים על משהו. הגדרות SoraFS שבתוקף ב-Taira הן:

- URL הבסיס של השער: `https://taira.sora.org`
- כתובות URL של Torii לנעיצה: `https://taira-validator-1.sora.org` עד `https://taira-validator-4.sora.org`
- יכולות גילוי: `torii_gateway`, `chunk_range_fetch` ו-`potr_mldsa`
- מקור תוכן מבודד: `https://{cid}.sorafs.taira.sora.org/{path}`
- מדיניות נעיצה ציבורית: בלי צורך בהרשאה ובתשלום עמלה, עם `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

שלושת ערכי השער ברמה העליונה והטבלאות `[sorafs.repair]` ו-`[sorafs.gc]` הם ברירות מחדל שעברו בירושה; כל שאר הערכים בקטע מופיעים במפורש בפרופיל של Taira ששמור במאגר הקוד. כל בקשה שמוגשת חייבת לשאת מעטפת מניפסט, לעבור את קליטת הספק ולהשתמש ביכולת שפורסמה.

אצל המאמתים של Taira, האחסון, התיקון ואיסוף האשפה המוטמעים של SoraFS כבויים. הקיבולת המוגדרת שלהם נשארת חלק מבדיקת תקציב הדיסק של המאמת; אין פירושה שהמאמת הוא ספק אחסון. השתמשו ב-`GET /v1/sorafs/storage/peers?limit=4` כדי לקרוא את יעדי השער והנעיצה המוגדרים כעת לפני בדיקה.

תצורת הסכמה של Taira מקבלת גם את `live` וגם את `taira` כמפתחות סיומת למארחי CID. מניפסטים של רשת הבדיקות הציבורית, בדיקות מקור ובדיקות דפדפן צריכים להשתמש ב-`sorafs.taira.sora.org`, כדי שהמקור שלהם יהיה קשור ל-Taira באופן גלוי; אל תפרשו את קבלת המפתח `live` כהמלצה לפרסם תוכן של רשת בדיקות תחת מקור שנראה כמו סביבת ייצור. פריסות אחרות חייבות להשתמש בזהות הרשת, במפתחות הממשל, בנקודות הקצה לנעיצה ובמדיניות הקיבולת/התיקון שלהן.

### שערים מקומיים ציבוריים ל-CID ולאתרים {#public-local-cid-and-site-gateways}

כל צומת Torii ש-SoraFS מופעלת בו חושף את נקודות הקצה הציבוריות והאנונימיות האלה, גם כש-API היישומים האופציונלי לא נבנה:

| שיטה ונקודת קצה | מטרה |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | החזרת המניפסט שנבחר לפי המארח הקנוני של הבקשה |
| `GET /v1/sorafs/cid/{cid}` | החזרת מטא-נתונים מוגבלים של מניפסט מקומי ורשומות קבצים עבור CID אחד |
| `GET /sorafs/cid/{cid}` | הגשת מסמך השורש של אתר מקומי אחד לפי כתובת תוכן |
| `GET /sorafs/cid/{cid}/{*path}` | הגשת נתיב מנורמל אחד, או טווח בתים מוגבל אחד, תחת אותו CID |

נקודות הקצה האלה לעולם אינן מקבלות `x-sorafs-stream-token` או `x-sorafs-token-id`. נוכחות של אחת הכותרות האלה היא בקשה שגויה. מניפסט קנוני שכבר נמצא במאגר המקומי הסמכותי של הצומת הוא היכולת לקריאה ציבורית; החטאת מטמון אינה מתירה משיכה מספק מרוחק. נקודות הקצה המוגנות של הספק ל-CAR ולמקטעים נשארות ממשקי פרוטוקול נפרדים ומאומתים.

לפני קריאת הבתים, Torii מאמת את הקידוד הקנוני של המניפסט המקומי, את האילוצים הסמנטיים, את התקציר ואת ה-CID של השורש. לאחר מכן הוא דורש את זהות הספק המקומי המוסמכת, את קליטת הספק בידי הממשל ואת בדיקות הציות וההסרה שקבע הממשל עבור המניפסט, ה-CID והספק. מדיניות הקצב והחסימה של השער משתמשת בכתובת הלקוח בפועל, ומכבדת כתובות מועברות רק דרך שרתי פרוקסי מהימנים שהוגדרו. אם חסר מצב של מדיניות, ציות, הסרה, זהות או קליטה, הבקשה נדחית.

כל בקשה מחזיקה היתר אחד של השער הציבורי מתחילתה ועד סופה; המגבלה לתהליך כולו היא 64 קריאות בו-זמנית, ובקשות עודפות מחזירות `503 Service Unavailable` ו-`Retry-After: 1`. תגובות מניפסט מוגבלות ל-16 MiB, רשימות קבצים מחזירות 50 רשומות כברירת מחדל ו-500 לכל היותר, וקובץ מלא או טווח בתים יחיד מוגבלים ל-8 MiB. פענוח מחרוזת השאילתה תלוי בבנייה. הבנייה המופצת, `app_api`, מקבלת `limit` מפוענח של 32 סיביות ללא סימן, מתעלמת ממפתחות שאילתה אחרים, משתמשת ב-`limit` האחרון כשהוא חוזר, ומצמצמת את הערך לתחום `1..=500`. בנייה מינימלית בלי `app_api` מקבלת רק זוג קנוני אחד `limit=1..500` ודוחה צורות לא מוכרות, חוזרות, מקודדות באחוזים או לא קנוניות. שלחו בדיוק זוג אחד `limit=<1..500>` כדי לקבל אותה התנהגות בכל הבניות. בשתי הבניות, ערכי CID, מארחים, נתיבים וכותרות טווח נשארים קנוניים ובעלי ערך יחיד. תוכן פעיל מסוג HTML, CSS, JavaScript, SVG, XML, PDF או Wasm מוגש רק ממקור מבודד מוגדר שנגזר מ-CID (או מופנה אליו), וכך נמנעת הרצה של תוכן לא מהימן ממקור משותף של שער הנתיבים.

### ערעורים על החלטות ניהול תוכן {#moderation-challenges}

הכללים הכלכליים של השגות בפיקוח על תוכן ב-SoraFS הם חלק ממצב הקונצנזוס. המדיניות הפעילה נוקבת בנכס ההצבעה של הממשל ובחשבונות הממשל שמשמשים לנאמנות ולקנסות. כל השגה דורשת בדיוק 150 יחידות של אותו נכס; הגשתה מעבירה באופן אטומי את הערבון לנאמנות. תיק דוחה מזהה השגה כפול, השגה שנייה של אותו חשבון או תקציר ראיות שכבר נעשה בו שימוש, בלי לשנות יתרות או מוני השגות. מרגע שתיק נפתח, תמונת המצב המלאה של המדיניות שלו היא הקובעת לעניין ההפקדה והסליקה. מהדורה מאוחרת יותר של תצורת הממשל או של המדיניות הפעילה אינה יכולה לשנות את הנכס, חשבונות המשמורת, הערבון, הקנס או חלון החסד של אותו תיק.

המועד האחרון להגשת השגות והמועד האחרון להכרעה בהן נפרדים זה מזה. אחרי סגירת ההגשות יש לממשל בדיוק 24 שעות לקבל או לדחות השגה ממתינה. השגות ממתינות חוסמות את חשיפת הקולות רק עד המועד האחרון להכרעה:

- השגה שהתקבלה עוצרת את התיק ומחזירה את הערבון כולו;
- השגה שנדחתה מאפשרת לתיק להמשיך, שולחת 25% מהערבון לחשבון שמקבל את הקנסות (מעוגל כלפי מטה לפי הדיוק של נכס ההצבעה) ומחזירה את היתרה; וכן
- השגה שלא הוכרעה פוקעת אחרי חלון החסד, אינה חוסמת עוד את התיק, והערבון כולו מוחזר.

`ExpireSorafsModerationChallenge` אינה דורשת הרשאה, והיא אידמפוטנטית עבור השגה שכבר פקעה. סיום התיק מבצע את אותה סליקת תפוגה כגיבוי, ולכן היעדר של גורם תחזוקה אינו יכול להשאיר כספים נעולים או חשיפות חסומות. כל סליקה היא אטומית: אם חלק כלשהו של החזר או קנס נכשל, הסליקה כולה מבוטלת.

כל השגה ממתינה מתווספת לסך ההתחייבות הכספית של היתרה המדויקת שלה, כלומר של צירוף הנכס וחשבון הנאמנות. העברות רגילות, שריפות, תנועות באצווה ושחרורים אחרים ממשמורת הפרוטוקול, כולל מסלול SCCP חופף, חייבים להשאיר את הרזרבה המשולבת הזאת מגובה במלואה. רק הסליקה הייעודית של ההשגה, בהחזר או בקנס, יכולה לצרוך את הקרן שלה. חשבונות והגדרות נכסים נשמרים כל עוד מצב נוכחי או היסטורי של הפיקוח על תוכן זקוק להם כדי לאמת או לסלוק משמורת, גם אחרי החלפת המדיניות הפעילה.

### פרסום ואימות ההשלמה {#publish-and-verify-completion}

השתמשו בדוגמת הפריסה עם שער שהוגדר במפורש עם `sorafs.gateway.require_manifest_envelope = false`, לנעיצות בתשלום שמאושרות אוטומטית. בדיקות התשלום, הקליטה, היכולות, הציות והסופיות עדיין חלות.

ברירת המחדל `require_manifest_envelope = true` דורשת מעטפת שהתקציר המדויק שלה נרשם ב-`ApprovePinManifest` שהצליחה. האישור המובנה מאמת את רשימת החברים הפעילה המוגדרת של המועצה ואת הקוורום שלה. אימות התוכן המקומי אינו מחליף את אישור המועצה.

האפשרות `--manifest-signatures-out=PATH` ב-`sorafs_manifest_builder` דורשת קובץ ערך זרע של סביבת ההרצה שרק הבעלים יכול לקרוא, באמצעות `--council-signing-key-file=PATH` (32 בתים גולמיים של Ed25519). היא חותמת על התקציר של המניפסט הקנוני הסופי, בנפרד מהחתימות המוטמעות על המניפסט הלא חתום. שמרו את בתי ה-JSON המאושרים המדויקים לבקשות לשער. משמורת תוכנה מאומתת אינה דורשת HSM; החתימה שנוצרה אינה מבססת לבדה אישור.

בנו את כלי הפרסום מה-crate של המתאם, והשתמשו בתצורת לקוח של הרשת המיועדת:

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

נקודת הביקורת היא `SumeragiFinalityCheckpoint` קנונית שהושגה בערוץ שאומת באופן עצמאי. ה-`network_id` שלה, שנגזר מבלוק הבראשית, חייב להתאים לתצורת הלקוח. נקודת ביקורת שהחזירה נקודת קצה לא מהימנה לפרסום אינה עוגן אמון. נקודת הביקורת חייבת לנקוב בבלוק שאושר סופית לפני טענת הפרסום, וגילה יכול להיות לכל היותר 256 תקופות מאמתים. `/v1/sorafs/publish/proof` מחזירה הוכחה רק לחשבון שחתם על הטענה, ולכן המפרסם אינו צריך הרשאת קריאה לכל ספר החשבונות. הוא כן צריך את הרשאות הנעיצה ואת יתרת העמלה שהרשת דורשת. נקודת הביקורת הקומפקטית שומרת את בלוק הבראשית החתום, את רשימת החברים הראשונית שנבחרה, את הקצה המאושר בתעודה ולכל היותר שתי החלטות קודמות; האימות בודק את תעודות Commit המוטמעות ואת `chain` המוגדרת בתצורה.

`deploy` מאמתת טענות מובנות מבוססות אתגר לגבי ההקצאה וההשלמה, מכינה מקטעי מקור בגודל מוגבל, ממתינה לכל ההשלמות המובנות של הספקים שהוקצו, ומאמתת את התקציר ואת האורך של כל קובץ שער ארוז. היא שומרת בתיקיית הפלט את הוכחת ההקצאה, את הוכחת ההשלמה ואת נקודת הביקורת הבאה שאומתה. עסקה שנשלחה, הצלחת HTTP או שאילתת מניפסט לבדן אינן מוכיחות שהפרסום הושלם. לפרסום יש מועד אחרון של עשר דקות כברירת מחדל; `--client-deadline-secs` מקבלת 60 עד 86,400 שניות. תוקף המניפסט שנוצר פג 48 שעות אחרי יצירתו, אלא אם בוחרים תפוגה אחרת. אחסון לא מקוון מאוחר יותר אינו מחדש את התפוגה הזאת. הפקודות ברמה הנמוכה יותר `car pack`, `manifest build` ו-`manifest submit` מפיקות ארטיפקטים או שולחות רישום, אבל אינן מבצעות את האימות המלא הזה.

עם `--name=site`, תיקיית הפלט מכילה את `site.car`, `site.plan.json` ו-`site.manifest.to`. קובצי ההוכחה הם `publication.assigned.proof.to` ו-`publication.completed.proof.to`, וכל אחד מהם נמצא ליד קובץ `.assertion.to` המתאים. השאירו את תיקיית המקור ללא שינוי עד שהפקודה מסתיימת, מפני ש-`deploy` קוראת אותה שוב בזמן שהיא מכינה מקטעים.

הפקודה הלא מקוונת `sorafs_cli manifest build` דורשת `--pin-retention-epoch=UNIX_SECS`; `iroha app sorafs toolkit pack` דורשת `--retention-epoch=UNIX_SECS`. ספקו זמן תפוגה מוחלט וחיובי של Unix, שמאוחר מהרישום הסופי המתוכנן ועוד ה-SLA המלא של הקליטה. הפקודות האלה אינן קוראות את השעון, וכך הפלט נשאר דטרמיניסטי.

### אתחול ספקים ושחזורם {#provider-bootstrap-and-recovery}

הקליטה הראשונית מאומתת בבלוק הבראשית החתום באמצעות `InitializeSorafsProviderAdmissionV1`, שקושרת חומר ספק שאינו תלוי ברשת לרשת בפועל. קליטה, חידוש ושלילה מאוחרים יותר משתמשים בממשל המובנה של הפרלמנט. פרסום מקומי או תצורת מפעיל אינם מעניקים קליטה. ספקים זקוקים גם לקיבולת שאישר הממשל, לרזרבות שהופקדו בהן כספים, למדיניות הבעלים וההשלמה הנוכחית ולהרשאה להשלים הקצאות.

הדמון הסטנדרטי תומך במשמורת תוכנה מאומתת. בחרו בה באמצעות `sorafs.storage.provider_ingest_runtime.native_completion_credential`, קובץ מפתח פרטי בנתיב מוחלט שרק הבעלים יכול לקרוא, שתואם לקישור הציבורי המוגדר ולבעלים המובנה של הספק. השתמשו בפרטי אימות נפרדים לקונצנזוס של המאמת ולתפקידי העסקה `proof_outcome`, `repair`, `reserve` ו-`orderbook`; הקישורים שלהם מקבלים `software_credential`. נקודות ביקורת במערכת הקבצים מספקות עמידות בקריסת תהליך ומונעות כתיבה בו-זמנית. השחזור עדיין מאמת הרצה חוזרת של ספר החשבונות הסופי; קובצי תוכנה אינם מספקים חותם חומרה נגד חזרה למצב קודם.

העלאות של מפרסם משתמשות ב-`/v1/sorafs/publish/source` ונשארות בהמתנה מחוץ לאינדקס ההגשה, עד שהקליטה הרגילה מאמתת את ה-CAR השלם ואת ההתחייבויות. ההגדרה האופציונלית `native_source_origins` מאפשרת לעמיתים שהוקצו להביא מקטע מאומת אחד בכל פעם דרך `/v1/sorafs/provider/source`. התיקון משתמש בתצורה הנפרדת `sorafs.repair.source` וב-`/v1/sorafs/repair/source`, שדורשת חכירת תיקון נוכחית ומורשית. שני נתיבי המקור אוכפים קליטה נוכחית, הרשאה, הקצאה או חכירה מובנית מדויקת ושושלת בלוקים סופית, לפני קריאת המטען ואחריה. שרתי מקור בסביבת ייצור משתמשים ב-HTTPS; HTTP לא מוצפן מוגבל לכתובות לולאה מקומית מספריות ומפורשות ברשתות מקומיות.

ההגדרה האופציונלית `[sorafs.repair.recovery]` מאפשרת ל-`iroha3d` להזמין תחליפים לרפליקות המקוריות הרשומות אחרי שספר החשבונות מאשר בתעודה כשל תיקון או הסלמה. השתמשו בחשבון נפרד עם `CanIssueSorafsReplicationOrder`. כשיומן הפעולות הפרטי שלו שלם, המנפיק הזה מבצע לכל היותר ניסיון שליחה אחד לכל רפליקה. בדקו ידנית תוצאות לא ודאיות. הוצאת הזמנה אינה מאשרת שהקליטה הצליחה.

להחלפה אוטומטית, גם דוח התיקון וגם שליחתו לספר החשבונות חייבים לחול בשנייה מאוחרת יותר מזו של השלמת הרפליקה המקורית. בדקו ידנית דוחות מוקדמים יותר או מאותה שנייה. המנפיק בודק קליטה נוכחית שאושרה בתעודה עבור הספק החלופי ועבור לפחות ספק אחד שנותר לו עותק שהושלם. במהלך השחזור המקבל בודק מחדש את ההרשאה של כל עמית שסיפק מטא-נתונים או מקטעים מאומתים, כולל עמיתי גיבוי.

בהפעלה מחדש, מטענים חסרים או פגומים שומרים את מטא-הנתונים המאומתים של המניפסט, ונשארים לא זמינים לאחזור ולהוכחות. התיקון המובנה מסיר את ההסגר רק אחרי שהוא בונה מחדש את התחייבויות המטען ומאמת אותן. איסוף האשפה פועל לפי סמכות השמירה הסופית; גישה שנעשתה לאחרונה, שנרשמת רק בזיכרון, אינה מעניקה שמירה. שער שמקבל אסימוני זרם חייב לרשום כל בקשה שהוא קולט. לשם כך הוא דורש גם את ספקי סביבת הריצה המוגדרים למכסה אטומית, לקביעת סדר ולמוניטין. חותמי תוכנה מובנים אינם מספיקים לבדם כדי לעמוד בדרישות האלה.

### אריזה, בנייה ושליחה {#pack-build-and-submit}

דוגמת השינוי הבאה משתמשת בנקודת הקצה לנעיצה, ברף השכפול ובמדיניות הממשל של Taira. הגדירו את `TAIRA_NETWORK_ID` לזהות שבדקתם ב[פרופיל רשת הבדיקות Taira](#taira-testnet-profile). השתמשו בחשבון ברשת הבדיקות שיש בו יתרה ובקובץ מפתח זמני שרק הבעלים שלו יכול לקרוא. Taira מקבלת נעיצות בלי צורך בהרשאה ובלי חתימות של המועצה, אבל עדיין גובה את העמלה שקבע הממשל.

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

תקופת השמירה חייבת להסתיים אחרי חלון הקליטה של 24 שעות, אחרת ספר החשבונות מסרב לנעיצה. הדוגמה שומרת את התוכן במשך יומיים.

`manifest submit` דורשת את `/v1/sorafs/pin/register`. אם צומת היעד אינו מנתב אותו, הפקודה נכשלת.

### אימות ואחזור {#verify-and-fetch}

Torii מתרגם את `/routing/v1/providers/{cid}` ואת `/routing/v1/peers/{peer_id}` באופן מקוון, באמצעות מצב ספר חשבונות שאושר בתעודה ופרסומים נוכחיים של ספקים. התגובות נושאות `Cache-Control: no-store`. בקשו מסלול חדש בכל פעם.

צירוף הערכים להבאה מוגנת הוא ייחודי לכל ספק. קבלו את מזהה הספק ואת URL הבסיס שהוא מפרסם מקטלוג הספקים של Taira, ואת מפתח השער ואת אסימון ההזרמה דרך תהליך הקליטה של אותו ספק. הערכים האלה אינם הגדרות של אחסון המאמתים. אצל המאמתים של Taira ששמורים במאגר הקוד האחסון המוטמע כבוי, ולכן אל תשתמשו ב-URL נעיצה של מאמת במקום ב-URL של ספק.

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

`proof verify` צריכה את `--payload` עם תיקיית המקור המקורית כשהארכיון מכיל יותר מקובץ אחד.

### בדיקות הוכחת אחזור {#proof-of-retrievability-checks}

מפעילים יכולים לבחון, לייצא ולדווח על תוצאות של הוכחות יכולת אחזור. שרשרת העיבוד של ההוכחות ברשת מתזמנת את האתגרים; ה-CLI מציג את התוצאות שלהם.

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS היא שכבת השמות הדטרמיניסטית לשירותים ולתוכן של SORA. היא מנרמלת שמות, מעגנת ב-Iroha עדכונים של מדריך הפותרים, ומפיצה דרך SoraFS חבילות חתומות של אזורים או פותרים. הפותרים והשערים מאמתים את מסמכי ההצהרה של הפותרים לפני שהם נותנים אמון במטא-נתונים של הגילוי.

לגישה מדפדפן, SoraDNS גוזרת מארחי שער מ-FQDN רשום. המארח הייעודי הרשום נשאר המקור הקנוני של היישום, ואילו פרופילי שער פרוסים חושפים עבור אותו מקור נתיבים לדפדפן ונתיבי גיבוי ב-Torii.

### צורות של שמות מארח {#host-forms}

| צורה | דוגמה | מטרה |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| כתובת מקור ייעודית | `https://<fqdn>/<path>` | כתובת URL הקנונית של היישום, שנרשמת במניפסטים ובהערות הגרסה |
| שער הדפדפן של Taira | `https://<fqdn>.mon.taira.sora.net/<path>` | שער דפדפן ציבורי לכינוי פעיל |
| נתיב הגיבוי של Torii | `https://taira.sora.org/soradns/<fqdn>/<path>` | נקודת קצה של Torii לניפוי שגיאות ולגיבוי עבור כינוי פעיל |
| שער הגיבוב הקנוני | `<base32(blake3(name))>.gw.sora.id` | זהות שער דטרמיניסטית ואימות GAR |

נתיב הגיבוי `/soradns/<alias>/...` אינו כתובת ה-URL הציבורית המועדפת. כלים, מניפסטים של יישומים ותצורת הממשק צריכים להעדיף את המארח הייעודי עצמו. אם כינוי אינו פעיל ב-Taira, שער הדפדפן או נתיב הגיבוי עלולים להחזיר `404` או להיכשל ב-TLS לפני שניתוב היישום מתחיל.

### גזירת שמות המארח של השער {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

מטעני GAR צריכים לכסות את מארח הגיבוב הקנוני, את התו הכללי הקנוני ואת המארח הקריא שנבחר.

### אחזור תמונת מצב של מדריך הפותרים {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

המפתח של הבונה והשורש הצפוי הם עוגני האמון שלכם. קחו אותם מהחלטת ממשל שפורסמה, לא מהצומת שאתם בודקים.

שערים צריכים לדחות פותרים שמסמך ההצהרה שלהם חסר, שתוקפו פג, שאינו חתום או שאינו מעוגן בשורש Merkle של המדריך העדכני ביותר. ברשת שעדיין לא פורסם בה מדריך פותרים, `/v1/soradns/directory/latest` יכולה להחזיר `404` אף שנקודת הקצה מופעלת.

עם רכיב הביצוע המובנה, ההוראות שמפרסמות מדריך, מנהלות חותמי גרסאות ושוללות פותרים רצות רק בבלוק הבראשית. רשת שצריכה לשנות את המדריך שלה מאוחר יותר חייבת להתקין רכיב ביצוע שמקבל אותן.

### האצלת DNS ציבורית {#public-dns-delegation}

גזירת המארחים של SoraDNS אינה מחליפה האצלה רגילה של DNS באינטרנט. אם שם DNS ציבורי צריך להצביע על שער SoraDNS:

- עבור תת-דומיינים, פרסמו CNAME אל המארח הקריא שנבחר
- עבור שמות apex, השתמשו ברשומות ALIAS/ANAME או A/AAAA אל כתובות ה-IP מסוג anycast של השער
- השאירו את מארח הגיבוב הקנוני תחת דומיין השער של SoraDNS עבור בדיקות GAR

## אירוח תוכן {#content-hosting}

אירוח תוכן שומר חבילה סטטית קטנה בספר החשבונות, ו-Torii מגישה את הקבצים שלה. השתמשו בו לדף קטן או לאוסף מסמכים שכל צומת צריך להחזיק. השתמשו ב-[SoraFS](#sorafs) לכל דבר גדול יותר. חבילה היא ארכיון tar של 1 MiB ו-128 קבצים לכל היותר כברירת מחדל, והמזהה שלה הוא גיבוב BLAKE2b של הארכיון.

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

התגובות נושאות `ETag` ותומכות בטווחי בתים. המניפסט קובע את כללי המטמון ואת מי שרשאי לקרוא: כולם, מחזיקים בתפקיד, או החשבון שמאחורי UAID אחד.

עם רכיב הביצוע המובנה, `PublishContentBundle` רצה רק בבלוק הבראשית עד שהממשל מפעיל את התוספת `iroha.permission.content_publish.v1`. אחרי כן חשבון צריך גם הענקה ישירה של `CanPublishContentBundle`. ראו [ממשל ושדרוגי סביבת הריצה](/he/blockchain/governance.md).

## Kaigi {#kaigi}

Kaigi מנהל את הצד של השיחה בספר החשבונות: מי מארח אותה, מי רשאי להצטרף, מי חבר בה וכמה שירות נצרך. ספר החשבונות, המאמתים ו-Torii אינם נושאים שמע או וידאו, ולכן היישום מביא את תעבורת המדיה שלו. מסלול המדיה המוצפן דרך ממסר SoraNet סגור מאותה סיבה כמו [SoraNet](#soranet).

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

שיחה משתמשת באחת משתי מדיניויות חדר. חדר מאומת, ברירת המחדל, מחייב הזמנה מהמארח לכל חבר. בחדר ציבורי משתתף מצטרף עם החתימה שלו. בשיחה יש לכל היותר 4,096 חברים בו-זמנית, והיא נמשכת לכל היותר 24 שעות.

לשיחה יש גם מצב פרטיות. `Transparent` אינו דורש הוכחה. `ZkRosterV1` דורש הוכחה באפס ידיעה לכל פעולה. אף אחד מהמצבים אינו מסתיר מי חתם על עסקה או מתי.

חברים יכולים לשלם על שיחה אחרי שהממשל מפעיל את התוספת `iroha.kaigi.sessions.v1`:

1. המארח קובע מחיר אחד לדקה וחלון מימוש באמצעות `SetKaigiTariffV1`. המחיר אינו יכול להשתנות במהלך השיחה.
2. חבר מפקיד כספים באמצעות `FundKaigiUsageV1`. ההפקדה היא הסכום המרבי שהחבר יכול להפסיד.
3. במהלך השיחה החבר חותם על שוברים עבור השירות שקיבל.
4. המארח שולח את השובר החדש ביותר באמצעות `ClaimKaigiUsageV1`.
5. השאר חוזר לחבר באמצעות `RefundKaigiUsageV1`.

בלי התוספת הזאת, מארח יכול לרשום שימוש באמצעות `RecordKaigiUsage`, אבל שום כספים אינם זזים. כדי לבנות לקוח, ראו [שילוב הרשאות Kaigi ביישום JavaScript](/he/guide/tutorials/kaigi.md).

## Taikai {#taikai}

Taikai מפרסמת שידור חי כמקטעי מדיה חתומים שהצופים יכולים לבדוק. כל אחד יכול לפתוח זרם. המפרסם משלם עליו בעסקה רגילה שנושאת עמלה, והגיבוב של העסקה הזאת מזהה את הזרם.

1. `iroha app taikai open-stream` שולחת את עסקת הפתיחה.
2. מקודד כותב לתיקייה קטעי CMAF, שהם חלקים קצרים של וידאו או שמע.
3. `iroha app taikai ingest watch` אורזת כל קטע לארכיון CAR ולמעטפת חתומה, ואז שולחת אותו דרך `/v1/da/ingest`.
4. צופה בודק את חתימת המפרסם, את המניפסט ואת הארכיון לפני שהוא מנגן מקטע.

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` אורזת מקטע יחיד. קבלת `published` מאשרת שהצומת המקבל שמר את המקטע. היא אינה מוכיחה שספקים אחרים מחזיקים בעותק. [מפרט מעטפת המקטע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md) מגדיר את הפורמטים.

## FHE ו-UAID {#fhe-and-uaid}

מזהה חשבון אוניברסלי (UAID) מקשר חשבון אחד לטענות המזהה שלו ולזכויות שלו בכל מרחב נתונים. הצפנה הומומורפית מלאה (FHE) מאפשרת לשירות לחשב על ערכים מוצפנים. הגרסה הזאת מממשת UAID. היא אינה מציעה FHE: פרופיל ההצפנה BFV הזמין אינו מאובטח, ולכן כל רשת מלבד רשת הבדיקות Taira מסרבת למצב, למדיניות ולמשימות של FHE. Taira מקבלת אותם רק עם מפתח בדיקה ציבורי. השתמשו ב-FHE של Taira רק עם נתונים סינתטיים, מפני שכל אחד יכול לפענח אותם.

### מזהי חשבון אוניברסליים {#universal-account-ids}

חשבון יכול לטעון לבעלות על מספר טלפון או כתובת דוא"ל בלי לכתוב את הערך בספר החשבונות. בעל המדיניות שולח את הערך המנורמל לצומת, הצומת גוזר `OpaqueAccountId` וחותם על קבלה, ו-`ClaimIdentifier` קושרת את הקבלה הזאת ל-UAID של חשבון היעד. הבעלים והצומת רואים שניהם את הערך. ראו [RAM-LFE](/he/blockchain/ram-lfe.md) לשלבים ולמודל האמון.

ה-UAID הוא עוגן הזהות והיכולות של התהליך הזה. במודל הנתונים, `UniversalAccountId` מבוסס על גיבוב ומוצג כ-`uaid:<hash>` עם 64 ספרות הקסדצימליות קטנות. המנתחים מקבלים רק את הצורה הזאת. `Account` ו-`NewAccount` כוללים את השדות האופציונליים `uaid` ו-`opaque_ids`. הרישום בסביבת הריצה אוכף אינדקס של אחד לאחד בין UAID לחשבון, דוחה מזהים אטומים כפולים או מתנגשים, ודוחה מזהים אטומים בלי UAID. בכל פעם שקישור של UAID לחשבון משתנה, סביבת הריצה בונה מחדש את הקישורים של אותו UAID למרחבי נתונים במדריך המרחבים.

מניפסטים של מדריך המרחבים מצרפים יכולות ל-UAID. `AssetPermissionManifest` נוקב ב-UAID, במרחב הנתונים, בתקופת ההפעלה ובתקופת תפוגה אופציונלית, וברשומות מסודרות של היתר/דחייה בתחום של מרחב נתונים, תוכנית, שיטה, נכס ותפקיד AMX. בהערכה הדחייה גוברת: כלל הדחייה התואם הראשון דוחה את הבקשה, ואם אין כזה, כלל ההיתר התואם האחרון נבדק מול מגבלת הסכום, אם יש. פרסמו את המניפסטים האלה, הפקיעו אותם או שללו אותם באמצעות `iroha app space-directory manifest`. החותם צריך אחת מההרשאות האלה:

| הרשאה | תחום |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | כל מניפסט במרחב נתונים אחד |
| `CanPublishSpaceDirectoryManifestForUaid` | UAID אחד במרחב נתונים אחד |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | חשבונות שקשורים לדומיין כינוי אחד במרחב נתונים אחד |

### מצב שירות מוצפן {#encrypted-service-state}

מצב השירות של Soracloud מקבל ערכים גלויים וערכים שהלקוח הצפין לפני השליחה. הסכמות שלהלן מתארות עומסי עבודה של FHE. אפשר לבנות ולאמת אותן באופן מקומי, ולהשתמש בהן ב-Taira במגבלות שלמעלה:

| סכמה | במה היא שולטת |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1` עם `FheCiphertext` | מצהירה שהערכים תחת קידומת של מפתח מצב הם טקסטים מוצפנים של FHE. |
| `FheParamSetV1` | מציינת את הסכמה הקריפטוגרפית, המנוע, שרשרת המודולוסים, מעלת הפולינום, מספר המשבצות, יעד האבטחה, מחזור החיים ותקציר הפרמטרים. |
| `FheExecutionPolicyV1` | מגבילה את גודל הטקסט המוצפן, גודל הטקסט הגלוי, מספר הקלטים והפלטים, עומק הכפל, הסיבובים, ה-bootstraps ומצב העיגול. |
| `FheGovernanceBundleV1` | מצמידה קבוצת פרמטרים אחת למדיניות ביצוע אחת לצורך אימות הקליטה. |
| `FheJobSpecV1` | מתארת עבודה דטרמיניסטית של `Add`, `Multiply`, `RotateLeft` או `Bootstrap` על מפתחות מצב והתחייבויות של טקסט מוצפן. |
| `CiphertextQuerySpecV1` | מריצה שאילתה על מצב שמכיל רק טקסט מוצפן, לפי שירות, קישור, קידומת מפתח, מגבלת תוצאות, רמת מטא-נתונים והוכחת הכללה אופציונלית. |
| `DecryptionRequestV1` | מבקשת חשיפה של התחייבות אחת לטקסט מוצפן לפי מדיניות של סמכות פענוח. |

`FheJobSpecV1::validate_for_execution` בודקת לפני הקליטה שהמשימה, מדיניות הביצוע וקבוצת הפרמטרים תואמות זו לזו. היא גם אוכפת כללים לכל פעולה: חיבור וכפל דורשים לפחות שני קלטים, סיבוב ו-bootstrap דורשים בדיוק קלט אחד, והעומק המבוקש, מספר הסיבובים, מספר ה-bootstrap, מספר הקלטים, גודל המטען בבתים וגודל הפלט הדטרמיניסטי חייבים להישאר בגבולות המדיניות. אסור שתוצאות של שאילתות על טקסט מוצפן יחזירו שורות של טקסט גלוי.

UAID אינו הטקסט המוצפן ואינו מדיניות FHE עצמה. הוא עוגן היכולות היציב של החשבון, שבאמצעותו מוצאים את החשבון, את טענות המזהה האטום ואת הקישורים במדריך המרחבים שמאשרים תהליך של שירות או של מרחב נתונים. סכמות FHE מסדירות בנפרד את הקליטה והביצוע של מטענים מוצפנים, באמצעות קבוצות פרמטרים, מדיניות ביצוע, התחייבויות לטקסט מוצפן ומדיניות של סמכות הפענוח.

הממשקים הרלוונטיים ב-Torii כוללים:

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

גבול המטא-נתונים הציבוריים מוגדר במפורש בסכמות: קישורי UAID, רשומות של מזהים אטומים, מחזור החיים של מניפסטים, תקצירים של מפתחות מצב, גדלים של טקסטים מוצפנים, התחייבויות לטקסטים מוצפנים, שמות של מדיניויות, גרסאות של קבוצות פרמטרים, פעולות של משימות, מפתחות מצב של הפלט ומטא-נתונים של בקשות חשיפה עשויים להיות גלויים. הטקסט הגלוי של מזהים, מצב מפוענח, קלטים ופלטים של מודלים ומפתחות סודיים של FHE נמצאים מחוץ לרשומות השאילתה הציבוריות האלה.

## רשימת בדיקה תפעולית {#operational-checklist}

- ודאו את משפחות השירות שנוצרו באמצעות `/openapi.json` בצומת Torii של היעד, ופנו ישירות לנקודות הקצה הציבוריות והמקומיות של SoraFS ל-CID ול-well-known.
- התייחסו למניפסטים של פריסה ב-Soracloud, למניפסטים של SoraFS, לרשומות של מדריך הפותרים של SoraDNS, לרשומות של מדריך הממסרים של SoraNet ולכוונות נעיצה או התחייבויות זמינות של DA כאל ארטיפקטים שרגישים לממשל.
- השתמשו באותו פרופיל SORA Nexus בעקביות אצל כל המאמתים ברשת אחת.
- שמרו את כרכי השורש והנתונים של Inrou במניפסטים, במקום להסתמך על נתיבים מקומיים מאולתרים בצומת.
- השתמשו באימות ההוכחות של SoraFS לפני שאתם מעבירים כינויי תוכן לשימוש בשלב הבא.
- נטרו את מצב גופי הבלוקים של Sumeragi ואת השחזור של מטענים חסרים, את הסירובים של שער SoraFS, את הטריות של RAD ב-SoraDNS ואת תקינות ההשקה ב-Soracloud.
- לשימוש ברשת הבדיקות הציבורית, השתמשו בפרופיל Taira והתחילו ב[התחברות למרחבי הנתונים של SORA Nexus](/he/get-started/sora-nexus-dataspaces.md).

ראו גם:

- [נקודות הקצה של Torii](/he/reference/torii-endpoints.md)
- [מסנני אירועי נתונים](/he/blockchain/filters.md#data-event-filters)
- [חומר עזר לשאילתות](/he/reference/queries.md#nexus-data-availability-and-packages)
- [תצורת המאמת הקנונית של Taira בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
