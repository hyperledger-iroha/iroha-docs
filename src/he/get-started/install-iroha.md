---
translation_locale: he
translation_source: /get-started/install-iroha.md
translation_source_hash: 0319ca32083ddaab430eae8342aa5d667ca3f78154ee0278fde54f1e71c05e9d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# להתקין Iroha 3 {#install-iroha-3}

דף זה מכסה את זרימת העבודה הנוכחית להתקנה של שרשרת הכלים Iroha 3 והשניות המשתמשות במרחב עבודה `hyperledger-iroha/iroha` מקדימה.

להתקנה ישירות על המארח, פעלו לפי הוראות Rust שבהמשך. להפעלת ארבעה מאמתים באמצעות Docker, התחילו במדריך [הפעלת Iroha 3](/he/get-started/launch-iroha.md).

## 1. תנאים מוקדמים {#_1-prerequisites}

תקין את זה קודם:

- [rustup](https://www.rust-lang.org/tools/install), כך שרשרת הכלים `rust-toolchain.toml` המחוברת (`1.99.1`) מותקנת באופן אוטומטי
- `git`
- באופן אופציונלי, Docker ו Docker Compose עבור ההתחלה המהירה המקומית של מספר צמתים

## 2. מקלון את החלל העבודה {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

## 3. לבנות את מרחב העבודה {#_3-build-the-workspace}

לבנות הכל:

```bash
cargo build --workspace
```

עבור מבנה קטן יותר ממוקד על המפעיל, תרכיב רק את השולשאות העיקריות:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

השניים המוצאים נכתבים ל- `target/debug/` או `target/release/`.

## 4. לבדוק את הכלים המקימים {#_4-verify-the-installed-tools}

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run --bin iroha -- --help
cargo run --bin kagami -- --help
```

ארבעת השניים שתשתמשו בהם בדרך כלל הם:

- `iroha3d` עבור דיימון סטנדרטי צומת
- `iroha3d_taira` למוצא ההסכם הקנוני Taira
- `iroha` עבור גישה ל- CLI ל- Torii ולנקודות הסיום של המפעיל
- `kagami` עבור מפתחות, פרופיל גנזיס ופרופילים של רשת מקומית.

## 5. רשת מקומית אופציונלית ודרך Docker {#_5-optional-localnet-and-docker-path}

זרימת ה-localnet הנוכחית בתמיכה במקור נוצרת על ידי Kagami. היא כותבת קונפיג'ים של צמתים, ארטיפקטים של גנזיס, קונפיגור לקלינט, תסריטים של עוזר, וקובץ Compose אופציונלי שמתאים לקוד המוצא:

- `kagami localnet up` לרשת מקומית מנוהלת ש־Kagami מפעיל ומפקח עליה
- `kagami localnet generate` לסקריפטים מקומיים להפעלת עמיתים ישירות במערכת
- `kagami docker` עבור Docker Compose שנוצר מפריט רשת מקומית.

המשך עם [שיגור Iroha 3](/he/get-started/launch-iroha.md).
