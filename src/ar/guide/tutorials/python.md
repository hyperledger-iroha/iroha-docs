---
translation_locale: ar
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[تنفيذ التحويل](/ar/guide/tutorials/index.md#run-the-transfer)

`iroha-python` هي حزمة SDK للغة Python. استخدمها لقراءة حالة دفتر الأستاذ، وبناء المعاملات وتوقيعها، وانتظار النهائية، وبث الأحداث. وتحتاج إلى Python 3.10 أو أحدث. ابنِها من نسخة المصدر نفسها التي بُنيت منها العقدة، كي تستخدما صيغة الإرسال نفسها.

يعمل [البدء السريع](#quickstart) على شبكة محلية. أما الأمثلة اللاحقة فتستهدف Taira العامة على `https://taira.sora.org`. وقد يكون المسار للقراءة فقط ويتطلب مع ذلك توقيع حساب معياريًا أو توقيع مشغّل خاصًا بالشبكة المحددة بالضبط؛ وتلك الأمثلة معلَّمة على حدة. والأمثلة التي تغيّر الحالة قوالب معاملات، وتتطلب قبل إرسالها حساب تفويض حقيقيًا على Taira، ومفتاحًا خاصًا، وقصد دفع رسوم محدد النوع، وما يكفي من XOR على شبكة الاختبار، والمصادقة التي يتطلبها المسار المستهدف.

استخدم الأمثلة بهذا الترتيب:

| المرحلة | هل تُشغَّل على Taira العامة؟ | ما تحتاج إليه |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| استدعاءات القراءة المجهولة الهوية | نعم | حزم wheel المثبّتة لـ SDK إضافةً إلى اتصال بالشبكة |
| القراءات المصادَق عليها بحساب أو بمشغّل | بهويتك المقبولة أنت فقط | قيمة `NetworkId` الدقيقة لشبكة Taira ومفتاح الحساب أو المشغّل المقابل |
| التوقيع المحلي ودوال بناء التعليمات | لا استدعاء للشبكة قبل `submit()` | الإضافة الأصلية ومواد مفاتيحك |
| المعاملات واستدعاءات الخدمات التي تغيّر الحالة | بحسابك الممول أنت فقط | حساب التفويض، والمفتاح الخاص، وقيمة `NetworkId` الدقيقة لشبكة Taira، وقصد رسوم محدد النوع، ورصيد من أصل الرسوم، والرموز المميزة للمسارات |
| برامج ترميز إطارات Connect، وأدوات التشفير وGPU المساعدة | محليًا فقط | الإضافة الأصلية؛ وتحتاج أدوات GPU المساعدة أيضًا إلى واجهة خلفية تدعم CUDA |

## التثبيت {#install}

ابنِ حزمتي wheel من جذر مستودع Iroha، عند النسخة التي تشغّلها عقدتك. وتحتاج إلى سلسلة أدوات Rust المثبّتة لبناء حزمة wheel الأصلية:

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

يحتاج البث عبر WebSockets أيضًا إلى الحزمة `websocket-client`، التي تثبّتها الإضافة الاختيارية `ws`. تحقق من تحميل الدوال الأصلية المصدَّرة:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

تتطلب منشئات الحسابات، والمحللات الدقيقة لصيغة I105، ودوال بناء التعليمات، والتوقيع، والتشفير، وأدوات SoraFS الأصلية المساعدة، وأدوات GPU المساعدة، وبرامج ترميز إطارات Connect حزمة wheel الأصلية. ويقبل التحقق من الحسابات كل خوارزميات المفاتيح في هذا الإصدار وسياسات التوقيع المتعدد الموزونة الكاملة؛ ويرفض المسافات البيضاء المحيطة والمفاتيح غير السليمة. ويؤدي غياب التحقق الأصلي إلى إخفاق صريح. وتستطيع الحزمة المنفصلة `iroha-torii-client` إرسال طلبات HTTP مجهولة الهوية من دون حزمة wheel الأصلية، لكن عملياتها على الحسابات ما زالت تحتاج إليها.

## البدء السريع {#quickstart}

يستخدم هذا البرنامج المتغيرات من [إعداد شبكة محلية](/ar/guide/tutorials/index.md#prepare-a-local-network).

### الاتصال {#connect}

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

`chain_discriminant` هو الرقم الذي تحمله معرّفات الحسابات بوصفه بادئة العنوان. وقيمته 753 على شبكة محلية مولّدة و369 على Taira.

### القراءة {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### الإرسال والتأكيد {#submit-and-confirm}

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

تتطلب `quote_and_sign` استخدام HTTPS. في هذه الشبكة المحلية التي تستخدم HTTP، يحدد `charge_limits` الحد الأقصى للرسوم بمقدار 1 XOR. استخدم `draft.sign` مع مفتاح Ed25519 الخاص لتوقيع المعاملة بهذا الحد.

تعود `submit_transaction_envelope_and_wait` عندما تصبح المعاملة `Applied`. احفظ قيمة التجزئة قبل الإرسال. وإذا انقطع الاتصال أو انتهت مهلة الانتظار، فاقرأ الحالة مرة أخرى بدلًا من إرسال معاملة جديدة:

```python
print(client.get_transaction_status(tx_hash))
```

### بث الأحداث {#stream-events}

::: warning
البث مباشر فقط. وهو لا يرسل الأحداث التي وقعت قبل فتحه، لذا افتحه في خيط آخر قبل الإرسال.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### معالجة الأخطاء {#handle-errors}

| الاستثناء | المعنى |
| --- | --- |
| `ToriiError` | رفض Torii الطلب. اقرأ `status` و`code` و`message` و`reject_code`. |
| `ToriiQueryError`، `ListQueryError` | استعلام المجموعة غير صالح. |
| `TransactionStatusError` | رُفضت المعاملة أو انتهت صلاحيتها. اقرأ `hash_hex` و`status`. |
| `SseStreamError` | انتهى بث الأحداث بخطأ. اقرأ `code` و`dropped_messages`. |

الخطأ الذي يُرمى بعد إرسال معاملة موقّعة يحمل الخاصية `signed_transaction_hash_hex`. استخدمها للبحث عن النتيجة.

## الإعداد المشترك {#shared-setup}

استخدم هذا الإعداد للقوالب التي تغيّر الحالة. واستبدل قبل الإرسال كل قيمة نائبة بحساب تفويض على Taira ومفتاح خاص ورمز مميز ومعرّفات أصول وحسابات من بيئة النشر لديك.

`authority` هو الحساب الذي يوقّع المعاملة، ويجب أن يطابقه `private_key`. وتشتق الأمثلة معرّف الحساب من المفتاح. وترتبط المعاملات بقيمة `NetworkId` الدقيقة لشبكة Taira المشتقة من كتلة التكوين؛ أما UUID السلسلة فتسمية لبيئة النشر، لا هوية للمعاملة. وتستخدم الرسوم قصد دفع محدد النوع وتقديرًا مباشرًا دقيقًا، بمعزل عن البيانات الوصفية للتطبيق. والقيم النائبة أدناه غير صالحة عمدًا كي لا تُرسل بالخطأ.

تغيّر إعادة ضبط Taira معرّف الشبكة. قارن قيمتك بالقيمة التي تعلنها الشبكة وبإعلان المشغّل:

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

تقتصر استدعاءات `Instruction.*` على بناء حمولات التعليمات. أما `submit()` فهي النقطة التي تحصل فيها حزمة SDK على تقدير الرسوم المباشر، وتوقّع الحمولة نفسها التي شملها التقدير، وترسلها إلى Torii، وتنتظر حالة.

## الرسوم والغاز {#fees-and-gas}

تحتاج معاملات الكتابة إلى `FeePaymentIntent` محدد النوع ورصيد ممول من أصل الرسوم. وعلى Taira يموّل الصنبور العام الحسابات بأصل XOR للاختبار. وترسل حزمة Python SDK الحمولة الثابتة غير الموقّعة إلى Torii للحصول على تقدير رسوم دقيق، وتتحقق من أن التقدير لم يبدّل الدافع أو الحمولة، ثم توقّع القصد الذي شمله التقدير. ولا تضع اختيار الرسوم في البيانات الوصفية للمعاملة.

تبدأ الدالة المساعدة `submit()` أعلاه بقصد يدفع رسومه حساب التفويض، وتُترك حدود الرسوم فيه فارغة عمدًا. وتملؤها `quote_and_sign()` من التقدير المباشر قبل التوقيع:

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

قبل إرسال عمليات الكتابة، تأكد من أن حساب التفويض يملك ما يكفي من أصل الرسوم. ومعرّف الأصل خاص بكل شبكة؛ وهذا هو XOR على Taira:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

تحقق من أن التقدير المباشر يفرض الرسوم بأصل `FEE_ASSET_DEFINITION`؛ فالمعاملة لا تختار ذلك الأصل عبر البيانات الوصفية.

البيانات الوصفية للتطبيق اختيارية ولا دلالة لها على الرسوم:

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

إذا حذفت نية الرسوم، أو قبلت عرض رسوم لأصل غير متوقع، أو غيّرت الحمولة بعد تسعيرها، أو وقّعت بحساب غير ممول، فيجب ألا تُرسل المعاملة.

## قراءات مجهولة الهوية من Taira {#anonymous-taira-reads}

تستخدم هذه الاستدعاءات مسارات Taira التي تسمح حدود فهرسها بعمليات قراءة مجهولة:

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

لا تحتوي الصفحة على `total` إلا عندما يضبط الطلب `include_total=True`.

يتطلب `/v1/time/status` وكل لقطة مشغّل من `/v1/sumeragi/*` توقيع مشغّل خاصًا بالشبكة المحددة بالضبط، مع أنها لا تغيّر الحالة. استخدم `request_json("GET", "/status")` لحمولة حالة العقدة المتاحة من دون هوية، وإعداد المشغّل أدناه لتشخيص الإجماع أو الساعة المحلية للعقدة. أما حالة جلسة Connect فمسار بروتوكول منفصل، ويتطلب رمز الإدارة المميز لتلك الجلسة.

## دوال بناء التعليمات {#instruction-builders}

توفر حزمة SDK دوال بناء محددة الأنواع لأكثر عائلات التعليمات شيوعًا. ويمكن [استيراد](#json-escape-hatch) التعليمات الأخرى من CLI أو من حزمة SDK أخرى. والمقتطفات التالية قوالب معاملات تغيّر دفتر الأستاذ. ولم تُرسل إلى شبكة الاختبار العامة Taira، لأن ذلك يتطلب حساب توقيع.

فضّل الدوال المساعدة محددة الأنواع حيثما وُجدت: فهي توحّد قيم Python وتفشل مبكرًا عند الأشكال غير الصالحة. ولا تستخدم `Instruction.from_json` إلا عندما تحتاج إلى نوع تعليمة ليس له دالة مساعدة في Python.

| عائلة التعليمات | واجهة Python |
| --- | --- |
| التسجيل | `register_account`، `register_asset_definition`، `register_dataspace_asset_definition`، `register_rwa`، `register_time_trigger`، `register_precommit_trigger`، `register_scheduled_contract_call`؛ و`register_domain` محجوزة لأدوات كتلة التكوين/التهيئة الأولية |
| إلغاء التسجيل | `unregister_trigger` |
| السكّ/الحرق | `mint_asset_quantity`، `burn_asset_quantity`، `mint_trigger_repetitions`، `burn_trigger_repetitions` |
| النقل | `transfer_asset_quantity`، `transfer_asset_batch`، `transfer_domain`، `transfer_asset_definition`، `transfer_nft`، `transfer_rwa`، `force_transfer_rwa` |
| البيانات الوصفية والضوابط | `set_account_key_value`، `remove_account_key_value`، `set_asset_transfer_availability`، `set_rwa_controls`، `set_rwa_key_value`، `remove_rwa_key_value` |
| الأذونات | `grant_account_permission`، `revoke_account_permission` |
| دورة حياة RWA | `merge_rwas`، `redeem_rwa`، `freeze_rwa`، `unfreeze_rwa`، `hold_rwa`، `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| امتدادات إعادة الشراء/التسوية | `repo_initiate`، `repo_unwind`، `repo_margin_call`، `settlement_dvp`، `settlement_pvp` |
| أقفال الأصول المدمجة | `open_asset_lock`، `drawdown_asset_lock`، `cancel_asset_lock`، `expire_asset_lock`، إضافةً إلى دوال العميل المساعدة `*_and_wait` |
| الضمان المشروط | `open_conditional_escrow`، `attest_escrow_condition`، `expire_conditional_escrow`، إضافةً إلى دوال العميل المساعدة `*_and_wait` |
| استدعاءات العقود | `TransactionDraft.add_contract_call` |
| الأدوار وتسجيل رموز NFT والمعلمات والأنواع الأخرى | `Instruction.from_json` مع تعليمة مرمّزة |

للمدفوعات المشروطة على نمط الضمان، راجع [الضمان المدمج للأصول](/ar/blockchain/escrow.md#python-asset-locks). وتتضمن Python دوال مساعدة لأقفال الأصول العامة وللضمان المشروط، لكنها لا تتضمن دوال مساعدة لضمان السوق.

### إعداد النطاقات ثم تسجيل الحسابات والأصول {#set-up-domains-then-register-accounts-and-assets}

يمر الإنشاء العادي للنطاقات عبر مخطّط الأسماء المستعارة التصريحي كي يجري التحقق معًا من إيجار SNS وصلاحيات المالك وقيد التقدير وحالة النطاق. أنشئ قصد `AliasSetupPlanRequestV1` خاليًا من الأسرار باستخدام حزمة SDK لديك أو خدمة إعداد الحسابات، ثم استخدم `iroha app alias setup plan` و`iroha app alias setup apply`. وترفض وحدة التنفيذ الافتراضية `Instruction.register_domain` بعد كتلة التكوين.

بعد اعتماد خطة إعداد النطاق، سجّل الكائنات التي يملكها النطاق. وعلى شبكة مشتركة مثل Taira، استخدم نطاقًا ومساحة أسماء للحسابات مخصصين لك.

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

يملك حساب تفويض المعاملة التعريف الجديد. وقيمة `balance_scope_policy` هي `Global` أو `DataspaceRestricted`. ويقبل `mintable` القيم `Infinitely` أو `Once` أو `Not` أو `Limited(n)` التي يقبلها نموذج البيانات. ولا تضع `scale` لأصل عددي غير مقيّد.

### سكّ الأصول وحرقها ونقلها {#mint-burn-and-transfer-assets}

تستخدم هذه الاستدعاءات معرّف أصل موجودًا. سجّل تعريف الأصل أولًا، ثم ابنِ معرّف الأصل المحدد للحساب الذي يملك الأصل: `<definition-id>#<account-id>`، متبوعًا بـ `#dataspace:<id>` لرصيد مقيّد بمساحة بيانات واحدة.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### نقل الملكية {#transfer-ownership}

يغيّر نقل الملكية من يتحكم في النطاق أو تعريف الأصل أو رمز NFT. استخدم المالك الحالي حسابَ تفويض للمعاملة.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### تعيين البيانات الوصفية وإزالتها {#set-and-remove-metadata}

يجب أن تكون قيم البيانات الوصفية قابلة للتحويل إلى JSON. وعندما تستخدم `TransactionDraft`، يصبح حساب التفويض في `TransactionConfig` الحساب المستهدف الافتراضي.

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

تستهدف الدالة المساعدة العالية المستوى للمسودة حساب تفويض المعاملة افتراضيًا:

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

### أصول العالم الحقيقي {#real-world-assets}

ترفض وحدة التنفيذ الافتراضية تعليمات RWA، لذا تحتاج هذه الأمثلة إلى شبكة تقبلها وحدة التنفيذ فيها. راجع [أصول العالم الحقيقي](/ar/blockchain/rwas.md).

تستخدم دوال RWA المساعدة حمولات قابلة للتحويل إلى JSON للبيانات الوصفية الخاصة بالأصل وبيانات المنشأ وسياسة المتحكّم. ولا تقبل `register_rwa` المعامل `id` ولا `owner`: فبيئة التشغيل تولّد `RwaId`، ويصبح حساب تفويض المعاملة المالك الأول.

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

بعد اعتماد معاملة التسجيل، استخدم `FindRwas` أو `/v1/rwas` أو حدث RWA أو مجموعة مسارات المستكشف لمعرفة المعرّف المولّد:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

تستخدم العمليات اللاحقة المعرّف المولّد بالصيغة `hash$domain`:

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

قد يغيّر النقل الكامل قيمة `owned_by` في الوحدة الحالية. أما النقل الجزئي والدمج فينشئان وحدات فرعية مولّدة.

### المحفزات {#triggers}

استخدم الدوال المساعدة لتسجيل المحفزات عندما يكون ما سيُنفَّذ تسلسل تعليمات آخر:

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

لا تشغّل `Instruction.execute_trigger(trigger_id, args=...)` إلا المحفز الذي يعمل بالاستدعاء. ويرفضها دفتر الأستاذ للمحفزات الزمنية ومحفزات ما قبل الاعتماد. وليس في Python دالة مساعدة تسجّل محفزًا يعمل بالاستدعاء، لذا سجّله باستخدام CLI كما هو موضّح في [وصفة المحفزات](/ar/cookbook/triggers.md).

لا يتضمن Torii مسارًا يسرد المحفزات المسجّلة. ويستطيع مشغّل العقدة قراءة سجل عمليات التشغيل المكتملة باستخدام [عميل المشغّل](#governance-runtime-and-admin-surfaces):

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

قيمة `outcome` هي `Success` أو `Failure`. استخدم CLI أو Rust SDK للاستعلام عن المحفزات المسجّلة.

### تعليمات إعادة الشراء والتسوية {#repo-and-settlement-instructions}

تضيف الدوال المساعدة لإعادة الشراء والتسوية الثنائية أنواع تعليمات خاصة بهذا المجال من دون صياغة حمولات Norito يدويًا:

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

يتخذ معرّف التسوية الصيغة `<reference>$<account>`، حيث الحساب هو أحد الحسابات التي تخصم منها التسوية. وقبل الإرسال، يجب على كل حساب آخر يُخصم منه أن يمنح حسابَ التفويض إذن `CanExecuteSettlement` للشروط المحددة بالضبط.

### البديل عبر JSON {#json-escape-hatch}

عندما لا تتوفر دالة مساعدة في Python، ابنِ التعليمة بأداة أخرى واستوردها. يقبل `Instruction.from_json` الصيغة المرمّزة التي تطبعها CLI مع `--emit-instructions`: سلسلة JSON نصية تحمل ترميز Base64 للتعليمة المرمّزة. ولا يقبل كائن JSON مكتوبًا يدويًا لـ `Grant` أو `Register` أو `SetParameter`.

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

يقبل `Instruction.from_norito_bytes` التعليمة المرمّزة نفسها على هيئة بايتات. ولا تستورد التعليمات إلا من أداة تثق بها: فالصيغة المرمّزة لا تُظهر ما تفعله التعليمة.

التزم بمسار المسودة محددة النوع عند حدود المعاملة: فهو يحافظ على قيمة `NetworkId` الدقيقة، وقصد دفع الرسوم، وقاعدة الحصول على التقدير قبل التوقيع. ويتطلب الاستخدام المباشر لـ `TransactionBuilder` القيم نفسها إضافةً إلى تحقق صريح من تقدير مباشر، لذا فهو ليس طريقًا مختصرًا لشيفرة التطبيقات.

للتعليمات المولّدة أو المعتمة، حوّلها إلى JSON ثم أعد قراءتها منه قبل تخزين بيانات الاختبار:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## سير عمل المعاملات {#transaction-workflows}

استخدم `TransactionDraft` للتطبيقات التي تبني عدة تعليمات قبل التوقيع. فالمسودة تتيح لك جمع إعدادات المعاملة مثل `ttl_ms` و`nonce` والبيانات الوصفية في مكان واحد، ثم التوقيع مرة واحدة:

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

صدّر ملف بيان حتميًا من أجل الفحص أو المراجعة أو التسليم إلى المحفظة:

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

أرفق إثبات خصوصية المسار قبل التوقيع عندما يتطلبه المسار المستهدف:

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

## الاستعلامات {#queries}

تعيد المجموعات أصناف بيانات بدلًا من قواميس JSON الخام. ولكل منها الدوال نفسها:

| الدالة | النتيجة |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | صفحة واحدة، مع `items` و`next_cursor` |
| `iter(...)` | كل صف مطابق، صفحة بعد صفحة |
| `rows(select=, aggregate=, ...)` | صفحة واحدة من كائنات JSON بحقول محددة أو مجمّعة |
| `count(filter)` | عدد الصفوف المطابقة |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

يتضمن العميل المجموعات `accounts`، `domains`، `asset_definitions`، `nfts`، `rwas`، `transactions`، `repo_agreements`، `subscription_plans`، `subscriptions`، `contract_activity`، `contract_events`. ولمجموعات السجل التاريخي، مثل `transactions`، ترتيب ثابت من الأحدث إلى الأقدم، وهي ترفض `sort` و`include_total`.

استخدم دوال الطلب العامة المساعدة عندما لا تكون لنقطة نهاية Torii دالة تغليف محددة الأنواع:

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

لكل حساب مجموعاته الخاصة. مرّر معرّف حساب معياريًا بصيغة I105:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

تسرد `client.asset_definitions.holders(definition_id)` الحسابات التي تحمل أصلًا.

## الأحداث {#events}

تعيد `stream_events` سجلًا محدد النوع لكل حدث، مثل `TransactionEvent` أو `BlockEvent` أو `ProofVerifiedEvent`. وتصل الأنواع الأخرى بصيغة `GenericEvent`. مرّر `with_metadata=True` عندما تحتاج إلى اسم حدث SSE ومعرّفه وتلميح إعادة المحاولة والحمولة الخام. والموجز المعياري `/v1/events/sse` مباشر فقط: فهو لا يصدر معرّفات لإعادة القراءة ولا يحتفظ بسجل لها، لذا لا توفر هذه الدوال المساعدة مؤشرًا أو وسيطًا للاستئناف. وتبدأ إعادة الاتصال اشتراكًا جديدًا وقد تترك فجوة؛ فاستخدم `/v1/blocks/stream` من ارتفاع معروف عندما يلزم سجل دفتر الأستاذ الكامل.

يستطيع عامل التصفية استخدام الحقول `tx_status`، `tx_hash`، `tx_block_height`، `tx_lane_id`، `tx_dataspace_id`، `block_status`، `block_height`، `proof_backend`، `proof_call_hash`، `proof_envelope_hash`. ولا يوجد عامل تصفية لأحداث المحفزات. وتنتظر هذه الأمثلة أحداثًا مباشرة، لذا شغّلها على عقدة يكون البث فيها مفعّلًا ونشطًا.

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

## المفاتيح والعناوين {#keys-and-addresses}

توفر حزمة SDK دوال توقيع محلية مساعدة لكل خوارزمية توقيع مصرَّفة ضمن الإضافة الأصلية. ولا تستدعي هذه الدوال Taira، لكنها تتطلب الإضافة الأصلية:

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

تستخدم `generate_keypair()` و`derive_keypair_from_seed()` و`AccountAddress.from_account()` الخوارزمية ML-DSA-65 (`ml-dsa`) ما لم تسمِّ خوارزمية أخرى. ولا تقبل `draft.quote_and_sign()` و`draft.sign()` إلا مفاتيح Ed25519.

استخدم `supported_crypto_algorithms()` لمعرفة ما تدعمه حزمة wheel لديك. وتستخدم الدوال المساعدة العامة التسميات المعيارية للخوارزميات، وتعمل مع Ed25519 وsecp256k1 وML-DSA وGOST وBLS وSM2 عندما تكون تلك الخوارزميات مصرَّفة ضمنها:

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

### خوارزميات التشفير الصينية SM {#chinese-sm-cryptography}

توفر حزمة Python SDK دوال SM2 مساعدة عامة ودوال تسهيلية خاصة بـ SM2. استخدم إعلان قدرات العقدة لاختيار المعرّف المميِّز لـ SM2 الذي تتوقعه الشبكة المستهدفة:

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

يخبرك `crypto.sm.enabled` هل تقبل العقدة خوارزميات عائلة SM في سياستها الحالية. ويتضمن الإعلان نفسه سياسة التجزئة لعائلة SM وحالة التسريع، وهذا مفيد عند تقرير تفعيل مسارات العمل الخاصة بـ SM2:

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

تعامل مع حمولة القدرات الموثَّقة على أنها المرجع بشأن العقدة المنشورة. ولا ترسل معاملة موقّعة بخوارزمية SM2 إلا إذا كانت قيمة `crypto.sm.enabled` هي true وكانت سياسة التوقيع المعلنة تقبلها.

### مفاتيح GOST والمفاتيح المقاومة للحوسبة الكمومية {#gost-and-post-quantum-keys}

استخدم واجهة API العامة للتشفير لمجموعات معلمات GOST R 34.10-2012 وتوقيعات ML-DSA (`ml-dsa`) المقاومة للحوسبة الكمومية. ويتولى كائن زوج المفاتيح نفسه التوقيع والتحقق والتصدير بصيغة multihash:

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

اجعل مسارات العمل الخاصة بـ GOST وبالخوارزميات المقاومة للحوسبة الكمومية مشروطة بإعلان القدرات الموثَّق ومحدد النوع الصادر عن العقدة:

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

إذا لم تعلن العقدة عن الخوارزمية التي تحتاج إليها، فلا تستخدم المفتاح إلا في مسارات العمل المحلية أو العاملة دون اتصال. ولا ترسل إلى تلك العقدة معاملات موقّعة بتلك الخوارزمية.

## إنشاء عميل وفق الإعدادات {#config-aware-client-creation}

استخدم `resolve_torii_client_config` عندما يقرأ تطبيقك إعدادات العقدة من ملف لكنه يحتاج مع ذلك إلى قيم بديلة خاصة بالبيئة أو بالاختبار:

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

## الاشتراكات {#subscriptions}

قراءات الاشتراكات ودوال بناء المسودات موروثة من عميل Torii المشترك الذي يستخدمه `iroha_python.ToriiClient`. ويُقبل كل تعديل بتوقيع حساب معياري مرتبط بمتن الطلب، ويعيد مسودة غير موقّعة. ولا يقبل Torii مفتاحًا خاصًا أبدًا ولا يرسل المسودة نيابةً عنك.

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

لمسودة خطة أو استخدام، أعطِ الحمولة الدقيقة ورسالة التوقيع إلى المحفظة المحلية للحساب المقابل، وتحقق فيها من العملية المطلوبة، ثم جمّع المعاملة الموقّعة وأرسلها عبر خط معالجة المعاملات العادي. وتتحقق حزمة Python SDK من أن رسالة التوقيع هي قيمة التجزئة المعيارية للحمولة المعادة، لكن المحفظة تظل مسؤولة عن فك ترميز المعاملة والموافقة عليها قبل التوقيع. وليس في حزمة Python SDK دالة مساعدة تضيف `tx_instructions` الخاصة بالمسودات الأخرى إلى معاملة.

## بروتوكول Connect {#connect-1}

ابنِ عناوين URI الخاصة بـ Connect وحلّلها محليًا. وتربط هوية Connect قيمة SID بقيمة `NetworkId` الدقيقة والمفتاح العام للتطبيق وقيمة nonce:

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

لا تسجّل تلك المعاينة نفسها إلا عندما تعرض العقدة المستهدفة Connect. ويُرجع إنشاء الجلسة أربعة رموز مميزة لحاملها، لكل دور رمز. ويتطلب مسار الحالة الخاص بكل جلسة رمز الإدارة المميز؛ أما الحالة المجمّعة فمسار للمشغّل.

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

تجيب المحفظة بإطار `ConnectControlApprove` يحمل نصًا مشفّرًا بخوارزمية ML-KEM-768. تحقق من توقيع المحفظة أولًا. ثم استعد مفاتيح الجلسة بالمفتاح الخاص للمعاينة، وشفّر الرسائل بجلسة تحفظ حالتها:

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

## واجهات الحوكمة وبيئة التشغيل والإدارة {#governance-runtime-and-admin-surfaces}

تتطلب قراءات الحوكمة مصادقة بالحساب. باستخدام حساب التفويض وزوج المفاتيح من [الإعداد المشترك](#shared-setup)، اربط كل استدعاء لدالة مساعدة بقيمة `NetworkId` الدقيقة لشبكة Taira المشتقة من كتلة التكوين:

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

أنشئ عميلًا منفصلًا لقراءات المشغّل. حمّل مفتاح المشغّل المدرج في قائمة السماح وقت التشغيل، واربطه بقيمة `NetworkId` الدقيقة لشبكة Taira؛ فالرموز المميزة لحاملها و`x-api-token` لا تحل محل هذا التوقيع:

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

تغيّر الشبكة بيئة التشغيل الخاصة بها عبر مجموعات تغييرات يجدولها برلمان SORA. يوقّع العميل طلبات المشغّل هذه باستخدام `OperatorSigningContext` الخاص به. تُعيد استدعاءات عرض القائمة والإصدارات تقارير. أما استدعاءات الاقتراح والإلغاء والشهادة فتقتصر على صياغة مسودات التعليمات: وقّع `tx_instructions` المُعادة وأرسلها في معاملة منفصلة.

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

لا يمنح توقيع المشغّل أي إذن على السلسلة. ويحتاج الحساب الذي يرسل مقترحًا إلى `CanProposeRuntimeChangeSet`. ولا تقدّم العقدة إفادة إلا لبيئة تشغيل لاحقة ينفّذها إصدارها، وفقط ما دام مفتاحها عضوًا في اللجنة. ولا يوجد استدعاء للتفعيل: فالشبكة تفعّل مجموعة التغييرات المعتمدة بنفسها. للاطلاع على قواعد الإشعار والتأييدات والتفعيل، راجع [مراحل مجموعة التغييرات](/ar/blockchain/governance.md#stages-of-a-change-set).

## الحالة والإجماع والقياس عن بُعد للشبكة {#status-consensus-and-network-telemetry}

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

## أدوات SoraFS وUAID وKaigi المساعدة {#sorafs-uaid-and-kaigi-helpers}

تتوفر هذه الدوال المساعدة عندما تتيح العقدة المستهدفة نقاط نهاية SORA Nexus المقابلة. اعتبر القوائم الفارغة استجابة صالحة: فقد يفعّل Taira العام المسار دون وجود بيانات للبيان أو UAID المستخدمين في المثال.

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

## أدوات Norito RPC وGPU المساعدة {#norito-rpc-and-gpu-helpers}

استخدم `NoritoRpcClient` عندما تكون لديك بايتات Norito وتحتاج إلى استدعاء نقطة نهاية Torii ثنائية. ويتطلب المثال مغلّفًا موقّعًا من قالب معاملة سابق:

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

تُرجع دوال CUDA المساعدة القيمة `None` عندما لا تتوفر الواجهة الخلفية، فتستطيع التطبيقات اللجوء إلى التنفيذ غير المسرَّع بديلًا احتياطيًا:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## التغطية الحالية {#current-coverage}

تتضمن حزمة Python SDK دوال مساعدة لما يلي:

- إرسال المعاملات إلى Torii، والاستعلام عن الحالة والبيانات، ومهام الإدارة
- دوال بناء تعليمات محددة الأنواع لتعليمات ISI الشائعة والامتدادات الخاصة بمجالات محددة
- سير العمل الخاص بمسودات المعاملات وملفات البيان والتوقيع ومغلّفات المعاملات الموقّعة
- بث مباشر للأحداث وعوامل تصفية محددة الأنواع؛ ويوفر بث الكتل المعتمدة السجل الكامل
- قراءات الاشتراكات ومسودات الاشتراكات غير الموقّعة
- دوال بناء مكالمات Kaigi الخاصة ومحددة النوع؛ راجع [Kaigi](/ar/guide/tutorials/kaigi.md)
- معالجة عناوين الحسابات، ودوال التوقيع المساعدة لجميع الخوارزميات، والتحويل إلى multihash ومنه، وSM2 وGOST وML-DSA وBLS، ومعالجة المفاتيح السرّية
- عناوين URI الخاصة بـ Connect وجلساته وإطاراته، ودوال التشفير المساعدة، وإدارة السجل
- دوال تغليف لنقاط نهاية الحوكمة وترقية بيئة التشغيل وSumeragi وإدارة العقد وSoraFS وUAID وKaigi حيث توفر العقدة تلك الميزات

لا تتضمن الحزمة محفظة Kagemusha للنقد دون اتصال، ولا دوال بناء لضمان السوق، ولا دالة مساعدة تطلب التقدير وتوقّع بمفتاح غير Ed25519.

## مراجع المستودع الأصلي {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

تلك الملفات هي المرجع المعتمد لواجهة Python في النسخة المثبّتة من مساحة العمل.
