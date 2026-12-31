---
translation_locale: he
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# הרצת Iroha ישירות על החומרה {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

השתמשו בתהליך הזה כשאתם רוצים להריץ עמיתים ישירות על מחשבים מארחים ולא דרך Docker Compose. Kagami כותב בלוק בראשית, תצורות עמיתים ותצורת לקוח שתואמים זה לזה, וגם סקריפטים להפעלה ולעצירה.

## 1. בניית הקבצים הבינאריים {#_1-build-the-binaries}

מתוך ה-workspace של Iroha במאגר המקור:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

כך נוצרים:

- `target/release/iroha3d` עבור הדמון של העמית
- `target/release/iroha` עבור ה-CLI
- `target/release/kagami` ליצירת מפתחות, בלוק בראשית, רשת מקומית ורשתות

## 2. יצירת רשת מקומית {#_2-generate-a-local-network}

צרו רשת מקומית של Iroha 3 עם ארבעה עמיתים:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

תיקיית הפלט חייבת להיות חדשה או ריקה. אחרי ההרצה היא מכילה את `genesis.json` ואת `genesis.signed.nrt` שנוצרו, קובץ `peerN.toml` אחד לכל עמית, `client.toml`, סקריפטי עזר ו-`README.md` שנוצר עם הפקודות המדויקות לאותה חבילה. המפתחות והמצב של כל עמית נמצאים ב-`nodes/peerN/`.

עמית `0` מגיש את Torii ביציאה 8080 ואת P2P ביציאה 1337. כל עמית נוסף משתמש ביציאה הבאה. כדי לשנות אותן, השתמשו ב-`--base-api-port` וב-`--base-p2p-port`.

::: tip

`kagami localnet up` יוצר ומפעיל רשת של ארבעה מאמתים ש-Kagami מנהל בשבילכם. ספר החשבונות נשמר בין הרצה להרצה. השתמשו ב-`kagami localnet status`, `logs` ו-`down` כדי להפעיל אותה, וב-`kagami localnet reset <NAME>` כדי להוציא אותה משימוש.

:::

## 3. הפעלת העמיתים {#_3-start-peers}

לרשת מקומית זמנית שנוצרה, השתמשו בסקריפט שנוצר:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

הגדירו את `IROHAD_BIN` כדי לבחור את הקובץ הבינארי `iroha3d` שהסקריפט מפעיל. כל עמית כותב את היומן שלו אל `peerN.log`.

אם צריך לחבר כל עמית למנהל תהליכים כגון systemd, הפעילו כל אחד באמצעות `iroha3d --config <file>`. הפרידו בין העמיתים: לכל אחד קובץ תצורה, מפתחות פרטיים, תיקיית אחסון ויציאות משלו.

## 4. תפעול הרשת {#_4-operate-the-network}

השתמשו בתצורת הלקוח שנוצרה:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

עצרו את הרשת המקומית שנוצרה באמצעות:

```bash
bash ./localnet/stop.sh
```

## 5. הרצת עמיתים במחשבים מארחים נפרדים {#_5-run-peers-on-separate-hosts}

רשת מקומית שומרת את כל המפתחות במחשב אחד, ולכן השתמשו בה לפיתוח בלבד. למחשבים מארחים נפרדים, הריצו `kagami node init` בכל אחד מהם ו-`kagami network create` פעם אחת. שום מפתח פרטי אינו יוצא מן המחשב המארח שלו. פעלו לפי [יצירת המאמתים הראשונים](/he/guide/configure/peer-management.md#create-the-first-validators).

ההפעלה הראשונה של רשת חדשה דורשת דגל נוסף אחד:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

אל תכללו את הדגל ביחידת systemd. כל הפעלה מאוחרת יותר משתמשת רק בפקודה הזאת:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. הערות לסביבת ייצור {#_6-production-notes}

- צרו מפתחות פרטיים חדשים לסביבת ייצור, ואחסנו אותם מחוץ למאגר הקוד.
- תנו לכל עמית את אותו `network.toml` ואת אותו קובץ בראשית חתום, כדי שכולם יסכימו על המאמתים ועל הוכחות ההחזקה שלהם.
- הריצו `iroha3d --config <file> --check-config` לפני כל הפעלה עם קובץ שהשתנה.
- אל תכללו בגיבויים את רשומות הבטיחות של הקונצנזוס (`kura-sumeragi-records` בתיקיית המצב). רשומה ישנה ששוחזרה עלולה לאפשר למאמת להצביע פעמיים.
- קשרו את כתובות ההאזנה לממשקים המקומיים של המחשב המארח רק כשאסור שהעמית יהיה נגיש ממחשבים אחרים.
- השתמשו בפרוקסי הפוך או בחומת אש לחשיפת Torii, לאימות בסיסי, ל-TLS ולהגבלת קצב.
- אל תערכו את בלוק הבראשית או את רשימת המאמתים בעמית יחיד. הם קבועים לכל חיי הרשת.

לפיתוח מקומי בקונטיינרים, השתמשו בתהליך Docker Compose שמתואר ב[הפעלת Iroha 3](../../get-started/launch-iroha.md).
