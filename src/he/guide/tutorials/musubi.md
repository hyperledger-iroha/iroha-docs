---
translation_locale: he
translation_source: /guide/tutorials/musubi.md
translation_source_hash: f707ebae6f79dcffd092d676f830ccd07cb4793a4ccfb2f2e2be2d923213f4f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# חבילות Kotodama של Musubi {#musubi-kotodama-packages}

Musubi הוא מנהל החבילות וכלי החוזים של Kotodama, שפת החוזים החכמים של Iroha. הוא יוצר חוזה, מהדר ובודק אותו במחשב שלכם, פורס אותו לרשת וקורא לו.

Musubi מנהל גם ספריות משותפות. הוא פותר גרף תלויות מדויק מן השרשרת, מאמת ארכיוני מקור ב-SoraFS, בונה ארכיוני CAR קנוניים ומפרסם דרך Iroha גרסאות שאינן ניתנות לשינוי.

השתמשו ב-Musubi כשאתם צריכים:

- ליצור חוזה Kotodama, לבדוק אותו, לפרוס אותו ולקרוא לו
- לפרסם ספריות פונקציות של Kotodama לשימוש חוזר
- לקבע גרף תלויות מלא ומדויק, כולל תלויות עקיפות, ב-`Musubi.lock`
- לשחזר את קוד המקור של תלויות מהתחייבויות סופיות של ארכיונים ב-SoraFS
- לבנות ולבדוק חבילה אחת או workspace של כמה חבילות
- לבדוק, לפרסם, למשוך מהמרשם או לתחזק חבילות, ולהגדיר להן כינויים, דרך המרשם שבשרשרת

## התקנת Musubi {#install-musubi}

בנו את הפקודה מתוך תיקיית השורש של מאגר Iroha:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## יצירה ובדיקה של חוזה {#create-and-test-a-contract}

`musubi new` יוצרת חבילה שכבר עובדת: חוזה מונה, ארבע בדיקות, README ו-`.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` מוצאת שגיאות, `test` מריצה את הבדיקות ב-Iroha Virtual Machine במחשב שלכם, ו-`build` כותבת את הבייטקוד אל `target/kotodama/local/counter/dev/counter.to`. אף אחת מן הפקודות האלה אינה זקוקה לרשת או לארנק.

כדי להריץ בדיקה אחת, השתמשו ב-`musubi test --filter owner_raises_the_count --exact`. כדי ליצור חבילה בתיקייה שכבר קיימת, השתמשו ב-`musubi init`.

## פריסת חוזה וקריאה לו {#deploy-and-call-a-contract}

השלבים האלה משתמשים ב[רשת מקומית](/he/guide/tutorials/index.md#prepare-a-local-network) שנמצאת ב-`../localnet`. קודם תנו ל-Musubi ארנק, והשיגו דומיין לשם של החוזה:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi שומר ארנקים בתיקייה פרטית מחוץ לפרויקט שלכם. לרשת הבדיקות הציבורית, השתמשו במקום זאת ב-`musubi wallet create` וב-`musubi wallet fund`: הן יוצרות חשבון ב-Taira וממלאות אותו מן הברז.

קשרו את החבילה לרשת ותנו לחוזה שם בשרשרת. אחר כך פרסו אותו:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` כותבת את `Musubi.networks.toml`. הקובץ שומר את מזהה הרשת ואת נתיב הקובץ של תצורת הארנק, ולעולם לא מפתח.

`deploy` בונה מחדש את החוזה עם הפרופיל `production`, מציגה את העמלות, שולחת את העסקאות וממתינה עד שהן מגיעות למצב `Applied`. חוזה המונה מצהיר על hook בשם `hajimari`, שקובע את המצב הראשון שלו. החוזה דוחה כל קריאה אחרת עד שה-hook הזה רץ. `--activate` מריץ אותו אחרי הפריסה.

`--max-fee` הוא הסכום המרבי שאתם מסכימים לשלם על ה-hook, בנכס ש-`--max-fee-asset` נוקב בו. המזהה שלמעלה הוא XOR ברשת מקומית שנוצרה בכלי. קריאה לחוזה משריינת קודם את העמלה של כל מגבלת הגז שלה, בערך 75 XOR שם, ואחר כך משלמת רק על הגז שבו השתמשה, שבחוזה הזה הוא פחות מ-1 XOR.

חוזה המונה מאפשר רק למחזיקי ההרשאה `Increment` שלו לשנות אותו. שמרו את הקובץ הזה בשם `increment.json`, עם כתובת החוזה ש-`deploy` הדפיסה:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

השאירו את ה-`payload` בשורה אחת בלי רווחים. ה-CLI מקבל אותו רק בתור [JSON קנוני](/he/blockchain/metadata.md#json-input-for-the-cli).

העניקו את ההרשאה לחשבון שלכם, קראו לחוזה וקראו את התוצאה:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

כתבו ארגומנטים מסוג `int` כמחרוזות עשרוניות, כגון `"1"`. `call` מדמה את הקריאה לפני החתימה, ונעצרת כשההדמיה נכשלת. `view` קוראת מצב ואינה עולה דבר.

### שחזור פריסה שנקטעה {#recover-an-interrupted-deployment}

`deploy` ו-`call` שומרות את העסקאות החתומות ביומן פעולות תחת `target/` לפני שהן שולחות אותן. אם הפקודה נעצרת, המשיכו עם נתיב הקובץ של היומן הזה:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi עוקב אז אחרי אותן עסקאות; הוא אינו חותם על עסקאות חדשות. `--prepare` יוצר את היומן בלי לשלוח, ו-`--cancel <JOURNAL>` מוותר על תוכנית שמעולם לא נשלחה.

## שמות חבילות {#package-names}

בוררי חבילות קנוניים נכתבים כך:

```text
namespace/package
```

מזהי גרסה מדויקים מוסיפים את מספר הגרסה:

```text
namespace/package@version
```

אין `@` לפני מרחב השמות. מרחב שמות הוא שורש של מרחב נתונים, כגון `universal`, או מרחב נתונים שמזוהה יחד עם דומיין, כגון `dex.universal`. ספר החשבונות קושר את מרחב השמות המבני הזה למרחב נתונים ביתי אחד וקבוע לפני שאפשר לתפוס חבילה.

## מניפסט וקובץ נעילה {#manifest-and-lockfile}

חבילה משתמשת בסכמת `Musubi.toml` הסגורה של הגרסה הראשונה. המניפסט חייב להצהיר על `manifest-version = 1`, על מהדורת Kotodama `"1"` ועל גרסת ABI של IVM `1`; אין מצב חלופי למניפסט או ל-ABI.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

הדוגמה הזאת היא ספרייה. חבילה יכולה להצהיר גם על חוזים ועל בדיקות:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

טבלת `[lints]` קובעת רמה לכל כלל בדיקה של המהדר, למשל `unused-local = "deny"`. `koto explain --list` מציגה את רשימת הכללים. כדי לבנות כמה חבילות יחד, שימו אותן תחת תיקייה אחת שב-`Musubi.toml` שלה יש טבלת `[workspace]` עם `members`.

תלויות יכולות להשתמש בגרסאות מדויקות, בדרישות caret או tilde, בתווים כלליים כגון `1.*`, ובקבוצות של אופרטורי השוואה מופרדים בפסיקים כגון `>=1.0.0,<2.0.0`. המפתח בטבלת התלויות הוא כינוי הייבוא המקומי של חבילת ההורה; `package` הוא תמיד הבורר הקנוני במרשם.

`Musubi.lock` קושר את הגרף ל-`NetworkId` המדויק שנגזר מבלוק הבראשית ולתמונת מצב סופית של המרשם. הוא רושם את שורשי ה-workspace שנבחרו ואת צומתי הגרסאות הבלתי ניתנות לשינוי, כולל התחייבויות לגרסה, לקוד המקור, לממשק, לארכיון, ל-ABI ולקשתות התלות המדויקות. גרסאות מקבילות מותרות כשהגרף שנפתר דורש אותן.

## הגדרת האחזור מ-SoraFS ב-Taira {#configure-taira-sorafs-fetching}

החלק הזה נחוץ לכם רק כשחבילה תלויה בספרייה מן המרשם.

Taira היא רשת הבדיקות הציבורית לתהליך הזה. התחילו מתצורת לקוח של Taira עם השרשרת השמורה במאגר ועם זהות הרשת הקבועה הנוכחית שנגזרת מבלוק הבראשית, ואז הוסיפו את הקישורים המאומתים לאחזור מן הספק שבהמשך. איפוס של Taira יכול לשנות את `NetworkId`; רעננו אותו מפרופיל הפריסה החתום, ואל תסיקו אותו מה-UUID היציב של השרשרת. חומרי החתימה של החשבון ומפתחות המפעיל של הספק חייבים להישאר בקבצים לזמן הריצה, שרק הבעלים יכול לקרוא.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"

[musubi.fetch]
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

לפני שאתם משתמשים ב-`network_id` הזה, השוו אותו לערך שהצומת מדווח עליו ולהודעה של המפעיל:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

מצאו את הספקים שנקלטו ב-Taira דרך השורש הציבורי של רשת הבדיקות:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

קטלוג הספקים מספק את זהויות הספקים ואת נקודות הקצה שהם מפרסמים. קבלו מהספק שבחרתם את הרשאת המפעיל המתאימה. בזמן הריצה המפתח הזה משמש לבקשת אסימוני זרם מוגבלים; האסימונים אינם ארגומנטים של CLI ואינם חלק מקובץ הנעילה.

אל תשתמשו ב-`url` בכתובת URL של נעיצה אצל מאמת של Taira. במאמתים שבתצורה השמורה במאגר, האחסון המוטמע של SoraFS מושבת. נקודות הקצה `https://taira-validator-{1,2,3,4}.sora.org` שלהם מקבלות רישום של נעיצות, ואילו קריאות של ארכיונים משתמשות במקור ה-HTTPS של הספק שנקלט ונבחר.

## תהליך עבודה מקומי {#local-workflow}

צרו חבילת ספרייה, הוסיפו תלות והריצו כל שלב עם תצורת הלקוח מן החלק שלמעלה:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` פותרת את גרף המרשם הסופי, מעדכנת את `Musubi.lock` כשהדבר מותר, וממלאת את המטמון המקומי הבלתי ניתן לשינוי ממיקומים מאומתים ב-SoraFS. `check`, `build`, `test` ו-`package` מבצעות את אותן בדיקות של הגרף ושל המטמון לפני העבודה שלהן.

השתמשו ב-`--locked` כדי לדחות כל שינוי בקובץ הנעילה. השתמשו ב-`--offline` רק כשאינדקס המרשם וכל הארכיונים הנדרשים כבר נמצאים במטמון. `--frozen` משלב את שני האילוצים האלה. אם משהו חסר במטמון במצב לא מקוון, הפעולה נכשלת; Musubi לעולם אינו כותב קובץ נעילה שלא נפתר.

קוד המקור של תלויות מקושר על ידי שכתוב של קריאות מלאות כגון `math::add()` לשמות פנימיים דטרמיניסטיים של Kotodama. קריאה של תלות לפונקציה שלא יוצאה נדחית. ספריות מיובאות חושפות פונקציות; יעדי `[[contract]]` ו-`[[test]]` מקומיים נשארים יעדים מפורשים של החבילה.

## אימות המטמון ותיקונו {#cache-verification-and-repair}

פקודות המטמון הציבוריות פועלות על ארכיונים בלתי ניתנים לשינוי שאושרו סופית במרשם:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` מכניסה להסגר צאצאים מהימנים שניזוקו, ומאחזרת מחדש ארכיונים מדויקים כשהראיות הסופיות של הספק מתירות זאת. הגיזום דוחה בכוונה כל הרצה אמיתית שהייתה משנה משהו; השתמשו ב-`--dry-run` כדי לבדוק את המועמדים לפי הסיווג שלהם.

## אריזה ופרסום {#packaging-and-publishing}

בדקו את קבוצת הקבצים הנקייה שתיכלל לפני שאתם כותבים ארכיון, ואז בנו את החבילה הקנונית:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` כותבת את `target/package/<namespace>-<name>-<version>.car`. ה-CAR קושר את מניפסט החבילה הקנוני, מניפסט הגרסה הסמנטי, נעילת האימות המדויקת, עץ המקור, תקציר הממשק והתחייבות הארכיון של SoraFS. ב-CLI של הגרסה הראשונה אין פקודות נפרדות `pack`, `--car-out`, `--sorafs-manifest-out` או `--source-plan-out`.

פרסום הוא תהליך רשת חתום שאפשר להמשיך אחרי הפסקה. ה-`client.toml` שנבחר חייב להכיל את הקישורים הנדרשים של `[musubi.publication]`, וגם את תצורת החשבון ורשת Taira:

| מפתח | ערך |
| --- | --- |
| `seed_ingress_url` | כתובת HTTPS של השירות שמקבל את הארכיון |
| `storage_coordinator_url` | כתובת HTTPS של השירות שמצמיד ומשכפל אותו |
| `ingress_broker` | מזהה החשבון של שירות הכניסה שנקלט |
| `seed_provider` | המזהה של ספק האחסון הראשון ב-SoraFS |
| `expected_policy_revision` | מהדורת מדיניות המרשם שאתם מצפים לה |
| `provider_gateways` | לכל ספק: `provider_id`, `url` ו-`attestation_url` |
| `request_timeout_ms` | פסק זמן אופציונלי לבקשה |
| `namespace_delegation_file` | הוכחה אופציונלית שהבעלים של מרחב השמות מתיר לכם לפרסם |

קבלו את הערכים האלה ממפעיל המרשם. מרחב השמות של החבילה חייב להיות רשום בספר החשבונות, ו-`musubi publish` מסרבת למרחב השמות הזמני `local`. ארזו חבר אחד בדיוק של ה-workspace:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

השתמשו ב-`--detach` כדי לחזור אחרי שיומן הפעולות וגבול הכניסה של ספק ה-seed נשמרו באופן עמיד. המשיכו פעולה שמורה באמצעות `publish --resume <operation-id> --config client.toml`. המסלול הצר יותר `--recover <operation-id>` רק משחזר קבצים נלווים חסרים ובלתי ניתנים לשינוי, עבור יומן נקי שעוד לא הגיע לשלב הכניסה. אין `--dry-run` לפרסום ואין חלופה כללית של העלאה ציבורית; לבדיקה מקומית מוקדמת הריצו `package --list` ו-`package`.

## שאילתות למרשם ומחזור חיים {#registry-queries-and-lifecycle}

חפשו ובדקו את המרשם הסופי עם אותה תצורת לקוח של Taira:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

הסרה מן ההפצה מוציאה גרסה שאינה ניתנת לשינוי מפתרונות תלויות חדשים, בעוד שנעילות מדויקות קיימות נשארות ניתנות לשחזור. קראו קודם את מהדורת ההסרה הנוכחית, ואז שלחו שינוי בשיטת השוואה והצבה. המהדורה היא `revisions.yank` בתוצאה של השאילתה `/v1/musubi/queries/exact-release`:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

השתמשו ב-`unyank` עם אותה חבילה, אותה גרסה והמהדורה שזה עתה נקראה כדי להפוך את המצב הזה. הבעלות על החבילה ותפקידי המתחזקים קובעים את ההרשאות לפרסום, למשיכה מהמרשם, למטא-נתונים ולמיקומי הארכיון. לכינויים גלובליים יש רישום בתשלום, היסטוריה של שינויי יעד ומהדורות להשוואה לפני עדכון, כולם נפרדים; הם אינם קיצור דרך לבעלות על חבילה.

`musubi owner` מנהלת את האנשים של חבילה. `invite` מציעה תפקיד, `accept` מקבלת אותו, ו-`list`, `set-role` ו-`remove` מנהלות את החברים. בעלים שולט בכול. מתחזק מקבל כל אחת מארבע הרשאות: `--publish`, `--yank`, `--metadata` ו-`--archive-locations`.

## יצירת קוד לקוח {#generate-client-code}

`musubi bindgen` קוראת חוזה מהודר וכותבת ליישום פונקציות עם טיפוסים לבניית בקשות ולפענוח תוצאות:

```bash
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out counter.ts
```

`--language` מקבל `typescript`, `swift` ו-`kotlin`. הקוד שנוצר אינו חותם על עסקאות ואינו בוחר עמלות; השתמשו בו עם ה-[SDK](/he/guide/tutorials/index.md) המתאים.

## עורכים וסקריפטים {#editors-and-scripts}

`musubi lsp` היא שרת שפה לעורכי קוד. היא מספקת אבחון וניווט לחוזים ולספריות של ה-workspace.

לסקריפטים, `--format json` כותב מסמך JSON אחד לפלט הסטנדרטי. `check`, `build` ו-`test` מקבלות גם `--format sarif` לכלים שסורקים קוד. קוד היציאה מציין את סוג הכשל:

| סטטוס | משמעות |
| --- | --- |
| 0 | הצלחה |
| 2 | שימוש, מניפסט או workspace שגויים |
| 3 | בעיה בקובץ הנעילה |
| 4 | בעיה בתלות, או קובץ חסר במצב לא מקוון |
| 5 | כשל במרשם או ברשת |
| 6 | אין הרשאה |
| 7 | חבילה, ארכיון או מטמון לא תקינים |
| 8 | שגיאת מהדר |
| 9 | כשל בפרסום |
| 10 | שגיאת קובץ |
| 11 | בדיקה נכשלה |
| 70 | שגיאה פנימית |

## הממשקים של Iroha {#iroha-surfaces}

Musubi משתמש בהוראות ובשאילתות V1 של הגרסה הראשונה:

| ממשק | מטרה |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1` | קשירת מרחב שמות למרחב הנתונים הביתי הקבוע שלו. |
| `RegisterMusubiArchiveV1` | רישום התחייבות מאומתת ובלתי ניתנת לשינוי לארכיון מקור. |
| `RegisterMusubiProviderBundleAttestationV1` | תיעוד ההוכחה שספק אחסון מחזיק בארכיון. |
| `AddMusubiArchiveLocationV1` | הוספה או חידוש של מיקום ארכיון מוכח ב-SoraFS. |
| `RetireMusubiArchiveLocationV1` | הוצאת מיקום ארכיון משימוש. |
| `PublishMusubiReleaseV1` | תפיסה או עדכון של חבילה ופרסום גרסה אחת שאינה ניתנת לשינוי. |
| `SetMusubiReleaseYankV1` | השוואה ועדכון של מצב המשיכה מהמרשם של גרסה מדויקת. |
| `SetMusubiPackageMetadataV1` | שינוי המטא-נתונים של החבילה שניתנים לשינוי. |
| `InviteMusubiPackageMaintainerV1` | התחלת התהליך המפורש של הזמנה לתפקיד בחבילה. |
| `RecoverMusubiPackageV1` | השבת השליטה בחבילה באמצעות הממשל. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | רישום כינוי גלובלי שבשליטת הממשל או שינוי היעד שלו. |
| `SetMusubiArtifactTakedownV1` | חסימה או השבה של ארטיפקט באמצעות הממשל. |
| `AssertMusubiReleaseDigestV1` | אימות התקציר המדויק של גרסה שאינה ניתנת לשינוי. |
| `FindMusubiExactPackageV1` | קריאת חבילה מדויקת אחת והמהדורות שלה. |
| `FindMusubiExactReleaseV1` | קריאת תמונת מצב של גרסה מדויקת אחת. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | פתרון או הצגה של גרסאות מועמדות סופיות. |
| `FindMusubiMaintainersV1` | הצגת החברים של חבילה. |
| `FindMusubiArchiveLocationsV1` | קריאת מיקומי ארכיון סופיים שספקים מחזיקים. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | קריאת היעד הנוכחי של הכינוי או ההיסטוריה הבלתי ניתנת לשינוי שלו. |
| `FindMusubiOrderedPrefixV1` | הצגת חבילות לפי תחילת השם שלהן. |

Torii חושף את משפחת נקודות הקצה של היישום תחת `/v1/musubi/*`. כלי MCP משתמשים בשמות הנוכחיים `iroha.musubi.queries.*` ו-`iroha.musubi.instructions.*`. ראו [נקודות הקצה של Torii](/he/reference/torii-endpoints.md) ואת [חומר העזר על שאילתות](/he/reference/queries.md) למפה הרחבה יותר של ה-API.
