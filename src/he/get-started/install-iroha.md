---
translation_locale: he
translation_source: /get-started/install-iroha.md
translation_source_hash: ad39f2ce5f237e4844588fb51a51b92c80dffac4ef981f6484fb85cf4e1733c5
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# להתקין Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

דף זה מכסה את זרימת העבודה הנוכחית להתקנה של שרשרת הכלים Iroha 3 והשניות המשתמשות במרחב עבודה `hyperledger-iroha/iroha` מקדימה.

## 1. תנאים מוקדמים {#_1-prerequisites}

תקין את זה קודם:

- [rustup](https://www.rust-lang.org/tools/install), כך שרשרת הכלים `rust-toolchain.toml` המחוברת (`1.93.1`) מותקנת באופן אוטומטי
- `git`
- באופן אופציונלי, Docker ו Docker Compose עבור ההתחלה המהירה המקומית של מספר צמתים

## 2. מקלון את החלל העבודה {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

### סביבת פיתוח אופציונלית עם Nix {#optional-nix-development-shell}

אם אתם משתמשים ב־Nix, פתחו את סביבת הפיתוח מתיקיית השורש של המאגר. Fenix מספק את הגרסה היציבה של Rust, שעשויה להיות שונה מהגרסה שצוינה ב־`rust-toolchain.toml`. הפקודה משאירה את `flake.lock` ללא שינוי, ולכן תלויות שגרסתן אינה מקובעת עשויות להשתנות בין הרצות.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

כדי להוסיף כלי, חפשו את `devShells.default` בקובץ [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269). ברשימה `nativeBuildInputs` הוסיפו את `jq` בשורה נפרדת אחרי `pkg-config`. הריצו `exit`, פתחו מחדש את הסביבה ובדקו את הגרסה בעזרת `jq --version`.

## 3. לבנות את מרחב העבודה {#_3-build-the-workspace}

לבנות הכל:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

עבור מבנה קטן יותר ממוקד על המפעיל, תרכיב רק את השולשאות העיקריות:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

השניים המוצאים נכתבים ל- `target/debug/` או `target/release/`.

## 4. לבדוק את הכלים המקימים {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

ארבעת השניים שתשתמשו בהם בדרך כלל הם:

- `iroha3d` עבור דיימון סטנדרטי צומת
- `iroha3d_taira` למוצא ההסכם הקנוני Taira
- `iroha` עבור גישה ל- CLI ל- Torii ולנקודות הסיום של המפעיל
- `kagami` עבור מפתחות, פרופיל גנזיס ופרופילים של רשת מקומית.

## 5. רשת מקומית אופציונלית ודרך Docker {#_5-optional-localnet-and-docker-path}

זרימת ה-localnet הנוכחית בתמיכה במקור נוצרת על ידי Kagami. היא כותבת קונפיג'ים של צמתים, ארטיפקטים של גנזיס, קונפיגור לקלינט, תסריטים של עוזר, וקובץ Compose אופציונלי שמתאים לקוד המוצא:

- `kagami localnet` עבור כתבי צומתי מקומיים native
- `kagami docker` עבור Docker Compose שנוצר מפריט רשת מקומית.

המשך עם [שיגור Iroha 3](/he/get-started/launch-iroha.md).
