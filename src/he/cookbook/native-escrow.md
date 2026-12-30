---
translation_locale: he
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# נאמנות מובנית לנכסים {#native-asset-escrow}

## תוצאה {#outcome}

בחרו בין נאמנות לזירת מסחר לבין נעילת נכס שקשורה ליעד, הריצו את מחזור החיים הנוכחי עם הטיפוסים ב-Rust או ב-Python, קשרו כל ניסיון חוזר בנעילה לסכום הנותר שראיתם בפועל, והדרו מ-JavaScript את ממשק הנאמנות המובנית של Kotodama.

## דרישות מוקדמות {#prerequisites}

- הגדרת נכס מספרי, וחשבון שיוצר את הנעילה או מוכר, שמחזיקים כמות מספקת.
- חשבון I105 בעל מפתח יחיד שיש בו יתרה, לכל צד ששולח שלב. כל צד משלם את עמלת הרשת על העסקאות שלו.
- ה-SDK הנוכחי של Rust או של Python מקומיט `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` של Iroha.
- לדוגמה של המהדר ב-JavaScript, Node.js 24 וחבילת `@iroha/iroha-js` שנבנתה מקומית עם מודול ה-native `iroha_js_host` שלה; פעלו לפי [הגדרת הבנייה מהמקור של ה-SDK ל-JavaScript](/he/guide/tutorials/javascript.md#build-from-source). בניות לדפדפן חייבות לספק `compilerUrl` במקום לטעון את מודול ה-native.
- רשת מקומית שנוצרה לפי [הפעלת Iroha](/he/get-started/launch-iroha.md), או רשת אחרת שבה הצדדים מחזיקים בנכס. בעלי נכסים יכולים להשתמש במחזור החיים הרגיל כשמדיניות הנכס שלהם מתירה זאת. הכרעה במחלוקת דורשת את ההרשאה הגלובלית `CanResolveEscrowDispute`.

נאמנות לזירת מסחר מתארת מוכר, קונה, תשלום מחוץ לשרשרת ושחרור. נעילות כלליות נוקבות ביעד, ואם רוצים גם בחשבון נפרד המוסמך לשחרור; הן תומכות במשיכה חלקית, בביטול ובתפוגה.

## שלבים {#steps}

### 1. השלמת נאמנות לזירת מסחר באמצעות Rust {#_1-complete-a-marketplace-escrow-with-rust}

הפונקציה הזאת מקבלת מזהים אמיתיים עם טיפוסים ולקוחות. היא פותחת נאמנות של 40 יחידות, מאפשרת לקונה לקבל אותה ולסמן תשלום מחוץ לשרשרת, ואז מאפשרת למוכר לשחרר את המשמורת. כל שליחה נוקבת בחשבון החותם כמשלם העמלה באמצעות `FeePaymentIntent`, ו-`submit` חוזרת אחרי שהעסקה מגיעה למצב Applied.

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` גוזרת מזהה נאמנות משם. חשבון המשמורת מנוהל בידי ספר החשבונות. הענקה של אסימון הרשאה רגיל להעברת נכסים אינה מאפשרת לרוקן משמורת פעילה מחוץ למחזור החיים של הנאמנות.

### 2. יצירת נעילה כללית ומשיכה חלקית ממנה באמצעות Python {#_2-open-and-partially-draw-a-generic-lock-with-python}

החשבון המוסמך לשחרור מתשאל בבקשה חתומה את הרשומה המובנית לפני המשיכה. העברה של ה-`remaining_amount` המדויק הזה מספקת בקרת מקביליות אופטימית: בקשה מקבילה לא מעודכנת נדחית, במקום לחייב את המשמורת פעמיים.

צרו את הלקוח לרשת מדויקת אחת, כמו ב[מדריך המעשי ל-Python](/he/guide/tutorials/python.md):

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

הפונקציה מקבלת את הלקוח הזה, את מזהי החשבון של הצדדים ואת הבתים הגולמיים של המפתחות הפרטיים. ה-SDK גוזר את מזהה הנאמנות בספר החשבונות מגיבוב של הטקסט `escrow_id`.

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

החשבון החותם משלם את העמלה, אלא אם אתם מעבירים `fee_payment`.

ה-SDK של Python יכול להריץ את השאילתה אוטומטית כשמשמיטים את `expected_remaining_amount`, אבל העברת הערך שנצפה הופכת את התנאי הכלכלי החתום לגלוי בקוד היישום.

בתהליכי נעילה ב-Rust, הבנאים הנוכחיים דורשים גם הם את הסכום שנצפה:

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` מקבלת שלושה ערכים; `CancelAssetLock::new` מקבלת שניים. שתיהן דוחות את הבקשה כשהנעילה מחזיקה סכום אחר.

### 3. הידור ממשק הנאמנות של Kotodama מתוך JavaScript {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript אינו צריך להמציא הוראות מובנות ללא טיפוס. המהדר הנוכחי חושף ל־Kotodama את פעולות הנאמנות המובנות של ספר החשבונות; הפריסה מתבצעת לאחר מכן לפי [בנייה ופריסה של חוזה חכם](./smart-contracts.md). נקודת הכניסה `open_offer` מוגדרת כ־`authorize(Admin)`, ולכן ה־executor דורש שהקורא לה יחזיק ב־`CanUseContractPermission` עבור הכתובת שנפרסה וב־`permission: "Admin"`.

שמרו את הקוד הזה בשם `native_escrow.ko`:

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

שמרו את הקוד הבא בשם `compile-native-escrow.mjs`, והשתמשו בו כדי להדר את אותו קוד מקור בדיוק מתוך Node.js:

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

הריצו אותו מסביבת החבילה שנבנתה מהמקור, כמתואר בדרישות המקדימות:

```bash
node ./compile-native-escrow.mjs
```

## אימות {#verify}

בנאמנות לזירת מסחר, הריצו אחרי השחרור שאילתה על `FindAssetEscrowById` ועל החזקות הנכס של שני הצדדים. הרשומה חייבת להיות `Released`, לנקוב בשם הקונה שקיבל את ההצעה, ולא להראות יתרה כלשהי במשמורת. בנעילה ב-Python שלמעלה, שמרו את המזהה שהוחזר וחזרו על השאילתה החתומה:

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

הריצו שאילתה גם על החזקת הנכס של היעד, וודאו שהיא גדלה בארבע יחידות. קבלה של עסקה בלי רשומת הנאמנות ובלי מצב היעד אחרי הפעולה היא אימות חלקי.

## פתרון בעיות {#troubleshooting}

- `Not permitted` בזמן הפתיחה פירושו בדרך כלל שהחשבון החותם אינו רשאי להעביר את הנכס שנבחר למשמורת. להכרעה במחלוקות יש תנאי גלובלי נפרד, `CanResolveEscrowDispute`.
- השגיאה `asset lock remaining amount changed since the drawdown was prepared` (או `...since the cancellation was prepared`) היא התנגשות של מקביליות אופטימית. בצעו שוב שאילתה על הרשומה, החליטו אם המשיכה או הביטול האחרים היו מכוונים, וחתמו על הוראה חדשה רק אם המצב החדש מקובל.
- רק החשבון המוסמך לשחרור שהוגדר יכול למשוך מנעילה מהימנה. היעד אינו יכול לשחרר אותה רק מפני שהוא עתיד לקבל את הכספים.
- שחרור בזירת מסחר תקף רק אחרי קבלת ההצעה ואחרי שהמצב מציין שהתשלום נשלח; ביטול מוגבל למצבים המוקדמים יותר של מחזור החיים.
- התפוגה משתמשת בזמן המוסמך של ספר החשבונות. אל תתייחסו לפסק זמן לפי השעון המקומי כהוכחה ש-`ExpireAssetLock` יעבור.
- כשל בעמלה שייך לצד ששולח את אותו שלב במחזור החיים. הפקידו כספים בנפרד בחשבון של הקונה, בחשבון של המוכר או של מי שיצר את הנעילה ובחשבון המוסמך לשחרור.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [מודל ההוראות של הנאמנות המובנית בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [בדיקות אינטגרציה של הנאמנות המובנית בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [שיטות לקוח הנאמנות של Python בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [דוגמת הנאמנות המובנית של Kotodama בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [נאמנות מובנית לנכסים](/he/blockchain/escrow.md)
- [נכסים חליפיים](./fungible-assets.md)
- [הרשאות ותפקידים](./permissions-and-roles.md)
