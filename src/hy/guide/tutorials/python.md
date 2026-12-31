---
translation_locale: hy
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

`iroha-python`-ը Python SDK-ն է։ Օգտագործեք այն՝ մատյանի վիճակը կարդալու, գործարքներ կառուցելու և ստորագրելու, վերջնականության սպասելու և իրադարձությունների հոսքը ստանալու համար։ Անհրաժեշտ է Python 3.10 կամ ավելի նոր տարբերակ։ Այն կառուցեք սկզբնական կոդի նույն վերանայումից, ինչ հանգույցը, որպեսզի երկուսն էլ օգտագործեն փոխանցման նույն ձևաչափը։

[Արագ մեկնարկն](#quickstart) աշխատում է տեղային ցանցի հետ։ Հետագա օրինակները նախատեսված են հանրային Taira-ի համար՝ `https://taira.sora.org` հասցեով։ Երթուղին կարող է միայն ընթերցման լինել և, այնուամենայնիվ, պահանջել հաշվի կանոնիկ ստորագրություն կամ հենց այդ ցանցի օպերատորի ստորագրություն. այդպիսի օրինակները նշված են առանձին։ Փոփոխող օրինակները գործարքների ձևանմուշներ են. ուղարկելուց առաջ դրանց անհրաժեշտ են Taira-ի իրական լիազորող հաշիվ, գաղտնի բանալի, միջնորդավճարի վճարման տիպավորված մտադրություն, փորձարկման ցանցի բավարար XOR և թիրախային երթուղու պահանջած նույնականացումը։

Օրինակներն օգտագործեք այս հերթականությամբ՝

| Փուլ | Կատարե՞լ հանրային Taira-ում | Ինչ է անհրաժեշտ |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Ընթերցման անանուն կանչեր | Այո | Տեղադրված SDK wheel փաթեթներ և ցանցի հասանելիություն |
| Հաշվով կամ օպերատորով նույնականացված ընթերցումներ | Միայն ձեր սեփական ընդունված ինքնությամբ | Taira-ի ճշգրիտ `NetworkId`-ն և հաշվի կամ օպերատորի համապատասխան բանալին |
| Տեղային ստորագրում և հրահանգների կառուցիչներ | Մինչև `submit()`-ը ցանցային կանչ չկա | Նատիվ ընդլայնում և ձեր բանալիների նյութը |
| Վիճակը փոխող գործարքներ և ծառայությունների կանչեր | Միայն ձեր սեփական ֆինանսավորված հաշվով | Լիազորող հաշիվ, գաղտնի բանալի, Taira-ի ճշգրիտ `NetworkId`, միջնորդավճարի տիպավորված մտադրություն, միջնորդավճարի ակտիվի մնացորդ և երթուղիների թոքեններ |
| Connect կադրերի կոդեկներ, կրիպտոգրաֆիա և GPU օժանդակ ֆունկցիաներ | Միայն տեղային | Նատիվ ընդլայնում. GPU օժանդակ ֆունկցիաներին անհրաժեշտ է նաև CUDA-ին աջակցող իրականացում |

## Տեղադրում {#install}

Երկու wheel փաթեթներն էլ կառուցեք Iroha-ի պահոցի արմատից՝ այն վերանայմամբ, որով աշխատում է ձեր հանգույցը։ Նատիվ wheel փաթեթի համար անհրաժեշտ է ամրագրված տարբերակի Rust գործիքաշարը՝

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

WebSockets-ով հոսք ստանալու համար անհրաժեշտ է նաև `websocket-client` փաթեթը, որը տեղադրում է `ws` լրացուցիչ հավաքածուն։ Ստուգեք, որ նատիվ արտահանումները բեռնվում են՝

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Հաշիվների կառուցիչների, I105-ի ճշգրիտ վերլուծիչների, հրահանգներ կառուցող մեթոդների, ստորագրման, կրիպտոգրաֆիայի, SoraFS-ի նատիվ օժանդակ մեթոդների, GPU-ի օժանդակ մեթոդների և Connect-ի կադրերի կոդեկների համար անհրաժեշտ է նատիվ wheel փաթեթը։ Հաշվի վավերացումն ընդունում է այս թողարկման բանալիների բոլոր ալգորիթմները և կշռված բազմաստորագրային ամբողջական քաղաքականությունները. այն մերժում է եզրերի բացատները և սխալ ձևավորված բանալիները։ Եթե նատիվ վավերացումը բացակայում է, գործողությունը ձախողվում է բացահայտ սխալով։ Առանձին `iroha-torii-client` փաթեթը կարող է անանուն HTTP հարցումներ կատարել առանց նատիվ wheel փաթեթի, բայց հաշիվների հետ դրա գործողություններին այն դեռ անհրաժեշտ է։

## Արագ մեկնարկ {#quickstart}

Այս ծրագիրն օգտագործում է [Տեղային ցանցի նախապատրաստում](/hy/guide/tutorials/index.md#prepare-a-local-network) բաժնի փոփոխականները։

### Միացում {#connect}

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

`chain_discriminant`-ն այն թիվն է, որը հաշիվների ID-ները պարունակում են որպես հասցեի նախածանց։ Գեներացված տեղային ցանցում այն 753 է, իսկ Taira-ում՝ 369։

### Ընթերցում {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Ուղարկում և հաստատում {#submit-and-confirm}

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

`quote_and_sign`-ը պահանջում է HTTPS։ Այս տեղային HTTP ցանցում `charge_limits`-ը սահմանափակում է վճարը առավելագույնը 1 XOR-ով։ Այս սահմանաչափով գործարքը ստորագրելու համար օգտագործեք `draft.sign`-ը և Ed25519-ի գաղտնի բանալին։

`submit_transaction_envelope_and_wait`-ը վերադառնում է, երբ գործարքը դառնում է `Applied`։ Հեշը պահպանեք ուղարկելուց առաջ։ Եթե կապն ընդհատվում է կամ սպասման ժամանակը սպառվում է, նոր գործարք ուղարկելու փոխարեն կրկին կարդացեք կարգավիճակը՝

```python
print(client.get_transaction_status(tx_hash))
```

### Իրադարձությունների հոսքի ստացում {#stream-events}

::: warning
Հոսքը փոխանցում է միայն ընթացիկ իրադարձությունները։ Այն չի ուղարկում մինչև իր բացվելը տեղի ունեցած իրադարձությունները, ուստի ուղարկելուց առաջ հոսքը բացեք այլ հոսքաթելում։
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Սխալների մշակում {#handle-errors}

| Բացառություն | Նշանակություն |
| --- | --- |
| `ToriiError` | Torii-ն մերժել է հարցումը։ Կարդացեք `status`, `code`, `message` և `reject_code`։ |
| `ToriiQueryError`, `ListQueryError` | Հավաքածուի հարցումն անվավեր է։ |
| `TransactionStatusError` | Գործարքը մերժվել է, կամ դրա ժամկետը լրացել է։ Կարդացեք `hash_hex` և `status`։ |
| `SseStreamError` | Իրադարձությունների հոսքն ավարտվել է սխալով։ Կարդացեք `code` և `dropped_messages`։ |

Ստորագրված գործարքն ուղարկելուց հետո առաջացած սխալն ունի `signed_transaction_hash_hex` ատրիբուտը։ Օգտագործեք այն՝ արդյունքը պարզելու համար։

## Ընդհանուր նախապատրաստում {#shared-setup}

Այս կարգավորումն օգտագործեք վիճակը փոխող ձևանմուշների համար։ Ուղարկելուց առաջ յուրաքանչյուր տեղապահ փոխարինեք ձեր տեղակայման Taira լիազորող հաշվով, գաղտնի բանալիով, թոքենով և ակտիվի/հաշվի ID-ներով։

`authority`-ն գործարքն ստորագրող հաշիվն է, և `private_key`-ը պետք է համապատասխանի դրան։ Օրինակները հաշվի ID-ն ստանում են բանալուց։ Գործարքները կապվում են Taira-ի՝ գենեզիսից ստացված ճշգրիտ `NetworkId`-ին. շղթայի UUID-ն տեղակայման պիտակ է, ոչ թե գործարքի ինքնություն։ Միջնորդավճարների համար օգտագործվում են վճարման տիպավորված մտադրություն և ճշգրիտ ընթացիկ գնահատում՝ հավելվածի մետատվյալներից անկախ։ Ստորև բերված պայմանական արժեքները միտումնավոր անվավեր են, որպեսզի պատահաբար չուղարկվեն։

Taira-ի զրոյացումը փոխում է ցանցի ID-ն։ Ձեր արժեքը համեմատեք ցանցի հաղորդած արժեքի և օպերատորի հայտարարության հետ՝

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

`Instruction.*` կանչերը միայն կառուցում են հրահանգների բովանդակությունը։ `submit()`-ն այն կետն է, որտեղ SDK-ն ստանում է միջնորդավճարի ընթացիկ գնահատումը, ստորագրում հենց գնահատված բովանդակությունը, ուղարկում այն Torii-ին և սպասում կարգավիճակի։

## Միջնորդավճարներ և գազ {#fees-and-gas}

Գրառման գործարքներին անհրաժեշտ են տիպավորված `FeePaymentIntent` և միջնորդավճարի ակտիվի ֆինանսավորված մնացորդ։ Taira-ում փորձարկման XOR-ը տրամադրում է հանրային ֆոսեթը։ Python SDK-ն ֆիքսված չստորագրված բովանդակությունն ուղարկում է Torii-ին՝ միջնորդավճարի ճշգրիտ գնահատման համար, ստուգում, որ գնահատումը չի փոխարինել վճարողին կամ բովանդակությունը, և ստորագրում գնահատված մտադրությունը։ Միջնորդավճարի ընտրությունը մի դրեք գործարքի մետատվյալներում։

Վերը բերված `submit()` օժանդակ ֆունկցիան սկսում է լիազորող հաշվի վճարմամբ մտադրությունից, որի գանձման սահմանաչափերը միտումնավոր դատարկ են։ `quote_and_sign()`-ը ստորագրելուց առաջ դրանք լրացնում է ընթացիկ գնահատումից՝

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

Գրառումներ ուղարկելուց առաջ համոզվեք, որ լիազորող հաշիվն ունի միջնորդավճարի ակտիվի բավարար քանակ։ Ակտիվի ID-ն հատուկ է ցանցին. սա Taira-ի XOR-ն է՝

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Ստուգեք, որ ընթացիկ գնահատումը գանձում է `FEE_ASSET_DEFINITION`. գործարքն այդ ակտիվը մետատվյալներով չի ընտրում։

Հավելվածի մետատվյալները պարտադիր չեն և միջնորդավճարների հետ որևէ կապ չունեն՝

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

Եթե բաց եք թողնում միջնորդավճարի մտադրությունը, ընդունում եք անսպասելի ակտիվով գնահատում, գնահատումից հետո փոխում եք բովանդակությունը կամ ստորագրում եք չֆինանսավորված հաշվով, գործարքը չպետք է ուղարկվի։

## Անանուն ընթերցումներ Taira-ից {#anonymous-taira-reads}

Այս կանչերն օգտագործում են Taira-ի այն երթուղիները, որոնց համար գրացանկը թույլատրում է անանուն ընթերցումներ՝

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

Էջն ունի `total` միայն այն դեպքում, երբ հարցման մեջ սահմանված է `include_total=True`։

`/v1/time/status`-ը և `/v1/sumeragi/*` օպերատորական յուրաքանչյուր պատկեր պահանջում են օպերատորի ստորագրություն՝ կապված հենց տվյալ ցանցին, թեև վիճակը չեն փոխում։ Հանգույցի կարգավիճակի անանուն տվյալների համար օգտագործեք `request_json("GET", "/status")`, իսկ կոնսենսուսի կամ հանգույցի տեղային ժամացույցի ախտորոշման համար՝ ստորև նկարագրված օպերատորի կարգավորումը։ Connect աշխատաշրջանի կարգավիճակն արձանագրության առանձին երթուղի է և պահանջում է այդ աշխատաշրջանի կառավարման թոքենը։

## Հրահանգներ կառուցող մեթոդներ {#instruction-builders}

SDK-ն տրամադրում է տիպավորված կառուցող մեթոդներ հրահանգների առավել տարածված ընտանիքների համար։ Մյուս հրահանգները կարելի է [ներմուծել](#json-escape-hatch) CLI-ից կամ այլ SDK-ից։ Հետևյալ հատվածները մատյանը փոփոխող գործարքների ձևանմուշներ են։ Դրանք չեն ուղարկվել հանրային Taira փորձարկման ցանց, քանի որ դրա համար անհրաժեշտ է ստորագրող հաշիվ։

Երբ տիպավորված օժանդակ մեթոդներ կան, նախընտրեք դրանք. դրանք նորմալացնում են Python-ի արժեքները և վաղ ձախողվում անվավեր կառուցվածքների դեպքում։ `Instruction.from_json`-ն օգտագործեք միայն այն դեպքում, երբ անհրաժեշտ է հրահանգի տարբերակ, որի համար Python-ում օժանդակ մեթոդ չկա։

| Հրահանգների ընտանիք | Python ինտերֆեյս |
| --- | --- |
| Գրանցում | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`. `register_domain`-ը նախատեսված է միայն գենեզիսի/սկզբնական կարգավորման միջոցների համար |
| Գրանցման չեղարկում | `unregister_trigger` |
| Թողարկում/ոչնչացում | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Փոխանցում | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Մետատվյալներ և վերահսկման միջոցներ | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Թույլտվություններ | `grant_account_permission`, `revoke_account_permission` |
| RWA-ի կենսացիկլ | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Ռեպոյի/վերջնահաշվարկի ընդլայնումներ | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Ակտիվների ներկառուցված արգելափակումներ | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, ինչպես նաև կլիենտի `*_and_wait` օժանդակ մեթոդները |
| Պայմանական էսքրոու | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, ինչպես նաև կլիենտի `*_and_wait` օժանդակ մեթոդները |
| Պայմանագրի կանչեր | `TransactionDraft.add_contract_call` |
| Դերեր, NFT-ի գրանցում, պարամետրեր և այլ տարբերակներ | `Instruction.from_json`՝ կոդավորված հրահանգով |

Էսքրոուի տիպի պայմանական վճարումների համար տե՛ս [Ակտիվների ներկառուցված էսքրոու](/hy/blockchain/escrow.md#python-asset-locks)։ Python-ն ունի օժանդակ մեթոդներ ակտիվների ընդհանուր արգելափակումների և պայմանական էսքրոուի համար, բայց ոչ առևտրային հարթակի էսքրոուի համար։

### Դոմենների կարգավորում, ապա հաշիվների և ակտիվների գրանցում {#set-up-domains-then-register-accounts-and-assets}

Դոմենների սովորական ստեղծումն անցնում է այլանունների դեկլարատիվ պլանավորողով, որպեսզի SNS վարձակալությունը, սեփականատիրոջ հնարավորությունները, գնահատման պահապան արժեքը և դոմենի վիճակը ստուգվեն միասին։ Ձեր SDK-ով կամ գրանցման ծառայությամբ ստեղծեք գաղտնի տվյալներ չպարունակող `AliasSetupPlanRequestV1` մտադրություն, ապա օգտագործեք `iroha app alias setup plan` և `iroha app alias setup apply`։ Գենեզիսից հետո լռելյայն կատարիչը մերժում է `Instruction.register_domain`-ը։

Երբ դոմենի ստեղծման պլանն ամրագրվի, գրանցեք դոմենին պատկանող օբյեկտները։ Taira-ի նման ընդհանուր ցանցում օգտագործեք ձեզ հատկացված դոմենը և հաշիվների անվանատարածքը։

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

Նոր սահմանումը պատկանում է գործարքի լիազորող հաշվին։ `balance_scope_policy`-ն `Global` կամ `DataspaceRestricted` է։ `mintable`-ն ընդունում է տվյալների մոդելի թույլատրած `Infinitely`, `Once`, `Not` կամ `Limited(n)` արժեքները։ Առանց սահմանափակման թվային ակտիվի համար բաց թողեք `scale`-ը։

### Ակտիվների թողարկում, ոչնչացում և փոխանցում {#mint-burn-and-transfer-assets}

Այս կանչերն օգտագործում են գոյություն ունեցող ակտիվի ID։ Նախ գրանցեք ակտիվի սահմանումը, ապա կազմեք ակտիվի կոնկրետ ID-ն այն հաշվի համար, որին պատկանում է ակտիվը՝ `<definition-id>#<account-id>`, որին հաջորդում է `#dataspace:<id>`-ը, եթե մնացորդը սահմանափակված է մեկ տվյալների տարածքով։

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Սեփականության փոխանցում {#transfer-ownership}

Սեփականության փոխանցումը փոխում է այն, թե ով է վերահսկում դոմենը, ակտիվի սահմանումը կամ NFT-ն։ Որպես գործարքի լիազորող հաշիվ օգտագործեք ընթացիկ սեփականատիրոջը։

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Մետատվյալների սահմանում և հեռացում {#set-and-remove-metadata}

Մետատվյալների արժեքները պետք է հնարավոր լինի սերիալացնել JSON-ով։ Երբ օգտագործում եք `TransactionDraft`, `TransactionConfig`-ի լիազորող հաշիվը դառնում է լռելյայն թիրախային հաշիվը։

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

Սևագրի բարձր մակարդակի օժանդակ ֆունկցիան լռելյայն ուղղված է գործարքի լիազորող հաշվին՝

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

### Իրական աշխարհի ակտիվներ {#real-world-assets}

Լռելյայն կատարիչը մերժում է RWA հրահանգները, ուստի այս օրինակների համար անհրաժեշտ է ցանց, որի կատարիչն ընդունում է դրանք։ Տե՛ս [Իրական աշխարհի ակտիվներ](/hy/blockchain/rwas.md)։

RWA օժանդակ ֆունկցիաներն օգտագործում են JSON-ով սերիալացվող տվյալներ՝ ակտիվին հատուկ մետատվյալների, ծագման և վերահսկիչի քաղաքականության համար։ `register_rwa`-ն չի ընդունում `id` կամ `owner`. կատարման միջավայրը գեներացնում է `RwaId`-ն, իսկ գործարքի լիազորող հաշիվը դառնում է սկզբնական սեփականատեր։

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

Երբ գրանցման գործարքն ամրագրվի, գեներացված ID-ն գտեք `FindRwas`-ով, `/v1/rwas`-ով, RWA իրադարձությամբ կամ էքսփլորերի երթուղիներով՝

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Հետագա գործողություններն օգտագործում են գեներացված `hash$domain` ID-ն՝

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

Լրիվ փոխանցումը կարող է փոխել գոյություն ունեցող լոտի `owned_by`-ը։ Մասնակի փոխանցումներն ու միավորումները ստեղծում են գեներացված զավակ լոտեր։

### Տրիգերներ {#triggers}

Տրիգերի գրանցման օժանդակ ֆունկցիաներն օգտագործեք, երբ կատարվող բովանդակությունը հրահանգների մեկ այլ հաջորդականություն է՝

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

`Instruction.execute_trigger(trigger_id, args=...)`-ը գործարկում է միայն կանչով տրիգեր։ Մատյանը մերժում է այն ժամանակային և մինչև ամրագրումը կատարվող տրիգերների համար։ Python-ը կանչով տրիգեր գրանցող օժանդակ մեթոդ չունի, ուստի այն գրանցեք CLI-ով, ինչպես ցույց է տրված [տրիգերների օրինակում](/hy/cookbook/triggers.md)։

Torii-ն գրանցված տրիգերները թվարկող երթուղի չունի։ Հանգույցի օպերատորը կարող է ավարտված կատարումների պատմությունը կարդալ [օպերատորի կլիենտով](#governance-runtime-and-admin-surfaces)՝

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome`-ը `Success` կամ `Failure` է։ Գրանցված տրիգերների հարցման համար օգտագործեք CLI-ն կամ Rust SDK-ն։

### Ռեպոյի և վերջնահաշվարկի հրահանգներ {#repo-and-settlement-instructions}

Ռեպոյի և երկկողմ վերջնահաշվարկի օժանդակ ֆունկցիաներն ավելացնում են ոլորտին հատուկ հրահանգների տարբերակներ՝ առանց Norito բովանդակությունը ձեռքով կազմելու՝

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

Վերջնահաշվարկի ID-ն `<reference>$<account>` է, որտեղ հաշիվն այն հաշիվներից մեկն է, որոնցից վերջնահաշվարկը գումար է գանձում։ Ուղարկելուց առաջ յուրաքանչյուր մյուս հաշիվ, որից գումար է գանձվում, պետք է լիազորող հաշվին տրամադրի `CanExecuteSettlement` թույլտվություն հենց այդ պայմանների համար։

### Պահուստային ուղի JSON-ով {#json-escape-hatch}

Երբ Python-ի օժանդակ մեթոդը հասանելի չէ, հրահանգը կառուցեք այլ գործիքով և ներմուծեք այն։ `Instruction.from_json`-ն ընդունում է այն կոդավորված ձևը, որը CLI-ն տպում է `--emit-instructions`-ով՝ JSON տող, որը պարունակում է կոդավորված հրահանգի Base64-ը։ Այն չի ընդունում `Grant`-ի, `Register`-ի կամ `SetParameter`-ի համար ձեռքով գրված JSON օբյեկտ։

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

`Instruction.from_norito_bytes`-ն ընդունում է նույն կոդավորված հրահանգը բայթերի տեսքով։ Հրահանգներ ներմուծեք միայն վստահելի գործիքից. կոդավորված ձևը ցույց չի տալիս, թե ինչ է անում հրահանգը։

Գործարքի սահմանին պահեք տիպավորված սևագրի ուղին. այն պահպանում է ճշգրիտ `NetworkId`-ն, միջնորդավճարի վճարման մտադրությունը և «նախ գնահատում, հետո ստորագրում» կանոնը։ `TransactionBuilder`-ի ուղղակի օգտագործումը պահանջում է նույն արժեքները, ինչպես նաև ընթացիկ գնահատման բացահայտ ստուգում, ուստի հավելվածի կոդի համար կարճ ճանապարհ չէ։

Գեներացված կամ անթափանց հրահանգները թեստային տվյալներում պահելուց առաջ փոխակերպեք JSON-ի և հետ՝

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Աշխատանք գործարքների հետ {#transaction-workflows}

`TransactionDraft`-ն օգտագործեք այն հավելվածների համար, որոնք ստորագրելուց առաջ մի քանի հրահանգ են կառուցում։ Սևագիրը թույլ է տալիս գործարքի մակարդակի կարգավորումները, օրինակ՝ `ttl_ms`-ը, `nonce`-ը և մետատվյալները, պահել մեկ տեղում, ապա ստորագրել մեկ անգամ՝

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

Վերանայման, աուդիտի կամ դրամապանակին հանձնելու համար արտահանեք դետերմինացված մանիֆեստ՝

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

Ստորագրելուց առաջ կցեք գոտու գաղտնիության ապացույցը, երբ թիրախային գոտին դա պահանջում է՝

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

## Հարցումներ {#queries}

Հավաքածուները վերադարձնում են տվյալների դասեր՝ JSON-ի չմշակված բառարանների փոխարեն։ Դրանցից յուրաքանչյուրն ունի նույն մեթոդները՝

| Մեթոդ | Արդյունք |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | մեկ էջ՝ `items`-ով և `next_cursor`-ով |
| `iter(...)` | բոլոր համապատասխանող տողերը՝ էջ առ էջ |
| `rows(select=, aggregate=, ...)` | JSON օբյեկտների մեկ էջ՝ ընտրված կամ ագրեգացված դաշտերով |
| `count(filter)` | համապատասխանող տողերի քանակը |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

Կլիենտն ունի `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` և `contract_events` հավաքածուները։ Պատմության հավաքածուները, օրինակ՝ `transactions`-ը, ունեն նորից հին հաստատուն հերթականություն և մերժում են `sort`-ն ու `include_total`-ը։

Երբ Torii-ի վերջնակետը տիպավորված օժանդակ մեթոդ չունի, օգտագործեք հարցումների ընդհանուր օժանդակ մեթոդները՝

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

Առանձին հաշիվն ունի իր սեփական հավաքածուները։ Փոխանցեք հաշվի կանոնիկ I105 ID-ն՝

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)`-ը թվարկում է ակտիվը պահող հաշիվները։

## Իրադարձություններ {#events}

`stream_events`-ը յուրաքանչյուր իրադարձության համար վերադարձնում է տիպավորված գրառում, օրինակ՝ `TransactionEvent`, `BlockEvent` կամ `ProofVerifiedEvent`։ Մյուս տեսակները ստացվում են որպես `GenericEvent`։ Փոխանցեք `with_metadata=True`, երբ անհրաժեշտ են SSE իրադարձության անունը, id-ն, կրկնափորձի հուշումը և չմշակված բովանդակությունը։ Կանոնիկ `/v1/events/sse` հոսքը փոխանցում է միայն ընթացիկ իրադարձությունները. այն չի տալիս կրկին ուղարկման ID-ներ և չի պահում անցյալ իրադարձությունների լոգ, ուստի այս օժանդակ մեթոդները չունեն կուրսորի կամ շարունակման արգումենտ։ Վերամիացումը սկսում է նոր բաժանորդագրություն, և արդյունքում կարող է բացթողում առաջանալ. երբ պահանջվում է մատյանի ամբողջական պատմությունը, օգտագործեք `/v1/blocks/stream`-ը՝ սկսած հայտնի բարձրությունից։

Ֆիլտրը կարող է օգտագործել `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` և `proof_envelope_hash` դաշտերը։ Տրիգերների իրադարձությունների համար ֆիլտր չկա։ Այս օրինակները սպասում են ընթացիկ իրադարձությունների, ուստի գործարկեք դրանք այնպիսի հանգույցի հետ, որտեղ հոսքը միացված է և ակտիվ։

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

## Բանալիներ և հասցեներ {#keys-and-addresses}

SDK-ն տրամադրում է տեղային ստորագրման օժանդակ ֆունկցիաներ նատիվ ընդլայնման մեջ կոմպիլացված ստորագրման յուրաքանչյուր ալգորիթմի համար։ Այս օժանդակ ֆունկցիաները Taira-ն չեն կանչում, բայց պահանջում են նատիվ ընդլայնումը՝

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

`generate_keypair()`, `derive_keypair_from_seed()` և `AccountAddress.from_account()` ֆունկցիաներն օգտագործում են ML-DSA-65 (`ml-dsa`), եթե այլ ալգորիթմ չեք նշում։ `draft.quote_and_sign()`-ը և `draft.sign()`-ը ընդունում են միայն Ed25519 բանալիներ։

Օգտագործեք `supported_crypto_algorithms()`՝ տեսնելու, թե ինչին է աջակցում ձեր wheel փաթեթը։ Ընդհանուր օժանդակ ֆունկցիաներն օգտագործում են ալգորիթմների կանոնիկ պիտակներ և աշխատում են Ed25519-ի, secp256k1-ի, ML-DSA-ի, GOST-ի, BLS-ի և SM2-ի համար, երբ այդ ալգորիթմները ներառված են կոմպիլացման մեջ՝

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

### Չինական SM կրիպտոգրաֆիա {#chinese-sm-cryptography}

Python SDK-ն տրամադրում է և՛ SM2-ի ընդհանուր օժանդակ ֆունկցիաներ, և՛ հատուկ SM2-ի հետ աշխատանքը հեշտացնող ֆունկցիաներ։ Թիրախային ցանցի ակնկալած SM2 տարբերակիչ նույնացուցիչն ընտրելու համար օգտագործեք հանգույցի հնարավորությունների հայտարարությունը՝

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

`crypto.sm.enabled`-ը ցույց է տալիս, թե արդյոք հանգույցն իր ընթացիկ քաղաքականությամբ ընդունում է SM ընտանիքի ալգորիթմներ։ Նույն հայտարարությունը ներառում է SM հեշավորման քաղաքականությունը և արագացման կարգավիճակը, ինչն օգտակար է որոշելիս, թե արդյոք միացնել SM2-ին հատուկ գործընթացները՝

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

Տեղակայված հանգույցի համար որոշիչ համարեք հնարավորությունների նույնականացված տվյալները։ SM2-ով ստորագրված գործարք մի ուղարկեք, եթե `crypto.sm.enabled`-ը true չէ կամ հայտարարված ստորագրման քաղաքականությունը չի թույլատրում այն։

### GOST և հետքվանտային բանալիներ {#gost-and-post-quantum-keys}

GOST R 34.10-2012 պարամետրերի հավաքածուների և ML-DSA (`ml-dsa`) հետքվանտային ստորագրությունների համար օգտագործեք կրիպտոգրաֆիայի ընդհանուր API-ն։ Բանալիների զույգի նույն օբյեկտն իրականացնում է ստորագրումը, ստուգումը և multihash-ի արտահանումը՝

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

GOST-ի և հետքվանտային գործընթացները թույլատրեք միայն հանգույցի հնարավորությունների նույնականացված, տիպավորված հայտարարության հիման վրա՝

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

Եթե հանգույցը չի հայտարարում ձեզ անհրաժեշտ ալգորիթմի աջակցության մասին, բանալին օգտագործեք միայն տեղային կամ անցանց աշխատանքում։ Այդ ալգորիթմով ստորագրված գործարքներ մի ուղարկեք այդ հանգույցին։

## Կլիենտի ստեղծում ըստ կազմաձևման {#config-aware-client-creation}

Օգտագործեք `resolve_torii_client_config`, երբ ձեր հավելվածը հանգույցի կարգավորումները կարդում է ֆայլից, բայց միջավայրի կամ թեստերի համար դեռ պետք է վերասահմանի որոշ արժեքներ՝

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

## Բաժանորդագրություններ {#subscriptions}

Բաժանորդագրությունների ընթերցումները և սևագրեր կառուցող մեթոդները ժառանգվում են Torii-ի ընդհանուր կլիենտից, որն օգտագործում է `iroha_python.ToriiClient`-ը։ Յուրաքանչյուր փոփոխող գործողություն ընդունվում է հաշվի կանոնիկ ստորագրությամբ, որը կապված է հարցման մարմնին, և վերադարձնում է չստորագրված սևագիր։ Torii-ն երբեք չի ընդունում գաղտնի բանալի և սևագիրը չի ուղարկում ձեր փոխարեն։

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

Պլանի կամ օգտագործման սևագրի դեպքում ճշգրիտ բովանդակությունը և ստորագրման հաղորդագրությունը տվեք համապատասխան հաշվի տեղային դրամապանակին, այնտեղ ստուգեք պահանջվող գործողությունը, կազմեք ստորագրված գործարքը և ուղարկեք այն գործարքների մշակման սովորական շղթայով։ Python SDK-ն ստուգում է, որ ստորագրման հաղորդագրությունը վերադարձված բովանդակության կանոնիկ հեշն է, սակայն ստորագրումից առաջ գործարքն ապակոդավորելու և հաստատելու պատասխանատվությունը մնում է դրամապանակինը։ Python SDK-ն չունի օժանդակ մեթոդ, որը մյուս սևագրերի `tx_instructions`-ը կավելացնի գործարքին։

## Connect {#connect-1}

Connect-ի URI-ները կառուցեք և վերլուծեք տեղում։ Connect ինքնությունը SID-ը կապում է ճշգրիտ `NetworkId`-ի, հավելվածի հանրային բանալու և նոնսի հետ՝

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

Հենց այդ նախնական տարբերակը գրանցեք միայն այն դեպքում, երբ թիրախային հանգույցը հասանելի է դարձնում Connect-ը։ Աշխատաշրջանի ստեղծումը վերադարձնում է դերերին հատուկ չորս bearer թոքեն։ Առանձին աշխատաշրջանի կարգավիճակի երթուղին պահանջում է կառավարման թոքենը, իսկ ընդհանուր կարգավիճակն օպերատորի երթուղի է։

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

Դրամապանակը պատասխանում է `ConnectControlApprove` կադրով, որը պարունակում է ML-KEM-768 գաղտնագիր տեքստ։ Նախ ստուգեք դրամապանակի ստորագրությունը։ Այնուհետև նախադիտման գաղտնի բանալիով վերականգնեք աշխատաշրջանի բանալիները և հաղորդագրությունները գաղտնագրեք վիճակ պահպանող աշխատաշրջանով՝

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

## Կառավարման, կատարման միջավայրի և ադմինիստրատորի ինտերֆեյսներ {#governance-runtime-and-admin-surfaces}

Կառավարման տվյալների ընթերցումները նույնականացվում են հաշվով։ Օգտագործելով [Ընդհանուր նախապատրաստում](#shared-setup) բաժնի լիազորող հաշիվն ու բանալիների զույգը՝ օժանդակ ֆունկցիայի յուրաքանչյուր կանչ կապեք Taira-ի՝ գենեզիսից ածանցված ճշգրիտ `NetworkId`-ի հետ՝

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

Օպերատորի ընթերցումների համար ստեղծեք առանձին կլիենտ։ Թույլատրվածների ցանկում ընդգրկված օպերատորի բանալին բեռնեք աշխատանքի ժամանակ և կապեք Taira-ի ճշգրիտ `NetworkId`-ի հետ. bearer թոքենները և `x-api-token`-ը չեն փոխարինում այս ստորագրությանը՝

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

Ցանցը փոխում է իր գործարկման միջավայրը փոփոխությունների հավաքածուների միջոցով, որոնք պլանավորում է SORA Խորհրդարանը։ Հաճախորդը այս օպերատորական հարցումները ստորագրում է իր `OperatorSigningContext`-ով։ Ցուցակի և թողարկման կանչերը վերադարձնում են հաշվետվություններ։ Առաջարկման, չեղարկման և ատեստավորման կանչերը միայն հրահանգների նախագծեր են կազմում․ ստորագրեք և ներկայացրեք վերադարձված `tx_instructions`-ը առանձին գործարքով։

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

Օպերատորի ստորագրությունը շղթայում ոչ մի թույլտվություն չի տալիս։ Առաջարկը ներկայացնող հաշվին անհրաժեշտ է `CanProposeRuntimeChangeSet`։ Հանգույցը հավաստում է միայն այնպիսի հաջորդող ընտրություն, որը կարող է կատարել իր թողարկումը, և միայն քանի դեռ իր բանալին կոմիտեի անդամ է։ Ակտիվացման կանչ չկա. փոփոխությունների հաստատված փաթեթը ցանցն ինքն է ակտիվացնում։ Նախազգուշացման ժամկետի, թողարկումը ստորագրողների ստորագրությունների և ակտիվացման կանոնների մասին տե՛ս [Փոփոխությունների փաթեթի փուլերը](/hy/blockchain/governance.md#stages-of-a-change-set)։

## Կարգավիճակ, կոնսենսուս և ցանցի տելեմետրիա {#status-consensus-and-network-telemetry}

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

## SoraFS-ի, UAID-ի և Kaigi-ի օժանդակ ֆունկցիաներ {#sorafs-uaid-and-kaigi-helpers}

Այս օգնականները հասանելի են, երբ թիրախ հանգույցը տրամադրում է համապատասխան SORA Nexus վերջնակետերը։ Դատարկ ցուցակները համարեք վավեր պատասխան․ հանրային Taira-ում երթուղին կարող է ակտիվ լինել՝ առանց օրինակային մանիֆեստի կամ UAID-ի տվյալների։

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

## Norito RPC-ի և GPU-ի օժանդակ ֆունկցիաներ {#norito-rpc-and-gpu-helpers}

Օգտագործեք `NoritoRpcClient`, երբ արդեն ունեք Norito բայթեր և պետք է կանչեք Torii-ի երկուական վերջնակետ։ Օրինակին անհրաժեշտ է գործարքի նախորդ ձևանմուշից ստացված ստորագրված ծրար՝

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

CUDA օժանդակ ֆունկցիաները վերադարձնում են `None`, երբ համապատասխան իրականացումը հասանելի չէ, ուստի հավելվածները կարող են անցնել սկալյար պահուստային տարբերակին՝

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Ներկայիս ընդգրկումը {#current-coverage}

Python SDK-ն ներառում է օժանդակ մեթոդներ հետևյալի համար՝

- Torii-ին ուղարկման, կարգավիճակի, հարցումների և ադմինիստրավորման գործընթացներ
- տիպավորված հրահանգների կառուցիչներ տարածված ISI-ների և ոլորտին հատուկ ընդլայնումների համար
- գործարքների սևագրեր, մանիֆեստներ, ստորագրում և ստորագրված գործարքի ծրարների հետ աշխատանք
- ընթացիկ իրադարձությունների հոսքեր և տիպավորված ֆիլտրեր. ամբողջական պատմությունն ապահովում են ամրագրված բլոկների հոսքերը
- բաժանորդագրությունների ընթերցումներ և չստորագրված սևագրեր
- Kaigi-ի գաղտնի և տիպավորված զանգեր կառուցող մեթոդներ. տե՛ս [Kaigi](/hy/guide/tutorials/kaigi.md)
- հաշվի հասցե, բոլոր ալգորիթմներով ստորագրման օժանդակ ֆունկցիաներ, multihash-ի երկկողմ փոխակերպում, SM2, GOST, ML-DSA, BLS և կոնֆիդենցիալ բանալիների մշակում
- Connect-ի URI-ներ, աշխատաշրջաններ, կադրեր, գաղտնագրման օժանդակ ֆունկցիաներ և ռեեստրի ադմինիստրավորում
- կառավարման, կատարման միջավայրի թարմացման, Sumeragi-ի, հանգույցի ադմինիստրավորման, SoraFS-ի, UAID-ի և Kaigi-ի վերջնակետերի օժանդակ մեթոդներ, երբ հանգույցը տրամադրում է այդ հնարավորությունները

Այն չունի Kagemusha-ի անցանց կանխիկի դրամապանակ, առևտրային հարթակի էսքրոուի կառուցող մեթոդներ, ինչպես նաև միջնորդավճարը հաշվարկող և Ed25519-ից տարբեր բանալիով ստորագրող օժանդակ մեթոդ։

## Հղումներ հիմնական պահոցին {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Աշխատանքային տարածքի ամրակայված վերանայման Python ինտերֆեյսի համար ճշմարտության աղբյուրն այդ ֆայլերն են։
