---
translation_locale: he
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# התקנת Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

בדף הזה מתואר תהליך ההתקנה הנוכחי של ערכת הכלים והקבצים הבינאריים של Iroha 3 מתוך ה-workspace של מאגר המקור `hyperledger-iroha/iroha`.

להתקנה ישירות על המארח, פעלו לפי הוראות Rust שבהמשך. להפעלת ארבעה מאמתים באמצעות Docker, התחילו במדריך [הפעלת Iroha 3](/he/get-started/launch-iroha.md#docker-kit).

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
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

הריצו `make doctor` בעותק קוד המקור כדי לקבל רשימה של כל מה שחסר, עם הפקודה שמתקינה אותו.

### סביבת פיתוח אופציונלית עם Nix {#optional-nix-development-shell}

אם אתם משתמשים ב־Nix, פתחו את סביבת הפיתוח מתיקיית השורש של המאגר. Fenix מספק את הגרסה היציבה של Rust, שעשויה להיות שונה מהגרסה שצוינה ב־`rust-toolchain.toml`. הפקודה משאירה את `flake.lock` ללא שינוי, ולכן תלויות שגרסתן אינה מקובעת עשויות להשתנות בין הרצות.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

כדי להוסיף כלי, חפשו את `devShells.default` בקובץ [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281). ברשימה `nativeBuildInputs` הוסיפו את `jq` בשורה נפרדת אחרי `pkg-config`. הריצו `exit`, פתחו מחדש את הסביבה ובדקו את הגרסה בעזרת `jq --version`.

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
iroha3d_taira --help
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
