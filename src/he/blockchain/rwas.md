---
translation_locale: he
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# נכסים מהעולם האמיתי {#real-world-assets}

נכסים מהעולם האמיתי (RWA) מייצגים נכסים מחוץ לשרשרת שהבעלות או השליטה עליהם נרשמת בשרשרת. ב-Iroha, RWA הוא מנה רשומה בספר החשבונות, עם מזהה שנוצר אוטומטית, חשבון בעלים, כמות, מטא-נתונים עסקיים, מקור ובקרות אופציונליות על מחזור החיים.

::: warning

רכיב הביצוע של ברירת המחדל דוחה כל הוראת RWA, גם בבלוק הבראשית. ברשת שמשתמשת בו אפשר לקרוא נתוני RWA, אבל השאילתות אינן מחזירות דבר, מפני שאיש אינו יכול לרשום מנה. כדי להשתמש ב-RWA, הרשת חייבת להתקין [רכיב ביצוע](/he/blockchain/permissions.md#runtime-validators) שמקבל את `RwaInstructionBox`. שאר הדף מתאר מה ההוראות עושות ברשת כזאת.

:::

כדי לייצג נכס מחוץ לשרשרת ברשת עם רכיב הביצוע של ברירת המחדל, השתמשו ב[נכס מספרי](/he/blockchain/assets.md) לכמות שאפשר לחלק, ב-[NFT](/he/blockchain/nfts.md) לפריט יחיד או ב[איגרת חוב](/he/blockchain/financial-instruments.md#bonds) לחוב.

RWA שונים מיתרות של נכסים מספריים:

- נכס מספרי הוא יתרה חליפית שחשבון מחזיק
- NFT הוא רשומה ייחודית בשרשרת עם בעלים אחד
- RWA הוא מנה שיכולה לשאת מטא-נתונים עסקיים, כמות, עיכובים, הקפאות, מצב פדיון, מקור ומדיניות בקר

השתמשו ב-RWA כשספר החשבונות צריך לייצג מנה מסוימת מחוץ לשרשרת, ולא רק יתרה חליפית.

## מנת RWA {#rwa-lot}

מנת RWA מכילה:

- `id`: מזהה ה-RWA הקנוני שנוצר, שמוצג בתור `<hash>$<domain>`
- `owned_by`: החשבון שהמנה בבעלותו כעת
- `quantity`: הכמות הקיימת כעת שהמנה מייצגת
- `spec`: מפרט הכמות, כגון מספר הספרות העשרוניות
- `primary_reference`: האסמכתה הראשית מחוץ לשרשרת, כגון קבלה, תעודה, חשבונית או רישום במרשם
- `status`: טקסט אופציונלי של סטטוס עסקי
- `metadata`: שדות JSON קצרים שמשמשים להקשר עסקי ולאינדוקס
- `parents`: מנות המקור שמהן נגזרה המנה הזאת
- `controls`: חשבונות בקרים, תפקידי בקרים ופעולות בקר מופעלות
- `is_frozen` ו-`held_quantity`: מצב מחזור החיים שסביבת הריצה אוכפת

שמרו על מטען קטן בשרשרת. אחסנו מסמכים משפטיים גדולים, דוחות בדיקה וחבילות ביקורת מחוץ ל-WSV, ואז שימו תקציר, URI, נתיב SoraFS או הפניה למניפסט במטא-נתונים של ה-RWA.

## מזהים {#identifiers}

`RegisterRwa` אינה מקבלת `id` שבחר הצד הקורא, ואינה מקבלת שדה `owner`. החשבון החותם של העסקה הופך לחשבון `owned_by` הראשוני, וסביבת הריצה יוצרת את ה-`RwaId` בדומיין היעד.

צורת הטקסט של מזהה RWA היא:

```text
<generated-hash>$<domain>
```

לדוגמה:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

יישומים צריכים לשמור את המזהה העסקי שלהם ב-`primary_reference` או ב-`metadata`, ואז לגלות את ה-`RwaId` שנוצר מתוך `RwaEvent::Created`, `FindRwas`, `/v1/rwas` או מקבוצת נקודות הקצה של הסייר, אחרי שהעסקה מאושרת סופית.

## מחזור החיים {#lifecycle}

תהליכי עבודה נפוצים של RWA כוללים:

| פעולה | התנהגות |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | יצירת מנה עם מזהה שנוצר אוטומטית בדומיין; החשבון החותם של העסקה הופך ל-`owned_by`. |
| `TransferRwa` | העברת כמות לחשבון אחר. העברה מלאה יכולה לשנות את `owned_by`. העברה חלקית יוצרת מנת צאצא נפרדת עם מזהה שנוצר אוטומטית. |
| `HoldRwa` | שריון כמות. דורש בקר מוגדר ו-`hold_enabled`. |
| `ReleaseRwa` | הסרת העיכוב מכמות מעוכבת. דורש בקר מוגדר ו-`hold_enabled`. |
| `FreezeRwa` | חסימת פעולות רגילות של הבעלים. דורש בקר מוגדר ו-`freeze_enabled`. |
| `UnfreezeRwa` | הפעלה מחדש של פעולות רגילות של הבעלים. דורש בקר מוגדר ו-`freeze_enabled`. |
| `RedeemRwa` | גריעה לצמיתות של כמות מהמחזור. הבעלים או בקר יכולים לשלוח אותה כש-`redeem_enabled` הוא true. |
| `MergeRwas` | שילוב כמויות ממנות הורה עם אותו דומיין ואותו מפרט למנת צאצא חדשה שנוצרת. לצאצא אין בקרות. |
| `ForceTransferRwa` | העברת כמות בתהליך של בקר. דורש בקר מוגדר ו-`force_transfer_enabled`. |
| `SetRwaControls` | החלפת מדיניות הבקרה של המנה. דורש את הבעלים או בקר. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | עדכון המטא-נתונים של המנה. דורש את הבעלים או בקר; מנות מוקפאות דורשות בקר. |

אי אפשר להעביר, למזג, לפדות או להעביר בכפייה כמות מעוכבת. כל עוד מנה מוקפאת, רק בקר יכול להעביר, למזג או לפדות אותה.

אין הוראה `UnregisterRwa`. הוציאו משימוש מנה מחוץ לשרשרת באמצעות `RedeemRwa` כשהכמות המיוצגת נמסרת, נצרכת, נסלקת או יוצאת מהמחזור בדרך אחרת.

## מטא-נתונים ובקרות {#metadata-and-controls}

השתמשו במטא-נתונים לעובדות קצרות שעוזרות ליישומים לזהות ולאמת את המנה:

- סוג הנכס, המנפיק, המשמורן או אסמכתה במרשם
- מזהים של מחסן, כספת, ISIN, חשבונית או תעודה
- ערכי גיבוב של תוכן עבור הצהרות ומסמכים משפטיים
- נתיבי SoraFS או הפניות למניפסטים עבור חבילות ראיות גדולות יותר
- תגי מועד פירעון, תחום שיפוט או ציות שמשמשים שירותים מחוץ לשרשרת

ל-`RwaControlPolicy` יש השדות האלה:

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

חשבונות ותפקידים של בקרים יכולים לבצע רק את הפעולות שהדגלים הבוליאניים המתאימים מאפשרים. במדיניות אין רשימת היתר להעברות.

## שאילתות, אירועים ו-API {#queries-events-and-apis}

השתמשו ב-[`FindRwas`](/he/reference/queries.md#assets-nfts-and-rwas) כדי להציג מנות RWA רשומות. יישומים שזקוקים לעדכונים חיים יכולים להירשם ל[אירועי הנתונים `Rwa`](/he/blockchain/filters.md#data-event-filters) של יצירה, שינוי בעלים, פיצול, מיזוג, פדיון, הקפאה, ביטול הקפאה, עיכוב, שחרור, העברה בכפייה, שינוי בקרות ומטא-נתונים.

Torii חושף נקודות קצה למצב השרשרת, כגון `/v1/rwas` ו-`/v1/rwas/query`, וכן נקודות קצה של הסייר, כגון `/v1/explorer/rwas` ו-`/v1/explorer/rwas/{rwa_id}`, כשהמשפחה הזאת מופעלת. לקוחות שנוצרו אוטומטית צריכים להעדיף את המסמך החי [`/openapi.json`](/he/reference/torii-endpoints.md#common-endpoints) למבנה המדויק של התגובות שהצומת חושף.

### ניסוי ב-Taira {#try-it-on-taira}

בדקו אם ב-Taira הציבורית יש כעת מנות RWA רשומות:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

הציגו את נקודות הקצה של RWA שמסמך OpenAPI החי של Taira חושף:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

פלט `items` ריק הוא צפוי כשאין מנות ברשת. רישום, העברה, עיכוב, הקפאה ופדיון הם עסקאות חתומות.

## ניסוי מעשי {#try-it}

הדוגמאות שלהלן משתמשות בממשקי Python SDK מתוך [הגדרה משותפת](/he/guide/tutorials/python.md#shared-setup). החליפו את מזהי החשבונות, המפתחות הפרטיים ומזהי המנות שנוצרו בערכים מהרשת שלכם לפני שאתם שולחים עסקה. הדוגמאות שמשנות את ספר החשבונות פועלות רק ברשת שרכיב הביצוע שלה מקבל הוראות RWA.

הן חולקות שתי פונקציות עזר. `NETWORK_ID` ו-`CHAIN_DISCRIMINANT` מזהים את הרשת שלכם, ו-`authority_fee_payment` גורמת לחשבון החותם לשלם את העמלה:

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### איתור נקודות הקצה של RWA API {#discover-rwa-api-routes}

הדוגמה הזאת, לקריאה בלבד, שואלת צומת Torii פעיל אילו נקודות קצה של RWA ליישומים מופעלות בו:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

אם הרשימה ריקה, ייתכן שהצומת עדיין תומך בהוראות ובשאילתות RWA דרך API אחרים של Torii, אבל הוא אינו חושף את משפחת נקודות הקצה האופציונלית של JSON.

### רישום תעודת מחסן {#register-a-warehouse-receipt}

השתמשו בטיוטה כשפעולה עסקית אחת צריכה להפוך לעסקה חתומה אחת. מספר הקבלה העסקי נכנס ל-`primary_reference`; המזהה בספר החשבונות נוצר אחרי שהעסקה מאושרת סופית.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

אחרי שהעסקה מאושרת סופית, הציגו את המנות שבבעלות החשבון כדי למצוא את מזהה ה-RWA שנוצר:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

צמתים שמפעילים את נקודות הקצה של הסייר יכולים להחזיר גם את האסמכתה העסקית:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### אימות בדיקה וחלוקת עמלות {#verify-an-inspection-and-split-fees}

השתמשו בקבלה חדשה ובצומת שבו מופעל סייר. בעסקה אחת Alice משלמת שתי יחידות של `ROSE_ASSET` ליוצר ויחידה אחת למתווך, ואז מעבירה ל-Bob את כל 100 היחידות באצווה. הקצו בנפרד יתרה לעמלות הרשת.

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

הדוגמה מדמה את תפקיד המפקח. במסירה אמיתית שמרו את הדוח ואת ההצהרה החתומה מחוץ לשרשרת וקבלו את המפתח הציבורי של המפקח בערוץ עצמאי. הלקוח מאמת את החתימה. ספר החשבונות שומר את תמצית ההצהרה.

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

אחרי `Applied` בדקו את הבעלים, את התמצית ואת שני הזיכויים בעסקה. אם חלף הזמן הקצוב, חפשו את העסקה לפי ערך הגיבוב המוצג לפני שתנסו שוב.

### העברה עם עיכוב זמני {#transfer-with-a-temporary-hold}

השתמשו במזהה ה-RWA שהשרשרת יצרה והחזירה. הדוגמה הזאת מניחה ש-`alice` היא הבעלים וגם מוגדרת כבקר עם `hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

שלחו `ReleaseRwa` אחרי שהתהליך מחוץ לשרשרת מצליח:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### הוספת בקרות ומטא-נתונים לביקורת {#add-controls-and-audit-metadata}

בקרות ומטא-נתונים הם דברים נפרדים. השתמשו בבקרות למדיניות הבקר, ובמטא-נתונים לעובדות שיישומים או מבקרים צריכים להציג:

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### פדיון כמות או הוצאתה משימוש {#redeem-or-retire-quantity}

שלחו `RedeemRwa` אחרי שהנכס המיוצג מחוץ לשרשרת נמסר, נצרך, הוצא משימוש או הוסר מהמחזור בדרך אחרת. הפעולה גורעת לצמיתות מהמנה את הכמות שנשלחה. במנה חייב להיות מופעל `redeem_enabled`. החותם חייב להיות הבעלים או בקר.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### הקפאה במהלך בדיקת ציות {#freeze-during-compliance-review}

שלחו `FreezeRwa` כשבדיקה מחוץ לשרשרת צריכה לחסום פעולות רגילות של הבעלים. החותם חייב להיות בקר. במנה חייב להיות מופעל `freeze_enabled`.

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

שלחו `UnfreezeRwa` אחרי שהבדיקה עוברת:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### חוב לקוח לפי חשבונית {#invoice-receivable}

ייצגו חשבונית כמנת RWA על ידי שמירת מספר החשבונית ב-`primary_reference` ובמטא-נתונים. אחרי הרישום, השתמשו במזהה שנוצר להעברה ולפדיון.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

כשהחוב לפי החשבונית ממומן או משולם, השתמשו במזהה שנוצר למנת החשבונית:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

פדו את הסכום המיוצג אחרי הסליקה מחוץ לשרשרת:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### הוצאת זיכויי פחמן משימוש {#carbon-credit-retirement}

שלחו `RedeemRwa` כדי להוציא מהמחזור זיכויי פחמן שנדרשו. שמרו במטא-נתונים את התעודה מחוץ לשרשרת או את ההוכחה מהמרשם:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### מיזוג שתי מנות {#merge-two-lots}

מזגו מנות כששתי פוזיציות מחוץ לשרשרת מאוחדות. מנות ההורה חייבות להיות באותו דומיין ולהשתמש באותו מפרט כמות. סביבת הריצה יוצרת את המזהה של מנת הצאצא.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

לדוגמה מלאה של עסקה ב-Python, ראו [נכסים מהעולם האמיתי](/he/guide/tutorials/python.md#real-world-assets).

## מסמכים קשורים {#related-docs}

- [נכסים](/he/blockchain/assets.md)
- [מטא-נתונים](/he/blockchain/metadata.md)
- [הוראות מיוחדות של Iroha](/he/blockchain/instructions.md)
- [שאילתות](/he/reference/queries.md#assets-nfts-and-rwas)
- [נקודות הקצה של Torii](/he/reference/torii-endpoints.md#app-and-sora-route-families)
