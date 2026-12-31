---
translation_locale: he
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# הגדרת Iroha {#configuring-iroha}

תצורת עמית מקומית מוגדרת בקובצי TOML. היא שונה מתצורה בשרשרת, שמשתנה באמצעות הוראות [`SetParameter`](/he/blockchain/instructions.md#setparameter). התנהגות בסביבת ייצור חייבת להופיע בקובץ תצורה או בפרמטר בשרשרת; משתני סביבה אינם מתגים להפעלת תכונות.

בדף הזה מוסבר איך לכתוב קובץ צומת, לפצל אותו לכמה קבצים ולבדוק את התוצאה. להקדמה, ראו [הגדרת צומת](/he/guide/configure/overview.md).

השתמשו בארגומנט [`--config`](../iroha3d-cli#arg-config) של ה-CLI כדי לציין את הנתיב לקובץ התצורה.

כדי לקרוא את ההגדרות שהצומת הפעיל חושף ללקוחות, חתמו על בקשת [`GET /v1/configuration`](/he/reference/torii-endpoints.md#operator-request-protocol) באמצעות מפתח מפעיל מורשה. לאחר עריכת קובץ ה־TOML של הצומת, הפעילו את הצומת מחדש.

`kagami node init` כותב קובץ צומת תקין. הקובץ השימושי הקטן ביותר מרחיב קובץ שמשותף לכל הצמתים ומוסיף את הערכים של צומת אחד:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## תבנית {#template}

הדף [פרמטרי תצורה](./params.md) מסביר את ההגדרות הנפוצות. הדף [כל הגדרות הצומת](./all-parameters.md) מפרט כל הגדרה, ומסביר מה קורה להגדרות לא מוכרות, להגדרות ששמן שונה ולהגדרות שהוסרו.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## שילוב קובצי תצורה {#composing-configuration-files}

בקובצי תצורה של TOML יש שדה נוסף, `extends`, שמפנה לקובץ TOML אחר או לכמה קבצים. הוא יכול להיות נתיב יחיד או כמה נתיבים:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha קוראת באופן רקורסיבי את כל הקבצים שצוינו ב-`extends` ומרכיבה אותם לשכבות, כך שכל שכבה מאוחרת מחליפה את הקודמות ברמת הפרמטר. למשל, אם קוראים את `config.toml`:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

התצורה שתתקבל היא `chain` מתוך `a.toml`, `max_content_len` מתוך `b.toml` ו-`torii.address` מתוך `config.toml` (שמחליף את `b.toml`).

גם הכללים האלה חלים:

- נתיב ב-`extends` מתחיל בתיקייה של הקובץ שמכיל אותו.
- כשמפעילים את הצומת עם `--config`, הוא אינו קורא ערכי תצורה ממשתני סביבה.
- רשימה היא ערך אחד. קובץ מאוחר יותר מחליף את הרשימה כולה.
- קובץ צומת אחד יכול לטעון לכל היותר 64 קבצים, בעומק של עד 32 רמות. הקבצים אינם יכולים להפנות זה לזה במעגל ואינם יכולים להיות קישורים סמליים.

## פתרון בעיות {#troubleshooting}

בדקו קובץ בלי להפעיל את הצומת. הפקודה מדווחת על הגדרות חסרות, שגויות ולא מוכרות:

```bash
iroha3d --config config.toml --check-config
```

העבירו את הדגל [`--trace-config`](../iroha3d-cli#arg-trace-config) של ה-CLI כדי לראות מעקב אחר הקריאה והניתוח של התצורה.
