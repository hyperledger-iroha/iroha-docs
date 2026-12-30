---
translation_locale: uz
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

`iroha-python` — Python SDK. Undan reyestr holatini o‘qish, tranzaksiyalarni tuzish va imzolash, yakuniylikni kutish hamda hodisalar oqimini o‘qish uchun foydalaning. Unga Python 3.10 yoki undan yangi versiya kerak. Uni tugun bilan bir xil manba kodi reviziyasidan yig‘ing, shunda ikkalasi bir xil uzatish formatidan foydalanadi.

[Tezkor boshlash](#quickstart) bo‘limi mahalliy tarmoqda ishlaydi. Keyingi misollar `https://taira.sora.org` manzilidagi ommaviy Taira tarmog‘iga mo‘ljallangan. Marshrut faqat o‘qish uchun bo‘lsa ham, kanonik hisob imzosini yoki aynan shu tarmoqqa tegishli operator imzosini talab qilishi mumkin; bunday misollar alohida belgilangan. Holatni o‘zgartiradigan misollar tranzaksiya shablonlaridir. Ularni yuborishdan oldin haqiqiy Taira vakolatli hisobi, maxfiy kalit, tiplangan komissiya to‘lash niyati, yetarli sinov XOR mablag‘i va maqsadli marshrut talab qiladigan autentifikatsiya kerak.

Misollardan quyidagi tartibda foydalaning:

| Bosqich | Ommaviy Taira tarmog‘ida bajarish mumkinmi? | Nima kerak |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Anonim o‘qish chaqiruvlari | Ha | O‘rnatilgan SDK wheel paketlari va tarmoqqa ulanish |
| Hisob yoki operator autentifikatsiyasi bilan o‘qish | Faqat o‘zingizning ruxsat berilgan identifikatoringiz bilan | Aniq Taira `NetworkId` qiymati va tegishli hisob yoki operator kaliti |
| Mahalliy imzolash va ko‘rsatma tuzuvchilari | `submit()` gacha tarmoq chaqiruvi yo‘q | Nativ kengaytma va kalitlaringiz |
| Holatni o‘zgartiradigan tranzaksiyalar va xizmat chaqiruvlari | Faqat o‘zingizning mablag‘li hisobingiz bilan | Vakolatli hisob, maxfiy kalit, aniq Taira `NetworkId` qiymati, tiplangan komissiya niyati, komissiya aktivi balansi va marshrut tokenlari |
| Connect kadr kodeklari, kriptografiya va GPU yordamchilari | Faqat mahalliy | Nativ kengaytma; GPU yordamchilari uchun CUDA imkoniyatli backend ham kerak |

## O‘rnatish {#install}

Ikkala wheel paketini Iroha repozitoriysi ildizidan, tuguningiz ishlayotgan reviziyada yig‘ing. Nativ wheel paketi uchun versiyasi qat’iy belgilangan Rust vositalar to‘plami kerak:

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

WebSockets orqali oqimni o‘qish uchun `websocket-client` paketi ham kerak, uni `ws` qo‘shimchasi o‘rnatadi. Nativ eksportlar yuklanishini tekshiring:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Hisob konstruktorlari, aniq I105 tahlilchilari, ko‘rsatma tuzuvchilari, imzolash, kriptografiya, SoraFS nativ yordamchi funksiyalari, GPU yordamchi funksiyalari va Connect kadr kodeklari nativ wheel paketini talab qiladi. Hisobni tekshirish bu relizdagi har bir kalit algoritmini va to‘liq vaznli ko‘p imzoli siyosatlarni qabul qiladi; u boshi yoki oxiridagi bo‘shliqlarni va noto‘g‘ri tuzilgan kalitlarni rad etadi. Nativ tekshiruv mavjud bo‘lmasa, aniq xato qaytadi. Alohida `iroha-torii-client` paketi nativ wheel paketisiz anonim HTTP so‘rovlarini yubora oladi, ammo hisob amallari uchun unga ham shu paket kerak.

## Tezkor boshlash {#quickstart}

Bu dastur [Mahalliy tarmoqni tayyorlash](/uz/guide/tutorials/index.md#prepare-a-local-network) bo‘limidagi o‘zgaruvchilardan foydalanadi.

### Ulanish {#connect}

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

`chain_discriminant` — hisob identifikatorlarida manzil prefiksi sifatida turadigan son. U yaratilgan mahalliy tarmoqda 753, Taira tarmog‘ida esa 369.

### O‘qish {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Yuborish va tasdiqlash {#submit-and-confirm}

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

`quote_and_sign` uchun HTTPS talab qilinadi. Ushbu mahalliy HTTP tarmogʻida `charge_limits` komissiyani koʻpi bilan 1 XOR qilib belgilaydi. Shu cheklov bilan tranzaksiyani imzolash uchun `draft.sign` va Ed25519 maxfiy kalitidan foydalaning.

`submit_transaction_envelope_and_wait` tranzaksiya `Applied` holatiga o‘tganda qaytadi. Yuborishdan oldin xeshni saqlang. Ulanish uzilsa yoki kutish taym-auti tugasa, yangi tranzaksiya yubormasdan, holatni qayta o‘qing:

```python
print(client.get_transaction_status(tx_hash))
```

### Hodisalar oqimini o‘qish {#stream-events}

::: warning
Oqim faqat jonli uzatiladi. U ochilishidan oldin yuz bergan hodisalarni yubormaydi, shuning uchun uni tranzaksiyani yuborishdan oldin boshqa ijro oqimida oching.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Xatolarni qayta ishlash {#handle-errors}

| Istisno | Ma’nosi |
| --- | --- |
| `ToriiError` | Torii so‘rovni rad etdi. `status`, `code`, `message` va `reject_code` ni o‘qing. |
| `ToriiQueryError`, `ListQueryError` | To‘plam so‘rovi yaroqsiz. |
| `TransactionStatusError` | Tranzaksiya rad etildi yoki muddati tugadi. `hash_hex` va `status` ni o‘qing. |
| `SseStreamError` | Hodisalar oqimi xato bilan tugadi. `code` va `dropped_messages` ni o‘qing. |

Imzolangan tranzaksiya yuborilgandan keyin yuzaga kelgan xatoda `signed_transaction_hash_hex` atributi bo‘ladi. Natijani topish uchun undan foydalaning.

## Umumiy sozlash {#shared-setup}

Holatni o‘zgartiradigan shablonlar uchun quyidagi sozlamadan foydalaning. Yuborishdan oldin har bir shartli qiymatni o‘z joylashtirishingizdagi Taira vakolatli hisobi, maxfiy kalit, token hamda aktiv va hisob identifikatorlari bilan almashtiring.

`authority` — tranzaksiyani imzolaydigan hisob, `private_key` unga mos bo‘lishi shart. Misollarda hisob identifikatori kalitdan hosil qilinadi. Tranzaksiyalar Taira tarmog‘ining genezisdan olingan aniq `NetworkId` qiymatiga bog‘lanadi; zanjir UUID qiymati joylashtirish yorlig‘i bo‘lib, tranzaksiya identifikatori emas. Komissiyalar ilova metama’lumotlaridan mustaqil ravishda tiplangan to‘lov niyati va aniq jonli smetadan foydalanadi. Quyidagi shartli qiymatlar tasodifan yuborilmasligi uchun ataylab yaroqsiz qilingan.

Taira qayta boshlanganda tarmoq identifikatori o‘zgaradi. O‘zingizdagi qiymatni tarmoq xabar qilayotgan qiymat va operatorning e’loni bilan solishtiring:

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

`Instruction.*` chaqiruvlari faqat ko‘rsatma foydali yuklarini tuzadi. SDK jonli komissiya smetasini aynan `submit()` bosqichida oladi, smetasi olingan aniq foydali yukni imzolaydi, uni Torii xizmatiga yuboradi va holatni kutadi.

## Komissiyalar va gaz {#fees-and-gas}

Yozish tranzaksiyalari uchun tiplangan `FeePaymentIntent` va komissiya aktivining mablag‘li balansi kerak. Taira tarmog‘ida ommaviy kran sinov XOR tokenlarini beradi. Python SDK aniq komissiya smetasini olish uchun qat’iy belgilangan imzolanmagan foydali yukni Torii xizmatiga yuboradi, smeta to‘lovchini yoki foydali yukni almashtirib qo‘ymaganini tekshiradi va smetada ko‘rsatilgan niyatni imzolaydi. Komissiya tanlovini tranzaksiya metama’lumotlariga joylamang.

Yuqoridagi `submit()` yordamchisi komissiyani vakolatli hisob to‘laydigan, to‘lov cheklovlari ataylab bo‘sh qoldirilgan niyatdan boshlaydi. `quote_and_sign()` imzolashdan oldin ularni jonli smetadan to‘ldiradi:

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

Yozuvlarni yuborishdan oldin vakolatli hisobda komissiya aktivi yetarli ekaniga ishonch hosil qiling. Aktiv identifikatori har bir tarmoqda o‘ziga xos; Taira tarmog‘idagi XOR uchun u quyidagicha:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Jonli smeta `FEE_ASSET_DEFINITION` aktivida undirishini tekshiring; tranzaksiya bu aktivni metama’lumotlar orqali tanlamaydi.

Ilova metama’lumotlari ixtiyoriy va komissiyaga hech qanday ta’sir qilmaydi:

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

Komissiya niyatini ko‘rsatmasangiz, kutilmagan aktivdagi smetani qabul qilsangiz, smeta olingandan keyin foydali yukni o‘zgartirsangiz yoki mablag‘siz hisob bilan imzolasangiz, tranzaksiyani yuborish mumkin emas.

## Taira tarmog‘idan anonim o‘qish {#anonymous-taira-reads}

Quyidagi chaqiruvlar katalog chegarasi anonim o‘qishga ruxsat beradigan Taira marshrutlaridan foydalanadi:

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

Sahifada `total` faqat so‘rovda `include_total=True` belgilanganda bo‘ladi.

`/v1/time/status` va har bir `/v1/sumeragi/*` operator holat nusxasi holatni o‘zgartirmasa ham, aynan shu tarmoqqa bog‘langan operator imzosini talab qiladi. Tugun holatining anonim foydali yuki uchun `request_json("GET", "/status")` dan, konsensus yoki tugunning mahalliy soati diagnostikasi uchun esa quyidagi operator sozlamasidan foydalaning. Connect seansi holati alohida protokol marshruti bo‘lib, shu seansning boshqaruv tokenini talab qiladi.

## Ko‘rsatma tuzuvchilari {#instruction-builders}

SDK eng ko‘p ishlatiladigan ko‘rsatma guruhlari uchun tiplangan tuzuvchilarni taqdim etadi. Boshqa ko‘rsatmalarni CLI yoki boshqa SDK to‘plamidan [import qilish](#json-escape-hatch) mumkin. Quyidagi parchalar reyestrni o‘zgartiradigan tranzaksiya shablonlaridir. Ular ommaviy Taira sinov tarmog‘iga yuborilmagan, chunki buning uchun imzolovchi hisob kerak.

Mavjud bo‘lsa, tiplangan yordamchi funksiyalarni afzal ko‘ring: ular Python qiymatlarini normallashtiradi va noto‘g‘ri tuzilmalarda erta xato beradi. `Instruction.from_json` dan faqat Python yordamchi funksiyasi yo‘q ko‘rsatma varianti kerak bo‘lganda foydalaning.

| Ko‘rsatmalar guruhi | Python interfeysi |
| --- | --- |
| Ro‘yxatdan o‘tkazish | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` genezis va dastlabki sozlash vositalari uchun ajratilgan |
| Ro‘yxatdan chiqarish | `unregister_trigger` |
| Zarb qilish va yo‘q qilish | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| O‘tkazish | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Metama’lumotlar va nazorat | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Ruxsatlar | `grant_account_permission`, `revoke_account_permission` |
| RWA hayot sikli | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Repo va hisob-kitob kengaytmalari | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| O‘rnatilgan aktiv qulflari | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, shuningdek, mijozning `*_and_wait` yordamchi funksiyalari |
| Shartli eskrou | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, shuningdek, mijozning `*_and_wait` yordamchi funksiyalari |
| Shartnoma chaqiruvlari | `TransactionDraft.add_contract_call` |
| Rollar, NFT ro‘yxatdan o‘tkazish, parametrlar va boshqa variantlar | Kodlangan ko‘rsatma bilan `Instruction.from_json` |

Eskrou turidagi shartli to‘lovlar uchun [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md#python-asset-locks) sahifasiga qarang. Python tilida umumiy aktiv qulflari va shartli eskrou uchun yordamchi funksiyalar bor, savdo maydonchasi eskrousi uchun esa yo‘q.

### Domenlarni sozlash, so‘ng hisoblar va aktivlarni ro‘yxatdan o‘tkazish {#set-up-domains-then-register-accounts-and-assets}

Oddiy domen yaratish deklarativ taxallus rejalashtiruvchisi orqali amalga oshiriladi, shunda SNS ijarasi, ega vakolatlari, smeta himoyasi va domen holati birgalikda tekshiriladi. SDK yoki ro‘yxatga olish xizmatingiz bilan sirlarsiz `AliasSetupPlanRequestV1` niyatini yarating, keyin `iroha app alias setup plan` va `iroha app alias setup apply` buyruqlaridan foydalaning. Standart ijrochi genezisdan keyin `Instruction.register_domain` ni rad etadi.

Domenni sozlash rejasi yakunlangandan keyin domenga tegishli obyektlarni ro‘yxatdan o‘tkazing. Taira kabi umumiy tarmoqda sizga biriktirilgan domen va hisob nomlar fazosidan foydalaning.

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

Yangi ta’rif tranzaksiyaning vakolatli hisobiga tegishli bo‘ladi. `balance_scope_policy` qiymati `Global` yoki `DataspaceRestricted`. `mintable` ma’lumotlar modeli qabul qiladigan `Infinitely`, `Once`, `Not` yoki `Limited(n)` qiymatlarini oladi. Aniqligi cheklanmagan sonli aktiv uchun `scale` ni ko‘rsatmang.

### Aktivlarni zarb qilish, yo‘q qilish va o‘tkazish {#mint-burn-and-transfer-assets}

Bu chaqiruvlar mavjud aktiv identifikatoridan foydalanadi. Avval aktiv ta’rifini ro‘yxatdan o‘tkazing, so‘ngra aktiv egasi bo‘lgan hisob uchun aniq aktiv identifikatorini tuzing: `<definition-id>#<account-id>`; bitta ma’lumotlar makoni bilan cheklangan balans uchun undan keyin `#dataspace:<id>` qo‘shiladi.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Egalikni o‘tkazish {#transfer-ownership}

Egalikni o‘tkazish domen, aktiv ta’rifi yoki NFT kimning nazoratida bo‘lishini o‘zgartiradi. Tranzaksiyaning vakolatli hisobi sifatida joriy egadan foydalaning.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Metama’lumotlarni belgilash va o‘chirish {#set-and-remove-metadata}

Metama’lumot qiymatlari JSON formatiga serializatsiya qilinadigan bo‘lishi shart. `TransactionDraft` dan foydalanganda `TransactionConfig` dagi vakolatli hisob standart maqsadli hisob bo‘ladi.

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

Yuqori darajadagi qoralama yordamchisi standart holatda tranzaksiyaning vakolatli hisobini maqsad qilib oladi:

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

### Real dunyo aktivlari {#real-world-assets}

Standart ijrochi RWA ko‘rsatmalarini rad etadi, shuning uchun bu misollarga ijrochisi ularni qabul qiladigan tarmoq kerak. [Real dunyo aktivlari](/uz/blockchain/rwas.md) sahifasiga qarang.

RWA yordamchilari aktivga xos metama’lumotlar, kelib chiqish va nazoratchi siyosati uchun JSON formatiga serializatsiya qilinadigan foydali yuklardan foydalanadi. `register_rwa` `id` yoki `owner` ni qabul qilmaydi: `RwaId` identifikatorini bajarish muhiti yaratadi, tranzaksiyaning vakolatli hisobi esa dastlabki ega bo‘ladi.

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

Ro‘yxatdan o‘tkazish tranzaksiyasi yakunlangandan keyin yaratilgan identifikatorni topish uchun `FindRwas`, `/v1/rwas`, RWA hodisasi yoki eksplorer marshrutlari to‘plamidan foydalaning:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Keyingi amallar yaratilgan `hash$domain` identifikatoridan foydalanadi:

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

To‘liq o‘tkazmalar mavjud lotdagi `owned_by` qiymatini o‘zgartirishi mumkin. Qisman o‘tkazmalar va birlashtirishlar yangi hosila lotlarni yaratadi.

### Triggerlar {#triggers}

Bajariladigan qism boshqa ko‘rsatmalar ketma-ketligi bo‘lsa, triggerni ro‘yxatdan o‘tkazish yordamchilaridan foydalaning:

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

`Instruction.execute_trigger(trigger_id, args=...)` faqat chaqiruv bilan ishga tushadigan triggerni bajaradi. Vaqt va yakunlashdan oldingi triggerlar uchun reyestr uni rad etadi. Python tilida chaqiruv bilan ishga tushadigan triggerni ro‘yxatdan o‘tkazadigan yordamchi funksiya yo‘q, shuning uchun uni [triggerlar amaliy misolida](/uz/cookbook/triggers.md) ko‘rsatilganidek CLI bilan ro‘yxatdan o‘tkazing.

Torii xizmatida ro‘yxatdan o‘tgan triggerlarni sanab beradigan marshrut yo‘q. Tugun operatori tugallangan ishga tushirishlar tarixini [operator mijozi](#governance-runtime-and-admin-surfaces) bilan o‘qishi mumkin:

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` qiymati `Success` yoki `Failure` bo‘ladi. Ro‘yxatdan o‘tgan triggerlarni so‘rash uchun CLI yoki Rust SDK to‘plamidan foydalaning.

### Repo va hisob-kitob ko‘rsatmalari {#repo-and-settlement-instructions}

Repo va ikki tomonlama hisob-kitob yordamchilari sohaga xos ko‘rsatma variantlarini Norito foydali yuklarini qo‘lda tuzmasdan qo‘shadi:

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

Hisob-kitob identifikatori `<reference>$<account>` ko‘rinishida bo‘ladi; bunda hisob — hisob-kitob mablag‘ yechadigan hisoblardan biri. Yuborishdan oldin mablag‘i yechiladigan har bir boshqa hisob vakolatli hisobga aynan shu shartlar uchun `CanExecuteSettlement` ruxsatini berishi shart.

### JSON orqali zaxira yo‘l {#json-escape-hatch}

Python yordamchi funksiyasi mavjud bo‘lmasa, ko‘rsatmani boshqa vosita bilan tuzing va import qiling. `Instruction.from_json` CLI `--emit-instructions` bilan chiqaradigan kodlangan shaklni qabul qiladi: kodlangan ko‘rsatmaning Base64 ko‘rinishini o‘z ichiga olgan JSON satri. U `Grant`, `Register` yoki `SetParameter` uchun qo‘lda yozilgan JSON obyektini qabul qilmaydi.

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

`Instruction.from_norito_bytes` xuddi shu kodlangan ko‘rsatmani baytlar ko‘rinishida qabul qiladi. Ko‘rsatmalarni faqat ishonchli vositadan import qiling: kodlangan shakl uning nima qilishini ko‘rsatmaydi.

Tranzaksiya chegarasida tiplangan qoralama yo‘lini saqlab qoling: u aniq `NetworkId`, komissiya to‘lovi niyati va imzolashdan oldin smeta olish qoidasini saqlaydi. `TransactionBuilder` dan bevosita foydalanish xuddi shu qiymatlarni va qo‘shimcha ravishda jonli smetani alohida tekshirishni talab qiladi, shuning uchun u ilova kodi uchun qisqa yo‘l emas.

Yaratilgan yoki mazmuni yashirin ko‘rsatmalarni sinov ma’lumotlari sifatida saqlashdan oldin ularni JSON formatiga o‘girib, qaytarib tekshiring:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Tranzaksiya jarayonlari {#transaction-workflows}

Imzolashdan oldin bir nechta ko‘rsatma tuzadigan ilovalar uchun `TransactionDraft` dan foydalaning. Qoralama `ttl_ms`, `nonce` va metama’lumotlar kabi tranzaksiya darajasidagi sozlamalarni bir joyda saqlab, keyin bir marta imzolash imkonini beradi:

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

Ko‘rib chiqish, audit yoki hamyonga topshirish uchun deterministik manifestni eksport qiling:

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

Maqsadli yo‘lak talab qilsa, imzolashdan oldin yo‘lakning maxfiylik isbotini biriktiring:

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

## So‘rovlar {#queries}

To‘plamlar xom JSON lug‘atlari o‘rniga dataclass obyektlarini qaytaradi. Ularning har birida bir xil metodlar bor:

| Metod | Natija |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | bitta sahifa, `items` va `next_cursor` bilan |
| `iter(...)` | mos keladigan har bir qator, sahifama-sahifa |
| `rows(select=, aggregate=, ...)` | tanlangan yoki agregatlangan maydonli JSON obyektlarining bitta sahifasi |
| `count(filter)` | mos keladigan qatorlar soni |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

Mijozda `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` va `contract_events` to‘plamlari bor. `transactions` kabi tarix to‘plamlari eng yangisidan eng eskisiga qarab qat’iy tartibda bo‘ladi va `sort` hamda `include_total` ni rad etadi.

Torii so‘nggi nuqtasi uchun tiplangan o‘rovchi bo‘lmasa, umumiy so‘rov funksiyalaridan foydalaning:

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

Bitta hisobning o‘z to‘plamlari bor. Kanonik I105 hisob identifikatorini bering:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` aktivga ega hisoblarni sanab beradi.

## Hodisalar {#events}

`stream_events` har bir hodisa uchun `TransactionEvent`, `BlockEvent` yoki `ProofVerifiedEvent` kabi tiplangan yozuvni qaytaradi. Boshqa turlar `GenericEvent` sifatida keladi. SSE hodisasining nomi, identifikatori, qayta urinish ko‘rsatkichi va xom foydali yuki kerak bo‘lsa, `with_metadata=True` ni bering. Kanonik `/v1/events/sse` oqimi faqat jonli uzatiladi: u qayta o‘qish identifikatorlarini chiqarmaydi va qayta o‘qish jurnalini saqlamaydi, shuning uchun bu yordamchi funksiyalarda kursor yoki davom ettirish argumenti yo‘q. Qayta ulanish yangi obunani boshlaydi va orada bo‘shliq qolishi mumkin; reyestrning to‘liq tarixi kerak bo‘lsa, ma’lum balandlikdan boshlab `/v1/blocks/stream` dan foydalaning.

Filtrda `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` va `proof_envelope_hash` maydonlaridan foydalanish mumkin. Trigger hodisalari uchun filtr yo‘q. Bu misollar jonli hodisalarni kutadi, shuning uchun ularni oqim yoqilgan va faol bo‘lgan tugunda ishga tushiring.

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

## Kalitlar va manzillar {#keys-and-addresses}

SDK nativ kengaytmaga kompilyatsiya qilingan har bir imzo algoritmi uchun mahalliy imzolash yordamchilarini taqdim etadi. Bu yordamchilar Taira tarmog‘ini chaqirmaydi, lekin ularga nativ kengaytma kerak:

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

`generate_keypair()`, `derive_keypair_from_seed()` va `AccountAddress.from_account()` boshqa algoritm ko‘rsatilmasa, ML-DSA-65 (`ml-dsa`) dan foydalanadi. `draft.quote_and_sign()` va `draft.sign()` faqat Ed25519 kalitlarini qabul qiladi.

Wheel paketingiz nimalarni qo‘llab-quvvatlashini ko‘rish uchun `supported_crypto_algorithms()` dan foydalaning. Umumiy yordamchilar kanonik algoritm yorliqlaridan foydalanadi hamda Ed25519, secp256k1, ML-DSA, GOST, BLS va SM2 algoritmlari kompilyatsiya qilingan bo‘lsa, ular bilan ishlaydi:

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

### Xitoy SM kriptografiyasi {#chinese-sm-cryptography}

Python SDK umumiy SM2 yordamchilarini ham, SM2 uchun maxsus qulay yordamchilarni ham taqdim etadi. Maqsadli tarmoq kutadigan SM2 ajratuvchi identifikatorini tanlash uchun tugun imkoniyatlari e’lonidan foydalaning:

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

`crypto.sm.enabled` tugun o‘zining joriy siyosatida SM oilasidagi algoritmlarni qabul qilish-qilmasligini bildiradi. Xuddi shu e’londa SM xesh siyosati va tezlatish holati ham bor; bu SM2 uchun maxsus oqimlarni yoqish-yoqmaslikni hal qilishda foydali:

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

Autentifikatsiyalangan imkoniyatlar foydali yukini joylashtirilgan tugun uchun ishonchli manba deb hisoblang. SM2 bilan imzolangan tranzaksiyani faqat `crypto.sm.enabled` qiymati true bo‘lsa va e’lon qilingan imzolash siyosati bunga ruxsat bersa yuboring.

### GOST va postkvant kalitlar {#gost-and-post-quantum-keys}

GOST R 34.10-2012 parametr to‘plamlari va kvant kompyuterlariga bardoshli ML-DSA (`ml-dsa`) imzolari uchun umumiy kriptografiya API interfeysidan foydalaning. Imzolash, tekshirish va multihash eksportini bitta kalitlar jufti obyekti bajaradi:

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

GOST va kvant kompyuterlariga bardoshli imzo oqimlarini tugunning autentifikatsiyalangan, tiplangan imkoniyatlar e’loniga qarab yoqing:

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

Tugun sizga kerakli algoritmni e’lon qilmasa, kalitdan faqat mahalliy yoki oflayn ish jarayonlarida foydalaning. Shu algoritm bilan imzolangan tranzaksiyalarni bu tugunga yubormang.

## Konfiguratsiya asosida mijoz yaratish {#config-aware-client-creation}

Ilovangiz tugun sozlamalarini fayldan o‘qisa, lekin muhit yoki testga xos qiymatlar bilan ularni almashtirish kerak bo‘lsa, `resolve_torii_client_config` dan foydalaning:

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

## Obunalar {#subscriptions}

Obunani o‘qish funksiyalari va qoralama tuzuvchilari `iroha_python.ToriiClient` ishlatadigan umumiy Torii mijozidan meros olinadi. Holatni o‘zgartiradigan har bir so‘rov uning tanasiga bog‘langan kanonik hisob imzosi bilan qabul qilinadi va imzolanmagan qoralamani qaytaradi. Torii hech qachon maxfiy kalitni qabul qilmaydi va qoralamani siz uchun yubormaydi.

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

Reja yoki foydalanish qoralamasida aniq foydali yuk va imzolanadigan xabarni tegishli hisobning mahalliy hamyoniga bering, so‘ralgan amalni o‘sha yerda tekshiring, imzolangan tranzaksiyani yig‘ing va uni odatdagi tranzaksiya konveyeri orqali yuboring. Python SDK imzolanadigan xabar qaytgan foydali yukning kanonik xeshi ekanini tekshiradi, ammo imzolashdan oldin tranzaksiyani dekodlash va tasdiqlash uchun hamyon javobgar bo‘lib qoladi. Python SDK to‘plamida boshqa qoralamalarning `tx_instructions` qismini tranzaksiyaga qo‘shadigan yordamchi funksiya yo‘q.

## Connect protokoli {#connect-1}

Connect URI havolalarini mahalliy ravishda tuzing va tahlil qiling. Connect identifikatori SID-ni aniq `NetworkId`, ilovaning ochiq kaliti va nonce qiymatiga bog‘laydi:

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

Aynan shu dastlabki obyektni (preview) faqat maqsadli tugun Connect xizmatini taqdim etganda ro‘yxatdan o‘tkazing. Seans yaratilganda rollarga xos to‘rtta bearer token qaytariladi. Bitta seans holati marshruti boshqaruv tokenini talab qiladi; umumlashtirilgan holat esa operator marshrutidir.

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

Hamyon ML-KEM-768 shifrmatni joylangan `ConnectControlApprove` kadri bilan javob beradi. Avval hamyon imzosini tekshiring. Keyin seansning dastlabki obyektidagi (preview) maxfiy kalit bilan seans kalitlarini tiklang va xabarlarni holatni saqlaydigan seans yordamida shifrlang:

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

## Boshqaruv, bajarish muhiti va administrator interfeyslari {#governance-runtime-and-admin-surfaces}

Boshqaruv ma’lumotlarini o‘qish hisob autentifikatsiyasini talab qiladi. [Umumiy sozlash](#shared-setup) bo‘limidagi vakolatli hisob va kalitlar juftidan foydalanib, har bir yordamchi chaqiruvini Taira tarmog‘ining genezisdan hosil qilingan aniq `NetworkId` qiymatiga bog‘lang:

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

Operator o‘qishlari uchun alohida mijoz yarating. Ruxsat etilganlar ro‘yxatidagi operator kalitini bajarish vaqtida yuklang va uni Taira tarmog‘ining aniq `NetworkId` qiymatiga bog‘lang; bearer tokenlari va `x-api-token` bu imzoning o‘rnini bosmaydi:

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

Tarmoq o‘z bajarish muhitini SORA Parlamenti rejalashtiradigan o‘zgarishlar to‘plamlari orqali o‘zgartiradi. Mijoz bu operator so‘rovlarini o‘zining `OperatorSigningContext` bilan imzolaydi. Ro‘yxat va reliz chaqiruvlari hisobotlar qaytaradi. Taklif qilish, bekor qilish va attestatsiya chaqiruvlari faqat ko‘rsatmalar loyihasini tayyorlaydi: qaytarilgan `tx_instructions` ni alohida tranzaksiyada imzolang va yuboring.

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

Operator imzosi zanjirda hech qanday ruxsat bermaydi. Taklif yuboradigan hisobga `CanProposeRuntimeChangeSet` kerak. Tugun faqat o‘z relizi bajaradigan keyingi tanlovni tasdiqlaydi va buni faqat uning kaliti qo‘mita a’zosiga tegishli bo‘lgan paytda qiladi. Faollashtirish chaqiruvi yo‘q: ma’qullangan o‘zgarishlar to‘plamini tarmoqning o‘zi faollashtiradi. Oldindan ogohlantirish muddati, ma’qullovchi imzolar va faollashtirish qoidalari uchun [O‘zgarishlar to‘plamining bosqichlari](/uz/blockchain/governance.md#stages-of-a-change-set) bo‘limiga qarang.

## Holat, konsensus va tarmoq telemetriyasi {#status-consensus-and-network-telemetry}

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

## SoraFS, UAID va Kaigi yordamchi funksiyalari {#sorafs-uaid-and-kaigi-helpers}

Bu yordamchilar maqsad tugun tegishli SORA Nexus endpointlarini taqdim etganda mavjud bo‘ladi. Bo‘sh ro‘yxatlarni yaroqli javob deb qabul qiling: ochiq Taira namunaviy manifest yoki UAID uchun ma’lumotsiz ham marshrutni yoqqan bo‘lishi mumkin.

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

## Norito RPC va GPU yordamchi funksiyalari {#norito-rpc-and-gpu-helpers}

Sizda Norito baytlari tayyor bo‘lsa va ikkilik Torii so‘nggi nuqtasini chaqirish kerak bo‘lsa, `NoritoRpcClient` dan foydalaning. Misol uchun oldingi tranzaksiya shablonidan olingan imzolangan o‘ram kerak:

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

Backend mavjud bo‘lmasa, CUDA yordamchilari `None` qaytaradi, shuning uchun ilovalar zaxira variant sifatida skalyar implementatsiyalarga o‘tishi mumkin:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Hozirgi qamrov {#current-coverage}

Python SDK tarkibida quyidagilar uchun yordamchi funksiyalar bor:

- Torii orqali yuborish, holat, so‘rov va ma’muriy oqimlar
- keng tarqalgan ISI va sohaga xos kengaytmalar uchun tiplangan ko‘rsatma tuzuvchilari
- tranzaksiya qoralamalari, manifestlar, imzolash va imzolangan tranzaksiya o‘ramlari bilan ishlash jarayonlari
- jonli hodisa oqimlari va tiplangan filtrlar; to‘liq tarixni yakunlangan bloklar oqimlari beradi
- obunalarni o‘qish va imzolanmagan obuna qoralamalari
- maxfiy va tiplangan Kaigi qo‘ng‘iroqlarini tuzuvchilar; [Kaigi](/uz/guide/tutorials/kaigi.md) sahifasiga qarang
- hisob manzillari, barcha algoritmlar uchun imzolash yordamchilari, multihash formatiga o‘girish va qaytarish, SM2, GOST, ML-DSA, BLS va maxfiylik kalitlari bilan ishlash
- Connect URI havolalari, seanslari, kadrlari, shifrlash yordamchilari va registrni boshqarish
- tugun bu imkoniyatlarni taqdim etganda boshqaruv, bajarish muhitini yangilash, Sumeragi, tugun ma’muriyati, SoraFS, UAID va Kaigi so‘nggi nuqtalari uchun o‘rovchi funksiyalar

Unda Kagemusha oflayn naqd pul hamyoni, savdo maydonchasi eskrousi tuzuvchilari hamda Ed25519 dan boshqa kalit bilan smeta olib imzolaydigan yordamchi funksiya yo‘q.

## Asosiy repozitoriydagi ma’lumotnomalar {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Bu fayllar ish maydonining qat’iy belgilangan reviziyasidagi Python interfeysi uchun asosiy manba hisoblanadi.
