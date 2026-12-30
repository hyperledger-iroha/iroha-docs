---
translation_locale: dz
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+claude-opus-5-6+human-reviewed
---

# Python {#python}

[སྤོ་སོར་འབད་ནི](/dz/guide/tutorials/index.md#run-the-transfer)

`iroha-python` དེ་ Python SDK ཨིན། རྩིས་དེབ་ཀྱི་གནས་སྟངས་ལྷག་ནི་ ཚོང་འབྲེལ་བཟོ་སྟེ་མིང་རྟགས་བཀོད་ནི་ མཐའ་བཅད་ཚུན་བསྒུག་ནི་དང་ འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི་ལུ་འདི་ལག་ལེན་འཐབ། འདི་ལུ་ Python 3.10 ཡན་ཆད་དགོ། གཉིས་ཆ་ར་གིས་བརྒྱུད་གཏང་རྩ་སྒྲིག་གཅིག་ར་ལག་ལེན་འཐབ་ཐབས་ལུ་ མཐུད་མཚམས་དང་འབྱུང་ཁུངས་ཀོཌི་གི་བསྐྱར་བཅོས་གཅིག་པ་ལས་བཟོ་སྐྲུན་འབད།

[མགྱོགས་པར་འགོ་བཙུགས་ནི](#quickstart) དེ་ས་གནས་ཡོངས་འབྲེལ་གུ་གཡོག་བཀོལཝ་ཨིན། ཤུལ་གྱི་དཔེ་ཚུ་ `https://taira.sora.org` ལུ་ཡོད་པའི་མི་མང་ Taira གི་དོན་ལུ་ཨིན། ལྷག་ནི་རྐྱངམ་ཅིག་གི་ལམ་ལུ་ཡང་རྩིས་ཐོའི་ཚད་ལྡན་མིང་རྟགས་ཡང་ན་ཡོངས་འབྲེལ་དེ་རང་གི་བཀོལ་སྤྱོད་པའི་མིང་རྟགས་དགོ་སྲིད། དཔེ་དེ་ཚུ་ལོགས་སུ་རྟགས་བཀལ་ཡོད། གནས་སྟངས་བསྒྱུར་མི་དཔེ་ཚུ་ཚོང་འབྲེལ་གྱི་དཔེ་གཞི་ཨིན། དེ་ཚུ་མ་ཕུལ་བའི་ཧེ་མ་ Taira གི་འགན་འཁུར་མི་རྩིས་ཐོ་ངོ་མ་དང་ སྒེར་གྱི་ལྡེ་མིག་ རིགས་ངེས་ཅན་གྱི་འཐུས་སྤྲོད་ཀྱི་དམིགས་དོན་ བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR ལངམ་སྦེ་དང་ དམིགས་ཡུལ་ལམ་གྱིས་དགོ་མི་ངོ་རྟགས་བདེན་དཔྱད་ཚུ་དགོ།

དཔེ་ཚུ་གོ་རིམ་འདི་ལྟར་ལག་ལེན་འཐབ:

| གནས་རིམ | མི་མང་ Taira གུ་གཡོག་བཀོལ་བཏུབ་ག? | དགོ་མི་ཚུ |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| མིང་མེད་པར་ལྷག་ནིའི་འབོད་བརྡ | བཏུབ | གཞི་བཙུགས་འབད་ཡོད་པའི་ SDK ཝིལ་ཐུམ་སྒྲིལ་ཚུ་དང་ཡོངས་འབྲེལ་འཛུལ་སྤྱོད |
| རྩིས་ཐོ་ཡང་ན་བཀོལ་སྤྱོད་པའི་ངོ་རྟགས་བདེན་དཔྱད་ཐོག་ལས་ལྷག་ནི | ངོས་ལེན་ཐོབ་མི་རང་གི་ངོ་རྟགས་ཡོདཔ་ད་རྐྱངམ་ཅིག | Taira གི་ `NetworkId` ཏག་ཏག་དང་དེ་དང་མཐུན་མི་རྩིས་ཐོ་ཡང་ན་བཀོལ་སྤྱོད་པའི་ལྡེ་མིག |
| ས་གནས་ལུ་མིང་རྟགས་བཀོད་ནི་དང་བཀོད་རྒྱ་བཟོ་མི | `submit()` ཚུན་ཡོངས་འབྲེལ་ལུ་ཞུ་བ་མི་གཏང་ | རང་ལུགས་རྒྱ་བསྐྱེད་དང་རང་གི་ལྡེ་མིག་གནད་སྡུད |
| གནས་སྟངས་བསྒྱུར་མི་ཚོང་འབྲེལ་དང་ཞབས་ཏོག་འབོད་ནི | དངུལ་བཙུགས་ཡོད་མི་རང་གི་རྩིས་ཐོ་ཡོདཔ་ད་རྐྱངམ་ཅིག | འགན་འཁུར་མི་རྩིས་ཐོ་དང་སྒེར་གྱི་ལྡེ་མིག་ Taira གི་ `NetworkId` ཏག་ཏག་ རིགས་ངེས་ཅན་གྱི་འཐུས་སྤྲོད་དམིགས་དོན་ འཐུས་སྤྲོད་སའི་རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་དང་འགྲུལ་ལམ་གྱི་ཊོ་ཀེན་ཚུ |
| Connect གཞི་ཁྲམ་གྱི་ཀོ་ཌེཀ་དང་གསང་རྩིས་ GPU གྲོགས་རམ | ས་གནས་ལུ་རྐྱངམ་ཅིག | རང་ལུགས་རྒྱ་བསྐྱེད་དགོ། GPU གྲོགས་རམ་ལུ་ CUDA སྤྱོད་ཚུགས་པའི་རྒྱབ་རིམ་ཡང་དགོ། |

## གཞི་བཙུགས {#install}

མཐུད་མཚམས་ཀྱིས་གཡོག་བཀོལ་མི་བསྐྱར་བཅོས་ཀྱི་ Iroha ཀོཌི་མཛོད་ཀྱི་རྩ་བ་ལས་ ཝིལ་ཐུམ་སྒྲིལ་གཉིས་ཆ་ར་བཟོ་སྐྲུན་འབད། རང་ལུགས་ཝིལ་ལུ་ཐོན་རིམ་གཏན་འཁེལ་བཟོ་མི་ Rust ལག་ཆས་ཀྱི་ཚོགས་དགོ།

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

WebSockets ཐོག་ལས་རྒྱུན་སྤེལ་འབད་ནི་ལུ་ `ws` ཁ་སྐོང་གིས་གཞི་བཙུགས་འབད་མི་ `websocket-client` ཐུམ་སྒྲིལ་ཡང་དགོ། རང་ལུགས་ཕྱིར་འདྲེན་ཚུ་མངོན་གསལ་འབད་ཚུགསཔ་ཞིབ་དཔྱད་འབད།

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

རྩིས་ཐོ་བཟོ་ཆས་དང་ I105 གི་རྣམ་གཞག་དང་ཏག་ཏག་མཐུན་མི་རྐྱངམ་ཅིག་དབྱེ་དཔྱད་འབད་མི་ བཀོད་རྒྱ་བཟོ་ཆས་ མིང་རྟགས་བཀོད་ནི་ གསང་ཡིག་རིག་པ་ SoraFS གི་རང་ལུགས་གྲོགས་རམ་ལས་འགན་ GPU གི་གྲོགས་རམ་ལས་འགན་དང་ Connect གི་གཞི་ཁྲམ་ཨེན་ཀོཌི་དང་ཌི་ཀོཌི་འབད་མི་ཚུ་ལུ་ རང་ལུགས་ཝིལ་ཐུམ་སྒྲིལ་དགོ། རྩིས་ཐོ་བདེན་དཔྱད་འབདཝ་ད་ གསར་བཏོན་འདི་ནང་གི་ལྡེ་མིག་གི་ཨཱལ་གོ་རི་དམ་ག་ར་དང་ ལྗིད་ཚད་བཀོད་ཡོད་པའི་མིང་རྟགས་སྣ་མང་གི་སྲིད་བྱུས་ཆ་ཚང་ཚུ་ངོས་ལེན་འབདཝ་ཨིན། མགོ་མཇུག་གང་རུང་ལུ་ས་སྟོང་གི་ཡིག་འབྲུ་ཡོད་མི་དང་ རྣམ་གཞག་མ་འགྲིག་པའི་ལྡེ་མིག་ཚུ་ངོས་ལེན་མི་འབད། རང་ལུགས་བདེན་དཔྱད་འབད་ནི་མེད་པ་ཅིན་ ལཱ་མཐར་མ་འཁྱོལ་བར་འཛོལ་བ་ཁ་གསལ་སྦེ་སྟོནམ་ཨིན། ཐུམ་སྒྲིལ་སོ་སོ་སྦེ་ཡོད་མི་ `iroha-torii-client` གིས་ རང་ལུགས་ཝིལ་ཐུམ་སྒྲིལ་མེད་རུང་ ངོ་རྟགས་མ་སྟོན་པར་ HTTP ཞུ་བ་གཏང་ཚུགས། ཨིན་རུང་ དེ་གི་རྩིས་ཐོའི་བྱ་བ་ཚུ་ལུ་ རང་ལུགས་ཝིལ་ཐུམ་སྒྲིལ་དེ་ད་རུང་ཡང་དགོ།

## མགྱོགས་པར་འགོ་བཙུགས་ནི {#quickstart}

ལས་རིམ་འདི་གིས་ [ས་གནས་ཡོངས་འབྲེལ་གྲ་སྒྲིག་འབད་ནི](/dz/guide/tutorials/index.md#prepare-a-local-network) ནང་གི་འགྱུར་ཅན་ཚུ་ལག་ལེན་འཐབ་ཨིན།

### མཐུད་ནི {#connect}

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

`chain_discriminant` དེ་རྩིས་ཐོའི་ ID ནང་ཁ་བྱང་སྔོན་རྟགས་སྦེ་ཡོད་པའི་ཨང་གྲངས་ཨིན། བཟོ་ཡོད་མི་ས་གནས་ཡོངས་འབྲེལ་གུ་ 753 དང་ Taira གུ་ 369 ཨིན།

### ལྷག་ནི {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### ཕུལ་ཏེ་ངེས་གཏན་བཟོ་ནི {#submit-and-confirm}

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

`quote_and_sign` ལུ་ HTTPS དགོ། ཉེ་གནས་ཀྱི་ HTTP ཡོངས་འབྲེལ་འདི་ནང་ `charge_limits` གིས་གླ་ཡོན་མཐོ་ཤོས་ 1 XOR ལུ་ཚད་བཟོཝ་ཨིན། ཚད་འདི་ཡོད་པའི་ཚོང་འབྲེལ་ལུ་མིང་རྟགས་བཀོད་ནི་ལུ་ `draft.sign` དང་ Ed25519 གི་སྒེར་གྱི་ལྡེ་མིག་ལག་ལེན་འཐབ།

ཚོང་འབྲེལ་ `Applied` འགྱོཝ་ད་ `submit_transaction_envelope_and_wait` ལས་ལན་ཐོབ་ཨིན། མ་ཕུལ་བའི་ཧེ་མ་ཧེཤ་ཉར་བཞག། མཐུད་ལམ་ཆད་པ་ཡང་ན་བསྒུག་ཡུན་གྱི་དུས་ཚོད་ཚང་པ་ཅིན་ ཚོང་འབྲེལ་གསརཔ་གཏང་ནིའི་ཚབ་ལུ་གནས་ཚད་ལོག་ལྷག།

```python
print(client.get_transaction_status(tx_hash))
```

### འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི {#stream-events}

::: warning
རྒྱུན་སྤེལ་འདི་ཐད་ཀར་རྐྱངམ་ཅིག་ཨིན། འདི་ཁ་མ་ཕྱེ་བའི་ཧེ་མའི་འབྱུང་རྐྱེན་ཚུ་མི་གཏང་ནི་དེ་གིས་ མ་ཕུལ་བའི་ཧེ་མ་ཐེརཌི་གཞན་ཅིག་ནང་ཁ་ཕྱེ།
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### འཛོལ་བ་སེལ་ནི {#handle-errors}

| དམིགས་བསལ་གནས་སྟངས | གོ་དོན |
| --- | --- |
| `ToriiError` | Torii གིས་ཞུ་བ་ངོས་ལེན་མ་འབད། `status` དང་ `code` `message` དེ་ལས་ `reject_code` ལྷག། |
| `ToriiQueryError`, `ListQueryError` | བསྡུ་གསོག་གི་འདྲི་དཔྱད་ནུས་མེད་ཨིན། |
| `TransactionStatusError` | ཚོང་འབྲེལ་ངོས་ལེན་མ་འབད་པ་ཡང་ན་དུས་ཡོལ་སོང་ཡི། `hash_hex` དང་ `status` ལྷག། |
| `SseStreamError` | འཛོལ་བ་འཐོན་ཏེ་འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་མཇུག་བསྡུ་ཡི། `code` དང་ `dropped_messages` ལྷག། |

མིང་རྟགས་ཅན་གྱི་ཚོང་འབྲེལ་བཏང་ཞིནམ་ལས་འཐོན་མི་འཛོལ་བ་ལུ་ `signed_transaction_hash_hex` ཁྱད་ཆོས་ཡོད། གྲུབ་འབྲས་འཚོལ་ནི་ལུ་དེ་ལག་ལེན་འཐབ།

## ཐུན་མོང་གཞི་སྒྲིག {#shared-setup}

གནས་སྟངས་བསྒྱུར་མི་དཔེ་གཞི་ཚུ་ལུ་གཞི་སྒྲིག་འདི་ལག་ལེན་འཐབ། མ་ཕུལ་བའི་ཧེ་མ་ཚབ་གནས་ཆ་མཉམ་གྱི་ཚབ་ལུ་ཁྱོད་ཀྱི་བཀྲམ་སྤེལ་ལས་ Taira གི་འགན་འཁུར་མི་རྩིས་ཐོ་དང་སྒེར་གྱི་ལྡེ་མིག་ ཊོ་ཀེན་དང་རྒྱུ་དངོས་དང་རྩིས་ཐོའི་ ID བཙུགས།

`authority` དེ་ཚོང་འབྲེལ་ལུ་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་ཨིནམ་དང་ `private_key` དེ་རྩིས་ཐོ་དེ་དང་མཐུན་དགོ། དཔེ་ཚུ་ནང་ལྡེ་མིག་ལས་རྩིས་ཐོའི་ ID བཏོནམ་ཨིན། ཚོང་འབྲེལ་ཚུ་ Taira གི་འགོ་ཐོག་སྡེབ་ཚན་ལས་བཏོན་མི་ `NetworkId` དེ་རང་དང་བསྡམས་ཡོད། སྡེབ་ཐག་གི་ UUID དེ་བཀྲམ་སྤེལ་གྱི་ཁ་ཡིག་ཨིན། ཚོང་འབྲེལ་གྱི་ངོ་རྟགས་མེན། འཐུས་ལུ་གློག་རིམ་གྱི་མེ་ཊ་ཌེ་ཊ་ལུ་མ་བརྟེན་པར་ རིགས་ངེས་ཅན་གྱི་དངུལ་སྤྲོད་དམིགས་དོན་དང་ད་ལྟོའི་འཐུས་ཀྱི་སྔོན་རྩིས་ཏག་ཏག་ལག་ལེན་འཐབ་ཨིན། འོག་གི་ཚབ་གནས་ཚུ་འཛོལ་ཏེ་མི་ཕུལ་ནི་ལུ་ཆེད་དུ་ནུས་མེད་བཟོ་ཡོད།

Taira ལོག་གསར་སྒྲིག་འབདཝ་ད་ཡོངས་འབྲེལ་ ID འགྱུརཝ་ཨིན། ཁྱོད་ཀྱི་གནས་གོང་དེ་ ཡོངས་འབྲེལ་གྱིས་སྟོན་མི་དང་བཀོལ་སྤྱོད་པའི་གསལ་བསྒྲགས་གཉིས་ཆ་ར་དང་ག་བསྡུར་རྐྱབས།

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

`Instruction.*` འབོདཔ་ད་བཀོད་རྒྱའི་ནང་དོན་གནད་སྡུད་རྐྱངམ་ཅིག་བཟོཝ་ཨིན། `submit()` འབོདཔ་ད་གཞི་ལས་ SDK གིས་ད་ལྟོའི་འཐུས་ཀྱི་སྔོན་རྩིས་ལེན་ སྔོན་རྩིས་བཏོན་མི་ནང་དོན་གནད་སྡུད་དེ་རང་ལུ་མིང་རྟགས་བཀོད་དེ་ Torii ལུ་བཏང་ཞིནམ་ལས་གནས་ཚད་བསྒུགཔ་ཨིན།

## འཐུས་དང་གེསི {#fees-and-gas}

འབྲི་ལཱ་འབད་མི་ཚོང་འབྲེལ་ལུ་རིགས་ངེས་ཅན་གྱི་ `FeePaymentIntent` དང་འཐུས་སྤྲོད་སའི་རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་ལངམ་སྦེ་དགོ། Taira གུ་མི་མང་གི་ཊོ་ཀེན་བཀྲམ་ས་ལས་བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR བཙུགས་བྱིནམ་ཨིན། Python SDK གིས་འཐུས་ཀྱི་སྔོན་རྩིས་ཏག་ཏག་ལེན་ནི་ལུ་ གཏན་འཁེལ་བཟོ་ཡོད་རུང་མིང་རྟགས་མ་བཀོད་པའི་ནང་དོན་གནད་སྡུད་དེ་ Torii ལུ་གཏངམ་ཨིན། སྔོན་རྩིས་ནང་འཐུས་སྤྲོད་མི་ཡང་ན་ནང་དོན་གནད་སྡུད་ཀྱི་ཚབ་ལུ་གཞན་མ་བཙུགས་པར་ཡོདཔ་ཞིབ་དཔྱད་འབད་དེ་ སྔོན་རྩིས་བཏོན་མི་འཐུས་སྤྲོད་དམིགས་དོན་ལུ་མིང་རྟགས་བཀོདཔ་ཨིན། ཚོང་འབྲེལ་གྱི་མེ་ཊ་ཌེ་ཊ་ནང་འཐུས་གདམ་ཁ་རྐྱབ་མི་མ་བཙུགས།

གོང་གི་ `submit()` གྲོགས་རམ་གྱིས་ འགན་འཁུར་མི་རྩིས་ཐོ་གིས་འཐུས་སྤྲོད་ནིའི་དམིགས་དོན་ཅིག་ལས་འགོ་བཙུགསཔ་ཨིན། དེ་ནང་འཐུས་བཀལ་ནིའི་ཚད་བཀག་ཚུ་ཆེད་དུ་སྟོངམ་བཞག་ཡོད། `quote_and_sign()` གིས་མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ད་ལྟོའི་འཐུས་ཀྱི་སྔོན་རྩིས་ལས་ཚད་བཀག་དེ་ཚུ་བཙུགསཔ་ཨིན:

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

འབྲི་ནིའི་ཞུ་བ་མ་གཏང་བའི་ཧེ་མ་ འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་འཐུས་སྤྲོད་ནིའི་རྒྱུ་དངོས་ལངམ་ཡོདཔ་ངེས་གཏན་བཟོ། རྒྱུ་དངོས་ཀྱི་ ID དེ་ཡོངས་འབྲེལ་རེ་ལུ་སོ་སོ་ཨིན། Taira གུ་འདི་ XOR ཨིན།

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

ད་ལྟོའི་འཐུས་ཀྱི་སྔོན་རྩིས་ནང་ `FEE_ASSET_DEFINITION` ལས་འཐུས་ལེནམ་ཨིནམ་ཞིབ་དཔྱད་འབད། ཚོང་འབྲེལ་གྱིས་མེ་ཊ་ཌེ་ཊ་ཐོག་ལས་རྒྱུ་དངོས་དེ་མི་གདམ།

གློག་རིམ་གྱི་མེ་ཊ་ཌེ་ཊ་བཙུགས་མ་བཙུགས་གདམ་ཁ་ཡོདཔ་དང་ དེ་ལུ་འཐུས་དང་འབྲེལ་བའི་གོ་དོན་མེད:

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

འཐུས་སྤྲོད་དམིགས་དོན་མ་བཙུགས་པ་ཅིན་ཡང་ན་ རེ་བ་མ་བསྐྱེད་པའི་རྒྱུ་དངོས་ཅིག་གི་འཐུས་ཀྱི་སྔོན་རྩིས་ངོས་ལེན་འབད་བ་ཅིན་ཡང་ན་ སྔོན་རྩིས་བཏོན་ཞིནམ་ལས་ནང་དོན་གནད་སྡུད་བསྒྱུར་བ་ཅིན་ཡང་ན་དངུལ་མ་བཙུགས་པའི་རྩིས་ཐོ་གིས་མིང་རྟགས་བཀོད་པ་ཅིན་ ཚོང་འབྲེལ་ཕུལ་མི་ཆོག།

## Taira ལས་མིང་མེད་པར་ལྷག་ནི {#anonymous-taira-reads}

འབོད་བརྡ་འདི་ཚུ་གིས་ Taira གི་ལམ་དཀར་ཆག་ནང་མིང་མེད་པར་ལྷག་ཆོགཔ་སྦེ་ཁྱབ་ཁོངས་བཟོ་མི་ལམ་ཚུ་ལག་ལེན་འཐབ་ཨིན:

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

ཞུ་བ་ནང་ `include_total=True` བཀོདཔ་ད་རྐྱངམ་ཅིག་ཤོག་ལེབ་ནང་ `total` ཡོད།

`/v1/time/status` དང་ `/v1/sumeragi/*` གི་བཀོལ་སྤྱོད་པའི་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་རེ་རེ་གིས་གནས་སྟངས་མི་བསྒྱུར་རུང་ ཡོངས་འབྲེལ་དེ་རང་གི་བཀོལ་སྤྱོད་པའི་མིང་རྟགས་དགོ། མིང་མེད་པར་མཐུད་མཚམས་གནས་ཚད་ཀྱི་ནང་དོན་གནད་སྡུད་ལེན་ནི་ལུ་ `request_json("GET", "/status")` དང་ མོས་མཐུན་ཡང་ན་མཐུད་མཚམས་རང་གི་ཆུ་ཚོད་སྐྱོན་བརྟག་འབད་ནི་ལུ་འོག་གི་བཀོལ་སྤྱོད་པའི་གཞི་སྒྲིག་ལག་ལེན་འཐབ། Connect ལཱ་ཡུན་གྱི་གནས་ཚད་འདི་ལམ་ལུགས་ཀྱི་འགྲུལ་ལམ་སོ་སོ་ཅིག་ཨིནམ་དང་ལཱ་ཡུན་དེ་གི་འཛིན་སྐྱོང་ཊོ་ཀེན་དགོ།

## བཀོད་རྒྱ་བཟོ་མི་ཚུ {#instruction-builders}

SDK གིས་ ལག་ལེན་མང་ཤོས་འཐབ་མི་བཀོད་རྒྱའི་རིགས་ཚུ་གི་དོན་ལུ་ གནད་སྡུད་ཀྱི་དབྱེ་བ་ངེས་འཛིན་འབད་ཡོད་པའི་བཟོ་ཆས་ཚུ་སྤྲོདཔ་ཨིན། བཀོད་རྒྱ་གཞན་ཚུ་ CLI ལས་འབད་རུང་ SDK གཞན་ཅིག་ལས་འབད་རུང་ [ནང་འདྲེན་འབད་](#json-escape-hatch)ཚུགས། འོག་གི་ཀོཌི་དུམ་བུ་ཚུ་ རྩིས་དེབ་ལུ་བསྒྱུར་བཅོས་འབད་མི་ཚོང་འབྲེལ་གྱི་དཔེ་གཞི་ཨིན། ཚོང་འབྲེལ་འདི་ཚུ་ཕུལ་ནི་ལུ་ མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་ཅིག་དགོཔ་ལས་ མི་མང་གི་ Taira བརྟག་དཔྱད་ཡོངས་འབྲེལ་ལུ་ད་ཚུན་མ་ཕུལ།

རིགས་ངེས་ཅན་གྱི་གྲོགས་རམ་ཡོད་པ་ཅིན་དེ་ལུ་གཙོ་རིམ་བྱིན། དེ་ཚུ་གིས་ Python གནས་གོང་ཚུ་ཚད་ལྡན་བཟོཝ་དང་ བཀོད་རིས་འཛོལ་བ་ཅིན་འགོ་ལས་ར་བཀགཔ་ཨིན། Python གྲོགས་རམ་མེད་པའི་བཀོད་རྒྱའི་རྣམ་གྲངས་ཅིག་དགོཔ་ད་རྐྱངམ་ཅིག་ `Instruction.from_json` ལག་ལེན་འཐབ།

| བཀོད་རྒྱའི་སྡེ | Python ངོས་འདྲ་བ |
| --- | --- |
| ཐོ་བཀོད | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call` ། `register_domain` དེ་འགོ་ཐོག་སྡེབ་ཚན་དང་འགོ་འཛུགས་ལག་ཆས་ལུ་ཟུར་བཞག་ཡོད |
| ཐོ་ལས་བཏོན་ནི | `unregister_trigger` |
| གསར་བཏོན་འབད་ནི་/རྩ་མེད་གཏང་ནི | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| སྤོ་སོར་འབད་ནི | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| མེ་ཊ་ཌེ་ཊ་དང་ཚད་འཛིན | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| གནང་བ | `grant_account_permission`, `revoke_account_permission` |
| RWA འཁོར་རིམ | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| ལོག་ཉོ་ནིའི་གན་ཡིག་དང་རྩིས་སྤྲོད་ཀྱི་རྒྱ་བསྐྱེད | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| རང་ལུགས་རྒྱུ་དངོས་བཀག་སྡོམ | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock` དང་ཞབས་ཏོག་ལེན་མིའི་ `*_and_wait` གྲོགས་རམ་ཚུ |
| ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow` དང་ཞབས་ཏོག་ལེན་མིའི་ `*_and_wait` གྲོགས་རམ་ཚུ |
| གན་རྒྱ་འབོད་ནི | `TransactionDraft.add_contract_call` |
| འགན་ཁུར་དང་ NFT ཐོ་བཀོད་ ཚད་བཟུང་དང་རྣམ་གྲངས་གཞན | ཨེན་ཀོཌི་འབད་བའི་བཀོད་རྒྱ་དང་བཅས་པའི་ `Instruction.from_json` |

བར་གཏོགས་བདག་ཉར་བཟུམ་གྱི་ཆ་རྐྱེན་ཅན་གྱི་དངུལ་སྤྲོད་ལུ་ [རང་ལུགས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར](/dz/blockchain/escrow.md#python-asset-locks) བལྟ། Python ནང་སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་དང་ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ལུ་གྲོགས་རམ་ཡོད་རུང་ ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་ལུ་གྲོགས་རམ་མེད།

### མངའ་ཁོངས་གཞི་སྒྲིག་འབད་ཞིནམ་ལས་རྩིས་ཐོ་དང་རྒྱུ་དངོས་ཐོ་བཀོད་འབད་ནི {#set-up-domains-then-register-accounts-and-assets}

མངའ་ཁོངས་སྤྱིར་བཏང་བཟོཝ་ད་ དགོས་འདོད་གསལ་བཀོད་འབད་མི་མིང་གཞན་གྱི་འཆར་གཞི་བཟོ་ཆས་བརྒྱུདཔ་ལས་ SNS གླ་ཁར་ལེན་པའི་གན་རྒྱ་དང་ ཇོ་བདག་གི་དབང་ཆ་ འཐུས་ཀྱི་སྔོན་རྩིས་སྲུང་ཐབས་ མངའ་ཁོངས་ཀྱི་གནས་སྟངས་ཚུ་གཅིག་ཁར་ཞིབ་དཔྱད་འབདཝ་ཨིན། རང་གི་ SDK ཡང་ན་གསར་འཛུལ་ཞབས་ཏོག་གིས་གསང་བ་མ་ཚུད་པའི་ `AliasSetupPlanRequestV1` དམིགས་དོན་ཅིག་བཟོ་སྟེ་ `iroha app alias setup plan` དང་ `iroha app alias setup apply` ལག་ལེན་འཐབ། འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཤུལ་ལས་སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་ `Instruction.register_domain` ངོས་ལེན་མི་འབད།

མངའ་ཁོངས་གཞི་སྒྲིག་གི་འཆར་གཞི་རྩིས་དེབ་གུ་གཏན་འཁེལ་བཟོ་ཞིནམ་ལས་ མངའ་ཁོངས་ལུ་བདག་མི་དངོས་པོ་ཚུ་ཐོ་བཀོད་འབད། Taira བཟུམ་གྱི་མཉམ་སྤྱོད་ཡོངས་འབྲེལ་གུ་ ཁྱོད་ལུ་སྤྲོད་ཡོད་མི་མངའ་ཁོངས་དང་རྩིས་ཐོའི་མིང་གི་ས་ཁོངས་ལག་ལེན་འཐབ།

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

རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གསརཔ་དེ་ཚོང་འབྲེལ་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་དབངམ་ཨིན། `balance_scope_policy` དེ་ `Global` ཡང་ན་ `DataspaceRestricted` ཨིན། `mintable` གིས་གནད་སྡུད་དཔེ་གཞི་ལུ་ཆ་གནས་ཡོད་མི་ `Infinitely` དང་ `Once` `Not` ཡང་ན་ `Limited(n)` གནས་གོང་ཚུ་ངོས་ལེན་འབདཝ་ཨིན། ཚད་བཀག་མེད་པའི་ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་ལུ་ `scale` མ་བཙུགས།

### རྒྱུ་དངོས་གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི་ སྤོ་སོར་འབད་ནི {#mint-burn-and-transfer-assets}

འབོད་ནི་འདི་ཚུ་ལུ་ཧེ་མ་ལས་ཡོད་མི་རྒྱུ་དངོས་ཀྱི་ ID ལག་ལེན་འཐབ་ཨིན། ཧེ་མ་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཐོ་བཀོད་འབད་དེ་ རྒྱུ་དངོས་དབང་མི་རྩིས་ཐོ་ལུ་རྒྱུ་དངོས་ཀྱི་ ID ངོ་མ་ `<definition-id>#<account-id>` སྦེ་བཟོ། ལྷག་ལུས་དེ་གནད་སྡུད་ས་ཁོངས་གཅིག་ལུ་ཚད་བཀག་ཡོད་པ་ཅིན་མཇུག་ལུ་ `#dataspace:<id>` བཙུགས།

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### བདག་དབང་སྤོ་སོར་འབད་ནི {#transfer-ownership}

བདག་དབང་སྤོ་སོར་འབདཝ་ད་ མངའ་ཁོངས་དང་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཡང་ན་ NFT ཚད་འཛིན་འབད་མི་སོརཝ་ཨིན། ད་ལྟོའི་ཇོ་བདག་དེ་ཚོང་འབྲེལ་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་སྦེ་ལག་ལེན་འཐབ།

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### མེ་ཊ་ཌེ་ཊ་བཀོད་ནི་དང་བཏོན་བཀོག་ནི {#set-and-remove-metadata}

མེ་ཊ་ཌེ་ཊའི་གནས་གོང་ཚུ་ JSON ཡིག་རྒྱུན་ལུ་བསྒྱུར་བཏུབ་དགོ། `TransactionDraft` ལག་ལེན་འཐབ་ད་ `TransactionConfig` ནང་གི་འགན་འཁུར་མི་རྩིས་ཐོ་དེ་སྔོན་སྒྲིག་དམིགས་གཏད་རྩིས་ཐོ་ལུ་འགྱུརཝ་ཨིན།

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

གནས་རིམ་མཐོ་བའི་ཟིན་བྲིས་གྲོགས་རམ་གྱིས་སྔོན་སྒྲིག་སྦེ་ཚོང་འབྲེལ་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་དམིགསཔ་ཨིན:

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

### དངོས་ཡོད་ཀྱི་རྒྱུ་དངོས {#real-world-assets}

སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་ RWA བཀོད་རྒྱ་ཚུ་ངོས་ལེན་མི་འབདཝ་ལས་ དཔེ་འདི་ཚུ་ལུ་དེ་ཚུ་ངོས་ལེན་འབད་མི་ལག་བསྟར་འབད་མི་ཡོད་པའི་ཡོངས་འབྲེལ་དགོ། [དངོས་ཡོད་ཀྱི་རྒྱུ་དངོས་ཚུ](/dz/blockchain/rwas.md) བལྟ།

RWA གྲོགས་རམ་ཚུ་གིས་རྒྱུ་དངོས་རེ་རེའི་མེ་ཊ་ཌེ་ཊ་དང་འབྱུང་ཁུངས་ལོ་རྒྱུས་ ཚད་འཛིན་འབད་མིའི་སྲིད་བྱུས་ལུ་ JSON ཡིག་རྒྱུན་ལུ་བསྒྱུར་བཏུབ་པའི་ནང་དོན་གནད་སྡུད་སྤྱོདཔ་ཨིན། `register_rwa` གིས་ `id` ཡང་ན་ `owner` ངོས་ལེན་མི་འབད། གཡོག་བཀོལ་མ་ལག་གིས་ `RwaId` བཟོཝ་དང་ཚོང་འབྲེལ་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་དེ་ཇོ་བདག་དང་པ་ལུ་འགྱུརཝ་ཨིན།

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

ཐོ་བཀོད་ཚོང་འབྲེལ་གཏན་འཁེལ་བཟོ་ཞིནམ་ལས་ གསར་བཟོ་འབད་མི་ ID འཚོལ་ནི་ལུ་ `FindRwas` དང་ `/v1/rwas` དང་ RWA འབྱུང་རྐྱེན་ཡང་ན་འཚོལ་ཞིབ་ཆས་ཀྱི་ལམ་ཆ་ཚན་ལག་ལེན་འཐབ:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

ཤུལ་ལས་འབད་མི་བྱ་བ་ཚུ་ལུ་གསར་བཟོ་འབད་མི་ `hash$domain` ID ལག་ལེན་འཐབ་ཨིན:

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

ཆ་ཚང་སྤོ་སོར་འབདཝ་ད་ཧེ་མ་ལས་ཡོད་མི་སྡེབ་གུ་ `owned_by` སོར་ཚུགས། ཆ་ཤས་སྤོ་སོར་འབདཝ་ད་དང་གཅིག་སྒྲིལ་འབདཝ་ད་སྡེབ་བུ་གསརཔ་རང་བཞིན་གྱིས་བཟོཝ་ཨིན།

### སྐུལ་རྟེན་ཚུ {#triggers}

ལག་བསྟར་འབད་དགོ་མི་འདི་བཀོད་རྒྱའི་གོ་རིམ་གཞན་ཅིག་ཨིན་པ་ཅིན་ སྐུལ་རྟེན་ཐོ་བཀོད་ཀྱི་གྲོགས་རམ་ལག་ལེན་འཐབ:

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

`Instruction.execute_trigger(trigger_id, args=...)` གིས་འབོདཔ་ད་ལཱ་འབད་མི་སྐུལ་རྟེན་རྐྱངམ་ཅིག་གཡོག་བཀོལཝ་ཨིན། དུས་ཚོད་དང་གཏན་འཁེལ་མ་བཟོ་བའི་ཧེ་མའི་སྐུལ་རྟེན་ཚུ་ལུ་རྩིས་དེབ་ཀྱིས་འདི་ངོས་ལེན་མི་འབད། Python ནང་འབོདཔ་ད་ལཱ་འབད་མི་སྐུལ་རྟེན་ཐོ་བཀོད་འབད་ནིའི་གྲོགས་རམ་མེདཔ་ལས་ [སྐུལ་རྟེན་གྱི་ལག་ལེན་དཔེ་མཚོན](/dz/cookbook/triggers.md) ནང་སྟོན་དོ་བཟུམ་སྦེ་ CLI གིས་ཐོ་བཀོད་འབད།

Torii ནང་ཐོ་བཀོད་གྲུབ་མི་སྐུལ་རྟེན་ཚུ་གི་ཐོ་སྟོན་པའི་ལམ་མེད། མཐུད་མཚམས་ཀྱི་བཀོལ་སྤྱོད་པ་གིས་ [བཀོལ་སྤྱོད་པའི་ཞབས་ཏོག་ལེན་མི](#governance-runtime-and-admin-surfaces) ཐོག་ལས་གཡོག་བཀོལ་ཚར་མི་ཚུ་གི་ལོ་རྒྱུས་ལྷག་ཚུགས།

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` དེ་ `Success` ཡང་ན་ `Failure` ཨིན། ཐོ་བཀོད་གྲུབ་མི་སྐུལ་རྟེན་ཚུ་འདྲི་དཔྱད་འབད་ནི་ལུ་ CLI ཡང་ན་ Rust SDK ལག་ལེན་འཐབ།

### ལོག་ཉོ་ནིའི་གན་ཡིག་དང་རྩིས་སྤྲོད་ཀྱི་བཀོད་རྒྱ {#repo-and-settlement-instructions}

ལོག་ཉོ་ནིའི་གན་ཡིག་དང་ཕྱོགས་གཉིས་ཀྱི་རྩིས་སྤྲོད་གྲོགས་རམ་ཚུ་གིས་ Norito ནང་དོན་གནད་སྡུད་ལགཔ་གིས་བཟོ་མ་དགོ་པར་ ལས་དོན་རེ་རེའི་བཀོད་རྒྱའི་རྣམ་གྲངས་ཚུ་མཇུག་ལུ་སྦྲགསཔ་ཨིན:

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

རྩིས་སྤྲོད་ཀྱི་ ID དེ་ `<reference>$<account>` ཨིནམ་དང་ ནང་གི་རྩིས་ཐོ་དེ་རྩིས་སྤྲོད་སྐབས་དངུལ་བཏོག་སའི་རྩིས་ཐོ་ཅིག་ཨིན། མ་ཕུལ་བའི་ཧེ་མ་དངུལ་བཏོག་སའི་རྩིས་ཐོ་གཞན་རེ་རེ་གིས་འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་ གནས་ཚིག་དེ་རང་གི་དོན་ལུ་ `CanExecuteSettlement` གནང་བ་སྤྲོད་དགོ།

### JSON བརྒྱུད་པའི་ཐབས་ལམ་གཞན {#json-escape-hatch}

Python གྲོགས་རམ་མེད་པ་ཅིན་ལག་ཆས་གཞན་ཅིག་གིས་བཀོད་རྒྱ་བཟོ་སྟེ་ནང་འདྲེན་འབད། `Instruction.from_json` གིས་ CLI གིས་ `--emit-instructions` ཐོག་ལས་བཏོན་མི་ཨེན་ཀོཌི་རྣམ་པ་ངོས་ལེན་འབདཝ་ཨིན། དེ་ཡང་ཨེན་ཀོཌི་འབད་བའི་བཀོད་རྒྱའི་ Base64 ཡོད་མི་ JSON ཡིག་རྒྱུན་ཅིག་ཨིན། `Grant` དང་ `Register` ཡང་ན་ `SetParameter` ལུ་ལག་ཐོག་ལས་བྲིས་མི་ JSON དངོས་པོ་ངོས་ལེན་མི་འབད།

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

`Instruction.from_norito_bytes` གིས་ཨེན་ཀོཌི་འབད་བའི་བཀོད་རྒྱ་དེ་ར་བཱའིཊི་སྦེ་ངོས་ལེན་འབདཝ་ཨིན། ཨེན་ཀོཌི་རྣམ་པ་ལས་ག་ཅི་འབདཝ་ཨིན་ན་མི་མཐོང་ནི་དེ་གིས་ རང་གིས་བློ་གཏད་མི་ལག་ཆས་ལས་རྐྱངམ་ཅིག་བཀོད་རྒྱ་ནང་འདྲེན་འབད།

ཚོང་འབྲེལ་གྱི་མཚམས་ལུ་རིགས་ངེས་ཅན་གྱི་ཟིན་བྲིས་ཐབས་ལམ་དེ་རང་ལག་ལེན་འཐབ། དེ་གིས་ `NetworkId` ཏག་ཏག་དང་འཐུས་སྤྲོད་དམིགས་དོན་རང་འཇགས་བཞགཔ་མ་ཚད་ མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ཨ་རྟག་ར་འཐུས་ཀྱི་སྔོན་རྩིས་ལེན་དགོ་པའི་ལམ་ལུགས་ཡང་སྲུངམ་ཨིན། `TransactionBuilder` ཐད་ཀར་སྤྱོདཔ་ད་གནས་གོང་དེ་ཚུ་རང་དགོཔ་མ་ཚད་ ད་ལྟོའི་འཐུས་ཀྱི་སྔོན་རྩིས་ཡང་ལོགས་སུ་ཞིབ་དཔྱད་འབད་དགོཔ་ལས་གློག་རིམ་ཀོཌི་ལུ་ལམ་ཐུང་ཅིག་མེན།

རང་བཞིན་གྱིས་བཟོ་མི་ཡང་ན་ནང་དོན་མ་མཐོང་མི་བཀོད་རྒྱ་ཚུ་ བརྟག་དཔྱད་གནད་སྡུད་སྦེ་གསོག་འཇོག་མ་འབད་བའི་ཧེ་མ་ JSON ལུ་བསྒྱུར་ཏེ་ཧེ་མའི་རྣམ་པ་ལུ་ལོག་སོར:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## ཚོང་འབྲེལ་ལཱ་གི་རྒྱུན་རིམ་ཚུ {#transaction-workflows}

མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་བཀོད་རྒྱ་ལེ་ཤ་བཟོ་མི་གློག་རིམ་ཚུ་ལུ་ `TransactionDraft` ལག་ལེན་འཐབ། ཟིན་བྲིས་ཅིག་ནང་ `ttl_ms` དང་ `nonce` དེ་ལས་མེ་ཊ་ཌེ་ཊ་བཟུམ་གྱི་ཚོང་འབྲེལ་གྱི་སྒྲིག་སྟངས་ཚུ་ས་གཅིག་ཁར་བཞག་སྟེ་ ཤུལ་ལས་མིང་རྟགས་ཐེངས་གཅིག་བཀོད་བཏུབ:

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

བསྐྱར་ཞིབ་དང་རྩིས་ཞིབ་ཡང་ན་དངུལ་ཁུག་ལུ་རྩིས་སྤྲོད་ནི་ལུ་ གྲུབ་འབྲས་ངེས་གཏན་ཅན་གྱི་ཁ་གསལ་ཡིག་སྣོད་ཅིག་ཕྱིར་འདྲེན་འབད:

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

དམིགས་གཏད་ལམ་ཕྲན་གྱིས་དགོཔ་སྦེ་བཀོད་ཡོད་པ་ཅིན་ མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ལམ་ཕྲན་གྱི་གསང་སྲུང་བདེན་ཁུངས་ཅིག་སྦྲགས:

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

## འདྲི་དཔྱད་ཚུ {#queries}

བསྡུ་གསོག་ཚུ་གིས་ JSON ཚིག་མཛོད་རྗེན་པའི་ཚབ་ལུ་གནད་སྡུད་དབྱེ་རིགས་ཚུ་སླར་ལོག་བྱིནམ་ཨིན། རེ་རེ་ལུ་ཐབས་ལམ་ཅོག་འཐདཔ་ཡོད།

| ཐབས་ལམ | གྲུབ་འབྲས |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | `items` དང་ `next_cursor` ཡོད་པའི་ཤོག་ལེབ་གཅིག |
| `iter(...)` | མཐུན་མི་གྲལ་ཐིག་ག་ར་ཤོག་ལེབ་རེ་རེ་སྦེ |
| `rows(select=, aggregate=, ...)` | གདམ་མི་ཡང་ན་བསྡུ་སྒྲིལ་འབད་མི་ས་སྒོ་ཚུ་ཡོད་པའི་ JSON དངོས་པོ་ཤོག་ལེབ་གཅིག |
| `count(filter)` | མཐུན་མི་གྲལ་ཐིག་གི་གྱངས་ཁ |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

ཞབས་ཏོག་ལེན་མི་ནང་བསྡུ་གསོག་ `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` དང་ `contract_events` ཡོད། `transactions` བཟུམ་གྱི་ལོ་རྒྱུས་བསྡུ་གསོག་ཚུ་གསར་ཤོས་ལས་རྙིང་ཤོས་ཚུན་གོ་རིམ་གཏན་འཁེལ་ཨིནམ་དང་ `sort` དང་ `include_total` ངོས་ལེན་མི་འབད།

Torii མཐུད་ས་ལུ་རིགས་ངེས་ཅན་གྱི་འབོད་ནིའི་གྲོགས་རམ་མེད་པ་ཅིན་ ཞུ་བའི་གྲོགས་རམ་སྤྱིར་བཏང་ཚུ་ལག་ལེན་འཐབ།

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

རྩིས་ཐོ་རེ་ལུ་རང་སོའི་བསྡུ་གསོག་ཚུ་ཡོད། ཚད་ལྡན་ I105 རྩིས་ཐོའི་ ID སྤྲོད།

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` གིས་རྒྱུ་དངོས་ཅིག་འཆང་མི་རྩིས་ཐོ་ཚུ་གི་ཐོ་སྟོནམ་ཨིན།

## འབྱུང་རྐྱེན་ཚུ {#events}

`stream_events` གིས་འབྱུང་རྐྱེན་རེ་ལུ་ `TransactionEvent` དང་ `BlockEvent` ཡང་ན་ `ProofVerifiedEvent` བཟུམ་གྱི་རིགས་ངེས་ཅན་གྱི་ཐོ་རེ་སླར་ལོག་བྱིནམ་ཨིན། རིགས་གཞན་ཚུ་ `GenericEvent` སྦེ་འོངམ་ཨིན། SSE འབྱུང་རྐྱེན་གྱི་མིང་དང་ངོ་རྟགས་ ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་བརྡ་མཚོན་ ནང་དོན་གནད་སྡུད་རྗེན་པ་ཚུ་དགོཔ་ད་ `with_metadata=True` སྤྲོད། ཚད་ལྡན་ `/v1/events/sse` རྒྱུན་སྤེལ་དེ་ཐད་ཀར་རྐྱངམ་ཅིག་ཨིན། འདི་གིས་ལོག་གཏང་ནིའི་ ID མི་བཏོན་ ལོག་གཏང་ནིའི་དྲན་ཐོ་ཡང་མི་བཞགཔ་ལས་ གྲོགས་རམ་འདི་ཚུ་ལུ་འོད་རྟགས་ཡང་ན་འཕྲོ་མཐུད་ནིའི་ནང་འཇུག་མེད། ལོག་མཐུདཔ་ད་འབྱུང་རྐྱེན་ཐོབ་ནིའི་ཐོ་བཀོད་གསརཔ་འགོ་བཙུགསཔ་ལས་བར་ན་ཆད་སྲིད། རྩིས་དེབ་ཀྱི་ལོ་རྒྱུས་ཆ་ཚང་དགོཔ་ད་ ཤེས་མི་མཐོ་ཚད་ཅིག་ལས་འགོ་བཙུགས་ཏེ་ `/v1/blocks/stream` ལག་ལེན་འཐབ།

ཚགས་མ་གིས་ས་སྒོ་ `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` དང་ `proof_envelope_hash` ལག་ལེན་འཐབ་ཚུགས། སྐུལ་རྟེན་གྱི་འབྱུང་རྐྱེན་ཚུ་ལུ་ཚགས་མ་མེད། དཔེ་འདི་ཚུ་གིས་ཐད་ཀར་འབྱུང་རྐྱེན་ལུ་བསྒུགཔ་ལས་ རྒྱུན་སྤེལ་ལྕོགས་ཅན་བཟོ་སྟེ་ལཱ་འབད་བཞིན་ཡོད་མི་མཐུད་མཚམས་གུ་གཡོག་བཀོལ།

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

## ལྡེ་མིག་དང་ཁ་བྱང་ {#keys-and-addresses}

SDK གིས་རང་ལུགས་རྒྱ་བསྐྱེད་ནང་ཕྱོགས་སྒྲིག་འབད་བཙུགས་མི་མིང་རྟགས་ཀྱི་ཨཱལ་གོ་རི་དམ་རེ་རེ་ལུ་ས་གནས་ལུ་མིང་རྟགས་བཀོད་ནིའི་གྲོགས་རམ་བྱིནམ་ཨིན། གྲོགས་རམ་འདི་ཚུ་གིས་ Taira ལུ་ཞུ་བ་མི་གཏང་རུང་ རང་ལུགས་རྒྱ་བསྐྱེད་ངེས་པར་དུ་དགོ:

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

ཨཱལ་གོ་རི་དམ་གཞན་ཅིག་གི་མིང་མ་བཀོད་པ་ཅིན་ `generate_keypair()` དང་ `derive_keypair_from_seed()` དེ་ལས་ `AccountAddress.from_account()` གིས་ ML-DSA-65 (`ml-dsa`) ལག་ལེན་འཐབ་ཨིན། `draft.quote_and_sign()` དང་ `draft.sign()` གིས་ Ed25519 ལྡེ་མིག་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།

ཁྱོད་ཀྱི་ཝིལ་ཐུམ་སྒྲིལ་གྱིས་ག་ཅི་ལུ་རྒྱབ་སྐྱོར་འབདཝ་ཨིན་ན་བལྟ་ནི་ལུ་ `supported_crypto_algorithms()` ལག་ལེན་འཐབ། སྤྱིར་བཏང་གི་གྲོགས་རམ་ཚུ་གིས་ཨཱལ་གོ་རི་དམ་གྱི་ཚད་ལྡན་ཁ་ཡིག་ལག་ལེན་འཐབ་ཨིན། Ed25519 དང་ secp256k1 དང་ ML-DSA དང་ GOST དང་ BLS དེ་ལས་ SM2 ཨཱལ་གོ་རི་དམ་ཚུ་ཕྱོགས་སྒྲིག་འབད་བཙུགས་ཡོད་པ་ཅིན་དེ་ཚུ་ལུ་ལཱ་འབདཝ་ཨིན:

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

### རྒྱ་ནག་གི་ SM གསང་རྩིས {#chinese-sm-cryptography}

Python SDK གིས་སྤྱིར་བཏང་གི་ SM2 གྲོགས་རམ་དང་ SM2 རྐྱངམ་ཅིག་ལུ་སྤྱོད་བདེ་བཟོ་མི་གྲོགས་རམ་གཉིས་ཆ་ར་བྱིནམ་ཨིན། དམིགས་གཏད་ཡོངས་འབྲེལ་གྱིས་རེ་བ་བསྐྱེད་མི་ SM2 དབྱེ་བ་ཕྱེ་ནིའི་ངོ་རྟགས་གདམ་ནི་ལུ་ མཐུད་མཚམས་ཀྱི་ལྕོགས་གྲུབ་གསལ་བསྒྲགས་ལག་ལེན་འཐབ:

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

`crypto.sm.enabled` གིས་མཐུད་མཚམས་ཀྱི་ད་ལྟོའི་སྲིད་བྱུས་ལྟར་ SM རིགས་ཀྱི་ཨཱལ་གོ་རི་དམ་ཚུ་ངོས་ལེན་འབདཝ་ཨིན་ན་མེན་ན་སྟོནམ་ཨིན། གསལ་བསྒྲགས་དེ་ནང་རང་ SM ཧེཤ་སྲིད་བྱུས་དང་མགྱོགས་ཚད་ཡར་སེང་གི་གནས་ཚད་ཡང་ཚུདཔ་ལས་ SM2 བྱེ་བྲག་གི་བྱ་རིམ་ཚུ་ལྕོགས་ཅན་བཟོ་མི་བཟོ་ཐག་བཅདཔ་ད་ཕན་ཐོགསཔ་ཨིན:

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

ངོ་རྟགས་བདེན་དཔྱད་འབད་ཡོད་པའི་ལྕོགས་གྲུབ་ཀྱི་ནང་དོན་གནད་སྡུད་དེ་བཀྲམ་སྤེལ་འབད་མི་མཐུད་མཚམས་ཀྱི་ཁུངས་གཏུག་ས་སྦེ་བརྩི། `crypto.sm.enabled` བདེན་པ་ཨིནམ་དང་གསལ་བསྒྲགས་འབད་མི་མིང་རྟགས་སྲིད་བྱུས་ཀྱིས་ངོས་ལེན་འབད་མི་ ཆ་རྐྱེན་གཉིས་ལས་གཅིག་རང་མ་ཚང་རུང་ SM2 གིས་མིང་རྟགས་བཀོད་མི་ཚོང་འབྲེལ་མ་ཕུལ།

### GOST དང་ཀོན་ཊམ་རྗེས་ཀྱི་ལྡེ་མིག་ཚུ {#gost-and-post-quantum-keys}

GOST R 34.10-2012 ཚད་བཟུང་ཆ་ཚན་ཚུ་དང་ ML-DSA (`ml-dsa`) ཀོན་ཊམ་རྗེས་ཀྱི་མིང་རྟགས་ལུ་སྤྱིར་བཏང་གི་གསང་རྩིས་ API ལག་ལེན་འཐབ། ལྡེ་མིག་ཆ་གཅིག་གི་དངོས་པོ་དེ་རང་གིས་མིང་རྟགས་བཀོད་ནི་དང་བདེན་དཔྱད་ མཱལ་ཊི་ཧེཤ་ཕྱིར་འདྲེན་འབདཝ་ཨིན:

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

མཐུད་མཚམས་ཀྱིས་ངོ་རྟགས་བདེན་དཔྱད་འབད་ཡོད་པའི་རིགས་ངེས་ཅན་གྱི་ལྕོགས་གྲུབ་གསལ་བསྒྲགས་ལྟར་གནང་བ་ཡོདཔ་ད་རྐྱངམ་ཅིག་ GOST དང་ཀོན་ཊམ་རྗེས་ཀྱི་བྱ་རིམ་ཚུ་གཡོག་བཀོལ:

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

མཐུད་མཚམས་ཀྱིས་ཁྱོད་ལུ་དགོ་མི་ཨཱལ་གོ་རི་དམ་ཡོདཔ་སྦེ་གསལ་བསྒྲགས་མ་འབད་བ་ཅིན་ ལྡེ་མིག་དེ་ས་གནས་ཀྱི་ཡང་ན་ཡོངས་འབྲེལ་མ་མཐུད་པའི་ལཱ་གི་རྒྱུན་རིམ་ལུ་རྐྱངམ་ཅིག་ལག་ལེན་འཐབ། ཨཱལ་གོ་རི་དམ་དེ་གིས་མིང་རྟགས་བཀོད་མི་ཚོང་འབྲེལ་ཚུ་མཐུད་མཚམས་དེ་ལུ་མ་ཕུལ།

## རིམ་སྒྲིག་ལུ་གཞི་བཞག་སྟེ་ཞབས་ཏོག་ལེན་མི་བཟོ་ནི {#config-aware-client-creation}

གློག་རིམ་གྱིས་མཐུད་མཚམས་སྒྲིག་སྟངས་ཚུ་ཡིག་སྣོད་ཅིག་ལས་ལྷག་རུང་ མཐའ་འཁོར་ཡང་ན་བརྟག་དཔྱད་རེ་རེ་ལྟར་གནས་གོང་གཞན་གྱིས་ཚབ་བཙུགས་དགོ་པ་ཅིན་ `resolve_torii_client_config` ལག་ལེན་འཐབ:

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

## མཁོ་མངགས་ཚུ {#subscriptions}

མཁོ་མངགས་ལྷག་ནི་དང་ཟིན་བྲིས་བཟོ་ཆས་ཚུ་ `iroha_python.ToriiClient` གིས་ལག་ལེན་འཐབ་མི་མཉམ་སྤྱོད་ Torii ཞབས་ཏོག་ལེན་མི་ལས་རྒྱུན་འཛིན་འབདཝ་ཨིན། བསྒྱུར་བཅོས་རེ་རེ་ཞུ་བའི་ནང་དོན་དང་བསྡམས་མི་རྩིས་ཐོའི་ཚད་ལྡན་མིང་རྟགས་ཐོག་ལས་ངོས་ལེན་འབད་དེ་ མིང་རྟགས་མ་བཀོད་པའི་ཟིན་བྲིས་ཅིག་སླར་ལོག་བྱིནམ་ཨིན། Torii གིས་སྒེར་གྱི་ལྡེ་མིག་ནམ་ཡང་ངོས་ལེན་མི་འབད། ཁྱོད་ཀྱི་ཚབ་ལུ་ཟིན་བྲིས་ཡང་མི་ཕུལ།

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

འཆར་གཞི་ཡང་ན་ལག་ལེན་གྱི་ཟིན་བྲིས་ལུ་ འབྲེལ་ཡོད་རྩིས་ཐོའི་ས་གནས་དངུལ་ཁུག་ལུ་ནང་དོན་གནད་སྡུད་དང་མིང་རྟགས་བཀོད་ནིའི་འཕྲིན་དོན་ཏག་ཏག་སྤྲོད། དེ་ཁར་ཞུ་མི་བྱ་བ་ཞིབ་དཔྱད་འབད་ མིང་རྟགས་ཅན་གྱི་ཚོང་འབྲེལ་སྒྲིག་སྟེ་ ཚོང་འབྲེལ་གྱི་ལཱ་གི་རྒྱུན་རིམ་སྤྱིར་བཏང་བརྒྱུད་དེ་ཕུལ། Python SDK གིས་མིང་རྟགས་བཀོད་ནིའི་འཕྲིན་དོན་དེ་ལོག་ཐོབ་མི་ནང་དོན་གནད་སྡུད་ཀྱི་ཚད་ལྡན་ཧེཤ་ཨིནམ་བདེན་དཔྱད་འབད་རུང་ མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ཚོང་འབྲེལ་ཌི་ཀོཌི་འབད་དེ་ཆ་འཇོག་འབད་ནིའི་འགན་ཁུར་དངུལ་ཁུག་ལུ་ར་ཡོད། Python SDK ནང་ཟིན་བྲིས་གཞན་ཚུ་གི་ `tx_instructions` ཚོང་འབྲེལ་ནང་བཙུགས་ནིའི་གྲོགས་རམ་མེད།

## Connect {#connect-1}

Connect URI ས་གནས་ལུ་བཟོ་སྟེ་དབྱེ་དཔྱད་འབད། Connect ངོ་རྟགས་ཅིག་གིས་ SID དེ་ `NetworkId` ཏག་ཏག་དང་གློག་རིམ་གྱི་མི་མང་ལྡེ་མིག་ ཐེངས་གཅིག་ལག་ལེན་གྱི་གནས་གོང་དང་བསྡམསཔ་ཨིན:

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

དམིགས་གཏད་མཐུད་མཚམས་ཀྱིས་ Connect སྤྱོད་བཏུབ་བཟོ་ཡོདཔ་ད་རྐྱངམ་ཅིག་ སྔོན་ལྟ་དེ་རང་ཐོ་བཀོད་འབད། ལཱ་ཡུན་བཟོཝ་ད་འགན་ཁུར་སོ་སོའི་འཆང་མིའི་ཊོ་ཀེན་བཞི་ལོག་ཐོབ་ཨིན། ལཱ་ཡུན་རེ་རེའི་གནས་ཚད་ལམ་ལུ་འཛིན་སྐྱོང་ཊོ་ཀེན་དགོ། གནས་ཚད་བསྡོམས་ཀྱི་ལམ་འདི་བཀོལ་སྤྱོད་པའི་ལམ་ཨིན།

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

དངུལ་ཁུག་གིས་ ML-KEM-768 གསང་ཡིག་ཡོད་པའི་ `ConnectControlApprove` གཞི་ཁྲམ་ཅིག་གིས་ལན་བྱིནམ་ཨིན། ཧེ་མ་དངུལ་ཁུག་གི་མིང་རྟགས་ཞིབ་དཔྱད་འབད། དེ་ལས་སྔོན་ལྟའི་སྒེར་གྱི་ལྡེ་མིག་གིས་ལཱ་ཡུན་གྱི་ལྡེ་མིག་ཚུ་སླར་གསོ་འབད་དེ་ གནས་སྟངས་ཉར་མི་ལཱ་ཡུན་ཅིག་གིས་འཕྲིན་དོན་ཚུ་གསང་བཟོ་འབད།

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

## གཞུང་སྐྱོང་དང་གཡོག་བཀོལ་མ་ལག་ བདག་སྐྱོང་གི་འབྲེལ་མཐུད་ཚུ {#governance-runtime-and-admin-surfaces}

གཞུང་སྐྱོང་གནད་སྡུད་ལྷགཔ་ད་རྩིས་ཐོ་གིས་ངོ་རྟགས་བདེན་དཔྱད་འབདཝ་ཨིན། [ཐུན་མོང་གཞི་སྒྲིག](#shared-setup) ལས་འགན་འཁུར་མི་རྩིས་ཐོ་དང་ལྡེ་མིག་ཆ་གཅིག་ལག་ལེན་འཐབ་སྟེ་ གྲོགས་རམ་འབོད་ཐེངས་རེ་རེ་ Taira གི་འགོ་ཐོག་སྡེབ་ཚན་ལས་བཏོན་མི་ `NetworkId` ཏག་ཏག་དེ་ལུ་སྦྲེལ:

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

བཀོལ་སྤྱོད་པ་གིས་ལྷག་ནི་ལུ་ཞབས་ཏོག་ལེན་མི་སོ་སོ་ཅིག་བཟོ། གཡོག་བཀོལ་བའི་སྐབས་ལུ་གནང་བ་ཅན་གྱི་ཐོ་ནང་ཡོད་མི་བཀོལ་སྤྱོད་པའི་ལྡེ་མིག་ནང་ལེན་འབད་དེ་ Taira གི་ `NetworkId` ཏག་ཏག་དེ་ལུ་སྦྲེལ། འཆང་མིའི་ཊོ་ཀེན་དང་ `x-api-token` གིས་མིང་རྟགས་འདི་གི་ཚབ་འབད་མི་ཚུགས:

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

ཡོངས་འབྲེལ་ཅིག་གིས་ དེའི་རན་ཊའིམ་འདི་ SORA Parliament གིས་ དུས་ཚོད་བཀོད་མི་ འགྱུར་བའི་ཚན་ཚུ་བརྒྱུད་དེ་ བསྒྱུར་བཅོས་འབདཝ་ཨིན། མཁོ་མངགས་གློག་རིམ་གྱིས་ བཀོལ་སྤྱོད་པའི་ ཞུ་བ་འདི་ཚུ་ དེའི་ `OperatorSigningContext` གིས་ མིང་རྟགས་བཀོདཔ་ཨིན། ཐོ་ཡིག་དང་ གསར་བཏོན་འབོད་བརྡ་ཚུ་གིས་ སྙན་ཞུ་ཚུ་ སླར་ལོག་འབདཝ་ཨིན། གྲོས་འཆར་བཀོད་ནི་ ཆ་མེད་གཏང་ནི་ དེ་ལས་ ངོས་སྦྱོར་འབད་ནིའི་ འབོད་བརྡ་ཚུ་གིས་ བཀོད་རྒྱ་ཚུ་ ཟིན་བྲིས་རྐྱངམ་ཅིག་ བཟོཝ་ཨིན། སླར་ལོག་འབད་མི་ `tx_instructions` འདི་ ཚོང་འབྲེལ་སོ་སོ་ཅིག་ནང་ མིང་རྟགས་བཀོད་དེ་ ཕུལ།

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

བཀོལ་སྤྱོད་པའི་མིང་རྟགས་ཀྱིས་སྡེབ་ཐག་གུ་གནང་བ་ག་ནི་ཡང་མི་སྤྲོད། གྲོས་འཆར་ཕུལ་མི་རྩིས་ཐོ་ལུ་ `CanProposeRuntimeChangeSet` དགོ། མཐུད་མཚམས་ཀྱིས་ རང་གི་གསར་བཏོན་གྱིས་ལག་བསྟར་འབད་མི་གཡོག་བཀོལ་མ་ལག་ཤུལ་མམ་ལུ་རྐྱངམ་ཅིག་ངེས་གཏན་དཔང་ཡིག་སྤྲོདཔ་ཨིནམ་དང་ དེ་ཡང་རང་གི་ལྡེ་མིག་ཚོགས་ཆུང་གི་འཐུས་མི་ཨིན་པའི་སྐབས་རྐྱངམ་ཅིག་ཨིན། ཤུགས་ལྡན་བཟོ་ནིའི་འབོད་བརྡ་མེད། ཆ་འཇོག་གྲུབ་པའི་བསྒྱུར་བཅོས་སྡེ་ཚན་འདི་ཡོངས་འབྲེལ་གྱིས་རང་གིས་ཤུགས་ལྡན་བཟོཝ་ཨིན། སྔོན་བརྡ་དང་རྒྱབ་སྐྱོར་ ཤུགས་ལྡན་བཟོ་ནིའི་ལམ་ལུགས་ཚུ་གི་དོན་ལུ་ [བསྒྱུར་བཅོས་སྡེ་ཚན་གྱི་གོ་རིམ](/dz/blockchain/governance.md#stages-of-a-change-set) ལུ་བལྟ།

## གནས་ཚད་དང་མོས་མཐུན་ ཡོངས་འབྲེལ་གྱི་རྒྱང་འཇལ་གནད་སྡུད {#status-consensus-and-network-telemetry}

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

## SoraFS དང་ UAID དེ་ལས་ Kaigi གྲོགས་རམ་ཚུ {#sorafs-uaid-and-kaigi-helpers}

དམིགས་གཏད་མཐུད་གནས་ཀྱིས་ དེ་དང་མཐུན་པའི་ SORA Nexus མཐའ་མཚམས་ཚུ་སྟོན་པའི་སྐབས་ ལས་རོགས་འདི་ཚུ་ཐོབ་ཚུགས། ཐོ་ཡིག་སྟོངམ་ཚུ་ཆ་གནས་ཅན་གྱི་ལན་སྦེ་རྩིས། མི་མང་ Taira ནང་ལམ་འདི་སྤྱོད་བཏུབ་བཟོ་ཡོད་རུང་ དཔེའི་གསལ་སྟོན་ཡིག་ཆ་ཡང་ན་ UAID གི་གནད་སྡུད་མེདཔ་འོང་སྲིད།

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

## Norito RPC དང་ GPU གྲོགས་རམ་ཚུ {#norito-rpc-and-gpu-helpers}

ཁྱོད་ལུ་ Norito བཱའིཊི་ཚུ་ཧེ་མ་ལས་ཡོདཔ་དང་ Torii གི་བཱའི་ན་རི་མཐུད་ས་ཅིག་འབོད་དགོཔ་ད་ `NoritoRpcClient` ལག་ལེན་འཐབ། དཔེ་མཚོན་འདི་ལུ་ཧེ་མའི་ཚོང་འབྲེལ་དཔེ་གཞི་ཅིག་ལས་བཟོ་མི་མིང་རྟགས་ཅན་གྱི་ཐུམ་སྒྲིལ་ཅིག་དགོ།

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

རྒྱབ་རིམ་མ་ཐོབ་པ་ཅིན་ CUDA གྲོགས་རམ་ཚུ་གིས་ `None` ལོག་སྤྲོདཔ་ལས་ གློག་རིམ་ཚུ་གིས་ཐབས་ལམ་འོག་མ་སྦེ་སི་ཀེ་ལར་ལག་བསྟར་ལུ་ལོག་ཚུགས:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## ད་ལྟོ་ཚུད་ཡོད་མི་ཚུ {#current-coverage}

Python SDK ནང་འོག་གི་ལཱ་ཚུ་ལུ་གྲོགས་རམ་ཡོད།

- Torii ལུ་ཕུལ་ནི་དང་གནས་ཚད་ འདྲི་དཔྱད་དང་བདག་སྐྱོང་གི་བྱ་རིམ་ཚུ
- རྒྱུན་སྤྱོད་ ISI དང་ལས་དོན་བྱེ་བྲག་གི་རྒྱ་བསྐྱེད་ཚུ་ལུ་རིགས་ངེས་ཅན་གྱི་བཀོད་རྒྱ་བཟོ་མི་ཚུ
- ཚོང་འབྲེལ་ཟིན་བྲིས་དང་ཁ་གསལ་ཡིག་སྣོད་ མིང་རྟགས་བཀོད་ནི་དང་ཚོང་འབྲེལ་གྱི་མིང་རྟགས་ཅན་གྱི་ཐུམ་སྒྲིལ་གྱི་ལཱ་གི་རྒྱུན་རིམ་ཚུ
- འབྱུང་རྐྱེན་ཐད་ཀར་རྒྱུན་སྤེལ་དང་རིགས་ངེས་ཅན་གྱི་ཚགས་མ་ཚུ། གཏན་འཁེལ་བཟོ་མི་སྡེབ་ཚན་གྱི་རྒྱུན་སྤེལ་ལས་ལོ་རྒྱུས་ཆ་ཚང་ཐོབ་ཨིན།
- མཁོ་མངགས་ལྷག་ནི་དང་མིང་རྟགས་མ་བཀོད་པའི་མཁོ་མངགས་ཟིན་བྲིས་ཚུ
- གསང་བའི་དང་རིགས་ངེས་ཅན་གྱི་ Kaigi ཁ་པར་བཟོ་ཆས་ཚུ་ [Kaigi](/dz/guide/tutorials/kaigi.md) བལྟ།
- རྩིས་ཐོའི་ཁ་བྱང་དང་ཨཱལ་གོ་རི་དམ་ཆ་མཉམ་གྱི་མིང་རྟགས་བཀོད་ནིའི་གྲོགས་རམ་ མཱལ་ཊི་ཧེཤ་ལུ་བསྒྱུར་ཏེ་ལོག་སོར་ནི་ SM2 དང་ GOST དང་ ML-DSA དང་ BLS དེ་ལས་གསང་བའི་ལྡེ་མིག་འཛིན་སྐྱོང་
- Connect URI དང་ལཱ་ཡུན་ གཞི་ཁྲམ་དང་གསང་བཟོའི་གྲོགས་རམ་ ཐོ་མཛོད་བདག་སྐྱོང་
- མཐུད་མཚམས་ཀྱིས་ཁྱད་ཆོས་དེ་ཚུ་སྤྱོད་ཚུགསཔ་བཟོ་བའི་སར་ གཞུང་སྐྱོང་དང་ གཡོག་བཀོལ་མ་ལག་གི་རིམ་པ་ཡར་སེང་ Sumeragi དང་ མཐུད་མཚམས་བདག་སྐྱོང་ SoraFS དང་ UAID དང་ Kaigi ཚུའི་མཐུད་ས་འབོད་ནིའི་གྲོགས་རམ་ཚུ།

འདི་ནང་ཡོངས་འབྲེལ་མ་མཐུད་པར་ལག་ལེན་འཐབ་པའི་ Kagemusha དངུལ་རྐྱང་དངུལ་ཁུག་མེད། ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་བཟོ་ཆས་མེདཔ་མ་ཚད་ Ed25519 མ་གཏོགས་ལྡེ་མིག་གཞན་གྱིས་འཐུས་ཀྱི་སྔོན་རྩིས་ལེན་ཏེ་མིང་རྟགས་བཀོད་ནིའི་གྲོགས་རམ་ཡང་མེད།

## འབྱུང་ཁུངས་ངོ་མའི་གཞི་བསྟུན་ཚུ {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

གཏན་འཁེལ་བཟོ་བཞག་མི་ལཱ་གི་ས་སྒོའི་བསྐྱར་བཅོས་ནང་ Python འབྲེལ་མཐུད་ཀྱི་ཁུངས་གཏུག་ས་འདི་ཡིག་སྣོད་དེ་ཚུ་ཨིན།
