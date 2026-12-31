---
translation_locale: ar
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# رعاية الرسوم لمساحة بيانات خاصة {#sponsor-fees-for-a-private-dataspace}

تتيح رعاية الرسوم للمستخدمين إرسال المعاملات من دون امتلاك XOR. ويظل المستخدم هو من يوقّع المعاملة. ويسمّي قسم الرسوم الموقّع برنامج راعٍ، ويأخذ دفتر الأستاذ الرسوم من الرصيد الذي وضعه الراعي في ذلك البرنامج.

برنامج الراعي سجل على السلسلة يملكه حساب واحد. ويتضمن:

1. نسخة، وهي مجموعة ثابتة من القواعد وحدود الإنفاق
2. خزنة، وهي رصيد مخصص لهذا البرنامج وحده
3. مستخدمين مُدرَجين يجوز لهم تحميل الرسوم عليه

يختار العميل برنامجًا واحدًا ونسخة واحدة بالضبط:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

إذا لم يستطع الراعي الدفع، تُرفض المعاملة. ولا يحمّل دفتر الأستاذ المستخدم الرسوم بدلًا منه أبدًا.

تعرض هذه الصفحة نمطين شائعين:

- **عمليات كتابة مجانية للمستخدم**: يدفع الراعي XOR ولا يدفع المستخدم شيئًا.
- **رسوم بالرمز المحلي**: يدفع المستخدم للراعي برمز التطبيق، ويدفع الراعي للشبكة بأصل XOR.

::: warning تعمل الرعاية على دفتر الأستاذ العالمي فقط
أما مساحة البيانات الخاصة التي تشغّل جذر دفتر أستاذ خاصًا بها فتظل مرتبطة بمنصة SORA Nexus، لكنها تحدد عملة رسومها بنفسها، ولا توجد تلك العملة إلا داخل مساحة البيانات هذه، وترفض برامج الرعاة. ويجب أن يمتلك مستخدموها تلك العملة.
:::

جرّب الرعاية أولًا على Taira أو على شبكة اختبار خاصة. فمساحة البيانات الخاصة الجديدة تغيير في SORA Nexus يجريه المشغّل وتقرّه الحوكمة، ولا تنشأ من إعدادات العميل.

## قيم المثال {#example-values}

تستخدم الأوامر أدناه العناصر النائبة التالية:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

استخدم معرّفات الحسابات المعيارية I105، ما لم تكن في بيئة النشر لديك أسماء مستعارة نشطة للحسابات نفسها.

## 1. إعداد مساحة البيانات {#_1-prepare-the-dataspace}

ابدأ من فهرس مساحات البيانات الخاصة وأعمال التوجيه الموضحة في [الاتصال بمساحات بيانات SORA Nexus](/ar/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). يبدو المقتطف الموجّه إلى المشغّل كما يلي:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

يكون المسار `public` أو `restricted`. ويُشتق معرّف مساحة البيانات من `manifest_hash`. وتطابق قاعدة التوجيه حسابًا واحدًا بالضبط، أو اسم تعليمة، أو كليهما.

لا ينشئ إدخال كتالوج مساحة البيانات جذرًا موقّعًا بصورة مستقلة. تظل مساحة البيانات التي لها جذر خاص بها مرتبطة بمنصة SORA Nexus، لكن لها عملة رسوم وسياسة مثبتتين خاصتين بها؛ ولا تستطيع خزائن الرعاية العامة تفويض رسوم جذرها الخاص. حدد جذر التنفيذ قبل تصميم الرعاية.

قبل الانتقال إلى معاملات المستخدمين، تحقق مما يلي:

- يظهر المسار الخاص في استجابة `/status` من العقدة
- تُقبل حسابات المستخدمين عبر تدفق إعداد الحسابات الخاص لديك
- حساب الراعي موجود
- تسمّي سياسة رسوم الشبكة حسابًا للحفظ الأمين لأموال الرعاة (الخطوة 5)

## 2. تسجيل الأصول في مساحة البيانات {#_2-register-assets-in-the-dataspace}

سجّل تعريفات الأصول التي سيحوزها المستخدمون داخل مساحة البيانات الخاصة قبل ربطها بمنطق التطبيق. ولنمط الرسوم بالرمز المحلي، يستخدم هذا الدرس التعليمي `usage#billing.team`:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

أولًا، أعدّ النطاق وإيجار SNS اللذين يملكان مساحة أسماء الأصل. أنشئ طلب نية `AliasSetupPlanRequestV1` خاليًا من الأسرار لـ `$BILLING_DOMAIN`، متضمنًا معرّف مساحة البيانات الرقمي `team`، والمالك بالصيغة المعيارية، ومدة الإيجار، وقيد عرض السعر الحالي:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

ثم سجّل تعريف الأصل. القيمة المعيارية لـ `--id` هي معرّف تعريف الأصل على مستوى الشبكة. أما الاسم المستعار فهو ما ينبغي أن يستخدمه المطوّرون والمستخدمون النهائيون في شيفرة مساحة البيانات:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

سُكّ الرمز المحلي أو انقله إلى المستخدم أثناء إعداد حسابه:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

تحقق من رصيد المستخدم:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

استخدم النمط نفسه لأصول التطبيق في مساحة البيانات. سجّل تعريف أصل واحدًا لكل رمز، وامنح كلًا منها اسمًا مستعارًا في مساحة البيانات، وأشر إلى الاسم المستعار من شيفرة SDK بدلًا من تثبيت معرّفات تعريفات الأصول المعيارية في الشيفرة.

## 3. تسجيل الأسماء المستعارة للمستخدمين {#_3-register-user-aliases}

تظل الحسابات معرّفات حسابات معيارية I105. والأسماء الظاهرة للمستخدمين هي أسماء مستعارة للحسابات، وينبغي أن تكون أسماءً غير حساسة مثل `alice@team` أو `alice@members.team`. لا تستخدم أرقام الهواتف أو عناوين البريد الإلكتروني أسماءً مستعارة، فمكانها تدفق المعرّفات الخاصة في القسم التالي.

يستخدم إعداد الأسماء المستعارة أداة التخطيط التصريحية نفسها المستخدمة لإعداد النطاقات. اجعل SDK أو خدمة إعداد الحسابات تنشئ قصد `AliasSetupPlanRequestV1` خاليًا من الأسرار، يستهدف فيه إدخال الاسم المستعار للحساب `$USER`، ويختار الدور الأساسي، ويثبّت المعرّف الرقمي لمساحة البيانات، ويحمل قيد التقدير الحالي للإيجار. ثم ضع الخطة وطبّقها في معاملة ذرية واحدة:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

إذا كان ينبغي ألا يدفع المستخدم XOR، فاستخدم خدمة إعداد الحسابات المعتمدة التي تدعم الرعاية لإنشاء معاملة الإعداد وإرسالها. لا تقسّم الحصول على الإيجار وربط الاسم المستعار إلى معاملتي تطبيق مستقلتين.

بعد ربط الاسم المستعار، تحقق منه عبر CLI:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

لإنشاء حسابات جديدة، يُفضَّل استخدام خدمة إعداد حسابات تبني `NewAccount` مع `uaid` ثابت، ومع `label` أولي عند الحاجة. أما الأمر البسيط `account register --id` فلا يسجّل إلا معرّف الحساب المعياري.

## 4. الحفاظ على خصوصية أرقام الهواتف وعناوين البريد الإلكتروني {#_4-keep-phone-numbers-and-email-addresses-private}

الاسم المستعار للحساب مرجع علني، ويجب ألا يحتوي على رقم هاتف خاص أو عنوان بريد إلكتروني. أبقِ بيانات الاتصال الخاصة خارج البيانات الوصفية للمعاملات وسجلات التشغيل وحالة العالم.

إذا كان من الضروري العثور على المستخدمين برقم الهاتف أو عنوان البريد الإلكتروني، فاستخدم [مطالبة معرّف RAM-LFE](/ar/blockchain/ram-lfe.md#claim-an-identifier). فهي لا تخزّن في دفتر الأستاذ إلا معرّفًا معتمًا، لكن مالك السياسة والعقدة التي تقدّم الخدمة يريان القيمة الأصلية. والمطالبات على مدخلات مشفّرة غير متاحة. ولا تعتمد رعاية الرسوم على هذه الخطوة.

## 5. التحقق من سياسة الرسوم {#_5-check-the-fee-policy}

الرسوم جزء من حالة السلسلة، وليست من إعدادات العقدة. وتحدد كتلة التكوين معلمة مخصصة واحدة باسم `root_fees_v1`:

| الحقل | المعنى |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | عملة الرسوم. وهي على دفتر الأستاذ العالمي XOR الخاص بالشبكة |
| `fee_sink_account_id` | الحساب الذي يتلقى الرسوم التي تُنقل بدلًا من أن تُحرق |
| `sponsor_vault_custody_account_id` | الحساب الذي يحتفظ بأرصدة جميع برامج الرعاة |
| `successful_claim_fee_exempt_authorities` | الحسابات التي لا تدفع رسومًا عن مطالبة XOR علنية ناجحة |
| `base_fee` | رسم يُفرض على كل معاملة عادية |
| `per_byte_fee` | رسم عن كل بايت من المعاملة الموقّعة |
| `per_instruction_fee` | رسم عن كل تعليمة أصلية |
| `per_gas_unit_fee` | رسم عن كل وحدة من غاز التنفيذ المقيس |

يضبط قالب التكوين في SORA Nexus القيمة `per_instruction_fee` على `0.001`، والقيمة `per_gas_unit_fee` على `0.00005`، والسعرين الآخرين على `0`. وتستطيع الحوكمة تغيير الأسعار وحساب تلقي الرسوم، ويسري التغيير من الكتلة التالية. أما العملة وحساب الحفظ الأمين لأموال الرعاة فلا يمكن تغييرهما بعد كتلة التكوين.

تُحرق رسوم الشبكة. وتدفع المعاملة الناجحة عن العمل الذي أنجزته، ولا تتجاوز أبدًا الحد الذي وقّعت عليه. وتدفع المعاملة التي تُرفض أثناء تنفيذها عن عملها أيضًا. أما المعاملة المرفوضة عند القبول فلا تدفع شيئًا.

## 6. إنشاء الراعي وتمويله {#_6-create-and-fund-the-sponsor}

ولّد زوج مفاتيح للراعي عند الحاجة:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

حوّل المفتاح العام إلى تنسيق الحساب المستخدم في شبكتك:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

سجّل حساب الراعي عبر تدفق إعداد الحسابات الخاص لديك:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

أرسل XOR إلى الراعي من حساب خزانة أو حساب مطالبة أو أي حساب ممول آخر:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

يجب أن تستخدم أصول خزنة الراعي سياسة الرصيد `Global`. تمويل الحساب العادي للراعي وحده لا يمول خزنة البرنامج المعزولة، ولا يمكن لبرنامج واحد استهلاك رصيد برنامج آخر.

للتجارب التمهيدية على Taira، استخدم الصنبور العام كما هو موضح في [الحصول على XOR للاختبار على Taira](/ar/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### كتابة النسخة {#write-the-revision}

احفظ القواعد والحدود في الملف `revision.json`. تدفع هذه النسخة عن عمليات نقل رمز التطبيق وعن رسائل سجل التشغيل، وللمستخدمين المُدرَجين فقط:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- تسرد القاعدة عمليات محددة بالضبط. ولا توجد أحرف بدل، وقاعدة المنع المطابقة تتغلب على قاعدة السماح. ويمكن للمحددات أيضًا تسمية عقد منشور مع قيمة تجزئة شيفرته ونقاط دخوله، أو قيمة تجزئة محددة لبرنامج IVM، أو عمليات متعددة التوقيعات.
- `per_transaction` هو أقصى ما يمكن أن تكلّفه معاملة واحدة. وتنطبق الحدود الأخرى على الكتلة، وعلى البرنامج بأكمله، وعلى المستخدم الواحد في حقبة طولها `epoch_length_blocks`. ويجب أن تكون القيم الأربع كلها أكبر من الصفر.
- `reserve_floor` هو الرصيد الذي لا يجوز للرعاية استخدامه.
- لا يمكن تعديل النسخة. لتغيير قاعدة أو حد، جهّز النسخة 2.

### إنشاء البرنامج وتمويله وتفعيله {#create-fund-and-activate-the-program}

يوقّع الراعي هذه التعليمات الخمس بهذا الترتيب. لا تتضمن CLI أمرًا مخصصًا لها، لذا يستخدم هذا المثال حزمة SDK الخاصة بـ Python:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` هو الحساب الوحيد الذي يستطيع تلقي عملية سحب من الخزنة. ويجب أن يكون مسجّلًا، ولا يمكن تغييره لاحقًا. و`activate_at_height` هو أقرب كتلة يمكن أن يبدأ عندها سريان النسخة. ويُرفض التفعيل ما لم يكن للبرنامج مستخدم مُدرَج واحد على الأقل أو يكن البرنامج الافتراضي لمساحة بيانات، وما لم تحتوِ خزنته على ما لا يقل عن مجموع `reserve_floor` و`per_transaction`.

يستطيع الراعي تفويض هذا العمل. يتيح `CanManageFeeSponsorProgram` لحساب آخر إدارة جميع برامج راعٍ واحد. ويتيح `CanEnrollFeeSponsorProgram` لحساب إدراج المستخدمين في برنامج واحد وإزالتهم منه. ولا يستطيع السحب إلا الراعي نفسه.

## 7. إدراج مستخدم {#_7-enroll-a-user}

أدرج كل حساب مستخدم إضافي في البرنامج، من خدمة إعداد الحسابات لديك مثلًا:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

يمكنك إدراج معرّف حساب قبل وجود الحساب. وتستطيع أول معاملة مرعية له عندئذٍ أن تسجّله، إذا سمحت إحدى القواعد بتلك التعليمة. ولا يمنح الإدراج إذنًا بتنفيذ أي تعليمة.

لتغطية كل من تُوجَّه معاملاته إلى مساحة بياناتك، اضبط نمط الأهلية في النسخة على `enrolled_or_route_default`، واطلب من المشغّلين تسمية البرنامج في فهرس مساحات البيانات:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

تسبق قاعدة الرفض قاعدة السماح. يمنح `fee_sponsor_program_id` لمساحة البيانات الأهلية عبر المسار الافتراضي فقط إذا سمحت المراجعة النشطة بذلك؛ وتظل المعاملة ملزمة بتسمية البرنامج والمراجعة المحددين بدقة. يمكن تأجيل التفعيل حتى تنتهي التخصيصات المعلقة من المراجعة السابقة.

لخدمات إعداد الحسابات، سجّل ما يلي:

- حساب المستخدم
- برنامج الراعي ونسخته
- مساحة البيانات أو التطبيق
- تذكرة الموافقة أو قرار الحوكمة

## 8. إرسال معاملة مرعية {#_8-submit-a-sponsored-transaction}

اختر البرنامج باستخدام خيارات الرسوم العامة:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

يتبع كل إرسال التسلسل نفسه. وتنفّذه CLI وأدوات SDK المساعدة نيابةً عنك:

1. ابنِ المعاملة غير الموقّعة بالضبط مع البرنامج والنسخة.
2. وقّع `POST /v1/fees/quote` بمفتاح المستخدم. تجيب العقدة بالرسوم، والسعة المتبقية للبرنامج، وحد أقصى لكل رسم.
3. ضع تلك الحدود القصوى في المعاملة، ثم وقّعها وأرسلها.

لا يحجز التقدير أموالًا. تتحقق العقدة مرة أخرى عند قبول المعاملة، ثم تحجز الحد الأقصى الموقّع إلى أن تصبح الكتلة نهائية.

| SDK | اختيار الراعي | طلب التقدير والتوقيع | قراءة البرنامج |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

لا تضع إعدادات الرسوم في البيانات الوصفية للمعاملة. فالمفاتيح `fee_sponsor` و`gas_asset_id` و`gas_limit` مرفوضة.

## النمط 1: المستخدمون لا يدفعون أي رسوم {#pattern-1-users-pay-no-fees}

استخدم هذا عندما يتحمل التطبيق أو المشغّل جميع رسوم الشبكة.

قائمة تحقق للمطوّر:

1. أبقِ حمولة معاملة المستخدم المعتادة دون تغيير.
2. اختر برنامج الراعي ونسخته دافعًا للرسوم.
3. اطلب التقدير، ثم وقّع بصفتك المستخدم.
4. أرسل عبر مسار توجيه مساحة البيانات الخاصة.

لا يحتاج حساب المستخدم إلى رصيد XOR. ويجب أن تحتفظ خزنة البرنامج بما يكفي من XOR فوق `reserve_floor` لتغطية الرسوم.

## النمط 2: المستخدمون يدفعون برمز محلي {#pattern-2-users-pay-a-local-token}

استخدم هذا عندما ينبغي ألا يحوز المستخدمون XOR، لكن مساحة البيانات تحتاج مع ذلك إلى رسوم داخلية للتطبيق أو إنفاق من رصيد أو رمز حصة استخدام.

في هذا النمط يكون الدفع بالرمز المحلي دفعًا للتطبيق. وليس هذا الرمز أصل رسوم الشبكة. ويظل الراعي يدفع رسوم الشبكة بأصل XOR.

استخدم مثلًا رمزًا محليًا في مساحة البيانات الخاصة:

```text
usage#billing.team
```

موّل المستخدمين بالرمز `usage#billing.team` أثناء إعداد الحساب أو تجديد الاشتراك أو تخصيص حصة الاستخدام. ثم اجعل معاملة المستخدم ذرية:

1. انقل الرموز المحلية من المستخدم إلى الراعي
2. نفّذ عملية التطبيق المطلوبة
3. اختر برنامج الراعي كي يدفع الراعي XOR

أبسط اختبار أولي عبر CLI هو نقل الرمز المحلي وحده برعاية تُدفع بأصل XOR:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

في التطبيق الحقيقي، لا ترسل الدفع بالرمز المحلي في معاملة منفصلة لا يُضمن نجاحها. ابنِ معاملة موقّعة واحدة تحتوي على الدفع وتعليمة العمل معًا، أو وفّر نقطة دخول في عقد تحصّل الرمز المحلي قبل تطبيق عملية العمل.

احتفظ بسياسة التحويل في تطبيقك أو عقدك:

- كم وحدة من الرمز المحلي تكلّف كل عملية
- كيف تتحول تدفقات الرمز المحلي الواردة إلى تعبئات لرصيد الراعي من XOR
- ماذا يحدث عندما يكون رصيد المستخدم منخفضًا جدًا
- ما يحدث عند نفاد خزنة البرنامج أو ميزانيته

يجب أن تطابق كل تعليمة في المعاملة قاعدة سماح في نسخة البرنامج، بما في ذلك نقل الرمز.

## تشخيص فشل المعاملات المرعية {#debug-failed-sponsored-transactions}

يحمل الرفض رمزًا ثابتًا، ويبيّن هل قد تفيد إعادة المحاولة، وارتفاع دفتر الأستاذ، والبرنامج والنسخة:

| الرمز | ما يجب التحقق منه |
| --- | --- |
| `program_not_found`، `revision_not_found` | معرّف البرنامج أو رقم النسخة في الطلب. |
| `program_not_active`، `revision_not_active` | البرنامج في مرحلة التجهيز أو متوقف مؤقتًا أو قيد الإغلاق، أو أن نسخة أخرى هي النشطة. |
| `beneficiary_not_eligible` | المستخدم غير مُدرَج، وليس لمسار التوجيه برنامج افتراضي مطابق. |
| `operation_not_allowed`، `operation_denied` | لا توجد قاعدة سماح تطابق إحدى التعليمات، أو توجد قاعدة منع تطابقها. |
| `fee_asset_not_covered` | لا تتضمن النسخة ميزانية لعملة الرسوم. |
| `program_transaction_limit_exceeded` | الرسوم أعلى من `per_transaction`. |
| `program_block_budget_exhausted` | انتظر الكتلة التالية. |
| `program_epoch_budget_exhausted`، `beneficiary_epoch_budget_exhausted` | انتظر الحقبة التالية، أو فعّل نسخة بحد أعلى. |
| `vault_insufficient` | موّل البرنامج. يجب أن يبقى الرصيد فوق `reserve_floor`. |
| `invalid_gas_limit`, `signed_limit_exceeded` | حد الغاز والقيم القصوى الموقّعة مقارنة بعرض رسوم جديد. |
| `invalid_program_configuration` | تشغّل مساحة البيانات جذر دفتر أستاذ خاصًا بها، أو أن سجل البرنامج غير صالح. |

احتفظ بتجزئة المعاملة الأصلية وتفاصيل رفض الرسوم عند التحقيق في إرسال ذي نتيجة ملتبسة. تأكد من حالته قبل إنشاء بديل.

عند تصحيح أخطاء النمط 2، تحقق أيضًا من XOR المتاح لدى الراعي، الذي تستخدمه لإعادة تعبئة الخزنة، ومن رصيد الرموز لدى المستخدم:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## إدارة الراعي {#operate-the-sponsor}

تعامل مع الراعي على أنه حساب خزانة:

- احتفظ بمفاتيح منفصلة للراعي لشبكة الاختبار وبيئة التجهيز والشبكة الرئيسية
- أصدر تنبيهًا قبل أن يصل رصيد الخزنة إلى `reserve_floor`
- اضبط حدودًا تلائم حركة المعاملات المقيسة، مع قيمة منخفضة لـ `per_beneficiary_epoch`
- قيّد معدل عمليات الكتابة المرعية في تطبيقك أو بوابتك
- ألغِ إدراج المستخدمين عندما يغادرون مساحة البيانات
- طابِق قيم تجزئة معاملات المستخدمين والمدفوعات بالرمز المحلي وإيصال الرسوم في نتيجة كل معاملة

أوقف مستخدمًا واحدًا باستخدام `UnenrollFeeSponsorBeneficiary`. وأوقف البرنامج بأكمله باستخدام `PauseFeeSponsorProgram`:

| التعليمة | الأثر |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | ترفض أي رعاية جديدة. ويمكن السحب من الخزنة |
| `BeginCloseFeeSponsorProgram` | تبدأ إغلاق برنامج متوقف مؤقتًا |
| `WithdrawFeeSponsorProgram` | ترسل رصيد الخزنة إلى حساب الصرف لبرنامج متوقف مؤقتًا أو قيد الإغلاق |
| `CloseFeeSponsorProgram` | تغلق البرنامج نهائيًا. ولا يمكن استخدام اسمه مرة أخرى |

تتضمن حزمة SDK الخاصة بـ Python دالة بناء لكل تعليمة منها، مثل `Instruction.pause_fee_sponsor_program`.

## صفحات ذات صلة {#related-pages}

- [الاتصال بمساحات بيانات SORA Nexus](/ar/get-started/sora-nexus-dataspaces.md)
- [تشغيل Iroha 3 عبر CLI](/ar/get-started/operate-iroha-via-cli.md)
- [الأصول](/ar/blockchain/assets.md)
- [الأذونات](/ar/blockchain/permissions.md)
- [رموز الأذونات](/ar/reference/permissions.md)
- [سياسة الرسوم ودورة حياة البرنامج وبروتوكول التسعير](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [تعليمات برنامج الرعاية ذات الأنواع المحددة](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
