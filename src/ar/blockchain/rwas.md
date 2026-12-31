---
translation_locale: ar
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# أصول العالم الحقيقي {#real-world-assets}

تمثّل أصول العالم الحقيقي (RWA) أصولًا خارج السلسلة تُتتبَّع ملكيتها أو السيطرة عليها على السلسلة. وفي Iroha، تكون RWA وحدة مسجّلة في دفتر الأستاذ لها معرّف مولَّد وحساب مالك وكمية وبيانات وصفية تجارية وبيانات منشأ وضوابط اختيارية لدورة الحياة.

::: warning

ترفض وحدة التنفيذ الافتراضية كل تعليمات RWA، حتى في كتلة التكوين. وعلى شبكة تستخدمها يمكنك قراءة بيانات RWA، لكن الاستعلامات لا تُرجع شيئًا لأن أحدًا لا يستطيع تسجيل وحدة. ولاستخدام RWA، يجب أن تثبّت الشبكة [وحدة تنفيذ](/ar/blockchain/permissions.md#runtime-validators) تقبل `RwaInstructionBox`. وتصف بقية هذه الصفحة ما تفعله التعليمات على شبكة كهذه.

:::

لتمثيل أصل خارج السلسلة على شبكة تستخدم وحدة التنفيذ الافتراضية، استخدم [أصلًا عدديًا](/ar/blockchain/assets.md) للكمية القابلة للتجزئة، أو [رمز NFT](/ar/blockchain/nfts.md) لعنصر واحد، أو [سندًا](/ar/blockchain/financial-instruments.md#bonds) للدين.

تختلف أصول RWA عن أرصدة الأصول العددية:

- الأصل العددي رصيد قابل للاستبدال يحمله حساب
- رمز NFT سجل فريد على السلسلة له مالك واحد
- RWA وحدة يمكن أن تحمل بيانات وصفية تجارية وكمية وعمليات احتجاز وتجميد وحالة استرداد وبيانات منشأ وسياسة متحكّم

استخدم أصول RWA عندما يحتاج دفتر الأستاذ إلى تمثيل وحدة معيّنة خارج السلسلة بدلًا من مجرد رصيد قابل للاستبدال.

## وحدة RWA {#rwa-lot}

تحتوي وحدة RWA على:

- `id`: معرّف RWA المعياري المولَّد، ويُعرض بالصيغة `<hash>$<domain>`
- `owned_by`: الحساب الذي يملك الوحدة حاليًا
- `quantity`: الكمية القائمة التي تمثّلها الوحدة
- `spec`: مواصفة الكمية، مثل عدد المنازل العشرية
- `primary_reference`: المرجع الرئيسي خارج السلسلة لإيصال أو شهادة أو فاتورة أو سجل رسمي
- `status`: نص اختياري للحالة التجارية
- `metadata`: حقول JSON صغيرة تُستخدم للسياق التجاري والفهرسة
- `parents`: الوحدات المصدر التي اشتُقّت منها هذه الوحدة
- `controls`: حسابات المتحكّمين وأدوار المتحكّمين وعمليات المتحكّم المُفعَّلة
- `is_frozen` و`held_quantity`: حالة دورة الحياة التي تفرضها بيئة التشغيل

أبقِ الحمولة المخزّنة على السلسلة صغيرة. خزّن المستندات القانونية الكبيرة وتقارير الفحص وحزم المراجعة خارج WSV، ثم ضع ملخصًا تشفيريًا أو URI أو مسار SoraFS أو مرجعًا إلى ملف بيان في البيانات الوصفية لوحدة RWA.

## المعرّفات {#identifiers}

لا تقبل `RegisterRwa` قيمة `id` يختارها المستدعي، ولا تقبل الحقل `owner`. ويصبح حساب تفويض المعاملة هو حساب `owned_by` الأولي، وتولّد بيئة التشغيل `RwaId` في النطاق المستهدف.

الصيغة النصية لمعرّف RWA هي:

```text
<generated-hash>$<domain>
```

على سبيل المثال:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

ينبغي أن تخزّن التطبيقات معرّفها التجاري في `primary_reference` أو `metadata`، ثم تعثر على `RwaId` المولَّد من `RwaEvent::Created` أو `FindRwas` أو `/v1/rwas` أو مجموعة مسارات المستكشف بعد اعتماد المعاملة.

## دورة الحياة {#lifecycle}

من أشكال سير العمل الشائعة مع RWA:

| العملية | السلوك |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | تنشئ وحدة بمعرّف مولَّد في نطاق؛ ويصبح حساب تفويض المعاملة هو `owned_by`. |
| `TransferRwa` | تنقل كمية إلى حساب آخر. ويمكن أن يغيّر النقل الكامل `owned_by`. أما النقل الجزئي فينشئ وحدة فرعية منفصلة بمعرّف مولَّد. |
| `HoldRwa` | تحتجز كمية. وتتطلب متحكّمًا مضبوطًا و`hold_enabled`. |
| `ReleaseRwa` | تُنهي احتجاز كمية محتجزة. وتتطلب متحكّمًا مضبوطًا و`hold_enabled`. |
| `FreezeRwa` | تمنع عمليات المالك العادية. وتتطلب متحكّمًا مضبوطًا و`freeze_enabled`. |
| `UnfreezeRwa` | تتيح عمليات المالك العادية من جديد. وتتطلب متحكّمًا مضبوطًا و`freeze_enabled`. |
| `RedeemRwa` | تطرح كمية من التداول نهائيًا. ويجوز للمالك أو لمتحكّم إرسالها عندما تكون قيمة `redeem_enabled` هي true. |
| `MergeRwas` | تجمع كميات من وحدات أم لها النطاق والمواصفة نفساهما في وحدة فرعية مولّدة. وليس للوحدة الفرعية ضوابط. |
| `ForceTransferRwa` | تنقل كمية عبر تدفق خاص بالمتحكّم. وتتطلب متحكّمًا مضبوطًا و`force_transfer_enabled`. |
| `SetRwaControls` | تستبدل سياسة ضوابط الوحدة. وتتطلب المالك أو متحكّمًا. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | تحدّث البيانات الوصفية للوحدة. وتتطلب المالك أو متحكّمًا؛ وتتطلب الوحدات المجمّدة متحكّمًا. |

لا يمكن نقل الكمية المحتجزة ولا دمجها ولا استردادها ولا نقلها قسرًا. وما دامت الوحدة مجمّدة، لا يستطيع نقلها أو دمجها أو استردادها إلا متحكّم.

لا توجد تعليمة `UnregisterRwa`. أخرج وحدة خارج السلسلة من التداول باستخدام `RedeemRwa` عندما تُسلَّم الكمية الممثَّلة أو تُستهلك أو تُسوّى أو تُزال من التداول بأي طريقة أخرى.

## البيانات الوصفية والضوابط {#metadata-and-controls}

استخدم البيانات الوصفية للحقائق الموجزة التي تساعد التطبيقات على تحديد الوحدة والتحقق منها:

- فئة الأصل أو جهة الإصدار أو أمين الحفظ أو مرجع السجل الرسمي
- معرّفات المستودع أو الخزنة أو ISIN أو الفاتورة أو الشهادة
- قيم تجزئة محتوى الإفادات والمستندات القانونية
- مسارات SoraFS أو مراجع ملفات البيان لحزم الأدلة الأكبر
- وسوم الاستحقاق أو الولاية القضائية أو الامتثال التي تستخدمها الخدمات خارج السلسلة

لـ `RwaControlPolicy` هذه الحقول:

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

لا تستطيع حسابات المتحكّم وأدواره إلا تنفيذ العمليات التي تفعّلها الأعلام المنطقية المقابلة. ولا تتضمن السياسة قائمة بالوجهات المسموح بالنقل إليها.

## الاستعلامات والأحداث وواجهات API {#queries-events-and-apis}

استخدم [`FindRwas`](/ar/reference/queries.md#assets-nfts-and-rwas) لعرض وحدات RWA المسجّلة. وتستطيع التطبيقات التي تحتاج إلى تحديثات حية الاشتراك في [أحداث بيانات `Rwa`](/ar/blockchain/filters.md#data-event-filters) لأحداث الإنشاء، وتغيّر المالك، والتقسيم، والدمج، والاسترداد، والتجميد، وفك التجميد، والاحتجاز، وإنهاء الاحتجاز، والنقل القسري، وتغيّر الضوابط، والبيانات الوصفية.

يوفّر Torii مسارات لحالة السلسلة مثل `/v1/rwas` و`/v1/rwas/query`، إضافةً إلى مسارات المستكشف مثل `/v1/explorer/rwas` و`/v1/explorer/rwas/{rwa_id}` عند تفعيل مجموعة المسارات تلك. وينبغي أن يعتمد العملاء المولَّدون على المستند الحي [`/openapi.json`](/ar/reference/torii-endpoints.md#common-endpoints) لمعرفة الشكل الدقيق للاستجابة التي توفّرها العقدة.

### التجربة على Taira {#try-it-on-taira}

تحقق مما إذا كانت على Taira العامة وحدات RWA مسجّلة حاليًا:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

اعرض مسارات RWA المذكورة في مستند OpenAPI الحي لشبكة Taira:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

من المتوقع أن يكون ناتج `items` فارغًا عندما لا تكون في الشبكة أي وحدات. والتسجيل والنقل والاحتجاز والتجميد والاسترداد كلها معاملات موقّعة.

## التجربة {#try-it}

تستخدم الأمثلة أدناه واجهات Python SDK من [الإعداد المشترك](/ar/guide/tutorials/python.md#shared-setup). استبدل معرّفات الحسابات والمفاتيح الخاصة ومعرّفات الوحدات المولّدة بقيم من شبكتك قبل إرسال معاملة. ولا تعمل الأمثلة التي تغيّر دفتر الأستاذ إلا على شبكة تقبل وحدة تنفيذها تعليمات RWA.

تتشارك الأمثلة عنصرين مساعدين. يحدد `NETWORK_ID` و`CHAIN_DISCRIMINANT` شبكتك، ويجعل `authority_fee_payment` الحساب الموقّع يدفع الرسوم:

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

### استكشاف مسارات RWA API {#discover-rwa-api-routes}

يسأل هذا المثال للقراءة فقط عقدة Torii عاملة عن مسارات RWA الموجّهة إلى التطبيقات والمُفعَّلة لديها:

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

إذا كانت القائمة فارغة، فقد تظل العقدة تدعم تعليمات RWA واستعلاماتها عبر واجهات Torii API أخرى، لكنها لا تعرض مجموعة مسارات JSON الاختيارية.

### تسجيل إيصال مستودع {#register-a-warehouse-receipt}

استخدم مسودة عندما ينبغي أن يتحول إجراء تجاري واحد إلى معاملة موقّعة واحدة. ويوضع رقم الإيصال التجاري في `primary_reference`؛ أما معرّف دفتر الأستاذ فيُولَّد بعد اعتماد المعاملة.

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

بعد اعتماد المعاملة، اسرد الوحدات التي يملكها الحساب للعثور على معرّف RWA المولّد:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

تستطيع العقد التي تفعّل مسارات المستكشف أن تُرجع المرجع التجاري أيضًا:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### التحقق من الفحص وتوزيع الرسوم {#verify-an-inspection-and-split-fees}

استخدم إيصالًا جديدًا وعقدة فُعّل فيها المستكشف. في معاملة واحدة، تدفع Alice وحدتين من `ROSE_ASSET` إلى المنشئ ووحدة إلى الوسيط، ثم تنقل وحدات الدفعة المئة كلها إلى Bob. خصص رصيدًا منفصلًا لرسوم الشبكة.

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

يحاكي المثال دور المفتش. عند التسليم الفعلي، احتفظ بالتقرير والإقرار الموقّع خارج السلسلة واحصل على المفتاح العام للمفتش عبر قناة مستقلة. يتحقق العميل من التوقيع. ويسجل دفتر الأستاذ بصمة الإقرار.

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

بعد `Applied`، تحقّق من المالك والبصمة والمبلغين المضافين في هذه المعاملة. إذا انتهت المهلة، ابحث عن المعاملة بقيمة التجزئة المعروضة قبل إعادة المحاولة.

### النقل مع احتجاز مؤقت {#transfer-with-a-temporary-hold}

استخدم معرّف RWA المولَّد الذي تُرجعه السلسلة. يفترض هذا المثال أن `alice` هي المالكة، وأنها مضبوطة أيضًا كمتحكّم مع تفعيل `hold_enabled`.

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

أرسل `ReleaseRwa` بعد نجاح العملية خارج السلسلة:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### إضافة الضوابط وبيانات المراجعة الوصفية {#add-controls-and-audit-metadata}

الضوابط والبيانات الوصفية منفصلتان. استخدم الضوابط لسياسة المتحكّم، والبيانات الوصفية للحقائق التي تحتاج التطبيقات أو المراجعون إلى عرضها:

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

### استرداد كمية أو إخراجها من التداول {#redeem-or-retire-quantity}

أرسل `RedeemRwa` بعد أن يُسلَّم الأصل الممثَّل خارج السلسلة أو يُستهلك أو يُخرج من الخدمة أو يُزال من التداول بأي طريقة أخرى. ويطرح ذلك الكمية المرسلة من الوحدة نهائيًا. ويجب أن يكون `redeem_enabled` مُفعَّلًا في الوحدة. ويجب أن يكون الموقّع هو المالك أو متحكّمًا.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### التجميد أثناء مراجعة الامتثال {#freeze-during-compliance-review}

أرسل `FreezeRwa` عندما تستلزم مراجعة خارج السلسلة منع عمليات المالك العادية. ويجب أن يكون الموقّع متحكّمًا. ويجب أن يكون `freeze_enabled` مُفعَّلًا في الوحدة.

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

أرسل `UnfreezeRwa` بعد اجتياز المراجعة:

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

### فاتورة مستحقة التحصيل {#invoice-receivable}

مثّل فاتورة على شكل وحدة RWA بتخزين رقم الفاتورة في `primary_reference` وفي البيانات الوصفية. وبعد التسجيل، استخدم المعرّف المولَّد للنقل والاسترداد.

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

عندما يُموَّل المبلغ المستحق التحصيل أو يُدفع، استخدم المعرّف المولَّد لوحدة الفاتورة:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

استردّ المبلغ الممثَّل بعد التسوية خارج السلسلة:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### إخراج رصيد كربون من التداول {#carbon-credit-retirement}

أرسل `RedeemRwa` لإخراج أرصدة الكربون المطالَب بها من التداول. وخزّن الشهادة الصادرة خارج السلسلة أو إثبات السجل الرسمي في البيانات الوصفية:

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

### دمج وحدتين {#merge-two-lots}

ادمج الوحدات عند توحيد مركزين خارج السلسلة. ويجب أن تكون الوحدات الأم في النطاق نفسه وأن تستخدم مواصفة الكمية نفسها. وتولّد بيئة التشغيل معرّف الوحدة الفرعية.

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

للاطلاع على مثال معاملة Python الكامل، راجع [أصول العالم الحقيقي](/ar/guide/tutorials/python.md#real-world-assets).

## مستندات ذات صلة {#related-docs}

- [الأصول](/ar/blockchain/assets.md)
- [البيانات الوصفية](/ar/blockchain/metadata.md)
- [تعليمات Iroha الخاصة](/ar/blockchain/instructions.md)
- [الاستعلامات](/ar/reference/queries.md#assets-nfts-and-rwas)
- [نقاط نهاية Torii](/ar/reference/torii-endpoints.md#app-and-sora-route-families)
