---
translation_locale: mn
translation_source: /blockchain/rwas.md
translation_source_hash: aa044ac8e3c64e75473d598bd6d66adae864344a76dd9f3d0563c1ee92400a30
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review
---
# Байгаль орчин үеийн хөрөнгө {#real-world-assets}

Бодит ертөнцийн хөрөнгө (RWAs) нь эзэмшил эсвэл хяналтыг нь on-chain хянадаг off-chain хөрөнгийг загварчилна. Iroha-д RWA гэдэг нь үүсгэсэн identifier, owner account, quantity, business metadata, provenance болон сонголттой lifecycle control бүхий бүртгэлд бүртгэсэн lot юм.

RWAs нь санхүүгийн хөрөнгийн үлдэгдэлээс ялгаатай:

- тоон хөрөнгө нь дансанд хадгалагддаг, харилцан орлуулж болох үлдэгдэл
- NFT нь нэг эзэмшигчтэй цорын ганц зангилааны бүртгэл юм
- RWA нь бизнесийн метабараа, тоо хэмжээ, хадгаламж, хүйтэнжилт, төлбөрийн байдал, эх үүсвэр, хяналтын байгууллагын бодлоготой байж болно.

Бүртгэл зөвхөн fungible үлдэгдэл бус, тодорхой off-chain lot-ийг төлөөлөх шаардлагатай үед RWAs ашиглана.

## RWA бүлэг {#rwa-lot}

RWA партид нь:

- `id`: үүсгэсэн RWA нэрсийн тодорхойлолтыг `<hash>$<domain>` гэж харуулж байна.
- `owned_by`: тухайн хэсгийг одоогийн байдлаар эзэмшиж байгаа сан
- `quantity`: цуврал нь төлөөлөн үлдсэн хэмжээ
- `spec`: тоо хэмжээний үзүүлэлт, жишээ нь арван шатны хэмжээнд
- `primary_reference`: зах зээлээс гадуур байрлах үндсэн хүлээн зөвшөөрөл, гэрчилгээ, фактураас эсвэл бүртгэлийн сүлжээний дуудлага
- `status`: үйл ажиллагааны нөхцөл байдлын сонголттой текст
- `metadata`: бизнесийн хүрээнд болон индексирүүлэхэд ашиглагддаг компакт JSON талбай
- `parents`: энэ багцыг үүсгэсэн эх багцууд
- `controls`: хяналтын ажилтны бүртгэл, хяналт тавихчийн үүрэг, зөвшөөрөлтэй хяналты тавих ажиллагаа
- `is_frozen` болон `held_quantity`: гүйлгээний цагаар хүчин төгөлдөр хэрэгжих амьдралын мөрийн байдал

Захиргааны хэрэглээний ачааллыг компакт хадгалах. WSV-ийн гадна хуулийн томоохон баримт бичиг, хяналтын тайлан, аудитын багцыг хадгалах, дараа нь URI, SoraFS замыг эсвэл RWA -ийн метадэтгээнд нээлттэй сүлжээг байрлуулна.

## Төлөөлөгч {#identifiers}

`RegisterRwa` нь дуудлага авагч сонгосон `id` хэсгийг хүлээн зөвшөөрөхгүй бөгөөд `owner` талбайг хүлээн зөвшөөрдөггүй. Транзакцын эрх баригчид эхлүүлэх `owned_by` дансанд ордог, цахилгаан хугацаа нь зорилтот доменд `RwaId` үүсгэдэг.

RWA ID-ийн текст хэлбэр нь:

```text
<generated-hash>$<domain>
```

Жишээ нь:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Хэрэглэгчид `primary_reference` эсвэл `metadata`-д аж ахуйн тодорхойлолтыг хадгалах, дараа нь `RwaEvent::Created`, `FindRwas`, `/v1/rwas`, эсвэл гүйлгээний commit хийсний хойш тогтоосон хайгуулын замаар үүссэн `RwaId`-ийг олж харах ёстой.

## Амьдралын мөчлөл {#lifecycle}

Нийтлэг RWA ажлын урсгал нь:

|Үйл ажиллагаа |Үйл ажиллагааны хэрэгжилт |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
|`RegisterRwa` |ID гарын үсэг үүсгэн бүтээх; гүйлгээний эрх баригч нь `owned_by` болно. |
|`TransferRwa` |Тоо хэмжээг өөр данс руу шилжүүлнэ. Бүрэн шилжүүлэлтээр `owned_by` өөрчлөгдөж болно. Хэсэгчилсэн шилжүүлэлт нь үүсгэсэн ID бүхий тусдаа дэд багц бий болгоно. |
|`HoldRwa` |Нөөцийн хэмжээ. Урьдчилсан хяналтын тоног төхөөрөмж, `hold_enabled` .|
|`ReleaseRwa` |Хөөцөлдсөн хэмжээг арилгаж, тохируулсан хяналтын систем болон `hold_enabled` . |
|`FreezeRwa` |Байгууллагын үйл ажиллагааг зогсоож, тохируулсан хяналтын систем болон `freeze_enabled` шаарддаг. |
|`UnfreezeRwa` |Байшин эзэмшигчдийн үйл ажиллагааг сэргээх. Захиргааны удирдлага болон `freeze_enabled` .|
|`RedeemRwa` |Эргэлтэд буй тоо хэмжээг бүрмөсөн хасна. `redeem_enabled` нь `true` үед эзэмшигч эсвэл хянагч үүнийг илгээж болно.|
|`MergeRwas` |Тухайн бүс нутаг дэвсгэртэй эцэг эх хэсгийн хэмжээг нийлүүлж, төрөлжсөн хүүхдийн хэсгийг бүрдүүлэх. |
|`ForceTransferRwa` |Томоохон хэмжээг хяналтын тоног төхөөрөмжийн урсгалд дамжуулахад тохируулсан хяналт болон `force_transfer_enabled` .|
|`SetRwaControls` |Лотын хяналтын бодлогыг солино. Эзэмшигч эсвэл хянагч шаардлагатай. |
|`SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` |Тоног төхөөрөмжийн метабараа шинэчлэх. Хувь эсвэл хяналтын ажилтан шаарддаг; мөсөн хувьцааг хяналт тавих ажилтан шаардаж байна. |

Одоогийн кодт `UnregisterRwa` заавар байхгүй. Төлөөлөн хэмжээг нийлүүлж, хэрэглэж, тохирсон эсвэл эргэлтээс өөрөөр нь гаргахдаа `RedeemRwa`-ийн хамт зах зээлийн гадаад хэсгийг буцааж өгөх.

## Мета өгөгдөл ба хяналт {#metadata-and-controls}

Нэвтрүүлэгт хэсгийг тодорхойлж, баталгаажуулахэд туслах цогц баримтын метабараа ашиглах:

- Хөрөнгийн анги, эмитент, хадгаламжлагч, бүртгэлийн сүлжээ
- хадгаламж, хаалтын сан, ISIN, фактурын болон гэрчилгээний тодруулагч
- Гэрчилгээ, эрх зүйн баримт бичгийн агуулгын хэшүүд
- SoraFS томоохон гэрчилгээний багцын замыг эсвэл явдлын сүлжээ
- зах зээлээс гадуур үйл ажиллагаа явуулдаг үйлчилгээний хугацаа, эрх мэдэл, ёсны шаардлага хангасан тэмдэг

хэрэгжүүлсэн `RwaControlPolicy` нь дараах талбайдыг эзэлдэг:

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

Хянагч данс болон үүргүүд зөвхөн харгалзах Boolean тугаар идэвхжүүлсэн үйлдлүүдийг хийж чадна. Одоогийн хяналтын payload нь хянагчийн таних мэдээлэл болон үйлдлийн тугуудыг агуулна. Шилжүүлгийн allow-list болон дотроо давхарласан `transfers` дүрмүүд энэ payload-д хамаарахгүй.

## Асуулга, үйл явдал, APIs {#queries-events-and-apis}

Бүртгэгдсэн RWA багцуудыг жагсаахдаа [`FindRwas`](/mn/reference/queries.md#assets-nfts-and-rwas)-г ашиглана. Шууд шинэчлэлт хэрэгтэй хэрэглээ нь үүсгэсэн, эзэмшигч өөрчилсөн, хуваасан, нэгтгэсэн, эргэлтээс хассан, царцаасан, царцаалтыг цуцалсан, барьцаалсан, барьцааг чөлөөлсөн, албадан шилжүүлсэн, хяналтыг өөрчилсөн болон метадатагийн [`Rwa` өгөгдлийн үйл явдлууд](/mn/blockchain/filters.md#data-event-filters)-д захиалж болно.

Torii зах зээлийн чиглэлийг илрүүлнэ: `/v1/rwas` болон `/v1/rwas/query`, болон судлаачдын чиглэлүүд `/v1/explorer/rwas` болон `/v1/explorer/rwas/{rwa_id}` Энэ чиглэлийн гэр бүл идэвхтэй байх үед. [`/openapi.json`](/mn/reference/torii-endpoints.md#common-endpoints) Нөөц нь тодорхой хариу хэлбэртэй баримт бичиг.

### Taira дээр туршиж үзээрэй. {#try-it-on-taira}

Нийтийн Taira нь одоогийн байдлаар RWA хуримтлагыг бүртгэж байгаа эсэхийг шалгана уу:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Амьдрал Taira OpenAPI баримтаар илрүүлсэн RWA замыг жагсаарай:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Олон нийтийн хэсгүүд бүртгэгдээгүй бол `items` хол гаргах төлөвтэй байна. Бүртгэл, шилжүүлэн суулгах, хадгалах, хатуулах, төлөх нь гарын үсэг зурсан гүйлгээ юм.

## Та үүнийг туршиж үзээрэй {#try-it}

Доорх жишээ нь Python SDK талбайг ашигладаг [Үүнд хуваалцсан тохируулалт](/mn/guide/tutorials/python.md#shared-setup). Хөдөлмөрийг өргөн мэдүүлэхээс өмнө IDs дансыг, хувийн түлхүүдийг болон үүсгэсэн хэсгийг IDs өөрийн сүлжээний үнэ цэнэтэй орчуулж болно.

### RWA API замыг олох {#discover-rwa-api-routes}

Энэ зөвхөн уншдаг жишээ нь үйл ажиллагаа явуулж буй Torii сүлжээний RWA програм хангамжийн чиглэлийг ашиглах боломжтой гэж асууж байна:

```python
from iroha_python import create_torii_client

probe = create_torii_client("https://taira.sora.org")
openapi = probe.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

Хэрэв жагсаалт хол байгаа бол RWA заавар суурьшил, хайлтыг бусад Torii APIs дамжуулан дэмжих боломжтой боловч сонголттой JSON замын гэр бүлийг илрүүлэхгүй.

### Хөдөлмөрийн хадгаламжийн квитан бүртгүүлнэ {#register-a-warehouse-receipt}

Арилжааны нэг үйл ажиллагаа нэг гарын үсэг зурсан гүйлгээ болж байх үед төсөл ашиглах. Үйлдвэрлэлийн хүлээн авах сан `primary_reference`; гүйцэтгэх бүртгэл ID нь гүйлгээ батлагдсанаас хойш бий болно.

```python
from iroha_python import TransactionConfig, TransactionDraft

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    fee_payment=BASE_FEE_PAYMENT,
    authority=alice,
    metadata={**APP_METADATA, "source": "rwa-docs"},
)

draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Транзакцын commit хийсний хойш жагсаалтыг үүсгэдэг RWA IDs. Хадгалын орчны чиглэлүүд IDs-ийг илрүүлнэ; үйл явдлыг ашиглах эсвэл хайгуулын дэлгэрэнгүй чиглэлийг хэрэглэх нь ID-ийн эргэн ирэхэд `primary_reference` эсвэл метадандоо тохируулах шаардлагатай үед:

```python
page = client.list_rwas_typed(limit=20, offset=0)

for lot in page.items:
    print(lot.id)
```

Эксплорер-ийн үйл ажиллагааг хангасан цэгүүд нь ч илүү баялаг проекцийг буцааж болно:

```python
page = client.list_explorer_rwas_typed(domain="commodities.universal")

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Үзлэгийг баталгаажуулж, төлбөрийг хуваарилах {#verify-an-inspection-and-split-fees}

Шинэ баримт болон хөтчийг идэвхжүүлсэн зангилаа ашиглана уу. Alice нэг гүйлгээгээр зохиогчид хоёр, зуучлагчид нэг нэгж `ROSE_ASSET` төлөөд барааны багцын бүх 100 нэгжийг Bob руу шилжүүлнэ. Сүлжээний хураамжийг тусад нь нөөцлөөрэй.

<<< @/example_code/certified_receipt.py

Жишээнд байцаагчийн ажлыг дуурайлган харуулав. Бодитоор хүлээлгэн өгөхдөө тайлан болон гарын үсэгтэй мэдэгдлийг сүлжээнээс гадуур хадгалж, байцаагчийн нийтийн түлхүүрийг бие даасан сувгаар авна уу. Клиент гарын үсгийг шалгана. Бүртгэлд мэдэгдлийн хэшийг хадгална.

```python
from iroha_python import generate_ed25519_keypair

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

### Сэтгэврийн хугацаатай шилжүүлэн суулгах {#transfer-with-a-temporary-hold}

Урьдчилсан мэдээллийг ашигла RWA ID Энэ зангилаасаа эргэн иржээ. Энэ жишээ нь `alice` эзэмшигч гэж үздэг бөгөөд мөн `hold_enabled`-ийн хяналтын тоног төхөөрөмжөөр тохируулж байна.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(config)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Сүлжээнээс гадуурх процесс амжилттай дууссаны дараа `ReleaseRwa`-г илгээнэ үү:

```python
draft = TransactionDraft(config)
draft.release_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Хяналт тавих, хяналтын метабараа нэмнэ {#add-controls-and-audit-metadata}

Хяналт, метадэтгэг нь тусдаа байдаг. Хяналтын захиргааны бодлогын хяналтыг ашиглаж, хэрэгслийн болон аудиторын үзүүлэлтэд шаардлагатай баримтуудын метадэтгийг:

```python
draft = TransactionDraft(config)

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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Хувьцаа авах, тэтгэврийн хэмжээ {#redeem-or-retire-quantity}

Төлөөлж буй сүлжээнээс гадуурх хөрөнгийг хүргэсэн, хэрэглэсэн, ашиглалтаас гаргасан эсвэл өөр байдлаар эргэлтээс хассан бол `RedeemRwa`-г илгээнэ үү. Энэ нь илгээсэн хэмжээг багцаас бүрмөсөн хасна. Багцын `redeem_enabled` нь идэвхтэй, гарын үсэг зурагч нь эзэмшигч эсвэл хянагч байх ёстой.

```python
draft = TransactionDraft(config)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Нөхцөл байдлын хяналт шалгалтын үеэр хасах {#freeze-during-compliance-review}

Сүлжээнээс гадуурх шалгалтын үеэр эзэмшигчийн ердийн үйлдлүүдийг хаах шаардлагатай бол `FreezeRwa`-г илгээнэ үү. Гарын үсэг зурагч нь хянагч, багцын `freeze_enabled` нь идэвхтэй байх ёстой.

```python
draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Шалгалт амжилттай дууссаны дараа `UnfreezeRwa`-г илгээнэ үү:

```python
draft = TransactionDraft(config)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Хөрөнгийн төлбөрийг хүлээн авах {#invoice-receivable}

RWA хэсгээр төлбөрийн тоог `primary_reference` болон метрийн өгөгдлийг хадгалах замаар фактураар танилцуулна. бүртгэл хийсний дараа дамжуулалт, нөхөн төлбөр авахын тулд үүсгэсэн ID-ийг ашиглана.

```python
draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Тэмцээлийг санхүүжүүлэн төлсөн тохиолдолд үүсгэсэн фактын ID хэсгийг ашигла:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = TransactionDraft(config)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Сүлжээнээс гадуурх тооцоо хийгдсэний дараа төлөөлж буй хэмжээг эргэлтээс хасна уу:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID, authority=bob, fee_payment=BASE_FEE_PAYMENT
    )
)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

envelope, quote = draft.quote_and_sign(client, bob_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Уул уурхайн зээлийн тэтгэврийн {#carbon-credit-retirement}

Нэхэмжилсэн нүүрстөрөгчийн кредитийг эргэлтээс хасахын тулд `RedeemRwa`-г илгээнэ үү. Сүлжээнээс гадуурх гэрчилгээ эсвэл бүртгэлийн нотолгоог метадатад хадгална:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = TransactionDraft(config)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Хоёр талыг нэгтгэнэ {#merge-two-lots}

Хоёр зах зээлийн байр суурь нэгтгэнэ. эцэг эх нь ижил бүс нутагт байх ёстой бөгөөд ижил хэмжээний үзүүлэлт ашиглах ёстой. Хөгжилтийн хугацаа хүүхдийн хэсгийг үүсгэдэг ID.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = TransactionDraft(config)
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

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Python гүйлгээний томоохон жишээг үзвэл [Байгаль орчин үеийн хөрөнгө](/mn/guide/tutorials/python.md#real-world-assets).

## Холбогдсон баримт бичиг {#related-docs}

- [Байгууллага](/mn/blockchain/assets.md)
- [Metadata](/mn/blockchain/metadata.md)
- [Iroha Ардчилсан удирдамж](/mn/blockchain/instructions.md)
- [Асуулга](/mn/reference/queries.md#assets-nfts-and-rwas)
- [Torii эцсийн цэгүүд](/mn/reference/torii-endpoints.md#app-and-sora-route-families)
