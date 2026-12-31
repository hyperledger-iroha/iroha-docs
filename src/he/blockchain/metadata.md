---
translation_locale: he
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# מטא-נתונים {#metadata}

מטא-נתונים הם מפת מפתח-ערך מבוקרת שמצורפת לאובייקטים של ספר החשבונות. המפתחות הם ערכי `Name`, והערכים הם מטעני JSON (`Json`).

האובייקטים האלה יכולים לשאת מטא-נתונים:

- דומיינים
- חשבונות
- יתרות של נכסים
- הגדרות נכסים
- NFT
- RWA
- טריגרים
- עסקאות

השתמשו במטא-נתונים לשדות תיאור או אינדוקס קטנים ששייכים למצב ספר החשבונות. מטענים גדולים יש לאחסן מחוץ ל-WSV ולהפנות אליהם באמצעות תקציר, URI או נתיב SoraFS.

להנחיות לבחירה בין מטא-נתונים, נכסים, NFT, RWA ואחסון מחוץ לשרשרת, ראו [מטא-נתונים ובחירת האחסון בספר החשבונות](/he/guide/configure/metadata-and-store-assets.md).

## ניסוי ב-Taira {#try-it-on-taira}

מטא-נתונים גלויים בקריאות רגילות של משאבים. הפקודה הזאת מציגה את הגדרות הנכסים ב-Taira שיש להן כעת מטא-נתונים:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

השתמשו באותו דפוס לדומיינים ולחשבונות:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

התייחסו לפלט ריק כאל תוצאה תקינה. פירושו שהעמוד הנוכחי של אובייקטי Taira אינו נושא מטא-נתונים, לא שנקודת הקצה נכשלה.

## עדכון מטא-נתונים {#updating-metadata}

משנים מטא-נתונים באמצעות ההוראות המיוחדות של Iroha:

- [`SetKeyValue`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue) מוסיפה או מחליפה מפתח
- [`RemoveKeyValue`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue) מסירה מפתח

שתיהן פועלות על דומיינים, חשבונות, הגדרות נכסים, NFT, RWA וטריגרים. ליתרת נכס יש זוג הוראות משלה, `SetAssetKeyValue` ו-`RemoveAssetKeyValue`. המטא-נתונים של עסקה הם חלק מהעסקה החתומה, ואי אפשר לשנות אותם אחר כך.

ערכי מטא-נתונים בעסקה יכולים להיות מקוננים עד עומק של 8 רמות כברירת מחדל. הפרמטר בשרשרת `max_metadata_depth` קובע את המגבלה. חלק ממפתחות החשבון שמורים לספר החשבונות עצמו, כגון המפתח ששומר את בקרות העברת הנכסים, וכתיבה אליהם נדחית.

לחשבון החותם ששולח את העסקה חייבת להיות ההרשאה שרכיב האימות הפעיל של סביבת הריצה דורש. להרשאות ברירת המחדל, ראו [אסימוני הרשאה](/he/reference/permissions.md).

השתמשו בחשבון בדיקה בעל יתרה מספקת ובמפתח חדש למטא־נתונים. כתיבה מחליפה את הערך הקודם. בדקו את הרשאות הקריאה בנפרד מההרשאה לשנות מטא־נתונים. הריצו כל דוגמה בנפרד והעבירו מפתחות חתימה רק בזמן הריצה.

```bash
printf '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

חותמים רשומים יכולים לקרוא את המטא־נתונים שלהם באמצעות `FindAccountById`. ההרשאה `CanReadAccountData` מאפשרת לקרוא את כל המפתחות והערכים של המטא־נתונים בחשבון מסוים. ההרשאה `CanReadAllLedgerData` חלה על כל החשבונות. מנגנון ביצוע מותאם אישית יכול להטיל מגבלות נוספות על הקריאה. במנגנון ברירת המחדל, העברת שדות מהחשבון שלך לחשבון אחר מחייבת הרשאת `CanModifyAccountMetadata` בחשבון היעד.

דוגמת הקוד ב־Rust מעבירה שני שדות בין שני חשבונות שונים בעסקה אחת. הקריאה הקודמת היא פעולה נפרדת, וההעברה עלולה לדרוס ערכים קיימים בחשבון היעד. אם ייתכנו כתיבות במקביל, ודאו בזמן הביצוע שהערכים תואמים לצפוי. הדוגמה משתמשת ב־[`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## לאיזה אובייקט שייך שדה {#which-object-owns-a-field}

שדה מטא-נתונים שייך לאובייקט אחד. האובייקט קובע מי יכול לשנות את השדה, מי יכול לקרוא אותו ומה קורה לו בהמשך:

| היכן לשים את השדה | כשהוא מתאר | מי יכול לשנות אותו |
| --- | --- | --- |
| חשבון | לקוח אחד או מערכת אחת | החשבון עצמו, או מי שמחזיק ב-`CanModifyAccountMetadata` עבורו |
| הגדרת נכס | מטבע או אסימון בכללותו, עבור כל המחזיקים | הבעלים של ההגדרה, או מי שמחזיק ב-`CanModifyAssetDefinitionMetadata` |
| יתרת נכס | היתרה של נכס אחד בחשבון אחד | החשבון שמחזיק ביתרה, הבעלים של ההגדרה, או מי שמחזיק ב-`CanModifyAssetMetadata` או ב-`CanModifyAssetMetadataWithDefinition` |
| דומיין | ארגון או מרחב שמות | הבעלים של הדומיין, או מי שמחזיק ב-`CanModifyDomainMetadata` |
| NFT | פריט ייחודי אחד. השדות עוברים עם הפריט כשהוא מקבל בעלים חדש | הבעלים של הדומיין של ה-NFT, או מי שמחזיק ב-`CanModifyNftMetadata`. בעלות על ה-NFT לבדה אינה מאפשרת לשנות אותו |
| עסקה | בקשה אחת. איש אינו יכול לשנות אותה אחר כך | החותם, לפני החתימה |

לדוגמה, מקומה של דרגת הנאמנות של לקוח הוא בחשבון של הלקוח. מקומה של האחריות לשעון הוא ב-NFT של השעון, כי הבעלים הבא צריך אותה.

אין סוג נכס ששומר נתוני מפתח-ערך. אם אתם מחפשים "מאגר" שכמה חשבונות חולקים, השתמשו במטא-נתונים של דומיין או של NFT, או במצב של [חוזה](/he/blockchain/smart-contracts.md). ראו [מטא-נתונים ובחירת האחסון בספר החשבונות](/he/guide/configure/metadata-and-store-assets.md).

## שינוי מטא-נתונים מתוך חוזה {#change-metadata-from-a-contract}

חוזה משנה מטא-נתונים באמצעות `ledger::account::set_metadata` ו-`ledger::nft::set_metadata`. החוזה הזה שומר את דרגת הנאמנות של לקוחות:

<<< @/public/examples/contracts/labels.ko{kotodama}

נחוצות שתי הרשאות. אם אחת מהן חסרה, הקריאה נכשלת ודבר אינו משתנה:

- **למי שקורא לחוזה.** הבעלים של החוזה מעניק את `Editor` לכל חשבון שרשאי לשנות דרגה. גם החשבון של הבעלים עצמו צריך את ההענקה הזאת.
- **לחוזה.** חוזה פועל בשם החשבון שלו עצמו, ולא בשם מי שקורא לו. לכן כל לקוח מעניק לחשבון של החוזה את `CanModifyAccountMetadata` עבור החשבון של הלקוח עצמו.

בחרו בין שינוי אחד לשינויים רבים:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| חשבונות בקריאה אחת | 1 | עד 16 |
| אם חשבון אחד נכשל | הקריאות האחרות אינן מושפעות | אף חשבון אינו משתנה |
| עסקאות ועמלות | אחת לכל חשבון | אחת לכל הרשימה, עם יותר גז |
| מתי להשתמש | לשינויים שאינם תלויים זה בזה | לשינויים שחייבים להתבצע יחד |

לרשימה ב-Kotodama יש אורך מרבי קבוע, והגדול ביותר האפשרי הוא 64. ליותר חשבונות, שלחו כמה קריאות ותעדו אילו מהן הושלמו.

`json { level: level }` שומר מספר שלם כמחרוזת עשרונית, כגון `{"level":"2"}`. `get_int` קורא רק את הצורה הזאת. אם תוכנת לקוח כותבת את מספר ה-JSON `2`, החוזה נעצר עם שגיאת פענוח. כתבו מספרים שלמים כמחרוזות בכל תוכנת לקוח.

## קלט JSON ל-CLI {#json-input-for-the-cli}

`meta set` קוראת את הערך מהקלט הסטנדרטי ומקבלת אותו רק כ-JSON קנוני:

- מפתחות האובייקט מסודרים בסדר אלפביתי
- אין רווחים או מעברי שורה בין החלקים
- אין מעבר שורה אחרי הערך

אחרת הפקודה נעצרת עם `Json payload is valid but not in canonical lexical form`. השתמשו ב-`printf` במקום ב-`echo`, מפני ש-`echo` מוסיפה מעבר שורה. `jq -cSj .` ממירה את רוב קובצי JSON הקיימים:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

אותו כלל חל על ה-`payload` של הרשאה. ב-JSON שמסביבו מותרים רווחים ומעברי שורה.

## אירועים {#events}

כשמטא-נתונים משתנים, נפלטים אירועי נתונים. מטען האירוע הגנרי הוא `MetadataChanged<Id>`:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

האירוע הוא `MetadataInserted` כשמוסיפים מפתח או מחליפים אותו, ו-`MetadataRemoved` כשמוחקים אותו.

השתמשו ב[מסנני אירועי נתונים](/he/blockchain/filters.md#data-event-filters) כדי להירשם רק לאירועי מטא-נתונים של סוג הישות או של מזהה האובייקט שחשובים לשילוב שלכם.

## שאילתות {#queries}

מטא-נתונים מוחזרים כחלק מהאובייקט שעליו רצה השאילתה. לדוגמה, השתמשו ב-[`FindAccountById`](/he/reference/queries.md#accounts-and-permissions), ב-[`FindDomainById`](/he/reference/queries.md#domains-and-peers) או ב-[`FindAssetDefinitionById`](/he/reference/queries.md#assets-nfts-and-rwas). השתמשו ב-[`FindNfts`](/he/reference/queries.md#assets-nfts-and-rwas) או ב-[`FindNftsByAccountId`](/he/reference/queries.md#assets-nfts-and-rwas) עבור NFT, וב-[`FindRwas`](/he/reference/queries.md#assets-nfts-and-rwas) עבור מנות RWA. לאחר מכן קראו את שדה המטא-נתונים של האובייקט. תגובות של שאילתות NFT חושפות את מפת `content` של ה-NFT כמטא-נתונים של הרשומה.

מפתחות של מטא-נתונים הם חלק ממצב ספר החשבונות. לכן שמרו על יציבותם, והימנעו מקידוד של שינויי גרסה תכופים של היישום בשם המפתח כשערך JSON יכול לשאת את הגרסה הזאת במפורש.
