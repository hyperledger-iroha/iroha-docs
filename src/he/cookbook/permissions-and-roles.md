---
translation_locale: he
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# הרשאות ותפקידים {#permissions-and-roles}

## תוצאה {#outcome}

אפשרו לחשבון שני לעדכן את המטא-נתונים של החשבון שלכם, ולא שום דבר אחר. תעניקו הרשאה אחת מוגבלת בתחומה באופן ישיר, תוכיחו את הכתיבה בידי מיופה הכוח ותשללו את ההרשאה. אחר כך תכניסו את אותה הרשאה לתפקיד שאפשר לעשות בו שימוש חוזר.

## דרישות מוקדמות {#prerequisites}

- רשת מקומית שנוצרה לפי [הפעלת Iroha](/he/get-started/launch-iroha.md), עם `./localnet/client.toml`, והקבצים הבינאריים `iroha` ו-`kagami`.
- `jq`.
- לשלבי התפקיד, חותם שמחזיק ב-`CanManageRoles`. בלוק הבראשית מעניק את ההרשאה הזאת; רשת מקומית שנוצרה בכלי אינה כוללת את ההענקה. ראו [תצורת בלוק הבראשית](/he/guide/configure/genesis.md).

החשבון שאתם משתפים הוא חשבון הלקוח של הרשת. צרו את מיופה הכוח ושלחו לו מעט XOR לעמלות. ההעברה גם רושמת את החשבון:

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## שלבים {#steps}

### 1. הענקת הרשאה שמוגבלת לחשבון אחד {#_1-grant-a-permission-scoped-to-one-account}

אסימוני הרשאה הם אובייקטי JSON עם טיפוסים. שמרו את החשבון בתוך `payload` כמזהה I105; כינוי אינו תקף בשדה הקפדני הזה.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

חשבון שולט במטא-נתונים של עצמו, ולכן הוא יכול לתת את ההרשאה הזאת לחשבון אחר בלי שום מנהל מערכת.

### 2. שימוש בהרשאה שהוענקה {#_2-exercise-the-delegated-permission}

השתמשו לכתיבה בחותם של החשבון שקיבל את ההרשאה וביתרת העמלה שלו. ערכי JSON נקראים מהקלט הסטנדרטי.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. הכנסת ההרשאה לתפקיד {#_3-put-the-permission-in-a-role}

תפקיד הוא קבוצת הרשאות בעלת שם. השתמשו בו כשכמה חשבונות זקוקים לאותה גישה. החותם זקוק ל-`CanManageRoles`. `ledger role register` יוצרת תפקיד ריק ומקצה אותו לחותם; הפקודות הבאות מוסיפות את ההרשאה ומקצות את התפקיד למיופה הכוח:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

אותו מודל זמין ללקוחות Rust. כאן `client` הוא `iroha::blocking::Client` שחותם בתור `registrar_account`, שנעשה הבעלים הראשון של התפקיד בדיוק כמו בתהליך של ה-CLI. שלושת משתני החשבון הם כבר ערכי `AccountId` מנותחים:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. שלילת הגישה {#_4-revoke-the-access}

תוקפם של הרשאות ותפקידים אינו פג. שללו אותם כשהגישה כבר אינה נחוצה:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

דלגו על הפקודה השנייה אם לא יצרתם את התפקיד.

## אימות {#verify}

אחרי שלב 2, קראו את ההרשאה ואת הערך המדויק שמיופה הכוח כתב:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

רשימת ההרשאות חייבת להכיל את `CanModifyAccountMetadata` שמוגבלת ל-`TARGET_ACCOUNT`, וקריאת המטא-נתונים חייבת להחזיר `"delegated"`.

אחרי שלב 3, קראו את שני צידי ההקצאה:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

אחרי שלב 4, חזרו על הכתיבה משלב 2. הרשת חייבת לדחות אותה.

## פתרון בעיות {#troubleshooting}

- `Can't register role` פירושו שלחותם אין `CanManageRoles`. אל תחליפו את ההרשאה המוגבלת בהרשאה רחבה יותר; בקשו את ההענקה ממפעיל הרשת.
- שגיאה שנוקבת בשם של הרשאה בזמן שאתם מעניקים אותה פירושה שהחותם אינו שולט באובייקט שבמטען שלה. רק חשבון היעד, או חשבון שכבר מחזיק בהרשאה, יכול להעביר אותה הלאה.
- שגיאת ניתוח של המטען פירושה בדרך כלל ש-`account` הוצב לצד `payload`, שנמסר כינוי במקום מזהה I105, או שערך ה-JSON הוקף במרכאות פעמיים.
- דחייה בגלל עמלה שייכת לחותם ששולח את אותו שלב. הפקידו כספים בנפרד בחשבון המנהל ובחשבון של מיופה הכוח.
- קריאת התפקידים או ההרשאות של חשבון אחר דורשת את `CanReadAccountData` עבור אותו חשבון, או את `CanReadAllLedgerData`.
- לניקוי, הריצו את `account role revoke`, לאחר מכן את `ledger role permission revoke`, ולבסוף את `ledger role unregister`; כל אחת מהן היא פעולת כתיבה נפרדת וחייבת לכלול `--fee-payer authority`.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [בדיקות אינטגרציה של תפקידים בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [בדיקות אינטגרציה של הרשאות בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [מודל הנתונים של ההרשאות המובנות בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [הרשאות ותפקידים](/he/blockchain/permissions.md)
- [חומר עזר על אסימוני הרשאה](/he/reference/permissions.md)
- [מטא-נתונים](./metadata.md)
