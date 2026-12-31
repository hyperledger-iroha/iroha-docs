---
translation_locale: ar
translation_source: /blockchain/accounts.md
translation_source_hash: 05ab9cf2fa63de6ce76c3dbfbcb818b80873f8bb83845a47f0a5d7d9ebf2ec88
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# الحسابات {#accounts}

الحساب هو حساب تفويض يستطيع توقيع المعاملات وامتلاك عناصر من حالة دفتر الأستاذ. و`AccountId` معياري ولا يحتوي على نطاق: فهو مشتق من متحكّم الحساب ومرمّز ترميزًا معياريًا بصيغة [I105](/ar/reference/i105.md). أما سياق النطاق ومساحة البيانات المقروء للبشر فيعود إلى روابط منفصلة للأسماء المستعارة للحسابات.

## البنية {#structure}

يحتوي `Account` المسجّل على:

- `id`: المعرّف المعياري `AccountId`
- `metadata`: بيانات وصفية حرة للحساب
- `label`: اسم مستعار ثابت اختياري
- `uaid`: معرف الحساب الشامل الاختياري المستخدم بواسطة تدفقات SORA Nexus
- `opaque_ids`: معرّفات معتمة مرتبطة بمعرّف UAID الخاص بالحساب

حمولة المعاملة المستخدمة لإنشاء حساب هي `NewAccount`. وهي تحمل حقول الهوية والبيانات الوصفية والتسمية وUAID والمعرّف المعتم نفسها التي يستخدمها الحساب المسجّل، إضافةً إلى حقل `controller` اختياري.

يكمّل `uaid` معرّف الحساب المعياري `AccountId` ولا يحل محله. استخدمه عندما تحتاج خدمات SORA Nexus إلى معرّف ثابت لمستخدم أو مؤسسة عبر مساحات البيانات، أو إلى تسجيل يحافظ على الخصوصية، أو إلى البحث عن قدرات الخدمات. تحتفظ بيئة التنفيذ بفهرس يربط كل UAID بحساب واحد والعكس، وتشترط ربط المعرّفات المعتمة من خلال UAID، وترفض المعرّفات المعتمة المكررة أو المتصادمة. راجع [FHE وUAID](/ar/blockchain/sora-nexus-services.md#fhe-and-uaid) للاطلاع على تدفق طبقة خدمات SORA Nexus.

## متحكّمات الحسابات {#account-controllers}

يحدد المتحكّم كيف يفوّض الحساب الإجراءات. وهناك نوعان منه:

| المتحكّم | طريقة التوقيع |
| --- | --- |
| مفتاح واحد | يوقّع زوج مفاتيح واحد عن الحساب. وتستخدم إعدادات العميل الافتراضية Ed25519. |
| متعدد التوقيعات | توقّع عدة مفاتيح. لكل مفتاح وزن، وتحتاج المعاملة إلى توقيعات يبلغ مجموع أوزانها العتبة. |

معرّف الحساب التزام تشفيري بالمتحكّم: قيمة ثابتة الطول تحدد هوية المفتاح أو السياسة من دون أن تكشفها. وتسجّل الشبكة مفتاح الحساب ذي المفتاح الواحد عندما يوقّع الحساب للمرة الأولى. أما الحساب متعدد التوقيعات فيجب أن يصرّح بسياسته عند تسجيله. راجع [الحسابات متعددة التوقيعات](/ar/cookbook/multisig.md).

تخزّن إعدادات العميل حساب التفويض الموقّع بمعزل عن إعدادات النظير:

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

راجع [إعدادات العميل](/ar/guide/configure/client-configuration.md) و[توليد المفاتيح](/ar/guide/security/generating-cryptographic-keys.md) لمعرفة تنسيقات المفاتيح.

يستطيع الحساب أيضًا تغيير طريقة التحكم فيه:

- `AddSignatory` و`RemoveSignatory` و`SetAccountQuorum` تغيّر سياسة التوقيعات المتعددة. ويوقّعها الحساب نفسه.
- `SetAccountRecoveryPolicy` تسمّي أوصياء لحساب له اسم مستعار. وإذا فقد المالك المفتاح، يستطيع عدد كافٍ من الأوصياء الموافقة على مفتاح جديد. ويسري التغيير بعد فترة انتظار يستطيع الحساب خلالها إلغاءه.
- `SetAccountSigningKeyV1` تضيف مفتاحًا ثانيًا يوقّع طلبات API ولا يوقّع المعاملات أبدًا. ويجب أن تفعّل الشبكة هذه الميزة أولًا.

راجع [مرجع التعليمات](/ar/reference/instructions.md#accounts-and-aliases).

## التجربة على Taira {#try-it-on-taira}

اعرض بعض معرّفات الحسابات المعيارية من شبكة الاختبار العامة Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

لفحص أصول حساب، انسخ معرّف حساب من الاستدعاء الأول ورمّزه بترميز URL قبل وضعه في المسار. ينفّذ مقتطف Python هذا ذلك للحساب الأول في القائمة:

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

هذه عمليات قراءة عامة. إنشاء حساب أو تحديثه معاملة موقعة، ويتطلب إعداد Taira مع تمويل الحساب من خدمة التمويل التجريبي كما هو موضح في [التطوير على SORA Nexus باستخدام Taira وMinamoto](/ar/get-started/sora-nexus-dataspaces.md).

## التسجيل والأذونات {#registration-and-permissions}

تُسجَّل الحسابات ويُلغى تسجيلها بالتعليمتين العامتين [`Register` و`Unregister`](/ar/blockchain/instructions.md#un-register). وافتراضيًا، يستطيع أي حساب مسجّل تسجيل حساب آخر.

لا يستطيع إلغاء تسجيل الحساب إلا الحساب نفسه، أو حساب يملك إذن `CanUnregisterAccount` عليه. ولا يستطيع الحساب دفع رسوم إزالته هو، لأن الإزالة تأخذ معها الرصيد الذي يدفع الرسوم. استخدم راعي رسوم، أو امنح `CanUnregisterAccount` لحساب آخر ودع ذلك الحساب يرسل التعليمة.

يستطيع Iroha أيضًا إنشاء حساب عندما يتلقى أصلًا أو رمز NFT لأول مرة. وتتحكم معلمة السلسلة `iroha:default_account_admission_policy` في ذلك:

| الإعداد | المعنى | القيمة الافتراضية |
| --- | --- | --- |
| `mode` | `ImplicitReceive` ينشئ الحسابات عند أول تلقٍّ. و`ExplicitOnly` يشترط التسجيل. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | أقصى عدد من الحسابات يمكن لمعاملة واحدة إنشاؤه بهذه الطريقة | 16 |
| `max_implicit_creations_per_block` | أقصى عدد من الحسابات يمكن لكتلة واحدة إنشاؤه بهذه الطريقة | بلا حد |
| `implicit_creation_fee` | رسم عن كل حساب يُنشأ بهذه الطريقة | لا شيء |
| `min_initial_amounts` | أصغر مبلغ أول تلقٍّ لكل تعريف أصل | لا شيء |
| `default_role_on_create` | الدور الذي يحصل عليه الحساب الجديد | لا شيء |

بعد التسجيل، يستطيع الحساب:

- توقيع المعاملات
- امتلاك الأصول ورموز NFT
- امتلاك النطاقات وتعريفات الأصول والمحفزات والعقود
- تلقي الأدوار ورموز الأذونات
- تخزين البيانات الوصفية
- المشاركة في تدفقات الأسماء المستعارة وتغيير المفاتيح والاسترداد وهوية SORA Nexus عندما تكون هذه الميزات مفعّلة

## استكشاف مشكلات الهوية وإصلاحها {#troubleshooting-identity-issues}

إذا رُفضت معاملة على نحو غير متوقع، فتحقق مما يلي:

- يطابق المفتاح العام للعميل المفتاح الخاص المستخدم في التوقيع
- الحساب موجود: سُجّل، أو تلقى أصلًا
- يملك حساب التفويض الأذونات التي تتطلبها التعليمة
- تستخدم حقول الحسابات الصارمة معرّف الحساب المعياري I105، بينما تُحلّ الأسماء المقروءة عبر ربط نشط لاسم مستعار بالحساب

انظر أيضًا:

- [الأذونات](/ar/blockchain/permissions.md)
- [البيانات الوصفية](/ar/blockchain/metadata.md)
- [إعدادات العميل](/ar/guide/configure/client-configuration.md)
- [مساحات بيانات SORA Nexus](/ar/get-started/sora-nexus-dataspaces.md)
