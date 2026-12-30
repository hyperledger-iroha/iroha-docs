---
translation_locale: he
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# הרשאות {#permissions}

חשבונות זקוקים לאסימוני הרשאה עבור פעולות שונות בבלוקצ'יין, למשל כדי להנפיק או לשרוף נכסים.

יש הבדל בין בלוקצ'יין ציבורי לבלוקצ'יין פרטי בהרשאות שמוענקות למשתמשים. בבלוקצ'יין ציבורי, לרוב החשבונות יש אותה קבוצת הרשאות. בבלוקצ'יין פרטי ההנחה היא שרוב החשבונות אינם יכולים לעשות דבר מחוץ לסמכות שהוענקה להם, אלא אם הוענקה להם במפורש ההרשאה המתאימה.

כשיש לחשבון הרשאה לעשות משהו, פירוש הדבר שיש לו `Permission` מתאימה. אפשר להעניק הרשאות ישירות או דרך [`Role`](#permission-groups-roles), שמקבץ קבוצת הרשאות. מעניקים הרשאות באמצעות ההוראה `Grant`. הרשאות ותפקידים אינם פוקעים; הסירו אותם באמצעות ההוראה `Revoke`.

## אסימוני הרשאה {#permission-tokens}

אסימוני הרשאה הם אובייקטים עם טיפוסים שרכיב הביצוע הפעיל מגדיר. חלק מהאסימונים גלובליים, כגון `CanManagePeers`, ואחרים מוגבלים לאובייקט מסוים בספר החשבונות, כגון חשבון, נכס, הגדרת נכס, דומיין, NFT, תפקיד או טריגר.

לאסימון יש `name` ו-`payload`. המטען נושא את הפרמטרים. הנה כמה דוגמאות למטענים של אסימוני הרשאה שונים:

- אסימון שמעניק הרשאה לשנות מטא-נתונים של חשבון מסוים נושא שדה `account`:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- אסימון שמעניק הרשאה להעביר נכסים של הגדרת נכס מסוימת נושא שדה `asset_definition`:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- לאסימון גלובלי כגון `CanManagePeers` אין שדות, ולכן המטען שלו הוא `null`:

  ```json
  null
  ```

כל אסימון חל רק על האובייקט המדויק שהוא נוקב בשמו. אסימון להגדרת נכס אחת אינו מכסה הגדרה אחרת.

### אסימוני הרשאה מוגדרים מראש {#pre-configured-permission-tokens}

רשימת אסימוני ההרשאה המוגדרים מראש נמצאת בפרק [חומר עזר](/he/reference/permissions).

### מי יכול להעניק הרשאה {#who-can-grant-a-permission}

אפשר להעניק הרשאה בשני מקרים:

- האובייקט שהאסימון נוקב בשמו נמצא בבעלותכם. למשל, הבעלים של הגדרת נכס יכול לאפשר לחשבון אחר להנפיק את הנכס, והבעלים של חשבון יכול לאפשר לחשבון אחר לשנות את המטא-נתונים שלו.
- אתם כבר מחזיקים באותו אסימון. את רוב האסימונים אפשר להעביר הלאה כך.

חלק מהאסימונים מחמירים יותר. הסכמה לסליקה, למשל, יכולה לבוא רק מהבעלים של היתרה. את האסימונים החזקים ביותר, כגון `CanManagePeers`, `CanManageRoles` ו-`CanUpgradeExecutor`, אפשר להעניק רק בבלוק הבראשית. [חומר העזר](/he/reference/permissions.md#who-can-grant-a-token) מפרט את החריגים האלה.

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

## קבוצות הרשאות (תפקידים) {#permission-groups-roles}

קבוצה של הרשאות נקראת **תפקיד**. בדומה לאסימוני הרשאה, אפשר להעניק תפקידים באמצעות ההוראה `Grant` ולשלול אותם באמצעות ההוראה `Revoke`.

לפני שמעניקים תפקיד לחשבון, צריך לרשום את התפקיד.

תפקידים שימושיים כשכמה חשבונות צריכים לקבל אותה קבוצת הרשאות. רשמו את התפקיד פעם אחת, העניקו לו הרשאות, ואז העניקו או שללו את התפקיד לחשבונות בודדים.

הכללים האלה חלים על תפקידים:

| פעולה | מה החותם צריך |
| --- | --- |
| רישום תפקיד | `CanManageRoles`, והזכות להעניק כל הרשאה שבתפקיד |
| ביטול רישום של תפקיד | `CanManageRoles` |
| הענקה או שלילה של תפקיד | התפקיד עצמו, והזכות להעניק כל הרשאה שבו |
| הוספה או הסרה של הרשאה בתפקיד | התפקיד עצמו, והזכות להעניק את ההרשאה הזאת |

### רישום תפקיד חדש {#register-a-new-role}

נרשום תפקיד חדש שכאשר יוענק, יאפשר לחשבון אחר גישה ל[מטא-נתונים](/he/blockchain/metadata.md) שבחשבון של Mouse. Mouse מחזיק ב-`CanManageRoles` וחותם על ההוראה. הארגומנט השני של `Role::new` הוא החשבון הראשון שיקבל את התפקיד:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### הענקת תפקיד {#grant-a-role}

אחרי שהתפקיד רשום, Mouse יכול להעניק אותו ל-Alice:

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

בשתי הדוגמאות, `client` הוא `Client` של ה-SDK של Rust שמוגדר עם החשבון של Mouse. [המדריך ל-Rust](/he/guide/tutorials/rust.md) מראה איך ליצור אותו.

## רכיבים לאימות הרשאות {#permission-validators}

הרשאות קיימות כדי שרק חשבונות עם אסימון ההרשאה הנדרש יוכלו לבצע פעולה מוגנת. רכיב הביצוע של ברירת המחדל בודק הרשאות לפני שהוא מריץ הוראה או שאילתה.

אסימוני ברירת המחדל מקובצים לפי תחום בספר החשבונות:

- ניהול עמיתים
- דומיינים וחשבונות
- נכסים, NFT ונאמנויות
- טריגרים
- תפקידים והרשאות
- מנוע הביצוע/סביבת הריצה, הוכחות, גשרים ומודולים של SORA Nexus

רשימת האסימונים המדויקת נגזרת מקוד המקור ומופיעה ב[חומר העזר על אסימוני הרשאה](/he/reference/permissions.md).

### רכיבי האימות של סביבת הריצה {#runtime-validators}

רכיב הביצוע הפעיל אוכף את בדיקות ההרשאה. רכיב הביצוע של ברירת המחדל מספק את רכיבי האימות ואת הגדרות האסימונים המובנים, ורשת יכולה לשנות את המדיניות על ידי שדרוג רכיב הביצוע שלה.

רכיב הביצוע מאפשר פעולה או דוחה אותה עם סיבה. אם הוראה אחת בעסקה נדחית, העסקה כולה נדחית ואף אחד מהשינויים שלה אינו חל.

רכיב הביצוע של ברירת המחדל מקבל רק את ההוראות שהוא מכיר. [חומר העזר להוראות](/he/reference/instructions.md#availability) מראה אילו הוראות צריכות רכיב ביצוע אחר.

הדף [רכיב הביצוע ומדיניות ההרשאות](/he/blockchain/executor.md) מסביר מתי די בהענקת הרשאה, מתי צריך רכיב ביצוע חדש ואיך סוקרים את השינוי.

## שאילתות נתמכות {#supported-queries}

אפשר להריץ שאילתות על אסימוני הרשאה ועל תפקידים.

שאילתות על תפקידים:

- [`FindRoles`](/he/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/he/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/he/reference/queries.md#accounts-and-permissions)

שאילתות על אסימוני הרשאה:

- [`FindPermissionsByAccountId`](/he/reference/queries.md#accounts-and-permissions)
