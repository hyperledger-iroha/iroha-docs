---
translation_locale: he
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# מימון עמלות למרחב נתונים פרטי {#sponsor-fees-for-a-private-dataspace}

מימון עמלות מאפשר למשתמשים לשלוח עסקאות בלי להחזיק XOR. המשתמש עדיין חותם על העסקה. סעיף העמלה החתום נוקב בתוכנית מימון, וספר החשבונות גובה את העמלה מהיתרה שהמממן הפקיד בתוכנית הזאת.

תוכנית מימון היא רשומה בשרשרת שנמצאת בבעלות חשבון אחד. יש בה:

1. מהדורה, שהיא קבוצה קבועה של כללים ומגבלות הוצאה
2. כספת, שהיא יתרה שהוקצתה לתוכנית הזאת בלבד
3. משתמשים שצורפו לתוכנית ורשאים לחייב אותה בעמלות

לקוח בוחר תוכנית ומהדורה מדויקות:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

אם המממן אינו יכול לשלם, העסקה נדחית. ספר החשבונות לעולם אינו מחייב את המשתמש במקומו.

בדף הזה מוצגים שני דפוסים נפוצים:

- **כתיבה חינם למשתמשים**: המממן משלם XOR והמשתמש אינו משלם דבר.
- **עמלות באסימון מקומי**: המשתמש משלם למממן באסימון של היישום, והמממן משלם לרשת ב-XOR.

::: warning המימון פועל רק בספר החשבונות הגלובלי
מרחב נתונים פרטי שמפעיל שורש משלו של ספר החשבונות עדיין מחובר ל־SORA Nexus, אבל קובע מטבע עמלה משלו, שקיים רק בתוך אותו מרחב נתונים, ודוחה תוכניות מימון. המשתמשים שלו חייבים להחזיק במטבע הזה.
:::

נסו קודם את המימון ב-Taira או ברשת בדיקות פרטית. מרחב נתונים פרטי חדש הוא שינוי ב־SORA Nexus שמבצעים מפעילים וממשל; תצורת הלקוח אינה יוצרת אותו.

## ערכים לדוגמה {#example-values}

הפקודות שלהלן משתמשות במצייני המיקום האלה:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

השתמשו במזהי חשבון I105 קנוניים, אלא אם בפריסה שלכם יש כינויי חשבון פעילים לאותם חשבונות.

## 1. הכנת מרחב הנתונים {#_1-prepare-the-dataspace}

התחילו מהגדרת הקטלוג והניתוב של מרחב הנתונים הפרטי, שמתוארת ב[התחברות למרחבי הנתונים של SORA Nexus](/he/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). קטע תצורה למפעילים נראה כך:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

נתיב הוא `public` או `restricted`. מזהה מרחב הנתונים נגזר מ-`manifest_hash`. כלל ניתוב תואם לחשבון מדויק אחד, לשם של הוראה, או לשניהם.

רשומה בקטלוג מרחבי הנתונים אינה יוצרת שורש בעל חתימה עצמאית. מרחב נתונים עם שורש משלו נשאר מחובר ל־SORA Nexus, אבל יש לו מטבע עמלות ומדיניות מאושרים משלו; כספות מימון ציבוריות אינן יכולות לאשר עמלות של השורש הפרטי שלו. הגדירו את שורש הביצוע לפני תכנון המימון.

לפני שאתם עוברים לעסקאות של משתמשים, ודאו את אלה:

- הנתיב הפרטי מופיע בתגובת `/status` של הצומת
- תהליך ההצטרפות הפרטי שלכם קולט את חשבונות המשתמשים
- חשבון המממן קיים
- מדיניות העמלות של הרשת נוקבת בחשבון משמורת של המממנים (שלב 5)

## 2. רישום נכסים במרחב הנתונים {#_2-register-assets-in-the-dataspace}

רשמו את הגדרות הנכסים שהמשתמשים יחזיקו במרחב הנתונים הפרטי לפני שאתם משלבים אותן בלוגיקה של היישום. לדפוס של עמלות באסימון מקומי, המדריך משתמש ב-`usage#billing.team`:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

הגדירו קודם את הדומיין ואת חכירת SNS שמרחב השמות של הנכסים שייך להם. צרו עבור `$BILLING_DOMAIN` הצהרת כוונה `AliasSetupPlanRequestV1` שאינה מכילה סודות, ובה המזהה המספרי של מרחב הנתונים `team`, הבעלים הקנוני, תקופת החכירה ותנאי האומדן הנוכחיים:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

אחר כך רשמו את הגדרת הנכס. ה-`--id` הקנוני הוא מזהה הגדרת הנכס ברמת הרשת. בקוד של מרחב הנתונים, מפתחים ומשתמשי קצה צריכים להשתמש בכינוי:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

הנפיקו או העבירו את האסימון המקומי למשתמש במהלך ההצטרפות:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

בדקו את היתרה של המשתמש:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

השתמשו באותו דפוס לנכסי היישום במרחב הנתונים. רשמו הגדרת נכס אחת לכל אסימון, תנו לכל אחת כינוי במרחב הנתונים, והתייחסו לכינוי בקוד ה-SDK במקום לקבע בקוד מזהים קנוניים של הגדרות נכסים.

## 3. רישום כינויים למשתמשים {#_3-register-user-aliases}

חשבונות מזוהים עדיין במזהי חשבון I105 קנוניים. השמות שהמשתמשים רואים הם כינויי חשבון, והכינויים צריכים להיות שמות לא רגישים כגון `alice@team` או `alice@members.team`. אל תשתמשו במספרי טלפון או בכתובות דוא"ל ככינויים. הם שייכים לתהליך המזהים הפרטיים שבסעיף הבא.

הגדרת כינוי משתמשת באותו מתכנן הצהרתי כמו הגדרת דומיין. בקשו מה-SDK או משירות ההצטרפות ליצור הצהרת כוונה `AliasSetupPlanRequestV1` שאינה מכילה סודות, שרשומת כינוי החשבון שבה מכוונת אל `$USER`, בוחרת את התפקיד הראשי, מקבעת את המזהה המספרי של מרחב הנתונים ונושאת את תנאי האומדן הנוכחיים של החכירה. לאחר מכן תכננו אותה והחילו אותה כעסקה אטומית אחת:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

אם המשתמש אינו אמור לשלם XOR, השתמשו בשירות ההצטרפות המאושר שתומך במימון כדי לבנות ולשלוח את עסקת ההגדרה. אל תפצלו את רכישת החכירה ואת קישור הכינוי לעסקאות יישום נפרדות.

אחרי שהכינוי מקושר, ודאו אותו מן ה-CLI:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

ליצירת חשבון חדש, העדיפו שירות הצטרפות שבונה `NewAccount` עם `uaid` קבוע ועם `label` ראשוני, אם צריך. הפקודה הפשוטה `account register --id` רושמת רק את מזהה החשבון הקנוני.

## 4. שמירה על פרטיות של מספרי טלפון וכתובות דוא"ל {#_4-keep-phone-numbers-and-email-addresses-private}

כינוי חשבון הוא שם ציבורי, ואסור שיכיל מספר טלפון פרטי או כתובת דוא"ל פרטית. אל תכללו פרטי קשר פרטיים במטא-נתונים של עסקאות, ביומנים ובמצב העולם.

אם צריך לאתר משתמשים לפי מספר טלפון או כתובת דוא"ל, השתמשו ב[טענת מזהה של RAM-LFE](/he/blockchain/ram-lfe.md#claim-an-identifier). היא שומרת בספר החשבונות רק מזהה אטום, אך בעל המדיניות והצומת המשרת רואים את הערך הגולמי. טענות על קלט מוצפן אינן זמינות. מימון העמלות אינו תלוי בשלב הזה.

## 5. בדיקת מדיניות העמלות {#_5-check-the-fee-policy}

העמלות הן חלק ממצב השרשרת, לא מתצורת הצומת. בלוק הבראשית קובע פרמטר מותאם אחד בשם `root_fees_v1`:

| שדה | משמעות |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | מטבע העמלה. בספר החשבונות הגלובלי זהו ה-XOR של הרשת |
| `fee_sink_account_id` | החשבון שמקבל עמלות שמועברות במקום להישרף |
| `sponsor_vault_custody_account_id` | החשבון שמחזיק את היתרות של כל תוכניות המימון |
| `successful_claim_fee_exempt_authorities` | חשבונות שאינם משלמים עמלה על בקשה ציבורית מוצלחת לקבלת XOR |
| `base_fee` | החיוב על כל עסקה רגילה |
| `per_byte_fee` | החיוב על כל בית של העסקה החתומה |
| `per_instruction_fee` | החיוב על כל הוראה מובנית |
| `per_gas_unit_fee` | החיוב על כל יחידה של גז ביצוע שנמדד |

תבנית הבראשית של SORA Nexus קובעת את `per_instruction_fee` ל-`0.001`, את `per_gas_unit_fee` ל-`0.00005`, ואת שני התעריפים האחרים ל-`0`. הממשל יכול לשנות את התעריפים ואת חשבון היעד של העמלות; השינוי חל מהבלוק הבא. אי אפשר לשנות אחרי בלוק הבראשית את המטבע ואת חשבון המשמורת של המממנים.

עמלת הרשת נשרפת. עסקה שהצליחה משלמת על העבודה שביצעה, ולעולם לא יותר מהמגבלה שנחתמה בה. גם עסקה שנדחית בזמן הביצוע משלמת על העבודה שלה. עסקה שנדחתה בשלב הקליטה אינה משלמת דבר.

## 6. יצירת המממן והפקדת כספים בחשבונו {#_6-create-and-fund-the-sponsor}

צרו זוג מפתחות למממן, אם צריך:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

המירו את המפתח הציבורי לפורמט החשבון של הרשת שלכם:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

רשמו את חשבון המממן דרך תהליך ההצטרפות הפרטי שלכם:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

שלחו למממן XOR מקופה, מחשבון שקיבל כספים לפי בקשה, או מחשבון אחר שיש בו יתרה:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

נכסי כספת המימון חייבים להשתמש במדיניות היתרה `Global`. מימון החשבון הרגיל של נותן החסות לבדו אינו מממן את כספת התוכנית המבודדת, ותוכנית אחת אינה יכולה לצרוך את היתרה של תוכנית אחרת.

לתרגולים ב-Taira, השתמשו בברז הציבורי כמתואר ב[קבלת XOR לבדיקות ב-Taira](/he/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### כתיבת המהדורה {#write-the-revision}

שמרו את הכללים והמגבלות בשם `revision.json`. המהדורה הזאת משלמת על העברות של אסימון היישום ועל הודעות יומן, ורק עבור משתמשים שצורפו לתוכנית:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- כלל מונה פעולות מדויקות. אין תו כללי, וכלל דחייה תואם גובר על כלל היתר. בוררים יכולים גם לנקוב בחוזה פרוס עם גיבוב הקוד ונקודות הכניסה שלו, בגיבוב מדויק של תוכנית IVM, או בפעולות מרובות חתימות.
- `per_transaction` הוא הסכום המרבי שעסקה אחת יכולה לעלות. שאר המגבלות חלות על בלוק, על התוכנית כולה ועל משתמש אחד בתקופה של `epoch_length_blocks`. כל ארבע המגבלות חייבות להיות גדולות מאפס.
- `reserve_floor` הוא היתרה שהמימון אינו רשאי להשתמש בה.
- אי אפשר לערוך מהדורה. כדי לשנות כלל או מגבלה, הכינו את מהדורה 2.

### יצירת התוכנית, הפקדת כספים בה והפעלתה {#create-fund-and-activate-the-program}

המממן חותם על חמש ההוראות האלה, בסדר הזה. ל-CLI אין פקודה ייעודית עבורן, ולכן הדוגמה משתמשת ב-SDK של Python:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` הוא החשבון היחיד שיכול לקבל משיכה מן הכספת. הוא חייב להיות רשום, ואי אפשר לשנות אותו אחר כך. `activate_at_height` הוא הבלוק המוקדם ביותר שבו המהדורה יכולה להיכנס לתוקף. ההפעלה נדחית אלא אם לתוכנית צורף לפחות משתמש אחד או שהיא ברירת המחדל של מרחב נתונים, ובכספת שלה יש לפחות `reserve_floor` ועוד `per_transaction`.

מממן יכול להאציל את העבודה הזאת. `CanManageFeeSponsorProgram` מאפשר לחשבון אחר לנהל את כל התוכניות של מממן אחד. `CanEnrollFeeSponsorProgram` מאפשר לחשבון לצרף ולהסיר משתמשים בתוכנית אחת. רק המממן עצמו יכול למשוך כספים.

## 7. צירוף משתמש לתוכנית {#_7-enroll-a-user}

צרפו לתוכנית כל חשבון משתמש נוסף, למשל משירות ההצטרפות שלכם:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

אפשר לצרף מזהה חשבון עוד לפני שהחשבון קיים. העסקה הממומנת הראשונה שלו יכולה אז לרשום אותו, אם כלל מתיר את ההוראה הזאת. הצירוף אינו מעניק הרשאה להריץ הוראה כלשהי.

כדי לכסות את כל מי שהעסקאות שלו מנותבות למרחב הנתונים שלכם, הגדירו את מצב הזכאות של המהדורה ל-`enrolled_or_route_default`, ובקשו מהמפעילים לציין את התוכנית בקטלוג מרחבי הנתונים:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

כלל דחייה גובר על כלל התרה. `fee_sponsor_program_id` של מרחב נתונים מעניק זכאות כברירת המחדל של המסלול רק אם הגרסה הפעילה מתירה זאת; העסקה עדיין חייבת לציין את התוכנית והגרסה המדויקות שלה. אפשר לדחות את ההפעלה עד לפקיעת ההקצאות הפתוחות מהגרסה הקודמת.

בשירותי הצטרפות, רשמו ביומן:

- חשבון המשתמש
- תוכנית המימון והמהדורה
- מרחב הנתונים או היישום
- פניית האישור או החלטת הממשל

## 8. שליחת עסקה ממומנת {#_8-submit-a-sponsored-transaction}

בחרו את התוכנית באמצעות אפשרויות העמלה הגלובליות:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

כל שליחה עוברת אותו רצף. ה-CLI וכלי העזר של ה-SDK מבצעים אותו עבורכם:

1. בנו את העסקה המדויקת הלא חתומה, עם התוכנית והמהדורה.
2. חתמו על `POST /v1/fees/quote` במפתח של המשתמש. הצומת משיב עם החיובים, הקיבולת שנותרה בתוכנית וסכום מרבי לכל חיוב.
3. הכניסו את הסכומים המרביים האלה לעסקה, חתמו עליה ושלחו אותה.

אומדן אינו משריין כסף. הצומת בודק שוב כשהוא קולט את העסקה, ואז משריין את הסכום המרבי החתום עד שהבלוק סופי.

| SDK | בחירת המממן | אומדן וחתימה | קריאת התוכנית |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

אל תכניסו הגדרות עמלה למטא-נתונים של העסקה. המפתחות `fee_sponsor`, `gas_asset_id` ו-`gas_limit` נדחים.

## דפוס 1: המשתמשים אינם משלמים עמלות {#pattern-1-users-pay-no-fees}

השתמשו בדפוס הזה כשהיישום או המפעיל נושאים בכל עמלות הרשת.

רשימת בדיקה למפתחים:

1. השאירו את מטען העסקה הרגיל של המשתמש ללא שינוי.
2. בחרו את תוכנית המימון ואת המהדורה כמשלם העמלה.
3. בקשו אומדן, ואז חתמו כמשתמש.
4. שלחו דרך המסלול של מרחב הנתונים הפרטי.

חשבון המשתמש אינו זקוק ליתרת XOR. בכספת של התוכנית חייב להישאר די XOR מעל `reserve_floor` כדי לכסות את העמלות.

## דפוס 2: המשתמשים משלמים באסימון מקומי {#pattern-2-users-pay-a-local-token}

השתמשו בדפוס הזה כשהמשתמשים אינם אמורים להחזיק XOR, אבל מרחב הנתונים עדיין זקוק לעמלת יישום פנימית, לניצול זיכוי או לאסימון מכסה.

בדפוס הזה האסימון המקומי הוא תשלום של היישום. הוא אינו נכס העמלה של הרשת. המממן עדיין משלם את עמלת הרשת ב-XOR.

לדוגמה, השתמשו באסימון מקומי במרחב הנתונים הפרטי:

```text
usage#billing.team
```

ספקו למשתמשים `usage#billing.team` במהלך ההצטרפות, חידוש המינוי או הקצאת המכסה. לאחר מכן הפכו את עסקת המשתמש לאטומית:

1. העבירו אסימונים מקומיים מהמשתמש למממן
2. בצעו את פעולת היישום המבוקשת
3. בחרו את תוכנית המימון, כדי שהמממן ישלם XOR

בדיקה מינימלית ומהירה ב-CLI היא רק ההעברה של האסימון המקומי, במימון של XOR:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

ביישום אמיתי, אל תשלחו את התשלום באסימון המקומי כעסקה נפרדת שהצלחתה אינה מובטחת. בנו עסקה חתומה אחת שמכילה גם את התשלום וגם את ההוראה העסקית, או חשפו נקודת כניסה בחוזה שגובה את האסימון המקומי לפני שהיא מחילה את הפעולה העסקית.

שמרו את מדיניות ההמרה ביישום או בחוזה שלכם:

- כמה יחידות של האסימון המקומי עולה כל פעולה
- איך זרם האסימונים המקומיים הנכנס מתורגם למילוי מחדש של ה-XOR של המממן
- מה קורה כשהיתרה של המשתמש נמוכה מדי
- מה קורה כשהכספת או התקציב של התוכנית מתרוקנים

כל הוראה בעסקה חייבת להתאים לכלל היתר של מהדורת התוכנית, כולל העברת האסימון.

## איתור תקלות בעסקאות ממומנות שנכשלו {#debug-failed-sponsored-transactions}

דחייה כוללת קוד קבוע, ציון אם ניסיון חוזר יכול לעזור, את גובה ספר החשבונות, ואת התוכנית והמהדורה:

| קוד | מה לבדוק |
| --- | --- |
| `program_not_found`, `revision_not_found` | את מזהה התוכנית או את מספר המהדורה שבבקשה. |
| `program_not_active`, `revision_not_active` | התוכנית ממתינה להפעלה, מושהית או בתהליך סגירה, או שמהדורה אחרת פעילה. |
| `beneficiary_not_eligible` | המשתמש לא צורף לתוכנית, ולמסלול אין תוכנית ברירת מחדל תואמת. |
| `operation_not_allowed`, `operation_denied` | אין כלל היתר שתואם להוראה, או שכלל דחייה תואם לה. |
| `fee_asset_not_covered` | למהדורה אין תקציב במטבע העמלה. |
| `program_transaction_limit_exceeded` | העמלה גבוהה מ-`per_transaction`. |
| `program_block_budget_exhausted` | המתינו לבלוק הבא. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | המתינו לתקופה הבאה, או הפעילו מהדורה עם מגבלה גבוהה יותר. |
| `vault_insufficient` | הפקידו כספים בתוכנית. היתרה חייבת להישאר מעל `reserve_floor`. |
| `invalid_gas_limit`, `signed_limit_exceeded` | מגבלת הגז והסכומים המרביים החתומים מול הצעת מחיר חדשה. |
| `invalid_program_configuration` | מרחב הנתונים מפעיל שורש משלו של ספר החשבונות, או שרשומת התוכנית אינה תקינה. |

שמרו את גיבוב העסקה המקורי ואת פרטי דחיית העמלה בעת חקירת הגשה שתוצאתה אינה ברורה. ודאו את מצבה לפני בניית עסקה חלופית.

כשמנפים שגיאות בדפוס 2, בדקו גם את ה-XOR הפנוי של המממן, שבו ממלאים מחדש את הכספת, ואת יתרת האסימונים של המשתמש:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## תפעול המממן {#operate-the-sponsor}

התייחסו למממן כאל חשבון קופה:

- החזיקו מפתחות מממן נפרדים לרשת הבדיקות, לסביבת הקדם-ייצור ולרשת הראשית
- הפעילו התראה לפני שיתרת הכספת מגיעה ל-`reserve_floor`
- קבעו מגבלות שמתאימות לתעבורה שנמדדה, עם `per_beneficiary_epoch` נמוך
- הגבילו את קצב הכתיבות הממומנות ביישום או בשער שלכם
- הסירו משתמשים מהתוכנית כשהם עוזבים את מרחב הנתונים
- התאימו בין ערכי הגיבוב של עסקאות המשתמשים, התשלומים באסימון המקומי וקבלת העמלה שבתוצאה של כל עסקה

כדי לעצור משתמש אחד, השתמשו ב-`UnenrollFeeSponsorBeneficiary`. כדי לעצור את התוכנית כולה, השתמשו ב-`PauseFeeSponsorProgram`:

| הוראה | השפעה |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | דוחה מימון חדש. אפשר למשוך את הכספים מהכספת |
| `BeginCloseFeeSponsorProgram` | מתחילה לסגור תוכנית מושהית |
| `WithdrawFeeSponsorProgram` | שולחת את יתרת הכספת לחשבון התשלום של תוכנית מושהית או של תוכנית בתהליך סגירה |
| `CloseFeeSponsorProgram` | סוגרת את התוכנית לצמיתות. אי אפשר להשתמש שוב בשם שלה |

ב-SDK של Python יש פונקציית בנייה לכל אחת מהן, למשל `Instruction.pause_fee_sponsor_program`.

## דפים קשורים {#related-pages}

- [התחברות למרחבי הנתונים של SORA Nexus](/he/get-started/sora-nexus-dataspaces.md)
- [תפעול Iroha 3 באמצעות ה-CLI](/he/get-started/operate-iroha-via-cli.md)
- [נכסים](/he/blockchain/assets.md)
- [הרשאות](/he/blockchain/permissions.md)
- [אסימוני הרשאה](/he/reference/permissions.md)
- [מדיניות עמלות, מחזור חיי תוכנית ופרוטוקול הצעות מחיר](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [הוראות מטיפוסים מוגדרים לתוכנית מימון](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
