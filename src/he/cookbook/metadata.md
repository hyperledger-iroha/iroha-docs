---
translation_locale: he
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# מטא-נתונים {#metadata}

## תוצאה {#outcome}

קראו מטא-נתונים ב-Taira, הגדירו ואמתו ערך מטא-נתונים אחד של חשבון בעסקה שמשלמת עמלה במפורש, והסירו שוב את הערך. מטא-נתונים הם מפה קטנה של ערכי JSON שנשמרת בחשבון, בדומיין, בהגדרת נכס, ב-NFT או בטריגר.

## דרישות מוקדמות {#prerequisites}

- `curl`, `jq`, Python 3.11 ואילך וה-CLI הנוכחי `iroha`.
- קובץ `taira.client.toml` של חשבון שיש בו יתרה, מתוך [התחברות ל-Taira](./connect-to-taira.md).
- סמכות על המטא-נתונים של חשבון היעד. הדוגמה פונה לחשבון החותם שבתצורה עצמו; חשבון אחר דורש הרשאה מדויקת.

## שלבים {#steps}

### 1. קריאת מטא-נתונים בלי חותם {#_1-read-metadata-without-a-signer}

מטא-נתונים הם מיפוי בדוק מ-`Name` ל-JSON. מיפויים ריקים ופלט מסונן ריק הם תוצאות תקינות.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

השתמשו במטא-נתונים לשדות קטנים של תיאור או אינדוקס. שמרו מטענים גדולים מחוץ לספר החשבונות, ואחסנו במקומם תקציר, URI או הפניה ל-SoraFS.

### 2. גזירת חשבון היעד {#_2-derive-the-target-account}

קראו מתצורת Taira רק את המפתח הציבורי והמירו אותו לצורת I105 הקנונית בלי דומיין.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. הגדרת ערך JSON אחד {#_3-set-one-json-value}

ה-JSON שנקרא מן הקלט הסטנדרטי נעשה הערך `cookbook_profile` של החשבון. הוא חייב להיות [JSON קנוני](/he/blockchain/metadata.md#json-input-for-the-cli): מפתחות ממוינים, בלי רווחים ובלי מעבר שורה בסוף. האפשרות הגלובלית `--metadata <PATH>` שונה: היא מצרפת מפה לעסקה עצמה, לא לחשבון.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

ה־CLI מקבל הצעת עמלה מדויקת, בנכס העמלה של Taira, לפני החתימה, ולאחר מכן מגיש וממתין לסופיות Applied לפני שהוא חוזר.

::: warning גבול ההרשאה

רכיב הביצוע של הרשת מחליט מי רשאי לשנות כל אובייקט. עדכון של חשבון אחר דורש בדרך כלל את `CanModifyAccountMetadata`; לדומיינים, להגדרות נכסים, ל-NFT ולטריגרים יש הרשאות מטא-נתונים משלהם, לפי היעד. כדי לתרגל באופן מקומי, הריצו את אותן פקודות עם `./localnet/client.toml` ועם מזהה I105 הקנוני של אותו חשבון.

:::

### 4. הסרת המפתח {#_4-remove-the-key}

קראו קודם את הערך שאושר סופית, ואז שלחו עסקת הסרה נפרדת.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

ביישומי Python, פונקציות הבנייה התואמות עם טיפוסים הן `Instruction.set_account_key_value` ו-`Instruction.remove_account_key_value`; שלחו אותן באמצעות כלי העזר הממתין מתוך [המדריך המעשי ל-Python](/he/guide/tutorials/python.md#shared-setup).

## אימות {#verify}

אחרי עסקת ההגדרה, `meta get` חייבת להחזיר את האובייקט עם `version: 1`. אחרי ההסרה, חיפוש ישיר כבר לא אמור להחזיר ערך:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

הקריאה הנפרדת של החשבון מבחינה בין מפתח מטא-נתונים חסר לבין כשל ברשת או בחשבון. קוד בסביבת ייצור צריך גם לאמת את ערך ה-JSON המלא אחרי ההגדרה שלו.

## פתרון בעיות {#troubleshooting}

- הקלט הסטנדרטי חייב להכיל ערך JSON תקין אחד. מחרוזות זקוקות למרכאות של JSON; אובייקטים ומערכים חייבים להיות בנויים כהלכה.
- מפתחות מטא-נתונים הם ערכי `Name`, והם תלויי רישיות אחרי הניתוח. שמרו על אוצר מפתחות יציב, ואל תיצרו מפתחות עם מספר גרסה לכל שינוי בסכמה.
- `--metadata` הוא מטא-נתונים של העסקה; הוא אינו קובע מטא-נתונים של אובייקט בספר החשבונות. לכך השתמשו בפקודת המשנה `meta set` של הישות.
- ערך ישן מיד אחרי כתיבה יכול לנבוע מכך שהקריאה הגיעה לצומת שמפגר בבלוק אחד. נסו שוב את השאילתה לפני שאתם שולחים מחדש.
- דחייה בגלל הרשאות מזהה את אובייקט היעד ואת גבול הסמכות. תרגלו באופן מקומי או בקשו את האסימון המדויק; אל תעבירו נתונים פרטיים של היישום לשדה מטא-נתונים ציבורי כדי לעקוף בקרת גישה.
- לעולם אל תאחסנו במטא-נתונים מפתחות פרטיים, מזהים אישיים גולמיים, אסימוני גישה או מסמכים גדולים.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [בדיקות אינטגרציה של שאילתות מטא-נתונים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [פונקציות הבנייה לעסקאות של ה-SDK של Python בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [מטא-נתונים](/he/blockchain/metadata.md)
- [מטא-נתונים ובחירת האחסון בספר החשבונות](/he/guide/configure/metadata-and-store-assets.md)
- [חומר עזר על הוראות](/he/reference/instructions.md)
- [אסימוני הרשאה](/he/reference/permissions.md)
