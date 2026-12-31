---
translation_locale: he
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# טעינה חמה של Iroha בקונטיינר Docker {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

השתמשו בטעינה חמה רק לניפוי שגיאות מקומי. בפיתוח מקומי רגיל, עדיף לבנות מחדש את התמונה או להפעיל מחדש את מערך Docker Compose שנוצר מחבילה חדשה של Kagami.

במדריך [השקה Iroha 3](/he/get-started/launch-iroha.md#docker-kit) מוסבר כיצד לבנות ולהפעיל ארבעה מאמתים ב־Docker באמצעות קבצים בינאריים מאותה גרסת מקור.

## החלפת הקובץ הבינארי של העמית {#replace-the-peer-binary}

בנו קובץ בינארי של הדמון ל-Linux מה-workspace שבמאגר המקור. יעד הבנייה חייב להתאים לסוג ה-CPU ולספריית C של התמונה, למשל:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

העתיקו אותו לקונטיינר של עמית פעיל, ואז הפעילו מחדש את הקונטיינר הזה:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

כל העמיתים חייבים להריץ אותה גרסת קוד של Iroha. עמיתים עם פרוטוקול שונה או מדיניות ביצוע שונה מסרבים להתחבר זה לזה.

השתמשו ב-`docker ps` כדי לוודא את שם הקונטיינר. במערך שנוצר, הקונטיינרים של העמיתים מוגדרים ב-`./docker-compose.yml`.

## אישור סופי מחדש של בלוק הבראשית ברשת חד-פעמית {#recommit-genesis-in-a-disposable-network}

עמית מאשר סופית את בלוק הבראשית רק כשהאחסון שלו ריק. ברשת Docker זמנית, עצרו את המערך, מחקו את החבילה הישנה עם המצב שלה, צרו חבילה חדשה והפעילו שוב:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

הפעולה הזאת מוחקת את ספר החשבונות של הרשת הישנה. שמרו את קובץ Compose מחוץ לתיקיית החבילה, כפי שמוצג. `kagami docker` תומך רק במאמתים עם BLS-normal, שהיא ברירת המחדל של `localnet generate`.

אל תחליפו את בלוק הבראשית ברשת שחובה לשמור את המצב שלה.

## שימוש בתצורה מותאמת אישית {#use-custom-configuration}

תצורת העמיתים כתובה ב-TOML. החבילה שנוצרת כוללת קובץ אחד לכל עמית, מ-`peer0.toml` עד `peer3.toml`. קובץ Compose מטמיע כל אחד מהם, יחד עם הגיבוב שלו, ומעגן את המפתחות ואת המצב של העמית מתוך `./localnet/nodes/`.

כדי לשנות הגדרה, ערכו את קובץ העמית ב-`./localnet`, הריצו שוב את `kagami docker` עם `--force` והפעילו שוב את המערך. אל תערכו את העותק שבתוך קונטיינר. שמרו את הקבצים שנוצרו יחד: צומת מסרב לקבל תצורה שאינה תואמת לבלוק הבראשית החתום שלו.
