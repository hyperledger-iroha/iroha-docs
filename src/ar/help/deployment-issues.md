---
translation_locale: ar
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# استكشاف مشكلات النشر وإصلاحها {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

[عقدتي لا تنتج كتلًا](./overview.md#no-blocks) · [أدلة إجراءات التشغيل](/ar/guide/best-practices/operations.md#runbooks)

## البدء بالنواتج المولّدة {#start-with-generated-artifacts}

لعمليات النشر المحلية والتجريبية، فضّل النواتج التي يولّدها Kagami على ملفات النظراء المكتوبة يدويًا:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

يحتوي المجلد المولَّد على إعدادات النظراء ومواد التكوين ونصوص بدء التشغيل وملف README لخط بناء Iroha 3. وإذا كان المدققون على أجهزة منفصلة، فاستخدم `kagami node init` و`kagami network create`. راجع [مفاتيح نشر الشبكة](/ar/guide/configure/keys-for-network-deployment.md).

## النظير لا يبدأ التشغيل {#peer-does-not-start}

دع برنامج العقدة يفحص الإعدادات أولًا. فهو يبلّغ عن أول مشكلة ولا يشغّل العقدة:

```bash
iroha3d --config ./config.toml --check-config
```

يتحقق من الإعدادات النهائية ومواد التكوين المتاحة، ثم ينهي العمل من دون فتح منافذ الشبكة. يطبع البرنامج `Ready` عندما تكون الإعدادات وكتلة التكوين صالحتين، أو `Pending` عندما تكون الإعدادات صالحة لكن كتلة التكوين غير متاحة محليًا. وكما في التشغيل الفعلي، تُنشأ أولًا هوية نقل SoraNet أو هوية البث إن كانت مفقودة.

ثم افحص هذه العناصر:

- أن `iroha3d --config <path>` يشير إلى ملف TOML الخاص بالنظير نفسه.
- أن `public_key` في إعدادات النظير يقابل المفتاح الخاص في `<data_dir>/secrets/validator.key`.
- أن المستخدم الذي يشغّل `iroha3d` هو وحده من يستطيع قراءة الملفات في `<data_dir>/secrets/`.
- أن `genesis.public_key` يطابق المفتاح المستخدم لتوقيع معاملة التكوين، وأن `genesis.expected_hash_file` يسمّي ملف التجزئة الذي أُنشئ معها.
- أن هويات النظراء المدققين تستخدم مفاتيح BLS-Normal أو ML-DSA-65، وأن `trusted_peers_pop` يحتوي على مدخل إثبات حيازة لكل مدقق. وليس للمراقب مدخل.
- أن الإعدادات لا تحتوي على مفاتيح غير معروفة.
- أن منافذ Torii وP2P ليست مرتبطة مسبقًا بعملية أخرى.
- أن مجلد تخزين Kura ينتمي إلى السلسلة نفسها ولم يُنسخ من ملف تعريف شبكة آخر.

استخدم تتبّع الإعدادات عندما يقرأ برنامج العقدة أكثر من طبقة TOML واحدة:

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## الشبكة الجديدة لا تنشئ كتلًا {#new-network-creates-no-blocks}

`blocks` هو ارتفاع دفتر الأستاذ، و`peers` عدد النظراء المتصلين، و`queue_size` عدد المعاملات المنتظرة. ولا ينشئ المدققون كتلًا فارغة، لذا فإن بقاء الارتفاع ثابتًا في شبكة خاملة أمر طبيعي.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

إذا اتصل النظراء لكن ارتفاع الكتلة بقي عند 1، فابحث عن `this validator key has no safety record for this chain` في سجلات التشغيل. عند أول إقلاع لشبكة جديدة، يجب تشغيل كل مدقق مرة واحدة مع `--sumeragi-assert-fresh-key`:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

يمرّر نص بدء التشغيل وملف Compose اللذان يولّدهما Kagami هذا الخيار نيابةً عنك.

لا تستخدم هذا الخيار أبدًا لمدقق فقد بياناته. فمثل هذا المدقق لا يوقّع شيئًا حتى يسجّل النظراء العاملون مفتاحه مرة أخرى. وفي حزمة من `kagami localnet generate`، أنشئ الملف الفارغ `nodes/peerN/state/sumeragi-reanchor` لتشغيل المدقق مرة واحدة بهذه الطريقة.

**التحقق**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

لا تستخدم `/livez` إلا لتحديد هل تجيب العملية. واستخدم `/readyz` لقبول حركة الطلبات. وهو يجيب بـ `Ready`، أو بـ `503` مع خطأ `service_unavailable` لا يذكر السبب. وإذا تلقيت `503`، فاقرأ `/status` وسجل تشغيل النظير.

[استعادة مدقّق](/ar/guide/best-practices/operations.md#validator-recovery)

## Docker وCompose {#docker-and-compose}

ولّد ملف Compose من مخرجات الشبكة المحلية الحالية في Kagami كي تطابق وسيطات سطر الأوامر وملفات الإعدادات الشيفرة الموجودة في نسختك المحلية:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

اتبع دليل [إطلاق Iroha 3](/ar/get-started/launch-iroha.md#docker-kit) لبناء أربع عقد تحقق وتشغيلها في Docker باستخدام ملفات تنفيذية من المراجعة نفسها.

من دليل الحزمة، شغّل `python3 poc.py logs` لعرض سجلات عقد التحقق.

إذا بدأ نشر Compose ثم توقف عن التقدم، فافحص سجلات تشغيل برنامج العقدة بحثًا عما يلي:

- عدم تطابق `chain`
- نظير يستخدم معاملة تكوين أو ملف بيان تكوين مختلفًا
- عناوين P2P معلنة لا تعمل إلا داخل شبكة الحاويات
- إعادة استخدام حالة قديمة للنظير بعد توليد كتلة التكوين من جديد

يركّب ملف Compose المولَّد مجلد `nodes/peerN` لكل نظير من حزمة الشبكة المحلية. عند اختبار كتلة تكوين جديدة، أوقف مجموعة الحاويات، واحذف الحزمة كلها، وولّد الحزمة وملف Compose معًا من جديد. لا يستطيع النظير استخدام تخزين كتل قديم مع كتلة تكوين جديدة.

## Kubernetes {#kubernetes}

تجد في [تشغيل Iroha على Kubernetes](/ar/guide/advanced/kubernetes.md) ملفات بيان كاملة وتعليمات. تعامل مع كل مدقق على أنه بنية تحتية ذات حالة:

- امنح كل نظير مفتاح هوية ثابتًا ووحدة تخزين دائمة ثابتة. ولا تشغّل أبدًا اثنتين من وحدات pods بمفتاح المدقق نفسه
- اعرض عناوين P2P يستطيع النظراء الآخرون الوصول إليها من داخل العنقود
- انسخ ملفات الإعدادات والتكوين والمفاتيح إلى وحدة التخزين. يرفض `iroha3d` ملف العقدة أو المفتاح الخاص إذا كان رابطًا رمزيًا، والملفات التي يركّبها Kubernetes روابط رمزية
- اطرح جميع تغييرات كتلة التكوين أو بنية الشبكة عن قصد، لا عبر تحديث تلقائي لـ config-map

إذا تكررت إعادة تشغيل pod، فقارن الإعدادات الناتجة داخله بملف [`peer.template.toml`](/ar/reference/peer-config/index.md#template) المتوقع، وتحقق من أن النظير لا يعيد تنفيذ بيانات Kura قديمة.

## ملف تعريف SORA Nexus {#sora-profile}

يجب أن تشغّل عمليات نشر Iroha 3 الخاصة أو المحلية التي تفعّل SoraFS أو المسارات المخصصة أو التوجيه المتعدد المسارات برنامج العقدة القياسي مع تفعيل ملف تعريف Sora. ومن دون `--sora` يرفض البرنامج بدء التشغيل بمثل هذه الإعدادات:

```bash
iroha3d --config ./config.toml --sora
```

استخدم ملف التعريف نفسه لدى كل المدققين في الشبكة الواحدة. ولا تجمع بين `--sora` وملف عقدة يحتوي على المفتاح `profile`. فذلك المفتاح يختار مسبقًا ملف تعريف مدمجًا كاملًا.

يستخدم مدققو Taira العامة أداة الإطلاق المخصصة، التي تفرض السلسلة وقائمة الأعضاء الدقيقتين لشبكة Taira، وتعطيل تخزين SoraFS المضمّن، وملف تعريف موقّع التشغيل. تحقق من إعدادات Taira الناتجة قبل تشغيلها:

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

لا تشغّل مدققًا عامًا على Taira باستخدام `iroha3d` العام؛ وراجع [مرجع CLI لـ `iroha3d`](/ar/reference/iroha3d-cli.md) للاطلاع على ملف التعريف المفروض.
