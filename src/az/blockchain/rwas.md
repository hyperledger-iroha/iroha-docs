---
translation_locale: az
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Real dünya aktivləri {#real-world-assets}

Real dünya aktivləri (RWA) sahibliyi və ya nəzarəti zəncirdə izlənilən zəncirdənkənar aktivləri modelləşdirir. Iroha-da RWA yaradılmış identifikatoru, sahib hesabı, miqdarı, biznes metaməlumatı, mənşəyi və istəyə bağlı həyat dövrü nəzarət ayarları olan, qeydiyyatdan keçmiş reyestr lotudur.

::: warning

Standart icraçı hər RWA təlimatını, o cümlədən genezis blokunda, rədd edir. Ondan istifadə edən şəbəkədə RWA məlumatını oxuya bilərsiniz, lakin sorğular heç nə qaytarmır, çünki heç kim lot qeydiyyatdan keçirə bilmir. RWA istifadə etmək üçün şəbəkə `RwaInstructionBox` qəbul edən [icraçı](/az/blockchain/permissions.md#runtime-validators) quraşdırmalıdır. Səhifənin qalan hissəsi təlimatların belə şəbəkədə nə etdiyini təsvir edir.

:::

Standart icraçısı olan şəbəkədə zəncirdənkənar aktivi təmsil etmək üçün bölünən miqdar olduqda [ədədi aktivdən](/az/blockchain/assets.md), tək əşya olduqda [NFT-dən](/az/blockchain/nfts.md), borc olduqda isə [istiqrazdan](/az/blockchain/financial-instruments.md#bonds) istifadə edin.

RWA ədədi aktiv balanslarından fərqlənir:

- ədədi aktiv hesabın saxladığı əvəzolunan balansdır
- NFT bir sahibi olan unikal zəncirdaxili qeyddir
- RWA biznes metaməlumatı, miqdar, bloklamalar, dondurmalar, geri ödəniş vəziyyəti, mənşə və kontroller siyasəti daşıya bilən lotdur

Reyestr yalnız əvəzolunan balansı deyil, konkret zəncirdənkənar lotu təmsil etməli olduqda RWA istifadə edin.

## RWA lotu {#rwa-lot}

RWA lotunun tərkibi belədir:

- `id`: `<hash>$<domain>` kimi göstərilən, yaradılmış kanonik RWA identifikatoru
- `owned_by`: hazırda lotun sahibi olan hesab
- `quantity`: lotun təmsil etdiyi, hazırda dövriyyədə olan miqdar
- `spec`: miqdarın spesifikasiyası, məsələn, onluq dəqiqlik
- `primary_reference`: əsas zəncirdənkənar qəbz, sertifikat, hesab-faktura və ya qeydiyyat istinadı
- `status`: istəyə bağlı biznes statusu mətni
- `metadata`: biznes konteksti və indeksləmə üçün istifadə olunan yığcam JSON sahələri
- `parents`: bu lotun törədildiyi mənbə lotlar
- `controls`: kontroller hesabları, kontroller rolları və aktivləşdirilmiş kontroller əməliyyatları
- `is_frozen` və `held_quantity`: icra mühitinin tətbiq etdiyi həyat dövrü vəziyyəti

Zəncirdəki məzmunu yığcam saxlayın. Böyük hüquqi sənədləri, yoxlama hesabatlarını və audit dəstlərini WSV-dən kənarda saxlayın, sonra RWA metaməlumatına daycest, URI, SoraFS yolu və ya manifest istinadı yazın.

## İdentifikatorlar {#identifiers}

`RegisterRwa` çağıranın seçdiyi `id` dəyərini və `owner` sahəsini qəbul etmir. Tranzaksiyanın səlahiyyətli hesabı ilkin `owned_by` hesabı olur, `RwaId` dəyərini isə hədəf domendə icra mühiti yaradır.

RWA ID-sinin mətn forması belədir:

```text
<generated-hash>$<domain>
```

Məsələn:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Tətbiqlər biznes identifikatorunu `primary_reference` və ya `metadata` sahəsində saxlamalı, sonra tranzaksiya təsdiqləndikdən sonra yaradılmış `RwaId` dəyərini `RwaEvent::Created`, `FindRwas`, `/v1/rwas` və ya eksplorer marşrutları vasitəsilə tapmalıdır.

## Həyat dövrü {#lifecycle}

Geniş yayılmış RWA iş axınları bunlardır:

| Əməliyyat | Davranış |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Domendə ID-si yaradılan lot yaradır; tranzaksiyanın səlahiyyətli hesabı `owned_by` olur. |
| `TransferRwa` | Miqdarı başqa hesaba köçürür. Tam köçürmə `owned_by` sahəsini dəyişə bilər. Qismən köçürmə ID-si yaradılan ayrıca törəmə lot yaradır. |
| `HoldRwa` | Miqdarı bloklayır. Konfiqurasiya edilmiş kontroller və `hold_enabled` tələb edir. |
| `ReleaseRwa` | Bloklanmış miqdarı blokdan çıxarır. Konfiqurasiya edilmiş kontroller və `hold_enabled` tələb edir. |
| `FreezeRwa` | Sahibin adi əməliyyatlarını dayandırır. Konfiqurasiya edilmiş kontroller və `freeze_enabled` tələb edir. |
| `UnfreezeRwa` | Sahibin adi əməliyyatlarını yenidən aktivləşdirir. Konfiqurasiya edilmiş kontroller və `freeze_enabled` tələb edir. |
| `RedeemRwa` | Miqdarı dövriyyədən həmişəlik çıxır. `redeem_enabled` doğru olduqda onu sahib və ya kontroller göndərə bilər. |
| `MergeRwas` | Domeni və spesifikasiyası eyni olan ana lotların miqdarlarını yaradılan törəmə lotda birləşdirir. Törəmə lotda nəzarət ayarları olmur. |
| `ForceTransferRwa` | Miqdarı kontroller axını ilə köçürür. Konfiqurasiya edilmiş kontroller və `force_transfer_enabled` tələb edir. |
| `SetRwaControls` | Lotun nəzarət siyasətini əvəz edir. Sahib və ya kontroller tələb olunur. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Lotun metaməlumatını yeniləyir. Sahib və ya kontroller tələb olunur; dondurulmuş lotlar üçün kontroller tələb olunur. |

Bloklanmış miqdar köçürülə, birləşdirilə, geri ödənilə və ya məcburi köçürülə bilməz. Lot dondurulduğu müddətdə onu yalnız kontroller köçürə, birləşdirə və ya geri ödəyə bilər.

`UnregisterRwa` təlimatı yoxdur. Təmsil olunan miqdar çatdırıldıqda, istehlak edildikdə, onun üzrə hesablaşma aparıldıqda və ya o, başqa şəkildə dövriyyədən çıxarıldıqda zəncirdənkənar lotu `RedeemRwa` ilə istifadədən çıxarın.

## Metaməlumat və nəzarət vasitələri {#metadata-and-controls}

Tətbiqlərə lotu tanımaqda və yoxlamaqda kömək edən yığcam faktlar üçün metaməlumatdan istifadə edin:

- aktiv sinfi, emitent, kastodian və ya qeydiyyat istinadı
- anbar, seyf, ISIN, hesab-faktura və ya sertifikat identifikatorları
- attestasiyaların və hüquqi sənədlərin məzmun heşləri
- daha böyük dəlil dəstləri üçün SoraFS yolları və ya manifest istinadları
- zəncirdənkənar xidmətlərin istifadə etdiyi ödəniş tarixi, yurisdiksiya və ya uyğunluq teqləri

`RwaControlPolicy` bu sahələrə malikdir:

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

Kontroller hesablar və rollar yalnız müvafiq məntiqi bayraqların aktivləşdirdiyi əməliyyatları yerinə yetirə bilər. Siyasətdə köçürmə üçün icazə siyahısı yoxdur.

## Sorğular, hadisələr və API {#queries-events-and-apis}

Qeydiyyatdan keçmiş RWA lotlarının siyahısını almaq üçün [`FindRwas`](/az/reference/queries.md#assets-nfts-and-rwas) istifadə edin. Canlı yeniləmələrə ehtiyacı olan tətbiqlər yaratma, sahib dəyişikliyi, bölmə, birləşdirmə, geri ödəniş, dondurma, dondurmanın ləğvi, bloklama, blokdan çıxarma, məcburi köçürmə, nəzarət ayarlarının dəyişməsi və metaməlumat hadisələri üçün [`Rwa` məlumat hadisələrinə](/az/blockchain/filters.md#data-event-filters) abunə ola bilər.

Torii `/v1/rwas` və `/v1/rwas/query` kimi zəncir vəziyyəti marşrutlarını, həmin marşrut ailəsi aktiv olduqda isə `/v1/explorer/rwas` və `/v1/explorer/rwas/{rwa_id}` kimi eksplorer marşrutlarını da təqdim edir. Yaradılan müştərilər qovşağın qaytardığı cavabın dəqiq quruluşu üçün cari [`/openapi.json`](/az/reference/torii-endpoints.md#common-endpoints) sənədinə üstünlük verməlidir.

### Taira-da sınayın {#try-it-on-taira}

İctimai Taira-da hazırda qeydiyyatdan keçmiş RWA lotlarının olub-olmadığını yoxlayın:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Taira-nın cari OpenAPI sənədində göstərilən RWA marşrutlarının siyahısını alın:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Şəbəkədə lot olmadıqda `items` çıxışının boş olması gözləniləndir. Qeydiyyat, köçürmə, bloklama, dondurma və geri ödəniş imzalanmış tranzaksiyalardır.

## Sınayın {#try-it}

Aşağıdakı nümunələr [Ümumi hazırlıq](/az/guide/tutorials/python.md#shared-setup) bölməsindəki Python SDK interfeyslərindən istifadə edir. Tranzaksiya göndərməzdən əvvəl hesab ID-lərini, şəxsi açarları və yaradılmış lot ID-lərini öz şəbəkənizin dəyərləri ilə əvəz edin. Reyestri dəyişən nümunələr yalnız icraçısı RWA təlimatlarını qəbul edən şəbəkədə işləyir.

Onlar iki ortaq köməkçidən istifadə edir. `NETWORK_ID` və `CHAIN_DISCRIMINANT` şəbəkənizi göstərir, `authority_fee_payment` isə komissiyanı imzalayan hesaba ödətdirir:

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### RWA API marşrutlarının tapılması {#discover-rwa-api-routes}

Yalnız oxuyan bu nümunə işləyən Torii qovşağından tətbiqlərə yönəlmiş hansı RWA marşrutlarının aktiv olduğunu soruşur:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

Siyahı boşdursa, qovşaq yenə də digər Torii API vasitəsilə RWA təlimatlarını və sorğularını dəstəkləyə bilər, lakin istəyə bağlı JSON marşrut ailəsini təqdim etmir.

### Anbar qəbzinin qeydiyyatı {#register-a-warehouse-receipt}

Bir biznes əməliyyatı bir imzalanmış tranzaksiya olmalıdırsa, qaralamadan istifadə edin. Biznes qəbzinin nömrəsi `primary_reference` sahəsinə yazılır; reyestr ID-si tranzaksiya təsdiqləndikdən sonra yaradılır.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

Tranzaksiya təsdiqləndikdən sonra yaradılmış RWA ID-sini tapmaq üçün hesabın sahib olduğu lotların siyahısını çıxarın:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Eksplorer marşrutlarını aktivləşdirən qovşaqlar işgüzar istinadı da qaytara bilər:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Yoxlamanı təsdiqləmək və haqları bölüşdürmək {#verify-an-inspection-and-split-fees}

Yeni qəbzdən və araşdırıcısı aktiv olan qovşaqdan istifadə edin. Alice bir əməliyyatda müəllifə iki, vasitəçiyə isə bir vahid `ROSE_ASSET` ödəyir, sonra partiyanın bütün 100 vahidini Bob-a ötürür. Şəbəkə haqları üçün ayrıca vəsait ayırın.

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

Bu nümunə müfəttişin işini modelləşdirir. Həqiqi təhvil zamanı hesabatı və imzalanmış bəyanatı zəncirdən kənarda saxlayın və müfəttişin açıq açarını müstəqil kanaldan alın. Müştəri imzanı yoxlayır. Reyestrdə bəyanatın həş dəyəri qeyd olunur.

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

`Applied` nəticəsindən sonra sahibini, həş dəyərini və əməliyyat üzrə hər iki mədaxili yoxlayın. Vaxt bitərsə, yenidən cəhd etməzdən əvvəl göstərilən həşlə axtarış aparın.

### Müvəqqəti bloklama ilə köçürmə {#transfer-with-a-temporary-hold}

Zəncirin qaytardığı, yaradılmış RWA ID-sindən istifadə edin. Bu nümunədə `alice` hesabının sahib olduğu və həm də `hold_enabled` ilə kontroller kimi konfiqurasiya edildiyi fərz olunur.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

Zəncirdənkənar proses uğurla başa çatdıqdan sonra `ReleaseRwa` göndərin:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Nəzarət vasitələrinin və audit metaməlumatının əlavə edilməsi {#add-controls-and-audit-metadata}

Nəzarət ayarları və metaməlumat ayrıdır. Kontroller siyasəti üçün nəzarət ayarlarından, tətbiqlərin və ya auditorların göstərməli olduğu faktlar üçün isə metaməlumatdan istifadə edin:

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### Miqdarın geri ödənilməsi və ya dövriyyədən çıxarılması {#redeem-or-retire-quantity}

Təmsil olunan zəncirdənkənar aktiv çatdırıldıqdan, sərf edildikdən, istifadədən çıxarıldıqdan və ya başqa yolla dövriyyədən çıxdıqdan sonra `RedeemRwa` göndərin. Bu, göndərilən miqdarı lotdan həmişəlik çıxır. Lotda `redeem_enabled` aktiv olmalıdır. İmzalayan sahib və ya kontroller olmalıdır.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Uyğunluq yoxlaması zamanı dondurma {#freeze-during-compliance-review}

Zəncirdənkənar yoxlama sahibin adi əməliyyatlarını dayandırmalı olduqda `FreezeRwa` göndərin. İmzalayan kontroller olmalıdır. Lotda `freeze_enabled` aktiv olmalıdır.

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

Yoxlama uğurla başa çatdıqdan sonra `UnfreezeRwa` göndərin:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### Hesab-faktura üzrə debitor borcu {#invoice-receivable}

Hesab-faktura nömrəsini `primary_reference` sahəsində və metaməlumatda saxlayaraq hesab-fakturanı RWA lotu kimi təmsil edin. Qeydiyyatdan sonra köçürmə və geri ödəniş üçün yaradılmış ID-dən istifadə edin.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

Debitor borcu maliyyələşdirildikdə və ya ödənildikdə yaradılmış hesab-faktura lotunun ID-sindən istifadə edin:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Zəncirdənkənar hesablaşmadan sonra təmsil olunan məbləği geri ödəyin:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Karbon kreditinin dövriyyədən çıxarılması {#carbon-credit-retirement}

İstifadə edilmiş karbon kreditlərini dövriyyədən çıxarmaq üçün `RedeemRwa` göndərin. Zəncirdənkənar sertifikatı və ya qeydiyyat sübutunu metaməlumatda saxlayın:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### İki lotun birləşdirilməsi {#merge-two-lots}

İki zəncirdənkənar mövqe birləşdirildikdə lotları birləşdirin. Ana lotlar eyni domendə olmalı və eyni miqdar spesifikasiyasından istifadə etməlidir. Törəmə lotun ID-sini icra mühiti yaradır.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

Tam Python tranzaksiya nümunəsi üçün [Real dünya aktivləri](/az/guide/tutorials/python.md#real-world-assets) bölməsinə baxın.

## Əlaqəli sənədlər {#related-docs}

- [Aktivlər](/az/blockchain/assets.md)
- [Metaməlumat](/az/blockchain/metadata.md)
- [Iroha xüsusi təlimatları](/az/blockchain/instructions.md)
- [Sorğular](/az/reference/queries.md#assets-nfts-and-rwas)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md#app-and-sora-route-families)
