---
translation_locale: mn
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Бодит ертөнцийн хөрөнгө {#real-world-assets}

Бодит ертөнцийн хөрөнгө (RWA) нь эзэмшил эсвэл хяналтыг нь гинжин дээр хөтөлдөг, гинжээс гадуурх хөрөнгийг загварчилдаг. Iroha-д RWA бол үүсгэсэн танигч, эзэмшигч данс, тоо хэмжээ, бизнесийн метадата, гарал үүсэл, заавал биш амьдралын мөчлөгийн хяналттай, бүртгэгдсэн лот юм.

::: warning

Анхдагч гүйцэтгэгч RWA заавар бүрээс, генезис блокт ч мөн татгалзана. Түүнийг ашигладаг сүлжээнд RWA өгөгдлийг уншиж болох боловч хэн ч лот бүртгэж чадахгүй тул лавлах хүсэлтүүд юу ч буцаахгүй. RWA ашиглахын тулд сүлжээ `RwaInstructionBox`-ийг хүлээн авдаг [гүйцэтгэгч](/mn/blockchain/permissions.md#runtime-validators) суулгах ёстой. Энэ хуудасны үлдсэн хэсэг зааврууд ийм сүлжээнд юу хийдгийг тайлбарлана.

:::

Анхдагч гүйцэтгэгчтэй сүлжээнд гинжээс гадуурх хөрөнгийг төлөөлүүлэхдээ хуваагддаг тоо хэмжээнд [тоон хөрөнгө](/mn/blockchain/assets.md), ганц зүйлд [NFT](/mn/blockchain/nfts.md), өрөнд [бонд](/mn/blockchain/financial-instruments.md#bonds) ашиглана уу.

RWA нь тоон хөрөнгийн үлдэгдлээс ялгаатай:

- тоон хөрөнгө нь дансны эзэмшдэг орлуулагдах үлдэгдэл
- NFT нь нэг эзэмшигчтэй, гинжин дэх давтагдашгүй бичлэг
- RWA нь бизнесийн метадата, тоо хэмжээ, барилт, царцаалт, эргэн төлөлтийн төлөв, гарал үүсэл, хянагчийн бодлого агуулж болох лот

Бүртгэл зөвхөн орлуулагдах үлдэгдэл биш, гинжээс гадуурх тодорхой лотыг төлөөлөх шаардлагатай үед RWA ашиглана уу.

## RWA лот {#rwa-lot}

RWA лот дараахыг агуулна:

- `id`: `<hash>$<domain>` хэлбэрээр харагдах, үүсгэсэн каноник RWA танигч
- `owned_by`: одоо лотыг эзэмшиж буй данс
- `quantity`: лотын төлөөлж буй, одоо байгаа тоо хэмжээ
- `spec`: аравтын нарийвчлал зэрэг тоо хэмжээний тодорхойлолт
- `primary_reference`: гинжээс гадуурх үндсэн баримт, гэрчилгээ, нэхэмжлэх эсвэл бүртгэлийн лавлагаа
- `status`: заавал биш, бизнесийн статусын текст
- `metadata`: бизнесийн контекст, индексжүүлэлтэд ашигладаг авсаархан JSON талбарууд
- `parents`: энэ лотыг гаргахад ашигласан эх лотууд
- `controls`: хянагч данс, хянагч үүрэг, идэвхжүүлсэн хянагчийн үйлдлүүд
- `is_frozen` ба `held_quantity`: рантаймын мөрдүүлдэг амьдралын мөчлөгийн төлөв

Гинжин дэх агуулгыг авсаархан байлгана уу. Хууль зүйн том баримт бичиг, үзлэгийн тайлан, аудитын багцыг WSV-ээс гадна хадгалж, дараа нь RWA-ийн метадатад дайжест, URI, SoraFS зам эсвэл манифестын лавлагааг оруулна уу.

## Танигч {#identifiers}

`RegisterRwa` дуудагчийн сонгосон `id`-г хүлээн авдаггүй, `owner` талбарыг ч хүлээн авдаггүй. Гүйлгээний эрх бүхий данс анхны `owned_by` данс болж, рантайм зорьсон домэйнд `RwaId` үүсгэнэ.

RWA ID-ийн текст хэлбэр:

```text
<generated-hash>$<domain>
```

Жишээ нь:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Аппликейшнүүд бизнесийн танигчаа `primary_reference` эсвэл `metadata`-д хадгалж, гүйлгээ эцэслэн батлагдсаны дараа үүсгэсэн `RwaId`-г `RwaEvent::Created`, `FindRwas`, `/v1/rwas` эсвэл эксплорерын маршрутуудаас олох хэрэгтэй.

## Амьдралын мөчлөг {#lifecycle}

RWA-ийн түгээмэл ажлын урсгалд дараахыг хэрэглэнэ:

| Үйлдэл | Ажиллагаа |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Домэйнд үүсгэсэн ID-тай лот үүсгэнэ; гүйлгээний эрх бүхий данс `owned_by` болно. |
| `TransferRwa` | Тоо хэмжээг өөр дансанд шилжүүлнэ. Бүтэн шилжүүлэг `owned_by`-ыг өөрчилж болно. Хэсэгчилсэн шилжүүлэг үүсгэсэн ID-тай, тусдаа охин лот үүсгэнэ. |
| `HoldRwa` | Тоо хэмжээг барина. Тохируулсан хянагч болон `hold_enabled` шаардана. |
| `ReleaseRwa` | Барьсан тоо хэмжээг суллана. Тохируулсан хянагч болон `hold_enabled` шаардана. |
| `FreezeRwa` | Эзэмшигчийн энгийн үйлдлүүдийг хаана. Тохируулсан хянагч болон `freeze_enabled` шаардана. |
| `UnfreezeRwa` | Эзэмшигчийн энгийн үйлдлүүдийг дахин нээнэ. Тохируулсан хянагч болон `freeze_enabled` шаардана. |
| `RedeemRwa` | Тоо хэмжээг эргэлтээс бүрмөсөн хасна. `redeem_enabled` үнэн үед эзэмшигч эсвэл хянагч илгээж болно. |
| `MergeRwas` | Ижил домэйн, тодорхойлолттой эх лотуудын тоо хэмжээг шинээр үүсгэсэн охин лотод нэгтгэнэ. Охин лот хяналтгүй. |
| `ForceTransferRwa` | Тоо хэмжээг хянагчийн урсгалаар шилжүүлнэ. Тохируулсан хянагч болон `force_transfer_enabled` шаардана. |
| `SetRwaControls` | Лотын хяналтын бодлогыг солино. Эзэмшигч эсвэл хянагч шаардана. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Лотын метадатаг шинэчилнэ. Эзэмшигч эсвэл хянагч шаардана; царцаасан лотод хянагч шаардана. |

Барьсан тоо хэмжээг шилжүүлэх, нэгтгэх, эргэн төлөх, албадан шилжүүлэх боломжгүй. Лот царцаагдсан үед зөвхөн хянагч түүнийг шилжүүлэх, нэгтгэх, эргэн төлөх боломжтой.

`UnregisterRwa` заавар байхгүй. Төлөөлж буй тоо хэмжээг хүргэсэн, хэрэглэсэн, тооцоо нь хийгдсэн, эсвэл өөрөөр эргэлтээс гаргасан үед гинжээс гадуурх лотыг `RedeemRwa`-аар ашиглалтаас гаргана уу.

## Метадата ба хяналт {#metadata-and-controls}

Аппликейшнд лотыг таньж, шалгахад туслах авсаархан мэдээлэлд метадата ашиглана уу:

- хөрөнгийн ангилал, гаргагч, хадгалагч байгууллага эсвэл бүртгэлийн лавлагаа
- агуулах, сейф, ISIN, нэхэмжлэх эсвэл гэрчилгээний танигч
- гэрчлэл, хууль зүйн баримт бичгийн агуулгын хэш
- нотлох баримтын том багцын SoraFS зам эсвэл манифестын лавлагаа
- гинжээс гадуурх үйлчилгээний ашигладаг хугацаа дуусах огноо, харьяалал, нийцлийн шошго

`RwaControlPolicy` дараах талбаруудтай:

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

Хянагч данс, үүргүүд зөвхөн харгалзах логик тугаар идэвхжүүлсэн үйлдлийг хийж чадна. Бодлогод шилжүүлгийн зөвшөөрөгдсөн жагсаалт байхгүй.

## Лавлах хүсэлт, үйл явдал, API {#queries-events-and-apis}

Бүртгэгдсэн RWA лотуудыг жагсаахдаа [`FindRwas`](/mn/reference/queries.md#assets-nfts-and-rwas)-ийг ашиглана уу. Бодит цагийн шинэчлэл хэрэгтэй аппликейшнүүд үүсгэсэн, эзэмшигч солигдсон, хуваасан, нэгтгэсэн, эргэн төлсөн, царцаасан, царцаалтыг цуцалсан, барьсан, суллагдсан, албадан шилжүүлсэн, хяналт өөрчлөгдсөн болон метадатагийн үйл явдлуудыг авахын тулд [`Rwa` өгөгдлийн үйл явдлуудад](/mn/blockchain/filters.md#data-event-filters) бүртгүүлж болно.

Torii `/v1/rwas` ба `/v1/rwas/query` зэрэг гинжний төлөвийн маршрут, мөн тэр маршрутын бүлэг идэвхтэй үед `/v1/explorer/rwas` ба `/v1/explorer/rwas/{rwa_id}` зэрэг эксплорерын маршрутыг нээдэг. Зангилааны өгдөг хариуны яг хэлбэрийг авахын тулд үүсгэсэн клиентүүд ажиллаж буй [`/openapi.json`](/mn/reference/torii-endpoints.md#common-endpoints) баримт бичгийг эрхэмлэх хэрэгтэй.

### Taira дээр туршиж үзэх {#try-it-on-taira}

Нийтийн Taira-д одоо бүртгэгдсэн RWA лот байгаа эсэхийг шалгах:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Taira-ийн ажиллаж буй OpenAPI баримт бичигт нээсэн RWA маршрутуудыг жагсаах:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Сүлжээнд лот байхгүй үед `items` гаралт хоосон байх нь хэвийн. Бүртгэл, шилжүүлэг, барилт, царцаалт, эргэн төлөлт нь гарын үсэгтэй гүйлгээ юм.

## Туршиж үзэх {#try-it}

Доорх жишээнүүд [Нийтлэг тохиргоо](/mn/guide/tutorials/python.md#shared-setup) хэсгийн Python SDK боломжуудыг ашиглана. Гүйлгээ илгээхээс өмнө дансны ID, хувийн түлхүүр, үүсгэсэн лотын ID-г өөрийн сүлжээний утгаар солино уу. Бүртгэлийг өөрчилдөг жишээнүүд зөвхөн гүйцэтгэгч нь RWA зааврыг хүлээн авдаг сүлжээнд ажиллана.

Тэдгээр хоёр туслах функцийг хуваалцдаг. `NETWORK_ID` ба `CHAIN_DISCRIMINANT` таны сүлжээг тодорхойлдог бол `authority_fee_payment` нь гарын үсэг зурж буй дансаар хураамжийг төлүүлнэ:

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

### RWA API маршрутуудыг олох {#discover-rwa-api-routes}

Энэ зөвхөн унших жишээ ажиллаж буй Torii зангилаанаас аппликейшнд зориулсан RWA маршрутуудын аль нь идэвхтэйг асууна:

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

Жагсаалт хоосон байсан ч зангилаа RWA заавар, лавлах хүсэлтийг Torii-ийн бусад API-аар дэмжиж болох боловч заавал биш JSON маршрутын бүлгийг нээгээгүй байна.

### Агуулахын баримт бүртгэх {#register-a-warehouse-receipt}

Бизнесийн нэг үйлдэл гарын үсэгтэй нэг гүйлгээ болох ёстой үед ноорог ашиглана уу. Бизнесийн баримтын дугаар `primary_reference`-д орох ба бүртгэлийн ID гүйлгээ эцэслэн батлагдсаны дараа үүснэ.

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

Гүйлгээ эцэслэн батлагдсаны дараа үүсгэсэн RWA ID-г олохын тулд дансны эзэмшдэг лотуудыг жагсаана уу:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Эксплорер маршрутыг идэвхжүүлсэн зангилаанууд бизнесийн лавлах дугаарыг мөн буцааж чадна:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Үзлэгийг баталгаажуулж, төлбөрийг хуваарилах {#verify-an-inspection-and-split-fees}

Шинэ баримт болон хөтчийг идэвхжүүлсэн зангилаа ашиглана уу. Alice нэг гүйлгээгээр зохиогчид хоёр, зуучлагчид нэг нэгж `ROSE_ASSET` төлөөд барааны багцын бүх 100 нэгжийг Bob руу шилжүүлнэ. Сүлжээний хураамжийг тусад нь нөөцлөөрэй.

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

Жишээнд байцаагчийн ажлыг дуурайлган харуулав. Бодитоор хүлээлгэн өгөхдөө тайлан болон гарын үсэгтэй мэдэгдлийг сүлжээнээс гадуур хадгалж, байцаагчийн нийтийн түлхүүрийг бие даасан сувгаар авна уу. Клиент гарын үсгийг шалгана. Бүртгэлд мэдэгдлийн хэшийг хадгална.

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

`Applied` төлөвийн дараа эзэмшигч, хэш болон уг гүйлгээний хоёр орлогыг шалгана уу. Хугацаа дуусвал дахин оролдохын өмнө харуулсан хэшээр хайна уу.

### Түр саатуулалттай шилжүүлэх {#transfer-with-a-temporary-hold}

Гинжээс буцаасан, үүсгэсэн RWA ID-г ашиглана уу. Энэ жишээ `alice`-ийг эзэмшигч бөгөөд `hold_enabled`-тэй хянагчаар мөн тохируулсан гэж үзнэ.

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

Гинжээс гадуурх үйл явц амжилттай болсны дараа `ReleaseRwa` илгээнэ үү:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Хяналт болон аудитын метадата нэмэх {#add-controls-and-audit-metadata}

Хяналт болон метадата нь тусдаа зүйл. Хяналтыг хянагчийн бодлогод, метадатаг аппликейшн эсвэл аудиторуудын харуулах шаардлагатай мэдээлэлд ашиглана уу:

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

### Тоо хэмжээг эргэн төлөх эсвэл ашиглалтаас гаргах {#redeem-or-retire-quantity}

Төлөөлж буй гинжээс гадуурх хөрөнгийг хүргэсэн, хэрэглэсэн, ашиглалтаас гаргасан эсвэл өөрөөр эргэлтээс хассаны дараа `RedeemRwa` илгээнэ үү. Энэ нь илгээсэн тоо хэмжээг лотоос бүрмөсөн хасна. Лот `redeem_enabled`-тэй байх ёстой. Гарын үсэг зурагч нь эзэмшигч эсвэл хянагч байх ёстой.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Нийцлийн шалгалтын үед царцаах {#freeze-during-compliance-review}

Гинжээс гадуурх хяналт эзэмшигчийн энгийн үйлдлүүдийг хаах шаардлагатай үед `FreezeRwa` илгээнэ үү. Гарын үсэг зурагч нь хянагч байх ёстой. Лот `freeze_enabled`-тэй байх ёстой.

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

Хяналт амжилттай дууссаны дараа `UnfreezeRwa` илгээнэ үү:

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

### Нэхэмжлэхийн авлага {#invoice-receivable}

Нэхэмжлэхийн дугаарыг `primary_reference` болон метадатад хадгалж, нэхэмжлэхийг RWA лотоор төлөөлүүлнэ үү. Бүртгэсний дараа шилжүүлэг, эргэн төлөлтөд үүсгэсэн ID-г ашиглана уу.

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

Авлагыг санхүүжүүлсэн эсвэл төлсөн үед үүсгэсэн нэхэмжлэхийн лотын ID-г ашиглана уу:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Гинжээс гадуурх тооцооны дараа төлөөлж буй дүнг эргэн төлөх:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Нүүрстөрөгчийн кредитийг ашиглалтаас гаргах {#carbon-credit-retirement}

Ашигласан нүүрстөрөгчийн кредитийг эргэлтээс хасахын тулд `RedeemRwa` илгээнэ үү. Гинжээс гадуурх гэрчилгээ эсвэл бүртгэлийн нотолгоог метадатад хадгална уу:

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

### Хоёр лотыг нэгтгэх {#merge-two-lots}

Гинжээс гадуурх хоёр позицыг нэгтгэхэд лотуудыг нэгтгэнэ үү. Эх лотууд нэг домэйнд байж, тоо хэмжээний ижил тодорхойлолт ашиглах ёстой. Рантайм охин лотын ID-г үүсгэнэ.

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

Python-ы гүйлгээний бүрэн жишээг [Бодит ертөнцийн хөрөнгө](/mn/guide/tutorials/python.md#real-world-assets) хэсгээс үзнэ үү.

## Холбоотой баримт бичиг {#related-docs}

- [Хөрөнгө](/mn/blockchain/assets.md)
- [Метадата](/mn/blockchain/metadata.md)
- [Iroha-ийн тусгай заавар](/mn/blockchain/instructions.md)
- [Лавлах хүсэлт](/mn/reference/queries.md#assets-nfts-and-rwas)
- [Torii-ийн төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md#app-and-sora-route-families)
