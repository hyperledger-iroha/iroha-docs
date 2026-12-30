---
translation_locale: he
translation_source: /blockchain/permissions.md
translation_source_hash: 4060f4595b52a4d95c14f4e0749e6d52d396421a4c56c61a9e6e9b2001aaec75
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# רשיונות {#permissions}

החשבונות זקוקים לטוגנים של רשות עבור פעולות שונות ב-blockchain, לדוגמה, כדי להנפיק או לשרוף נכסים .

יש הבדל בין blockchain ציבורי ופרטי מבחינת רשיונות שניתנו למשתמשים. ב-blockchain ציבורי, לרוב החשבונות יש את אותה קבוצה של רשיונות. ב-blockchain פרטי, רוב החשבונות נחשבים לא מסוגלים לעשות שום דבר מחוץ לרשות שניתנה להם אלא אם כן ניתן אישור רלוונטי במפורש.

הרשאה לבצע פעולה פירושה שלחשבון יש `Permission` מתאים. אפשר להעניק הרשאות ישירות או באמצעות [`Role`](#permission-groups-roles), המקבץ קבוצת הרשאות. הרשאות מוענקות בהוראת `Grant`. הרשאות ותפקידים אינם פגים; הסירו אותם בהוראת `Revoke`.

## סימני רשות {#permission-tokens}

סימני הרשיון הם אובייקטים מקובלים מוגדרים על ידי המבצע הפעיל. חלק מהסימנים הם גלובליים, כגון `CanManagePeers`, ואחרים קבועים לאובייקט ספרים ספציפי, כמו חשבון, נכס, הגדרה של נכס, דומיין, NFT, תפקיד או תפעול.

הנה כמה דוגמאות של פרמטרים המשמשים עבור סימני רשיונות שונים:

- סימן שמספק רשות לשינוי מטא נתונים לחשבון מסוים יש שדה `account`:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- סימן שמספק רשות להעביר נכסים להגדרה מסוימת של נכסים יש שדה `asset_definition`:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- סימן גלובלי כמו `CanManagePeers` אינו כולל שדות:

  ```json
  {}
  ```

### סימני אישור מראש {#pre-configured-permission-tokens}

אתה יכול למצוא את רשימת סימני הרשות המוגדרים מראש בפרק [Reference](/he/reference/permissions).

## קבוצות רשיונות (פקידים) {#permission-groups-roles}

קבוצה של רשיונות נקראת תפקיד. בדומה לתצוגות רשיונות, ניתן להעניק תפקידים באמצעות ההוראה `Grant` ולקחת אותם בחזרה באמצעות ההוראות `Revoke`.

לפני שניתן תפקיד לחשבון, התפקיד צריך להיות רשום קודם כל.

תפקידים הם שימושיים כאשר מספר חשבונות צריכים לקבל את אותה קבוצה של רשיונות. לרשום את התפקיד פעם אחת, להעניק רשיונות לתפקיד, ולאחר מכן להעניק או לבטל את התפקיד עבור חשבונות בודדים .

### רשום תפקיד חדש {#register-a-new-role}

נרשום תפקיד חדש. הענקתו לחשבון אחר תיתן לאותו חשבון גישה ל[מטא־נתונים](/he/blockchain/metadata.md) בחשבון של Mouse.

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### תן תפקיד. {#grant-a-role}

אחרי שהפקיד רשום, Mouse יכול להעניק אותו ל-Alice:

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```

## מדדני אישור {#permission-validators}

הרשאות קיימות כדי שרק חשבונות שמחזיקים באסימון ההרשאה הנדרש יוכלו לבצע פעולה מוגנת. המבצע המוגדר כברירת מחדל בודק הרשאות במהלך ביצוע עסקאות והוראות ובמהלך אימות שאילתות.

ממשק המאמת המוגדר כברירת מחדל מקובץ לפי תחומים בספר החשבונות:

- ניהול צמתים
- תחומים וחשבות
- נכסים, NFTs, ושכרות
- טריגרים
- תפקידים וזכויות
- מנוע הביצוע/סביבת הריצה, הוכחות, גשרים ומודולים של SORA Nexus

רשימת הסימנים המדויקת נתמכת במקור ב [תייחסות סימני הרשות ](/he/reference/permissions.md).

### בדיקות זמן ההפעלה {#runtime-validators}

בדיקות רשיונות מבוקשות על ידי המבצע הפעיל. המבצע המקובל מספק את אישורני הרשיונות המובנים והגדרות של הסימן, ורשת יכולה לשנות מדיניות על-ידי עדכון למבצע שהיא משתמשת בו.

המבצע מתיר פעולה או דוחה אותה עם סיבת `ValidationFail`. הוראה שנדחתה גורמת לדחיית העסקה שלה, ושאילתה שנדחתה מחזירה את השגיאה למתקשר.

הבעלים של הגדרת הנכס יכול להסמיך את מחלקת השכר להטביע יחידות עבור נמען אחד. ודאו שבקשה להטבעה עבור נמען אחר נדחית ובדקו אם ניתנו הרשאות רחבות יותר דרך תפקידים. אם הכלל מחייב גם את הבעלים לקבל אישור, יש להחיל את המדיניות של מנגנון הביצוע על כל מסלולי ההטבעה.

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## שאילתות תומכות {#supported-queries}

ניתן לבקש סימני רשות ותפקידים.

שאילתות לתפקידים:

- [`FindRoles`](/he/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/he/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/he/reference/queries.md#accounts-and-permissions)

שאילתות עבור סימני רשיון:

- [`FindPermissionsByAccountId`](/he/reference/queries.md#accounts-and-permissions)
