---
translation_locale: uz
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Real dunyo aktivlari {#real-world-assets}

Real dunyo aktivlari (RWA) egaligi yoki nazorati zanjirda yuritiladigan zanjirdan tashqari aktivlarni modellashtiradi. Iroha tizimida RWA — yaratilgan identifikatori, egasi bo‘lgan hisob, miqdori, biznes metama’lumotlari, kelib chiqish ma’lumotlari va ixtiyoriy hayot sikli nazorati bo‘lgan, ro‘yxatdan o‘tkazilgan reyestr loti.

::: warning

Standart ijrochi har bir RWA ko‘rsatmasini, jumladan, genezis blokida ham rad etadi. Undan foydalanadigan tarmoqda RWA ma’lumotlarini o‘qish mumkin, lekin so‘rovlar hech narsa qaytarmaydi, chunki hech kim lotni ro‘yxatdan o‘tkaza olmaydi. RWA dan foydalanish uchun tarmoq `RwaInstructionBox` ni qabul qiladigan [ijrochini](/uz/blockchain/permissions.md#runtime-validators) o‘rnatishi kerak. Sahifaning qolgan qismida ko‘rsatmalar shunday tarmoqda nima qilishi tavsiflanadi.

:::

Standart ijrochili tarmoqda zanjirdan tashqaridagi aktivni ifodalash uchun bo‘linadigan miqdorga [sonli aktivdan](/uz/blockchain/assets.md), yakka buyumga [NFT tokenidan](/uz/blockchain/nfts.md), qarzga esa [obligatsiyadan](/uz/blockchain/financial-instruments.md#bonds) foydalaning.

RWA sonli aktiv balanslaridan farq qiladi:

- sonli aktiv — hisobda turadigan o‘zaro almashtiriladigan balans
- NFT — yagona egasi bo‘lgan noyob zanjir yozuvi
- RWA — biznes metama’lumotlari, miqdor, ushlab turish, muzlatish, so‘ndirish holati, kelib chiqish ma’lumotlari va nazoratchi siyosatiga ega bo‘lishi mumkin bo‘lgan lot

Reyestr faqat o‘zaro almashtiriladigan balansni emas, balki zanjirdan tashqaridagi muayyan lotni ifodalashi kerak bo‘lganda RWA-dan foydalaning.

## RWA loti {#rwa-lot}

RWA loti quyidagilarni o‘z ichiga oladi:

- `id`: `<hash>$<domain>` shaklida ko‘rsatiladigan, yaratilgan kanonik RWA identifikatori
- `owned_by`: hozir lotga egalik qiladigan hisob
- `quantity`: lot ifodalaydigan, muomalada qolgan miqdor
- `spec`: miqdor spetsifikatsiyasi, masalan, o‘nli kasr aniqligi
- `primary_reference`: zanjirdan tashqaridagi asosiy kvitansiya, sertifikat, hisob-faktura yoki registr havolasi
- `status`: biznes holatining ixtiyoriy matni
- `metadata`: biznes konteksti va indekslash uchun ishlatiladigan ixcham JSON maydonlari
- `parents`: bu lot hosil qilingan manba lotlar
- `controls`: nazoratchi hisoblar, nazoratchi rollar va nazoratchi uchun yoqilgan amallar
- `is_frozen` va `held_quantity`: bajarish muhiti amal qilinishini ta’minlaydigan hayot sikli holati

Zanjirdagi foydali yukni ixcham saqlang. Katta huquqiy hujjatlar, tekshiruv hisobotlari va audit to‘plamlarini WSV tashqarisida saqlang, so‘ngra RWA metama’lumotlariga dayjest, URI, SoraFS yo‘li yoki manifest havolasini qo‘ying.

## Identifikatorlar {#identifiers}

`RegisterRwa` chaqiruvchi tanlagan `id` ni ham, `owner` maydonini ham qabul qilmaydi. Tranzaksiyaning vakolatli hisobi dastlabki `owned_by` hisobiga aylanadi, bajarish muhiti esa maqsadli domenda `RwaId` ni yaratadi.

RWA identifikatorining matn shakli:

```text
<generated-hash>$<domain>
```

Masalan:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Ilovalar o‘z biznes identifikatorini `primary_reference` yoki `metadata` da saqlashi, tranzaksiya yakunlangach esa yaratilgan `RwaId` ni `RwaEvent::Created`, `FindRwas`, `/v1/rwas` yoki eksplorer marshrutlari to‘plamidan aniqlashi kerak.

## Hayot sikli {#lifecycle}

Keng tarqalgan RWA ish jarayonlari:

| Amal | Xatti-harakati |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Domenda identifikatori avtomatik yaratiladigan lot ochadi; tranzaksiyaning vakolatli hisobi `owned_by` bo‘ladi. |
| `TransferRwa` | Miqdorni boshqa hisobga ko‘chiradi. To‘liq o‘tkazma `owned_by` ni o‘zgartirishi mumkin. Qisman o‘tkazma identifikatori avtomatik yaratiladigan alohida hosila lotni hosil qiladi. |
| `HoldRwa` | Miqdorni band qiladi. Sozlangan nazoratchi va `hold_enabled` ni talab qiladi. |
| `ReleaseRwa` | Miqdorni ushlab turishni bekor qiladi. Sozlangan nazoratchi va `hold_enabled` ni talab qiladi. |
| `FreezeRwa` | Eganing oddiy amallarini bloklaydi. Sozlangan nazoratchi va `freeze_enabled` ni talab qiladi. |
| `UnfreezeRwa` | Eganing oddiy amallarini qayta yoqadi. Sozlangan nazoratchi va `freeze_enabled` ni talab qiladi. |
| `RedeemRwa` | Miqdorni muomaladan butunlay chiqaradi. `redeem_enabled` rost bo‘lganda uni ega yoki nazoratchi yuborishi mumkin. |
| `MergeRwas` | Bir xil domen va spetsifikatsiyaga ega ota lotlardagi miqdorlarni yangi yaratiladigan hosila lotga birlashtiradi. Hosila lotda nazorat sozlamalari bo‘lmaydi. |
| `ForceTransferRwa` | Miqdorni nazoratchi jarayoni orqali ko‘chiradi. Sozlangan nazoratchi va `force_transfer_enabled` ni talab qiladi. |
| `SetRwaControls` | Lotni nazorat qilish siyosatini almashtiradi. Ega yoki nazoratchini talab qiladi. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Lot metama’lumotlarini yangilaydi. Ega yoki nazoratchini talab qiladi; muzlatilgan lotlar uchun nazoratchi kerak. |

Ushlab turilgan miqdorni o‘tkazish, birlashtirish, qaytarib olish yoki majburan o‘tkazish mumkin emas. Lot muzlatilgan paytda uni faqat nazoratchi o‘tkazishi, birlashtirishi yoki qaytarib olishi mumkin.

`UnregisterRwa` ko‘rsatmasi mavjud emas. Ifodalangan miqdor yetkazib berilganda, iste’mol qilinganda, hisob-kitob qilinganda yoki boshqa tarzda muomaladan chiqarilganda, zanjirdan tashqaridagi lotni `RedeemRwa` bilan muomaladan chiqaring.

## Metama’lumotlar va nazorat {#metadata-and-controls}

Metama’lumotlardan ilovalarga lotni aniqlash va tekshirishga yordam beradigan ixcham faktlar uchun foydalaning:

- aktiv sinfi, emitent, kastodian yoki registr havolasi
- ombor, saqlash xonasi, ISIN, hisob-faktura yoki sertifikat identifikatorlari
- tasdiqnomalar va huquqiy hujjatlar mazmunining xeshlari
- kattaroq dalillar to‘plamlari uchun SoraFS yo‘llari yoki manifest havolalari
- zanjirdan tashqari xizmatlar ishlatadigan so‘ndirish sanasi, yurisdiksiya yoki muvofiqlik belgilari

`RwaControlPolicy` quyidagi maydonlarga ega:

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

Nazoratchi hisoblar va rollar faqat tegishli mantiqiy bayroqlar yoqib qo‘ygan amallarni bajarishi mumkin. Siyosatda o‘tkazma uchun ruxsat etilganlar ro‘yxati yo‘q.

## So‘rovlar, hodisalar va API {#queries-events-and-apis}

Ro‘yxatdan o‘tgan RWA lotlari ro‘yxatini olish uchun [`FindRwas`](/uz/reference/queries.md#assets-nfts-and-rwas) dan foydalaning. Jonli yangilanishlar kerak bo‘lgan ilovalar yaratish, ega o‘zgarishi, bo‘linish, birlashtirish, so‘ndirish, muzlatish, muzlatishni bekor qilish, ushlab turish, bo‘shatish, majburiy o‘tkazish, nazorat vositalari o‘zgarishi va metama’lumotlar hodisalari uchun [`Rwa` ma’lumot hodisalariga](/uz/blockchain/filters.md#data-event-filters) obuna bo‘lishi mumkin.

Torii `/v1/rwas` va `/v1/rwas/query` kabi zanjir holati marshrutlarini, tegishli marshrutlar oilasi yoqilgan bo‘lsa, `/v1/explorer/rwas` va `/v1/explorer/rwas/{rwa_id}` kabi eksplorer marshrutlarini ham taqdim etadi. Generatsiya qilingan mijozlar muayyan tugun taqdim etadigan javobning aniq tuzilishini bilish uchun jonli [`/openapi.json`](/uz/reference/torii-endpoints.md#common-endpoints) hujjatiga tayanishi kerak.

### Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Ommaviy Taira tarmog‘ida hozir ro‘yxatdan o‘tgan RWA lotlari bor-yo‘qligini tekshiring:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Jonli Taira OpenAPI hujjati taqdim etadigan RWA marshrutlarini chiqaring:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Tarmoqda lotlar bo‘lmaganda `items` natijasining bo‘sh bo‘lishi normal holat. Ro‘yxatdan o‘tkazish, o‘tkazish, ushlab turish, muzlatish va qaytarib olish — imzolangan tranzaksiyalar.

## Sinab ko‘rish {#try-it}

Quyidagi misollar [Umumiy sozlash](/uz/guide/tutorials/python.md#shared-setup) bo‘limidagi Python SDK interfeyslaridan foydalanadi. Tranzaksiya yuborishdan oldin hisob identifikatorlari, maxfiy kalitlar va yaratilgan lot identifikatorlarini o‘z tarmog‘ingizdagi qiymatlar bilan almashtiring. Reyestrni o‘zgartiradigan misollar faqat ijrochisi RWA ko‘rsatmalarini qabul qiladigan tarmoqda ishlaydi.

Ular ikkita yordamchidan birga foydalanadi. `NETWORK_ID` va `CHAIN_DISCRIMINANT` tarmog‘ingizni aniqlaydi, `authority_fee_payment` esa komissiyani imzolovchi hisobga to‘latadi:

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

### RWA API marshrutlarini aniqlash {#discover-rwa-api-routes}

Bu faqat o‘qiydigan misol ishlab turgan Torii tugunidan ilovalarga mo‘ljallangan qaysi RWA marshrutlari yoqilganini so‘raydi:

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

Ro‘yxat bo‘sh bo‘lsa ham, tugun boshqa Torii API orqali RWA ko‘rsatmalari va so‘rovlarini qo‘llab-quvvatlashi mumkin, lekin u ixtiyoriy JSON marshrutlar oilasini taqdim etmayapti.

### Ombor kvitansiyasini ro‘yxatdan o‘tkazish {#register-a-warehouse-receipt}

Bitta biznes amali bitta imzolangan tranzaksiyaga aylanishi kerak bo‘lganda qoralamadan foydalaning. Biznes kvitansiyasining raqami `primary_reference` ga yoziladi; reyestr identifikatori tranzaksiya yakunlangandan keyin yaratiladi.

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

Tranzaksiya yakunlangach, yaratilgan RWA identifikatorini topish uchun hisobga tegishli lotlar ro‘yxatini chiqaring:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Eksplorer marshrutlarini yoqqan tugunlar biznes havolasini ham qaytarishi mumkin:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Tekshiruvni tasdiqlash va to‘lovlarni taqsimlash {#verify-an-inspection-and-split-fees}

Yangi kvitansiya va kuzatuvchisi yoqilgan tugundan foydalaning. Alice bitta tranzaksiyada muallifga ikki, vositachiga bir birlik `ROSE_ASSET` to‘laydi, so‘ng tovar partiyasining barcha 100 birligini Bobga o‘tkazadi. Tarmoq haqi uchun alohida mablag‘ ajrating.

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

Misol inspektorning ishini namoyish etadi. Haqiqiy topshirishda hisobot va imzolangan bayonotni zanjirdan tashqarida saqlang hamda inspektorning ochiq kalitini mustaqil manbadan oling. Mijoz imzoni tekshiradi. Reyestrda bayonotning xeshi qayd etiladi.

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

`Applied` holatidan keyin egani, xeshni va shu tranzaksiyadagi ikkala tushumni tekshiring. Vaqt tugasa, qayta urinishdan oldin ko‘rsatilgan xesh orqali qidiring.

### Vaqtincha ushlab turish bilan o‘tkazish {#transfer-with-a-temporary-hold}

Zanjir qaytargan, yaratilgan RWA identifikatoridan foydalaning. Bu misolda `alice` ega bo‘lib, `hold_enabled` yoqilgan holda nazoratchi sifatida ham sozlangan deb olinadi.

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

Zanjirdan tashqari jarayon muvaffaqiyatli tugagach, `ReleaseRwa` ni yuboring:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Nazorat va audit metama’lumotlarini qo‘shish {#add-controls-and-audit-metadata}

Nazorat vositalari va metama’lumotlar bir-biridan alohida. Nazorat vositalaridan nazoratchi siyosati uchun, metama’lumotlardan esa ilovalar yoki auditorlar ko‘rsatishi kerak bo‘lgan faktlar uchun foydalaning:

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

### Miqdorni muomaladan chiqarish {#redeem-or-retire-quantity}

Lot ifodalaydigan zanjirdan tashqari aktiv yetkazib berilgan, iste’mol qilingan, foydalanishdan chiqarilgan yoki muomaladan boshqacha tarzda olib tashlangandan keyin `RedeemRwa` ni yuboring. Bu yuborilgan miqdorni lotdan butunlay ayiradi. Lotda `redeem_enabled` yoqilgan bo‘lishi shart. Imzolovchi ega yoki nazoratchi bo‘lishi shart.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Muvofiqlik tekshiruvi paytida muzlatish {#freeze-during-compliance-review}

Zanjirdan tashqari tekshiruv eganing oddiy amallarini bloklashi kerak bo‘lganda `FreezeRwa` ni yuboring. Imzolovchi nazoratchi bo‘lishi shart. Lotda `freeze_enabled` yoqilgan bo‘lishi shart.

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

Tekshiruvdan muvaffaqiyatli o‘tgach, `UnfreezeRwa` ni yuboring:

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

### Debitorlik hisob-fakturasi {#invoice-receivable}

Hisob-faktura raqamini `primary_reference` va metama’lumotlarda saqlab, hisob-fakturani RWA loti sifatida ifodalang. Ro‘yxatdan o‘tkazgandan keyin o‘tkazish va so‘ndirish uchun yaratilgan identifikatordan foydalaning.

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

Debitorlik qarzi moliyalashtirilganda yoki to‘langanda hisob-faktura lotining yaratilgan identifikatoridan foydalaning:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Zanjirdan tashqari hisob-kitobdan keyin lot ifodalaydigan summani so‘ndiring:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Karbon kreditini muomaladan chiqarish {#carbon-credit-retirement}

Kompensatsiya sifatida hisobga olingan uglerod kreditlarini muomaladan chiqarish uchun `RedeemRwa` ni yuboring. Zanjirdan tashqari sertifikat yoki registr isbotini metama’lumotlarda saqlang:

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

### Ikki lotni birlashtirish {#merge-two-lots}

Zanjirdan tashqaridagi ikki pozitsiya jamlanganda lotlarni birlashtiring. Manba lotlar bitta domenda bo‘lishi va bir xil miqdor spetsifikatsiyasidan foydalanishi shart. Hosila lot identifikatorini bajarish muhiti yaratadi.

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

Python tilidagi to‘liq tranzaksiya misoli uchun [Real dunyo aktivlari](/uz/guide/tutorials/python.md#real-world-assets) sahifasiga qarang.

## Tegishli hujjatlar {#related-docs}

- [Aktivlar](/uz/blockchain/assets.md)
- [Metama’lumotlar](/uz/blockchain/metadata.md)
- [Iroha maxsus ko‘rsatmalari](/uz/blockchain/instructions.md)
- [So‘rovlar](/uz/reference/queries.md#assets-nfts-and-rwas)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md#app-and-sora-route-families)
