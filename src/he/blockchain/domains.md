---
translation_locale: he
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# דומיינים {#domains}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

דומיינים הם מרחבי שמות בעלי שם הרשומים ב-`World`. דומיין מזוהה יחד עם מרחב הנתונים שמעליו, ולכן המזהה הקנוני הוא:

```text
domain.dataspace
```

לדוגמה, `payments.universal` מציין את הדומיין `payments` בתוך מרחב הנתונים `universal`.

במרחב נתונים אחד יכולים שני בנקים להחזיק כל אחד בתחום משלו. כך גם סניפים של אותו בנק. תוכנית הטבות משותפת יכולה להפקיד את ניהול התחום שלה בידי חשבון יחיד. בדקו בנפרד לאיזה חשבון מפנה כל כינוי. התאמה בין השמות המקומיים לבדה אינה מוכיחה שמדובר באותו חשבון.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## מבנה {#structure}

`Domain` רשום מכיל:

- `id`: מזהה `DomainId` הכולל את מרחב הנתונים
- `logo`: כתובת URI אופציונלית של `SoraFS` ללוגו של הדומיין
- `metadata`: מטא-נתונים שרירותיים מסוג מפתח-ערך
- `owned_by`: החשבון שהדומיין בבעלותו, בדרך כלל החשבון שרשם אותו

מטען האתחול שמשמש ליצירת דומיין בפועל הוא `NewDomain`. הוא נושא את `id`, `logo` אופציונלי ו-`metadata` התחלתיים. סביבת הריצה ממלאת את `owned_by` לפי החשבון החותם. לקוחות רגילים אינם שולחים את המטען הזה ישירות.

## רישום {#registration}

יצירה רגילה של דומיין משתמשת בתהליך ההצהרתי להגדרת כינוי. כך החכירה ב-SNS, יכולות הבעלים, תנאי האומדן ושורת הדומיין נשארים בעסקת `EnsureAlias` אטומית אחת. `Register::Domain` פועלת רק בבלוק הבראשית, ולפקודה `ledger domain` אין פקודת משנה `register`.

צרו הצהרת כוונה `AliasSetupPlanRequestV1` שאינה מכילה סודות באמצעות SDK או שירות הצטרפות, ואז הורו ל-CLI לתכנן אותה מול המצב החי ולשלוח את אותה תוכנית בדיוק:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

הצהרת הכוונה מזהה את `payments.universal`, את מרחב הנתונים המספרי שלו, את בעליו הקנוני בפורמט I105, את תקופת החכירה, ואת תנאי האומדן הנוכחיים של המדיניות והתשלום. נקודת הקצה של המתכנן היא `POST /v1/aliases/setup/plan`; התוכנית שהיא מחזירה קשורה לרשת, לחשבון החותם, למצב ולמועד אחרון. הסרת דומיין עדיין משתמשת ב-[`Unregister`](/he/blockchain/instructions.md#un-register).

בעל הדומיין יכול להסיר את הדומיין, להעביר אותו לחשבון אחר ולרשום בו הגדרות נכסים ו-NFT. חשבונות אחרים זקוקים ל[אסימון הרשאה](/he/reference/permissions.md), כגון `CanUnregisterDomain`. הבעלים, או חשבון שמחזיק ב-`CanModifyDomainMetadata`, יכול לעדכן את המטא-נתונים של הדומיין באמצעות [`SetKeyValue` ו-`RemoveKeyValue`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue).

## ניסוי ב-Taira {#try-it-on-taira}

הציגו את הדומיינים שגלויים כעת ברשת הבדיקות הציבורית Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

מפו את קטלוג הנתיבים הציבורי בחזרה לכינויים של מרחבי הנתונים:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

השתמשו בפקודה הראשונה כאשר יישום צריך לבדוק אם דומיין קיים. השתמשו בקטלוג הנתיבים כדי לבדוק אילו נתיבים קשורים למרחב נתונים, כולל הנראות הציבורית או המוגבלת של כל נתיב ומצב הסנכרון שלו ביחס לנתיב הליבה.

הגדרת דומיין היא פעולת כתיבה שמשלמת עמלה. לפני שאתם מנסים אותה ב-Taira, הפקידו כספים בחשבון החותם באמצעות הברז, כמתואר ב[קבלת XOR לבדיקות ב-Taira](/he/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira):

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

בהרצות חוזרות ברשת הבדיקות, בנו את הצהרת הכוונה עבור שם דומיין ייחודי, והשתמשו במדיניות הנוכחית של Taira ובתנאי האומדן של נכס העמלה שלה. אל תשתמשו שוב בתוכנית שנוצרה עבור רשת מקומית או עבור Minamoto.

## הקשר לישויות אחרות {#relationship-to-other-entities}

דומיינים מקבצים אובייקטים של ספר החשבונות ומספקים מרחב שמות לנתונים ברמת הדומיין. הגדרת נכס יכולה להשתייך לדומיין, מזהים של NFT ושל RWA מכילים דומיין, ושאילתות יכולות להציג רשימת דומיינים או למצוא אובייקטים ששייכים לדומיין. מזהי חשבון אינם מכילים דומיין, אבל חשבונות יכולים להיות הבעלים של דומיינים ולהחזיק נכסים שההגדרות שלהם נמצאות בדומיינים.

ראו גם:

- [העולם](/he/blockchain/world.md)
- [נכסים](/he/blockchain/assets.md)
- [מטא-נתונים](/he/blockchain/metadata.md)
- [מוסכמות למתן שמות](/he/reference/naming.md)
