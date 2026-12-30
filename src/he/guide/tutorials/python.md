---
translation_locale: he
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[ביצוע ההעברה](/he/guide/tutorials/index.md#run-the-transfer)

`iroha-python` הוא ה-SDK של Python. השתמשו בו כדי לקרוא את מצב ספר החשבונות, לבנות עסקאות ולחתום עליהן, להמתין לסופיות ולהזרים אירועים. הוא דורש Python 3.10 ואילך. בנו אותו מאותה גרסת קוד כמו הצומת, כדי ששניהם ישתמשו באותו פורמט תעבורה.

[ההתחלה המהירה](#quickstart) פועלת מול רשת מקומית. הדוגמאות המאוחרות יותר פונות ל-Taira הציבורית ב-`https://taira.sora.org`. נקודת קצה יכולה להיות לקריאה בלבד ועדיין לדרוש חתימת חשבון קנונית או חתימת מפעיל של הרשת המדויקת; הדוגמאות האלה מסומנות בנפרד. דוגמאות שמשנות מצב הן תבניות של עסקאות, וכדי שאפשר יהיה לשלוח אותן נדרשים חשבון חותם אמיתי ב-Taira, מפתח פרטי, כוונת תשלום עמלה עם טיפוסים, די XOR של רשת הבדיקות והאימות שנקודת הקצה דורשת.

השתמשו בדוגמאות לפי הסדר הזה:

| שלב | להריץ מול Taira הציבורית? | מה צריך |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| קריאות אנונימיות של נתונים | כן | חבילות ה-wheel של ה-SDK מותקנות וגישה לרשת |
| קריאת נתונים באימות של חשבון או מפעיל | רק עם זהות משלכם שנקלטה | ה-`NetworkId` המדויק של Taira ומפתח החשבון או המפעיל המתאים |
| חתימה מקומית ובוני הוראות | אין קריאה לרשת עד `submit()` | הרחבת ה-native וחומר המפתח שלכם |
| עסקאות וקריאות שירות שמשנות מצב | רק עם חשבון משלכם שיש בו יתרה | החשבון החותם, המפתח הפרטי, ה-`NetworkId` המדויק של Taira, הצהרת כוונה לתשלום עמלה עם טיפוס, יתרה בנכס העמלה ואסימונים לנקודות הקצה |
| מקודדי המסגרות של Connect, קריפטוגרפיה וכלי עזר של GPU | מקומי בלבד | הרחבת ה-native; כלי העזר של GPU דורשים גם מנוע שתומך ב-CUDA |

## התקנה {#install}

בנו את שתי חבילות ה-wheel מתוך תיקיית השורש של מאגר Iroha, בגרסת הקוד שהצומת שלכם מריץ. ל-wheel של ה-native נדרשת ערכת הכלים הקבועה של Rust:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

הזרמה דרך WebSockets זקוקה גם לחבילה `websocket-client`, שהתוספת `ws` מתקינה. ודאו שהייצוא של ה-native נטען:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

בנאי חשבונות, מנתחי I105 מדויקים, בוני הוראות, חתימה, קריפטוגרפיה, כלי העזר ב-native של SoraFS, כלי העזר של GPU ומקודדי המסגרות של Connect דורשים את ה-wheel של ה-native. אימות החשבון מקבל כל אלגוריתם מפתח של הגרסה הזאת ומדיניות משוקללת מלאה של ריבוי חתימות; הוא דוחה רווחים מסביב לערך ומפתחות פגומים. כשאימות ה-native חסר, הפעולה נכשלת במפורש. החבילה הנפרדת `iroha-torii-client` יכולה לשלוח בקשות HTTP אנונימיות בלי ה-wheel של ה-native, אבל פעולות החשבון שלה עדיין זקוקות לו.

## התחלה מהירה {#quickstart}

התוכנית הזאת משתמשת במשתנים מתוך [הכנת רשת מקומית](/he/guide/tutorials/index.md#prepare-a-local-network).

### התחברות {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` הוא המספר שמזהי חשבון נושאים בתור קידומת הכתובת שלהם. ערכו 753 ברשת מקומית שנוצרה בכלי ו-369 ב-Taira.

### קריאה {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### שליחה ואישור {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

הפעולה `quote_and_sign` דורשת HTTPS. ברשת המקומית הזו שפועלת על גבי HTTP, הפרמטר `charge_limits` מגביל את העמלה ל־1 XOR. השתמשו ב־`draft.sign` ובמפתח הפרטי של Ed25519 כדי לחתום על העסקה עם מגבלה זו.

`submit_transaction_envelope_and_wait` חוזרת כשהעסקה מגיעה למצב `Applied`. שמרו את הגיבוב לפני השליחה. אם החיבור מתנתק או שההמתנה מגיעה לפסק זמן, קראו שוב את הסטטוס במקום לשלוח עסקה חדשה:

```python
print(client.get_transaction_status(tx_hash))
```

### הזרמת אירועים {#stream-events}

::: warning
הזרם פועל בזמן אמת בלבד. הוא אינו שולח אירועים שקרו לפני שנפתח, ולכן פתחו אותו בתהליכון אחר לפני השליחה.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### טיפול בשגיאות {#handle-errors}

| חריגה | משמעות |
| --- | --- |
| `ToriiError` | Torii דחה את הבקשה. קראו את `status`, `code`, `message` ו-`reject_code`. |
| `ToriiQueryError`, `ListQueryError` | השאילתה על האוסף אינה תקינה. |
| `TransactionStatusError` | העסקה נדחתה או שתוקפה פג. קראו את `hash_hex` ואת `status`. |
| `SseStreamError` | זרם האירועים הסתיים בשגיאה. קראו את `code` ואת `dropped_messages`. |

לשגיאה שנזרקת אחרי שעסקה חתומה נשלחה יש המאפיין `signed_transaction_hash_hex`. השתמשו בו כדי לברר את התוצאה.

## הגדרה משותפת {#shared-setup}

השתמשו בהגדרה הזאת לתבניות שמשנות מצב. לפני השליחה, החליפו כל ערך מציין מקום בחשבון חותם של Taira, במפתח פרטי, באסימון ובמזהי נכס וחשבון מהפריסה שלכם.

`authority` הוא החשבון שחותם על העסקה, ו-`private_key` חייב להתאים לו. הדוגמאות גוזרות את מזהה החשבון מן המפתח. עסקאות נקשרות ל-`NetworkId` המדויק של Taira, שנגזר מבלוק הבראשית; ה-UUID של השרשרת הוא תווית של הפריסה, לא זהות של עסקה. עמלות משתמשות בכוונת תשלום עם טיפוסים ובאומדן חי ומדויק, ללא תלות במטא-נתונים של היישום. מצייני המקום שלהלן אינם תקינים בכוונה, כדי שלא יישלחו בטעות.

איפוס של Taira משנה את מזהה הרשת. השוו את הערך שלכם לערך שהרשת מדווחת עליו ולהודעה של המפעיל:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

קריאות `Instruction.*` רק בונות מטענים של הוראות. `submit()` היא הנקודה שבה ה-SDK מקבל את אומדן העמלה החי, חותם על המטען המדויק שעבורו חושב האומדן, שולח אותו ל-Torii וממתין לסטטוס.

## עמלות וגז {#fees-and-gas}

עסקאות כתיבה דורשות `FeePaymentIntent` עם טיפוס ויתרה בנכס העמלה. ב-Taira, הברז הציבורי מספק XOR לבדיקות. ה-SDK של Python שולח את המטען הקבוע והלא חתום ל-Torii כדי לקבל אומדן עמלה מדויק, מוודא שהאומדן לא החליף את המשלם או את המטען, וחותם על הצהרת הכוונה שעבורה חושב האומדן. אל תציינו את בחירת העמלה במטא-נתונים של העסקה.

כלי העזר `submit()` שלמעלה מתחיל בהצהרת כוונה שבה החשבון החותם משלם, ומגבלות החיוב שלה ריקות בכוונה. `quote_and_sign()` ממלאת אותן מהאומדן החי לפני החתימה:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

לפני שאתם שולחים פעולות כתיבה, ודאו שלחשבון החותם יש די מנכס העמלה. מזהה הנכס ייחודי לכל רשת; זהו XOR ב-Taira:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

ודאו שהאומדן החי מחייב ב-`FEE_ASSET_DEFINITION`; העסקה אינה בוחרת את הנכס הזה דרך מטא-נתונים.

המטא-נתונים של היישום הם אופציונליים ואין להם משמעות לעניין העמלה:

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

אם אתם משמיטים את הצהרת הכוונה לתשלום העמלה, מקבלים אומדן בנכס לא צפוי, משנים את המטען אחרי האומדן או חותמים עם חשבון בלי יתרה, אסור לשלוח את העסקה.

## קריאות אנונימיות מ-Taira {#anonymous-taira-reads}

הקריאות האלה משתמשות בנקודות קצה של Taira שהגדרת הגבול שלהן בקטלוג מתירה קריאה אנונימית:

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

לעמוד יש `total` רק כשהבקשה מגדירה `include_total=True`.

`/v1/time/status` וכל תמונת מצב למפעיל תחת `/v1/sumeragi/*` דורשים חתימת מפעיל של הרשת המדויקת, אף שאינם משנים מצב. השתמשו ב-`request_json("GET", "/status")` למטען הסטטוס האנונימי של הצומת, ובהגדרת המפעיל שבהמשך לאבחון הקונצנזוס או השעון המקומי של הצומת. הסטטוס של הפעלת Connect הוא נקודת קצה של פרוטוקול נפרד, והוא דורש את אסימון הניהול של אותה הפעלה.

## בוני הוראות {#instruction-builders}

ה-SDK כולל פונקציות בנייה עם טיפוסים למשפחות ההוראות הנפוצות ביותר. הוראות אחרות אפשר [לייבא](#json-escape-hatch) מן ה-CLI או מ-SDK אחר. קטעי הקוד הבאים הם תבניות של עסקאות שמשנות את ספר החשבונות. הם לא נשלחו לרשת הבדיקות הציבורית Taira, מפני שלשם כך נדרש חשבון חותם.

העדיפו כלי עזר עם טיפוסים כשהם קיימים: הם מנרמלים ערכי Python ונכשלים מוקדם על מבנים לא תקינים. השתמשו ב-`Instruction.from_json` רק כשנחוצה לכם גרסת הוראה שאין לה כלי עזר ב-Python.

| משפחת הוראות | הממשק ב-Python |
| --- | --- |
| רישום | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` שמורה לכלים של בלוק הבראשית ושל האתחול |
| ביטול רישום | `unregister_trigger` |
| הנפקה ושריפה | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| העברה | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| מטא-נתונים ובקרות | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| הרשאות | `grant_account_permission`, `revoke_account_permission` |
| מחזור החיים של RWA | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| הרחבות ריפו וסליקה | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| נעילות נכסים מובנות | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, וכן כלי העזר `*_and_wait` של הלקוח |
| נאמנות מותנית | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, וכן כלי העזר `*_and_wait` של הלקוח |
| קריאות לחוזים | `TransactionDraft.add_contract_call` |
| תפקידים, רישום NFT, פרמטרים וגרסאות אחרות | `Instruction.from_json` עם הוראה מקודדת |

לתשלומים מותנים בסגנון נאמנות, ראו [נאמנות מובנית לנכסים](/he/blockchain/escrow.md#python-asset-locks). ל-Python יש כלי עזר לנעילות נכסים כלליות ולנאמנות מותנית, אבל לא לנאמנות לזירת מסחר.

### הגדרת דומיינים ולאחריה רישום חשבונות ונכסים {#set-up-domains-then-register-accounts-and-assets}

יצירה רגילה של דומיין עוברת דרך המתכנן ההצהרתי של כינויים, כדי שחכירת SNS, יכולות הבעלים, תנאי האומדן ומצב הדומיין ייבדקו יחד. צרו הצהרת כוונה `AliasSetupPlanRequestV1` ללא סודות באמצעות ה-SDK או שירות ההצטרפות שלכם, ואז השתמשו ב-`iroha app alias setup plan` וב-`iroha app alias setup apply`. רכיב הביצוע של ברירת המחדל דוחה את `Instruction.register_domain` אחרי בלוק הבראשית.

אחרי שתוכנית הגדרת הדומיין אושרה סופית, רשמו אובייקטים שבבעלות הדומיין. ברשת משותפת כגון Taira, השתמשו בדומיין ובמרחב שמות של חשבונות שהוקצו לכם.

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

החשבון החותם של העסקה הוא הבעלים של ההגדרה החדשה. `balance_scope_policy` הוא `Global` או `DataspaceRestricted`. `mintable` מקבל את הערכים `Infinitely`, `Once`, `Not` או `Limited(n)` שמודל הנתונים מקבל. השמיטו את `scale` כדי לקבל נכס מספרי ללא הגבלה.

### הנפקה, שריפה והעברה של נכסים {#mint-burn-and-transfer-assets}

הקריאות האלה משתמשות במזהה נכס קיים. רשמו קודם את הגדרת הנכס, ואז בנו את מזהה הנכס הממשי לחשבון שמחזיק בנכס: `<definition-id>#<account-id>`, ואחריו `#dataspace:<id>` ליתרה שמוגבלת למרחב נתונים אחד.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### העברת הבעלות {#transfer-ownership}

העברת בעלות משנה את מי ששולט בדומיין, בהגדרת הנכס או ב-NFT. השתמשו בבעלים הנוכחי כחשבון החותם של העסקה.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### הגדרה והסרה של מטא-נתונים {#set-and-remove-metadata}

ערכי מטא-נתונים חייבים להיות ניתנים להמרה ל-JSON. כשמשתמשים ב-`TransactionDraft`, החשבון החותם שב-`TransactionConfig` הופך לחשבון היעד כברירת מחדל.

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

כלי העזר ברמה הגבוהה לטיוטות פונה כברירת מחדל לחשבון החותם של העסקה:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### נכסים מהעולם האמיתי {#real-world-assets}

רכיב הביצוע של ברירת המחדל דוחה הוראות RWA, ולכן הדוגמאות האלה זקוקות לרשת שרכיב הביצוע שלה קולט אותן. ראו [נכסים מהעולם האמיתי](/he/blockchain/rwas.md).

כלי העזר של RWA משתמשים במטענים שאפשר להמיר ל-JSON עבור המטא-נתונים, המקור ומדיניות הבקר של כל נכס. `register_rwa` אינה מקבלת `id` או `owner`: סביבת הריצה יוצרת את ה-`RwaId`, והחשבון החותם של העסקה נעשה הבעלים הראשון.

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

אחרי שעסקת הרישום אושרה סופית, השתמשו ב-`FindRwas`, ב-`/v1/rwas`, באירוע RWA או בנקודות הקצה של הסייר כדי לגלות את המזהה שנוצר:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

הפעולות הבאות משתמשות במזהה `hash$domain` שנוצר:

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

העברה מלאה יכולה לשנות את `owned_by` במנה הקיימת. העברות חלקיות ומיזוגים יוצרים מנות צאצא חדשות.

### טריגרים {#triggers}

השתמשו בכלי העזר לרישום טריגרים כשמה שיש להריץ הוא רצף הוראות נוסף:

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` מפעילה רק טריגר שפועל לפי קריאה. ספר החשבונות דוחה אותה לטריגרי זמן ולטריגרים שפועלים לפני האישור הסופי. ל-Python אין כלי עזר שרושם טריגר שפועל לפי קריאה, ולכן רשמו אותו באמצעות ה-CLI כפי שמוצג ב[מתכון הטריגרים](/he/cookbook/triggers.md).

ל-Torii אין נקודת קצה שמציגה את רשימת הטריגרים הרשומים. מפעיל של צומת יכול לקרוא את ההיסטוריה של ההרצות שהושלמו באמצעות [לקוח מפעיל](#governance-runtime-and-admin-surfaces):

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` הוא `Success` או `Failure`. כדי לתשאל את הטריגרים הרשומים, השתמשו ב-CLI או ב-SDK של Rust.

### הוראות ריפו וסליקה {#repo-and-settlement-instructions}

כלי העזר לריפו ולסליקה דו-צדדית מוסיפים גרסאות הוראה ייעודיות לתחום בלי לבנות מטעני Norito ביד:

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

מזהה סליקה הוא `<reference>$<account>`, והחשבון שבו הוא אחד מן החשבונות שהסליקה מחייבת. לפני השליחה, כל חשבון אחר שהסליקה מחייבת צריך להעניק לחשבון החותם הרשאת `CanExecuteSettlement` לתנאים המדויקים.

### מוצא חלופי באמצעות JSON {#json-escape-hatch}

כשאין כלי עזר ב-Python, בנו את ההוראה בכלי אחר וייבאו אותה. `Instruction.from_json` מקבלת את הצורה המקודדת שה-CLI מדפיס עם `--emit-instructions`: מחרוזת JSON שמכילה את ה-Base64 של ההוראה המקודדת. היא אינה מקבלת אובייקט JSON שנכתב ביד עבור `Grant`, `Register` או `SetParameter`.

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` מקבלת את אותה הוראה מקודדת כבתים. ייבאו הוראות רק מכלי שאתם סומכים עליו: הצורה המקודדת אינה מראה מה ההוראה עושה.

השאירו בגבול העסקה את מסלול הטיוטה עם הטיפוסים: הוא שומר על `NetworkId` המדויק, על הצהרת הכוונה לתשלום העמלה ועל הכלל שהאומדן קודם לחתימה. שימוש ישיר ב-`TransactionBuilder` דורש אותם ערכים וגם אימות מפורש של אומדן חי, ולכן הוא אינו קיצור דרך לקוד יישום.

בהוראות שנוצרו בכלי או בהוראות אטומות, המירו ל-JSON ובחזרה לפני שאתם שומרים נתוני בדיקה:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## תהליכי עבודה עם עסקאות {#transaction-workflows}

השתמשו ב-`TransactionDraft` ביישומים שבונים כמה הוראות לפני החתימה. טיוטה מאפשרת לשמור במקום אחד הגדרות ברמת העסקה, כגון `ttl_ms`, `nonce` ומטא-נתונים, ואז לחתום פעם אחת:

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

ייצאו מניפסט דטרמיניסטי לסקירה, לביקורת או להעברה לארנק:

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

צרפו הוכחת פרטיות של נתיב לפני החתימה כשנתיב היעד דורש אותה:

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## שאילתות {#queries}

אוספים מחזירים מחלקות נתונים (dataclasses) במקום מילוני JSON גולמיים. לכל אחד מהם יש אותן שיטות:

| שיטה | תוצאה |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | עמוד אחד, עם `items` ו-`next_cursor` |
| `iter(...)` | כל שורה תואמת, עמוד אחר עמוד |
| `rows(select=, aggregate=, ...)` | עמוד אחד של אובייקטי JSON עם שדות נבחרים או מצרפיים |
| `count(filter)` | מספר השורות התואמות |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

ללקוח יש האוספים `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` ו-`contract_events`. לאוספי היסטוריה, כגון `transactions`, יש סדר קבוע מן החדש לישן, והם דוחים את `sort` ואת `include_total`.

כשלנקודת קצה של Torii אין עטיפה עם טיפוסים, השתמשו בכלי העזר הכלליים לבקשות:

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

לחשבון יחיד יש אוספים משלו. העבירו מזהה חשבון I105 קנוני:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` מציגה את רשימת החשבונות שמחזיקים בנכס.

## אירועים {#events}

`stream_events` מחזירה רשומה עם טיפוסים לכל אירוע, כגון `TransactionEvent`, `BlockEvent` או `ProofVerifiedEvent`. סוגים אחרים מגיעים בתור `GenericEvent`. העבירו `with_metadata=True` כשאתם זקוקים לשם אירוע ה-SSE, למזהה, לרמז הניסיון החוזר ולמטען הגולמי. העדכון הקנוני `/v1/events/sse` פועל בזמן אמת בלבד: הוא אינו שולח מזהים לשליחה חוזרת ואינו שומר יומן לשליחה חוזרת, ולכן כלי העזר האלה אינם כוללים ארגומנט של סמן או של המשך. התחברות מחדש פותחת הרשמה חדשה וייתכן בה פער; כשנחוצה היסטוריה מלאה של ספר החשבונות, השתמשו ב-`/v1/blocks/stream` מגובה ידוע.

מסנן יכול להשתמש בשדות `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` ו-`proof_envelope_hash`. אין מסנן לאירועי טריגר. הדוגמאות האלה ממתינות לאירועים חיים, ולכן הריצו אותן מול צומת שבו הזרם מופעל ופעיל.

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## מפתחות וכתובות {#keys-and-addresses}

ה-SDK חושף כלי עזר לחתימה מקומית לכל אלגוריתם חתימה שהודר לתוך הרחבת ה-native. כלי העזר האלה אינם קוראים ל-Taira, אבל הם דורשים את הרחבת ה-native:

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`, `derive_keypair_from_seed()` ו-`AccountAddress.from_account()` משתמשות ב-ML-DSA-65 (`ml-dsa`), אלא אם אתם נוקבים באלגוריתם אחר. `draft.quote_and_sign()` ו-`draft.sign()` מקבלות מפתחות Ed25519 בלבד.

השתמשו ב-`supported_crypto_algorithms()` כדי לראות במה חבילת ה-wheel שלכם תומכת. כלי העזר הכלליים משתמשים בתוויות קנוניות של אלגוריתמים, ופועלים עם Ed25519, secp256k1, ML-DSA, GOST, BLS ו-SM2 כשהאלגוריתמים האלה כלולים בהידור:

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### קריפטוגרפיית SM הסינית {#chinese-sm-cryptography}

ה-SDK של Python חושף גם כלי עזר כלליים ל-SM2 וגם כלי נוחות ייעודיים ל-SM2. השתמשו בפרסום היכולות של הצומת כדי לבחור את המזהה המבחין של SM2 שרשת היעד מצפה לו:

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` מראה אם הצומת מקבל אלגוריתמים ממשפחת SM במדיניות הנוכחית שלו. אותו פרסום כולל את מדיניות הגיבוב של SM ואת סטטוס ההאצה, וזה מועיל כשמחליטים אם להפעיל תהליכים ייעודיים ל-SM2:

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

התייחסו למטען היכולות המאומת כאל המקור הקובע לגבי הצומת הפרוס. אל תשלחו עסקה שנחתמה ב-SM2 אלא אם `crypto.sm.enabled` הוא true ומדיניות החתימה המפורסמת מתירה אותה.

### מפתחות GOST ומפתחות פוסט-קוונטיים {#gost-and-post-quantum-keys}

השתמשו ב-API הקריפטוגרפי הכללי לקבוצות הפרמטרים של GOST R 34.10-2012 ולחתימות פוסט-קוונטיות ML-DSA (`ml-dsa`). אותו אובייקט של זוג מפתחות מטפל בחתימה, באימות ובייצוא multihash:

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

הפעילו תהליכים של GOST ותהליכים פוסט-קוונטיים רק לפי פרסום היכולות המאומת ובעל הטיפוסים של הצומת:

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

אם צומת אינו מפרסם את האלגוריתם שאתם צריכים, השתמשו במפתח רק לתהליכים מקומיים או לא מקוונים. אל תשלחו לאותו צומת עסקאות שנחתמו באלגוריתם הזה.

## יצירת לקוח לפי התצורה {#config-aware-client-creation}

השתמשו ב-`resolve_torii_client_config` כשהיישום קורא את הגדרות הצומת מקובץ ועדיין זקוק לעקיפות ייעודיות לסביבה או לבדיקה:

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## מינויים {#subscriptions}

קריאות של מינויים ופונקציות לבניית טיוטות עוברות בירושה מלקוח Torii המשותף ש-`iroha_python.ToriiClient` משתמש בו. כל שינוי נקלט עם חתימת חשבון קנונית שקשורה לגוף הבקשה, ומחזיר טיוטה לא חתומה. Torii לעולם אינו מקבל מפתח פרטי ואינו שולח את הטיוטה בשבילכם.

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

לטיוטה של תוכנית או של שימוש, מסרו את המטען המדויק ואת הודעת החתימה לארנק המקומי של החשבון המתאים, ודאו בו את הפעולה המבוקשת, הרכיבו את העסקה החתומה ושלחו אותה בשרשרת העיבוד הרגילה של עסקאות. ה-SDK של Python מוודא שהודעת החתימה היא הגיבוב הקנוני של המטען שהוחזר, אבל הארנק נשאר אחראי לפענח את העסקה ולאשר אותה לפני החתימה. ל-SDK של Python אין כלי עזר שמוסיף לעסקה את ה-`tx_instructions` של הטיוטות האחרות.

## התחברות {#connect-1}

בנו ונתחו כתובות URI של Connect באופן מקומי. זהות Connect קושרת את ה-SID ל-`NetworkId` המדויק, למפתח הציבורי של היישום ולערך החד-פעמי:

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

רשמו את התצוגה המקדימה המדויקת הזאת רק כשצומת היעד חושף את Connect. יצירת הפעלה מחזירה ארבעה אסימוני bearer ייעודיים לתפקידים. נקודת הקצה לסטטוס של הפעלה אחת דורשת את אסימון הניהול; הסטטוס המצרפי הוא נקודת קצה למפעילים.

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

הארנק משיב במסגרת `ConnectControlApprove` שנושאת טקסט מוצפן של ML-KEM-768. אמתו קודם את חתימת הארנק. אחר כך שחזרו את מפתחות ההפעלה באמצעות המפתח הפרטי של התצוגה המקדימה, והצפינו הודעות בהפעלה ששומרת מצב:

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## ממשקי ממשל, סביבת ריצה וניהול {#governance-runtime-and-admin-surfaces}

קריאות של נתוני ממשל מאומתות באמצעות חשבון. השתמשו בחשבון החותם ובזוג המפתחות מתוך [הגדרה משותפת](#shared-setup), וקשרו כל קריאה לכלי עזר ל-`NetworkId` המדויק של Taira שנגזר מבלוק הבראשית:

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

צרו לקוח נפרד לקריאות של מפעיל. טענו בזמן ריצה את מפתח המפעיל שברשימת ההיתרים וקשרו אותו ל-`NetworkId` המדויק של Taira; אסימוני bearer ו-`x-api-token` אינם מחליפים את החתימה הזאת:

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

רשת משנה את סביבת זמן הריצה שלה באמצעות ערכות שינויים שהפרלמנט של SORA מתזמן. הלקוח חותם על בקשות המפעיל האלה באמצעות ה־`OperatorSigningContext` שלו. קריאות הרשימה והגרסאות מחזירות דוחות. קריאות ההצעה, הביטול והעדות רק מנסחות טיוטת הוראות: חתמו על `tx_instructions` שהוחזרו ושלחו אותן בעסקה נפרדת.

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

חתימת המפעיל אינה מעניקה שום הרשאה בשרשרת. החשבון ששולח הצעה צריך את `CanProposeRuntimeChangeSet`. הצומת מצהיר רק על סביבת ריצה עוקבת שהגרסה שלו מריצה, ורק כל עוד המפתח שלו חבר בוועדה. אין קריאת הפעלה: הרשת מפעילה בעצמה ערכת שינויים שאושרה. לכללי ההודעה המוקדמת, הבעות התמיכה וההפעלה, ראו [השלבים של ערכת שינויים](/he/blockchain/governance.md#stages-of-a-change-set).

## סטטוס, קונצנזוס וטלמטריית רשת {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## כלי עזר ל-SoraFS, ל-UAID ול-Kaigi {#sorafs-uaid-and-kaigi-helpers}

כלי העזר האלה זמינים כאשר צומת היעד חושף את נקודות הקצה המתאימות של SORA Nexus. התייחסו לרשימות ריקות כתשובה תקפה: ייתכן שב־Taira הציבורית המסלול פעיל אך אין נתונים עבור המניפסט או ה־UAID שבדוגמה.

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## כלי עזר ל-Norito RPC ול-GPU {#norito-rpc-and-gpu-helpers}

השתמשו ב-`NoritoRpcClient` כשכבר יש לכם בתים של Norito ואתם צריכים לקרוא לנקודת קצה בינארית של Torii. הדוגמה דורשת מעטפת חתומה מתבנית עסקה קודמת:

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

כלי העזר של CUDA מחזירים `None` כשהמנוע אינו זמין, כך שיישומים יכולים לעבור למימושים סקלריים:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## הכיסוי הנוכחי {#current-coverage}

ה-SDK של Python כולל כלי עזר עבור:

- שליחה, סטטוס, שאילתות ותהליכי ניהול של Torii
- בוני הוראות עם טיפוסים ל-ISI נפוצות ולהרחבות ייעודיות לתחום
- טיוטות עסקה, מניפסטים, חתימה ותהליכי עבודה עם מעטפות של עסקאות חתומות
- זרמי אירועים חיים ומסננים עם טיפוסים; זרמי בלוקים שאושרו סופית מספקים את ההיסטוריה המלאה
- קריאות של מינויים וטיוטות מינוי לא חתומות
- פונקציות בנייה לשיחות Kaigi פרטיות ולשיחות מסוג מוגדר; ראו [Kaigi](/he/guide/tutorials/kaigi.md)
- כתובות חשבון, כלי עזר לחתימה בכל האלגוריתמים, המרת multihash הלוך ושוב, SM2, GOST, ML-DSA, BLS וטיפול במפתחות חסויים
- כתובות URI, הפעלות, מסגרות, כלי עזר להצפנה וניהול המרשם של Connect
- עטיפות לנקודות הקצה של ממשל, שדרוג סביבת הריצה, Sumeragi, ניהול הצומת, SoraFS, UAID ו-Kaigi, כשהצומת חושף את התכונות האלה

אין בו ארנק מזומן לא מקוון של Kagemusha, אין פונקציות בנייה לנאמנות לזירת מסחר, ואין כלי עזר שמחשב אומדן וחותם במפתח שאינו Ed25519.

## חומר עזר במאגר המקור {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

הקבצים האלה הם מקור האמת לממשק ה-Python בגרסת הקוד הקבועה של ה-workspace.
