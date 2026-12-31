---
translation_locale: ba
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
---

# Python {#python}

[Күсермәне башҡарыу](/ba/guide/tutorials/index.md#run-the-transfer)

`iroha-python` — Python SDK. Уны реестр торошон уҡыу, транзакциялар төҙөү һәм уларға ҡул ҡуйыу, тулыһынса раҫланыуҙы көтөү һәм ваҡиғаларҙы ағым аша алыу өсөн ҡулланығыҙ. Уға Python 3.10 йәки яңыраҡ версия кәрәк. Тапшырыу форматы икеһендә лә бер үк булһын өсөн уны төйөн менән бер үк сығанаҡ код редакцияһынан йыйығыҙ.

[Тиҙ башлау](#quickstart) миҫалы локаль селтәрҙә эшләй. Артабанғы миҫалдар `https://taira.sora.org` адресындағы асыҡ Taira селтәренә тәғәйенләнгән. Маршрут уҡыуға ғына тәғәйенләнһә лә, аккаунттың каноник ҡултамғаһын йәки тап ошо селтәр операторының ҡултамғаһын талап итә ала. Бындай миҫалдар айырым билдәләнгән. Торошто үҙгәрткән миҫалдар — транзакция ҡалыптары. Уларҙы ебәреү өсөн Taira селтәрендәге ысын вәкәләтле аккаунт, йәшерен асҡыс, комиссия түләү ниәтенең тибы билдәләнгән яҙмаһы, һынау селтәрендә етерлек XOR һәм маҡсатлы маршрут талап иткән аутентификация кәрәк.

Миҫалдарҙы түбәндәге тәртиптә ҡулланығыҙ:

| Этап | Асыҡ Taira селтәрендә эшләтергәме? | Нимә кәрәк |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Аноним уҡыу саҡырыуҙары | Эйе | Урынлаштырылған SDK wheel пакеттары һәм селтәргә инеү мөмкинлеге |
| Аккаунт йәки оператор исеменән аутентификация үтеп уҡыу | Үҙегеҙҙең рөхсәт алған таныу мәғлүмәттәрегеҙ менән генә | Taira селтәренең теүәл `NetworkId` ҡиммәте һәм тейешле аккаунт йәки оператор асҡысы |
| Локаль ҡул ҡуйыу һәм инструкция төҙөү саралары | `submit()` саҡырылғанға тиклем селтәргә мөрәжәғәт ителмәй | Платформаға хас киңәйтмә һәм үҙегеҙҙең асҡыс мәғлүмәттәрегеҙ |
| Торошто үҙгәрткән транзакциялар һәм хеҙмәт саҡырыуҙары | Үҙегеҙҙең аҡса һалынған аккаунтығыҙ менән генә | Вәкәләтле аккаунт, йәшерен асҡыс, Taira селтәренең теүәл `NetworkId` ҡиммәте, тибы билдәләнгән комиссия түләү ниәте, комиссия түләү активының балансы һәм маршрут токендары |
| Connect кадрҙары кодектары, криптография һәм GPU өсөн ярҙамсы функциялар | Локаль мөхиттә генә | Платформаға хас киңәйтмә, GPU өсөн ярҙамсы функцияларға шулай уҡ CUDA менән эшләй алған иҫәпләү модуле кәрәк |

## Урынлаштырыу {#install}

Ике wheel пакетын да Iroha репозиторийының тамыр каталогында төйөнөгөҙ ҡулланған редакциянан йыйығыҙ. Платформаға хас wheel пакеты өсөн Rust ҡоралдар йыйылмаһының нығытылған версияһы кәрәк:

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

WebSockets аша ағым менән эшләү өсөн шулай уҡ `ws` өҫтәмәһе урынлаштырған `websocket-client` пакеты кәрәк. Платформаға хас китапхананан экспортланған функцияларҙың тейәлеүен тикшерегеҙ:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Аккаунт конструкторҙары, I105 форматына теүәл тап килеүҙе талап иткән синтаксик анализаторҙар, инструкция төҙөү саралары, ҡул ҡуйыу, криптографик ғәмәлдәр, SoraFS-тың платформа өсөн йыйылған ярҙамсы функциялары, GPU өсөн ярҙамсы функциялар һәм Connect кадрҙарының кодектары өсөн платформаға ярашлы итеп йыйылған wheel пакеты кәрәк. Аккаунтты тикшергәндә был сығарылыштағы бөтә асҡыс алгоритмдары ҡабул ителә. Ҡул ҡуйыусыларҙың ауырлыҡтарын иҫәпкә алған күп ҡултамға сәйәсәттәре лә тулыһынса күрһәтелгән булһа, ҡабул ителә. Юлдың башында йәки аҙағында бушлыҡ символдары булһа йә асҡыстарҙың форматы дөрөҫ булмаһа, аккаунт кире ҡағыла. Платформа модуле ярҙамында тикшереү мөмкинлеге булмаһа, ғәмәл хата тураһындағы хәбәр менән тамамлана. Айырым `iroha-torii-client` пакеты платформа өсөн йыйылған wheel пакеты булмағанда ла аноним HTTP һорауҙары ебәрә ала, әммә аккаунттар менән эшләү өсөн уға барыбер ошо пакет кәрәк.

## Тиҙ башлау {#quickstart}

Был программа [Локаль селтәр әҙерләү](/ba/guide/tutorials/index.md#prepare-a-local-network) бүлегендәге үҙгәреүсәндәрҙе ҡуллана.

### Тоташыу {#connect}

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

`chain_discriminant` — аккаунт ID-тарында адрес префиксы итеп ҡулланылған һан. Булдырылған локаль селтәрҙә ул 753, ә Taira селтәрендә 369 була.

### Уҡыу {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Ебәреү һәм раҫлау {#submit-and-confirm}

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

`quote_and_sign` өсөн HTTPS кәрәк. Был урындағы HTTP селтәрендә `charge_limits` комиссияның иң юғары күләмен 1 XOR итеп билдәләй. Ошо сик менән транзакцияға ҡул ҡуйыу өсөн `draft.sign` һәм Ed25519 йәшерен асҡысын ҡулланығыҙ.

Транзакция `Applied` статусын алғас, `submit_transaction_envelope_and_wait` һөҙөмтәне ҡайтара. Ебәрер алдынан хешты һаҡлағыҙ. Тоташыу өҙөлһә йәки көтөү ваҡыты үтһә, яңы транзакция ебәрмәйенсә статусты яңынан уҡығыҙ:

```python
print(client.get_transaction_status(tx_hash))
```

### Ваҡиғаларҙы ағым аша алыу {#stream-events}

::: warning
Ағым реаль ваҡытта ғына эшләй. Ул асылғанға тиклем булған ваҡиғаларҙы ебәрмәй, шуға күрә транзакцияны ебәрер алдынан уны икенсе башҡарыу ағымында асығыҙ.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Хаталарҙы эшкәртеү {#handle-errors}

| Айырмалы осраҡ | Мәғәнәһе |
| --- | --- |
| `ToriiError` | Torii һорауҙы кире ҡаҡты. `status`, `code`, `message` һәм `reject_code` ҡырҙарын уҡығыҙ. |
| `ToriiQueryError`, `ListQueryError` | Коллекцияны уҡыу һорауы яраҡһыҙ. |
| `TransactionStatusError` | Транзакция кире ҡағылған йәки уның мөҙҙәте бөткән. `hash_hex` һәм `status` ҡырҙарын уҡығыҙ. |
| `SseStreamError` | Ваҡиғалар ағымы хата менән тамамланды. `code` һәм `dropped_messages` ҡырҙарын уҡығыҙ. |

Ҡултамғалы транзакция ебәрелгәндән һуң килеп сыҡҡан хатаның `signed_transaction_hash_hex` атрибуты була. Һөҙөмтәне шуның буйынса табығыҙ.

## Уртаҡ көйләүҙәр {#shared-setup}

Торошто үҙгәрткән ҡалыптар өсөн ошо көйләүҙәрҙе ҡулланығыҙ. Ебәрер алдынан бөтә тултырыу урындарына үҙегеҙ йәйелдергән системалағы Taira вәкәләтле аккаунтын, йәшерен асҡысты, токенды, активтарҙың һәм аккаунттарҙың ID ҡиммәттәрен ҡуйығыҙ.

`authority` — транзакцияға ҡул ҡуйған аккаунт, `private_key` уға тап килергә тейеш. Миҫалдарҙа аккаунт ID-һы асҡыстан алына. Транзакциялар Taira генезис блогынан алынған теүәл `NetworkId` ҡиммәтенә бәйләнә. Сылбыр UUID-һы йәйелдереү тамғаһы булып тора, ул транзакцияның идентификаторы түгел. Комиссиялар өсөн, ҡушымта метамәғлүмәттәренә бәйһеҙ рәүештә, түләү ниәтенең тибы билдәләнгән яҙмаһы һәм комиссияның ағымдағы шарттарҙа алдан иҫәпләнгән теүәл күләме ҡулланыла. Түбәндәге ваҡытлы ҡиммәттәр яңылыш ебәрелмәһен өсөн махсус рәүештә яраҡһыҙ итеп бирелгән.

Taira башланғыс торошона ҡайтарылғанда селтәр ID-һы үҙгәрә. Үҙегеҙҙәге ҡиммәтте селтәр хәбәр иткән һәм оператор иғлан иткән ҡиммәттәр менән сағыштырығыҙ:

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

`Instruction.*` саҡырыуҙары инструкцияның файҙалы мәғлүмәттәрен генә төҙөй. Тап `submit()` саҡырылғанда SDK комиссияның әлеге мәлгә алдан иҫәпләнгән күләмен ала, тап шул иҫәпләүҙә ҡулланылған файҙалы мәғлүмәттәргә ҡул ҡуя, уларҙы Torii-ға ебәрә һәм статусты көтә.

## Комиссиялар һәм газ {#fees-and-gas}

Яҙыу транзакцияларына тибы билдәләнгән `FeePaymentIntent` һәм комиссия түләү активының балансында етерлек аҡса кәрәк. Taira селтәрендә токендар таратыуҙың асыҡ хеҙмәте һынау өсөн XOR бирә. Python SDK комиссияның теүәл күләмен алдан иҫәпләтеү өсөн ҡул ҡуйылмаған, үҙгәрешһеҙ файҙалы мәғлүмәттәрҙе Torii-ға ебәрә, иҫәпләүҙә түләүсе йәки файҙалы мәғлүмәттәр алмаштырылмағанын тикшерә һәм комиссияһы иҫәпләнгән ниәткә ҡул ҡуя. Комиссияны һайлау мәғлүмәттәрен транзакция метамәғлүмәттәренә индермәгеҙ.

Өҫтәге `submit()` ярҙамсы функцияһы тәүҙә комиссияны вәкәләтле аккаунт түләүен күҙ уңында тотҡан ниәтте ҡуллана. Унда алынасаҡ түләүҙең сиктәре махсус буш ҡалдырылған. `quote_and_sign()` ҡул ҡуйыр алдынан уларҙы әлеге мәлгә алдан иҫәпләнгән комиссия тураһындағы яуаптан алып тултыра:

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

Яҙыу ғәмәлдәрен ебәрер алдынан вәкәләтле аккаунтта комиссия түләү өсөн етерлек актив булыуына инанығыҙ. Актив ID-һы һәр селтәр өсөн айырым, Taira селтәрендә был — XOR:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Комиссия күләмен алдан иҫәпләүҙең ағымдағы һөҙөмтәһендә түләү өсөн `FEE_ASSET_DEFINITION` активы күрһәтелгәнен тикшерегеҙ. Транзакция был активты метамәғлүмәттәр аша һайламай.

Ҡушымта метамәғлүмәттәре мотлаҡ түгел һәм комиссияға йоғонто яһамай:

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

Комиссия түләү ниәтен күрһәтмәһәгеҙ, көтөлмәгән актив өсөн алдан иҫәпләнгән комиссияны ҡабул итһәгеҙ, комиссия иҫәпләнгәндән һуң файҙалы мәғлүмәттәрҙе үҙгәртһәгеҙ йәки аҡсаһы булмаған аккаунт исеменән ҡул ҡуйһағыҙ, транзакцияны ебәрергә ярамай.

## Taira-ла аноним уҡыу {#anonymous-taira-reads}

Был саҡырыуҙар Taira каталогында аноним уҡыуға рөхсәт бирелгән маршруттарҙы ҡуллана:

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

Һорауҙа `include_total=True` тип күрһәтелгәндә генә биттә `total` ҡыры була.

`/v1/time/status` һәм `/v1/sumeragi/*` аша алынған оператор өсөн тәғәйенләнгән һәр торош күсермәһе, торошто үҙгәртмәһә лә, тап ошо селтәр операторының ҡултамғаһын талап итә. Төйөн статусының файҙалы мәғлүмәттәрен аноним рәүештә алыу өсөн `request_json("GET", "/status")` ҡулланығыҙ, ә консенсусҡа йәки төйөндөң локаль сәғәтенә диагностика үткәреү өсөн түбәндәге оператор көйләүҙәрен ҡулланығыҙ. Connect сеансының статусы протоколдың айырым маршруты аша алына һәм шул сеанс менән идара итеү токенын талап итә.

## Инструкция төҙөү саралары {#instruction-builders}

SDK иң йыш ҡулланылған инструкция төркөмдәре өсөн типтары билдәләнгән төҙөү сараларын тәҡдим итә. Башҡа инструкцияларҙы CLI-ҙан йәки икенсе SDK-нан [импортларға](#json-escape-hatch) мөмкин. Түбәндәге код өҙөктәре — реестрға үҙгәрештәр индерә торған транзакция ҡалыптары. Был транзакциялар Taira асыҡ һынау селтәренә ебәрелмәгән, сөнки бының өсөн ҡул ҡуйыусы аккаунт кәрәк.

Типтары билдәләнгән ярҙамсы функциялар булһа, уларға өҫтөнлөк бирегеҙ. Улар Python ҡиммәттәрен нормалләштерә һәм структура дөрөҫ булмаһа, эште шунда уҡ хата менән туҡтата. Python ярҙамсы функцияһы булмаған инструкция варианты кәрәк булғанда ғына `Instruction.from_json` ҡулланығыҙ.

| Инструкциялар төркөмө | Python интерфейсы |
| --- | --- |
| Теркәү | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`. `register_domain` генезис блогын булдырыу һәм селтәрҙе тәүге тапҡыр эшләтеп ебәреү ҡоралдары өсөн тәғәйенләнгән |
| Теркәлгәндәр иҫәбенән сығарыу | `unregister_trigger` |
| Сығарыу һәм юҡ итеү | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Күсереү | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Метамәғлүмәттәр һәм идара итеү саралары | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Рөхсәттәр | `grant_account_permission`, `revoke_account_permission` |
| RWA-ның йәшәү циклы | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Репо һәм иҫәпләшеү өсөн киңәйтеүҙәр | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Активтарҙы реестрҙа бикләү | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock` һәм клиенттың `*_and_wait` ярҙамсы методтары |
| Шартлы эскроу | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow` һәм клиенттың `*_and_wait` ярҙамсы методтары |
| Контрактты саҡырыу | `TransactionDraft.add_contract_call` |
| Ролдәр, NFT теркәү, параметрҙар һәм башҡа варианттар | Кодланған инструкция менән `Instruction.from_json` |

Эскроу рәүешендәге шартлы түләүҙәр тураһында [Активтар өсөн реестрҙағы эскроу](/ba/blockchain/escrow.md#python-asset-locks) бүлеген ҡарағыҙ. Python-да активтарҙы дөйөм тәртиптә бикләү һәм шартлы эскроу өсөн ярҙамсы функциялар бар, әммә сауҙа майҙансығы эскроуы өсөн бындай функциялар юҡ.

### Домендарҙы көйләү, унан аккаунттар һәм активтарҙы теркәү {#set-up-domains-then-register-accounts-and-assets}

Ғәҙәти доменды псевдонимдарҙы декларатив планлаштырыу ҡоралы аша булдыралар. Шул рәүешле SNS ҡуртымын, хужаның вәкәләттәрен, хаҡты сикләү шарттарын һәм домен торошон бер юлы тикшерәләр. Үҙегеҙҙең SDK йәки ҡулланыусыларҙы тоташтырыу хеҙмәте ярҙамында йәшерен мәғлүмәттәрһеҙ `AliasSetupPlanRequestV1` ниәтен төҙөгөҙ, шунан `iroha app alias setup plan` һәм `iroha app alias setup apply` командаларын ҡулланығыҙ. Ғәҙәттәге башҡарыусы генезис блогынан һуң `Instruction.register_domain` инструкцияһын кире ҡаға.

Доменды көйләү планы реестрҙа раҫланғас, доменға ҡараған объекттарҙы теркәгеҙ. Taira кеүек уртаҡ селтәрҙә үҙегеҙгә бүленгән доменды һәм аккаунт исемдәре киңлеген ҡулланығыҙ.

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

Яңы билдәләмәнең хужаһы — транзакцияның вәкәләтле аккаунты. `balance_scope_policy` ҡиммәте — `Global` йәки `DataspaceRestricted`. `mintable` өсөн мәғлүмәттәр моделе рөхсәт иткән `Infinitely`, `Once`, `Not` йәки `Limited(n)` ҡиммәттәрен күрһәтергә мөмкин. Һанлы активтың аныҡлығына сикләү ҡуймаһағыҙ, `scale` параметрын төшөрөп ҡалдырығыҙ.

### Актив берәмектәрен сығарыу, юҡ итеү һәм күсереү {#mint-burn-and-transfer-assets}

Был саҡырыуҙарҙа ғәмәлдәге активтың ID-һы ҡулланыла. Тәүҙә актив билдәләмәһен теркәгеҙ, шунан актив хужаһының аккаунты өсөн аныҡ активтың ID-һын төҙөгөҙ. Форматы — `<definition-id>#<account-id>`. Баланс бер мәғлүмәт киңлеге менән сикләнһә, аҙағына `#dataspace:<id>` өҫтәгеҙ.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Хужалыҡ хоҡуғын тапшырыу {#transfer-ownership}

Эйәлек хоҡуғын күсереү домен, актив билдәләмәһе йәки NFT менән кем идара итеүен үҙгәртә. Транзакцияның вәкәләтле аккаунты итеп хәҙерге эйәһен күрһәтегеҙ.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Метамәғлүмәттәрҙе билдәләү һәм алып ташлау {#set-and-remove-metadata}

Метамәғлүмәттәрҙең ҡиммәттәрен JSON форматында сериализациялап булырға тейеш. `TransactionDraft` ҡулланғанда, айырым күрһәтелмәһә, `TransactionConfig` эсендәге вәкәләтле аккаунт маҡсатлы аккаунт була.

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

Айырым күрһәтелмәһә, ҡаралама менән эшләү өсөн юғары кимәлдәге ярҙамсы функция транзакцияның вәкәләтле аккаунтына йүнәлтелә:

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

### Реаль донъялағы активтар {#real-world-assets}

Ғәҙәттәге башҡарыусы RWA инструкцияларын кире ҡаға, шуға күрә был миҫалдар өсөн башҡарыусыһы уларҙы ҡабул иткән селтәр кәрәк. [Реаль донъялағы активтар](/ba/blockchain/rwas.md) бүлеген ҡарағыҙ.

RWA ярҙамсы функциялары активҡа хас метамәғлүмәттәр, уның килеп сығышы һәм контролёр сәйәсәте өсөн JSON форматында сериализациялап булған файҙалы мәғлүмәттәрҙе ҡуллана. `register_rwa` функцияһы `id` йәки `owner` ҡабул итмәй. `RwaId` идентификаторын башҡарыу мөхите булдыра, ә тәүге эйә булып транзакцияның вәкәләтле аккаунты тора.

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

Теркәү транзакцияһы реестрҙа раҫланғас, булдырылған ID-ны табыу өсөн `FindRwas`, `/v1/rwas`, RWA ваҡиғаһы йәки күҙәткес маршруттары йыйылмаһын ҡулланығыҙ:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Артабанғы ғәмәлдәрҙә булдырылған `hash$domain` форматындағы ID ҡулланыла:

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

Тулыһынса күсергәндә ғәмәлдәге лоттың `owned_by` ҡиммәте үҙгәрергә мөмкин. Өлөшләтә күсергәндә һәм берләштергәндә башланғыс лоттарҙан яңы лоттар булдырыла.

### Триггерҙар {#triggers}

Триггерҙың башҡарылма өлөшө итеп инструкцияларҙың башҡа бер эҙмә-эҙлелеге бирелһә, триггерҙы теркәү өсөн ярҙамсы функцияларҙы ҡулланығыҙ:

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

`Instruction.execute_trigger(trigger_id, args=...)` тик саҡырыу буйынса эшләгән триггерҙы ғына эшләтеп ебәрә. Ваҡыт буйынса һәм блокты реестрҙа раҫлар алдынан эшләгән триггерҙар өсөн реестр был инструкцияны кире ҡаға. Python-да саҡырыу буйынса эшләгән триггерҙы теркәүсе ярҙамсы функция юҡ, шуға күрә уны [триггерҙарға арналған практик миҫалда](/ba/cookbook/triggers.md) күрһәтелгәнсә CLI аша теркәгеҙ.

Torii-ҙа теркәлгән триггерҙар исемлеген ҡайтарған маршрут юҡ. Төйөн операторы [оператор клиенты](#governance-runtime-and-admin-surfaces) аша триггерҙарҙың үтәлеп бөткән саҡырыуҙары тарихын уҡый ала:

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` ҡиммәте — `Success` йәки `Failure`. Теркәлгән триггерҙарҙы белеү өсөн CLI йәки Rust SDK аша уҡыу һорауын ебәрегеҙ.

### Репо һәм иҫәпләшеү инструкциялары {#repo-and-settlement-instructions}

Репо килешеүҙәре һәм ике яҡлы иҫәпләшеү өсөн ярҙамсы функциялар Norito файҙалы мәғлүмәттәрен ҡулдан төҙөмәйенсә билдәле бер өлкәгә хас инструкция варианттарын өҫтәргә мөмкинлек бирә:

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

Иҫәпләшеүҙең ID-һы — `<reference>$<account>`. Бында иҫәпләшеү ваҡытында балансынан актив берәмектәре алынасаҡ аккаунт күрһәтелә. Инструкцияны ебәрер алдынан балансынан актив берәмектәре алынасаҡ башҡа һәр аккаунт вәкәләтле аккаунтҡа тап ошо шарттарҙа иҫәпләшеү өсөн `CanExecuteSettlement` рөхсәтен бирергә тейеш.

### JSON аша запас юл {#json-escape-hatch}

Python-да тейешле ярҙамсы функция булмаһа, инструкцияны башҡа ҡорал менән төҙөп, импортлағыҙ. `Instruction.from_json` CLI-ҙың `--emit-instructions` параметры менән сығарған кодланған формаһын ҡабул итә. Ул — кодланған инструкцияның Base64 форматындағы яҙмаһын үҙ эсенә алған JSON юлы. `Grant`, `Register` йәки `SetParameter` өсөн ҡулдан яҙылған JSON объектын был метод ҡабул итмәй.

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

`Instruction.from_norito_bytes` шул уҡ кодланған инструкцияны байттар рәүешендә ҡабул итә. Инструкцияларҙы үҙегеҙ ышанған ҡоралдан ғына импортлағыҙ, сөнки кодланған форманан инструкцияның нимә эшләгәне күренмәй.

Транзакцияны рәсмиләштергәндә тибы билдәләнгән ҡаралама менән эшләү ысулын һаҡлағыҙ. Ул теүәл `NetworkId` ҡиммәтен, комиссия түләү ниәтен һәм комиссияны мотлаҡ ҡул ҡуйғанға тиклем иҫәпләү ҡағиҙәһен һаҡлай. `TransactionBuilder` менән туранан-тура эшләгәндә шул уҡ ҡиммәттәр кәрәк, өҫтәүенә комиссияның әлеге мәлгә алдан иҫәпләнгән күләмен айырым тикшерергә тура килә. Шуға күрә был ысул ҡушымта кодын ябайлаштырмай.

Автоматик рәүештә булдырылған йәки эстәлеге күренмәгән инструкцияларҙы һынау мәғлүмәттәре итеп һаҡлар алдынан JSON форматына һәм унан кире әйләндерегеҙ:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Транзакциялар менән эшләү тәртибе {#transaction-workflows}

Ҡул ҡуйыр алдынан бер нисә инструкция төҙөгән ҡушымталарҙа `TransactionDraft` ҡулланығыҙ. Ҡаралама транзакция кимәлендәге `ttl_ms`, `nonce` һәм метамәғлүмәттәр кеүек көйләүҙәрҙе бер урында тотоп, аҙаҡ бер генә тапҡыр ҡул ҡуйырға мөмкинлек бирә:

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

Ҡарап сығыу, аудит үткәреү йәки янсыҡҡа тапшырыу өсөн детерминистик манифест экспортлағыҙ:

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

Маҡсатлы һыҙат талап итһә, ҡул ҡуйыр алдынан һыҙаттың конфиденциаллек иҫбатлауын беркетегеҙ:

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

## Уҡыу һорауҙары {#queries}

Коллекциялар эшкәртелмәгән JSON һүҙлектәре урынына мәғлүмәт кластарының экземплярҙарын ҡайтара. Бөтә коллекцияларҙың да методтары бер үк:

| Метод | Һөҙөмтә |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | `items` һәм `next_cursor` булған бер бит |
| `iter(...)` | шартҡа тап килгән бөтә юлдар, битләп |
| `rows(select=, aggregate=, ...)` | һайланған йәки берләштереп иҫәпләнгән ҡырҙары булған JSON объекттарының бер бите |
| `count(filter)` | шартҡа тап килгән юлдар һаны |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

Клиентта `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` һәм `contract_events` коллекциялары бар. Тарихты һаҡлаған коллекцияларҙа, мәҫәлән, `transactions` коллекцияһында, тәртип үҙгәрмәй. Яҙмалар яңынан иҫкегә табан теҙелә, `sort` һәм `include_total` параметрҙары ҡабул ителмәй.

Torii мөрәжәғәт нөктәһенең типтары билдәләнгән тышсаһы булмаһа, һорауҙар өсөн дөйөм ярҙамсы методтарҙы ҡулланығыҙ:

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

Айырым аккаунттың үҙ коллекциялары бар. Аккаунттың I105 форматындағы каноник ID-һын тапшырығыҙ:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` активҡа эйә булған аккаунттар исемлеген ҡайтара.

## Ваҡиғалар {#events}

`stream_events` һәр ваҡиға өсөн тибы билдәләнгән яҙма ҡайтара, мәҫәлән, `TransactionEvent`, `BlockEvent` йәки `ProofVerifiedEvent`. Башҡа төрҙәге ваҡиғалар `GenericEvent` рәүешендә килә. SSE ваҡиғаһының исеме, идентификаторы, ҡабатлап ҡарау буйынса кәңәш һәм эшкәртелмәгән файҙалы мәғлүмәттәр кәрәк булһа, `with_metadata=True` тип күрһәтегеҙ. Каноник `/v1/events/sse` ағымы ваҡиғаларҙы улар булған мәлдә генә ебәрә. Ул ҡабат ебәреү өсөн ID бирмәй һәм ҡабат ебәреү журналын һаҡламай, шуға күрә был ярҙамсы методтарҙа курсорҙы күрһәтеү йәки өҙөлгән урындан дауам итеү өсөн аргументтар юҡ. Яңынан тоташҡанда яңы яҙылыу башлана, һәм ҡайһы бер ваҡиғалар төшөп ҡалыуы мөмкин. Реестрҙың тулы тарихы кәрәк булһа, билдәле бейеклектән башлап `/v1/blocks/stream` ағымын ҡулланығыҙ.

Фильтрҙа `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` һәм `proof_envelope_hash` ҡырҙарын ҡулланырға мөмкин. Триггер ваҡиғалары өсөн фильтр юҡ. Был миҫалдар ваҡиғаларҙың реаль ваҡытта килеүен көтә, шуға күрә уларҙы ағымы ҡабыҙылған һәм эшләп торған төйөндә башҡарығыҙ.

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

## Асҡыстар һәм адрестар {#keys-and-addresses}

SDK платформаға хас киңәйтмәгә компиляциялап индерелгән һәр ҡултамға алгоритмы өсөн локаль ҡул ҡуйыуҙың ярҙамсы функцияларын тәҡдим итә. Был функциялар Taira-ға мөрәжәғәт итмәй, әммә уларға платформаға хас киңәйтмә мотлаҡ кәрәк:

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

Башҡа алгоритм күрһәтмәһәгеҙ, `generate_keypair()`, `derive_keypair_from_seed()` һәм `AccountAddress.from_account()` ML-DSA-65 (`ml-dsa`) алгоритмын ҡуллана. `draft.quote_and_sign()` һәм `draft.sign()` Ed25519 асҡыстарын ғына ҡабул итә.

Үҙегеҙҙең wheel пакетығыҙ ниндәй алгоритмдарҙы хуплауын `supported_crypto_algorithms()` ярҙамында ҡарағыҙ. Универсаль ярҙамсы функциялар алгоритмдарҙың каноник тамғаларын ҡуллана һәм, йыйылмаға компиляциялап индерелгән булһалар, Ed25519, secp256k1, ML-DSA, GOST, BLS һәм SM2 алгоритмдары менән эшләй:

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

### Ҡытайҙың SM криптографияһы {#chinese-sm-cryptography}

Python SDK универсаль SM2 ярҙамсы функцияларын да, SM2 өсөн генә тәғәйенләнгән уңайлы ярҙамсы функцияларҙы ла тәҡдим итә. Маҡсатлы селтәр көткән SM2 айырыу идентификаторын төйөндөң мөмкинлектәре тураһындағы иғландан һайлағыҙ:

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

`crypto.sm.enabled` төйөндөң ғәмәлдәге сәйәсәте буйынса SM төркөмөндәге алгоритмдарҙы ҡабул итеү-итмәүен күрһәтә. Шул уҡ иғланда SM хешлау сәйәсәте һәм тиҙләтеү статусы бирелә. Был SM2 өсөн махсус эш процестарын ҡабыҙыу-ҡабыҙмауҙы хәл иткәндә файҙалы:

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

Мөмкинлектәр тураһындағы ысынлығы раҫланған файҙалы мәғлүмәттәрҙе йәйелдерелгән төйөн өсөн төп сығанаҡ тип иҫәпләгеҙ. `crypto.sm.enabled` ҡабыҙылғанда һәм иғлан ителгән ҡул ҡуйыу сәйәсәте рөхсәт иткәндә генә SM2 менән ҡул ҡуйылған транзакцияны ебәрегеҙ.

### GOST һәм постквант асҡыстары {#gost-and-post-quantum-keys}

GOST R 34.10-2012 параметрҙар йыйылмалары һәм ML-DSA (`ml-dsa`) постквант ҡултамғалары өсөн универсаль криптография API интерфейсын ҡулланығыҙ. Асҡыстар парының бер үк объекты ҡул ҡуйыуҙы, ҡултамғаны тикшереүҙе һәм мультихеш форматында экспортлауҙы башҡара:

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

GOST һәм постквант алгоритмдары менән эшләргә төйөндөң мөмкинлектәре тураһындағы ысынлығы раҫланған, тибы билдәләнгән иғланға ҡарап ҡына рөхсәт итегеҙ:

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

Төйөн һеҙгә кәрәкле алгоритмды хуплауын белдермәһә, асҡысты локаль эшләгәндә йәки селтәргә тоташмайынса ғына ҡулланығыҙ. Был алгоритм менән ҡул ҡуйылған транзакцияларҙы ул төйөнгә ебәрмәгеҙ.

## Конфигурация нигеҙендә клиент булдырыу {#config-aware-client-creation}

Ҡушымтағыҙ төйөн көйләүҙәрен файлдан уҡыһа, әммә ҡайһы бер ҡиммәттәрҙе мөхиткә йәки һынауға ярашлы алмаштырырға кәрәк булһа, `resolve_torii_client_config` ҡулланығыҙ:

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

## Яҙылыуҙар {#subscriptions}

Яҙылыуҙарҙы уҡыу методтары һәм ҡаралама төҙөү ҡоралдары `iroha_python.ToriiClient` ҡулланған уртаҡ Torii клиентынан күсә. Һәр үҙгәртеү һорауы үҙенең төп өлөшөнә бәйләнгән каноник аккаунт ҡултамғаһы менән ҡабул ителә һәм ҡул ҡуйылмаған ҡаралама ҡайтара. Torii бер ҡасан да йәшерен асҡыс ҡабул итмәй һәм һеҙҙең урынға ҡараламаны ебәрмәй.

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

План йәки ҡулланыу тураһындағы ҡаралама өсөн файҙалы мәғлүмәттәрҙе һәм ҡул ҡуйыласаҡ хәбәрҙе үҙгәртмәйенсә тейешле аккаунттың локаль янсығына тапшырығыҙ, шунда һоралған ғәмәлде тикшерегеҙ, ҡул ҡуйылған транзакцияны йыйығыҙ һәм уны ғәҙәти транзакцияларҙы эшкәртеү конвейеры аша ебәрегеҙ. Python SDK ҡул ҡуйыласаҡ хәбәрҙең ҡайтарылған файҙалы мәғлүмәттәрҙең каноник хешы булыуын тикшерә, әммә ҡул ҡуйыр алдынан транзакцияны декодлау һәм хуплау өсөн янсыҡ яуаплы булып ҡала. Python SDK-ла башҡа ҡараламаларҙағы `tx_instructions` йөкмәткеһен транзакцияға өҫтәй торған ярҙамсы функция юҡ.

## Connect {#connect-1}

Connect URI адрестарын локаль рәүештә төҙөгөҙ һәм уларға синтаксик анализ яһағыҙ. Connect таныу мәғлүмәттәре SID-ты теүәл `NetworkId` ҡиммәтенә, ҡушымтаның асыҡ асҡысына һәм бер тапҡыр ҡулланыла торған һанға бәйләй:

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

Тап ошо алдан ҡарау мәғлүмәттәрен маҡсатлы төйөн Connect менән эшләү мөмкинлеген биргәндә генә теркәгеҙ. Сеанс булдырғанда дүрт токен ҡайтарыла, һәр береһе уны күрһәтеүсегә билдәле бер роль хоҡуҡтарын бирә. Айырым сеанстың статусын алыу маршруты өсөн идара итеү токены кәрәк, ә дөйөм статусты алыу — оператор маршруты.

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

Янсыҡ яуап итеп ML-KEM-768 менән шифрланған тексты үҙ эсенә алған `ConnectControlApprove` кадрын ебәрә. Тәүҙә янсыҡтың ҡултамғаһын тикшерегеҙ. Шунан алдан ҡарау өсөн булдырылған йәшерен асҡыс ярҙамында сеанс асҡыстарын тергеҙегеҙ һәм торошо һаҡланған сеанс аша хәбәрҙәрҙе шифрлағыҙ:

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

## Идара итеү, башҡарыу мөхите һәм администратор интерфейстары {#governance-runtime-and-admin-surfaces}

Идара итеү мәғлүмәттәрен уҡыу өсөн аккаунт исеменән аутентификация үтергә кәрәк. [Уртаҡ көйләүҙәр](#shared-setup) бүлегендәге вәкәләтле аккаунтты һәм асҡыстар парын ҡулланып, һәр ярҙамсы функция саҡырыуын Taira генезис блогынан алынған теүәл `NetworkId` ҡиммәтенә бәйләгеҙ:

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

Оператор исеменән уҡыу өсөн айырым клиент булдырығыҙ. Рөхсәт исемлегендәге оператор асҡысын эш ваҡытында тейәгеҙ һәм уны Taira селтәренең теүәл `NetworkId` ҡиммәтенә бәйләгеҙ. Күрһәтеүсегә хоҡуҡ биргән токендар ҙа, `x-api-token` да был ҡултамғаны алмаштырмай:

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

Селтәр үҙенең башҡарыу мөхитен SORA Парламенты планлаштырған үҙгәрештәр йыйылмалары аша үҙгәртә. Клиент был оператор һорауҙарына үҙенең `OperatorSigningContext` ярҙамында ҡул ҡуя. Исемлек һәм релиз саҡырыуҙары отчеттар ҡайтара. Тәҡдим итеү, ғәмәлдән сығарыу һәм аттестациялау саҡырыуҙары тик инструкцияларҙың проектын төҙөй: ҡайтарылған `tx_instructions`-ҡа айырым транзакцияла ҡул ҡуйығыҙ һәм ебәрегеҙ.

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

Оператор ҡултамғаһы блокчейнда бер ниндәй ҙә рөхсәт бирмәй. Тәҡдимде индергән аккаунтҡа `CanProposeRuntimeChangeSet` рөхсәте кәрәк. Төйөн башҡарыу мөхитенең үҙ сығарылышы башҡара торған киләһе билдәләмәләр йыйылмаһын ғына таныҡлай һәм быны асҡысы комитет ағзаһы булғанда ғына эшләй. Әүҙемләштереү саҡырыуы юҡ: хупланған үҙгәрештәр тупланмаһын селтәр үҙе әүҙемләштерә. Алдан хәбәр итеү мөҙҙәтен, раҫлау ҡултамғаларын һәм әүҙемләштереү ҡағиҙәләрен [Үҙгәрештәр тупланмаһы үтә торған этаптар](/ba/blockchain/governance.md#stages-of-a-change-set) бүлегендә ҡарағыҙ.

## Статус, консенсус һәм селтәр телеметрияһы {#status-consensus-and-network-telemetry}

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

## SoraFS, UAID һәм Kaigi өсөн ярҙамсы функциялар {#sorafs-uaid-and-kaigi-helpers}

Был ярҙамсылар маҡсатлы төйөн тейешле SORA Nexus нөктәләрен асҡанда ҡулланыла ала. Буш исемлектәрҙе дөрөҫ яуап тип ҡабул итегеҙ: асыҡ Taira-ла маршрут әүҙем булып, миҫал манифесты йә UAID өсөн мәғлүмәт булмауы мөмкин.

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

## Norito RPC һәм GPU өсөн ярҙамсы функциялар {#norito-rpc-and-gpu-helpers}

Ҡулығыҙҙа Norito байттары булып, Torii-ҙың бинар мөрәжәғәт нөктәһен саҡырырға кәрәк булһа, `NoritoRpcClient` ҡулланығыҙ. Миҫал өсөн алдағы транзакция ҡалыбынан алынған ҡултамғалы конверт кәрәк:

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

Иҫәпләү модуле булмаһа, CUDA ярҙамсы функциялары `None` ҡайтара. Был ҡушымталарға запас вариант итеп скаляр иҫәпләү ысулдарына күсергә мөмкинлек бирә:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Әлеге мөмкинлектәр {#current-coverage}

Python SDK-ла түбәндәге ярҙамсы саралар бар:

- Torii аша транзакциялар ебәреү, статусты алыу, уҡыу һорауҙарын башҡарыу һәм идара итеү
- киң ҡулланылған ISI һәм билдәле бер өлкәгә хас киңәйтмәләр өсөн тибы билдәләнгән инструкция төҙөү саралары
- транзакция ҡараламалары, манифестар, ҡул ҡуйыу һәм ҡултамғалы транзакция конверттары менән эшләү
- реаль ваҡыттағы ваҡиғалар ағымдары һәм тибы билдәләнгән фильтрҙар. Реестрҙа раҫланған блоктар ағымдары тулы тарихты бирә
- яҙылыуҙарҙы уҡыу һәм уларҙың ҡул ҡуйылмаған ҡараламаларын төҙөү
- Kaigi аша йәшерен һәм тибы билдәләнгән шылтыратыуҙарҙы төҙөү ҡоралдары. [Kaigi](/ba/guide/tutorials/kaigi.md) бүлеген ҡарағыҙ
- аккаунт адресы, бөтә алгоритмдар өсөн ҡул ҡуйыуҙың ярҙамсы функциялары, мультихеш форматына һәм унан кире әйләндереү, SM2, GOST, ML-DSA, BLS һәм конфиденциаль асҡыстар менән эшләү
- Connect URI, сеанстар, кадрҙар, шифрлау өсөн ярҙамсы функциялар һәм реестр менән идара итеү
- төйөн тейешле мөмкинлектәрҙе биргән осраҡта идара итеү, башҡарыу мөхитен яңыртыу, Sumeragi, төйөн менән идара итеү, SoraFS, UAID һәм Kaigi мөрәжәғәт нөктәләре өсөн тышсалар

Унда Kagemusha офлайн аҡса янсығы ла, сауҙа майҙансығы эскроуын төҙөү ҡоралдары ла, комиссияны алдан иҫәпләп, Ed25519-ҙан башҡа асҡыс менән ҡул ҡуя торған ярҙамсы функция ла юҡ.

## Төп репозиторийҙағы сығанаҡтар {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Эш киңлегенең нығытылған редакцияһында Python интерфейсы тураһында иң ышаныслы мәғлүмәтте тап ошо файлдар бирә.
