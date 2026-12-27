---
translation_locale: he
translation_source: /blockchain/rwas.md
translation_source_hash: aa044ac8e3c64e75473d598bd6d66adae864344a76dd9f3d0563c1ee92400a30
translation_status: machine-validated
translation_engine: nllb-200-ct2
---
# נכסים בעולם האמיתי {#real-world-assets}

נכסים בעולם האמיתי (RWAs) מודל של נכסים מחוץ למשרשרת אשר בעלות או שליטה נעקשת על שרשרת. ב Iroha, RWA הוא רכיב ספרים רשום עם מזהה שנוצר, חשבון הבעלים, כמות, מטא נתונים עסקיים, מקור, ובקרה אופציונלית של מחזור החיים .

RWAs הם שונים משארית נכסים מספרית:

- נכס מספרי הוא סכום נדל"ן מוחזק על ידי חשבון.
- NFT הוא רשום ייחודי על שרשרת עם בעל אחד
- RWA הוא הרבה שיכול להכיל מטא נתונים עסקיים, כמות, מחזיקה, קפואות, מצב פיצוי, מקור, ומדיניות המפקד

השתמש RWAs כאשר הספר הגדול צריך לייצג הרבה ספציפי מחוץ לרשת במקום רק יתרה פוגבילי.

## RWA הרבה {#rwa-lot}

סוגי RWA מכילים:

- `id`: זיהוי קנוני RWA שנוצר, מוצג כ- `<hash>$<domain>`
- `owned_by`: החשבון שכיום הוא הבעלים של המגרש
- `quantity`: הסכום החופשי המייצג על ידי הקבוצה
- `spec`: ספציפית כמות, כגון גודל דצימלי
- `primary_reference`: הקבלה הראשית, האישור, החשבון או תיקון רישום מחוץ לרשת.
- `status`: טקסט מצב העסקים בחופשי
- `metadata`: שדות קומפקטים JSON המשמשים בהקשר העסקי והאינדקציה
- `parents`: סוגי המקורים המשמשו למוצא הסוגיה הזו
- `controls`: חשבונות המפקדים, תפקידי המפקדים ופעולות המאפשרות למפקדים.
- `is_frozen` ו `held_quantity`: מצב מחזור החיים המופעל על ידי זמן הפעלה.

שמור את מטען הנתונים על שרשרת קומפקטי. שמור מסמכים משפטיים גדולים, דו"חות ביקורת וקבוצות בדיקה מחוץ ל- WSV, ולאחר מכן שים דיגסט, דרך URI, SoraFS, או תיקון מפורסם ב- RWA מטא נתונים.

## זיהוי {#identifiers}

`RegisterRwa` לא מקבלת שדה `id` שנבחר על ידי המתקשר, והוא לא מקבל את שדה `owner`. סמכות העסקה הופכת לחשבון `owned_by` הראשוני, וזמן ההפעלה מייצר את `RwaId` בתחום היעד.

הטקסט של RWA ID הוא:

```text
<generated-hash>$<domain>
```

לדוגמה:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

יישומים צריכים לשמור את המזהה העסקי שלהם ב-`primary_reference` או ב-`metadata`, ולאחר מכן לאתר את ה-`RwaId` שנוצר דרך `RwaEvent::Created`, ‏`FindRwas`, ‏`/v1/rwas` או נתיבי הסייר לאחר שהעסקה עוברת commit.

## מחזור החיים {#lifecycle}

זרימות עבודה RWA נפוצות כוללות:

|מבצע |התנהגות מתבצעת |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
|`RegisterRwa` |ליצור הרבה של ID שנוצר בדומיין; סמכות העסקה הופכת ל- `owned_by`. |
|`TransferRwa` |להעביר כמות לחשבון אחר. העברה מלאה יכולה לשנות `owned_by`. העברת חלקית יוצרת חטיבת ילדים נפרדת עם ID שנוצר. |
|`HoldRwa` |שמירת כמות בצד. נדרשים controller מוגדר ו-`hold_enabled`. |
|`ReleaseRwa` |להסיר כמות מוחזקת. דורש שליטה מוגדרת ו `hold_enabled`. |
|`FreezeRwa` |לחסום פעולות הבעלים הרגילים. דורש שליטה מותאמת ו `freeze_enabled`. |
|`UnfreezeRwa` |להפעיל מחדש את פעולות הבעלים הרגילות. דורש שליטה מוגדרת ו `freeze_enabled`. |
|`RedeemRwa` |להוריד באופן קבוע את הסכום מהציור. הבעלים או מנהל יכול להגיש אותו כאשר `redeem_enabled` הוא נכון. |
|`MergeRwas` |שילוב כמויות ממגרש הורים עם אותו תחום ופרטים לתוך המגרש של ילדים. |
|`ForceTransferRwa` |להעביר כמות דרך זרימת שליטה. דורש שליט מוגדר ו `force_transfer_enabled`. |
|`SetRwaControls` |תחליף את מדיניות הבקרה של המגרש, דורשת בעלה או מנהל.|
|`SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` |לעדכן מטא-מידע של הקבוצה. דורש את הבעלים או שליט; קבוצות מקררות דורשות שליט. |

אין הוראה `UnregisterRwa` בקוד הנוכחי. להוציא את המגרש מחוץ למשרשרת עם `RedeemRwa` כאשר הכמות המוצגת נשלחה, נוצרה, נקבלה או מוציא אחרת מהזרקה.

## מטא-נתונים ופיקוחים {#metadata-and-controls}

השתמשו בנתונים מטא עבור עובדות קומפקטיות שיעזרו לתרשומים לזהות ולמתקן את הקבוצה:

- קלאס נכסים, עורך דין, אחראי או תיק רישום
- סימנים של מחסן, כספת, ISIN, פיקוח או תעודת זהות
- תוכן האשיס של תעודות ומסמכים משפטיים
- SoraFS מסלולים או תקציבים מפורטים עבור קבוצות ראיות גדולות יותר
- סימני תוחלת, סמכות שיפוט או אימות המשמשים על ידי שירותים מחוץ למגוון

לתקן `RwaControlPolicy` יש את השדות הבאים:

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

חשבונות ומפקידים של שליטנים יכולים לבצע רק את המבצעים המאפשרים על ידי הדגלים הבולניים המתאימים. עומס הפיקוח הנוכחי מכיל זהויות של השליטה ודגלי מבצע. רשימות הזכות להעברה ומשפט `transfers` מונחים מחוץ לטובת זו.

## שאילתות, אירועים ו- APIs {#queries-events-and-apis}

שימוש [`FindRwas`](/he/reference/queries.md#assets-nfts-and-rwas) לרשימה רשומה RWA הרבה. יישומים שצריכים עדכונים חי יכולים להצטרף [`Rwa` אירועי נתונים](/he/blockchain/filters.md#data-event-filters) עבור יצירת, שינוי הבעלים, פיצוץ, מיזוג, חידוש, קפוא, לא קפוא; אירועים שנערכו, שוחררו, הועברו בכוח, השתנו בקרונות ומטא-נתונים.

Torii חושף מסלולים של מצב שרשרת כגון `/v1/rwas` ו `/v1/rwas/query`, בנוסף למסלולים של חוקרים כמו `/v1/explorer/rwas` ו `/v1/explorer/rwas/{rwa_id}` כאשר משפחת המסלול הזו מופעלת. לקוחות שנוצרים צריכים להעדיף את המסמך חי [ `/openapi.json` ](/he/reference/torii-endpoints.md#common-endpoints) עבור צורת התגובה המדויקת המחשבת על ידי קשר.

### נסה את זה על Taira {#try-it-on-taira}

בדוק אם ציבורי Taira רשום כיום סוגי RWA:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

רשימה של מסלולים RWA שנחשפו במסמך Taira OpenAPI חי:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

יצירה ריקה `items` צפויה כאשר עדיין לא נרשמו הרבה ציבוריים. רישום, העברה, אחסון, קפוא וחיסוי הם עסקאות חתומים.

## תנסו. {#try-it}

הדוגמאות הבאות משתמשות בשטח Python SDK מ- [התקנה משותפת](/he/guide/tutorials/python.md#shared-setup). להחליף את החשבון IDs, המפתחות הפרטיות ואת הרכיב שנוצר IDs עם ערכים מהרשת שלך לפני שישלוח עסקאות. .

### גלה RWA API דרכים {#discover-rwa-api-routes}

דוגמה זו רק קריאה מבקשת מנקודת Torii פועלת אשר app-facing RWA דרכים הם פעילים:

```python
from iroha_python import create_torii_client

probe = create_torii_client("https://taira.sora.org")
openapi = probe.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

אם הרשימה היא ריקה, הערך עשוי עדיין לתמוך בהוראות RWA ושאילתות דרך Torii APIs אחרים, אך הוא לא חושף את משפחת הנתיב הבלתי אפשרית JSON.

### רשום קבלה במחסן {#register-a-warehouse-receipt}

השתמשו בקובץ כאשר פעולה עסקית אחת צריכה להפוך לעסקה אחת חתומה. מספר הקבלה העסקית נכנס ל `primary_reference`; הספר הגדול ID נוצר לאחר שהעסקה מתחייבות.

```python
from iroha_python import TransactionConfig, TransactionDraft

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    fee_payment=BASE_FEE_PAYMENT,
    authority=alice,
    metadata={**APP_METADATA, "source": "rwa-docs"},
)

draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

לאחר commit של העסקה, רשימה נוצרת RWA IDs. נתיבי מצב שרשרת חושפים את הקנוניקלי IDs; השתמשו באירועים או במסלולים מדויקים של חוקרים כאשר אתה צריך להתאים ID בחזרה ל `primary_reference` או מטא-נתונים:

```python
page = client.list_rwas_typed(limit=20, offset=0)

for lot in page.items:
    print(lot.id)
```

הערכים המאפשרים ב-Explorer יכולים גם להחזיר תחזיות עשירות יותר:

```python
page = client.list_explorer_rwas_typed(domain="commodities.universal")

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### אימות בדיקה וחלוקת עמלות {#verify-an-inspection-and-split-fees}

השתמשו בקבלה חדשה ובצומת שבו מופעל סייר. בעסקה אחת Alice משלמת שתי יחידות של `ROSE_ASSET` ליוצר ויחידה אחת למתווך, ואז מעבירה ל-Bob את כל 100 היחידות באצווה. הקצו בנפרד יתרה לעמלות הרשת.

<<< @/example_code/certified_receipt.py

הדוגמה מדמה את תפקיד המפקח. במסירה אמיתית שמרו את הדוח ואת ההצהרה החתומה מחוץ לשרשרת וקבלו את המפתח הציבורי של המפקח בערוץ עצמאי. הלקוח מאמת את החתימה. ספר החשבונות שומר את תמצית ההצהרה.

```python
from iroha_python import generate_ed25519_keypair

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

### העברה עם מעצר זמני {#transfer-with-a-temporary-hold}

השתמשו ב- RWA ID המוצא על ידי שרשרת. דוגמה זו מניחה כי `alice` הוא הבעלים, והוא גם מותאם כקרור עם `hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(config)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

הגשת `ReleaseRwa` לאחר שהתהליך מחוץ למשרשרת יצליח:

```python
draft = TransactionDraft(config)
draft.release_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### הוספת מטא-נתונים של פיקוח ואודט {#add-controls-and-audit-metadata}

פיקוחים ומטא נתונים הם נפרדים. השתמשו בפיקוחים למדיניות המובטלים, ובמטא נתון לעובדות שיישומים או אודיטורים צריכים להציג:

```python
draft = TransactionDraft(config)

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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### כמות הפדיון או ההוצאה מהמחזור {#redeem-or-retire-quantity}

יש לשלוח `RedeemRwa` לאחר שהנכס המיוצג מחוץ לשרשרת נמסר, נצרך, הוצא משימוש או הוסר בדרך אחרת מן המחזור. פעולה זו מפחיתה לצמיתות מן האצווה את הכמות שנשלחה. באצווה חייב להיות `redeem_enabled`. החותם חייב להיות הבעלים או אחד הבקרים.

```python
draft = TransactionDraft(config)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### להקפיא במהלך ביקורת התכנות {#freeze-during-compliance-review}

להגיש `FreezeRwa` כאשר ביקורת מחוץ למשרשרת צריכה לחסום את פעולות הבעלים הרגילות. המחתם חייב להיות מנהל; הקבוצה חייבת להיות `freeze_enabled`.

```python
draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

להגיש `UnfreezeRwa` לאחר שההסכם עבר:

```python
draft = TransactionDraft(config)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### פיקוח החשבון {#invoice-receivable}

להציג פיקוח כצורה RWA על ידי שמירת מספר הפיקוח ב- `primary_reference` ומטא-נתונים. לאחר הרישום, השתמשו ב- ID שנוצר עבור העברה והחיסכון.

```python
draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

כאשר הנדרש מיומן או משולם, השתמשו בחלק החשבון המוצר ID:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = TransactionDraft(config)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

לפתור את הסכום המוצג לאחר הסדר מחוץ לשערה:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID, authority=bob, fee_payment=BASE_FEE_PAYMENT
    )
)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

envelope, quote = draft.quote_and_sign(client, bob_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### משכנתא פחמן {#carbon-credit-retirement}

להגיש `RedeemRwa` כדי להסיר את האשראי על פחמן הנדרש מהזרקה. לשמור את תעודת הרשת או הוכחת רישום בנתונים מטא:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = TransactionDraft(config)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### שילבו את שני המון {#merge-two-lots}

שילוב של גורמים כאשר שני עמדות מחוץ לרשת משולבות. ההורים חייבים להיות באותו תחום ולהשתמש באותה ספציפית כמות. זמן הדריסה מייצר את גורם הילד ID.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

לדוגמה מלאה של העסקה Python, ראה [יצרנים בעולם האמיתי ](/he/guide/tutorials/python.md#real-world-assets).

## מסמכים קשורים {#related-docs}

- [נכסים](/he/blockchain/assets.md)
- [מטא-נתונים](/he/blockchain/metadata.md)
- [Iroha הוראות מיוחדות](/he/blockchain/instructions.md)
- [שאילתות](/he/reference/queries.md#assets-nfts-and-rwas)
- [נקודות קצה Torii ](/he/reference/torii-endpoints.md#app-and-sora-route-families)
