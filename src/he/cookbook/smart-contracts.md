---
translation_locale: he
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 891a1ceaf39c67c535f0c02d00843d8a1bb3424f859e90f404c9d6dcbc8d186a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# בנייה ופריסה של חוזה חכם {#build-and-deploy-a-smart-contract}

## התוצאה {#outcome}

כתבו חוזה Kotodama קטן, בדקו אותו במחשב שלכם, פרסו אותו לרשת מקומית וקראו לו. החוזה סופר ברכות ושומר את המניין במצב ספר החשבונות.

## דרישות מוקדמות {#prerequisites}

- עותק קוד המקור של Iroha בקומיט `a75648058b70af6a961af0570ed8142520aeca8b`, עם `kagami`, `iroha3d` ו-`iroha` מאותה בנייה ב-`PATH` שלכם. ראו [התקנת Iroha](/he/get-started/install-iroha.md).
- המהדר `koto`, מאותו דף.
- `jq`.

אינכם זקוקים לחשבון שיש בו יתרה. `kagami` יוצר בזמן הפריסה רשת מקומית עם חשבון פיתוח שיש בו יתרה.

הכלים האלה מתחלקים בעבודה:

| כלי | למה הוא משמש |
| --- | --- |
| `koto` | בדיקה, הרצת בדיקות, עיצוב והידור של קובצי Kotodama בודדים |
| `kagami contract` | פריסת חוזים ברשת מקומית וקריאה להם |
| `musubi` | ניהול חוזה כחבילה, ופריסה שלו ל-Taira או לרשת אחרת |
| `iroha contract` | ניפוי באגים בבייטקוד באופן מקומי וקריאת חוזים בכל רשת |

## שלבים {#steps}

### 1. כתיבת החוזה {#_1-write-the-contract}

צרו תיקייה במאגר ה-Git שלכם, ושמרו את הקובץ הזה בשם `contracts/hello.ko`. זוהי [הדוגמה `hello`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/examples/hello/hello.ko) ממאגר Iroha:

```kotodama
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| מילת מפתח | משמעות |
| --- | --- |
| `seiyaku` | חוזה |
| `state` | ערך שספר החשבונות שומר בין קריאות |
| `hajimari` | הפונקציה שקובעת את המצב הראשון; היא רצה פעם אחת |
| `kotoage fn` | פונקציה ציבורית שעסקה קוראת לה; היא יכולה לשנות מצב |
| `view fn` | פונקציה ציבורית שרק קוראת מצב; היא אינה זקוקה לעסקה |
| `authorize(anyone)` | מי רשאי לקרוא לפונקציה; כל פונקציה ציבורית חייבת לציין זאת |

Kotodama מהודרת לבייטקוד עבור Iroha Virtual Machine (IVM). היא אינה שפת מקור של WASM או של EVM.

### 2. בדיקת החוזה {#_2-test-it}

הבדיקות נמצאות במודול נפרד שנוקב בשם החוזה. שמרו את הקובץ הזה בשם `tests/hello.test.ko`:

```kotodama
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

בדקו את החוזה, ואז הריצו את הבדיקה. הבדיקה מריצה את החוזה המהודר ב-IVM מקומית, בלי רשת:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. הידור ובחינה של הבייטקוד {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` מהדרת בשבילכם. בנו את הקובץ בעצמכם כשאתם רוצים לבחון את הארטיפקט המדויק או להריץ נקודת כניסה אחת במנפה הבאגים:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

קובץ ה-`.to` הוא הבייטקוד. המניפסט מפרט את נקודות הכניסה, את הארגומנטים שלהן ומי רשאי לקרוא להן. כדי לוודא מאוחר יותר ששני הקבצים עדיין תואמים לקוד המקור, חזרו על הפקודה עם `--verify`; היא אינה כותבת דבר.

### 4. פריסה לרשת מקומית {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` מהדרת את קוד המקור, מעלה את הבייטקוד, רושמת את המניפסט ויוצרת את מופע החוזה. היא חותמת על כל עסקה במחשב שלכם וממתינה עד שהעסקה מגיעה למצב Applied. החוזה מקבל את הכינוי `Hello::universal`: השם שלו במרחב הנתונים `universal`.

אם פריסה נעצרת באמצע, `kagami contract saved` מציגה את יומן הפעולות שלה. הריצו `kagami contract deploy --resume <JOURNAL>` כדי להמשיך עם אותן עסקאות חתומות.

### 5. אתחול החוזה וקריאה לו {#_5-initialize-and-call-it}

הפריסה אינה מריצה את `hajimari`. החוזה מסרב לכל קריאה אחרת עד שתעשו זאת:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

כל קריאה היא עסקה שמשלמת עמלה. `--max-fee` קובע את הסכום המרבי שאתם מסכימים לשלם; ברירת המחדל היא 1000 יחידות של נכס העמלה של הרשת. `--readback` מריץ פונקציית קריאה אחרי שהקריאה מגיעה למצב Applied ומדפיס את התוצאה שלה.

העבירו את הארגומנטים כאובייקט JSON אחד. כתבו ערכי `int` כמחרוזות עשרוניות, למשל `--args '{"step":"2"}'`.

### 6. פריסה ל-Taira {#_6-deploy-to-taira}

`kagami` מנהל את הרשתות שלכם. ל-Taira, הכניסו את החוזה לחבילת Musubi, שקושרת אותו לארנק ולכינוי חוזה בדומיין שבבעלותכם:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

חשבון רגיל שיש בו יתרה יכול לפרוס; לא נדרשת הענקה ממפעיל. דומיין עולה דמי חכירה שנתיים, ולכן קראו את האומדן. לקריאות, לפונקציות קריאה ולשדרוגים, ראו [חבילות Musubi](/he/guide/tutorials/musubi.md).

## אימות {#verify}

קראו את המונה בלי עסקה:

```bash
kagami contract view Hello::universal --entrypoint count
```

התוצאה היא `"1"` אחרי ברכה אחת. אחר כך קראו את אותו חוזה דרך ה-CLI `iroha`, שעובד עם כל רשת ועם כל תצורת לקוח:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

הכינוי חייב להתפענח לכתובת שב-`build/deployment.json`. עצרו את הרשת באמצעות `kagami localnet down`; ספר החשבונות נשמר.

## פתרון בעיות {#troubleshooting}

- `koto` מדווח על קוד עם כל שגיאת מהדר. `koto explain <CODE>` מראה מה פירוש הקוד ואיך לתקן את השגיאה.
- קריאה שנדחית לפני האתחול פירושה ש-`hajimari` עדיין לא רצה. פלט הפריסה מדפיס את הפקודה המדויקת.
- צד קורא ללא הרשאה נדחה כשנקודת הכניסה מצהירה על הרשאה, כגון `authorize(Increment)`. הבעלים של החוזה מעניק אותה באמצעות `CanUseContractPermission`; ראו [חוזים חכמים](/he/blockchain/smart-contracts.md).
- חוזה שמעביר נכסים או משנה אובייקטים אחרים בספר החשבונות פועל כחשבון משלו. העניקו לחשבון הזה את ההרשאות והיתרות שהוא זקוק להן, ולא לצד הקורא.
- `kagami` ו-`iroha3d` חייבים לבוא מאותה בנייה. אם `localnet up` מסרבת לספר החשבונות השמור אחרי בנייה מחדש, הריצו `kagami localnet reset local`.
- רשת יכולה להגן על מרחב שמות. חוזים שם נפרסים באמצעות הצעת ממשל שאושרה, ופריסה ישירה נדחית.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [דוגמאות לחוזים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/examples/README.md)
- [פקודת ערכת הכלים של Kotodama בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/kotodama_toolchain/src/bin/koto.rs)
- [המדריך ל-Kagami בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami/README.md)
- [מפרט פריסת החוזים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/contract_deployment.md)
- [בדיקות אינטגרציה של חוזים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/contracts.rs)
- [חוזים חכמים](/he/blockchain/smart-contracts.md)
- [חומר עזר על ה-CLI](/he/get-started/operate-iroha-via-cli.md)
