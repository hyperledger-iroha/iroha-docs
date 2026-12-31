---
translation_locale: kk
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

`iroha-python` — Python SDK. Оны тізілім күйін оқу, транзакцияларды құрастыру және оларға қол қою, түпкіліктілікті күту және оқиғаларды ағынмен алу үшін пайдаланыңыз. Оған Python 3.10 немесе одан кейінгі нұсқа қажет. Екеуі бірдей желілік пішімді пайдалануы үшін оны түйінмен бірдей бастапқы код ревизиясынан құрастырыңыз.

[Жылдам бастау](#quickstart) жергілікті желіде орындалады. Кейінгі мысалдар `https://taira.sora.org` мекенжайындағы жалпыға ашық Taira желісіне арналған. Маршрут тек оқуға арналса да, канондық аккаунт қолтаңбасын немесе дәл сол желіге арналған оператор қолтаңбасын талап етуі мүмкін; ондай мысалдар бөлек белгіленген. Күйді өзгертетін мысалдар — транзакция үлгілері; оларды жібермес бұрын Taira желісіндегі нақты уәкілетті аккаунт, жеке кілт, типтелген комиссия төлеу ниеті, сынақ желісінің жеткілікті XOR токені және нысаналы маршрут талап ететін аутентификация қажет.

Мысалдарды мына ретпен пайдаланыңыз:

| Кезең | Жалпыға ашық Taira желісінде орындала ма? | Қажет нәрселер |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Анонимді оқу шақырулары | Иә | Орнатылған SDK wheel пакеттері және желіге қосылу |
| Аккаунт немесе оператор ретінде аутентификацияланған оқу | Тек өзіңіздің желіге қабылданған сәйкестендіргішіңізбен | Taira желісінің нақты `NetworkId` мәні және сәйкес аккаунт немесе оператор кілті |
| Жергілікті қол қою және нұсқау құрастырғыштары | `submit()` шақырылғанша желіге сұраныс жіберілмейді | Нативті кеңейтім және кілт материалыңыз |
| Күйді өзгертетін транзакциялар мен қызмет шақырулары | Тек қаражаты бар өз аккаунтыңызбен | Уәкілетті аккаунт, жеке кілт, Taira желісінің нақты `NetworkId` мәні, типтелген комиссия ниеті, комиссия активінің балансы және маршрут токендері |
| Connect кадр кодектері, криптография және GPU көмекші функциялары | Тек жергілікті | Нативті кеңейтім; GPU көмекші функцияларына CUDA қолдайтын бэкенд те қажет |

## Орнату {#install}

Екі wheel пакетін де Iroha репозиторийінің түбірінен, түйініңіз іске қосатын ревизияда құрастырыңыз. Нативті wheel үшін нұсқасы бекітілген Rust құралдар жинағы қажет:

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

WebSockets арқылы ағынмен алуға `websocket-client` пакеті де қажет, оны `ws` қосымша жинағы орнатады. Нативті экспорттардың жүктелетінін тексеріңіз:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Аккаунт конструкторларына, нақты I105 талдауыштарына, нұсқау құрастырушыларына, қол қоюға, криптографияға, SoraFS нативті көмекші функцияларына, GPU көмекші функцияларына және Connect кадр кодектеріне нативті wheel пакеті қажет. Аккаунтты тексеру осы шығарылымның әрбір кілт алгоритмін және толық салмақты көп қолтаңбалы саясаттарды қабылдайды; ол шеткі бос орындарды және қате құрылған кілттерді қабылдамайды. Нативті тексеру болмаса, айқын қате шығады. Бөлек `iroha-torii-client` пакеті нативті wheel пакетінсіз анонимді HTTP сұраныстарын жібере алады, бірақ оның аккаунт операцияларына бұл пакет бәрібір қажет.

## Жылдам бастау {#quickstart}

Бұл бағдарлама [Жергілікті желіні дайындау](/kk/guide/tutorials/index.md#prepare-a-local-network) бөліміндегі айнымалыларды пайдаланады.

### Қосылу {#connect}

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

`chain_discriminant` — аккаунт ID-лері мекенжай префиксі ретінде қамтитын сан. Ол жасалған жергілікті желіде 753, ал Taira желісінде 369.

### Оқу {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Жіберу және растау {#submit-and-confirm}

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

`quote_and_sign` үшін HTTPS қажет. Осы жергілікті HTTP желісінде `charge_limits` комиссияның жоғарғы шегін 1 XOR деп белгілейді. Осы шектеуі бар транзакцияға қол қою үшін `draft.sign` және Ed25519 жабық кілтін пайдаланыңыз.

`submit_transaction_envelope_and_wait` транзакция `Applied` болғанда қайтады. Хэшті жібермес бұрын сақтаңыз. Қосылым үзілсе немесе күту уақыты бітсе, жаңа транзакция жібермей, мәртебені қайта оқыңыз:

```python
print(client.get_transaction_status(tx_hash))
```

### Оқиғаларды ағынмен алу {#stream-events}

::: warning
Ағын тек нақты уақытта жұмыс істейді. Ол ашылғанға дейін болған оқиғаларды жібермейді, сондықтан транзакцияны жібермес бұрын оны басқа орындау ағынында (thread) ашыңыз.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Қателерді өңдеу {#handle-errors}

| Ерекше жағдай | Мағынасы |
| --- | --- |
| `ToriiError` | Torii сұранысты қабылдамады. `status`, `code`, `message` және `reject_code` мәндерін оқыңыз. |
| `ToriiQueryError`, `ListQueryError` | Жинаққа жіберілген сұрау жарамсыз. |
| `TransactionStatusError` | Транзакция қабылданбады немесе мерзімі өтті. `hash_hex` және `status` мәндерін оқыңыз. |
| `SseStreamError` | Оқиға ағыны қатемен аяқталды. `code` және `dropped_messages` мәндерін оқыңыз. |

Қол қойылған транзакция жіберілгеннен кейін шыққан қатеде `signed_transaction_hash_hex` атрибуты болады. Нәтижені табу үшін соны пайдаланыңыз.

## Ортақ баптау {#shared-setup}

Бұл баптауды күйді өзгертетін үлгілер үшін пайдаланыңыз. Жібермес бұрын әр толтырғыш мәнді орналастыруыңыздағы Taira уәкілетті аккаунтымен, жеке кілтпен, токенмен және актив/аккаунт ID мәндерімен алмастырыңыз.

`authority` — транзакцияға қол қоятын аккаунт, ал `private_key` соған сәйкес келуі тиіс. Мысалдар аккаунт ID-ін кілттен алады. Транзакциялар Taira желісінің генезистен алынған нақты `NetworkId` мәніне байланады; тізбек UUID мәні — транзакцияның сәйкестендіргіші емес, орналастыру белгісі ғана. Комиссиялар қолданба метадеректеріне тәуелсіз, типтелген төлем ниетін және нақты уақыттағы дәл алдын ала есепті пайдаланады. Төмендегі толтырғыш мәндер байқаусызда жіберілмеуі үшін әдейі жарамсыз етілген.

Taira желісі нөлден қайта іске қосылғанда желі ID-і өзгереді. Мәніңізді желі хабарлайтын мәнмен және оператордың хабарландыруымен салыстырыңыз:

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

`Instruction.*` шақырулары тек нұсқау мазмұнын құрастырады. SDK нақты уақыттағы комиссияның алдын ала есебін алып, дәл сол есептелген мазмұнға қол қойып, оны Torii қызметіне жіберіп, мәртебені күтетін кезең — `submit()`.

## Комиссиялар және газ {#fees-and-gas}

Жазу транзакцияларына типтелген `FeePaymentIntent` және комиссия активінің қаражаты бар балансы қажет. Taira желісінде жалпыға ашық faucet қызметі сынақ желісінің XOR токенін береді. Python SDK нақты комиссия есебін алу үшін бекітілген қол қойылмаған мазмұнды Torii қызметіне жібереді, алдын ала есеп төлеушіні немесе мазмұнды алмастырмағанын тексереді және есептелген ниетке қол қояды. Комиссия таңдауын транзакция метадеректеріне салмаңыз.

Жоғарыдағы `submit()` көмекші функциясы уәкілетті аккаунт төлейтін, комиссия шектері әдейі бос қалдырылған ниеттен басталады. `quote_and_sign()` қол қоймас бұрын оларды нақты уақыттағы алдын ала есептен толтырады:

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

Жазу операцияларын жібермес бұрын уәкілетті аккаунтта комиссия активі жеткілікті екеніне көз жеткізіңіз. Актив ID-і желіге байланысты; бұл — Taira желісіндегі XOR:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Нақты уақыттағы алдын ала есеп комиссияны `FEE_ASSET_DEFINITION` активімен алатынын тексеріңіз; транзакция ол активті метадеректер арқылы таңдамайды.

Қолданба метадеректері міндетті емес және олардың комиссияға қатысты мағынасы жоқ:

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

Комиссия ниетін көрсетпесеңіз, күтпеген актив бойынша алдын ала есепті қабылдасаңыз, есептен кейін мазмұнды өзгертсеңіз немесе қаражаты жоқ аккаунтпен қол қойсаңыз, транзакцияны жіберуге болмайды.

## Taira желісінен анонимді оқу {#anonymous-taira-reads}

Бұл шақырулар каталог шекарасы анонимді оқуға рұқсат беретін Taira маршруттарын пайдаланады:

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

Бетте `total` тек сұраныс `include_total=True` мәнін орнатқанда ғана болады.

`/v1/time/status` және `/v1/sumeragi/*` операторлық снапшоттарының әрқайсысы күйді өзгертпесе де, дәл сол желіге арналған оператор қолтаңбасын талап етеді. Түйіннің анонимді мәртебе мазмұны үшін `request_json("GET", "/status")`, ал консенсус немесе түйіннің жергілікті сағатын диагностикалау үшін төмендегі оператор баптауын пайдаланыңыз. Connect сеансының мәртебесі — бөлек протокол маршруты және сол сеанстың басқару токенін талап етеді.

## Нұсқау құрастырушылары {#instruction-builders}

SDK ең жиі қолданылатын нұсқау топтары үшін типтелген құрастырушылар ұсынады. Басқа нұсқауларды CLI құралынан немесе басқа SDK-ден [импорттауға](#json-escape-hatch) болады. Келесі үзінділер — тізілімді өзгертетін транзакция үлгілері. Олар жалпыға ашық Taira сынақ желісіне жіберілген жоқ, өйткені ол үшін қол қоятын аккаунт қажет.

Типтелген көмекші функциялар бар болса, соларды таңдаңыз: олар Python мәндерін қалыпқа келтіреді және жарамсыз құрылымда ерте қате береді. `Instruction.from_json` әдісін Python көмекші функциясы жоқ нұсқау нұсқасы қажет болғанда ғана пайдаланыңыз.

| Нұсқау тобы | Python интерфейсі |
| --- | --- |
| Тіркеу | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` генезис/бастапқы іске қосу құралдарына ғана арналған |
| Тіркеуден шығару | `unregister_trigger` |
| Эмиссиялау/жою | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Аудару | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Метадеректер және бақылау | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Рұқсаттар | `grant_account_permission`, `revoke_account_permission` |
| RWA өмірлік циклі | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Репо/есеп айырысу кеңейтімдері | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Кіріктірілген актив құлыптары | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, сондай-ақ клиенттің `*_and_wait` көмекші функциялары |
| Шартты эскроу | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, сондай-ақ клиенттің `*_and_wait` көмекші функциялары |
| Келісімшарт шақырулары | `TransactionDraft.add_contract_call` |
| Рөлдер, NFT тіркеу, параметрлер және басқа нұсқалар | Кодталған нұсқаумен бірге `Instruction.from_json` |

Эскроу түріндегі шартты төлемдер туралы [Активтерге арналған кіріктірілген эскроу](/kk/blockchain/escrow.md#python-asset-locks) бетінен қараңыз. Python тілінде жалпылама актив құлыптары мен шартты эскроуға арналған көмекші функциялар бар, бірақ маркетплейс эскроуына арналған көмекші функциялар жоқ.

### Алдымен домендерді баптау, содан кейін аккаунттар мен активтерді тіркеу {#set-up-domains-then-register-accounts-and-assets}

Кәдімгі домен жасау бүркеншік аттардың декларативті жоспарлаушысы арқылы өтеді; осылайша SNS жалға алуы, иенің өкілеттіктері, алдын ала есептің бақылау мәні және домен күйі бірге тексеріледі. SDK немесе пайдаланушыларды қосу қызметі арқылы құпия деректері жоқ `AliasSetupPlanRequestV1` ниетін жасап, содан кейін `iroha app alias setup plan` және `iroha app alias setup apply` пәрмендерін пайдаланыңыз. Әдепкі орындаушы модуль генезистен кейін `Instruction.register_domain` нұсқауын қабылдамайды.

Доменді баптау жоспары бекітілгеннен кейін доменге тиесілі нысандарды тіркеңіз. Taira сияқты ортақ желіде өзіңізге бөлінген домен мен аккаунттың атаулар кеңістігін пайдаланыңыз.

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

Жаңа анықтаманың иесі — транзакцияның уәкілетті аккаунты. `balance_scope_policy` мәні — `Global` немесе `DataspaceRestricted`. `mintable` деректер моделі қабылдайтын `Infinitely`, `Once`, `Not` немесе `Limited(n)` мәндерін қабылдайды. Шектеусіз сандық актив үшін `scale` өрісін қоспаңыз.

### Активтерді эмиссиялау, жою және аудару {#mint-burn-and-transfer-assets}

Бұл шақырулар бұрыннан бар актив ID-ін пайдаланады. Алдымен актив анықтамасын тіркеп, содан кейін активке ие аккаунт үшін нақты актив ID-ін құрыңыз: `<definition-id>#<account-id>`, ал баланс бір деректер кеңістігімен шектелсе, соңына `#dataspace:<id>` қосылады.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Иелік құқығын аудару {#transfer-ownership}

Иелікті аудару доменді, актив анықтамасын немесе NFT-ді кім басқаратынын өзгертеді. Транзакцияның уәкілетті аккаунты ретінде ағымдағы иені пайдаланыңыз.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Метадеректерді орнату және алып тастау {#set-and-remove-metadata}

Метадеректер мәндері JSON пішіміне сериалданатын болуы тиіс. `TransactionDraft` пайдаланғанда `TransactionConfig` ішіндегі уәкілетті аккаунт әдепкі нысаналы аккаунтқа айналады.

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

Жоғары деңгейлі нобай көмекші функциясы әдепкі бойынша транзакцияның уәкілетті аккаунтына бағытталады:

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

### Нақты әлем активтері {#real-world-assets}

Әдепкі орындаушы модуль RWA нұсқауларын қабылдамайды, сондықтан бұл мысалдарға орындаушы модулі оларды қабылдайтын желі қажет. [Нақты әлем активтері](/kk/blockchain/rwas.md) бөлімін қараңыз.

RWA көмекші функциялары активке тән метадеректер, шығу тегі және контроллер саясаты үшін JSON пішіміне сериалданатын мазмұнды пайдаланады. `register_rwa` функциясы `id` немесе `owner` қабылдамайды: орындау ортасы `RwaId` мәнін өзі жасайды, ал транзакцияның уәкілетті аккаунты бастапқы иеге айналады.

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

Тіркеу транзакциясы бекітілгеннен кейін жасалған ID-ді табу үшін `FindRwas`, `/v1/rwas`, RWA оқиғасын немесе шолғыш маршруттарын пайдаланыңыз:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Кейінгі операциялар жасалған `hash$domain` ID-ін пайдаланады:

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

Толық аударымдар бұрыннан бар лоттағы `owned_by` мәнін өзгерте алады. Ішінара аударымдар мен біріктірулер жаңа туынды лоттар жасайды.

### Триггерлер {#triggers}

Орындалатын мазмұн басқа нұсқаулар тізбегі болса, триггерді тіркеудің көмекші функцияларын пайдаланыңыз:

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

`Instruction.execute_trigger(trigger_id, args=...)` тек шақыру бойынша іске қосылатын триггерді орындайды. Тізілім уақыт және бекіту алдындағы триггерлер үшін одан бас тартады. Python тілінде шақыру бойынша іске қосылатын триггерді тіркейтін көмекші функция жоқ, сондықтан оны [триггерлер мысалында](/kk/cookbook/triggers.md) көрсетілгендей CLI арқылы тіркеңіз.

Torii ішінде тіркелген триггерлерді тізіп беретін маршрут жоқ. Түйін операторы аяқталған іске қосулардың тарихын [оператор клиенті](#governance-runtime-and-admin-surfaces) арқылы оқи алады:

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` мәні — `Success` немесе `Failure`. Тіркелген триггерлерді сұрау үшін CLI немесе Rust SDK құралын пайдаланыңыз.

### Репо және есеп айырысу нұсқаулары {#repo-and-settlement-instructions}

Репо және екіжақты есеп айырысу көмекші функциялары Norito мазмұнын қолмен құрастырмай-ақ осы салаға тән нұсқау нұсқаларын қосады:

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

Есеп айырысу ID-і — `<reference>$<account>`, мұндағы аккаунт — есеп айырысу кезінде қаражаты есептен шығарылатын аккаунттардың бірі. Жібермес бұрын қаражаты есептен шығарылатын басқа әрбір аккаунт уәкілетті аккаунтқа дәл осы шарттарға арналған `CanExecuteSettlement` рұқсатын беруі тиіс.

### JSON түріндегі резервтік жол {#json-escape-hatch}

Python көмекші функциясы болмаса, нұсқауды басқа құралмен құрастырып, импорттаңыз. `Instruction.from_json` CLI құралы `--emit-instructions` арқылы шығаратын кодталған түрді қабылдайды: кодталған нұсқаудың Base64 мәнін қамтитын JSON жолы. Ол `Grant`, `Register` немесе `SetParameter` үшін қолмен жазылған JSON нысанын қабылдамайды.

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

`Instruction.from_norito_bytes` дәл сол кодталған нұсқауды байт түрінде қабылдайды. Нұсқауларды тек өзіңіз сенетін құралдан импорттаңыз: кодталған түр нұсқаудың не істейтінін көрсетпейді.

Транзакция шекарасында типтелген нобай жолын сақтаңыз: ол нақты `NetworkId` мәнін, комиссия төлеу ниетін және қол қоюдан бұрын есептеу шартын сақтайды. `TransactionBuilder` тікелей пайдаланылса, дәл сол мәндер және нақты уақыттағы алдын ала есепті анық тексеру қажет, сондықтан ол қолданба коды үшін төте жол емес.

Автоматты жасалған немесе мазмұны көрінбейтін нұсқаулар үшін сынақ деректерін сақтамас бұрын оларды JSON-ға және кері түрлендіріп тексеріңіз:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Транзакциялармен жұмыс процестері {#transaction-workflows}

Қол қоймас бұрын бірнеше нұсқау құрастыратын қолданбалар үшін `TransactionDraft` пайдаланыңыз. Нобай `ttl_ms`, `nonce` және метадеректер сияқты транзакция деңгейіндегі баптауларды бір жерде ұстап, содан кейін бір рет қол қоюға мүмкіндік береді:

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

Тексеруге, аудитке немесе әмиянға тапсыруға арналған детерминистік манифестті экспорттаңыз:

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

Нысаналы жолақ талап етсе, қол қоймас бұрын жолақтың құпиялық дәлелдемесін тіркеңіз:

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

## Сұраулар {#queries}

Жинақтар өңделмеген JSON сөздіктерінің орнына dataclass нысандарын қайтарады. Олардың әрқайсысында бірдей әдістер бар:

| Әдіс | Нәтиже |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | бір бет, `items` және `next_cursor` мәндерімен |
| `iter(...)` | сәйкес келетін әрбір жол, бет-бетімен |
| `rows(select=, aggregate=, ...)` | таңдалған немесе жинақталған өрістері бар JSON нысандарының бір беті |
| `count(filter)` | сәйкес келетін жолдар саны |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

Клиентте мына жинақтар бар: `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` және `contract_events`. `transactions` сияқты тарих жинақтарының ең жаңасынан ең ескісіне қарай белгіленген реті бар, олар `sort` және `include_total` параметрлерін қабылдамайды.

Torii соңғы нүктесінің типтелген орамасы болмаса, жалпы сұраныс көмекші функцияларын пайдаланыңыз:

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

Бір аккаунттың өз жинақтары бар. Канондық I105 аккаунт ID-ін беріңіз:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` активті ұстайтын аккаунттардың тізімін шығарады.

## Оқиғалар {#events}

`stream_events` әр оқиға үшін `TransactionEvent`, `BlockEvent` немесе `ProofVerifiedEvent` сияқты типтелген жазба қайтарады. Басқа түрлері `GenericEvent` ретінде келеді. SSE оқиғасының атауы, идентификаторы, қайталап көру нұсқауы және өңделмеген мазмұны қажет болса, `with_metadata=True` мәнін беріңіз. Канондық `/v1/events/sse` арнасы тек нақты уақытта жұмыс істейді: ол қайта жіберуге арналған ID шығармайды және қайта жіберу логын сақтамайды, сондықтан бұл көмекші функцияларда курсор немесе жалғастыру аргументі жоқ. Қайта қосылу жаңа жазылым бастайды және арада олқылық болуы мүмкін; тізілімнің толық тарихы қажет болса, белгілі биіктіктен бастап `/v1/blocks/stream` ағынын пайдаланыңыз.

Сүзгі мына өрістерді пайдалана алады: `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` және `proof_envelope_hash`. Триггер оқиғаларына арналған сүзгі жоқ. Бұл мысалдар нақты уақыттағы оқиғаларды күтеді, сондықтан оларды ағыны қосулы және белсенді түйінде орындаңыз.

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

## Кілттер және мекенжайлар {#keys-and-addresses}

SDK нативті кеңейтімге компиляцияланған әрбір қолтаңба алгоритмі үшін жергілікті қол қою көмекші функцияларын ұсынады. Бұл функциялар Taira желісін шақырмайды, бірақ нативті кеңейтімді талап етеді:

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

Басқа алгоритмді атамасаңыз, `generate_keypair()`, `derive_keypair_from_seed()` және `AccountAddress.from_account()` ML-DSA-65 (`ml-dsa`) алгоритмін пайдаланады. `draft.quote_and_sign()` және `draft.sign()` тек Ed25519 кілттерін қабылдайды.

Өзіңіздің wheel пакетіңіз нені қолдайтынын көру үшін `supported_crypto_algorithms()` пайдаланыңыз. Жалпылама көмекші функциялар алгоритмдердің канондық белгілерін пайдаланады және Ed25519, secp256k1, ML-DSA, GOST, BLS және SM2 алгоритмдері компиляция кезінде қосылған болса, олармен жұмыс істейді:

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

### Қытайдың SM криптографиясы {#chinese-sm-cryptography}

Python SDK жалпылама SM2 көмекші функцияларын да, SM2 алгоритміне тән ыңғайлы көмекші функцияларды да ұсынады. Нысаналы желі күтетін SM2 ажыратушы идентификаторын таңдау үшін түйін мүмкіндіктерінің жарияланымын пайдаланыңыз:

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

`crypto.sm.enabled` түйін өзінің ағымдағы саясатында SM тобының алгоритмдерін қабылдай ма, соны көрсетеді. Дәл осы жарияланымда SM хэш саясаты мен жеделдету мәртебесі де бар; бұл SM2 алгоритміне тән жұмыс процестерін қосу-қоспауды шешкенде пайдалы:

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

Аутентификацияланған мүмкіндіктер мазмұнын орналастырылған түйін үшін сенімді дереккөз деп қараңыз. `crypto.sm.enabled` мәні true болмаса және жарияланған қол қою саясаты рұқсат бермесе, SM2 арқылы қол қойылған транзакцияны жібермеңіз.

### GOST және постквантты кілттер {#gost-and-post-quantum-keys}

GOST R 34.10-2012 параметрлер жинақтары және ML-DSA (`ml-dsa`) постквантты қолтаңбалары үшін жалпылама криптографиялық API-ді пайдаланыңыз. Дәл сол бір кілттер жұбы нысаны қол қоюды, тексеруді және multihash экспортын орындайды:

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

GOST және постквантты жұмыс процестерін түйін мүмкіндіктерінің аутентификацияланған, типтелген жарияланымы рұқсат бергенде ғана қосыңыз:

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

Түйін сізге қажет алгоритмді жарияламаса, кілтті тек жергілікті немесе офлайн жұмыстар үшін пайдаланыңыз. Сол алгоритммен қол қойылған транзакцияларды ол түйінге жібермеңіз.

## Конфигурация негізінде клиент жасау {#config-aware-client-creation}

Қолданбаңыз түйін баптауларын файлдан оқып, бірақ соған қарамастан ортаға немесе тестке тән ауыстыру мәндерін қажет етсе, `resolve_torii_client_config` пайдаланыңыз:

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

## Жазылымдар {#subscriptions}

Жазылымдарды оқу және нобай құрастырушылары `iroha_python.ToriiClient` пайдаланатын ортақ Torii клиентінен мұраланған. Әрбір өзгеріс сұраныс денесіне байланған канондық аккаунт қолтаңбасымен қабылданады және қол қойылмаған нобай қайтарады. Torii жеке кілтті ешқашан қабылдамайды және нобайды сіздің орныңызға жібермейді.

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

Жоспар немесе пайдалану нобайы үшін дәл мазмұнды және қол қойылатын хабарды тиісті аккаунттың жергілікті әмиянына беріңіз, сұралған операцияны сонда тексеріңіз, қол қойылған транзакцияны құрастырып, оны кәдімгі транзакция өңдеу тізбегі арқылы жіберіңіз. Python SDK қол қойылатын хабар қайтарылған мазмұнның канондық хэші екенін тексереді, бірақ қол қоймас бұрын транзакцияны декодтау және мақұлдау бәрібір әмиянның міндеті. Басқа нобайлардың `tx_instructions` мәнін транзакцияға қосатын көмекші функция Python SDK құрамында жоқ.

## Connect арқылы қосылу {#connect-1}

Connect URI мәндерін жергілікті түрде құрастырып, талдаңыз. Connect сәйкестендіргіші SID мәнін нақты `NetworkId` мәніне, қолданбаның ашық кілтіне және нонсқа байлайды:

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

Дәл осы алдын ала көріністі нысаналы түйін Connect мүмкіндігін ұсынғанда ғана тіркеңіз. Сеанс жасау әр рөлге тән төрт bearer токенін қайтарады. Әр сеанстың мәртебе маршрутына басқару токені қажет; жиынтық мәртебе — оператор маршруты.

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

Әмиян ML-KEM-768 шифрмәтінін қамтитын `ConnectControlApprove` кадрымен жауап береді. Алдымен әмиянның қолтаңбасын тексеріңіз. Содан кейін сеанстың алдын ала нұсқасындағы жеке кілтпен сеанс кілттерін қалпына келтіріп, хабарларды күйі сақталатын сеанс арқылы шифрлаңыз:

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

## Басқару, орындау ортасы және әкімші интерфейстері {#governance-runtime-and-admin-surfaces}

Басқару деректерін оқу аккаунт ретінде аутентификацияланады. [Ортақ баптау](#shared-setup) бөліміндегі уәкілетті аккаунт пен кілттер жұбын пайдаланып, әр көмекші функция шақыруын Taira желісінің генезистен алынған нақты `NetworkId` мәніне байлаңыз:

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

Оператор оқулары үшін бөлек клиент жасаңыз. Рұқсат тізіміндегі оператор кілтін жұмыс кезінде жүктеп, оны Taira желісінің нақты `NetworkId` мәніне байлаңыз; bearer токендері мен `x-api-token` бұл қолтаңбаны алмастырмайды:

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

Желі өзінің орындау ортасын SORA Парламенті жоспарлайтын өзгерістер жиынтықтары арқылы өзгертеді. Клиент бұл оператор сұрауларына өзінің `OperatorSigningContext` арқылы қол қояды. Тізім және шығарылым шақырулары есептерді қайтарады. Ұсыну, болдырмау және аттестаттау шақырулары тек нұсқаулардың жобасын жасайды: қайтарылған `tx_instructions` нұсқауларына бөлек транзакцияда қол қойып, жіберіңіз.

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

Оператор қолтаңбасы тізбекте ешқандай рұқсат бермейді. Ұсынысты жіберетін аккаунтқа `CanProposeRuntimeChangeSet` рұқсаты қажет. Түйін орындау ортасының өз шығарылымы орындайтын келесі таңдауын ғана аттестаттайды және мұны оның кілті комитет мүшесі болып тұрғанда ғана жасайды. Белсендіру шақыруы жоқ: мақұлданған өзгерістер жинағын желі өзі белсендіреді. Хабарлау мерзімін, мақұлдау қолтаңбаларын және белсендіру ережелерін [Өзгерістер жинағының кезеңдері](/kk/blockchain/governance.md#stages-of-a-change-set) бөлімінен қараңыз.

## Мәртебе, консенсус және желі телеметриясы {#status-consensus-and-network-telemetry}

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

## SoraFS, UAID және Kaigi көмекші функциялары {#sorafs-uaid-and-kaigi-helpers}

Бұл көмекші құралдар нысаналы түйін сәйкес SORA Nexus соңғы нүктелерін ұсынса қолжетімді. Бос тізімдер — жарамды жауап: ашық Taira желісінде маршрут қосулы болғанымен, мысал манифесті не UAID үшін дерек болмауы мүмкін.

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

## Norito RPC және GPU көмекші функциялары {#norito-rpc-and-gpu-helpers}

Қолыңызда Norito байттары дайын болып, екілік Torii соңғы нүктесін шақыру қажет болса, `NoritoRpcClient` клиентін пайдаланыңыз. Мысалға алдыңғы транзакция үлгісінен алынған, қол қойылған конверт қажет:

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

Бэкенд қолжетімсіз болса, CUDA көмекші функциялары `None` қайтарады, сондықтан қолданбалар скалярлық іске асырылымдарға ауыса алады:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Ағымдағы қамту {#current-coverage}

Python SDK құрамында мыналарға арналған көмекші функциялар бар:

- Torii арқылы жіберу, мәртебе, сұрау және әкімшілік жұмыс процестері
- жиі қолданылатын ISI және салаға тән кеңейтімдерге арналған типтелген нұсқау құрастырғыштары
- транзакция нобайлары, манифесттер, қол қою және қол қойылған транзакция конверттерінің жұмыс процестері
- нақты уақыттағы оқиға ағындары және типтелген сүзгілер; толық тарихты бекітілген блоктар ағындары береді
- жазылымдарды оқу және қол қойылмаған жазылым нобайлары
- құпия және типтелген Kaigi қоңырауларының құрастырушылары; [Kaigi](/kk/guide/tutorials/kaigi.md) бөлімін қараңыз
- аккаунт мекенжайының және барлық алгоритммен қол қоюдың көмекші функциялары, multihash мәнін екі бағытта түрлендіру, SM2, GOST, ML-DSA, BLS және құпия кілттермен жұмыс
- Connect URI, сеанстар, кадрлар, шифрлаудың көмекші функциялары және тізбені әкімшілендіру
- түйін осы мүмкіндіктерді ұсынғанда басқару, орындау ортасын жаңарту, Sumeragi, түйінді әкімшілендіру, SoraFS, UAID және Kaigi соңғы нүктелерінің орамалары

Онда Kagemusha офлайн қолма-қол ақша әмияны, маркетплейс эскроуының құрастырушылары, сондай-ақ Ed25519 кілтінен басқа кілтпен комиссияны алдын ала есептеп, қол қоятын көмекші функция жоқ.

## Бастапқы жоба сілтемелері {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Бұл файлдар — бекітілген жұмыс кеңістігі ревизиясындағы Python интерфейсінің негізгі дереккөзі.
