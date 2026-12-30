---
translation_locale: my
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
---

# Python {#python}

[လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန်](/my/guide/tutorials/index.md#run-the-transfer)

`iroha-python` သည် Python SDK ဖြစ်သည်။ လယ်ဂျာအခြေအနေကို ဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တည်ဆောက်၍ လက်မှတ်ထိုးရန်၊ အပြီးသတ်အတည်ပြုမှုကို စောင့်ရန်နှင့် ဖြစ်ရပ်များကို ဆက်တိုက်ရယူရန် သုံးပါ။ Python 3.10 သို့မဟုတ် နောက်ပိုင်းဗားရှင်း လိုအပ်သည်။ ကွန်ရက်ပေါ်တွင် ဒေတာပို့သည့်ပုံစံ တူညီစေရန် နုဒ်ကို တည်ဆောက်ခဲ့သည့် မူရင်းကုဒ်ဗားရှင်းနှင့် တူသောဗားရှင်းမှ တည်ဆောက်ပါ။

[အမြန်စတင်ခြင်း](#quickstart) တွင် စက်တွင်းကွန်ရက်နှင့် ချိတ်ဆက်လုပ်ဆောင်သည်။ နောက်ပိုင်းနမူနာများတွင် `https://taira.sora.org` ရှိ အများသုံး Taira ကို သုံးသည်။ ဖတ်ရန်သီးသန့် လမ်းကြောင်းဖြစ်သော်လည်း စံအဖြစ် သတ်မှတ်ထားသော အကောင့်လက်မှတ် သို့မဟုတ် ကွန်ရက်အတိအကျနှင့် ကိုက်ညီသည့် အော်ပရေတာလက်မှတ် လိုအပ်နိုင်သည်။ ထိုနမူနာများကို သီးခြားမှတ်သားထားသည်။ ဒေတာပြောင်းလဲသည့် နမူနာများမှာ ထရန်ဇက်ရှင်ပုံစံလွှာများ ဖြစ်သည်။ မတင်သွင်းမီ Taira တွင် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်အစစ်၊ လျှို့ဝှက်ကီး၊ ဒေတာအမျိုးအစား သတ်မှတ်ထားသော ဝန်ဆောင်ခပေးချေမည့် ရည်ရွယ်ချက်၊ လုံလောက်သော စမ်းသပ်ကွန်ရက်သုံး XOR နှင့် သက်ဆိုင်ရာလမ်းကြောင်းက တောင်းဆိုသည့် အထောက်အထားစစ်ဆေးမှုတို့ လိုအပ်သည်။

နမူနာများကို အောက်ပါအစဉ်အတိုင်း သုံးပါ:

| အဆင့် | အများသုံး Taira တွင် လုပ်ဆောင်မည်လား | လိုအပ်သည့်အရာ |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| အမည်မဖော်ဘဲ ဖတ်ရန် ခေါ်သုံးမှုများ | လုပ်ဆောင်မည် | ထည့်သွင်းထားသည့် SDK wheel ပက်ကေ့ချ်များနှင့် ကွန်ရက်ဝင်ရောက်ခွင့် |
| အကောင့် သို့မဟုတ် အော်ပရေတာ၏ အထောက်အထားကို စစ်ဆေးပြီးမှ ဖတ်ခြင်း | ခွင့်ပြုထားသည့် ကိုယ်ပိုင်အထောက်အထားဖြင့်သာ | Taira ၏ `NetworkId` အတိအကျနှင့် သက်ဆိုင်ရာ အကောင့်ကီး သို့မဟုတ် အော်ပရေတာကီး |
| စက်တွင်း လက်မှတ်ထိုးခြင်းနှင့် ညွှန်ကြားချက် တည်ဆောက်ပေးသည့် ကိရိယာများ | `submit()` မခေါ်မချင်း ကွန်ရက်သို့ မဆက်သွယ်ပါ | စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ထပ်ဆောင်းမော်ဂျူးနှင့် သင့်ကီးဒေတာ |
| အခြေအနေပြောင်းလဲသည့် ထရန်ဇက်ရှင်များနှင့် ဝန်ဆောင်မှု ခေါ်သုံးမှုများ | ငွေဖြည့်ထားသည့် မိမိကိုယ်ပိုင်အကောင့်ဖြင့်သာ | လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်၊ လျှို့ဝှက်ကီး၊ Taira ၏ `NetworkId` အတိအကျ၊ ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် ဝန်ဆောင်ခပေးချေမည့် ရည်ရွယ်ချက်၊ ဝန်ဆောင်ခပေးမည့် ပိုင်ဆိုင်မှုလက်ကျန်နှင့် လမ်းကြောင်းတိုကင်များ |
| Connect ဒေတာဘောင် ကုဒ်သွင်းကုဒ်ဖြည်စနစ်များ၊ ကုဒ်ဝှက်စနစ်နှင့် GPU အကူဖန်ရှင်များ | စက်တွင်း၌သာ | စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ထပ်ဆောင်းမော်ဂျူး။ GPU အကူဖန်ရှင်များအတွက် CUDA သုံးနိုင်သည့် နောက်ခံစနစ်လည်း လိုသည် |

## ထည့်သွင်းခြင်း {#install}

သင့်နုဒ် အသုံးပြုနေသည့် ကုဒ်ဗားရှင်းကို ယူပြီး Iroha ကုဒ်သိုလှောင်ရာ၏ အပေါ်ဆုံးဖိုင်တွဲမှ wheel ပက်ကေ့ချ်နှစ်ခုလုံးကို တည်ဆောက်ပါ။ စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် wheel အတွက် ဗားရှင်းအတိအကျ သတ်မှတ်ထားသော Rust ကိရိယာအစုံ လိုအပ်သည်။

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

WebSockets မှတစ်ဆင့် ဒေတာဆက်တိုက်ရယူရန် `ws` အပိုရွေးချယ်မှုဖြင့် ထည့်သွင်းပေးသည့် `websocket-client` ပက်ကေ့ချ်လည်း လိုအပ်သည်။ စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် မော်ဂျူးက ထုတ်ပေးသော လုပ်ဆောင်ချက်များကို ခေါ်တင်နိုင်ကြောင်း စစ်ဆေးပါ။

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

အကောင့်ဖန်တီးရန်၊ I105 ကို သတ်မှတ်ပုံစံအတိုင်း အတိအကျ ဖတ်ခွဲရန်နှင့် ညွှန်ကြားချက်များ တည်ဆောက်ရန် သုံးသည့် လုပ်ဆောင်ချက်များအတွက် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် wheel ပက်ကေ့ချ် လိုအပ်သည်။ လက်မှတ်ထိုးခြင်း၊ လျှို့ဝှက်ကုဒ်စနစ်ဆိုင်ရာ လုပ်ဆောင်ချက်များ၊ စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် SoraFS အကူလုပ်ဆောင်ချက်များ၊ GPU အကူလုပ်ဆောင်ချက်များနှင့် Connect ဖရိမ်များကို ကုဒ်သွင်း၊ ကုဒ်ဖြည်ပေးသည့် မော်ဂျူးများအတွက်လည်း ယင်းပက်ကေ့ချ် လိုအပ်သည်။ အကောင့်ကို စစ်ဆေးရာတွင် ယခုထုတ်ဝေသည့်ဗားရှင်းက ပံ့ပိုးသော ကီးအယ်လ်ဂိုရစ်သမ်အားလုံးကို လက်ခံသည်။ အလေးချိန်များ သတ်မှတ်ထားသည့် လက်မှတ်များစွာသုံး မူဝါဒများကိုလည်း အချက်အလက်ပြည့်စုံလျှင် လက်ခံသည်။ အစ သို့မဟုတ် အဆုံးတွင် နေရာလွတ်ပါလျှင်ဖြစ်စေ၊ ကီးပုံစံမှားနေလျှင်ဖြစ်စေ ငြင်းပယ်သည်။ စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် စစ်ဆေးရေးလုပ်ဆောင်ချက် မရှိလျှင် အမှားကို အတိအလင်း ဖော်ပြပြီး လုပ်ဆောင်မှု မအောင်မြင်ပါ။ သီးခြား `iroha-torii-client` ပက်ကေ့ချ်ဖြင့် အမည်မဖော်သော HTTP တောင်းဆိုချက်များ ပို့ရန် အဆိုပါ wheel မလိုအပ်သော်လည်း အကောင့်ဆိုင်ရာ လုပ်ဆောင်ချက်များအတွက်မူ လိုအပ်ဆဲဖြစ်သည်။

## အမြန်စတင်ခြင်း {#quickstart}

ဤပရိုဂရမ်တွင် [စက်တွင်းကွန်ရက် ပြင်ဆင်ခြင်း](/my/guide/tutorials/index.md#prepare-a-local-network) မှ ကိန်းရှင်များကို သုံးထားသည်။

### ချိတ်ဆက်ခြင်း {#connect}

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

`chain_discriminant` သည် အကောင့် ID များ၏ လိပ်စာရှေ့တွင် ထည့်သည့် ဂဏန်းဖြစ်သည်။ ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်တွင် 753 ဖြစ်ပြီး Taira တွင် 369 ဖြစ်သည်။

### ဖတ်ရှုခြင်း {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### တင်သွင်းခြင်းနှင့် အတည်ပြုခြင်း {#submit-and-confirm}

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

`quote_and_sign` အတွက် HTTPS လိုအပ်သည်။ ဤစက်တွင်း HTTP ကွန်ရက်၌ `charge_limits` ဖြင့် အခကြေးငွေကို အများဆုံး 1 XOR အထိ ကန့်သတ်ထားသည်။ ဤကန့်သတ်ချက်ပါသော ငွေပေးငွေယူကို လက်မှတ်ထိုးရန် Ed25519 ကိုယ်ပိုင်သော့နှင့် `draft.sign` ကို အသုံးပြုပါ။

ထရန်ဇက်ရှင်၏ အခြေအနေ `Applied` ဖြစ်လာသောအခါ `submit_transaction_envelope_and_wait` က ရလဒ်ပြန်ပေးသည်။ မတင်သွင်းမီ ဟက်ရှ်ကို သိမ်းထားပါ။ ချိတ်ဆက်မှု ပြတ်သွားလျှင် သို့မဟုတ် စောင့်ဆိုင်းချိန် ကျော်လွန်လျှင် ထရန်ဇက်ရှင်အသစ် မပို့ဘဲ အခြေအနေကို ပြန်ဖတ်ပါ။

```python
print(client.get_transaction_status(tx_hash))
```

### ဖြစ်ရပ်များ ဆက်တိုက်ရယူခြင်း {#stream-events}

::: warning
ဒေတာစီးကြောင်းမှ လက်ရှိဖြစ်ရပ်များကိုသာ ရယူနိုင်သည်။ မဖွင့်မီက ဖြစ်ပွားခဲ့သည့် ဖြစ်ရပ်များကို မပို့ပေးသဖြင့် မတင်သွင်းမီ အခြားသရက်ဒ်တစ်ခုတွင် ဖွင့်ထားပါ။
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### အမှားများ ကိုင်တွယ်ခြင်း {#handle-errors}

| ခြွင်းချက် | အဓိပ္ပာယ် |
| --- | --- |
| `ToriiError` | Torii က တောင်းဆိုချက်ကို ငြင်းပယ်လိုက်သည်။ `status`၊ `code`၊ `message` နှင့် `reject_code` ကို ဖတ်ပါ။ |
| `ToriiQueryError`၊ `ListQueryError` | ဒေတာအစုအတွက် ဒေတာဖတ်ရန် တောင်းဆိုချက် မမှန်ကန်ပါ။ |
| `TransactionStatusError` | ထရန်ဇက်ရှင်ကို ငြင်းပယ်လိုက်သည် သို့မဟုတ် သက်တမ်းကုန်သွားသည်။ `hash_hex` နှင့် `status` ကို ဖတ်ပါ။ |
| `SseStreamError` | ဖြစ်ရပ်ဒေတာစီးကြောင်းသည် အမှားတစ်ခုကြောင့် ရပ်သွားသည်။ `code` နှင့် `dropped_messages` ကို ဖတ်ပါ။ |

လက်မှတ်ထိုးထားသော ထရန်ဇက်ရှင်ကို ပို့ပြီးနောက် ပေါ်လာသည့် အမှားတွင် `signed_transaction_hash_hex` အမည်ရှိ အချက်အလက်ကွက် ပါရှိသည်။ ရလဒ်ကို ရှာဖွေရန် ၎င်းကို သုံးပါ။

## ဘုံပြင်ဆင်သတ်မှတ်နည်း {#shared-setup}

အခြေအနေ ပြောင်းလဲသည့် ပုံစံလွှာများအတွက် ဤပြင်ဆင်ပုံကို သုံးပါ။ မတင်သွင်းမီ ယာယီဖြည့်ထားသမျှကို သင်တပ်ဆင်လည်ပတ်ထားသည့် စနစ်မှ Taira တွင် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်၊ လျှို့ဝှက်ကီး၊ တိုကင်၊ ပိုင်ဆိုင်မှုနှင့် အကောင့်တို့၏ ID ဖြင့် အစားထိုးပါ။

`authority` သည် ထရန်ဇက်ရှင်ကို လက်မှတ်ထိုးသည့် အကောင့်ဖြစ်ပြီး `private_key` သည် ထိုအကောင့်နှင့် ကိုက်ညီရမည်။ နမူနာများတွင် ကီးမှ အကောင့် ID ကို တွက်ထုတ်သည်။ ထရန်ဇက်ရှင်များကို Taira ၏ မူလဘလောက်မှ တွက်ထုတ်ထားသော `NetworkId` အတိအကျနှင့် ချည်နှောင်ထားသည်။ ချိန်း၏ UUID သည် တပ်ဆင်လည်ပတ်ခြင်းအတွက် အညွှန်းသာဖြစ်ပြီး ထရန်ဇက်ရှင်ကို ခွဲခြားသည့် အမှတ်အသား မဟုတ်ပါ။ ဝန်ဆောင်ခအတွက် အက်ပ်မက်တာဒေတာနှင့် သီးခြားစီဖြစ်သော ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် ငွေပေးချေမည့် ရည်ရွယ်ချက်နှင့် လက်ရှိ ဝန်ဆောင်ခ ခန့်မှန်းချက်အတိအကျကို သုံးသည်။ မတော်တဆ တင်သွင်းမိခြင်း မရှိစေရန် အောက်ပါ ယာယီတန်ဖိုးများကို တမင်တကာ မှားထားသည်။

Taira ကို မူလအတိုင်း ပြန်စလျှင် ကွန်ရက် ID ပြောင်းသည်။ သင့်တန်ဖိုးကို ကွန်ရက်က ဖော်ပြသည့်တန်ဖိုးနှင့်လည်းကောင်း၊ အော်ပရေတာ၏ ကြေညာချက်နှင့်လည်းကောင်း တိုက်စစ်ပါ။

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

`Instruction.*` ခေါ်သုံးမှုများက ညွှန်ကြားချက် ပေးပို့ဒေတာကိုသာ တည်ဆောက်သည်။ `submit()` ကို ခေါ်သည့်အခါမှ SDK က လက်ရှိ ဝန်ဆောင်ခ ခန့်မှန်းချက်ကို ရယူပြီး ထိုခန့်မှန်းချက်နှင့် သက်ဆိုင်သည့် ပေးပို့ဒေတာ အတိအကျကို လက်မှတ်ထိုးကာ Torii သို့ ပို့ပြီး အခြေအနေကို စောင့်သည်။

## ဝန်ဆောင်ခများနှင့် ဂက်စ် {#fees-and-gas}

ရေးသွင်းသည့် ထရန်ဇက်ရှင်များတွင် ဒေတာအမျိုးအစား သတ်မှတ်ထားသော `FeePaymentIntent` ပါရမည်။ ဝန်ဆောင်ခပေးမည့် ပိုင်ဆိုင်မှုအတွက်လည်း လက်ကျန်ရှိအောင် ငွေဖြည့်ထားရမည်။ Taira တွင် အများသုံး စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်က စမ်းသပ်ကွန်ရက်သုံး XOR ကို ဖြည့်ပေးသည်။ Python SDK က ပုံသေသတ်မှတ်ထားပြီး လက်မှတ်မထိုးရသေးသည့် ပေးပို့ဒေတာကို Torii သို့ ပို့၍ ဝန်ဆောင်ခ ခန့်မှန်းချက် အတိအကျကို တောင်းသည်။ ခန့်မှန်းချက်တွင် ပေးချေသူ သို့မဟုတ် ပေးပို့ဒေတာကို အစားမထိုးထားကြောင်း စစ်ဆေးအတည်ပြုပြီး ခန့်မှန်းချက်ပါ ဝန်ဆောင်ခပေးချေမည့် ရည်ရွယ်ချက်ကို လက်မှတ်ထိုးသည်။ ဝန်ဆောင်ခ ရွေးချယ်မှုကို ထရန်ဇက်ရှင် မက်တာဒေတာတွင် မထည့်ပါနှင့်။

အထက်ပါ `submit()` အကူဖန်ရှင်သည် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်က ဝန်ဆောင်ခပေးချေမည့် ရည်ရွယ်ချက်ဖြင့် စတင်ပြီး ကောက်ခံနိုင်သည့် ပမာဏကန့်သတ်ချက်များကို တမင် အလွတ်ထားသည်။ လက်မှတ်မထိုးမီ `quote_and_sign()` က လက်ရှိခန့်မှန်းချက်မှ ထိုကန့်သတ်ချက်များကို ဖြည့်ပေးသည်:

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

ဒေတာရေးသွင်းရန် တောင်းဆိုချက်များ မပို့မီ လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်တွင် ဝန်ဆောင်ခပေးရန် သုံးမည့် ပိုင်ဆိုင်မှု လုံလောက်ကြောင်း သေချာစစ်ဆေးပါ။ ပိုင်ဆိုင်မှု ID သည် ကွန်ရက်အလိုက် ကွဲပြားသည်။ အောက်ပါတန်ဖိုးမှာ Taira ရှိ XOR အတွက် ဖြစ်သည်။

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

လက်ရှိ ဝန်ဆောင်ခ ခန့်မှန်းချက်တွင် `FEE_ASSET_DEFINITION` ဖြင့် ကောက်ခံကြောင်း စစ်ဆေးပါ။ ထရန်ဇက်ရှင်က ထိုပိုင်ဆိုင်မှုကို မက်တာဒေတာမှတစ်ဆင့် ရွေးချယ်ခြင်း မရှိပါ။

အက်ပ်မက်တာဒေတာကို ထည့်လိုလျှင် ထည့်နိုင်ပြီး ဝန်ဆောင်ခ သတ်မှတ်ရာတွင် သက်ရောက်မှု မရှိပါ:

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

ဝန်ဆောင်ခပေးချေမည့် ရည်ရွယ်ချက်ကို ချန်ထားလျှင်၊ မမျှော်လင့်ထားသည့် ပိုင်ဆိုင်မှုအတွက် ခန့်မှန်းချက်ကို လက်ခံလျှင်၊ ခန့်မှန်းချက်ရပြီးမှ ပေးပို့ဒေတာ ပြောင်းလျှင် သို့မဟုတ် ငွေမဖြည့်ထားသည့် အကောင့်ဖြင့် လက်မှတ်ထိုးလျှင် ထရန်ဇက်ရှင်ကို မတင်သွင်းရပါ။

## Taira မှ အမည်မဖော်ဘဲ ဒေတာဖတ်ခြင်း {#anonymous-taira-reads}

ဤခေါ်သုံးမှုများက လမ်းကြောင်းစာရင်းပါ ခွင့်ပြုချက်နယ်ပယ်အရ အမည်မဖော်ဘဲ ဖတ်ခွင့်ရှိသော Taira လမ်းကြောင်းများကို သုံးသည်:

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

တောင်းဆိုချက်တွင် `include_total=True` သတ်မှတ်ထားမှသာ စာမျက်နှာ၌ `total` ပါရှိသည်။

`/v1/time/status` နှင့် `/v1/sumeragi/*` ရှိ အော်ပရေတာအတွက် အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူတိုင်းသည် အခြေအနေကို မပြောင်းလဲသော်လည်း ကွန်ရက်အတိအကျနှင့် ကိုက်ညီသည့် အော်ပရေတာလက်မှတ် လိုသည်။ အမည်မဖော်ဘဲ နုဒ်အခြေအနေ ပေးပို့ဒေတာကို ရယူရန် `request_json("GET", "/status")` ကို သုံးပါ။ အများသဘောတူညီမှု သို့မဟုတ် နုဒ်၏ စက်တွင်းနာရီဆိုင်ရာ ပြဿနာများ ရှာဖွေရန် အောက်ပါ အော်ပရေတာ ပြင်ဆင်ပုံကို သုံးပါ။ Connect ချိတ်ဆက်မှုအခြေအနေအတွက် သီးခြားပရိုတိုကော လမ်းကြောင်းရှိပြီး ထိုချိတ်ဆက်မှု၏ စီမံခန့်ခွဲရေးတိုကင် လိုသည်။

## ညွှန်ကြားချက် တည်ဆောက်ရေး လုပ်ဆောင်ချက်များ {#instruction-builders}

SDK တွင် အသုံးအများဆုံး ညွှန်ကြားချက်အုပ်စုများအတွက် ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် တည်ဆောက်ရေးလုပ်ဆောင်ချက်များကို ခေါ်သုံးနိုင်သည်။ အခြားညွှန်ကြားချက်များကို CLI မှဖြစ်စေ၊ အခြား SDK တစ်ခုမှဖြစ်စေ [တင်သွင်းယူနိုင်သည်](#json-escape-hatch)။ အောက်ပါကုဒ်အပိုင်းများသည် လယ်ဂျာရှိ ဒေတာကို ပြောင်းလဲစေသည့် ထရန်ဇက်ရှင်ပုံစံလွှာများဖြစ်သည်။ ယင်းတို့ကို အများသုံး Taira စမ်းသပ်ကွန်ရက်သို့ တင်သွင်းရန် လက်မှတ်ထိုးမည့် အကောင့်တစ်ခု လိုအပ်သဖြင့် တင်သွင်းထားခြင်း မရှိပါ။

ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် အကူလုပ်ဆောင်ချက်များ ရှိလျှင် ဦးစားပေးသုံးပါ။ ၎င်းတို့က Python တန်ဖိုးများကို စံပုံစံသို့ ပြောင်းပေးပြီး ဖွဲ့စည်းပုံ မှားနေလျှင် အစောပိုင်းမှာပင် အမှားပြသည်။ Python အကူလုပ်ဆောင်ချက် မရှိသည့် ညွှန်ကြားချက်တစ်မျိုးကို လိုအပ်မှသာ `Instruction.from_json` ကို သုံးပါ။

| ညွှန်ကြားချက်အုပ်စု | Python တွင် သုံးနိုင်သည့် လုပ်ဆောင်ချက်များ |
| --- | --- |
| မှတ်ပုံတင်ခြင်း | `register_account`၊ `register_asset_definition`၊ `register_dataspace_asset_definition`၊ `register_rwa`၊ `register_time_trigger`၊ `register_precommit_trigger`၊ `register_scheduled_contract_call`။ `register_domain` ကို မူလဘလောက်ဖန်တီးရန်နှင့် စနစ်စတင်ရန် ကိရိယာများအတွက်သာ သီးသန့်ထားသည် |
| မှတ်ပုံတင်စာရင်းမှ ပယ်ဖျက်ခြင်း | `unregister_trigger` |
| အသစ်ထုတ်ဝေခြင်း/ဖျက်သိမ်းခြင်း | `mint_asset_quantity`၊ `burn_asset_quantity`၊ `mint_trigger_repetitions`၊ `burn_trigger_repetitions` |
| လွှဲပြောင်းခြင်း | `transfer_asset_quantity`၊ `transfer_asset_batch`၊ `transfer_domain`၊ `transfer_asset_definition`၊ `transfer_nft`၊ `transfer_rwa`၊ `force_transfer_rwa` |
| မက်တာဒေတာနှင့် ထိန်းချုပ်မှုများ | `set_account_key_value`၊ `remove_account_key_value`၊ `set_asset_transfer_availability`၊ `set_rwa_controls`၊ `set_rwa_key_value`၊ `remove_rwa_key_value` |
| ခွင့်ပြုချက်များ | `grant_account_permission`၊ `revoke_account_permission` |
| RWA သက်တမ်းတစ်လျှောက် လုပ်ဆောင်ချက်များ | `merge_rwas`၊ `redeem_rwa`၊ `freeze_rwa`၊ `unfreeze_rwa`၊ `hold_rwa`၊ `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| ပြန်ဝယ်ရန် သဘောတူညီမှု/စာရင်းရှင်းလင်းမှုဆိုင်ရာ ထပ်ဆောင်းလုပ်ဆောင်ချက်များ | `repo_initiate`၊ `repo_unwind`၊ `repo_margin_call`၊ `settlement_dvp`၊ `settlement_pvp` |
| စနစ်တွင် အသင့်ပါသော ပိုင်ဆိုင်မှု သော့ခတ်ခြင်း | `open_asset_lock`၊ `drawdown_asset_lock`၊ `cancel_asset_lock`၊ `expire_asset_lock` နှင့် ကလိုင်းယင့်၏ `*_and_wait` အကူလုပ်ဆောင်ချက်များ |
| စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှု | `open_conditional_escrow`၊ `attest_escrow_condition`၊ `expire_conditional_escrow` နှင့် ကလိုင်းယင့်၏ `*_and_wait` အကူလုပ်ဆောင်ချက်များ |
| စာချုပ်ကို ခေါ်သုံးခြင်း | `TransactionDraft.add_contract_call` |
| အခန်းကဏ္ဍများ၊ NFT မှတ်ပုံတင်ခြင်း၊ ပါရာမီတာများနှင့် အခြားအမျိုးအစားများ | ကုဒ်သွင်းထားသည့် ညွှန်ကြားချက်နှင့်အတူ `Instruction.from_json` ကို သုံးခြင်း |

ကြားခံအပ်နှံမှုနည်းဖြင့် စည်းကမ်းချက်ပြည့်မီမှ ငွေပေးချေခြင်းအတွက် [ပိုင်ဆိုင်မှုများအတွက် စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု](/my/blockchain/escrow.md#python-asset-locks) ကို ကြည့်ပါ။ Python တွင် ယေဘုယျသုံး ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းနှင့် စည်းကမ်းချက်ပါ ကြားခံအပ်နှံမှုအတွက် အကူလုပ်ဆောင်ချက်များ ရှိသော်လည်း ဈေးကွက်တွင်း ကြားခံအပ်နှံမှုအတွက် မရှိပါ။

### ဒိုမိန်းများ ပြင်ဆင်ပြီးနောက် အကောင့်များနှင့် ပိုင်ဆိုင်မှုများ မှတ်ပုံတင်ခြင်း {#set-up-domains-then-register-accounts-and-assets}

ပုံမှန်ဒိုမိန်းဖန်တီးရာတွင် လိုချင်သည့်အခြေအနေကို ဖော်ပြ၍ အမည်ပွားအတွက် အစီအစဉ်ရေးဆွဲပေးသည့် စနစ်ကို သုံးသည်။ ထို့ကြောင့် SNS ငှားရမ်းခွင့်၊ ပိုင်ရှင်၏ လုပ်ပိုင်ခွင့်များ၊ ဝန်ဆောင်ခ ခန့်မှန်းချက်ဆိုင်ရာ ကာကွယ်စစ်ဆေးမှုနှင့် ဒိုမိန်းအခြေအနေတို့ကို တစ်ပြိုင်နက် စစ်ဆေးသည်။ သင့် SDK သို့မဟုတ် အသုံးပြုသူသစ် လက်ခံသည့်ဝန်ဆောင်မှုဖြင့် လျှို့ဝှက်အချက်အလက်မပါသော `AliasSetupPlanRequestV1` ရည်ရွယ်ချက်ကို ဖန်တီးပြီး `iroha app alias setup plan` နှင့် `iroha app alias setup apply` ကို သုံးပါ။ မူလဘလောက်ပြီးနောက် မူလသတ်မှတ်ချက်အရ သုံးသည့် ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်က `Instruction.register_domain` ကို ငြင်းပယ်သည်။

ဒိုမိန်းပြင်ဆင်မှု အစီအစဉ်ကို အပြီးသတ်အတည်ပြုပြီးနောက် ဒိုမိန်းပိုင် အော့ဘ်ဂျက်များကို မှတ်ပုံတင်ပါ။ Taira ကဲ့သို့ မျှဝေသုံးသည့် ကွန်ရက်တွင် သင့်အတွက် ခွဲဝေထားသည့် ဒိုမိန်းနှင့် အကောင့်အမည်နယ်ပယ်ကို သုံးပါ။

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

ထရန်ဇက်ရှင်အတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်က ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်အသစ်ကို ပိုင်ဆိုင်သည်။ `balance_scope_policy` သည် `Global` သို့မဟုတ် `DataspaceRestricted` ဖြစ်သည်။ `mintable` သည် ဒေတာမော်ဒယ်က လက်ခံသည့် `Infinitely`၊ `Once`၊ `Not` သို့မဟုတ် `Limited(n)` တန်ဖိုးများကို လက်ခံသည်။ ကန့်သတ်ချက်မရှိသော ကိန်းဂဏန်းအခြေပြု ပိုင်ဆိုင်မှုအတွက် `scale` ကို ချန်ထားပါ။

### ပိုင်ဆိုင်မှုများ အသစ်ထုတ်ဝေခြင်း၊ ဖျက်သိမ်းခြင်းနှင့် လွှဲပြောင်းခြင်း {#mint-burn-and-transfer-assets}

ဤလုပ်ဆောင်ချက်များကို ခေါ်သုံးရာတွင် ရှိပြီးသား ပိုင်ဆိုင်မှု ID ကို သုံးသည်။ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို ဦးစွာ မှတ်ပုံတင်ပါ။ ထို့နောက် ပိုင်ရှင်အကောင့်အတွက် ပိုင်ဆိုင်မှု ID အတိအကျကို `<definition-id>#<account-id>` ပုံစံဖြင့် တည်ဆောက်ပါ။ လက်ကျန်ကို ဒေတာနေရာတစ်ခုတည်းတွင်သာ သုံးခွင့်ပြုထားလျှင် နောက်တွင် `#dataspace:<id>` ထည့်ပါ။

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### ပိုင်ဆိုင်ခွင့် လွှဲပြောင်းခြင်း {#transfer-ownership}

ပိုင်ဆိုင်ခွင့်လွှဲပြောင်းမှုကြောင့် ဒိုမိန်း၊ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် သို့မဟုတ် NFT ကို ထိန်းချုပ်သူ ပြောင်းသွားသည်။ လက်ရှိပိုင်ရှင်ကို ထရန်ဇက်ရှင်အတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်အဖြစ် သုံးပါ။

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### မက်တာဒေတာ သတ်မှတ်ခြင်းနှင့် ဖယ်ရှားခြင်း {#set-and-remove-metadata}

မက်တာဒေတာတန်ဖိုးများကို JSON ပုံစံသို့ ပြောင်းရေးနိုင်ရမည်။ `TransactionDraft` ကို သုံးလျှင် `TransactionConfig` ရှိ လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်သည် မူလသတ်မှတ်ချက်အရ ဦးတည်အကောင့် ဖြစ်လာသည်။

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

အဆင့်မြင့် မူကြမ်းအကူဖန်ရှင်သည် မူလသတ်မှတ်ချက်အရ ထရန်ဇက်ရှင်အတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်ကို ပစ်မှတ်ထားသည်:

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

### လက်တွေ့ကမ္ဘာရှိ ပိုင်ဆိုင်မှုများ {#real-world-assets}

မူလသတ်မှတ်ချက်အရ သုံးသည့် ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်က RWA ညွှန်ကြားချက်များကို ငြင်းပယ်သည်။ ထို့ကြောင့် ဤနမူနာများအတွက် ထိုညွှန်ကြားချက်များကို လက်ခံသည့် ပရိုဂရမ်သုံးထားသော ကွန်ရက် လိုအပ်သည်။ [လက်တွေ့ကမ္ဘာရှိ ပိုင်ဆိုင်မှုများ](/my/blockchain/rwas.md) ကို ကြည့်ပါ။

RWA အကူဖန်ရှင်များသည် ပိုင်ဆိုင်မှုအလိုက် သီးသန့်မက်တာဒေတာ၊ မူလရင်းမြစ်မှတ်တမ်းနှင့် ထိန်းချုပ်သူဆိုင်ရာ မူဝါဒအတွက် JSON ပုံစံဖြင့် ရေးထုတ်နိုင်သည့် ပေးပို့ဒေတာကို သုံးသည်။ `register_rwa` က `id` သို့မဟုတ် `owner` ကို လက်မခံပါ။ ရန်းတိုင်မ်က `RwaId` ကို ထုတ်ပေးပြီး ထရန်ဇက်ရှင်အတွက် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်က ကနဦးပိုင်ရှင် ဖြစ်လာသည်။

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

မှတ်ပုံတင်သည့် ထရန်ဇက်ရှင်ကို အပြီးသတ်အတည်ပြုပြီးနောက် ထုတ်ပေးထားသည့် ID ကို ရှာရန် `FindRwas`၊ `/v1/rwas`၊ RWA ဖြစ်ရပ်တစ်ခု သို့မဟုတ် ချိန်းကြည့်ကိရိယာ၏ လမ်းကြောင်းအစုကို သုံးပါ:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

နောက်ပိုင်း လုပ်ဆောင်ချက်များတွင် ထုတ်ပေးထားသည့် `hash$domain` ID ကို သုံးသည်:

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

အပြည့်အဝ လွှဲပြောင်းရာတွင် မူလအစု၏ `owned_by` ကို ပြောင်းနိုင်သည်။ တစ်စိတ်တစ်ပိုင်း လွှဲပြောင်းခြင်းနှင့် ပေါင်းစည်းခြင်းတို့တွင် မူလအစုများမှ ဆင်းသက်သည့် အစုအသစ်များကို ဖန်တီးပေးသည်။

### ထရစ်ဂါများ {#triggers}

လုပ်ဆောင်ရမည့် ကုဒ်သည် အခြားညွှန်ကြားချက်အစဉ်တစ်ခု ဖြစ်လျှင် ထရစ်ဂါ မှတ်ပုံတင်ရန် အကူဖန်ရှင်များကို သုံးပါ:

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

`Instruction.execute_trigger(trigger_id, args=...)` သည် ခေါ်သုံးမှ အလုပ်လုပ်သည့် ထရစ်ဂါကိုသာ လုပ်ဆောင်ပေးသည်။ အချိန်အလိုက် သို့မဟုတ် အပြီးသတ်အတည်မပြုမီ အလုပ်လုပ်သည့် ထရစ်ဂါများအတွက် သုံးလျှင် လယ်ဂျာက ငြင်းပယ်သည်။ Python တွင် ခေါ်သုံးမှ အလုပ်လုပ်သည့် ထရစ်ဂါကို မှတ်ပုံတင်ပေးသည့် အကူလုပ်ဆောင်ချက် မရှိသဖြင့် [ထရစ်ဂါ လက်တွေ့နမူနာ](/my/cookbook/triggers.md) တွင် ပြထားသည့်အတိုင်း CLI ဖြင့် မှတ်ပုံတင်ပါ။

Torii တွင် မှတ်ပုံတင်ထားသည့် ထရစ်ဂါများကို စာရင်းပြသည့် လမ်းကြောင်း မရှိပါ။ နုဒ်အော်ပရေတာသည် [အော်ပရေတာ ကလိုင်းယင့်](#governance-runtime-and-admin-surfaces) ဖြင့် ပြီးစီးခဲ့သည့် လုပ်ဆောင်မှုမှတ်တမ်းကို ဖတ်နိုင်သည်။

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` သည် `Success` သို့မဟုတ် `Failure` ဖြစ်သည်။ မှတ်ပုံတင်ထားသည့် ထရစ်ဂါများ၏ ဒေတာကို ဖတ်ရန် CLI သို့မဟုတ် Rust SDK ကို သုံးပါ။

### ပြန်လည်ဝယ်ယူရန် သဘောတူစာချုပ်နှင့် စာရင်းရှင်းလင်းမှု ညွှန်ကြားချက်များ {#repo-and-settlement-instructions}

ပြန်လည်ဝယ်ယူရန် သဘောတူစာချုပ်နှင့် နှစ်ဖက် စာရင်းရှင်းလင်းမှုအတွက် အကူဖန်ရှင်များက Norito ပေးပို့ဒေတာကို ကိုယ်တိုင်ဖွဲ့စည်းစရာမလိုဘဲ သက်ဆိုင်ရာနယ်ပယ်အလိုက် ညွှန်ကြားချက်ပုံစံကွဲများကို နောက်မှ ထပ်ဖြည့်ပေးသည်:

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

စာရင်းရှင်းလင်းမှု ID သည် `<reference>$<account>` ဖြစ်ပြီး အကောင့်မှာ စာရင်းရှင်းလင်းရာ၌ ငွေနုတ်ယူမည့် အကောင့်တစ်ခု ဖြစ်သည်။ မတင်သွင်းမီ ငွေနုတ်ယူမည့် အခြားအကောင့်တိုင်းက လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်ကို သတ်မှတ်ထားသည့် စည်းကမ်းချက်များအတိုင်း အတိအကျ လုပ်ဆောင်နိုင်ရန် `CanExecuteSettlement` ခွင့်ပြုချက် ပေးအပ်ရမည်။

### JSON ကို တိုက်ရိုက်သုံးသည့် အစားထိုးနည်းလမ်း {#json-escape-hatch}

Python အကူလုပ်ဆောင်ချက် မရှိလျှင် အခြားကိရိယာဖြင့် ညွှန်ကြားချက်ကို တည်ဆောက်ပြီး တင်သွင်းယူပါ။ `Instruction.from_json` သည် CLI တွင် `--emit-instructions` ဖြင့် ရေးထုတ်သည့် ကုဒ်သွင်းပြီးသားပုံစံကို လက်ခံသည်။ ယင်းမှာ ကုဒ်သွင်းထားသည့် ညွှန်ကြားချက်၏ Base64 တန်ဖိုး ပါဝင်သော JSON စာသားတွဲဖြစ်သည်။ `Grant`၊ `Register` သို့မဟုတ် `SetParameter` အတွက် ကိုယ်တိုင်ရေးထားသော JSON အော့ဘ်ဂျက်ကို လက်မခံပါ။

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

`Instruction.from_norito_bytes` သည် အလားတူ ကုဒ်သွင်းထားသော ညွှန်ကြားချက်ကို ဘိုက်များအဖြစ် လက်ခံသည်။ ကုဒ်သွင်းထားသည့်ပုံစံကို ကြည့်ရုံဖြင့် မည်သည့်အလုပ် လုပ်သည်ကို မသိနိုင်သဖြင့် ယုံကြည်ရသည့် ကိရိယာမှသာ ညွှန်ကြားချက်များ တင်သွင်းယူပါ။

ထရန်ဇက်ရှင်ကို တည်ဆောက်တင်သွင်းရာတွင် ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် မူကြမ်းနည်းလမ်းကို ဆက်သုံးပါ။ ၎င်းက `NetworkId` အတိအကျ၊ ဝန်ဆောင်ခပေးချေမည့် ရည်ရွယ်ချက်နှင့် လက်မှတ်မထိုးမီ ခန့်မှန်းချက်ကို အမြဲရယူရမည့် စည်းမျဉ်းတို့ကို ထိန်းထားပေးသည်။ `TransactionBuilder` ကို တိုက်ရိုက်သုံးလျှင်လည်း ထိုတန်ဖိုးများ လိုအပ်သည့်အပြင် လက်ရှိခန့်မှန်းချက်ကို ကိုယ်တိုင် စစ်ဆေးအတည်ပြုရသဖြင့် အက်ပ်ကုဒ်အတွက် ပိုလွယ်သည့်နည်း မဟုတ်ပါ။

အလိုအလျောက် ထုတ်ပေးထားသည့် သို့မဟုတ် အတွင်းဖွဲ့စည်းပုံကို မမြင်ရသည့် ညွှန်ကြားချက်များအတွက် စမ်းသပ်ဒေတာ မသိမ်းမီ JSON သို့ ပြောင်းပြီး မူလပုံစံသို့ ပြန်ပြောင်းပါ:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## ထရန်ဇက်ရှင် လုပ်ငန်းစဉ်များ {#transaction-workflows}

လက်မှတ်မထိုးမီ ညွှန်ကြားချက်များစွာ တည်ဆောက်သည့် အက်ပ်များအတွက် `TransactionDraft` ကို သုံးပါ။ မူကြမ်းဖြင့် `ttl_ms`၊ `nonce` နှင့် မက်တာဒေတာကဲ့သို့ ထရန်ဇက်ရှင်အဆင့် သတ်မှတ်ချက်များကို တစ်နေရာတည်းတွင် ထားပြီး တစ်ကြိမ်တည်း လက်မှတ်ထိုးနိုင်သည်:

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

ပြန်လည်သုံးသပ်ရန်၊ စာရင်းစစ်ဆေးရန် သို့မဟုတ် ဝေါလက်သို့ လွှဲပေးရန် အဝင်တူလျှင် ရလဒ်အမြဲတူသော အကြောင်းအရာဖော်ပြချက်ဖိုင်ကို ထုတ်ယူပါ:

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

ပစ်မှတ်လုပ်ဆောင်မှုလမ်းကြောင်းက တောင်းဆိုလျှင် လက်မှတ်မထိုးမီ ထိုလုပ်ဆောင်မှုလမ်းကြောင်း၏ ကိုယ်ရေးလုံခြုံမှုဆိုင်ရာ သက်သေကို တွဲထည့်ပါ:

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

## ဒေတာဖတ်ရန် တောင်းဆိုချက်များ {#queries}

ဒေတာအစုများက JSON ဒေတာအကြမ်းပါ ကီးနှင့်တန်ဖိုးအတွဲများအစား ဒေတာကလတ်စ်များကို ပြန်ပေးသည်။ အစုတိုင်းတွင် အောက်ပါမက်သဒ်များ တူညီစွာ ပါရှိသည်။

| မက်သဒ် | ရလဒ် |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | `items` နှင့် `next_cursor` ပါသော စာမျက်နှာတစ်ခု |
| `iter(...)` | ကိုက်ညီသမျှ အတန်းအားလုံးကို တစ်မျက်နှာစီ |
| `rows(select=, aggregate=, ...)` | ရွေးချယ်ထားသည့် သို့မဟုတ် စုပေါင်းတွက်ချက်ထားသည့် အကွက်များပါသော JSON အော့ဘ်ဂျက် တစ်မျက်နှာစာ |
| `count(filter)` | ကိုက်ညီသည့် အတန်းအရေအတွက် |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

ကလိုင်းယင့်တွင် `accounts`၊ `domains`၊ `asset_definitions`၊ `nfts`၊ `rwas`၊ `transactions`၊ `repo_agreements`၊ `subscription_plans`၊ `subscriptions`၊ `contract_activity` နှင့် `contract_events` ဒေတာအစုများ ပါရှိသည်။ `transactions` ကဲ့သို့သော မှတ်တမ်းအစုများကို အသစ်ဆုံးမှ အဟောင်းဆုံးသို့ အစဉ်အတိုင်း အသေသတ်မှတ်ထားပြီး `sort` နှင့် `include_total` ကို လက်မခံပါ။

Torii ဆက်သွယ်ရာလိပ်စာတစ်ခုအတွက် ဒေတာအမျိုးအစား သတ်မှတ်ထားသော အပြင်လွှာ မရှိလျှင် ယေဘုယျသုံး တောင်းဆိုချက် အကူလုပ်ဆောင်ချက်များကို သုံးပါ။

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

အကောင့်တစ်ခုစီတွင် ကိုယ်ပိုင်ဒေတာအစုများ ရှိသည်။ စံအဖြစ် သတ်မှတ်ထားသော I105 အကောင့် ID ကို ထည့်ပေးပါ။

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` က ပိုင်ဆိုင်မှုတစ်မျိုးကို ကိုင်ဆောင်ထားသည့် အကောင့်များကို စာရင်းပြသည်။

## ဖြစ်ရပ်များ {#events}

`stream_events` က ဖြစ်ရပ်တစ်ခုစီအတွက် `TransactionEvent`၊ `BlockEvent` သို့မဟုတ် `ProofVerifiedEvent` ကဲ့သို့ ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် မှတ်တမ်းကို ပြန်ပေးသည်။ အခြားအမျိုးအစားများကို `GenericEvent` အဖြစ် ရရှိသည်။ SSE ဖြစ်ရပ်အမည်၊ အမှတ်အသား၊ ထပ်မံကြိုးစားရန် အကြံပြုချက်နှင့် ပေးပို့သည့်ဒေတာအကြမ်းကို လိုအပ်လျှင် `with_metadata=True` ကို ထည့်ပေးပါ။ စံအဖြစ် သတ်မှတ်ထားသော `/v1/events/sse` ဒေတာစီးကြောင်းမှ လက်ရှိဖြစ်ရပ်များကိုသာ ရသည်။ ယခင်ဖြစ်ရပ်များကို ပြန်ရယူရန် ID များကို ထုတ်မပေးသလို ပြန်ပို့ရန် မှတ်တမ်းကိုလည်း သိမ်းမထားသဖြင့် ဤအကူလုပ်ဆောင်ချက်များတွင် လက်ရှိနေရာညွှန်ရန် သို့မဟုတ် ရပ်ထားရာမှ ဆက်ရန် အာဂျူမန့် မပါပါ။ ပြန်ချိတ်ဆက်လျှင် လက်ခံရယူရန် အသစ်ပြန်လည်စာရင်းသွင်းရပြီး ကြားတွင် ဖြစ်ရပ်အချို့ လွတ်သွားနိုင်သည်။ လယ်ဂျာမှတ်တမ်း အပြည့်အစုံ လိုအပ်လျှင် သိထားသည့် ဘလောက်အမြင့်မှစ၍ `/v1/blocks/stream` ကို သုံးပါ။

စစ်ထုတ်ကိန်းတွင် `tx_status`၊ `tx_hash`၊ `tx_block_height`၊ `tx_lane_id`၊ `tx_dataspace_id`၊ `block_status`၊ `block_height`၊ `proof_backend`၊ `proof_call_hash` နှင့် `proof_envelope_hash` အကွက်များကို သုံးနိုင်သည်။ ထရစ်ဂါဖြစ်ရပ်များအတွက် စစ်ထုတ်ကိန်း မရှိပါ။ ဤနမူနာများက လက်ရှိဖြစ်ရပ်များကို စောင့်ဆိုင်းသဖြင့် ဒေတာစီးကြောင်းကို ဖွင့်ထားပြီး အလုပ်လုပ်နေသည့် နုဒ်နှင့် ချိတ်ဆက်လုပ်ဆောင်ပါ။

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

## ကီးများနှင့် လိပ်စာများ {#keys-and-addresses}

SDK က စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ထပ်ဆောင်းမော်ဂျူးထဲသို့ ကွန်ပိုင်လုပ်ထည့်ထားသော လက်မှတ်ထိုး အယ်လ်ဂိုရစ်သမ်တိုင်းအတွက် စက်တွင်း လက်မှတ်ထိုးရန် အကူဖန်ရှင်များ ပေးထားသည်။ ဤအကူဖန်ရှင်များက Taira ကို မခေါ်သုံးသော်လည်း ထိုထပ်ဆောင်းမော်ဂျူး မဖြစ်မနေ လိုသည်:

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

အခြားအယ်လ်ဂိုရစ်သမ်တစ်ခုကို အမည်တပ် မသတ်မှတ်လျှင် `generate_keypair()`၊ `derive_keypair_from_seed()` နှင့် `AccountAddress.from_account()` တို့က ML-DSA-65 (`ml-dsa`) ကို သုံးသည်။ `draft.quote_and_sign()` နှင့် `draft.sign()` တို့က Ed25519 ကီးများကိုသာ လက်ခံသည်။

သင့် wheel ပက်ကေ့ချ်က မည်သည့်အရာများကို ပံ့ပိုးကြောင်း ကြည့်ရန် `supported_crypto_algorithms()` ကို သုံးပါ။ ယေဘုယျသုံး အကူဖန်ရှင်များက စံအဖြစ် သတ်မှတ်ထားသော အယ်လ်ဂိုရစ်သမ်အမည်များကို သုံးသည်။ Ed25519၊ secp256k1၊ ML-DSA၊ GOST၊ BLS နှင့် SM2 အယ်လ်ဂိုရစ်သမ်များကို ကွန်ပိုင်လုပ်ထည့်ထားလျှင် ၎င်းတို့နှင့် အလုပ်လုပ်သည်:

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

### တရုတ် SM ကုဒ်ဝှက်စနစ် {#chinese-sm-cryptography}

Python SDK တွင် SM2 အတွက် ယေဘုယျသုံး အကူဖန်ရှင်များနှင့် SM2 ကို လွယ်ကူစွာသုံးနိုင်ရန် သီးသန့်အကူဖန်ရှင်များ နှစ်မျိုးလုံး ပါသည်။ ပစ်မှတ်ကွန်ရက်က မျှော်မှန်းထားသည့် SM2 ခွဲခြားအမှတ်အသားကို ရွေးရန် နုဒ်၏ လုပ်ဆောင်နိုင်စွမ်း ကြေညာချက်ကို သုံးပါ:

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

`crypto.sm.enabled` က နုဒ်၏ လက်ရှိမူဝါဒအရ SM အုပ်စုဝင် အယ်လ်ဂိုရစ်သမ်များကို လက်ခံမခံ ဖော်ပြသည်။ ထိုကြေညာချက်တွင် SM ဟက်ရှ်မူဝါဒနှင့် အရှိန်မြှင့်မှု အခြေအနေလည်း ပါသဖြင့် SM2 အတွက် သီးသန့်လုပ်ငန်းစဉ်များကို ဖွင့်မဖွင့် ဆုံးဖြတ်ရာတွင် အသုံးဝင်သည်:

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

အသုံးချထားသော နိုဒ်အတွက် အထောက်အထားဖြင့် အတည်ပြုထားသည့် စွမ်းဆောင်ရည်ပေးလွှာကို အတည်ပြုရမည့် အခြေခံအချက်အလက်အဖြစ် မှတ်ယူပါ။ `crypto.sm.enabled` သည် true ဖြစ်ပြီး ကြေညာထားသော လက်မှတ်ရေးထိုးမူဝါဒက ခွင့်ပြုမှသာ SM2 ဖြင့် လက်မှတ်ရေးထိုးထားသော ငွေလွှဲမှုကို တင်သွင်းပါ။

### GOST နှင့် ကွမ်တမ်ခေတ်လွန် ကီးများ {#gost-and-post-quantum-keys}

GOST R 34.10-2012 ပါရာမီတာအစုများနှင့် ကွမ်တမ်ခေတ်လွန် ML-DSA (`ml-dsa`) လက်မှတ်များအတွက် ယေဘုယျသုံး ကုဒ်ဝှက်စနစ် API ကို သုံးပါ။ ကီးအတွဲ အော့ဘ်ဂျက်တစ်ခုတည်းက လက်မှတ်ထိုးခြင်း၊ စစ်ဆေးအတည်ပြုခြင်းနှင့် မာလ်တီဟက်ရှ်ပုံစံဖြင့် ထုတ်ယူခြင်းတို့ကို ကိုင်တွယ်သည်:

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

နုဒ်က ပံ့ပိုးနိုင်စွမ်းများကို ဒေတာအမျိုးအစား သတ်မှတ်၍ အထောက်အထားနှင့်တကွ ကြေညာထားသည်ကို စစ်ဆေးပြီးမှ GOST နှင့် ကွမ်တမ်ခေတ်လွန် လုပ်ငန်းစဉ်များကို ခွင့်ပြုပါ။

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

လိုအပ်သော အယ်လ်ဂိုရစ်သမ်ကို ပံ့ပိုးကြောင်း နုဒ်က မကြေညာထားလျှင် ကီးကို စက်တွင်း သို့မဟုတ် အော့ဖ်လိုင်း လုပ်ငန်းစဉ်များအတွက်သာ သုံးပါ။ ထိုအယ်လ်ဂိုရစ်သမ်ဖြင့် လက်မှတ်ထိုးထားသော ထရန်ဇက်ရှင်များကို ထိုနုဒ်သို့ မတင်သွင်းပါနှင့်။

## ပြင်ဆင်သတ်မှတ်ချက်ဖိုင်ကို သုံး၍ ကလိုင်းယင့် ဖန်တီးခြင်း {#config-aware-client-creation}

အက်ပ်က နုဒ်သတ်မှတ်ချက်များကို ဖိုင်တစ်ခုမှ ဖတ်သော်လည်း လုပ်ငန်းပတ်ဝန်းကျင် သို့မဟုတ် စမ်းသပ်မှုအလိုက် သီးသန့်တန်ဖိုးများဖြင့် အစားထိုးသတ်မှတ်ရန် လိုနေသေးလျှင် `resolve_torii_client_config` ကို သုံးပါ:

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

## စာရင်းသွင်းမှုများ {#subscriptions}

စာရင်းသွင်းမှုဒေတာ ဖတ်ခြင်းနှင့် မူကြမ်းတည်ဆောက်ခြင်း လုပ်ဆောင်ချက်များကို `iroha_python.ToriiClient` သုံးသည့် ဘုံ Torii ကလိုင်းယင့်ထံမှ ဆက်ခံရရှိသည်။ ဒေတာပြောင်းလဲမှုတိုင်းကို တောင်းဆိုချက်ကိုယ်ထည်နှင့် ချည်နှောင်ထားသော စံအဖြစ် သတ်မှတ်ထားသည့် အကောင့်လက်မှတ်ဖြင့် လက်ခံပြီး လက်မှတ်မထိုးရသေးသည့် မူကြမ်းကို ပြန်ပေးသည်။ Torii သည် လျှို့ဝှက်ကီးကို မည်သည့်အခါမျှ လက်မခံသလို သင့်အစား မူကြမ်းကိုလည်း တင်သွင်းမပေးပါ။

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

အစီအစဉ် သို့မဟုတ် သုံးစွဲမှုမူကြမ်းအတွက် ပေးပို့သည့်ဒေတာနှင့် လက်မှတ်ထိုးရမည့် မက်ဆေ့ချ်ကို သက်ဆိုင်ရာအကောင့်၏ စက်တွင်းဝေါလက်သို့ အတိအကျ ပေးပါ။ ထိုဝေါလက်တွင် တောင်းဆိုထားသည့် လုပ်ဆောင်ချက်ကို စစ်ဆေးပြီး လက်မှတ်ထိုးထားသော ထရန်ဇက်ရှင်ကို စုစည်းတည်ဆောက်ကာ ပုံမှန် ထရန်ဇက်ရှင် အဆင့်ဆင့် လုပ်ဆောင်သည့် လုပ်ငန်းစဉ်မှတစ်ဆင့် တင်သွင်းပါ။ Python SDK က လက်မှတ်ထိုးရမည့် မက်ဆေ့ချ်သည် ပြန်ရလာသော ပေးပို့သည့်ဒေတာ၏ စံအဖြစ် သတ်မှတ်ထားသည့် ဟက်ရှ်ဖြစ်ကြောင်း စစ်ဆေးသည်။ သို့သော် လက်မှတ်မထိုးမီ ထရန်ဇက်ရှင်ကို ကုဒ်ဖြည်၍ အတည်ပြုရန် ဝေါလက်တွင် တာဝန်ရှိဆဲ ဖြစ်သည်။ Python SDK တွင် အခြားမူကြမ်းများ၏ `tx_instructions` ကို ထရန်ဇက်ရှင်တစ်ခုသို့ ထည့်ပေးသည့် အကူလုပ်ဆောင်ချက် မရှိပါ။

## Connect {#connect-1}

Connect URI ကို စက်တွင်း၌ တည်ဆောက်ပြီး ဖတ်ခွဲပါ။ Connect အထောက်အထားတစ်ခုက SID ကို `NetworkId` အတိအကျ၊ အက်ပ်၏ အများသုံးကီးနှင့် တစ်ကြိမ်သုံးတန်ဖိုးတို့နှင့် ချည်နှောင်သည်:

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

ပစ်မှတ်နုဒ်က Connect ကို ဖွင့်ပေးထားမှသာ ထိုအကြိုပုံစံ အတိအကျကို မှတ်ပုံတင်ပါ။ ချိတ်ဆက်မှုတစ်ခု ဖန်တီးလျှင် အခန်းကဏ္ဍအလိုက် ကိုင်ဆောင်သူ သုံးနိုင်သည့် တိုကင်လေးခု ပြန်ပေးသည်။ ချိတ်ဆက်မှုတစ်ခုချင်း၏ အခြေအနေပြ လမ်းကြောင်းအတွက် စီမံခန့်ခွဲရေးတိုကင် လိုသည်။ စုစုပေါင်းအခြေအနေပြ လမ်းကြောင်းမှာ အော်ပရေတာသုံး လမ်းကြောင်းဖြစ်သည်။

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

ဝေါလက်က ML-KEM-768 ဖြင့် ကုဒ်ဝှက်ထားသော စာသားပါသည့် `ConnectControlApprove` ဖရိမ်ဖြင့် ပြန်ဖြေသည်။ ဦးစွာ ဝေါလက်၏ လက်မှတ်ကို စစ်ဆေးပါ။ ထို့နောက် အကြိုမြင်ကွင်း၏ လျှို့ဝှက်ကီးဖြင့် ဆက်သွယ်မှုကီးများကို ပြန်လည်ရယူပြီး အခြေအနေကို မှတ်ထားသည့် ဆက်သွယ်မှုအပိုင်းအခြားအတွင်း မက်ဆေ့ချ်များကို ကုဒ်ဝှက်ပါ။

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

## အုပ်ချုပ်မှု၊ ရန်းတိုင်မ်နှင့် စီမံခန့်ခွဲရေး လုပ်ဆောင်ချက်များ {#governance-runtime-and-admin-surfaces}

အုပ်ချုပ်မှုဆိုင်ရာ ဒေတာဖတ်ရာတွင် အကောင့်အထောက်အထားကို စစ်ဆေးအတည်ပြုသည်။ [မျှဝေသုံးသည့် ပြင်ဆင်သတ်မှတ်ချက်](#shared-setup) မှ လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်နှင့် ကီးအတွဲကို သုံး၍ အကူဖန်ရှင် ခေါ်သုံးမှုတစ်ခုစီကို Taira ၏ မူလဘလောက်မှ တွက်ထုတ်ထားသည့် `NetworkId` အတိအကျနှင့် ချည်နှောင်ပါ:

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

အော်ပရေတာအဖြစ် ဒေတာဖတ်ရန် သီးခြားကလိုင်းယင့်တစ်ခု ဖန်တီးပါ။ ရန်းတိုင်မ်တွင် ခွင့်ပြုစာရင်းပါ အော်ပရေတာကီးကို ခေါ်တင်ပြီး Taira ၏ `NetworkId` အတိအကျနှင့် ချည်နှောင်ပါ။ ကိုင်ဆောင်သူကို အသုံးပြုခွင့်ပေးသည့် တိုကင်များနှင့် `x-api-token` တို့ဖြင့် ဤလက်မှတ်ကို အစားထိုး၍ မရပါ။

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

ကွန်ရက်တစ်ခုသည် SORA ပါလီမန်က အချိန်ဇယားဆွဲထားသော ပြောင်းလဲမှုအစုများ (change set) မှတစ်ဆင့် ၎င်း၏ runtime ကို ပြောင်းလဲသည်။ Client သည် ဤ operator တောင်းဆိုမှုများကို ၎င်း၏ `OperatorSigningContext` ဖြင့် လက်မှတ်ထိုးသည်။ List နှင့် release ခေါ်ဆိုမှုများသည် အစီရင်ခံစာများကို ပြန်ပေးသည်။ Propose၊ cancel နှင့် attest ခေါ်ဆိုမှုများသည် ညွှန်ကြားချက်များကို မူကြမ်းရေးဆွဲရုံသာ ပြုလုပ်သည်- ပြန်ပေးလာသော `tx_instructions` ကို သီးခြား transaction တစ်ခုတွင် လက်မှတ်ထိုး၍ တင်သွင်းပါ။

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

အော်ပရေတာ၏ လက်မှတ်က ချိန်းပေါ်တွင် မည်သည့်ခွင့်ပြုချက်ကိုမျှ မပေးပါ။ အဆိုပြုချက် တင်သွင်းသည့် အကောင့်တွင် `CanProposeRuntimeChangeSet` ရှိရမည်။ နုဒ်က မိမိသုံးသည့်ဗားရှင်းက လုပ်ဆောင်နိုင်သည့် နောက်ဆက်ခံမည့် ရန်းတိုင်မ်အတွက်သာ မှန်ကန်ကြောင်း ထောက်ခံပြီး ၎င်း၏ကီးသည် ကော်မတီဝင် ဖြစ်နေသရွေ့သာ ထောက်ခံသည်။ အသက်သွင်းရန် ခေါ်သုံးရမည့် လုပ်ဆောင်ချက် မရှိပါ။ အတည်ပြုထားသည့် ပြောင်းလဲချက်အစုကို ကွန်ရက်က ကိုယ်တိုင် အသက်သွင်းသည်။ ကြိုတင်အသိပေးမှု၊ ထောက်ခံချက်များနှင့် အသက်သွင်းမှုဆိုင်ရာ စည်းမျဉ်းများအတွက် [ပြောင်းလဲချက်အစု၏ အဆင့်များ](/my/blockchain/governance.md#stages-of-a-change-set) ကို ကြည့်ပါ။

## အခြေအနေ၊ အများသဘောတူညီမှုနှင့် ကွန်ရက် လည်ပတ်မှုဒေတာ {#status-consensus-and-network-telemetry}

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

## SoraFS၊ UAID နှင့် Kaigi အကူလုပ်ဆောင်ချက်များ {#sorafs-uaid-and-kaigi-helpers}

ပစ်မှတ်နိုဒ်က သက်ဆိုင်ရာ SORA Nexus ၏ endpoint များကို ဖွင့်ပေးထားသောအခါ ဤအကူလုပ်ဆောင်ချက်များကို အသုံးပြုနိုင်သည်။ စာရင်းအလွတ်များကို မှန်ကန်သော တုံ့ပြန်ချက်အဖြစ် သတ်မှတ်ပါ။ အများသုံး Taira တွင် နမူနာ manifest သို့မဟုတ် UAID အတွက် ဒေတာမရှိသော်လည်း လမ်းကြောင်းကို ဖွင့်ထားနိုင်သည်။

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

## Norito RPC နှင့် GPU အကူလုပ်ဆောင်ချက်များ {#norito-rpc-and-gpu-helpers}

Norito ဘိုက်များ ရှိပြီးသားဖြစ်၍ ဘိုင်နရီဒေတာသုံး Torii ဆက်သွယ်ရာလိပ်စာကို ခေါ်သုံးရန် လိုအပ်လျှင် `NoritoRpcClient` ကို သုံးပါ။ ဤနမူနာအတွက် ယခင်ထရန်ဇက်ရှင်ပုံစံလွှာတစ်ခုမှ လက်မှတ်ပါ ဒေတာအလွှာ လိုအပ်သည်။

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

နောက်ခံစနစ်ကို မရနိုင်လျှင် CUDA အကူဖန်ရှင်များက `None` ပြန်ပေးသဖြင့် အက်ပ်များက စကေလာတွက်ချက်နည်းများကို အစားထိုးသုံးနိုင်သည်:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## လက်ရှိ ပံ့ပိုးထားသည့် လုပ်ဆောင်ချက်များ {#current-coverage}

Python SDK တွင် အောက်ပါတို့အတွက် အကူလုပ်ဆောင်ချက်များ ပါရှိသည်။

- Torii သို့ တင်သွင်းခြင်း၊ အခြေအနေကြည့်ခြင်း၊ ဒေတာဖတ်ရန် တောင်းဆိုခြင်းနှင့် စီမံခန့်ခွဲခြင်း လုပ်ငန်းစဉ်များ
- အသုံးများသည့် ISI နှင့် နယ်ပယ်အလိုက် ထပ်ဆောင်းလုပ်ဆောင်ချက်များအတွက် ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် ညွှန်ကြားချက် တည်ဆောက်ပေးသော ကိရိယာများ
- ထရန်ဇက်ရှင် မူကြမ်းများ၊ အကြောင်းအရာဖော်ပြချက်ဖိုင်များ၊ လက်မှတ်ထိုးခြင်းနှင့် ထရန်ဇက်ရှင်၏ လက်မှတ်ပါ ဒေတာအလွှာဆိုင်ရာ လုပ်ငန်းစဉ်များ
- လက်ရှိဖြစ်ရပ် ဒေတာစီးကြောင်းများနှင့် ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် စစ်ထုတ်ကိန်းများ။ အပြီးသတ်အတည်ပြုပြီးသည့် ဘလောက်ဒေတာစီးကြောင်းများမှ မှတ်တမ်းအပြည့်အစုံ ရယူနိုင်သည်။
- စာရင်းသွင်းမှုဒေတာ ဖတ်ခြင်းနှင့် လက်မှတ်မထိုးရသေးသည့် စာရင်းသွင်းမှုမူကြမ်းများ
- သီးသန့်ခေါ်ဆိုမှုနှင့် ဒေတာအမျိုးအစား သတ်မှတ်ထားသော ခေါ်ဆိုမှုများအတွက် Kaigi တည်ဆောက်ရေးလုပ်ဆောင်ချက်များ။ [Kaigi](/my/guide/tutorials/kaigi.md) ကို ကြည့်ပါ။
- အကောင့်လိပ်စာ၊ အယ်လ်ဂိုရစ်သမ်အားလုံးအတွက် လက်မှတ်ထိုးရန် အကူဖန်ရှင်များ၊ မာလ်တီဟက်ရှ်ပုံစံသို့ ပြောင်းပြီး မူလပုံစံသို့ ပြန်ပြောင်းခြင်း၊ SM2၊ GOST၊ ML-DSA၊ BLS နှင့် လျှို့ဝှက်ထားသော ကီးများကို ကိုင်တွယ်ခြင်း
- Connect URI၊ ချိတ်ဆက်မှုများ၊ ဒေတာဘောင်များ၊ ကုဒ်ဝှက်ရန် အကူဖန်ရှင်များနှင့် မှတ်ပုံတင်စာရင်း စီမံခန့်ခွဲမှု
- နုဒ်က သက်ဆိုင်ရာလုပ်ဆောင်ချက်များကို ဖွင့်ပေးထားလျှင် အုပ်ချုပ်မှု၊ ရန်းတိုင်မ်အဆင့်မြှင့်ခြင်း၊ Sumeragi၊ နုဒ်စီမံခန့်ခွဲခြင်း၊ SoraFS၊ UAID နှင့် Kaigi ဆက်သွယ်ရာလိပ်စာများအတွက် အပြင်လွှာများ

Kagemusha အော့ဖ်လိုင်းငွေသား ဝေါလက်၊ ဈေးကွက်တွင်း ကြားခံအပ်နှံမှု တည်ဆောက်ရေးလုပ်ဆောင်ချက်များနှင့် Ed25519 မှလွဲ၍ အခြားကီးဖြင့် ဝန်ဆောင်ခ ခန့်မှန်းချက်ရယူကာ လက်မှတ်ထိုးပေးသည့် အကူလုပ်ဆောင်ချက်တို့ မပါရှိပါ။

## ပင်မပရောဂျက် ကိုးကားချက်များ {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

အလုပ်နေရာအတွက် ပုံသေသတ်မှတ်ထားသည့် ကုဒ်ဗားရှင်းတွင် Python မှ သုံးနိုင်သည့် လုပ်ဆောင်ချက်များအတွက် ထိုဖိုင်များကို အတည်ယူရသည်။
