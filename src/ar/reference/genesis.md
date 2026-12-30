---
translation_locale: ar
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# مرجع كتلة التكوين {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

في سير عمل Iroha 3 الحالي، يصف ملف البيان `genesis.json` المعاملات الأولى والمعلمات التي ستُطبَّق عند بدء تشغيل الشبكة.

الناتج الموقّع الموزّع على النظراء ملف `.nrt` مرمّز بصيغة Norito، وينتجه `kagami genesis sign`.

تسرد هذه الصفحة حقول ملف البيان، وتبيّن كيف تنشئ كتلة التكوين وتوقّعها وتوزّعها يدويًا. في شبكة التطوير ينجز `kagami localnet up` كل ذلك نيابةً عنك. أما إذا كان المدققون على أجهزة منفصلة، فاستخدم `kagami node init` و`kagami network create` كما يشرح [دليل كتلة التكوين](/ar/guide/configure/genesis.md).

## الحقول الرئيسية {#main-fields}

يمكن أن يعرّف ملف بيان التكوين ما يلي:

- `chain` لمعرّف السلسلة
- `chain_discriminant` لتحديد [بادئة الشبكة I105](/ar/reference/i105.md) في معرّفات الحسابات الواردة في ملف البيان
- `executor` لمسار اختياري إلى البايت كود الخاص بترقية وحدة التنفيذ
- `ivm_dir` لمكتبات IVM التي تستخدمها المحفزات والترقيات
- `consensus_mode` لتحديد نمط الإجماع الذي تستخدمه الشبكة: `Permissioned` أو `Npos`
- `wire_protocol_version` لتحديد إصدار بروتوكول الإجماع، وهو `1`
- `consensus_fingerprint` لبصمة اختيارية لمعلمات الإجماع
- `sumeragi_context` لإعدادات الإجماع التي يجب أن تشترك فيها كل العقد، مثل تخطيط توافر البيانات وقيم تجزئة السياسات
- `transactions` لتحديثات المعلمات والتعليمات والمحفزات وبنية الشبكة، بالترتيب
- `crypto_admission_policy` لخوارزميات التوقيع التي يجوز للحسابات استخدامها؛ وهذا الحقل إلزامي

داخل `transactions`، تجمع إدخالات بنية الشبكة معرّفات النظراء مع إثباتات الحيازة (PoPs) الخاصة بهم:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

يُظهر PoP، أي إثبات الحيازة، أن النظير يملك المفتاح الخاص لهويته بوصفه مدققًا. يمكن أن يغيب أثناء تحرير ملف البيان، لكن يجب أن يكون موجودًا قبل التوقيع. ويجب أن تحتوي الطوبولوجيا على `3f + 1` من المدققين بالضبط، من 4 إلى 31.

## توليد ملف بيان {#generate-a-manifest}

استخدم Kagami لتوليد قالب:

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

كرّر `--allowed-signing` لكل خوارزمية في السياسة. لا يضيف Kagami أي خوارزمية تغفلها. استخدم `--profile` مع `iroha3-dev` أو `iroha3-taira` أو `iroha3-nexus` لاختيار معرّف السلسلة وتوقيت الكتل ونمط الإجماع لشبكة معروفة.

لمساحة بيانات SORA Nexus العامة، يكون `npos` نمط الإجماع المتوقع. قد تستخدم عمليات نشر Iroha 3 الأخرى النمط المقيّد بالصلاحيات أو NPoS وفقًا لملف الإعداد المستهدف.

## توقيع ملف البيان {#sign-the-manifest}

بعد تعديل JSON والتحقق منه، وقّعه لتحصل على كتلة `.nrt` قابلة للنشر:

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

يشتق `kagami genesis sign` زوج مفاتيح التكوين الأولي من المفتاح الخاص الموجود في ملف عادي ذي ارتباط واحد يحتفظ به المالك، لإنتاج الكتلة الموقعة القابلة للنشر. مرّر `--expected-public-key` لاشتراط مطابقته للمفتاح العام المنشور للتكوين الأولي. يجب أن يحتوي الملف على مفتاح خاص واحد بصيغة multihash القياسية متبوعًا بسطر جديد؛ ويرفض Kagami الروابط الرمزية والأنماط غير `0600`. لا يتم قبول المفاتيح الخاصة الخام في سطر الأوامر. النتيجة هي الملف الذي يجب أن يشير إليه أقران الشبكة من خلال إعداداتهم.

يحتوي `genesis.expected_hash` على معرّف الشبكة، وهو قيمة التجزئة المتحقَّق منها لكتلة التكوين الموقّعة. أرسله إلى مشغّلي العقد ومستخدمي العملاء عبر قناة يثقون بها. فهو يتيح لكل منهم التأكد من أن كتلة التكوين تنتمي إلى الشبكة المقصودة.

## ضبط `iroha3d` {#configure-iroha3d}

وجّه برنامج العقدة إلى كتلة التكوين الموقّعة:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

قيمة التجزئة المتوقعة إلزامية حتى إن كانت العقدة تملك الملف الموقّع. اضبط `expected_hash_file` أو `expected_hash`. ويستخدم العملاء الملف نفسه في `network_id_file`.

## أدوات ذات صلة {#related-tools}

| الأمر | الغرض |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | فحص ملف بيان والإبلاغ عن المعرّفات غير الصالحة |
| `kagami genesis validate-prepared` | التحقق من أن ملف البيان والكتلة الموقّعة والموقّع ومعرّف الشبكة تنتمي بعضها إلى بعض |
| `kagami genesis normalize` | توسيع ملف بيان وعرض المعاملات النهائية المرتّبة |
| `kagami genesis embed-pop` | إضافة إثباتات الحيازة إلى ملف بيان |
| `kagami genesis materialize` | استكمال قالب مصدري بالأصل الذي يرهنه مدققو NPoS |
| `kagami verify` | فحص ملف بيان وفق ملف تعريف مسمّى |
| `kagami localnet generate` | إنشاء حزمة محلية كاملة مع كتلة تكوين موقّعة |
| `cargo xtask kagami-profiles` | إنشاء حزم ملفات التعريف المسمّاة |

لتنفيذ أداة التوليد وتفاصيل الأوامر، راجع [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md).
