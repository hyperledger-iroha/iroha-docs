---
translation_locale: he
translation_source: /cookbook/fungible-assets.md
translation_source_hash: d881427c381f087e11c71aa4b28a30b9c7c3671903b5e7edacf4ade308d17f60
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# נכסים חליפיים {#fungible-assets}

## התוצאה {#outcome}

צרו אסימון משלכם. בדקו הגדרות נכסים חיות ב-Taira, ואז רשמו, הנפיקו, העבירו ושרפו נכס ברשת מקומית שנוצרה בכלי, ובדקו את היתרות. המתכון משתמש במזהים קנוניים של הגדרות נכסים ב-Base58 בלי קידומת, בכינויים שכוללים דומיין, במזהי חשבון I105 ללא דומיין ובתשלום עמלה מפורש.

## דרישות מוקדמות {#prerequisites}

- `curl`, `jq`, Node.js 24 והקבצים הבינאריים הנוכחיים `iroha`, `kagami` ו-`musubi`.
- גישה לקריאה בלבד ל-Taira.
- להדגמת הכתיבה, רשת מקומית שנוצרה בכלי לפי [הפעלת Iroha](/he/get-started/launch-iroha.md), עם `./localnet/client.toml` ועם Torii ב-`http://127.0.0.1:8080`.

## שלבים {#steps}

### 1. בחינת הגדרות ב-Taira בלי חותם {#_1-inspect-taira-definitions-without-a-signer}

הגדרות נכסים כוללות מזהה Base58 אטום, שם תצוגה, אפשרות הנפקה, דיוק מספרי, כינוי אופציונלי, בעלים וכמות כוללת. היתרה עצמה כוללת גם את החשבון שמחזיק בה ואת היקף מרחב הנתונים, אם הוגדר.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

הריצו את צורת ה-JavaScript באמצעות `node taira-assets.mjs`. מזהי נכסים ציבוריים הם ערכי Base58 בלבד; ערך קריא כגון `cookbook_credit#docs.universal` הוא כינוי שמפוענח לאחד המזהים האלה.

### 2. הכנת החשבון החותם והיעד המקומיים {#_2-prepare-the-local-authority-and-destination}

כל הגדרת נכס שייכת לדומיין שבבעלות היוצר שלה. השיגו דומיין לחשבון הלקוח המקומי:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

גזרו את מזהה החשבון של הלקוח מן המפתח הציבורי שלו, ואז צרו חשבון שני שיקבל את הנכס. שום מפתח פרטי אינו מודפס.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

אם כבר הרצתם מתכון אחר ברשת הזאת, דלגו על הפקודות `musubi`, `kagami` ו-`account register` והגדירו רק את המשתנים.

### 3. רישום הגדרה מספרית {#_3-register-a-numeric-definition}

כינוי כגון `cookbook_credit#docs.universal` מאפשר לאנשים להשתמש בשם קריא במקום במזהה ה-Base58. הבעלים של דומיין יכול להעניק לעצמו את ההרשאה לנהל כינויי נכסים באותו דומיין:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

ה-CLI מקבל את ה-`payload` רק בתור [JSON קנוני](/he/blockchain/metadata.md#json-input-for-the-cli), בלי רווחים.

רשמו את ההגדרה. סולם `2` מאפשר שתי ספרות אחרי הנקודה; כשמשמיטים את `--mint-once` נשארת מדיניות ברירת המחדל `Infinitely`.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

המזהה הוא דוגמה לרשת פרטית. הגדרה ב-Taira זקוקה למזהה משלה ולדומיין שהחשבון שלכם חוכר שם. ב-Rust, `AssetDefinitionId::derive_from_components(domain, name)` גוזרת מזהה תקין מן הדומיין ומשם הנכס שלכם.

### 4. הנפקה, העברה ושריפה {#_4-mint-transfer-and-burn}

כל פקודות הכתיבה בוחרות במפורש בחשבון החותם כמשלם העמלה. ה-CLI מחשב אומדן לעסקה המדויקת לפני החתימה, וממתין כברירת מחדל.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

אחרי השריפה, צפו ליתרת מקור של `64.50`, ליתרת יעד של `25.50` ולכמות כוללת של `90.00`.

::: warning גבול ההרשאה

רישום של הגדרה דורש בעלות על הדומיין שלה. הבעלים של הגדרה יכול להנפיק אותה, ויכול לאפשר לחשבון אחר להנפיק באמצעות `CanMintAssetWithDefinition`. העברה ושריפה דורשות סמכות על יתרת המקור.

:::

## אימות {#verify}

קראו את שתי היתרות הממשיות ואחריהן את ההגדרה. השאילתות האלה על המצב שאחרי הפעולה הן קריטריון ההצלחה; קבלת השליחה לבדה אינה כזאת. הפקודה האחרונה מציגה את כל המחזיקים:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

בדיקות ביישום צריכות להשוות ערכים מספריים כמספרים עשרוניים בנקודה קבועה, לא כערכים בינאריים בנקודה צפה, ולוודא גם את מזהה ההגדרה וגם את החשבון.

## פתרון בעיות {#troubleshooting}

- מזהה שמכיל `#` הוא כינוי או ערך של יתרה מסוימת, לא מזהה קנוני של הגדרת נכס. השתמשו בערך Base58 בלבד עם `--definition`, או העבירו כינוי מקושר עם `--definition-alias`.
- שגיאות `Scale` פירושן שלכמות יש יותר ספרות אחרי הנקודה ממה שההגדרה מתירה.
- דחייה של `Mintability` פירושה שמדיניות `Once`, `Not` או `Limited(n)` מיצתה את ההנפקה או אוסרת אותה. אל תשכתבו את ההיסטוריה; השתמשו במדיניות שהשאילתה על ההגדרה מחזירה.
- כברירת מחדל, העברה למזהה חשבון שאינו רשום יוצרת את החשבון. רשת יכולה לכבות זאת, ולכן שלב 2 רושם קודם את היעד.
- `Can't register asset definition` פירושו שהחותם אינו הבעלים של הדומיין שב-`--domain`. שגיאה על `CanManageAssetDefinitionAlias` פירושה שההענקה לניהול הכינוי חסרה.
- דחייה בגלל עמלה קורית לפני שההוראה רצה. בחרו את המשלם ובדקו את יתרת ה-XOR שלו.
- אם ההגדרה המקומית הקבועה כבר קיימת מהרצה קודמת, הפעילו רשת מקומית חדשה שנוצרה בכלי או המשיכו עם המצב הקיים שלה. לעולם אל תציבו מחרוזת אקראית פגומה במקום מזהה Base58.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [בדיקות אינטגרציה של מחזור החיים של נכסים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/asset.rs)
- [דוגמאות Rust לבניית נכסים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [נכסים](/he/blockchain/assets.md)
- [הוראות](/he/blockchain/instructions.md)
- [אסימוני הרשאה](/he/reference/permissions.md)
- [JavaScript ו-TypeScript](/he/guide/tutorials/javascript.md)
