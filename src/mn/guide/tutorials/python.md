---
translation_locale: mn
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

`iroha-python` нь Python SDK юм. Бүртгэлийн төлөвийг унших, гүйлгээ бүтээж гарын үсэг зурах, эцэслэлтийг хүлээх, үйл явдлыг урсгалаар авахад ашиглана уу. Python 3.10 ба түүнээс хойших хувилбар хэрэгтэй. Дамжуулах формат нь ижил байхын тулд зангилаатай ижил эх кодын хувилбараас бүтээнэ үү.

[Түргэн эхлэл](#quickstart) дотоод сүлжээн дээр ажиллана. Дараагийн жишээнүүд `https://taira.sora.org` дахь нийтийн Taira-д зориулагдсан. Маршрут зөвхөн унших зориулалттай боловч дансны каноник гарын үсэг эсвэл яг тухайн сүлжээний операторын гарын үсэг шаардаж болно; тийм жишээнүүдийг тусад нь тэмдэглэсэн. Өөрчлөлт хийдэг жишээнүүд нь гүйлгээний загвар юм. Тэдгээрийг илгээхийн өмнө Taira дээрх бодит эрх бүхий данс, хувийн түлхүүр, төрөлжүүлсэн хураамж төлөх зорилгын тодорхойлолт, хангалттай туршилтын XOR, мөн зорилтот маршрутын шаарддаг танилт хэрэгтэй.

Жишээнүүдийг дараах дарааллаар ашиглана уу:

| Шат | Нийтийн Taira дээр ажиллуулах уу? | Шаардлагатай зүйл |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Нэргүй унших дуудлага | Тийм | Суулгасан SDK wheel-үүд, сүлжээний хандалт |
| Данс эсвэл операторын танилттай уншилт | Зөвхөн хүлээн авагдсан өөрийн таних мэдээллээр | Taira-ийн яг `NetworkId`, харгалзах дансны эсвэл операторын түлхүүр |
| Дотоод гарын үсэг ба зааврын бүтээгч | `submit()` хүртэл сүлжээний дуудлага байхгүй | Нэйтив өргөтгөл, өөрийн түлхүүрийн материал |
| Төлөв өөрчилдөг гүйлгээ ба үйлчилгээний дуудлага | Зөвхөн санхүүжүүлсэн өөрийн дансаар | Эрх бүхий данс, хувийн түлхүүр, Taira-ийн яг `NetworkId`, төрөлжүүлсэн хураамжийн зорилгын тодорхойлолт, хураамжийн хөрөнгийн үлдэгдэл, маршрутын токен |
| Connect фреймийн кодек, криптограф, GPU туслах функцүүд | Зөвхөн дотооддоо | Нэйтив өргөтгөл; GPU туслах функцэд CUDA дэмждэг төхөөрөмж мөн хэрэгтэй |

## Суурилуулах {#install}

Хоёр wheel-ийг Iroha репозиторын үндсэн хавтаснаас, зангилааны ажиллуулж буй хувилбар дээр бүтээнэ үү. Нэйтив wheel-д бэхэлсэн Rust хэрэгслийн багц хэрэгтэй:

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

WebSockets-оор урсгал авахад `websocket-client` багц мөн хэрэгтэй бөгөөд түүнийг `ws` нэмэлт суулгана. Нэйтив экспортууд ачаалагдаж байгааг шалгана уу:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Дансны конструктор, I105-ыг яг таг задлан уншигч, заавар бүтээгч, гарын үсэг, криптограф, SoraFS-ийн нэйтив туслах функц, GPU туслах функц болон Connect фреймийн кодекүүдэд нэйтив wheel шаардлагатай. Дансны шалгалт энэ хувилбарын бүх түлхүүрийн алгоритм болон жинтэй олон гарын үсгийн бүрэн бодлогыг хүлээн авдаг; эхлэл, төгсгөлийн хоосон зай болон буруу бүтэцтэй түлхүүрээс татгалздаг. Нэйтив шалгалт байхгүй бол тодорхой алдаа гаргана. Тусдаа `iroha-torii-client` багц нэйтив wheel-гүйгээр нэргүй HTTP хүсэлт илгээж чаддаг ч дансны үйлдлүүдэд нь нэйтив wheel шаардлагатай хэвээр.

## Түргэн эхлэл {#quickstart}

Энэ программ [Дотоод сүлжээ бэлтгэх](/mn/guide/tutorials/index.md#prepare-a-local-network) хэсгийн хувьсагчдыг ашиглана.

### Холбогдох {#connect}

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

`chain_discriminant` нь дансны ID-ийн хаягийн угтварт агуулагддаг тоо юм. Энэ нь үүсгэсэн дотоод сүлжээнд 753, Taira дээр 369 байна.

### Унших {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Илгээж, баталгаажуулах {#submit-and-confirm}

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

`quote_and_sign` нь HTTPS шаарддаг. Энэ дотоод HTTP сүлжээнд `charge_limits` нь шимтгэлийн дээд хэмжээг 1 XOR гэж тогтооно. Энэ хязгаарыг агуулсан гүйлгээнд гарын үсэг зурахын тулд `draft.sign` болон Ed25519 хувийн түлхүүрийг ашиглана уу.

`submit_transaction_envelope_and_wait` гүйлгээ `Applied` болоход буцна. Илгээхээсээ өмнө хэшийг хадгална уу. Холболт тасрах эсвэл хүлээх хугацаа хэтэрвэл шинэ гүйлгээ илгээхийн оронд статусыг дахин уншина уу:

```python
print(client.get_transaction_status(tx_hash))
```

### Үйл явдлыг урсгалаар авах {#stream-events}

::: warning
Урсгал зөвхөн шууд горимтой. Нээгдэхээс өмнө болсон үйл явдлыг илгээдэггүй тул илгээхээсээ өмнө түүнийг өөр урсгалд (thread) нээнэ үү.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Алдаа боловсруулах {#handle-errors}

| Онцгой тохиолдол | Утга учир |
| --- | --- |
| `ToriiError` | Torii хүсэлтээс татгалзсан. `status`, `code`, `message`, `reject_code`-ыг уншина уу. |
| `ToriiQueryError`, `ListQueryError` | Цуглуулгын лавлах хүсэлт хүчингүй. |
| `TransactionStatusError` | Гүйлгээнээс татгалзсан эсвэл хугацаа нь дууссан. `hash_hex` ба `status`-ыг уншина уу. |
| `SseStreamError` | Үйл явдлын урсгал алдаагаар дууссан. `code` ба `dropped_messages`-ийг уншина уу. |

Гарын үсэгтэй гүйлгээг илгээсний дараа гарсан алдаа `signed_transaction_hash_hex` атрибуттай байна. Үр дүнг олохдоо үүнийг ашиглана уу.

## Нийтлэг тохиргоо {#shared-setup}

Төлөв өөрчилдөг загваруудад энэ тохиргоог ашиглана уу. Илгээхээс өмнө орлуулах утга бүрийг өөрийн байршуулалтын Taira дээрх эрх бүхий данс, хувийн түлхүүр, токен, хөрөнгө/дансны ID-аар солино уу.

`authority` нь гүйлгээнд гарын үсэг зурдаг данс бөгөөд `private_key` түүнд таарах ёстой. Жишээнүүд дансны ID-г түлхүүрээс гаргадаг. Гүйлгээ нь Taira-ийн генезисээс гаргасан яг `NetworkId`-тай холбогддог; гинжний UUID нь байршуулалтын шошго болохоос гүйлгээний таних мэдээлэл биш. Хураамж нь аппликейшний метадатагаас үл хамааран төрөлжүүлсэн төлбөрийн зорилгын тодорхойлолт болон яг одоогийн урьдчилсан тооцооллыг ашигладаг. Доорх орлуулах утгууд санамсаргүй илгээгдэхээс сэргийлж зориуд хүчингүй байна.

Taira дахин эхлүүлэгдвэл сүлжээний ID өөрчлөгдөнө. Өөрийн утгыг сүлжээний мэдээлж буй утга болон операторын зарлалтай харьцуулна уу:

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

`Instruction.*` дуудлагууд зөвхөн зааврын агуулгыг бүрдүүлнэ. Харин `submit()` дээр SDK хураамжийн одоогийн урьдчилсан тооцооллыг авч, тооцоолсон яг тэр агуулгад гарын үсэг зурж, Torii руу илгээж, статусыг хүлээнэ.

## Хураамж ба газ {#fees-and-gas}

Бичих гүйлгээнд төрөлжүүлсэн `FeePaymentIntent` болон санхүүжүүлсэн хураамжийн хөрөнгийн үлдэгдэл хэрэгтэй. Taira дээр нийтийн токен түгээгч туршилтын XOR олгоно. Python SDK гарын үсэггүй, тогтсон агуулгыг хураамжийн яг урьдчилсан тооцоололд зориулж Torii руу илгээж, тооцоолол төлөгч эсвэл агуулгыг сольсонгүйг шалгаж, тооцоолсон зорилгын тодорхойлолтод гарын үсэг зурна. Хураамжийн сонголтыг гүйлгээний метадатад бүү оруул.

Дээрх `submit()` туслах функц эрх бүхий данс төлөх зорилгын тодорхойлолтоос эхэлдэг бөгөөд түүний хураамжийн хязгаар зориуд хоосон байна. `quote_and_sign()` гарын үсэг зурахаас өмнө тэдгээрийг одоогийн урьдчилсан тооцооллоос бөглөнө:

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

Бичилт илгээхээс өмнө эрх бүхий данс хураамжийн хөрөнгөөс хангалттай эзэмшиж байгааг шалгана уу. Хөрөнгийн ID сүлжээ бүрд өөр; Taira дээрх XOR нь дараах байдалтай:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Одоогийн урьдчилсан тооцоолол `FEE_ASSET_DEFINITION`-аар хураамж авч байгааг шалгана уу; гүйлгээ тэр хөрөнгийг метадатагаар сонгодоггүй.

Аппликейшний метадата заавал биш бөгөөд хураамжид ямар ч нөлөөгүй:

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

Хураамжийн зорилгын тодорхойлолтыг орхисон, гэнэтийн хөрөнгөөр тооцсон урьдчилсан тооцооллыг хүлээн зөвшөөрсөн, урьдчилсан тооцооллын дараа агуулгыг өөрчилсөн, эсвэл санхүүжүүлээгүй дансаар гарын үсэг зурсан бол гүйлгээг илгээж болохгүй.

## Taira-аас нэргүйгээр унших {#anonymous-taira-reads}

Эдгээр дуудлага каталог нь нэргүй уншилтыг зөвшөөрдөг Taira маршрутуудыг ашиглана:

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

Хуудас нь хүсэлт `include_total=True` гэж тохируулсан үед л `total`-тай байна.

`/v1/time/status` болон операторын `/v1/sumeragi/*` агшны хуулбар бүр төлөв өөрчилдөггүй ч яг тухайн сүлжээний операторын гарын үсэг шаарддаг. Зангилааны нэргүй статусын агуулгад `request_json("GET", "/status")`-ийг, зөвшилцөл эсвэл зангилааны дотоод цагийн оношилгоонд доорх операторын тохиргоог ашиглана уу. Connect сессийн статус нь тусдаа протоколын маршрут бөгөөд тэр сессийн удирдлагын токен шаарддаг.

## Заавар бүтээгч {#instruction-builders}

SDK хамгийн түгээмэл зааврын бүлгүүдэд төрөлжүүлсэн бүтээгч өгдөг. Бусад зааврыг CLI эсвэл өөр SDK-гаас [импортолж](#json-escape-hatch) болно. Дараах кодын хэсгүүд нь бүртгэлийг өөрчилдөг гүйлгээний загвар юм. Гарын үсэг зурах данс шаардлагатай тул тэдгээрийг нийтийн Taira туршилтын сүлжээ рүү илгээгээгүй.

Төрөлжүүлсэн туслах функц байвал түүнийг илүүд үзнэ үү: тэдгээр нь Python утгыг хэвийн хэлбэрт оруулж, хүчингүй бүтцэд эрт алдаа гаргадаг. `Instruction.from_json`-ийг зөвхөн Python туслах функцгүй зааврын хувилбар хэрэгтэй үед ашиглана уу.

| Зааврын бүлэг | Python интерфейс |
| --- | --- |
| Бүртгэх | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` нь генезис/анхны эхлүүлэлтийн хэрэгсэлд зориулагдсан |
| Бүртгэлээс хасах | `unregister_trigger` |
| Шинээр гаргах/эргэлтээс устгах | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Шилжүүлэх | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Метадата ба хяналт | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Зөвшөөрөл | `grant_account_permission`, `revoke_account_permission` |
| RWA-ийн амьдралын мөчлөг | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Репо/тооцооны өргөтгөл | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Хөрөнгийн нэйтив түгжээ | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, мөн клиентийн `*_and_wait` туслах функцүүд |
| Нөхцөлт эскроу | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, мөн клиентийн `*_and_wait` туслах функцүүд |
| Гэрээний дуудлага | `TransactionDraft.add_contract_call` |
| Үүрэг, NFT бүртгэл, параметр болон бусад хувилбар | Кодолсон заавартай `Instruction.from_json` |

Эскроу маягийн нөхцөлт төлбөрийг [Хөрөнгийн нэйтив эскроу](/mn/blockchain/escrow.md#python-asset-locks)-гоос үзнэ үү. Python-д хөрөнгийн ерөнхий түгжээ болон нөхцөлт эскроуд зориулсан туслах функцүүд бий, харин худалдааны талбарын эскроуд зориулсан нь байхгүй.

### Домэйныг тохируулж, дараа нь данс, хөрөнгө бүртгэх {#set-up-domains-then-register-accounts-and-assets}

Энгийн домэйныг декларатив алиас төлөвлөгчөөр үүсгэдэг. Ингэснээр SNS түрээс, эзэмшигчийн эрх, урьдчилсан тооцооллын хамгаалалт, домэйны төлөвийг хамтад нь шалгана. SDK эсвэл анхны бүртгэлийн үйлчилгээгээрээ нууц утга агуулаагүй `AliasSetupPlanRequestV1` зорилгын тодорхойлолт үүсгээд, `iroha app alias setup plan` ба `iroha app alias setup apply`-г ашиглана уу. Анхдагч гүйцэтгэгч генезисийн дараа `Instruction.register_domain`-оос татгалздаг.

Домэйн тохируулах төлөвлөгөө эцэслэн батлагдсаны дараа домэйны эзэмшдэг объектуудыг бүртгэнэ үү. Taira зэрэг хуваалцсан сүлжээнд өөрт тань оноосон домэйн ба дансны нэрийн орон зайг ашиглана уу.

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

Шинэ тодорхойлолтыг гүйлгээний эрх бүхий данс эзэмшинэ. `balance_scope_policy` нь `Global` эсвэл `DataspaceRestricted` байна. `mintable` нь өгөгдлийн загварын хүлээн авдаг `Infinitely`, `Once`, `Not` эсвэл `Limited(n)` утгыг авна. Хязгаарлалтгүй тоон хөрөнгөд `scale`-ийг орхино уу.

### Хөрөнгийг шинээр гаргах, эргэлтээс устгах, шилжүүлэх {#mint-burn-and-transfer-assets}

Эдгээр дуудлага одоо байгаа хөрөнгийн ID-г ашиглана. Эхлээд хөрөнгийн тодорхойлолтыг бүртгээд, хөрөнгийг эзэмшдэг дансанд тодорхой хөрөнгийн ID бүрдүүлнэ үү: `<definition-id>#<account-id>`, нэг өгөгдлийн орон зайд хязгаарлагдсан үлдэгдэлд араас нь `#dataspace:<id>`.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Эзэмшлийг шилжүүлэх {#transfer-ownership}

Эзэмшлийн шилжүүлэг нь домэйн, хөрөнгийн тодорхойлолт эсвэл NFT-г хэн удирдахыг өөрчилнө. Гүйлгээний эрх бүхий дансаар одоогийн эзэмшигчийг ашиглана уу.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Метадата тохируулах ба устгах {#set-and-remove-metadata}

Метадатагийн утгууд JSON болгон цуваалах боломжтой байх ёстой. `TransactionDraft` ашиглахад `TransactionConfig` дахь эрх бүхий данс анхдагч зорилтот данс болно.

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

Ноорогийн дээд түвшний туслах функц анхдагчаар гүйлгээний эрх бүхий дансанд үйлчилнэ:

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

### Бодит ертөнцийн хөрөнгө {#real-world-assets}

Анхдагч гүйцэтгэгч RWA зааврын бүх төрлөөс татгалздаг тул эдгээр жишээнд тийм зааврыг хүлээн авдаг гүйцэтгэгчтэй сүлжээ хэрэгтэй. [Бодит ертөнцийн хөрөнгө](/mn/blockchain/rwas.md) хэсгийг үзнэ үү.

RWA туслах функцүүд хөрөнгийн өвөрмөц метадата, гарал үүсэл, хянагчийн бодлогод JSON болгон цуваалах боломжтой агуулга ашигладаг. `register_rwa` нь `id` эсвэл `owner` хүлээн авдаггүй: рантайм `RwaId`-г үүсгэж, гүйлгээний эрх бүхий данс анхны эзэмшигч болно.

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

Бүртгэх гүйлгээ эцэслэн батлагдсаны дараа үүсгэсэн ID-г олохын тулд `FindRwas`, `/v1/rwas`, RWA үйл явдал эсвэл эксплорерын маршрутуудыг ашиглана уу:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Дараагийн үйлдлүүд үүсгэсэн `hash$domain` ID-г ашиглана:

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

Бүрэн шилжүүлэг одоо байгаа лотын `owned_by`-г өөрчилж болно. Хэсэгчилсэн шилжүүлэг болон нэгтгэл нь шинээр үүсгэсэн охин лот бий болгоно.

### Триггер {#triggers}

Гүйцэтгэх агуулга нь өөр зааврын дараалал бол триггер бүртгэх туслах функцүүдийг ашиглана уу:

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

`Instruction.execute_trigger(trigger_id, args=...)` зөвхөн дуудлагаар ажилладаг триггерийг ажиллуулна. Бүртгэл цагийн болон precommit триггерт түүнээс татгалзана. Python-д дуудлагаар ажилладаг триггер бүртгэх туслах функц байхгүй тул [триггерийн жор](/mn/cookbook/triggers.md)-т үзүүлсний дагуу CLI-аар бүртгэнэ үү.

Torii-д бүртгэгдсэн триггерүүдийг жагсаадаг маршрут байхгүй. Зангилааны оператор дууссан ажиллуулалтын түүхийг [операторын клиент](#governance-runtime-and-admin-surfaces)-ээр уншиж болно:

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` нь `Success` эсвэл `Failure` байна. Бүртгэгдсэн триггерүүдийг лавлахдаа CLI эсвэл Rust SDK-г ашиглана уу.

### Репо ба тооцооны заавар {#repo-and-settlement-instructions}

Репо болон хоёр талт тооцооны туслах функцүүд Norito агуулгыг гараар бүрдүүлэлгүйгээр салбарын зааврын хувилбаруудыг нэмнэ:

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

Тооцооны ID нь `<reference>$<account>` бөгөөд данс нь тооцоогоор зарлага гарах данснуудын нэг байна. Илгээхээс өмнө зарлага гарах бусад данс тус бүр яг тухайн нөхцөлд зориулсан `CanExecuteSettlement` зөвшөөрлийг эрх бүхий дансанд олгох ёстой.

### JSON ашиглах нөөц арга {#json-escape-hatch}

Python туслах функц байхгүй бол зааврыг өөр хэрэгслээр бүтээж, импортолно уу. `Instruction.from_json` нь CLI-ийн `--emit-instructions`-оор хэвлэдэг кодолсон хэлбэрийг хүлээн авна: кодолсон зааврын Base64-ийг агуулсан JSON мөр. `Grant`, `Register`, `SetParameter`-ийн гараар бичсэн JSON объектыг хүлээн авдаггүй.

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

`Instruction.from_norito_bytes` ижил кодолсон зааврыг байт хэлбэрээр хүлээн авна. Зааврыг зөвхөн итгэдэг хэрэгслээс импортолно уу: кодолсон хэлбэрээс юу хийдэг нь харагддаггүй.

Гүйлгээний хил дээр төрөлжүүлсэн ноорогийн замыг баримтална уу: энэ нь яг `NetworkId`, хураамж төлөх зорилгын тодорхойлолт, гарын үсэг зурахаас өмнө урьдчилан тооцоолох дүрмийг хадгална. `TransactionBuilder`-ийг шууд ашиглахад ижил утгууд дээр нэмээд одоогийн урьдчилсан тооцооллыг тусад нь шалгах шаардлагатай тул аппликейшний кодод энэ нь дөт зам биш.

Үүсгэсэн эсвэл битүү зааврыг туршилтын өгөгдөл болгон хадгалахаас өмнө JSON руу хөрвүүлж, буцаан хөрвүүлж шалгана уу:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Гүйлгээний ажлын урсгал {#transaction-workflows}

Гарын үсэг зурахаас өмнө олон заавар бүтээдэг аппликейшнд `TransactionDraft`-ийг ашиглана уу. Ноорог `ttl_ms`, `nonce`, метадата зэрэг гүйлгээний түвшний тохиргоог нэг газар байлгаж, дараа нь нэг удаа гарын үсэг зурах боломж өгнө:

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

Хянах, аудит хийх эсвэл хэтэвчид хүлээлгэж өгөх детерминистик манифест экспортолно уу:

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

Зорилтот эгнээ шаарддаг бол гарын үсэг зурахаас өмнө эгнээний нууцлалын нотолгоог хавсаргана уу:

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

## Лавлах хүсэлт {#queries}

Цуглуулгууд түүхий JSON толь бичгийн оронд dataclass буцаана. Тус бүр ижил методуудтай:

| Метод | Үр дүн |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | `items` ба `next_cursor`-той нэг хуудас |
| `iter(...)` | таарсан мөр бүр, хуудас хуудсаар |
| `rows(select=, aggregate=, ...)` | сонгосон эсвэл нэгтгэсэн талбартай JSON объектуудын нэг хуудас |
| `count(filter)` | таарсан мөрийн тоо |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

Клиент нь `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity`, `contract_events` цуглуулгуудтай. `transactions` зэрэг түүхийн цуглуулга шинээс хуучин руу тогтмол дараалалтай бөгөөд `sort`, `include_total`-оос татгалздаг.

Torii-ийн төгсгөлийн цэгт төрөлжүүлсэн бүрхүүл функц байхгүй бол хүсэлтийн ерөнхий туслах функцүүдийг ашиглана уу:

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

Нэг данс өөрийн гэсэн цуглуулгуудтай. Каноник I105 дансны ID дамжуулна уу:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` тухайн хөрөнгийг эзэмшдэг данснуудыг жагсаана.

## Үйл явдал {#events}

`stream_events` үйл явдал бүрд `TransactionEvent`, `BlockEvent`, `ProofVerifiedEvent` гэх мэт төрөлжүүлсэн бичлэг буцаана. Бусад төрөл `GenericEvent` хэлбэрээр ирнэ. SSE үйл явдлын нэр, id, дахин оролдох зөвлөмж, түүхий агуулга хэрэгтэй бол `with_metadata=True`-г дамжуулна уу. Каноник `/v1/events/sse` урсгал зөвхөн шууд горимтой: дахин авах ID гаргадаггүй, өмнөх үйл явдлын лог хадгалдаггүй тул эдгээр туслах функцэд курсор эсвэл үргэлжлүүлэх аргумент байхгүй. Дахин холбогдоход шинэ бүртгүүлэлт эхлэх бөгөөд завсар үүсэж болно; бүртгэлийн бүрэн түүх шаардлагатай үед мэдэгдэж буй өндрөөс `/v1/blocks/stream`-ийг ашиглана уу.

Шүүлтүүрт `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash`, `proof_envelope_hash` талбаруудыг ашиглаж болно. Триггерийн үйл явдалд шүүлтүүр байхгүй. Эдгээр жишээ шууд үйл явдлыг хүлээдэг тул урсгал нь идэвхжсэн, ажиллаж буй зангилаан дээр ажиллуулна уу.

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

## Түлхүүр ба хаяг {#keys-and-addresses}

SDK нэйтив өргөтгөлд эмхэтгэсэн гарын үсгийн алгоритм бүрд зориулсан дотоод гарын үсгийн туслах функцүүдтэй. Эдгээр функц Taira руу дуудлага хийдэггүй боловч нэйтив өргөтгөл шаарддаг:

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

Өөр алгоритм нэрлээгүй бол `generate_keypair()`, `derive_keypair_from_seed()`, `AccountAddress.from_account()` нь ML-DSA-65 (`ml-dsa`)-ийг ашиглана. `draft.quote_and_sign()` ба `draft.sign()` зөвхөн Ed25519 түлхүүр хүлээн авна.

Таны wheel юу дэмждэгийг `supported_crypto_algorithms()`-аар харна уу. Ерөнхий туслах функцүүд алгоритмын каноник шошго ашигладаг бөгөөд Ed25519, secp256k1, ML-DSA, GOST, BLS, SM2 алгоритмууд эмхэтгэгдэж орсон бол тэдгээртэй ажиллана:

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

### Хятадын SM криптограф {#chinese-sm-cryptography}

Python SDK нь SM2-ийн ерөнхий туслах функцүүд болон зөвхөн SM2-т зориулсан хялбар туслах функцүүдийг хоёуланг нь агуулна. Зорилтот сүлжээний хүлээж буй SM2 ялгах танигчийг сонгохдоо зангилааны чадамжийн зарлалыг ашиглана уу:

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

`crypto.sm.enabled` нь зангилааны одоогийн бодлого SM бүлгийн алгоритмыг хүлээн авах эсэхийг хэлнэ. Ижил зарлал SM хэшийн бодлого ба хурдасгалын статусыг агуулдаг бөгөөд энэ нь зөвхөн SM2-т зориулсан урсгалыг идэвхжүүлэх эсэхийг шийдэхэд хэрэгтэй:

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

Танилтаар баталгаажсан чадамжийн агуулгыг байршуулсан зангилааны албан ёсны мэдээлэл гэж үзнэ үү. `crypto.sm.enabled` нь true биш, эсвэл зарласан гарын үсгийн бодлого үүнийг зөвшөөрөөгүй бол SM2-оор гарын үсэг зурсан гүйлгээг бүү илгээ.

### GOST ба квантын дараах түлхүүр {#gost-and-post-quantum-keys}

GOST R 34.10-2012 параметрийн багцууд болон ML-DSA (`ml-dsa`) пост-квант гарын үсэгт криптографийн ерөнхий API-г ашиглана уу. Хос түлхүүрийн ижил объект гарын үсэг зурах, шалгах, multihash экспортлохыг гүйцэтгэнэ:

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

GOST болон пост-квант урсгалыг зангилааны танилтаар баталгаажсан, төрөлжүүлсэн чадамжийн зарлалд үндэслэн л нээнэ үү:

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

Хэрэгтэй алгоритмыг зангилаа зарлаагүй бол тэр түлхүүрийг зөвхөн дотоод эсвэл офлайн ажилд ашиглана уу. Тэр алгоритмаар гарын үсэг зурсан гүйлгээг тэр зангилаанд бүү илгээ.

## Тохиргоонд тулгуурлан клиент үүсгэх {#config-aware-client-creation}

Аппликейшн зангилааны тохиргоог файлаас уншдаг ч орчин эсвэл тестэд зориулж зарим утгыг дарж тохируулах шаардлагатай бол `resolve_torii_client_config`-ийг ашиглана уу:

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

## Захиалга {#subscriptions}

Захиалгын уншилт ба ноорог бүтээгчид `iroha_python.ToriiClient`-ийн ашигладаг хуваалцсан Torii клиентээс удамшдаг. Өөрчлөлт бүрийг хүсэлтийн их биетэй холбосон дансны каноник гарын үсгээр хүлээн авч, гарын үсэггүй ноорог буцаана. Torii хувийн түлхүүрийг хэзээ ч хүлээн авдаггүй бөгөөд ноорогийг өмнөөс илгээдэггүй.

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

Төлөвлөгөө эсвэл хэрэглээний ноорогийн хувьд яг тухайн агуулга болон гарын үсэг зурах мессежийг харгалзах дансны дотоод хэтэвчид өгч, хүссэн үйлдлийг тэнд шалгаад, гарын үсэгтэй гүйлгээг угсарч, гүйлгээний энгийн дамжлагаар илгээнэ үү. Python SDK гарын үсэг зурах мессеж нь буцаж ирсэн агуулгын каноник хэш мөн эсэхийг шалгадаг боловч гарын үсэг зурахаас өмнө гүйлгээг декодолж, зөвшөөрөх нь хэтэвчийн хариуцлага хэвээр. Бусад ноорогийн `tx_instructions`-ийг гүйлгээнд нэмдэг туслах функц Python SDK-д байхгүй.

## Холбогдох {#connect-1}

Connect URI-ийг дотооддоо бүтээж, задална уу. Connect-ийн таних мэдээлэл SID-г яг `NetworkId`, аппликейшний нийтийн түлхүүр, нонстой холбоно:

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

Яг тэр урьдчилсан өгөгдлийг (preview) зорилтот зангилаа Connect-ийг нээсэн үед л бүртгэнэ үү. Сесс үүсгэхэд үүрэг бүрд зориулсан дөрвөн bearer токен буцаана. Нэг сессийн статусын маршрут удирдлагын токен шаарддаг; нэгдсэн статус нь операторын маршрут юм.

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

Хэтэвч ML-KEM-768 шифрлэсэн текст агуулсан `ConnectControlApprove` фреймээр хариулна. Эхлээд хэтэвчийн гарын үсгийг шалгана уу. Дараа нь сессийн урьдчилсан өгөгдлийн (preview) хувийн түлхүүрээр сессийн түлхүүрүүдийг сэргээж, төлөв хадгалдаг сессээр мессежүүдийг шифрлэнэ үү:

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

## Засаглал, рантайм, удирдлагын боломжууд {#governance-runtime-and-admin-surfaces}

Засаглалын уншилт дансны танилт шаарддаг. [Хуваалцсан тохиргоо](#shared-setup)-ны эрх бүхий данс, хос түлхүүрийг ашиглан туслах функцийн дуудлага бүрийг Taira-ийн генезисээс гаргасан яг `NetworkId`-тай холбоно уу:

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

Операторын уншилтад тусдаа клиент үүсгэнэ үү. Зөвшөөрлийн жагсаалтад орсон операторын түлхүүрийг ажиллах үед ачаалж, Taira-ийн яг `NetworkId`-тай холбоно уу; bearer токен болон `x-api-token` энэ гарын үсгийг орлохгүй:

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

Сүлжээ нь SORA Парламентын хуваарьт оруулсан өөрчлөлтийн багцуудаар дамжуулан гүйцэтгэлийн орчноо өөрчилнө. Клиент эдгээр операторын хүсэлтэд өөрийн `OperatorSigningContext`-ээр гарын үсэг зурна. Жагсаалт болон хувилбарын дуудлагууд тайлан буцаана. Санал гаргах, цуцлах болон баталгаажуулах дуудлагууд зөвхөн зааврын төслийг бэлтгэнэ: буцаасан `tx_instructions`-д тусдаа гүйлгээнд гарын үсэг зурж, илгээнэ.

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

Операторын гарын үсэг гинжин дээр ямар ч зөвшөөрөл олгодоггүй. Саналын төсөл илгээх дансанд `CanProposeRuntimeChangeSet` хэрэгтэй. Зангилаа зөвхөн өөрийн хувилбарын гүйцэтгэж чадах залгамж сонголтыг, зөвхөн түлхүүр нь хорооны гишүүн байх хугацаанд гэрчилнэ. Идэвхжүүлэх дуудлага байхгүй: зөвшөөрөгдсөн өөрчлөлтийн багцыг сүлжээ өөрөө идэвхжүүлнэ. Мэдэгдлийн хугацаа, хувилбар гаргагчдын гарын үсэг, идэвхжүүлэлтийн дүрмийг [Өөрчлөлтийн багцын үе шат](/mn/blockchain/governance.md#stages-of-a-change-set) хэсгээс үзнэ үү.

## Статус, зөвшилцөл, сүлжээний телеметр {#status-consensus-and-network-telemetry}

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

## SoraFS, UAID, Kaigi-ийн туслах функцүүд {#sorafs-uaid-and-kaigi-helpers}

Зорилтот зангилаа тохирох SORA Nexus төгсгөлийн цэгүүдийг гаргасан үед эдгээр туслахууд боломжтой. Хоосон жагсаалтыг зөв хариу гэж үзнэ: нийтэд нээлттэй Taira дээр жишээ манифест эсвэл UAID-ийн өгөгдөлгүй байсан ч маршрут идэвхтэй байж болно.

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

## Norito RPC ба GPU туслах функцүүд {#norito-rpc-and-gpu-helpers}

Norito байт бэлэн байгаа бөгөөд Torii-ийн хоёртын төгсгөлийн цэгийг дуудах шаардлагатай бол `NoritoRpcClient`-ийг ашиглана уу. Жишээнд өмнөх гүйлгээний загвараас авсан гарын үсэгтэй бүрхүүл хэрэгтэй:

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

CUDA туслах функцүүд харгалзах төхөөрөмж боломжгүй үед `None` буцаадаг тул аппликейшнүүд скаляр хэрэгжүүлэлт рүү шилжиж чадна:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Одоогоор хамарсан боломж {#current-coverage}

Python SDK дараах туслах функцүүдтэй:

- Torii-ийн илгээлт, статус, лавлах хүсэлт, удирдлагын урсгалууд
- түгээмэл ISI болон салбарын өргөтгөлүүдэд зориулсан төрөлжүүлсэн зааврын бүтээгчид
- гүйлгээний ноорог, манифест, гарын үсэг, гарын үсэгтэй гүйлгээний бүрхүүлтэй ажиллах урсгалууд
- шууд үйл явдлын урсгал ба төрөлжүүлсэн шүүлтүүр; бүрэн түүхийг эцэслэн баталсан блокийн урсгал өгнө
- захиалгын уншилт ба захиалгын гарын үсэггүй ноорог
- нууцлалтай болон төрөлжүүлсэн Kaigi дуудлагын бүтээгчид; [Kaigi](/mn/guide/tutorials/kaigi.md)-г үзнэ үү
- дансны хаяг, бүх алгоритмын гарын үсгийн туслах функц, multihash-ийн хоёр чиглэлийн хөрвүүлэлт, SM2, GOST, ML-DSA, BLS, нууцлалтай түлхүүртэй ажиллах
- Connect URI, сесс, фрейм, шифрлэлтийн туслах функц, бүртгэлийн удирдлага
- зангилаа тэдгээр боломжийг нээсэн үед засаглал, рантаймын шинэчлэл, Sumeragi, зангилааны удирдлага, SoraFS, UAID, Kaigi төгсгөлийн цэгүүдийн бүрхүүл функцүүд

Kagemusha офлайн бэлэн мөнгөний хэтэвч, худалдааны талбарын эскроу бүтээгч, мөн Ed25519-өөс өөр түлхүүрээр урьдчилан тооцоолж гарын үсэг зурдаг туслах функц байхгүй.

## Эх репозиторын лавлагаа {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Тэдгээр файл нь бэхэлсэн нэгдсэн төслийн (workspace) хувилбар дахь Python интерфейсийн албан ёсны эх сурвалж юм.
