---
translation_locale: he
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# עבודה עם הקבצים הבינאריים של Iroha {#working-with-iroha-binaries}

הדף הזה מסביר מה עושה כל תוכנית של Iroha ואיך לבנות אותה ולהריץ אותה.

תהליך העבודה של מפעילי Iroha 3 מתבסס על ארבעה קבצים בינאריים עיקריים:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) להפעלת הדמון של עמית
- `iroha3d_taira` להפעלה הקנונית של מאמת ב-Taira
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) לפקודות CLI ולפקודות מפעיל
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) למפתחות, לבלוק הבראשית, לרשתות מקומיות ולפרופילים

המאגר מכיל גם כלים למשימות מסוימות:

| קובץ בינארי | מטרה |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | ניהול [חבילות Kotodama](/he/guide/tutorials/musubi.md) |
| `koto` | הידור ובדיקה של חוזי Kotodama, ותמיכת שפה לעורכי קוד |
| `iroha_monitor` | מעקב אחרי כמה עמיתים ממסוף |
| `izanami` | הרצת [בדיקות כאוס](/he/guide/advanced/chaos-testing.md) מול רשת של עמיתי בדיקה |

## בנייה מקוד המקור {#build-from-source}

מתיקיית השורש של ה-workspace במאגר המקור:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

הקבצים הבינאריים של הגרסה נמצאים אז ב-`target/release/`.

בנו את `kagami` ואת `iroha3d` מאותו עותק של קוד המקור. `kagami localnet up` מריצה את הקובץ הבינארי `iroha3d` שלצידה, ומסרבת לקובץ שנבנה מקוד מקור אחר.

כדי לבדוק אילו פקודות קיימות:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## הרצה ישירות מן המאגר {#run-directly-from-the-repository}

אם אינכם רוצים להתקין דבר באופן גלובלי, השתמשו ב-`cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## תמונת Docker {#docker-image}

ה-workspace שבמאגר המקור משתמש ב-`kagami localnet generate` וב-`kagami docker` כדי ליצור קובצי Docker Compose שתואמים לקוד שבעותק שלכם. התמונה חייבת להיבנות מאותה גרסת קוד ב-Git כמו Kagami. בנו תמונה עם תג מקומי:

```bash
docker build -t hyperledger/iroha:dev .
```

הריצו את ה-CLI בקונטיינר:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

הריצו את Kagami בקונטיינר:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

להפעלת עמיתים, צרו קודם רשת מקומית וקובץ Compose:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

הקבצים ב-`./localnet` מכילים מפתחות פרטיים. מזהה המשתמש שמריץ את הדמון בקונטיינר חייב להיות הבעלים של תיקיות הצמתים. ב-Linux, `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` מכין פרויקט עם הבעלות הנכונה.

במדריך [השקה Iroha 3](/he/get-started/launch-iroha.md#docker-kit) מוסבר כיצד לבנות ולהפעיל ארבעה מאמתים ב־Docker באמצעות קבצים בינאריים מאותה גרסת מקור.

אם אינכם זקוקים לקונטיינרים, `kagami localnet up` מפעילה ומנהלת ישירות רשת של ארבעה מאמתים.

## באיזה קובץ בינארי להשתמש? {#which-binary-should-i-use}

- השתמשו ב-`iroha3d` כשאתם מפעילים או מתפעלים עמיתים מחוץ לגרסת המאמת הציבורית של Taira.
- השתמשו ב-`iroha3d_taira --sora` רק לפריסה קנונית של מאמת Taira; הוא אוכף את הפרופיל של Taira לשרשרת, לאחסון ולחותם של סביבת הריצה. הוא פועל רק במערכות Unix.
- השתמשו ב-`iroha` כשאתם צריכים להריץ שאילתות על ספר החשבונות, לשלוח עסקאות או לבדוק נקודות קצה למפעילים.
- השתמשו ב-`kagami` כשאתם צריכים מפתחות, מניפסטים של בלוק הבראשית, חבילות פרופיל או קבצים לרשת מקומית.
