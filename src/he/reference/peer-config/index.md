---
translation_locale: he
translation_source: /reference/peer-config/index.md
translation_source_hash: d82e506560e46db46767c35e94fd37786856596f36d1dd2de6e1dce0b057a6d7
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# הגדרת Iroha {#configuring-iroha}

תצורת הצומת המקומית מוגדרת בקובצי TOML. היא שונה מן התצורה בשרשרת שמשתנה באמצעות הוראות [`SetParameter`](/he/blockchain/instructions.md#setparameter). התנהגות הייצור חייבת להיות מיוצגת בקובץ תצורה או בפרמטר בשרשרת; משתני סביבה אינם שערי הפעלה לתכונות.

השתמשו ב[ `--config`](../iroha3d-cli#arg-config) CLI כדי לציין את הנתיב לקובץ ההסדרות .

כדי לקרוא את ההגדרות שהצומת הפעיל חושף ללקוחות, חתמו על בקשת [`GET /v1/configuration`](/he/reference/torii-endpoints.md#configuration-reads-and-updates) באמצעות מפתח מפעיל מורשה. לאחר עריכת קובץ ה־TOML של הצומת, הפעילו את הצומת מחדש.

## תבנית {#template}

עבור תיאור מפורט של כל פרמטר, אנא ראה את התייחסות [פרמטרים ](./params.md).

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## מאפיין קבצים קונפיגורציות {#composing-configuration-files}

בקבצים הקונפיגורציות TOML יש שדה נוסף `extends`, המכוון לקבצים אחרים TOML. זה יכול להיות מסלול אחד או מרובים:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha יקרא בקירורסיבי את כל הקבצים המתוארים ב- `extends` ויסדר אותם בשכבות, בהן האחרונים כותבים את הקודמים ברמה של פרמטרים. למשל, אם קריאה `config.toml`:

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

הקונפיגורציה הנוצרת תהיה `chain` מ- `a.toml`, `max_content_len` מ- `b.toml`, ו `torii.address` מ- `config.toml` (תכבות `b.toml`).

## פתרון בעיות {#troubleshooting}

העבר את דגל [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI כדי לראות עקבות של האופן שבו הקונפיגורציה נקראת ונתקשת.
