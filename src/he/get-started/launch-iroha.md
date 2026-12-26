---
translation_locale: he
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# הפעלת Iroha 3 {#launch-iroha-3}

בדף הזה תפעילו במחשב שלכם רשת Iroha 3 זמנית של ארבעה מאמתים. בסוף יהיו לכם ספר חשבונות פעיל, חשבון לקוח שיש בו יתרה וקובץ תצורת לקוח שכל שאר המדריכים באתר יכולים להשתמש בו.

תזדקקו לקבצים הבינאריים מ[התקנת Iroha 3](/he/get-started/install-iroha.md) ב-`PATH` שלכם. הריצו את הפקודות מתיקיית השורש של עותק קוד המקור של Iroha.

יש שתי דרכים להפעיל את הרשת:

| דרך | מתי לבחור בה |
| --- | --- |
| [חבילה שנוצרה](#_1-generate-a-local-multi-peer-network) | כשרוצים יציאות קבועות, קובצי תצורה קריאים וסקריפטים בשליטתכם |
| [רשת מנוהלת](#managed-network) | כשרוצים רשת בפקודה אחת ולא חשוב היכן הקבצים שלה נמצאים |

שאר הדפים משתמשים בחבילה שנוצרה, מפני שהנתיבים והיציאות שלה צפויים מראש.

## 1. יצירת רשת מקומית מרובת עמיתים {#_1-generate-a-local-multi-peer-network}

צרו את קובצי התצורה ואת בלוק הבראשית לארבעה מאמתים:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

מספר העמיתים חייב להיות 4, 7, 10 או ערך `3f + 1` אחר, עד 31. תיקיית הפלט חייבת להיות חדשה או ריקה. היא מכילה:

| נתיב | תוכן |
| --- | --- |
| `client.toml` | חשבון הלקוח שיש בו יתרה; הוא משלם עמלות ב-XOR (`xor#universal`), יכול לרשום חשבונות ויכול לפרוס חוזים |
| `peer0.toml` עד `peer3.toml` | קובצי התצורה של המאמתים |
| `nodes/peerN/secrets/`, `nodes/peerN/state/` | המפתחות הפרטיים וספר החשבונות השמור של כל מאמת |
| `genesis.json`, `genesis.signed.nrt` | מניפסט הבראשית ובלוק הבראשית החתום |
| `genesis.expected_hash` | מזהה הרשת שהלקוחות והעמיתים חייבים להתאים לו |
| `runtime/operator-signer.key` | המפתח לאבחון שמיועד למפעילים בלבד |
| `start.sh`, `stop.sh` | סקריפטים שמפעילים ועוצרים את המאמתים |

::: warning
התיקייה מכילה מפתחות פרטיים. אל תכניסו אותה לבקרת גרסאות ואל תשתמשו שוב במפתחות האלה ברשת אחרת.
:::

לבדיקה מקומית מהירה בלי קונטיינרים, הפעילו ישירות את העמיתים שנוצרו:

```bash
bash ./localnet/start.sh
```

הסקריפט משתמש ב-`iroha3d` שנבנה יחד עם Kagami. כדי להשתמש בקובץ בינארי אחר, הגדירו את `IROHAD_BIN`. כל מאמת כותב את היומן שלו אל `./localnet/peerN.log`.

הרשת שנוצרת כברירת מחדל חושפת:

- יציאות P2P של העמיתים, מ-`1337` עד `1340`
- יציאות HTTP של Torii, מ-`8080` עד `8083`
- תצורת לקוח מוכנה לשימוש ב-`./localnet/client.toml`

## 2. בדיקה שהרשת פועלת {#_2-verify-that-the-network-is-up}

בדקו את נקודת הקצה של הסטטוס בעמית הראשון:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` הוא גובה ספר החשבונות, `peers` סופר את העמיתים המחוברים, ו-`queue_size` סופר את העסקאות הממתינות. מאמתים אינם יוצרים בלוקים ריקים, ולכן גובה שאינו משתנה ברשת לא פעילה הוא מצב תקין.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

המתינו לתשובה `Ready` לפני שליחת עסקה. [פתרון בעיות →](/he/help/overview.md)

כדי לקרוא רק את גובה ספר החשבונות, השתמשו בפקודה:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

אפשר להפנות מיד את ה-CLI אל תצורת הלקוח שבחבילה:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

רשת חדשה כבר מכילה את הדומיין `universal.universal`. שלחו עסקה כדי לוודא שהמאמתים מסכימים על בלוק חדש:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

הפקודה ממתינה עד שהעסקה מוחלת, ואז מדפיסה את הקבלה שלה.

::: tip
השאירו את הרשת פועלת במהלך המדריך לממשק שורת הפקודה (CLI). עצרו אותה בסיום.

[תפעול Iroha 3 באמצעות ה-CLI](/he/get-started/operate-iroha-via-cli.md)
:::

## דרכים נוספות להפעלת Iroha {#other-options}

### רשת מנוהלת {#managed-network}

`kagami localnet up` יוצר את המפתחות ואת בלוק הבראשית, מפעיל ארבעה מאמתים, ומסיים לאחר שכל הארבעה אישרו סופית עסקת בדיקה:

```bash
kagami localnet up
kagami localnet status
```

הפלט כולל את `account` ואת `client config` של הרשת. העבירו את הנתיב הזה ללקוח `iroha`:

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` מדפיס שוב את אותו נתיב מאוחר יותר. הקבצים נמצאים בתיקייה פרטית מחוץ לפרויקט שלכם, עם אחסון נפרד לכל מאגר Git או workspace של Musubi. `down` עוצר את המאמתים ושומר את ספר החשבונות, כך שה-`up` הבא ממשיך מהמקום שבו עצרתם. `kagami localnet reset local` מוציא את ספר החשבונות הזה משימוש, ו-`kagami localnet logs --peer 0 --follow` מדפיס את היומן של מאמת.

הוסיפו `--with-storage` כשאתם יוצרים רשת שזקוקה גם לאחסון מקומי ולמרשם חבילות, למשל `kagami localnet up registry --with-storage`.

### Docker Compose {#docker-compose}

ב-Linux עם Compose v2, סקריפט עזר משתמש בתמונת הקונטיינר שפורסמה כדי להכין פרויקט נפרד של ארבעה מאמתים:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

קובץ תצורת הלקוח הוא `$HOME/iroha-compose/localnet/client.toml`, והיציאות זהות לאלה שלמעלה. אם הרשת שהפעלתם ישירות על המחשב עדיין רצה, עצרו אותה קודם.

כדי לכתוב קובץ Compose לחבילה שכבר יצרתם, השתמשו ב-`kagami docker` עם תמונת קונטיינר מאותה גרסת קוד של Iroha:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

הקונטיינרים מעגנים את `localnet/nodes/`, ולכן הקבצים האלה חייבים להיות בבעלות המשתמש של הקונטיינר. סקריפט העזר מגדיר זאת עבורכם; אם אתם מריצים את הפקודה ידנית, עליכם לעשות זאת בעצמכם.

### פרופיל Nexus {#_3-nexus-profile}

רשת מקומית שנוצרה באמצעות `kagami localnet` היא רשת פיתוח פשוטה. כדי לבדוק התנהגות של SORA Nexus, כגון הנתיבים שלה והמאמתים שלה שפועלים לפי הוכחת סטייק, צרו חבילת Nexus במקום:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

היא משתמשת באותם שמות קבצים כמו החבילה שלמעלה, ולכן `./nexus/client.toml` הוא קובץ תצורת הלקוח שלה. היא משתמשת גם באותן יציאות ברירת מחדל. עצרו קודם את הרשת האחרת, או בחרו יציאות אחרות באמצעות `--base-api-port` ו-`--base-p2p-port`.

הקובץ `defaults/nexus/config.toml` שבעץ המקור הוא דוגמה למפעילים. הוא מפנה לקובצי מפתחות ולגיבוב של בלוק הבראשית שעליכם לספק, ולכן אינו פועל כמות שהוא. כדי להכין עמית לרשת Nexus קיימת, השתמשו ב-`kagami wizard`; ראו [התחברות למרחבי הנתונים של SORA Nexus](/he/get-started/sora-nexus-dataspaces.md).

## עצירת הרשת המקומית {#_4-stop-the-local-network}

לרשת מקומית שנוצרה ורצה ישירות על המחשב:

```bash
bash ./localnet/stop.sh
```

עבור פרויקט Compose:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

שתי הפקודות שומרות את ספר החשבונות. הפעילו את הרשת שוב באותה פקודה כמו קודם. כדי להתחיל עם ספר חשבונות ריק, מחקו את התיקייה וצרו חדשה.

**רשת מנוהלת**

```bash
kagami localnet down
```
