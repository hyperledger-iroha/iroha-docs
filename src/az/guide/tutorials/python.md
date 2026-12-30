---
translation_locale: az
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

`iroha-python` Python SDK-sıdır. Ondan reyestrin vəziyyətini oxumaq, tranzaksiyaları qurmaq və imzalamaq, yekunluğu gözləmək və hadisələri axınla oxumaq üçün istifadə edin. Bunun üçün Python 3.10 və ya daha yeni versiya lazımdır. Hər ikisinin eyni ötürmə formatından istifadə etməsi üçün onu qovşaqla eyni mənbə reviziyasından yığın.

[Sürətli başlanğıc](#quickstart) lokal şəbəkədə işləyir. Sonrakı nümunələr `https://taira.sora.org` ünvanındakı ictimai Taira şəbəkəsinə yönəlib. Marşrut yalnız oxumaq üçün ola və yenə də kanonik hesab imzası və ya məhz həmin şəbəkənin operator imzasını tələb edə bilər; belə nümunələr ayrıca qeyd olunub. Vəziyyəti dəyişən nümunələr tranzaksiya şablonlarıdır: onları göndərmək üçün Taira şəbəkəsində real səlahiyyətli hesab, şəxsi açar, tipləşdirilmiş komissiya ödənişi niyyəti, kifayət qədər test XOR və hədəf marşrutun tələb etdiyi autentifikasiya lazımdır.

Nümunələrdən bu ardıcıllıqla istifadə edin:

| Mərhələ | İctimai Taira-da icra edilirmi? | Nə lazımdır |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Anonim oxuma çağırışları | Bəli | Quraşdırılmış SDK wheel paketləri və şəbəkəyə giriş |
| Hesab və ya operator autentifikasiyası olan oxumalar | Yalnız öz qəbul edilmiş kimliyinizlə | Taira-nın dəqiq `NetworkId` dəyəri və uyğun hesab və ya operator açarı |
| Lokal imzalama və təlimat qurucuları | `submit()` çağırılana qədər şəbəkə çağırışı yoxdur | Nativ genişləndirmə və açar materialınız |
| Vəziyyəti dəyişən tranzaksiyalar və xidmət çağırışları | Yalnız balansı doldurulmuş öz hesabınızla | Səlahiyyətli hesab, şəxsi açar, Taira-nın dəqiq `NetworkId` dəyəri, tipləşdirilmiş komissiya niyyəti, komissiya aktivinin balansı və marşrut tokenləri |
| Connect kadr kodekləri, kriptoqrafiya və GPU köməkçiləri | Yalnız lokal | Nativ genişləndirmə; GPU köməkçiləri üçün CUDA dəstəkləyən hesablama modulu da lazımdır |

## Quraşdırma {#install}

Hər iki wheel paketini Iroha repozitoriyasının kök qovluğundan, qovşağınızın işlətdiyi reviziyada yığın. Nativ wheel üçün bərkidilmiş Rust alətlər dəsti lazımdır:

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

WebSockets ilə axın yayımı üçün `ws` əlavə dəsti ilə quraşdırılan `websocket-client` paketi də lazımdır. Nativ ixracların yükləndiyini yoxlayın:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Hesab konstruktorları, dəqiq I105 analizatorları, təlimat qurucuları, imzalama, kriptoqrafiya, nativ SoraFS köməkçiləri, GPU köməkçiləri və Connect kadr kodekləri nativ wheel paketini tələb edir. Hesabın yoxlanması bu buraxılışın bütün açar alqoritmlərini və tam çəkili çoximzalı siyasətləri qəbul edir; kənarlardakı boşluqları və düzgün qurulmamış açarları rədd edir. Nativ yoxlama yoxdursa, əməliyyat açıq xəta ilə dayanır. Ayrıca `iroha-torii-client` paketi nativ wheel paketi olmadan anonim HTTP sorğuları göndərə bilər, lakin onun hesab əməliyyatları üçün həmin paket yenə də lazımdır.

## Sürətli başlanğıc {#quickstart}

Bu proqram [Lokal şəbəkənin hazırlanması](/az/guide/tutorials/index.md#prepare-a-local-network) bölməsindəki dəyişənlərdən istifadə edir.

### Qoşulma {#connect}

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

`chain_discriminant` hesab ID-lərinin ünvan prefiksi kimi daşıdığı ədəddir. O, yaradılmış lokal şəbəkədə 753, Taira şəbəkəsində isə 369-dur.

### Oxuma {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Göndərmə və nəticənin yoxlanması {#submit-and-confirm}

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

`quote_and_sign` üçün HTTPS tələb olunur. Bu yerli HTTP şəbəkəsində `charge_limits` komissiyanı maksimum 1 XOR ilə məhdudlaşdırır. Bu limitlə əməliyyatı imzalamaq üçün `draft.sign` və Ed25519 məxfi açarından istifadə edin.

`submit_transaction_envelope_and_wait` tranzaksiya `Applied` olanda nəticə qaytarır. Göndərməzdən əvvəl heşi yadda saxlayın. Bağlantı kəsilərsə və ya gözləmə vaxtı aşılarsa, yeni tranzaksiya göndərmək əvəzinə statusu yenidən oxuyun:

```python
print(client.get_transaction_status(tx_hash))
```

### Hadisələrin axınla oxunması {#stream-events}

::: warning
Axın yalnız canlıdır. O, açılmazdan əvvəl baş vermiş hadisələri göndərmir, ona görə də tranzaksiyanı göndərməzdən əvvəl onu başqa icra axınında açın.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Xətaların emalı {#handle-errors}

| İstisna | Mənası |
| --- | --- |
| `ToriiError` | Torii sorğunu rədd edib. `status`, `code`, `message` və `reject_code` dəyərlərini oxuyun. |
| `ToriiQueryError`, `ListQueryError` | Kolleksiya sorğusu yanlışdır. |
| `TransactionStatusError` | Tranzaksiya rədd edilib və ya vaxtı bitib. `hash_hex` və `status` dəyərlərini oxuyun. |
| `SseStreamError` | Hadisə axını xəta ilə bitib. `code` və `dropped_messages` dəyərlərini oxuyun. |

İmzalanmış tranzaksiya göndərildikdən sonra yaranan xətanın `signed_transaction_hash_hex` atributu olur. Nəticəni tapmaq üçün ondan istifadə edin.

## Ümumi hazırlıq {#shared-setup}

Vəziyyəti dəyişən şablonlar üçün bu hazırlıqdan istifadə edin. Göndərməzdən əvvəl hər şərti dəyəri yerləşdirmənizə aid Taira səlahiyyətli hesabı, şəxsi açar, token və aktiv/hesab ID-ləri ilə əvəz edin.

`authority` tranzaksiyanı imzalayan hesabdır və `private_key` ona uyğun olmalıdır. Nümunələr hesab ID-sini açardan törədir. Tranzaksiyalar Taira şəbəkəsinin genezisindən törədilmiş dəqiq `NetworkId` dəyərinə bağlanır; zəncirin UUID dəyəri tranzaksiyanın kimliyi deyil, yerləşdirmənin etiketidir. Komissiyalar tətbiqin metaməlumatından asılı olmayaraq tipləşdirilmiş ödəniş niyyətindən və dəqiq cari komissiya təxminindən istifadə edir. Aşağıdakı şərti dəyərlər təsadüfən göndərilməsin deyə qəsdən etibarsız yazılıb.

Taira sıfırlandıqda şəbəkə ID-si dəyişir. Öz dəyərinizi şəbəkənin bildirdiyi dəyərlə və operatorun elanı ilə müqayisə edin:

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

`Instruction.*` çağırışları yalnız təlimat məzmunlarını qurur. SDK məhz `submit()` çağırışında cari komissiya təxminini alır, komissiyası təxmin edilmiş dəqiq məzmunu imzalayır, onu Torii-yə göndərir və statusu gözləyir.

## Komissiyalar və gas {#fees-and-gas}

Yazma tranzaksiyaları üçün tipləşdirilmiş `FeePaymentIntent` və komissiya aktivində kifayət qədər balans lazımdır. Taira-da ictimai faucet xidməti test XOR-u verir. Python SDK-sı dəqiq komissiya təxmini üçün sabit imzalanmamış məzmunu Torii-yə göndərir, təxminin ödəyəni və ya məzmunu əvəz etmədiyini yoxlayır və təxmin edilmiş niyyəti imzalayır. Komissiya seçimini tranzaksiya metaməlumatına yazmayın.

Yuxarıdakı `submit()` köməkçisi komissiyanı səlahiyyətli hesabın ödədiyi və xərc limitləri qəsdən boş qoyulmuş niyyətlə başlayır. `quote_and_sign()` imzalamadan əvvəl onları cari komissiya təxminindən doldurur:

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

Yazma əməliyyatları göndərməzdən əvvəl səlahiyyətli hesabda komissiya aktivinin kifayət qədər olduğuna əmin olun. Aktiv ID-si şəbəkəyə görə fərqlənir; Taira şəbəkəsindəki XOR budur:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Cari komissiya təxmininin `FEE_ASSET_DEFINITION` aktivi ilə hesablandığını yoxlayın; tranzaksiya həmin aktivi metaməlumat vasitəsilə seçmir.

Tətbiq metaməlumatı istəyə bağlıdır və komissiya baxımından heç bir mənası yoxdur:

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

Komissiya niyyətini göstərməsəniz, gözlənilməz aktiv üçün komissiya təxminini qəbul etsəniz, təxmindən sonra məzmunu dəyişsəniz və ya vəsaiti olmayan hesabla imzalasanız, tranzaksiya göndərilməməlidir.

## Taira-dan anonim oxuma {#anonymous-taira-reads}

Bu çağırışlar kataloq sərhədi anonim oxumalara icazə verən Taira marşrutlarından istifadə edir:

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

Səhifədə `total` yalnız sorğu `include_total=True` təyin etdikdə olur.

`/v1/time/status` və bütün `/v1/sumeragi/*` operator anlıq görüntüləri vəziyyəti dəyişməsə də, məhz həmin şəbəkə üçün operator imzası tələb edir. Qovşağın anonim status məzmunu üçün `request_json("GET", "/status")`, konsensus və ya qovşağın lokal saatının diaqnostikası üçün isə aşağıdakı operator hazırlığından istifadə edin. Connect sessiyasının statusu ayrıca protokol marşrutudur və həmin sessiyanın idarəetmə tokenini tələb edir.

## Təlimat qurucuları {#instruction-builders}

SDK ən çox işlədilən təlimat ailələri üçün tipləşdirilmiş qurucular təqdim edir. Digər təlimatları CLI-dən və ya başqa SDK-dan [idxal etmək](#json-escape-hatch) olar. Aşağıdakı kod parçaları reyestri dəyişən tranzaksiya şablonlarıdır. Onlar ictimai Taira test şəbəkəsinə göndərilməyib, çünki bunun üçün imzalayan hesab lazımdır.

Mövcud olduqda tipləşdirilmiş köməkçilərə üstünlük verin: onlar Python dəyərlərini normallaşdırır və yanlış strukturlarda erkən xəta verir. `Instruction.from_json` metodundan yalnız Python köməkçisi olmayan təlimat variantı lazım olduqda istifadə edin.

| Təlimat ailəsi | Python interfeysi |
| --- | --- |
| Qeydiyyat | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` genezis/ilkin qurma alətləri üçün ayrılıb |
| Qeydiyyatın ləğvi | `unregister_trigger` |
| Emissiya/məhvetmə | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Köçürmə | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Metaməlumat və nəzarət vasitələri | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| İcazələr | `grant_account_permission`, `revoke_account_permission` |
| RWA həyat dövrü | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Repo/hesablaşma əlavələri | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Daxili aktiv kilidləri | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, həmçinin müştərinin `*_and_wait` köməkçiləri |
| Şərti eskrou | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, həmçinin müştərinin `*_and_wait` köməkçiləri |
| Müqavilə çağırışları | `TransactionDraft.add_contract_call` |
| Rollar, NFT qeydiyyatı, parametrlər və digər variantlar | Kodlaşdırılmış təlimatla `Instruction.from_json` |

Eskrou tipli şərti ödənişlər üçün [Daxili aktiv eskrousu](/az/blockchain/escrow.md#python-asset-locks) səhifəsinə baxın. Python-da ümumi aktiv kilidləri və şərti eskrou üçün köməkçilər var, lakin ticarət meydançası eskrousu üçün köməkçi yoxdur.

### Əvvəlcə domenlərin qurulması, sonra hesabların və aktivlərin qeydiyyatı {#set-up-domains-then-register-accounts-and-assets}

SNS icarəsi, sahibin imkanları, qiymət qoruması və domenin vəziyyəti birlikdə yoxlansın deyə domenlər adətən deklarativ ləqəb planlaşdırıcısı vasitəsilə yaradılır. SDK və ya ilkin qoşulma xidmətinizlə gizli dəyərləri olmayan `AliasSetupPlanRequestV1` niyyətini yaradın, sonra `iroha app alias setup plan` və `iroha app alias setup apply` əmrlərindən istifadə edin. Standart icraçı genezisdən sonra `Instruction.register_domain` təlimatını rədd edir.

Domen hazırlığı planı təsdiqləndikdən sonra domenə məxsus obyektləri qeydiyyatdan keçirin. Taira kimi ortaq şəbəkədə sizə ayrılmış domendən və hesab ad məkanından istifadə edin.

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

Yeni tərifin sahibi tranzaksiyanın səlahiyyətli hesabıdır. `balance_scope_policy` dəyəri `Global` və ya `DataspaceRestricted` olur. `mintable` məlumat modelinin qəbul etdiyi `Infinitely`, `Once`, `Not` və ya `Limited(n)` dəyərlərini qəbul edir. Məhdudiyyətsiz ədədi aktiv üçün `scale` sahəsini yazmayın.

### Aktivlərin emissiyası, məhv edilməsi və köçürülməsi {#mint-burn-and-transfer-assets}

Bu çağırışlar mövcud aktiv ID-sindən istifadə edir. Əvvəlcə aktiv tərifini qeydiyyatdan keçirin, sonra aktivin sahibi olan hesab üçün konkret aktiv ID-sini qurun: `<definition-id>#<account-id>`; bir məlumat məkanı ilə məhdudlaşdırılmış balans üçün onun ardınca `#dataspace:<id>` yazılır.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Sahibliyin köçürülməsi {#transfer-ownership}

Sahibliyin köçürülməsi domenə, aktiv tərifinə və ya NFT-yə kimin nəzarət etdiyini dəyişir. Tranzaksiyanın səlahiyyətli hesabı kimi cari sahibdən istifadə edin.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Metaməlumatın təyin edilməsi və silinməsi {#set-and-remove-metadata}

Metaməlumat dəyərləri JSON formatında seriallaşdırıla bilməlidir. `TransactionDraft` istifadə etdikdə `TransactionConfig` daxilindəki səlahiyyətli hesab standart hədəf hesab olur.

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

Yüksək səviyyəli qaralama köməkçisi standart olaraq tranzaksiyanın səlahiyyətli hesabını hədəf götürür:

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

### Real dünya aktivləri {#real-world-assets}

Standart icraçı RWA təlimatlarını rədd edir, ona görə də bu nümunələr üçün icraçısı onları qəbul edən şəbəkə lazımdır. [Real dünya aktivləri](/az/blockchain/rwas.md) səhifəsinə baxın.

RWA köməkçiləri aktivə xas metaməlumat, mənşə və kontroller siyasəti üçün JSON formatında seriallaşdırıla bilən məzmunlardan istifadə edir. `register_rwa` nə `id`, nə də `owner` qəbul edir: `RwaId` dəyərini icra mühiti yaradır, tranzaksiyanın səlahiyyətli hesabı isə ilkin sahib olur.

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

Qeydiyyat tranzaksiyası təsdiqləndikdən sonra yaradılmış ID-ni tapmaq üçün `FindRwas`, `/v1/rwas`, RWA hadisəsi və ya eksplorer marşrutları dəstindən istifadə edin:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Sonrakı əməliyyatlar yaradılmış `hash$domain` ID-sindən istifadə edir:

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

Tam köçürmələr mövcud lotda `owned_by` dəyərini dəyişə bilər. Qismən köçürmələr və birləşdirmələr yaradılan törəmə lotlar əmələ gətirir.

### Triggerlər {#triggers}

İcra olunan məzmun başqa təlimatlar ardıcıllığıdırsa, triggerlərin qeydiyyatı köməkçilərindən istifadə edin:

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

`Instruction.execute_trigger(trigger_id, args=...)` yalnız çağırışla işləyən triggeri icra edir. Reyestr onu vaxt triggerləri və hər blokda işləyən triggerlər üçün rədd edir. Python-da çağırışla işləyən triggeri qeydiyyatdan keçirən köməkçi yoxdur, ona görə də onu [trigger nümunəsində](/az/cookbook/triggers.md) göstərildiyi kimi CLI ilə qeydiyyatdan keçirin.

Torii-də qeydiyyatdan keçmiş triggerləri sadalayan marşrut yoxdur. Qovşaq operatoru tamamlanmış icraların tarixçəsini [operator müştərisi](#governance-runtime-and-admin-surfaces) ilə oxuya bilər:

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` dəyəri `Success` və ya `Failure` olur. Qeydiyyatdan keçmiş triggerləri sorğulamaq üçün CLI və ya Rust SDK-dan istifadə edin.

### Repo və hesablaşma təlimatları {#repo-and-settlement-instructions}

Repo və ikitərəfli hesablaşma köməkçiləri Norito məzmunlarını əl ilə qurmadan sahəyə xas təlimat variantlarını əlavə edir:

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

Hesablaşma ID-si `<reference>$<account>` formasındadır; burada hesab hesablaşmanın vəsait silindiyi hesablardan biridir. Göndərməzdən əvvəl vəsait silinən digər hesabların hər biri məhz həmin şərtlər üçün səlahiyyətli hesaba `CanExecuteSettlement` icazəsi verməlidir.

### JSON ilə ehtiyat yol {#json-escape-hatch}

Python köməkçisi olmadıqda təlimatı başqa alətlə qurun və idxal edin. `Instruction.from_json` CLI-nin `--emit-instructions` ilə göstərdiyi kodlaşdırılmış formanı qəbul edir: kodlaşdırılmış təlimatın Base64 mətnini saxlayan JSON sətri. O, `Grant`, `Register` və ya `SetParameter` üçün əl ilə yazılmış JSON obyektini qəbul etmir.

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

`Instruction.from_norito_bytes` eyni kodlaşdırılmış təlimatı bayt şəklində qəbul edir. Təlimatları yalnız etibar etdiyiniz alətdən idxal edin: kodlaşdırılmış forma onun nə etdiyini göstərmir.

Tranzaksiya sərhədində tipləşdirilmiş qaralama yolunu saxlayın: o, dəqiq `NetworkId` dəyərini, komissiya ödənişi niyyətini və “imzadan əvvəl komissiya təxmini” invariantını qoruyur. `TransactionBuilder` sinfindən birbaşa istifadə eyni dəyərləri, üstəlik cari komissiya təxmininin açıq yoxlanmasını tələb edir, ona görə də bu, tətbiq kodu üçün qısa yol deyil.

Yaradılmış və ya qeyri-şəffaf təlimatları sınaq verilənləri kimi saxlamazdan əvvəl JSON-a çevirin və geri oxuyun:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Tranzaksiya iş axınları {#transaction-workflows}

İmzalamadan əvvəl bir neçə təlimat quran tətbiqlər üçün `TransactionDraft` istifadə edin. Qaralama `ttl_ms`, `nonce` və metaməlumat kimi tranzaksiya səviyyəli ayarları bir yerdə saxlamağa, sonra bir dəfə imzalamağa imkan verir:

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

Nəzərdən keçirmə, audit və ya pulqabına ötürmə üçün deterministik manifest ixrac edin:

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

Hədəf zolaq tələb edirsə, imzalamadan əvvəl zolağın məxfilik sübutunu əlavə edin:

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

## Sorğular {#queries}

Kolleksiyalar xam JSON lüğətləri əvəzinə dataclass obyektləri qaytarır. Onların hər birində eyni metodlar var:

| Metod | Nəticə |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | `items` və `next_cursor` olan bir səhifə |
| `iter(...)` | uyğun gələn bütün sətirlər, səhifə-səhifə |
| `rows(select=, aggregate=, ...)` | seçilmiş və ya aqreqasiya edilmiş sahələri olan JSON obyektlərinin bir səhifəsi |
| `count(filter)` | uyğun gələn sətirlərin sayı |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

Müştərinin kolleksiyaları bunlardır: `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` və `contract_events`. `transactions` kimi tarixçə kolleksiyalarının ən yenidən ən köhnəyə doğru sabit sırası var və onlar `sort` və `include_total` arqumentlərini rədd edir.

Torii son nöqtəsinin tipləşdirilmiş örtük funksiyası olmadıqda ümumi sorğu köməkçilərindən istifadə edin:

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

Bir hesabın öz kolleksiyaları var. Kanonik I105 hesab ID-sini ötürün:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` aktivə malik olan hesabları sadalayır.

## Hadisələr {#events}

`stream_events` hər hadisə üçün `TransactionEvent`, `BlockEvent` və ya `ProofVerifiedEvent` kimi tipləşdirilmiş qeyd qaytarır. Digər növlər `GenericEvent` kimi gəlir. SSE hadisəsinin adı, id dəyəri, təkrar cəhd göstərişi və xam məzmunu lazım olduqda `with_metadata=True` ötürün. Kanonik `/v1/events/sse` axını yalnız canlıdır: o, təkrar oxumaq üçün ID-lər göndərmir və təkrar oxunan jurnal saxlamır, ona görə də bu köməkçilərdə kursor və ya davam etdirmə arqumenti yoxdur. Yenidən qoşulma yeni abunə başladır və arada boşluq qala bilər; reyestrin tam tarixçəsi lazım olduqda `/v1/blocks/stream` axınını məlum hündürlükdən oxuyun.

Filtr `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` və `proof_envelope_hash` sahələrindən istifadə edə bilər. Trigger hadisələri üçün filtr yoxdur. Bu nümunələr canlı hadisələri gözləyir, ona görə də onları axını aktiv olan və hadisə göndərən qovşaqda işə salın.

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

## Açarlar və ünvanlar {#keys-and-addresses}

SDK nativ genişləndirməyə kompilyasiya edilmiş hər imza alqoritmi üçün lokal imzalama köməkçiləri təqdim edir. Bu köməkçilər Taira-ya müraciət etmir, lakin nativ genişləndirməni tələb edir:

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

Başqa alqoritm göstərməsəniz, `generate_keypair()`, `derive_keypair_from_seed()` və `AccountAddress.from_account()` ML-DSA-65 (`ml-dsa`) alqoritmindən istifadə edir. `draft.quote_and_sign()` və `draft.sign()` yalnız Ed25519 açarlarını qəbul edir.

Wheel paketinizin nəyi dəstəklədiyini görmək üçün `supported_crypto_algorithms()` istifadə edin. Ümumi köməkçilər kanonik alqoritm adlarından istifadə edir və Ed25519, secp256k1, ML-DSA, GOST, BLS və SM2 alqoritmləri kompilyasiyaya daxil edildikdə onlarla işləyir:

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

### Çin SM kriptoqrafiyası {#chinese-sm-cryptography}

Python SDK-sı həm ümumi SM2 köməkçilərini, həm də SM2 üçün xüsusi rahat köməkçiləri təqdim edir. Hədəf şəbəkənin gözlədiyi SM2 fərqləndirici identifikatorunu seçmək üçün qovşağın imkan elanından istifadə edin:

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

`crypto.sm.enabled` qovşağın cari siyasətində SM ailəsinin alqoritmlərini qəbul edib-etmədiyini bildirir. Eyni elanda SM heş siyasəti və sürətləndirmə statusu da var; bu, SM2-yə xas axınları aktivləşdirib-aktivləşdirməməyə qərar verəndə faydalıdır:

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

Autentifikasiya olunmuş imkan məzmununu yerləşdirilmiş qovşaq üçün mötəbər mənbə sayın. `crypto.sm.enabled` dəyəri true deyilsə və ya elan edilmiş imzalama siyasəti buna icazə vermirsə, SM2 ilə imzalanmış tranzaksiyanı göndərməyin.

### GOST və postkvant açarları {#gost-and-post-quantum-keys}

GOST R 34.10-2012 parametr dəstləri və ML-DSA (`ml-dsa`) postkvant imzaları üçün ümumi kriptoqrafiya API-sindən istifadə edin. Eyni açar cütü obyekti imzalamanı, yoxlamanı və multihash ixracını yerinə yetirir:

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

GOST və postkvant axınlarını qovşağın autentifikasiya olunmuş, tipləşdirilmiş imkan elanına əsasən aktivləşdirin:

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

Qovşaq sizə lazım olan alqoritmi elan etmirsə, açardan yalnız lokal və ya oflayn iş axınları üçün istifadə edin. Həmin alqoritmlə imzalanmış tranzaksiyaları bu qovşağa göndərməyin.

## Konfiqurasiya əsasında müştərinin yaradılması {#config-aware-client-creation}

Tətbiqiniz qovşaq ayarlarını fayldan oxuyur, lakin mühitə və ya testə xas əvəzləmələrə hələ də ehtiyac duyursa, `resolve_torii_client_config` istifadə edin:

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

## Abunələr {#subscriptions}

Abunə oxunuşları və qaralama qurucuları `iroha_python.ToriiClient` sinfinin istifadə etdiyi ortaq Torii müştərisindən miras alınır. Vəziyyəti dəyişən hər sorğu gövdəyə bağlanmış kanonik hesab imzası ilə qəbul edilir və imzalanmamış qaralama qaytarır. Torii heç vaxt şəxsi açar qəbul etmir və qaralamanı sizin yerinizə göndərmir.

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

Plan və ya istifadə qaralaması üçün dəqiq məzmunu və imzalanacaq mesajı müvafiq hesabın lokal pulqabısına verin, tələb olunan əməliyyatı orada yoxlayın, imzalanmış tranzaksiyanı yığın və adi tranzaksiya konveyeri ilə göndərin. Python SDK-sı imzalanacaq mesajın qaytarılan məzmunun kanonik heşi olduğunu yoxlayır, lakin imzalamazdan əvvəl tranzaksiyanı dekodlaşdırmaq və ona razılıq vermək yenə pulqabının məsuliyyətidir. Python SDK-sında digər qaralamaların `tx_instructions` dəyərini tranzaksiyaya əlavə edən köməkçi yoxdur.

## Connect {#connect-1}

Connect URI ünvanlarını lokal olaraq qurun və təhlil edin. Connect kimliyi SID-ni dəqiq `NetworkId` dəyərinə, tətbiqin açıq açarına və nonce dəyərinə bağlayır:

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

Məhz həmin sessiya önbaxışını yalnız hədəf qovşaq Connect təqdim etdikdə qeydiyyatdan keçirin. Sessiyanın yaradılması rollara xas dörd bearer tokeni qaytarır. Hər sessiyanın status marşrutu idarəetmə tokenini tələb edir; ümumi status isə operator marşrutudur.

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

Pulqabı ML-KEM-768 şifrəli mətnini daşıyan `ConnectControlApprove` kadrı ilə cavab verir. Əvvəlcə pulqabının imzasını yoxlayın. Sonra ilkin baxışın şəxsi açarı ilə sessiya açarlarını bərpa edin və mesajları vəziyyət saxlayan sessiya ilə şifrələyin:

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

## İdarəetmə, icra mühiti və inzibatçı interfeysləri {#governance-runtime-and-admin-surfaces}

İdarəetmə məlumatlarının oxunması hesabla autentifikasiya olunur. [Ümumi hazırlıq](#shared-setup) bölməsindəki səlahiyyətli hesab və açar cütü ilə hər köməkçi çağırışını Taira-nın genezisdən törədilmiş dəqiq `NetworkId` dəyərinə bağlayın:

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

Operator oxumaları üçün ayrıca müştəri yaradın. İcazə siyahısındakı operator açarını icra zamanı yükləyin və onu Taira-nın dəqiq `NetworkId` dəyərinə bağlayın; bearer tokenləri və `x-api-token` bu imzanı əvəz etmir:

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

Şəbəkə öz icra mühitini SORA Parlamentinin planlaşdırdığı dəyişiklik dəstləri vasitəsilə dəyişir. Müştəri bu operator sorğularını öz `OperatorSigningContext` konteksti ilə imzalayır. Siyahı və buraxılış çağırışları hesabatlar qaytarır. Təklif, ləğv və attestasiya çağırışları yalnız təlimat layihələri hazırlayır: qaytarılan `tx_instructions` təlimatlarını imzalayın və ayrıca əməliyyatda təqdim edin.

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

Operator imzası zəncirdə heç bir icazə vermir. Təklifi göndərən hesaba `CanProposeRuntimeChangeSet` icazəsi lazımdır. Qovşaq icra mühitinin yalnız öz buraxılışının icra etdiyi növbəti seçimi üçün attestasiya verir və bunu yalnız açarı komitə üzvü olduğu müddətdə edir. Aktivləşdirmə çağırışı yoxdur: təsdiqlənmiş dəyişikliklər dəstini şəbəkə özü aktivləşdirir. Bildiriş müddəti, təsdiq imzaları və aktivləşmə qaydaları üçün [Dəyişikliklər dəstinin mərhələləri](/az/blockchain/governance.md#stages-of-a-change-set) bölməsinə baxın.

## Status, konsensus və şəbəkə telemetriyası {#status-consensus-and-network-telemetry}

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

## SoraFS, UAID və Kaigi köməkçiləri {#sorafs-uaid-and-kaigi-helpers}

Bu köməkçilər hədəf qovşaq müvafiq SORA Nexus son nöqtələrini təqdim etdikdə əlçatandır. Boş siyahıları etibarlı cavab sayın: açıq Taira şəbəkəsində nümunə manifest və ya UAID üçün məlumat olmadan da marşrut aktiv ola bilər.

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

## Norito RPC və GPU köməkçiləri {#norito-rpc-and-gpu-helpers}

Əlinizdə artıq Norito baytları varsa və ikili Torii son nöqtəsini çağırmaq lazımdırsa, `NoritoRpcClient` sinfindən istifadə edin. Nümunə üçün əvvəlki tranzaksiya şablonundan alınmış imzalı zərf lazımdır:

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

Hesablama modulu mövcud olmadıqda CUDA köməkçiləri `None` qaytarır, ona görə də tətbiqlər ehtiyat variant kimi skalyar reallaşdırmalara keçə bilər:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Cari imkanlar {#current-coverage}

Python SDK-sında bunlar üçün köməkçilər var:

- Torii-yə göndərmə, status, sorğu və inzibati axınlar
- ümumi ISI və sahəyə xas əlavələr üçün tipləşdirilmiş təlimat qurucuları
- tranzaksiya qaralamaları, manifestlər, imzalama və imzalanmış tranzaksiya zərfləri ilə iş axınları
- canlı hadisə axınları və tipləşdirilmiş filtrlər; tam tarixçəni təsdiqlənmiş blokların axınları verir
- abunə oxunuşları və imzalanmamış abunə qaralamaları
- məxfi və tipləşdirilmiş Kaigi zənglərinin qurucuları; [Kaigi](/az/guide/tutorials/kaigi.md) səhifəsinə baxın
- hesab ünvanları, bütün alqoritmlər üzrə imzalama köməkçiləri, multihash çevrilmələri (hər iki istiqamətdə), SM2, GOST, ML-DSA, BLS və konfidensial açarlarla iş
- Connect URI, sessiyalar, kadrlar, şifrələmə köməkçiləri və reyestrin inzibatçılığı
- qovşaq bu imkanları təqdim etdikdə idarəetmə, icra mühiti yeniləməsi, Sumeragi, qovşağın inzibati idarəsi, SoraFS, UAID və Kaigi son nöqtələri üçün örtük funksiyaları

Orada Kagemusha oflayn nağd vəsait pulqabısı, ticarət meydançası eskrousu qurucuları, həmçinin Ed25519-dan başqa açarla komissiyanı təxmin edib imzalayan köməkçi yoxdur.

## Əsas repozitoriyaya istinadlar {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Bərkidilmiş iş sahəsi reviziyasında Python interfeysi üçün əsas mənbə həmin fayllardır.
