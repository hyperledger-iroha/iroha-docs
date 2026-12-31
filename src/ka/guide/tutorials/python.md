---
translation_locale: ka
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

`iroha-python` Python SDK-ია. გამოიყენეთ ის რეესტრის მდგომარეობის წასაკითხად, ტრანზაქციების ასაგებად და ხელმოსაწერად, ფინალურობის დასალოდებლად და მოვლენების ნაკადის მისაღებად. მას Python 3.10 ან უფრო ახალი სჭირდება. ააწყვეთ ის კვანძის იმავე საწყისი რევიზიიდან, რომ ორივემ გადაცემის ერთი და იგივე ფორმატი გამოიყენოს.

[სწრაფი დაწყება](#quickstart) ლოკალურ ქსელზე მუშაობს. შემდგომი მაგალითები საჯარო Taira-სთვისაა, მისამართზე `https://taira.sora.org`. მარშრუტი შეიძლება მხოლოდ წაკითხვისთვის იყოს და მაინც მოითხოვდეს ანგარიშის კანონიკურ ხელმოწერას ან ზუსტად ამ ქსელზე მიბმულ ოპერატორის ხელმოწერას; ასეთი მაგალითები ცალკეა მონიშნული. მდგომარეობის შემცვლელი მაგალითები ტრანზაქციის შაბლონებია და მათ გასაგზავნად საჭიროა Taira-ს რეალური უფლებამოსილი ანგარიში, პირადი გასაღები, საკომისიოს გადახდის ტიპიზებული განზრახვა, სატესტო ქსელის საკმარისი XOR და ავთენტიფიკაცია, რომელსაც სამიზნე მარშრუტი მოითხოვს.

მაგალითები ამ თანმიმდევრობით გამოიყენეთ:

| ეტაპი | სრულდება საჯარო Taira-ზე? | რა გჭირდებათ |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| წაკითხვის ანონიმური გამოძახებები | დიახ | დაინსტალირებული SDK wheel პაკეტები და ქსელზე წვდომა |
| წაკითხვები ანგარიშის ან ოპერატორის ავთენტიფიკაციით | მხოლოდ საკუთარი დაშვებული იდენტობით | Taira-ს ზუსტი `NetworkId` და ანგარიშის ან ოპერატორის შესაბამისი გასაღები |
| ლოკალური ხელმოწერა და ინსტრუქციების ამგები ფუნქციები | `submit()`-მდე ქსელს არ მიმართავს | ნატიური გაფართოება და თქვენი გასაღების მასალა |
| მდგომარეობის შემცვლელი ტრანზაქციები და სერვისების გამოძახებები | მხოლოდ საკუთარი დაფინანსებული ანგარიშით | უფლებამოსილი ანგარიში, პირადი გასაღები, Taira-ს ზუსტი `NetworkId`, საკომისიოს გადახდის ტიპიზებული განზრახვა, საკომისიოს აქტივის ბალანსი და მარშრუტების ტოკენები |
| Connect-ის კადრების კოდეკები, კრიპტოგრაფიისა და GPU-ს დამხმარე ფუნქციები | მხოლოდ ლოკალურად | ნატიური გაფართოება; GPU-ს დამხმარე ფუნქციებს CUDA-ს მხარდაჭერაც სჭირდება |

## ინსტალაცია {#install}

ორივე wheel პაკეტი Iroha რეპოზიტორიის ძირეული დირექტორიიდან ააწყვეთ, იმ რევიზიაზე, რომელსაც თქვენი კვანძი იყენებს. ნატიურ wheel პაკეტს Rust-ის დაფიქსირებული ინსტრუმენტები სჭირდება:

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

WebSockets-ით ნაკადის მიღებას ასევე სჭირდება `websocket-client` პაკეტი, რომელსაც `ws` დამატება აყენებს. შეამოწმეთ, რომ ნატიური ექსპორტები იტვირთება:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

ანგარიშის კონსტრუქტორებს, I105-ის ზუსტ გამრჩევებს, ინსტრუქციების ამგებებს, ხელმოწერას, კრიპტოგრაფიას, SoraFS-ის ნატიურ დამხმარე ფუნქციებს, GPU-ს დამხმარე ფუნქციებსა და Connect-ის კადრების კოდეკებს ნატიური wheel პაკეტი სჭირდება. ანგარიშის შემოწმება იღებს ამ ვერსიის გასაღებების ყველა ალგორითმსა და სრულ შეწონილ მრავალხელმოწერიან პოლიტიკებს; ის უარყოფს მნიშვნელობის გარშემო არსებულ ჰარებსა და არასწორი ფორმატის გასაღებებს. ნატიური შემოწმების არარსებობა ცხადი შეცდომით სრულდება. ცალკე `iroha-torii-client` პაკეტს ანონიმური HTTP მოთხოვნების გაგზავნა ნატიური wheel პაკეტის გარეშეც შეუძლია, მაგრამ ანგარიშის ოპერაციებისთვის ის მაინც საჭიროა.

## სწრაფი დაწყება {#quickstart}

ეს პროგრამა იყენებს ცვლადებს სექციიდან [ლოკალური ქსელის მომზადება](/ka/guide/tutorials/index.md#prepare-a-local-network).

### დაკავშირება {#connect}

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

`chain_discriminant` რიცხვია, რომელსაც ანგარიშის ID-ები მისამართის პრეფიქსად შეიცავს. გენერირებულ ლოკალურ ქსელში ის 753-ია, Taira-ზე კი 369.

### წაკითხვა {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### გაგზავნა და დადასტურება {#submit-and-confirm}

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

`quote_and_sign` მოითხოვს HTTPS-ს. ამ ლოკალურ HTTP ქსელში `charge_limits` საკომისიოს მაქსიმუმ 1 XOR-ით ზღუდავს. ამ ლიმიტის მქონე ტრანზაქციას ხელი მოაწერეთ `draft.sign`-ისა და Ed25519-ის პირადი გასაღების გამოყენებით.

`submit_transaction_envelope_and_wait` შედეგს აბრუნებს, როცა ტრანზაქცია `Applied` ხდება. ჰეში გაგზავნამდე შეინახეთ. თუ კავშირი გაწყდა ან ლოდინის დრო ამოიწურა, ახალი ტრანზაქციის გაგზავნის ნაცვლად სტატუსი ხელახლა წაიკითხეთ:

```python
print(client.get_transaction_status(tx_hash))
```

### მოვლენების ნაკადის მიღება {#stream-events}

::: warning
ნაკადი მხოლოდ რეალურ დროში მუშაობს. ის არ აგზავნის მოვლენებს, რომლებიც მის გახსნამდე მოხდა, ამიტომ გაგზავნამდე სხვა ნაკადში (thread) გახსენით.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### შეცდომების დამუშავება {#handle-errors}

| გამონაკლისი | მნიშვნელობა |
| --- | --- |
| `ToriiError` | Torii-მ მოთხოვნა უარყო. წაიკითხეთ `status`, `code`, `message` და `reject_code`. |
| `ToriiQueryError`, `ListQueryError` | კოლექციის მოთხოვნა არასწორია. |
| `TransactionStatusError` | ტრანზაქცია უარიყო ან მისი ვადა ამოიწურა. წაიკითხეთ `hash_hex` და `status`. |
| `SseStreamError` | მოვლენების ნაკადი შეცდომით დასრულდა. წაიკითხეთ `code` და `dropped_messages`. |

შეცდომას, რომელიც ხელმოწერილი ტრანზაქციის გაგზავნის შემდეგ წარმოიშვა, აქვს ატრიბუტი `signed_transaction_hash_hex`. გამოიყენეთ ის შედეგის მოსაძიებლად.

## საერთო მომზადება {#shared-setup}

მდგომარეობის შემცვლელი შაბლონებისთვის ეს მომზადება გამოიყენეთ. გაგზავნამდე ყოველი შემავსებელი მნიშვნელობა თქვენი განთავსების Taira-ს უფლებამოსილი ანგარიშით, პირადი გასაღებით, ტოკენითა და აქტივებისა და ანგარიშების ID-ებით შეცვალეთ.

`authority` არის ანგარიში, რომელიც ტრანზაქციას აწერს ხელს, და `private_key` მას უნდა ემთხვეოდეს. მაგალითები ანგარიშის ID-ს გასაღებიდან გამოიყვანს. ტრანზაქციები Taira-ს გენეზისიდან მიღებულ ზუსტ `NetworkId`-ს უკავშირდება; ჯაჭვის UUID განთავსების იარლიყია და არა ტრანზაქციის იდენტობა. საკომისიოები აპლიკაციის მეტამონაცემებისგან დამოუკიდებლად იყენებს გადახდის ტიპიზებულ განზრახვასა და ზუსტ მიმდინარე შეფასებას. ქვემოთ მოცემული შემავსებლები განზრახ არასწორია, რომ შემთხვევით არ გაიგზავნოს.

Taira-ს თავიდან გაშვება ქსელის ID-ს ცვლის. შეადარეთ თქვენი მნიშვნელობა ქსელის მიერ დაბრუნებულს და ოპერატორის განცხადებაში მითითებულს:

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

`Instruction.*` გამოძახებები მხოლოდ ინსტრუქციების შიგთავსს აგებს. სწორედ `submit()`-ის დროს იღებს SDK საკომისიოს მიმდინარე შეფასებას, ხელს აწერს ზუსტად შეფასებულ შიგთავსს, უგზავნის მას Torii-ს და სტატუსს ელოდება.

## საკომისიოები და გაზი {#fees-and-gas}

ჩაწერის ტრანზაქციებს ტიპიზებული `FeePaymentIntent` და საკომისიოს აქტივის შევსებული ბალანსი სჭირდება. Taira-ზე სატესტო XOR-ს სატესტო მონეტების საჯარო გამცემი რიცხავს. Python SDK დაფიქსირებულ ხელმოუწერელ შიგთავსს საკომისიოს ზუსტი შეფასებისთვის Torii-ს უგზავნის, ამოწმებს, რომ შეფასებამ გადამხდელი ან შიგთავსი არ შეცვალა, და შეფასებულ განზრახვას ხელს აწერს. საკომისიოს არჩევანი ტრანზაქციის მეტამონაცემებში არ ჩაწეროთ.

ზემოთ მოცემული დამხმარე ფუნქცია `submit()` იწყებს განზრახვით, რომლის მიხედვითაც უფლებამოსილი ანგარიში იხდის და რომლის თანხის ლიმიტები განზრახ ცარიელია. `quote_and_sign()` მათ ხელმოწერამდე მიმდინარე შეფასებიდან ავსებს:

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

ჩაწერების გაგზავნამდე დარწმუნდით, რომ უფლებამოსილ ანგარიშს საკომისიოს აქტივი საკმარისად აქვს. აქტივის ID კონკრეტულ ქსელს ეკუთვნის; Taira-ზე ეს XOR-ია:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

შეამოწმეთ, რომ მიმდინარე შეფასება საკომისიოს `FEE_ASSET_DEFINITION`-ში ითხოვს; ტრანზაქცია ამ აქტივს მეტამონაცემებით არ ირჩევს.

აპლიკაციის მეტამონაცემები არასავალდებულოა და საკომისიოსთან არაფერი აქვს საერთო:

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

თუ საკომისიოს გადახდის განზრახვას გამოტოვებთ, მოულოდნელი აქტივის შეფასებას მიიღებთ, შიგთავსს შეფასების შემდეგ შეცვლით ან დაუფინანსებელი ანგარიშით მოაწერთ ხელს, ტრანზაქცია არ უნდა გაიგზავნოს.

## Taira-ს ანონიმური წაკითხვა {#anonymous-taira-reads}

ეს გამოძახებები Taira-ს იმ მარშრუტებს იყენებს, რომლებიც კატალოგის მიხედვით ანონიმურ წაკითხვას უშვებს:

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

გვერდს `total` მხოლოდ მაშინ აქვს, როცა მოთხოვნა `include_total=True`-ს აყენებს.

`/v1/time/status` და ოპერატორის ყოველი სნეპშოტი მისამართზე `/v1/sumeragi/*` ზუსტად ამ ქსელის ოპერატორის ხელმოწერას მოითხოვს, თუმცა მდგომარეობას არ ცვლის. კვანძის ანონიმური სტატუსისთვის გამოიყენეთ `request_json("GET", "/status")`, კონსენსუსის ან კვანძის ლოკალური საათის დიაგნოსტიკისთვის კი — ქვემოთ მოცემული ოპერატორის მომზადება. Connect სესიის სტატუსი პროტოკოლის ცალკე მარშრუტია და ამ სესიის მართვის ტოკენს მოითხოვს.

## ინსტრუქციების ამგებები {#instruction-builders}

SDK ინსტრუქციების ყველაზე გავრცელებული ოჯახებისთვის ტიპიზებულ ამგებებს გვაწვდის. სხვა ინსტრუქციების [იმპორტი](#json-escape-hatch) CLI-დან ან სხვა SDK-დან შეიძლება. შემდეგი ფრაგმენტები ტრანზაქციების შაბლონებია, რომლებიც რეესტრს ცვლის. ისინი საჯარო Taira სატესტო ქსელში არ გაგზავნილა, რადგან ამას ხელმომწერი ანგარიში სჭირდება.

ტიპიზებულ დამხმარე ფუნქციებს უპირატესობა მიანიჭეთ, როცა ისინი არსებობს: ისინი Python მნიშვნელობებს ნორმალიზებას უკეთებს და არასწორ სტრუქტურაზე შეცდომას ადრე აბრუნებს. `Instruction.from_json` მხოლოდ მაშინ გამოიყენეთ, როცა ინსტრუქციის ვარიანტი გჭირდებათ, რომელსაც Python-ის დამხმარე ფუნქცია არ აქვს.

| ინსტრუქციების ოჯახი | Python-ის ინტერფეისი |
| --- | --- |
| რეგისტრაცია | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` გენეზისის/საწყისი დაყენების ინსტრუმენტებისთვისაა განკუთვნილი |
| რეგისტრაციის გაუქმება | `unregister_trigger` |
| გამოშვება/განადგურება | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| გადარიცხვა და გადაცემა | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| მეტამონაცემები და კონტროლი | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| უფლებები | `grant_account_permission`, `revoke_account_permission` |
| RWA-ს სასიცოცხლო ციკლი | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| რეპოსა და ანგარიშსწორების გაფართოებები | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| აქტივის ჩაშენებული ჩაკეტვები | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, ასევე კლიენტის `*_and_wait` დამხმარე ფუნქციები |
| პირობითი ესქროუ | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, ასევე კლიენტის `*_and_wait` დამხმარე ფუნქციები |
| კონტრაქტის გამოძახებები | `TransactionDraft.add_contract_call` |
| როლები, NFT-ის რეგისტრაცია, პარამეტრები და სხვა ვარიანტები | `Instruction.from_json` კოდირებული ინსტრუქციით |

ესქროუს ტიპის პირობითი გადახდებისთვის იხილეთ [აქტივების ჩაშენებული ესქროუ](/ka/blockchain/escrow.md#python-asset-locks). Python-ს დამხმარე ფუნქციები აქტივის ზოგადი ჩაკეტვებისა და პირობითი ესქროუსთვის აქვს, მარკეტპლეისის ესქროუსთვის კი — არა.

### ჯერ დომენების მომზადება, შემდეგ ანგარიშებისა და აქტივების რეგისტრაცია {#set-up-domains-then-register-accounts-and-assets}

დომენი, ჩვეულებრივ, დეკლარაციული ფსევდონიმების დამგეგმავის გავლით იქმნება, რომ SNS იჯარა, მფლობელის უფლებამოსილებები, შეფასების დამცავი მნიშვნელობა და დომენის მდგომარეობა ერთად შემოწმდეს. `AliasSetupPlanRequestV1` განზრახვა, ფარული მონაცემების გარეშე, თქვენი SDK-ით ან მომხმარებლის ჩართვის სერვისით შექმენით, შემდეგ კი გამოიყენეთ `iroha app alias setup plan` და `iroha app alias setup apply`. გენეზისის შემდეგ ნაგულისხმევი შემსრულებელი `Instruction.register_domain`-ს უარყოფს.

დომენის მომზადების გეგმის დაფიქსირების შემდეგ დაარეგისტრირეთ დომენის კუთვნილი ობიექტები. საერთო ქსელში, მაგალითად Taira-ზე, გამოიყენეთ თქვენთვის გამოყოფილი დომენი და ანგარიშების სახელთა სივრცე.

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

ახალ განსაზღვრებას ტრანზაქციის უფლებამოსილი ანგარიში ფლობს. `balance_scope_policy` არის `Global` ან `DataspaceRestricted`. `mintable` იღებს მონაცემთა მოდელის მიერ დაშვებულ მნიშვნელობებს: `Infinitely`, `Once`, `Not` ან `Limited(n)`. შეუზღუდავი რიცხვითი აქტივისთვის `scale` გამოტოვეთ.

### აქტივების გამოშვება, განადგურება და გადარიცხვა {#mint-burn-and-transfer-assets}

ეს გამოძახებები აქტივის არსებულ ID-ს იყენებს. ჯერ აქტივის განსაზღვრება დაარეგისტრირეთ, შემდეგ კი აქტივის მფლობელი ანგარიშისთვის აქტივის კონკრეტული ID ააგეთ: `<definition-id>#<account-id>`, რომელსაც ერთი მონაცემთა სივრცით შეზღუდული ბალანსისთვის `#dataspace:<id>` მოსდევს.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### მფლობელობის გადაცემა {#transfer-ownership}

მფლობელობის გადაცემა ცვლის იმას, ვინ აკონტროლებს დომენს, აქტივის განსაზღვრებას ან NFT-ს. ტრანზაქციის უფლებამოსილ ანგარიშად მიმდინარე მფლობელი გამოიყენეთ.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### მეტამონაცემების დაყენება და წაშლა {#set-and-remove-metadata}

მეტამონაცემების მნიშვნელობების JSON-ად სერიალიზება უნდა შეიძლებოდეს. როცა `TransactionDraft`-ს იყენებთ, `TransactionConfig`-ის უფლებამოსილი ანგარიში ნაგულისხმევ სამიზნე ანგარიშად იქცევა.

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

მონახაზის მაღალი დონის დამხმარე ფუნქციის ნაგულისხმევი სამიზნე ტრანზაქციის უფლებამოსილი ანგარიშია:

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

### რეალური აქტივები {#real-world-assets}

ნაგულისხმევი შემსრულებელი RWA ინსტრუქციებს უარყოფს, ამიტომ ამ მაგალითებს ისეთი ქსელი სჭირდება, რომლის შემსრულებელიც მათ უშვებს. იხილეთ [რეალური აქტივები](/ka/blockchain/rwas.md).

RWA-ს დამხმარე ფუნქციები აქტივის სპეციფიკური მეტამონაცემებისთვის, წარმომავლობისა და კონტროლერის პოლიტიკისთვის JSON-ად სერიალიზებად შიგთავსს იყენებს. `register_rwa` არ იღებს `id`-სა და `owner`-ს: `RwaId`-ს შესრულების გარემო ქმნის, საწყისი მფლობელი კი ტრანზაქციის უფლებამოსილი ანგარიში ხდება.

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

რეგისტრაციის ტრანზაქციის დაფიქსირების შემდეგ გენერირებული ID იპოვეთ `FindRwas`-ით, `/v1/rwas`-ით, RWA მოვლენით ან ექსპლორერის მარშრუტებით:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

შემდგომი ოპერაციები გენერირებულ `hash$domain` ID-ს იყენებს:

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

სრულმა გადაცემამ შეიძლება არსებული ლოტის `owned_by` შეცვალოს. ნაწილობრივი გადაცემები და გაერთიანებები ახალ, გენერირებულ შვილობილ ლოტებს ქმნის.

### ტრიგერები {#triggers}

ტრიგერის რეგისტრაციის დამხმარე ფუნქციები გამოიყენეთ, როცა შესასრულებელი ნაწილი ინსტრუქციების სხვა თანმიმდევრობაა:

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

`Instruction.execute_trigger(trigger_id, args=...)` მხოლოდ გამოძახებით გასაშვებ ტრიგერს უშვებს. დროისა და precommit ტრიგერებისთვის რეესტრი მას უარყოფს. Python-ს არ აქვს დამხმარე ფუნქცია, რომელიც გამოძახებით გასაშვებ ტრიგერს არეგისტრირებს, ამიტომ დაარეგისტრირეთ ის CLI-ით, როგორც ნაჩვენებია [ტრიგერების მაგალითში](/ka/cookbook/triggers.md).

Torii-ს არ აქვს მარშრუტი, რომელიც რეგისტრირებულ ტრიგერებს ჩამოთვლის. კვანძის ოპერატორს დასრულებული გაშვებების ისტორიის წაკითხვა [ოპერატორის კლიენტით](#governance-runtime-and-admin-surfaces) შეუძლია:

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` არის `Success` ან `Failure`. რეგისტრირებული ტრიგერების მოსაძიებლად გამოიყენეთ CLI ან Rust SDK.

### რეპოსა და ანგარიშსწორების ინსტრუქციები {#repo-and-settlement-instructions}

რეპოსა და ორმხრივი ანგარიშსწორების დამხმარეები დომენისთვის სპეციფიკურ ინსტრუქციის ვარიანტებს Norito-ს სასარგებლო დატვირთვების ხელით აგების გარეშე ამატებენ:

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

ანგარიშსწორების ID არის `<reference>$<account>`, სადაც ანგარიში ერთ-ერთია იმ ანგარიშებიდან, რომლებიდანაც ანგარიშსწორება თანხას ჩამოჭრის. გაგზავნამდე ყოველმა სხვა ანგარიშმა, რომლიდანაც თანხა ჩამოიჭრება, უფლებამოსილ ანგარიშს ზუსტად ამ პირობებისთვის `CanExecuteSettlement` უფლება უნდა მიანიჭოს.

### სათადარიგო ვარიანტი: JSON {#json-escape-hatch}

როცა Python-ის დამხმარე ფუნქცია არ არის, ინსტრუქცია სხვა ინსტრუმენტით ააგეთ და დააიმპორტეთ. `Instruction.from_json` იღებს კოდირებულ ფორმას, რომელსაც CLI `--emit-instructions`-ით ბეჭდავს: JSON სტრიქონს, რომელიც კოდირებული ინსტრუქციის Base64-ს შეიცავს. ის არ იღებს ხელით დაწერილ JSON ობიექტს `Grant`-ისთვის, `Register`-ისთვის ან `SetParameter`-ისთვის.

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

`Instruction.from_norito_bytes` იმავე კოდირებულ ინსტრუქციას ბაიტების სახით იღებს. ინსტრუქციები მხოლოდ სანდო ინსტრუმენტიდან დააიმპორტეთ: კოდირებული ფორმა არ აჩვენებს, რას აკეთებს ის.

ტრანზაქციის საზღვარზე ტიპიზებული მონახაზის გზა შეინარჩუნეთ: ის იცავს ზუსტ `NetworkId`-ს, საკომისიოს გადახდის განზრახვასა და წესს, რომ შეფასება ხელმოწერას უსწრებს. `TransactionBuilder`-ის პირდაპირ გამოყენებას იგივე მნიშვნელობები და მიმდინარე შეფასების აშკარა შემოწმება სჭირდება, ამიტომ აპლიკაციის კოდისთვის ის გზის შემოკლება არ არის.

გენერირებული ან გაუმჭვირვალე ინსტრუქციები სატესტო მონაცემებად შენახვამდე JSON-ად და უკან გარდაქმენით:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## ტრანზაქციების სამუშაო პროცესები {#transaction-workflows}

`TransactionDraft` გამოიყენეთ აპლიკაციებში, რომლებიც ხელმოწერამდე რამდენიმე ინსტრუქციას აგებს. მონახაზი საშუალებას გაძლევთ, ტრანზაქციის დონის პარამეტრები, მაგალითად `ttl_ms`, `nonce` და მეტამონაცემები, ერთ ადგილას შეინახოთ და შემდეგ ხელი ერთხელ მოაწეროთ:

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

განხილვის, აუდიტის ან საფულისთვის გადაცემისთვის დეტერმინისტული მანიფესტი ექსპორტეთ:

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

როცა სამიზნე ზოლი ამას მოითხოვს, ხელმოწერამდე ზოლის კონფიდენციალურობის მტკიცებულება დაურთეთ:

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

## მოთხოვნები {#queries}

კოლექციები JSON-ის დაუმუშავებელი ლექსიკონების ნაცვლად dataclass ობიექტებს აბრუნებს. თითოეულ კოლექციას ერთი და იგივე მეთოდები აქვს:

| მეთოდი | შედეგი |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | ერთი გვერდი ველებით `items` და `next_cursor` |
| `iter(...)` | ყველა შესაბამისი ჩანაწერი, გვერდი გვერდის მიყოლებით |
| `rows(select=, aggregate=, ...)` | JSON ობიექტების ერთი გვერდი შერჩეული ან აგრეგირებული ველებით |
| `count(filter)` | შესაბამისი ჩანაწერების რაოდენობა |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

კლიენტში ხელმისაწვდომია კოლექციები `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` და `contract_events`. ისტორიის კოლექციები, მაგალითად `transactions`, ფიქსირებული თანმიმდევრობითაა დალაგებული — უახლესიდან უძველესისკენ — და პარამეტრებს `sort` და `include_total` უარყოფს.

თუ Torii-ს ენდპოინტს ტიპიზებული გარსი არ აქვს, გამოიყენეთ მოთხოვნის ზოგადი დამხმარე ფუნქციები:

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

ცალკეულ ანგარიშს საკუთარი კოლექციები აქვს. გადაეცით ანგარიშის კანონიკური I105 ID:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` აბრუნებს იმ ანგარიშების სიას, რომლებიც აქტივს ფლობს.

## მოვლენები {#events}

`stream_events` თითოეული მოვლენისთვის ტიპიზებულ ჩანაწერს აბრუნებს, მაგალითად `TransactionEvent`-ს, `BlockEvent`-ს ან `ProofVerifiedEvent`-ს. სხვა სახის მოვლენები `GenericEvent`-ის სახით მოდის. გადაეცით `with_metadata=True`, თუ გჭირდებათ SSE მოვლენის სახელი, id, ხელახალი ცდის მინიშნება და დაუმუშავებელი შიგთავსი. კანონიკური ნაკადი `/v1/events/sse` მხოლოდ მიმდინარე მოვლენებს გადასცემს: ის ხელახლა გადაცემისთვის ID-ებს არ გასცემს და ხელახლა გადასაცემ ჟურნალს არ ინახავს, ამიტომ ამ დამხმარე ფუნქციებს არც კურსორი აქვს და არც გაგრძელების არგუმენტი. ხელახლა დაკავშირება ახალ გამოწერას იწყებს და შეიძლება შუალედში მოვლენები გამოგრჩეთ; თუ რეესტრის სრული ისტორია გჭირდებათ, გამოიყენეთ `/v1/blocks/stream` ცნობილი სიმაღლიდან.

ფილტრს შეუძლია გამოიყენოს ველები `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` და `proof_envelope_hash`. ტრიგერების მოვლენებისთვის ფილტრი არ არსებობს. ეს მაგალითები მიმდინარე მოვლენებს ელოდება, ამიტომ გაუშვით ისინი ისეთ კვანძთან, რომელზეც ნაკადი ჩართული და აქტიურია.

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

## გასაღებები და მისამართები {#keys-and-addresses}

SDK ლოკალური ხელმოწერის დამხმარე ფუნქციებს გთავაზობთ ხელმოწერის ყოველი ალგორითმისთვის, რომელიც ნატიურ გაფართოებაშია კომპილირებული. ეს ფუნქციები Taira-ს არ მიმართავს, მაგრამ ნატიური გაფართოება სჭირდება:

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

`generate_keypair()`, `derive_keypair_from_seed()` და `AccountAddress.from_account()` იყენებს ML-DSA-65-ს (`ml-dsa`), თუ სხვა ალგორითმს არ მიუთითებთ. `draft.quote_and_sign()` და `draft.sign()` მხოლოდ Ed25519 გასაღებებს იღებს.

`supported_crypto_algorithms()` გიჩვენებთ, რას უჭერს მხარს თქვენი wheel პაკეტი. ზოგადი დამხმარე ფუნქციები ალგორითმების კანონიკურ სახელებს იყენებს და მუშაობს Ed25519, secp256k1, ML-DSA, GOST, BLS და SM2 ალგორითმებთან, თუ ისინი კომპილირებულია:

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

### ჩინური SM კრიპტოგრაფია {#chinese-sm-cryptography}

Python SDK გთავაზობთ როგორც SM2-ის ზოგად დამხმარე ფუნქციებს, ისე SM2-ისთვის განკუთვნილ მოსახერხებელ ფუნქციებს. SM2-ის განმასხვავებელი იდენტიფიკატორი, რომელსაც სამიზნე ქსელი ელოდება, კვანძის შესაძლებლობების განცხადების მიხედვით აირჩიეთ:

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

`crypto.sm.enabled` გეუბნებათ, იღებს თუ არა კვანძი მიმდინარე პოლიტიკით SM ოჯახის ალგორითმებს. იგივე განცხადება მოიცავს SM-ის დაჰეშვის პოლიტიკასა და აჩქარების სტატუსს, რაც გამოგადგებათ, როცა წყვეტთ, ჩართოთ თუ არა SM2-ისთვის განკუთვნილი პროცესები:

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

განთავსებული კვანძისთვის ავტორიტეტულად შესაძლებლობების ავთენტიფიცირებული შიგთავსი მიიჩნიეთ. SM2-ით ხელმოწერილი ტრანზაქცია მხოლოდ მაშინ გაგზავნეთ, როცა `crypto.sm.enabled` ჭეშმარიტია და ხელმოწერის გამოცხადებული პოლიტიკაც უშვებს მას.

### GOST და პოსტკვანტური გასაღებები {#gost-and-post-quantum-keys}

GOST R 34.10-2012-ის პარამეტრების ნაკრებებისა და ML-DSA (`ml-dsa`) პოსტკვანტური ხელმოწერებისთვის ზოგადი კრიპტოგრაფიული API გამოიყენეთ. გასაღებების წყვილის ერთი და იგივე ობიექტი ხელმოწერას, შემოწმებასა და multihash ფორმატში ექსპორტს ასრულებს:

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

GOST და პოსტკვანტური პროცესები მხოლოდ კვანძის შესაძლებლობების ავთენტიფიცირებული ტიპიზებული განცხადების მიხედვით ჩართეთ:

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

თუ კვანძი არ აცხადებს, რომ თქვენთვის საჭირო ალგორითმს უჭერს მხარს, გასაღები მხოლოდ ლოკალური ან ოფლაინ სამუშაოსთვის გამოიყენეთ. ამ კვანძს ასეთი ალგორითმით ხელმოწერილი ტრანზაქციები არ გაუგზავნოთ.

## კლიენტის შექმნა კონფიგურაციის გათვალისწინებით {#config-aware-client-creation}

`resolve_torii_client_config` გამოიყენეთ, როცა თქვენი აპლიკაცია კვანძის პარამეტრებს ფაილიდან კითხულობს, მაგრამ მაინც სჭირდება მათი შეცვლა კონკრეტული გარემოსთვის ან ტესტისთვის:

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

## გამოწერები {#subscriptions}

გამოწერების წაკითხვის ფუნქციები და მონახაზების ამგებები მემკვიდრეობით მოდის Torii-ს საერთო კლიენტიდან, რომელსაც `iroha_python.ToriiClient` იყენებს. ყოველი ცვლილება მიიღება ანგარიშის კანონიკური ხელმოწერით, რომელიც მოთხოვნის ტანზეა მიბმული, და აბრუნებს ხელმოუწერელ მონახაზს. Torii არასოდეს იღებს პირად გასაღებს და მონახაზს თქვენ ნაცვლად არ აგზავნის.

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

გეგმის ან მოხმარების მონახაზის შემთხვევაში ზუსტი შიგთავსი და ხელმოსაწერი შეტყობინება შესაბამისი ანგარიშის ლოკალურ საფულეს გადაეცით, იქ შეამოწმეთ მოთხოვნილი ოპერაცია, ააწყვეთ ხელმოწერილი ტრანზაქცია და გაგზავნეთ ტრანზაქციების დამუშავების ჩვეულებრივი კონვეიერით. Python SDK ამოწმებს, რომ ხელმოსაწერი შეტყობინება დაბრუნებული შიგთავსის კანონიკური ჰეშია, მაგრამ ხელმოწერამდე ტრანზაქციის დეკოდირებასა და დამტკიცებაზე პასუხისმგებლობა საფულეს რჩება. Python SDK-ს არ აქვს დამხმარე ფუნქცია, რომელიც სხვა მონახაზების `tx_instructions`-ს ტრანზაქციას დაუმატებს.

## Connect-ით დაკავშირება {#connect-1}

Connect URI ლოკალურად ააგეთ და გაარჩიეთ. Connect-ის იდენტობა SID-ს ზუსტ `NetworkId`-სთან, აპლიკაციის საჯარო გასაღებსა და ერთჯერად რიცხვთან აკავშირებს:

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

ზუსტად ეს წინასწარი ვერსია მხოლოდ მაშინ დაარეგისტრირეთ, როცა სამიზნე კვანძზე Connect ხელმისაწვდომია. სესიის შექმნა ოთხ bearer ტოკენს აბრუნებს, თითოს თითო როლისთვის. კონკრეტული სესიის სტატუსის მარშრუტს მართვის ტოკენი სჭირდება; ჯამური სტატუსი ოპერატორის მარშრუტია.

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

საფულე პასუხობს კადრით `ConnectControlApprove`, რომელიც ML-KEM-768 შიფროტექსტს შეიცავს. ჯერ საფულის ხელმოწერა შეამოწმეთ. შემდეგ წინასწარი ნახვის ობიექტის პირადი გასაღებით აღადგინეთ სესიის გასაღებები და შეტყობინებები მდგომარეობის მქონე სესიით დაშიფრეთ:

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

## მმართველობის, შესრულების გარემოსა და ადმინისტრირების ინტერფეისები {#governance-runtime-and-admin-surfaces}

მმართველობის წაკითხვებს ანგარიშის ავთენტიფიკაცია სჭირდება. გამოიყენეთ უფლებამოსილი ანგარიში და გასაღებების წყვილი სექციიდან [საერთო მომზადება](#shared-setup) და დამხმარე ფუნქციის ყოველი გამოძახება Taira-ს ზუსტ `NetworkId`-ს დაუკავშირეთ, რომელიც გენეზისიდანაა მიღებული:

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

ოპერატორის წაკითხვებისთვის ცალკე კლიენტი შექმენით. ოპერატორის დაშვებულ სიაში მყოფი გასაღები გაშვების დროს ჩატვირთეთ და Taira-ს ზუსტ `NetworkId`-ს დაუკავშირეთ; bearer ტოკენები და `x-api-token` ამ ხელმოწერას ვერ ცვლის:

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

ქსელი თავის runtime-ს ცვლის ცვლილებების ნაკრებებით (change set), რომლებსაც SORA-ს პარლამენტი გეგმავს. კლიენტი ოპერატორის ამ მოთხოვნებს თავისი `OperatorSigningContext`-ით ხელს აწერს. list და release გამოძახებები ანგარიშებს აბრუნებს. propose, cancel და attest გამოძახებები მხოლოდ ინსტრუქციების პროექტს ამზადებს: დაბრუნებულ `tx_instructions`-ს ხელი მოაწერეთ და ცალკე ტრანზაქციით წარადგინეთ.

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

ოპერატორის ხელმოწერა ჯაჭვზე არანაირ უფლებას არ იძლევა. ანგარიშს, რომელიც წინადადებას წარადგენს, `CanProposeRuntimeChangeSet` სჭირდება. კვანძი დამოწმებას გასცემს მხოლოდ ისეთი მომდევნო არჩევანისთვის, რომლის შესრულებაც მის ვერსიას შეუძლია, და მხოლოდ მანამ, სანამ მისი გასაღები კომიტეტის წევრია. გააქტიურების გამოძახება არ არსებობს: ცვლილებების დამტკიცებულ ნაკრებს ქსელი თავად ააქტიურებს. წინასწარი შეტყობინების ვადის, ვერსიის ხელმომწერების ხელმოწერებისა და გააქტიურების წესებისთვის იხილეთ [ცვლილებების ნაკრების ეტაპები](/ka/blockchain/governance.md#stages-of-a-change-set).

## სტატუსი, კონსენსუსი და ქსელის ტელემეტრია {#status-consensus-and-network-telemetry}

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

## SoraFS, UAID და Kaigi დამხმარე ფუნქციები {#sorafs-uaid-and-kaigi-helpers}

ეს დამხმარე საშუალებები ხელმისაწვდომია, როცა სამიზნე კვანძი შესაბამის SORA Nexus ბოლო წერტილებს გთავაზობთ. ცარიელი სიები ვალიდურ პასუხად ჩათვალეთ: საჯარო Taira-ზე მარშრუტი შეიძლება ჩართული იყოს, თუმცა მაგალითის მანიფესტის ან UAID-ის მონაცემები არ არსებობდეს.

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

## Norito RPC და GPU დამხმარე ფუნქციები {#norito-rpc-and-gpu-helpers}

გამოიყენეთ `NoritoRpcClient`, როცა Norito ბაიტები უკვე გაქვთ და Torii-ს ბინარული ენდპოინტის გამოძახება გჭირდებათ. მაგალითს სჭირდება ხელმოწერილი კონტეინერი ტრანზაქციის წინა შაბლონიდან:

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

როცა საჭირო მხარდაჭერა მიუწვდომელია, CUDA-ს დამხმარე ფუნქციები `None`-ს აბრუნებს, ამიტომ აპლიკაციებს სკალარულ იმპლემენტაციებზე გადასვლა შეუძლია:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## მიმდინარე შესაძლებლობები {#current-coverage}

Python SDK შეიცავს დამხმარე ფუნქციებს შემდეგისთვის:

- Torii-ში გაგზავნის, სტატუსის, მოთხოვნებისა და ადმინისტრირების პროცესები
- გავრცელებული ISI-ისა და კონკრეტული სფეროს გაფართოებების ტიპიზებული ინსტრუქციების ამგები ფუნქციები
- ტრანზაქციების მონახაზები, მანიფესტები, ხელმოწერა და ხელმოწერილი ტრანზაქციების კონტეინერებთან მუშაობა
- მოვლენების მიმდინარე ნაკადები და ტიპიზებული ფილტრები; სრულ ისტორიას დაფიქსირებული ბლოკების ნაკადები იძლევა
- გამოწერების წაკითხვა და გამოწერების ხელმოუწერელი მონახაზები
- Kaigi ზარების კონფიდენციალური და ტიპიზებული ამგებები; იხილეთ [Kaigi](/ka/guide/tutorials/kaigi.md)
- ანგარიშის მისამართი, დამხმარე ფუნქციები ყველა ალგორითმით ხელმოწერისთვის, multihash გარდაქმნა ორივე მიმართულებით, SM2, GOST, ML-DSA, BLS და კონფიდენციალური გასაღებების დამუშავება
- Connect URI, სესიები, კადრები, დაშიფვრის დამხმარე ფუნქციები და რეგისტრის ადმინისტრირება
- გარსები მმართველობის, შესრულების გარემოს განახლების, Sumeragi-ს, კვანძის ადმინისტრირების, SoraFS-ის, UAID-ისა და Kaigi-ს ენდპოინტებისთვის იმ კვანძებზე, რომლებიც ამ ფუნქციებს აქვეყნებს

მას არ აქვს Kagemusha-ს ოფლაინ ნაღდი ფულის საფულე, მარკეტპლეისის ესქროუს ამგებები და დამხმარე ფუნქცია, რომელიც საკომისიოს აფასებს და ხელს აწერს Ed25519-ისგან განსხვავებული გასაღებით.

## მითითებები საწყის რეპოზიტორიაზე {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

ეს ფაილები დაფიქსირებულ სამუშაო სივრცის რევიზიაში Python-ის ინტერფეისის სანდო წყაროა.
