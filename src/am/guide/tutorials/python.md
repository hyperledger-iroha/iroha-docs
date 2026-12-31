---
translation_locale: am
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
---

# Python {#python}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

`iroha-python` የPython SDK ነው። የመዝገቡን ሁኔታ ለማንበብ፣ ግብይቶችን ለመገንባትና ለመፈረም፣ የመጨረሻ ውሳኔ እስኪያገኙ ለመጠበቅና ክስተቶችን በዥረት ለመቀበል ይጠቀሙበት። Python 3.10 ወይም ከዚያ በኋላ የወጣ ስሪት ያስፈልገዋል። ሁለቱም ተመሳሳይ የውሂብ ማስተላለፊያ ቅርጽ እንዲጠቀሙ ኖዱ ከተገነባበት የምንጭ ኮድ ክለሳ ይገንቡት።

[ፈጣን መነሻው](#quickstart) የሚሠራው ከአካባቢ አውታረ መረብ ጋር ነው። ቀጥለው የሚመጡት ምሳሌዎች በ`https://taira.sora.org` ላይ ለሚገኘው ይፋዊው Taira የተዘጋጁ ናቸው። አንድ መስመር ለንባብ ብቻ የሚያገለግል ቢሆንም መደበኛ የመለያ ፊርማ ወይም ለዚያው አውታረ መረብ የተለየ የኦፕሬተር ፊርማ ሊፈልግ ይችላል። እንዲህ ያሉት ምሳሌዎች በተለየ ምልክት ተለይተዋል። ለውጥ የሚያደርጉት ምሳሌዎች የግብይት አብነቶች ናቸው። እነዚህን ከማስገባትዎ በፊት በTaira ላይ የተመዘገበና ለግብይቱ ኃላፊነት ያለበት መለያ፣ የግል ቁልፍ፣ የውሂብ ዓይነቱ የተወሰነ የአገልግሎት ክፍያ ዕቅድ፣ በቂ የሙከራ መረብ XOR እና የታለመው መስመር የሚፈልገው የማንነት ማረጋገጫ ያስፈልጉዎታል።

ምሳሌዎቹን በዚህ ቅደም ተከተል ይጠቀሙ፦

| ደረጃ | በይፋዊው Taira ላይ ማስኬድ ይቻላል? | የሚያስፈልግዎት |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| ማንነትን የማይገልጹ የንባብ ጥሪዎች | አዎ | የተጫኑ የSDK ዊል ጥቅሎችና የመረብ መዳረሻ |
| የመለያው ወይም የኦፕሬተሩ ማንነት የሚረጋገጥባቸው ንባቦች | በመረቡ ተቀባይነት ባገኘው የራስዎ ማንነት ብቻ | ትክክለኛው የTaira `NetworkId` እና ተዛማጁ የመለያ ወይም የኦፕሬተር ቁልፍ |
| በራስዎ መሣሪያ ላይ መፈረምና የትእዛዝ መገንቢያዎች | `submit()` እስኪጠራ ድረስ የመረብ ጥሪ የለም | ለሥርዓቱ በቀጥታ የተገነባው ቅጥያና የራስዎ ቁልፍ ውሂብ |
| ሁኔታን የሚለውጡ ግብይቶችና የአገልግሎት ጥሪዎች | ገንዘብ ባለው የራስዎ መለያ ብቻ | ኃላፊነት ያለበት መለያ፣ የግል ቁልፍ፣ ትክክለኛው የTaira `NetworkId`፣ ዓይነቱ የተወሰነ የአገልግሎት ክፍያ ዕቅድ፣ ለክፍያው የሚውለው ንብረት ቀሪ ሒሳብና የመስመር ቶከኖች |
| የConnect ፍሬም ኮዴኮች፣ ምስጠራና የGPU አጋዥ ተግባራት | በራስዎ መሣሪያ ላይ ብቻ | ለሥርዓቱ በቀጥታ የተገነባ ቅጥያ። የGPU አጋዥ ተግባራት በተጨማሪ CUDA የሚደግፍ የጀርባ ሥርዓት ይፈልጋሉ |

## መጫን {#install}

በIroha ኮድ ማከማቻ ሥር ማውጫ ውስጥ ሆነው ሁለቱንም የዊል ጥቅሎች ኖድዎ ከሚያስኬደው ክለሳ ይገንቡ። ለሥርዓቱ በቀጥታ ለሚገነባው የዊል ጥቅል ስሪቱ የተወሰነው የRust መሣሪያዎች ስብስብ ያስፈልግዎታል፦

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

በWebSockets በኩል ዥረት ለመቀበል በተጨማሪ `ws` የተባለው ተጨማሪ አማራጭ የሚጭነው `websocket-client` ጥቅል ያስፈልጋል። ለሥርዓቱ በቀጥታ የተገነባው ሞጁል ወደ ውጭ የሚያቀርባቸው አካላት መጫናቸውን ያረጋግጡ፦

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

መለያ ለሚፈጥሩ ፋንክሽኖች፣ የI105 ቅርጽን በጥብቅ ለሚከተሉ ተንታኞች፣ ለትእዛዝ መገንቢያዎች፣ ለመፈረም፣ ለምስጠራ ክዋኔዎች፣ በሥርዓቱ ላይ በቀጥታ ለሚሠሩ የSoraFS አጋዥ ተግባራት፣ ለGPU አጋዥ ተግባራትና ለConnect ፍሬም ኮዴኮች በሥርዓቱ ላይ በቀጥታ የሚሠራ ኮድ የያዘው የwheel ጥቅል ያስፈልጋል። የመለያ ማረጋገጫው በዚህ ልቀት የሚደገፉትን ሁሉንም የቁልፍ አልጎሪዝሞችና ለእያንዳንዱ ፈራሚ ክብደት የሚመድቡ የተሟሉ ባለብዙ ፊርማ ፖሊሲዎችን ይቀበላል። በመጀመሪያው ወይም በመጨረሻው ላይ ክፍተት ያለውን ግብዓትና ቅርጻቸው የተሳሳተ ቁልፎችን ውድቅ ያደርጋል። በሥርዓቱ ላይ በቀጥታ የሚሠራው የማረጋገጫ ክፍል ከሌለ ማረጋገጡ አይሳካም፣ ስህተቱም በግልጽ ይገለጻል። ለብቻው የሚቀርበው `iroha-torii-client` ጥቅል ያለዚህ የwheel ጥቅል የጠያቂውን ማንነት የማይገልጹ የHTTP ጥያቄዎችን መላክ ይችላል። ሆኖም ለመለያ ክዋኔዎቹ አሁንም ያስፈልገዋል።

## ፈጣን መነሻ {#quickstart}

ይህ ፕሮግራም [የአካባቢ አውታረ መረብ ማዘጋጀት](/am/guide/tutorials/index.md#prepare-a-local-network) በሚለው ክፍል የተገለጹትን ተለዋዋጮች ይጠቀማል።

### መገናኘት {#connect}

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

`chain_discriminant` የመለያ ID እንደ አድራሻ ቅድመ ቅጥያ የሚይዙት ቁጥር ነው። በተፈጠረ የአካባቢ አውታረ መረብ ላይ 753፣ በTaira ላይ ደግሞ 369 ነው።

### ማንበብ {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### ማስገባትና ማረጋገጥ {#submit-and-confirm}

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

`quote_and_sign` HTTPS ይፈልጋል። በዚህ የአካባቢ HTTP አውታረ መረብ ላይ `charge_limits` ከፍተኛውን ክፍያ 1 XOR ያደርጋል። ይህን ገደብ የያዘውን ግብይት ለመፈረም `draft.sign` እና የEd25519 የግል ቁልፍ ይጠቀሙ።

የግብይቱ ሁኔታ `Applied` ሲሆን `submit_transaction_envelope_and_wait` ውጤቱን ይመልሳል። ግብይቱን ከማስገባትዎ በፊት ሃሹን ያስቀምጡ። ግንኙነቱ ከተቋረጠ ወይም የመጠበቂያ ጊዜው ካበቃ አዲስ ግብይት ከመላክ ይልቅ ሁኔታውን እንደገና ያንብቡ፦

```python
print(client.get_transaction_status(tx_hash))
```

### ክስተቶችን በዥረት መቀበል {#stream-events}

::: warning
ዥረቱ በወቅቱ የሚከሰተውን ብቻ ያስተላልፋል። ከመከፈቱ በፊት የተከሰቱ ክስተቶችን ስለማይልክ ግብይቱን ከማስገባትዎ በፊት በሌላ የአፈጻጸም ክር ውስጥ ይክፈቱት።
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### ስህተቶችን ማስተናገድ {#handle-errors}

| ልዩ ሁኔታ | ትርጉም |
| --- | --- |
| `ToriiError` | Torii ጥያቄውን ውድቅ አድርጎታል። `status`፣ `code`፣ `message` እና `reject_code` ያንብቡ። |
| `ToriiQueryError`፣ `ListQueryError` | የስብስቡ የንባብ ጥያቄ ትክክለኛ አይደለም። |
| `TransactionStatusError` | ግብይቱ ውድቅ ተደርጓል ወይም ጊዜው አልፎበታል። `hash_hex` እና `status` ያንብቡ። |
| `SseStreamError` | የክስተት ዥረቱ በስህተት ተቋርጧል። `code` እና `dropped_messages` ያንብቡ። |

የተፈረመ ግብይት ከተላከ በኋላ የሚነሳ ስህተት `signed_transaction_hash_hex` የሚባል ባህሪ አለው። የግብይቱን ውጤት ለማፈላለግ ይጠቀሙበት።

## የጋራ ቅንብር {#shared-setup}

ሁኔታን ለሚለውጡ አብነቶች ይህን ቅንብር ይጠቀሙ። ግብይቱን ከማስገባትዎ በፊት እያንዳንዱን ቦታ ያዥ ከራስዎ ሥርዓት በተገኘው ተዛማጅ እሴት ይተኩ። እነዚህም በTaira ላይ ኃላፊነት ያለበት መለያ፣ የግል ቁልፍ፣ ቶከንና የንብረት ወይም የመለያ ID ናቸው።

`authority` ግብይቱን የሚፈርመውና ኃላፊነት ያለበት መለያ ነው። `private_key` ከዚያ መለያ ጋር መዛመድ አለበት። ምሳሌዎቹ የመለያውን ID ከቁልፉ ያመነጫሉ። ግብይቶች ከTaira የጀነሲስ ብሎክ ከሚገኘው ትክክለኛ `NetworkId` ጋር ይታሰራሉ። የሰንሰለቱ UUID የሚለየው የተሰማራውን ሥርዓት ነው። የግብይት መታወቂያ አይደለም። የአገልግሎት ክፍያዎች ከመተግበሪያው ሜታዳታ ተለይተው የውሂብ ዓይነቱ በተወሰነ የክፍያ ዕቅድና በወቅቱ በሚገኝ ትክክለኛ የክፍያ ግምት ይወሰናሉ። ከታች ያሉት ቦታ ያዥ እሴቶች በስህተት እንዳይቀርቡ ሆን ተብሎ ተቀባይነት እንዳይኖራቸው ተደርጓል።

Taira ወደ መነሻ ሁኔታው ሲመለስ የአውታረ መረቡ ID ይቀየራል። ያለዎትን እሴት አውታረ መረቡ ከሚያሳየውና ኦፕሬተሩ ካስታወቀው ጋር ያመሳክሩ፦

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

የ`Instruction.*` ጥሪዎች የትእዛዝ ይዘቶችን ብቻ ይገነባሉ። SDK ወቅታዊውን የአገልግሎት ክፍያ ግምት የሚያገኘው፣ ግምቱ የተሰጠበትን ይዘት ሳይቀይር የሚፈርመው፣ ወደ Torii የሚልከውና የሁኔታ መረጃ የሚጠብቀው `submit()` ሲጠራ ነው።

## የአገልግሎት ክፍያዎችና ጋዝ {#fees-and-gas}

ወደ መዝገቡ ለሚጽፉ ግብይቶች ዓይነቱ የተወሰነ `FeePaymentIntent` እና የአገልግሎት ክፍያውን ለመሸፈን የሚበቃ የንብረት ቀሪ ሒሳብ ያስፈልጋሉ። በTaira ላይ ይፋዊው የሙከራ ቶከን ማከፋፈያ የሙከራ መረቡን XOR ያቀርባል። የPython SDK ትክክለኛውን የአገልግሎት ክፍያ ግምት ለማግኘት የተወሰነውን ያልተፈረመ ይዘት ወደ Torii ይልካል። በተመለሰው ግምት ውስጥ ከፋዩም ሆነ ይዘቱ አለመቀየሩን ያረጋግጥና ግምቱ በተሰጠበት የክፍያ ዕቅድ ላይ ይፈርማል። የአገልግሎት ክፍያ ምርጫን በግብይት ሜታዳታ ውስጥ አያስገቡ።

ከላይ ያለው የ`submit()` አጋዥ ተግባር የሚጀምረው ለግብይቱ ኃላፊነት ያለበት መለያ ክፍያውን በሚሸፍንበት ዕቅድ ነው። በዕቅዱ ውስጥ የክፍያ ገደቦቹ ሆን ተብሎ ባዶ ይተዋሉ። `quote_and_sign()` ከመፈረሙ በፊት ገደቦቹን ከወቅታዊው ግምት ይሞላል፦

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

መዝገቡን የሚቀይሩ ጥያቄዎችን ከመላክዎ በፊት ኃላፊነት ያለበት መለያ ለአገልግሎት ክፍያ የሚውለውን ንብረት በበቂ መጠን መያዙን ያረጋግጡ። የንብረቱ ID እንደ አውታረ መረቡ ይለያያል። በTaira ላይ ይህ ንብረት XOR ነው፦

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

በወቅቱ የተገኘው የአገልግሎት ክፍያ ግምት በ`FEE_ASSET_DEFINITION` እንደሚያስከፍል ያረጋግጡ። ግብይቱ ያንን ንብረት በሜታዳታ አይመርጥም።

የመተግበሪያ ሜታዳታ ማካተት አማራጭ ነው፣ የአገልግሎት ክፍያውን ለመወሰንም አያገለግልም፦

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

የክፍያ ዓላማውን ከተዉ፣ ላልተጠበቀ ንብረት የክፍያ ግምት ከተቀበሉ፣ ከግምቱ በኋላ ጭነቱን ከቀየሩ ወይም ገንዘብ ባልተሞላ መለያ ከፈረሙ፣ ግብይቱን ማስገባት የለብዎትም።

## ማንነት ሳይገለጽ ከTaira ማንበብ {#anonymous-taira-reads}

እነዚህ ጥሪዎች የሚጠቀሙት በካታሎጉ ደንብ መሠረት ማንነትን ሳይገልጹ ማንበብ የሚፈቀድባቸውን የTaira መስመሮች ነው፦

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

ገጹ `total` የሚኖረው በጥያቄው ውስጥ `include_total=True` ተብሎ ሲወሰን ብቻ ነው።

`/v1/time/status` እና እያንዳንዱ የ`/v1/sumeragi/*` የኦፕሬተር የአንድ ጊዜ ሁኔታ ቅጂ ሁኔታን ባይለውጡም ከተጠቀሰው መረብ ጋር በትክክል የተሳሰረ የኦፕሬተር ፊርማ ይፈልጋሉ። ማንነትዎን ሳይገልጹ የኖዱን ሁኔታ የሚያሳየውን ይዘት ለማግኘት `request_json("GET", "/status")` ይጠቀሙ። የስምምነት ሂደቱን ወይም የኖዱን ውስጣዊ ሰዓት ለመመርመር ከታች ያለውን የኦፕሬተር ቅንብር ይጠቀሙ። የConnect ክፍለ ጊዜ ሁኔታ የራሱ የፕሮቶኮል መስመር አለው፣ የዚያ ክፍለ ጊዜ ማስተዳደሪያ ቶከንም ይፈልጋል።

## የትእዛዝ መገንቢያዎች {#instruction-builders}

SDK በብዛት ለሚያገለግሉት የትእዛዝ ምድቦች የውሂብ ዓይነታቸው የተገለጸ መገንቢያዎችን ያቀርባል። ሌሎች ትእዛዞችን ከCLI ወይም ከሌላ SDK [ማስመጣት](#json-escape-hatch) ይችላሉ። የሚከተሉት የኮድ ክፍሎች በመዝገቡ ላይ ለውጥ ለሚያደርጉ ግብይቶች የሚያገለግሉ አብነቶች ናቸው። ግብይቶቹን ለማስገባት የሚፈርም መለያ ስለሚያስፈልግ ለTaira ይፋዊ የሙከራ መረብ አልተላኩም።

የውሂብ ዓይነት የተወሰነላቸው አጋዥ ተግባራት ካሉ ቅድሚያ ይስጧቸው። የPython እሴቶችን ወደ ወጥ ቅርጽ ይቀይራሉ፣ ቅርጹ ትክክል ካልሆነም ገና ከጅምሩ ስህተት አሳይተው ይቆማሉ። `Instruction.from_json` የሚጠቀሙት የPython አጋዥ ተግባር የሌለው የትእዛዝ ዓይነት ሲፈልጉ ብቻ ነው።

| የትእዛዝ ምድብ | የPython በይነገጽ |
| --- | --- |
| መመዝገብ | `register_account`፣ `register_asset_definition`፣ `register_dataspace_asset_definition`፣ `register_rwa`፣ `register_time_trigger`፣ `register_precommit_trigger`፣ `register_scheduled_contract_call`። `register_domain` ለጀነሲስ ብሎክ ማዘጋጃና ለሥርዓት ማስጀመሪያ መሣሪያዎች ብቻ የተመደበ ነው |
| ምዝገባ መሰረዝ | `unregister_trigger` |
| አዲስ ዩኒቶችን መፍጠር/ዩኒቶችን ከስርጭት ማስወጣት | `mint_asset_quantity`፣ `burn_asset_quantity`፣ `mint_trigger_repetitions`፣ `burn_trigger_repetitions` |
| ማስተላለፍ | `transfer_asset_quantity`፣ `transfer_asset_batch`፣ `transfer_domain`፣ `transfer_asset_definition`፣ `transfer_nft`፣ `transfer_rwa`፣ `force_transfer_rwa` |
| ሜታዳታና መቆጣጠሪያዎች | `set_account_key_value`፣ `remove_account_key_value`፣ `set_asset_transfer_availability`፣ `set_rwa_controls`፣ `set_rwa_key_value`፣ `remove_rwa_key_value` |
| ፈቃዶች | `grant_account_permission`፣ `revoke_account_permission` |
| የRWA የሕይወት ዑደት | `merge_rwas`፣ `redeem_rwa`፣ `freeze_rwa`፣ `unfreeze_rwa`፣ `hold_rwa`፣ `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| የመልሶ ግዥና የሒሳብ ማወራረጃ ቅጥያዎች | `repo_initiate`፣ `repo_unwind`፣ `repo_margin_call`፣ `settlement_dvp`፣ `settlement_pvp` |
| አብሮገነብ የንብረት መቆለፊያዎች | `open_asset_lock`፣ `drawdown_asset_lock`፣ `cancel_asset_lock`፣ `expire_asset_lock` እንዲሁም የደንበኛው `*_and_wait` አጋዥ ተግባራት |
| በቅድመ ሁኔታ የሚሠራ ኤስክሮ | `open_conditional_escrow`፣ `attest_escrow_condition`፣ `expire_conditional_escrow` እንዲሁም የደንበኛው `*_and_wait` አጋዥ ተግባራት |
| የውል ጥሪዎች | `TransactionDraft.add_contract_call` |
| ሚናዎች፣ የNFT ምዝገባ፣ ግቤቶችና ሌሎች ዓይነቶች | `Instruction.from_json` ኮድ ከተደረገ ትእዛዝ ጋር |

እንደ ኤስክሮ ለሚሠሩ ቅድመ ሁኔታ ያላቸው ክፍያዎች [አብሮገነብ የንብረት ኤስክሮ](/am/blockchain/escrow.md#python-asset-locks) ይመልከቱ። Python ለአጠቃላይ የንብረት መቆለፊያዎችና በቅድመ ሁኔታ ለሚሠራ ኤስክሮ አጋዥ ተግባራት አሉት፤ ለገበያ መድረክ ኤስክሮ ግን የሉትም።

### ጎራዎችን ማዘጋጀት፣ ከዚያም መለያዎችንና ንብረቶችን መመዝገብ {#set-up-domains-then-register-accounts-and-assets}

በተለመደው ሂደት ጎራ የሚፈጠረው የሚፈለገውን ሁኔታ በሚገልጽ የተለዋጭ ስም ዕቅድ አዘጋጅ አማካይነት ነው። ይህም የSNS ሊዝ፣ የባለቤቱ መብቶች፣ የክፍያ ግምት መቆጣጠሪያውና የጎራው ሁኔታ በአንድነት እንዲፈተሹ ያደርጋል። በSDK ወይም ተጠቃሚዎችን ወደ ሥርዓቱ በሚያስገባው አገልግሎትዎ ሚስጥር የማይዝ የ`AliasSetupPlanRequestV1` ዕቅድ ይፍጠሩ፣ ከዚያም `iroha app alias setup plan` እና `iroha app alias setup apply` ይጠቀሙ። ከጀነሲስ ብሎክ በኋላ ነባሪው አስፈጻሚ `Instruction.register_domain`ን ውድቅ ያደርጋል።

የጎራ ማዘጋጃ ዕቅዱ በመዝገቡ ላይ ከጸደቀ በኋላ ጎራው ባለቤት የሆነባቸውን የመዝገብ አካላት ይመዝግቡ። እንደ Taira ባለ የጋራ አውታረ መረብ ላይ ለእርስዎ የተመደቡትን ጎራና የመለያ ስም ክልል ይጠቀሙ።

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

የአዲሱ የንብረት ዓይነት መግለጫ ባለቤት ለግብይቱ ኃላፊነት ያለበት መለያ ነው። የ`balance_scope_policy` እሴት `Global` ወይም `DataspaceRestricted` ነው። `mintable` የውሂብ ሞዴሉ የሚፈቅዳቸውን `Infinitely`፣ `Once`፣ `Not` ወይም `Limited(n)` እሴቶች ይቀበላል። ለቁጥራዊ ንብረት ገደብ ካልተጣለ `scale`ን አያካትቱ።

### የንብረት ዩኒቶችን መፍጠር፣ ከስርጭት ማስወጣትና ማስተላለፍ {#mint-burn-and-transfer-assets}

እነዚህ ጥሪዎች ቀድሞ ያለ የንብረት ID ይጠቀማሉ። መጀመሪያ የንብረት ዓይነት መግለጫውን ይመዝግቡ። ከዚያ የንብረቱ ባለቤት ለሆነው መለያ የተለየውን የንብረት ID በ`<definition-id>#<account-id>` ቅርጽ ይገንቡ። ቀሪ ሒሳቡ በአንድ የውሂብ ቦታ ብቻ የተገደበ ከሆነ በመጨረሻ ላይ `#dataspace:<id>` ይጨምሩ።

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### ባለቤትነትን ማስተላለፍ {#transfer-ownership}

ባለቤትነትን ማስተላለፍ ጎራውን፣ የንብረት ዓይነት መግለጫውን ወይም NFT-ን የሚቆጣጠረውን አካል ይቀይራል። ለግብይቱ ኃላፊነት የሚኖረው የአሁኑ ባለቤት መለያ እንዲሆን ያድርጉ።

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### ሜታዳታ ማስቀመጥና ማስወገድ {#set-and-remove-metadata}

የሜታዳታ እሴቶች ወደ JSON ቅርጽ ሊቀየሩ የሚችሉ መሆን አለባቸው። `TransactionDraft` ሲጠቀሙ በ`TransactionConfig` ውስጥ ኃላፊነት የተሰጠው መለያ ነባሪው ዒላማ መለያ ይሆናል።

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

የከፍተኛ ደረጃ ረቂቅ ማዘጋጃ አጋዥ ተግባሩ በነባሪ ዒላማ የሚያደርገው ለግብይቱ ኃላፊነት ያለበትን መለያ ነው፦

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

### የገሃዱ ዓለም ንብረቶች {#real-world-assets}

ነባሪው አስፈጻሚ የRWA ትእዛዞችን ውድቅ ስለሚያደርግ ለእነዚህ ምሳሌዎች አስፈጻሚው እነዚህን ትእዛዞች የሚቀበልበት አውታረ መረብ ያስፈልጋል። [የገሃዱ ዓለም ንብረቶች](/am/blockchain/rwas.md) ይመልከቱ።

የRWA አጋዥ ተግባራት ለንብረቱ የተለየውን ሜታዳታ፣ የአመጣጥ ታሪክና የተቆጣጣሪ ፖሊሲ ለማስተላለፍ ወደ JSON ቅርጽ ሊቀየሩ የሚችሉ ይዘቶችን ይጠቀማሉ። `register_rwa` የ`id` ወይም የ`owner` እሴት አይቀበልም። `RwaId`ን የሚያመነጨው ራንታይሙ ነው፣ የመጀመሪያው ባለቤትም ለግብይቱ ኃላፊነት ያለበት መለያ ይሆናል።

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

የምዝገባ ግብይቱ ከጸደቀ በኋላ የመነጨውን ID ለማግኘት `FindRwas`፣ `/v1/rwas`፣ የRWA ክስተት ወይም የመዝገብ አሳሹን የመስመሮች ስብስብ ይጠቀሙ፦

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

ቀጣይ ክዋኔዎች የመነጨውን `hash$domain` ID ይጠቀማሉ፦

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

መጠኑን በሙሉ ማስተላለፍ በነባሩ ጥቅል ላይ ያለውን `owned_by` ሊቀይር ይችላል። በከፊል ሲያስተላልፉ ወይም ጥቅሎችን ሲያዋህዱ ሥርዓቱ አዲስ ንዑስ ጥቅሎችን ያመነጫል።

### ቀስቅሴዎች {#triggers}

የሚፈጸመው ኮድ ሌላ የትእዛዞች ቅደም ተከተል ከሆነ የቀስቅሴ ምዝገባ አጋዥ ተግባራትን ይጠቀሙ፦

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

`Instruction.execute_trigger(trigger_id, args=...)` የሚያስኬደው በጥሪ የሚነሳ ቀስቅሴን ብቻ ነው። መዝገቡ በጊዜ ለሚነሱና ብሎኩ ከመጽደቁ በፊት ለሚነሱ ቀስቅሴዎች ይህን ትእዛዝ አይቀበልም። Python በጥሪ የሚነሳ ቀስቅሴን የሚመዘግብ አጋዥ ተግባር ስለሌለው [በቀስቅሴዎች የኮድ ምሳሌ](/am/cookbook/triggers.md) እንደተመለከተው በCLI ይመዝግቡት።

Torii የተመዘገቡ ቀስቅሴዎችን የሚዘረዝር መስመር የለውም። የኖድ ኦፕሬተር [የኦፕሬተር ደንበኛ](#governance-runtime-and-admin-surfaces) ተጠቅሞ ተፈጽመው ያለቁ ቀስቅሴዎችን የአፈጻጸም ታሪክ ማንበብ ይችላል፦

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

የ`outcome` እሴት `Success` ወይም `Failure` ነው። ስለተመዘገቡ ቀስቅሴዎች የንባብ ጥያቄ ለማቅረብ CLI ወይም የRust SDK ይጠቀሙ።

### የመልሶ ግዥና የሒሳብ ማወራረጃ ትእዛዞች {#repo-and-settlement-instructions}

የመልሶ ግዥና በሁለት ወገኖች መካከል ሒሳብ የማወራረድ አጋዥ ተግባራት የNorito ይዘቶችን በእጅ ማዘጋጀት ሳያስፈልግዎት ለሥራ መስኩ የተለዩ የትእዛዝ ዓይነቶችን ከነባሮቹ ቀጥለው ይጨምራሉ፦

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

የሒሳብ ማወራረጃ ID ቅርጽ `<reference>$<account>` ነው። እዚህ የሚጠቀሰው መለያ ሒሳቡ ሲወራረድ ገንዘብ ከሚቀነስባቸው መለያዎች አንዱ ነው። ግብይቱን ከማስገባትዎ በፊት ገንዘብ የሚቀነስበት እያንዳንዱ ሌላ መለያ ለግብይቱ ኃላፊነት ላለበት መለያ ከስምምነቱ ውሎች ጋር በትክክል የሚዛመድ የ`CanExecuteSettlement` ፈቃድ መስጠት አለበት።

### ለሌሎች ትእዛዞች JSON መጠቀም {#json-escape-hatch}

የPython አጋዥ ተግባር ከሌለ ትእዛዙን በሌላ መሣሪያ ይገንቡና ያስመጡት። `Instruction.from_json` የሚቀበለው CLI በ`--emit-instructions` የሚያትመውን ኮድ የተደረገ ቅርጽ ነው። ይህም ኮድ የተደረገውን ትእዛዝ በBase64 ቅርጽ የያዘ የJSON ሕብረቁምፊ ነው። ለ`Grant`፣ `Register` ወይም `SetParameter` በእጅ የተጻፈ የJSON ኦብጀክት አይቀበልም።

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

`Instruction.from_norito_bytes` ያንኑ ኮድ የተደረገ ትእዛዝ በባይቶች ይቀበላል። ኮድ የተደረገው ቅርጽ ትእዛዙ ምን እንደሚሠራ ስለማያሳይ ትእዛዞችን ከሚያምኑት መሣሪያ ብቻ ያስመጡ።

በግብይቱ ወሰን ላይ ዓይነቱ የተወሰነ ረቂቅ የሚገነባበትን አሠራር ይጠቀሙ። ይህ አሠራር ትክክለኛውን `NetworkId`፣ የአገልግሎት ክፍያ ዕቅዱንና ከመፈረም በፊት ሁልጊዜ ግምት የማግኘት ደንቡን ይጠብቃል። `TransactionBuilder`ን በቀጥታ ለመጠቀም ከእነዚሁ እሴቶች በተጨማሪ ወቅታዊውን ግምት በግልጽ ማረጋገጥ ስለሚያስፈልግ ለመተግበሪያ ኮድ አቋራጭ አይሆንም።

ሥርዓቱ ያመነጫቸውን ወይም ዝርዝራቸው የማይታይ ትእዛዞችን እንደ ሙከራ ውሂብ ከማስቀመጥዎ በፊት ወደ JSON ቀይረው ወደ መጀመሪያው ቅርጽ ይመልሱ፦

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## የግብይት ሥራ ሂደቶች {#transaction-workflows}

ከመፈረም በፊት በርካታ ትእዛዞችን ለሚገነቡ መተግበሪያዎች `TransactionDraft` ይጠቀሙ። ረቂቅ ሲጠቀሙ እንደ `ttl_ms`፣ `nonce` እና ሜታዳታ ያሉ የግብይት ደረጃ ቅንብሮችን በአንድ ቦታ አስቀምጠው አንድ ጊዜ ብቻ መፈረም ይችላሉ፦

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

ለግምገማ፣ ለኦዲት ወይም ለኪስ ቦርሳ ለማስረከብ ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ይዘት ያለው ገላጭ ፋይል ያውጡ፦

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

ዒላማው መስመር የግላዊነት ማስረጃ የሚጠይቅ ከሆነ ከመፈረምዎ በፊት የመስመሩን ማስረጃ ያያይዙ፦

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

## የንባብ ጥያቄዎች {#queries}

ስብስቦች ጥሬ የJSON ቁልፍና እሴት ጥንዶችን በያዙ መዝገበ ቃላት ፋንታ የውሂብ ክላሶችን ይመልሳሉ። ሁሉም ስብስቦች እነዚህ ዘዴዎች አሏቸው፦

| ዘዴ | ውጤት |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | `items` እና `next_cursor` ያሉት አንድ ገጽ |
| `iter(...)` | መስፈርቱን የሚያሟሉ ረድፎች በሙሉ፣ በየገጹ |
| `rows(select=, aggregate=, ...)` | የተመረጡ ወይም የተጠቃለሉ መስኮች ያሏቸው የJSON ኦብጀክቶች ያሉበት አንድ ገጽ |
| `count(filter)` | መስፈርቱን የሚያሟሉ ረድፎች ብዛት |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

ደንበኛው `accounts`፣ `domains`፣ `asset_definitions`፣ `nfts`፣ `rwas`፣ `transactions`፣ `repo_agreements`፣ `subscription_plans`፣ `subscriptions`፣ `contract_activity` እና `contract_events` የሚባሉ ስብስቦች አሉት። እንደ `transactions` ያሉ የታሪክ ስብስቦች ከአዲሱ ወደ አሮጌው በቋሚ ቅደም ተከተል የተደረደሩ ሲሆን `sort` እና `include_total` አይቀበሉም።

የTorii የግንኙነት ነጥብ የውሂብ ዓይነቱ የተወሰነ መጠቅለያ ከሌለው አጠቃላይ የጥያቄ አጋዥ ተግባራትን ይጠቀሙ፦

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

እያንዳንዱ መለያ የራሱ ስብስቦች አሉት። መደበኛ የI105 መለያ ID ያስተላልፉ፦

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` አንድን ንብረት የያዙ መለያዎችን ይዘረዝራል።

## ክስተቶች {#events}

`stream_events` ለእያንዳንዱ ክስተት እንደ `TransactionEvent`፣ `BlockEvent` ወይም `ProofVerifiedEvent` ያለ ዓይነቱ የተወሰነ ግቤት ይመልሳል። ሌሎች የክስተት ዓይነቶች በ`GenericEvent` መልክ ይመጣሉ። የSSE ክስተቱ ስም፣ መታወቂያ፣ እንደገና መቼ መሞከር እንደሚቻል የሚጠቁም መረጃና ጥሬ ይዘት ሲያስፈልግዎ `with_metadata=True` ያስተላልፉ። መደበኛው የ`/v1/events/sse` ዥረት ክስተቶችን በሚከሰቱበት ጊዜ ብቻ ያስተላልፋል። ያለፉ ክስተቶችን እንደገና ለመቀበል የሚያገለግሉ ID አይልክም፣ የክንውን መዝገብም አያቆይም። ስለዚህ እነዚህ አጋዥ ተግባራት የቦታ ጠቋሚ ወይም ከተቋረጠበት ለመቀጠል የሚያገለግል ግቤት አይቀበሉም። ዳግም ሲገናኙ አዲስ የደንበኝነት ምዝገባ ስለሚጀመር በመካከሉ ክስተቶች ሊያመልጥዎ ይችላሉ። የመዝገቡ ሙሉ ታሪክ ሲያስፈልግዎ ከሚያውቁት ከፍታ ጀምረው `/v1/blocks/stream` ይጠቀሙ።

ማጣሪያው `tx_status`፣ `tx_hash`፣ `tx_block_height`፣ `tx_lane_id`፣ `tx_dataspace_id`፣ `block_status`፣ `block_height`፣ `proof_backend`፣ `proof_call_hash` እና `proof_envelope_hash` የተባሉትን መስኮች ሊጠቀም ይችላል። ለቀስቅሴ ክስተቶች ማጣሪያ የለም። እነዚህ ምሳሌዎች አዲስ ክስተቶች እስኪከሰቱ ስለሚጠብቁ ዥረቱ በተፈቀደበትና በሚሠራበት ኖድ ላይ ያስኪዷቸው።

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

## ቁልፎችና አድራሻዎች {#keys-and-addresses}

SDK ለሥርዓቱ በቀጥታ የተገነባው ቅጥያ ሲቀናበር ለተካተተ እያንዳንዱ የፊርማ ስልተ ቀመር በራስዎ መሣሪያ ላይ ለመፈረም የሚያስችሉ አጋዥ ተግባራት ያቀርባል። እነዚህ አጋዥ ተግባራት ወደ Taira ጥሪ አያደርጉም፣ ሆኖም ለሥርዓቱ በቀጥታ የተገነባውን ቅጥያ ይፈልጋሉ፦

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

ሌላ ስልተ ቀመር ካልገለጹ በስተቀር `generate_keypair()`፣ `derive_keypair_from_seed()` እና `AccountAddress.from_account()` ML-DSA-65 (`ml-dsa`) ይጠቀማሉ። `draft.quote_and_sign()` እና `draft.sign()` የEd25519 ቁልፎችን ብቻ ይቀበላሉ።

የዊል ጥቅልዎ የሚደግፋቸውን ስልተ ቀመሮች ለማየት `supported_crypto_algorithms()` ይጠቀሙ። አጠቃላይ አጋዥ ተግባራቱ መደበኛ የስልተ ቀመር ስያሜዎችን ይጠቀማሉ። Ed25519፣ secp256k1፣ ML-DSA፣ GOST፣ BLS እና SM2 በግንባታው ወቅት ከተካተቱ ከእነዚህ ስልተ ቀመሮች ጋር ይሠራሉ፦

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

### የቻይና SM ምስጠራ {#chinese-sm-cryptography}

የPython SDK አጠቃላይ የSM2 አጋዥ ተግባራትንም ሆነ የSM2 አጠቃቀምን ለማቅለል በተለይ የተዘጋጁ አጋዥ ተግባራትን ያቀርባል። ዒላማው መረብ የሚጠብቀውን የSM2 መለያያ መታወቂያ ለመምረጥ ኖዱ ስለሚደግፋቸው ችሎታዎች የሚያወጣውን ማስታወቂያ ይጠቀሙ፦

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

`crypto.sm.enabled` ኖዱ በአሁኑ ፖሊሲው መሠረት የSM ቡድን ስልተ ቀመሮችን የሚቀበል መሆኑን ወይም አለመሆኑን ያሳያል። ይኸው ማስታወቂያ የSM ሃሽ ፖሊሲንና የስሌት ማፋጠኛውን ሁኔታ ያካትታል። ይህም ለSM2 የተለዩ የሥራ ሂደቶችን ማንቃት እንዳለብዎት ወይም እንደሌለብዎት ለመወሰን ይጠቅማል፦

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

የተሰማራው ኖድ ምን እንደሚደግፍ ለመወሰን ትክክለኛነቱ የተረጋገጠውን የችሎታ መልእክት ይዘት መሠረት ያድርጉ። `crypto.sm.enabled` እውነት ካልሆነ ወይም የተገለጸው የፊርማ ፖሊሲ ካልፈቀደ በSM2 የተፈረመ ግብይት አያስገቡ።

### የGOST እና የድህረ ኳንተም ቁልፎች {#gost-and-post-quantum-keys}

ለGOST R 34.10-2012 የግቤት ስብስቦችና የኳንተም ኮምፒውተር ጥቃትን ለመቋቋም ለተዘጋጁ የML-DSA (`ml-dsa`) ፊርማዎች አጠቃላዩን የምስጠራ API ይጠቀሙ። ያው የቁልፍ ጥንድ ኦብጀክት ለመፈረም፣ ፊርማን ለማረጋገጥና መልቲሃሽ ለማውጣት ያገለግላል፦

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

የGOST እና የኳንተም ኮምፒውተር ጥቃትን ለመቋቋም የተዘጋጁ የሥራ ሂደቶችን የሚፈቅዱት ዓይነቱ በተወሰነውና ትክክለኛነቱ በተረጋገጠው የኖዱ የችሎታ ማስታወቂያ መሠረት ብቻ ይሁን፦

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

ኖዱ የሚያስፈልግዎን ስልተ ቀመር እንደሚደግፍ ካላሳወቀ ቁልፉን በአካባቢዎ ወይም ከመረብ ውጭ ለሚከናወኑ የሥራ ሂደቶች ብቻ ይጠቀሙበት። በዚያ ስልተ ቀመር የተፈረሙ ግብይቶችን ወደዚያ ኖድ አያስገቡ።

## ከውቅር በመነሳት ደንበኛ መፍጠር {#config-aware-client-creation}

መተግበሪያዎ የኖድ ቅንብሮችን ከፋይል የሚያነብ ቢሆንም እንደ አካባቢው ወይም እንደ ሙከራው አንዳንድ እሴቶችን መተካት ሲያስፈልገው `resolve_torii_client_config` ይጠቀሙ፦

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

## የደንበኝነት ምዝገባዎች {#subscriptions}

የደንበኝነት ምዝገባዎችን የማንበብና ረቂቅ የመገንባት ተግባሮች የሚወረሱት `iroha_python.ToriiClient` ከሚጠቀምበት የጋራ የTorii ደንበኛ ነው። እያንዳንዱ የለውጥ ጥያቄ ከጥያቄው አካል ጋር በተሳሰረ መደበኛ የመለያ ፊርማ ተቀባይነት ያገኛል፣ ያልተፈረመ ረቂቅም ይመልሳል። Torii የግል ቁልፍ በፍጹም አይቀበልም፣ ረቂቁንም እርስዎን ወክሎ አያስገባም።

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

ለዕቅድ ወይም ለአጠቃቀም ረቂቅ፣ ይዘቱንና የሚፈረመውን መልእክት ሳይቀይሩ ለሚመለከተው መለያ የአካባቢ የኪስ ቦርሳ ይስጡ። የተጠየቀውን ክዋኔ እዚያው ያረጋግጡ፣ የተፈረመውን ግብይት አቀናጅተው በተለመደው የግብይት ተከታታይ የሥራ ሂደት ያስገቡ። Python SDK የሚፈረመው መልእክት የተመለሰው ይዘት መደበኛ ሃሽ መሆኑን ያረጋግጣል። ሆኖም ከመፈረሙ በፊት የግብይቱን ኮድ ፈትቶ ግብይቱን የማጽደቅ ኃላፊነት አሁንም የኪስ ቦርሳው ነው። Python SDK የሌሎቹን ረቂቆች `tx_instructions` ወደ ግብይት የሚጨምር አጋዥ ተግባር የለውም።

## Connect {#connect-1}

የConnect URI በራስዎ መሣሪያ ላይ ይገንቡና ይተንትኑ። የConnect ማንነት SID-ን ከትክክለኛው `NetworkId`፣ ከመተግበሪያው ይፋዊ ቁልፍና ለአንድ ጊዜ ብቻ ከሚያገለግለው እሴት ጋር ያስተሳስራል፦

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

ያንኑ ቅድመ እይታ ሳይቀይሩ የሚመዘግቡት ዒላማው ኖድ Connect-ን ሲያቀርብ ብቻ ይሁን። ክፍለ ጊዜ ሲፈጥሩ ለየሚናው የተለዩና ለያዛቸው ሰው ፈቃድ የሚሰጡ አራት ቶከኖች ይመለሳሉ። የእያንዳንዱን ክፍለ ጊዜ ሁኔታ የሚያሳየው መስመር የማስተዳደሪያ ቶከኑን ይፈልጋል። አጠቃላይ ሁኔታን የሚያሳየው ደግሞ የኦፕሬተር መስመር ነው።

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

የኪስ ቦርሳው በML-KEM-768 የተመሰጠረ ጽሑፍ በያዘ የ`ConnectControlApprove` ፍሬም ምላሽ ይሰጣል። መጀመሪያ የኪስ ቦርሳውን ፊርማ ያረጋግጡ። ቀጥሎ በቅድመ እይታው የግል ቁልፍ የክፍለ ጊዜውን ቁልፎች መልሰው ያግኙ፣ ሁኔታውን የሚያስታውስ ክፍለ ጊዜ ተጠቅመውም መልእክቶችን ይመስጥሩ፦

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

## የአስተዳደር፣ የራንታይምና የአስተዳዳሪ በይነገጾች {#governance-runtime-and-admin-surfaces}

የአስተዳደር ውሂብ ሲነበብ የመለያው ማንነት ይረጋገጣል። በ[ጋራ ቅንብር](#shared-setup) ኃላፊነት የተሰጠውን መለያና የቁልፍ ጥንድ ተጠቅመው እያንዳንዱን የአጋዥ ተግባር ጥሪ ከጀነሲስ ብሎኩ ከተገኘው ትክክለኛ የTaira `NetworkId` ጋር ያስተሳስሩ፦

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

ለኦፕሬተር ንባቦች የተለየ ደንበኛ ይፍጠሩ። ፕሮግራሙ ሲሠራ በተፈቀዱት ዝርዝር ውስጥ ያለውን የኦፕሬተር ቁልፍ ይጫኑና ከትክክለኛው የTaira `NetworkId` ጋር ያስተሳስሩት። ለያዛቸው ሰው ፈቃድ የሚሰጡ ቶከኖችም ሆኑ `x-api-token` ይህን ፊርማ አይተኩም፦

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

አውታረ መረብ የሩጫ ጊዜ አካባቢውን የሚቀይረው SORA ፓርላማ በሚያዘጋጃቸው የለውጥ ስብስቦች አማካኝነት ነው። ደንበኛው እነዚህን የኦፕሬተር ጥያቄዎች በ`OperatorSigningContext` ይፈርማል። የዝርዝር እና የልቀት ጥሪዎች ሪፖርቶችን ይመልሳሉ። የማቅረብ፣ የመሰረዝ እና የማረጋገጥ ጥሪዎች መመሪያዎችን ብቻ ያዘጋጃሉ፦ የተመለሱትን `tx_instructions` በተለየ ግብይት ፈርመው ያስገቡ።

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

የኦፕሬተሩ ፊርማ በሰንሰለቱ ላይ ምንም ፈቃድ አይሰጥም። የውሳኔ ሐሳብ የሚያቀርበው መለያ `CanProposeRuntimeChangeSet` ያስፈልገዋል። ኖዱ ምስክርነት የሚሰጠው የራሱ ልቀት ሊያስፈጽመው ለሚችለው ተከታይ ምርጫ ብቻ ነው፣ ይህም ቁልፉ የኮሚቴው አባል እስከሆነ ድረስ ብቻ ነው። ለማንቃት የሚደረግ ጥሪ የለም፤ የጸደቀውን የለውጦች ስብስብ አውታረ መረቡ ራሱ ያነቃዋል። ስለ ቅድሚያ ማሳወቂያ ጊዜ፣ ስለ ልቀት ፈራሚዎች ፊርማዎችና ስለ ማንቃት ደንቦች [የለውጦች ስብስብ ደረጃዎች](/am/blockchain/governance.md#stages-of-a-change-set) የሚለውን ይመልከቱ።

## ሁኔታ፣ ስምምነትና የአውታረ መረብ ቴሌሜትሪ {#status-consensus-and-network-telemetry}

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

## ለSoraFS፣ UAID እና Kaigi የሚያገለግሉ አጋዥ ተግባራት {#sorafs-uaid-and-kaigi-helpers}

እነዚህ ረዳቶች የታለመው ኖድ ተዛማጅ የSORA Nexus መገናኛ ነጥቦችን ሲያቀርብ ይገኛሉ። ባዶ ዝርዝሮችን እንደ ትክክለኛ ምላሽ ይቁጠሩ፤ ክፍቱ Taira መንገዱን አንቅቶ ለምሳሌው ማኒፌስት ወይም UAID ውሂብ ላይኖረው ይችላል።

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

## ለNorito RPC እና ለGPU የሚያገለግሉ አጋዥ ተግባራት {#norito-rpc-and-gpu-helpers}

የNorito ባይቶች በእጅዎ ካሉና ሁለትዮሽ ውሂብ የሚቀበል የTorii የግንኙነት ነጥብ መጥራት ካስፈለግዎ `NoritoRpcClient` ይጠቀሙ። ለዚህ ምሳሌ ከቀደመ የግብይት አብነት የተገኘ የተፈረመ የመልእክት መያዣ ያስፈልጋል፦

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

የጀርባ ሥርዓቱ በማይገኝበት ጊዜ የCUDA አጋዥ ተግባራት `None` ስለሚመልሱ መተግበሪያዎች የስኬላር ትግበራዎችን እንደ መጠባበቂያ አማራጭ ሊጠቀሙ ይችላሉ፦

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## አሁን የሚሸፈኑ ባህሪያት {#current-coverage}

Python SDK ለሚከተሉት አጋዥ ተግባራት አሉት፦

- በTorii በኩል ግብይት የማስገባት፣ ሁኔታ የማየት፣ የንባብ ጥያቄ የማቅረብና የማስተዳደር ሂደቶች
- ለተለመዱ ISI እና ለሥራ መስኩ ለተለዩ ቅጥያዎች የሚያገለግሉ ዓይነታቸው የተወሰነ የትእዛዝ መገንቢያዎች
- የግብይት ረቂቆች፣ ገላጭ ፋይሎች፣ መፈረምና የተፈረሙ የግብይት መልእክት መያዣዎችን የሚጠቀሙ የሥራ ሂደቶች
- ክስተቶችን ሲከሰቱ የሚያስተላልፉ ዥረቶችና ዓይነታቸው የተወሰነ ማጣሪያዎች። የጸደቁ ብሎኮች ዥረቶች ሙሉ ታሪኩን ያቀርባሉ።
- የደንበኝነት ምዝገባዎችን ለማንበብና ያልተፈረሙ የደንበኝነት ምዝገባ ረቂቆችን ለማዘጋጀት
- የግል የKaigi ጥሪዎችንና ዓይነታቸው የተወሰነባቸውን ጥሪዎች ለመገንባት። [Kaigi](/am/guide/tutorials/kaigi.md) ይመልከቱ
- የመለያ አድራሻ፣ ለሁሉም ስልተ ቀመሮች የሚያገለግሉ የፊርማ አጋዥ ተግባራት፣ ወደ መልቲሃሽና ከመልቲሃሽ ወደ ቀድሞው ቅርጽ መቀየር፣ SM2፣ GOST፣ ML-DSA፣ BLS እና የሚስጥራዊ ቁልፎች አያያዝ
- የConnect URI፣ ክፍለ ጊዜዎች፣ ፍሬሞች፣ የምስጠራ አጋዥ ተግባራትና የምዝገባ ሥርዓት አስተዳደር
- ኖዱ እነዚህን ባህሪያት ሲያቀርብ ለአስተዳደር፣ ለራንታይም ማሻሻያ፣ ለSumeragi፣ ለኖድ አስተዳደር፣ ለSoraFS፣ ለUAID እና ለKaigi የግንኙነት ነጥቦች እንደ መጠቅለያ ለማገልገል

ከመረብ ውጭ ለሚውል ገንዘብ የKagemusha የኪስ ቦርሳ፣ የገበያ ቦታ ኤስክሮ መገንቢያ፣ እንዲሁም ከEd25519 ውጭ በሌላ ቁልፍ የአገልግሎት ክፍያ ግምት አውጥቶ የሚፈርም አጋዥ ተግባር የለውም።

## በዋናው ኮድ ማከማቻ ያሉ ማጣቀሻዎች {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

በተወሰነው የምንጭ ኮድ ክለሳ ውስጥ ስለ Python በይነገጾች ዋናው የመረጃ ምንጭ እነዚያ ፋይሎች ናቸው።
