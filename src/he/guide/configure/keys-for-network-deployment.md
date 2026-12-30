---
translation_locale: he
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: 31591ce0f8c8b0d98150220cbc399cd7be1db2dffe33021052e1a1c90b894ad5
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review
---

# מפתחות לשימוש ברשתים {#keys-for-network-deployment}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

כל רשת צריכה חומר מפתח נפרד עבור לקוחות, צמתים, חתימת גנזה, ו, עבור פרופילים של NPoS או Nexus, זהויות אישור BLS.

## היכן משתמשים במפתחות {#where-keys-are-used}

- מפתחות החתימה של הלקוח מאוחסרות ב `client.toml` תחת `[account]`.
- מפתחות הזהות של הצומת מאוחסנים בכל `config.toml` של צומת בתור `public_key` ו-`private_key`.
- גילוי צמתים משתמש במפתח הציבורי של כל צומת ב-`trusted_peers`.
- בדיקת BLS הוכחות רכוש מאוחסן ב- `trusted_peers_pop` לפרופילים של NPoS.
- חתימת בראשית משתמשת ב `[genesis].public_key` בהשוואה לצמתים ובפתח פרטי תואם בעת חתימה על המניפסט.

עבור השימוש המקומי או במבחן, תן Kagami ליצור את כל הקבצים האלה יחד:

```bash
kagami localnet --peers 4 --out-dir ./localnet
```

עבור רשת או פרופיל קיים, השתמשו בזרם המובנה:

```bash
kagami wizard
```

## ליצור זוגות מפתחות בודדות {#generate-individual-key-pairs}

השתמשו ב־`kagami keys` לחומר מפתחות עצמאי:

```bash
kagami keys --algorithm ed25519 \
  --out-dir ./client-key
```

עבור חומר של מאמת BLS, כללו הוכחת החזקה:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

השתמשו ב־`--seed-hex` רק עם סוד הקסדצימלי באורך מדויק של 32 בתים עבור נתוני בדיקה לפיתוח הניתנים לשחזור. בפריסת ייצור השמיטו אותו כדי ש־Kagami ישתמש באקראיות של מערכת ההפעלה, ואז העבירו את יצוא המפתח הפרטי הלא מוצפן אל גבול המשמורת המאושר. הפקודה לעולם אינה מדפיסה מפתחות פרטיים.

## עקביות בין צמתים {#peer-consistency}

כל המאמתים צריכים להשתמש באותה עסקת בראשית, באותה טופולוגיה, באותם מפתחות ציבוריים של העמיתים המהימנים ובאותן הוכחות החזקה של המאמתים (PoPs). אפילו מפתח אחד שחסר או אינו תואם עלול למנוע מהרשת לעלות או להגיע להסכמה.

עבור מינימום הפעלת סובלנות אשמה ביזנטנית, השתמש לפחות בארבעה צמתים. לכל צומת חייב להיות מפתח פרטי משלו, אבל כל קונפיגורציה של צמתים צריכה את אותה קבוצת הצומת שלות אמינה.

## חשבונות לקוחות {#client-accounts}

חשבון הלקוח ב־`client.toml` חייב כבר להתקיים בשרשרת. אפשר לרשום אותו באמצעות מניפסט ה־genesis או בעסקאות מאוחרות יותר. הימנעו משימוש בזהות החתימה של genesis כחשבון יישום רב־תכליתי; הרשאות genesis חלות רק במהלך סבב ה־genesis, ולקוחות ייצור צריכים להשתמש בחשבונות ובחותמים משלהם.
