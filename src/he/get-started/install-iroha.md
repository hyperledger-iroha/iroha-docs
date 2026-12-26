---
translation_locale: he
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# התקנת Iroha 3 {#install-iroha-3}

בדף הזה מתואר תהליך ההתקנה הנוכחי של ערכת הכלים והקבצים הבינאריים של Iroha 3 מתוך ה-workspace של מאגר המקור `hyperledger-iroha/iroha`.

## 1. דרישות מוקדמות {#_1-prerequisites}

התקינו קודם את אלה:

- [rustup](https://www.rust-lang.org/tools/install), כדי שערכת הכלים המקובעת ב-`rust-toolchain.toml` (`1.99.1`) תותקן אוטומטית
- `git`
- אופציונלי: Docker עם Compose v2 ב-Linux, לרשת המקומית בקונטיינרים
- אופציונלי: Python 3.11 ומעלה ו-[ripgrep](https://github.com/BurntSushi/ripgrep), לבדיקות של תורמי קוד

## 2. שכפול ה-workspace {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

הריצו `make doctor` בעותק קוד המקור כדי לקבל רשימה של כל מה שחסר, עם הפקודה שמתקינה אותו.

## 3. בניית ה-workspace {#_3-build-the-workspace}

בנו יחד את הדמון, את לקוח שורת הפקודה ואת כלי הרשת, ואז הוסיפו אותם ל-`PATH`:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` מפעיל ובודק את `iroha3d` שנמצא לידו, ולכן בנו את שניהם מאותו עותק של קוד המקור.

לעבודה עם חבילות חוזים, בנו גם את כלי Kotodama:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

לקבצים בינאריים ממוטבים, הוסיפו `--release` והשתמשו ב-`target/release` במקום:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

הקבצים הבינאריים שנוצרים נכתבים אל `target/debug/` או אל `target/release/`.

`cargo build --workspace` מהדר כל crate ונמשך כ-20 דקות. הוא דרוש רק כשעובדים על Iroha עצמה.

## 4. בדיקת הכלים המותקנים {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

אלה הקבצים הבינאריים שתשתמשו בהם בדרך כלל:

| קובץ בינארי | למה הוא משמש |
| --- | --- |
| `iroha3d` | הפעלת עמית |
| `iroha3d_taira` | הפעלת מאמת של Taira עם פריסת הרשת הקבועה שלה |
| `iroha` | קריאת ספר החשבונות, שליחת עסקאות ותשאול נקודות קצה למפעילים |
| `kagami` | הפעלת רשתות מקומיות, פריסת חוזים ויצירת מפתחות ובלוק בראשית |
| `musubi` | בנייה, בדיקה, פריסה וקריאה של חבילות חוזים ב-Kotodama |
| `koto` | בדיקה, הידור, הרצת בדיקות ועיצוב של קובצי מקור עצמאיים ב-Kotodama |

## 5. אופציונלי: רשת מקומית ו-Docker {#_5-optional-localnet-and-docker-path}

Kagami יוצר רשתות מקומיות שמתאימות לקוד שבעותק המקור:

- `kagami localnet up` מפעיל ומנהל עבורכם רשת של ארבעה מאמתים
- `kagami localnet generate` כותב לתיקייה שתבחרו את קובצי התצורה של העמיתים, את בלוק הבראשית החתום, את תצורת הלקוח ואת סקריפטי ההפעלה והעצירה
- `kagami docker` כותב קובץ Docker Compose עבור תיקייה שנוצרה

המשיכו אל [הפעלת Iroha 3](/he/get-started/launch-iroha.md).
