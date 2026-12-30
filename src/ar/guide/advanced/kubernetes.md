---
translation_locale: ar
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# تشغيل Iroha على Kubernetes {#run-iroha-on-kubernetes}

يشرح هذا الدليل تشغيل شبكة من أربعة مدققين على Kubernetes. ويحصل كل مدقق على StatefulSet ووحدة تخزين ومفاتيح واسم شبكي خاصة به.

تحتاج إلى ما يلي:

- عنقود فيه StorageClass توفّر وحدات تخزين دائمة
- `kubectl`، والملفان التنفيذيان `kagami` و`iroha` على جهازك
- صورة حاوية تحتوي على `iroha3d` من عملية البناء نفسها التي أنتجت `kagami`. أشر إلى الصورة بملخصها التشفيري (digest)، حتى لا يؤدي وسم يتغيّر إلى تغيير مدقق

إذا كنت تريد تجربة Iroha فحسب، فاستخدم [شبكة محلية](/ar/get-started/launch-iroha.md). فهي لا تحتاج إلى عنقود.

## ما الذي يختلف على Kubernetes {#what-is-different-on-kubernetes}

المدقق ليس خدمة بلا حالة. وتوضّح هذه القواعد ملفات البيان الواردة أدناه:

| القاعدة | السبب |
| --- | --- |
| StatefulSet واحد بنسخة متماثلة واحدة لكل مدقق | لكل مدقق مفتاحه الخاص. ولا يبدأ StatefulSet أبدًا تشغيل pod ثانٍ قبل أن يزول الأول |
| لا تزد أبدًا عدد النسخ المتماثلة لمدقق على واحدة | يمكن أن توقّع وحدتا pod بمفتاح واحد صوتين متعارضين |
| لا تفرض أبدًا حذف pod موجود على عقدة عنقود لا تستجيب | قد يكون الـ pod القديم ما زال يعمل بالمفتاح نفسه |
| انسخ الملفات إلى وحدة التخزين قبل بدء التشغيل | يركّب Kubernetes كائنات Secrets وConfigMaps على شكل روابط رمزية. ويرفض `iroha3d` ملف العقدة أو المفتاح الخاص إذا كان رابطًا رمزيًا |
| لا تعيّن `fsGroup` | فهو يجعل وحدة التخزين قابلة للكتابة من مجموعة. ويرفض `iroha3d` أي مفتاح خاص في مجلد كهذا |
| انشر عناوين وحدات pods غير الجاهزة | يجب أن يجد المدققون بعضهم بعضًا، حتى عندما يكون بعضهم في بدء التشغيل أو يلحق بالسلسلة |

لا تجعل زيادة النسخ المتماثلة الشبكة أسرع. ولتغيير عدد المدققين، تحتاج إلى شبكة جديدة، أو إلى انتخاب في شبكة NPoS. راجع [إدارة النظراء](/ar/guide/configure/peer-management.md).

## 1. إنشاء المفاتيح وكتلة التكوين {#_1-create-the-keys-and-genesis}

نفّذ هذه الأوامر على جهازك. العنوان العام للمدقق هو اسم DNS الذي سيحمله كائن Service الخاص به. ويجب أن تقبل Torii الاتصالات من وحدات pods الأخرى، ولذلك تستمع على جميع الواجهات:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

يطبع كل أمر سطر `validator:` لا يحتوي إلا على قيم علنية. أنشئ الشبكة من الأسطر الأربعة:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

ضع ملفات الشبكة بجانب الملف الخاص بكل عقدة، ثم افحص النتيجة. ويحتاج الفحص إلى `iroha3d` من عملية البناء نفسها على جهازك:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

في بيئة الإنتاج، تشغّل كل مؤسسة `kagami node init` بنفسها ولا ترسل إلا سطر `validator:` الخاص بها. وبذلك لا تغادر مفاتيحها عنقودها أبدًا.

## 2. تحميل الملفات إلى العنقود {#_2-load-the-files-into-the-cluster}

أنشئ كائن Secret واحدًا لكل مدقق، وكائن ConfigMap واحدًا لملفاته العلنية. وتستبدل الدالة `load_files` أيضًا أي ConfigMap موجود، لذا يمكنك استدعاؤها مرة أخرى بعد إجراء تغيير:

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

لا تتجاوز سرّية كائن Secret سرّية عنقودك. فعّل تشفير البيانات المخزّنة، وقيّد من يستطيع قراءة كائنات Secrets وتنفيذ الأوامر في مساحة الأسماء. ولحماية أقوى، دع أداة لإدارة الأسرار توفّر الملفات نفسها.

يحتوي المجلدان `nodes` و`network` على مفاتيح خاصة، بما في ذلك في `network/client.toml` و`network/secrets`. لا تضفهما إلى نظام إدارة الإصدارات، ولا تحمّل إلى العنقود إلا الملفات المذكورة أعلاه.

:::

## 3. إضافة نصوص بدء التشغيل {#_3-add-the-start-scripts}

يعمل `prepare.sh` قبل العقدة. وينسخ الملفات إلى وحدة التخزين بالمالك وصلاحيات الملفات التي يتطلبها `iroha3d`. ثم يشغّل `start.sh` العقدة.

احفظ هذا الملف باسم `scripts.yaml`:

<<< @/public/examples/kubernetes/scripts.yaml

تتعامل النصوص مع أول تشغيل بحذر. فيجب أن يصرّح المدقق الجديد بأن مفتاحه لم يوقّع شيئًا قط. أما المدقق الذي فقد وحدة تخزينه فيجب ألا يصرّح بذلك، لأن مفتاحه ربما وقّع أصواتًا من قبل. ولا تستطيع النصوص التمييز بين الحالتين، ولذلك ينتظر الـ pod ذو وحدة التخزين الفارغة إلى أن تقرر.

## 4. إضافة المدققين {#_4-add-the-validators}

احفظ هذا الملف باسم `validator.yaml`. وهو قالب لمدقق واحد:

<<< @/public/examples/kubernetes/validator.yaml

تعمل `prepare` بصفة المستخدم root، لأن root وحده يستطيع نقل ملكية الملفات إلى مستخدم العقدة. أما العقدة نفسها فتعمل بصفة المستخدم 1001 من دون امتيازات إضافية. وترفض مساحة الأسماء التي تفرض المستوى `restricted` من Pod Security حاوية التهيئة هذه. استخدم المستوى `baseline`.

طبّق النصوص والمدققين الأربعة كلهم:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. تشغيل الشبكة لأول مرة {#_5-start-the-network-for-the-first-time}

تنتظر الآن كل وحدات pods في الحاوية `prepare`:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

هذه شبكة جديدة، ولذلك لم يوقّع أي مفتاح شيئًا. أنشئ رمز التشغيل الأول لكل مدقق:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

يستخدم نص بدء التشغيل الرمز مرة واحدة ثم يحذفه. انتظر حتى يصبح كل المدققين جاهزين:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. فحص الشبكة {#_6-check-the-network}

وجّه منفذ Torii الخاص بأحد المدققين إلى جهازك:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

في طرفية أخرى، اقرأ حالته:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

كرّر الأمر حتى تصبح قيمة `peers` هي `3`: عندئذٍ يكون هذا المدقق متصلًا بالثلاثة الآخرين. وقد تستغرق الاتصالات بضع ثوانٍ. ثم أرسل أول معاملة باستخدام العميل الذي أنشأه `kagami network create`:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## فحوص الحالة {#probes}

| الفحص | المسار | المعنى |
| --- | --- | --- |
| بدء التشغيل (startup)، وبقاء العملية (liveness) | `/livez` | العملية تستجيب. ولا يدل هذا الفحص على شيء بشأن الإجماع |
| الجاهزية (readiness) | `/readyz` | عملية الإجماع الخاصة بهذه العقدة تعمل. وإلا فإنها تجيب بالرمز `503`، ويوضّح سجل العقدة السبب |

لا تستخدم `/readyz` لفحص بقاء العملية. فالعقدة التي تبدأ التشغيل أو تلحق بالسلسلة لا تكون جاهزة لبعض الوقت، وسيعيد Kubernetes تشغيلها قبل أن تتمكن من الانتهاء.

لا تعني `Ready` أن الشبكة تتقدم. فإذا توقف اثنان من المدققين الأربعة، يظل الاثنان الآخران يجيبان بـ `Ready`، لكن لا تُطبَّق أي معاملة. راقب أيضًا `blocks` في `/status`.

## إتاحة الوصول للتطبيقات {#give-applications-access}

لا ترسل حركة البيانات العامة إلى المدققين. شغّل لها مراقبًا واحدًا أو أكثر:

1. أنشئ ملفات المراقب باستخدام `kagami node init`، وانسخ ملفات الشبكة كما هو موضّح أعلاه.
2. عيّن `role = "observer"` في الجدول `[sumeragi]` من ملف `config.toml` الخاص به، واجعل المدققين يقبلونه. يشرح قسم [إضافة مراقب](/ar/guide/configure/peer-management.md#add-an-observer) الأمرين.
3. أنشئ الكائنات نفسها التي تنشئها لمدقق. ولا يصوّت المراقب أبدًا، لذا أنشئ الرمز `sumeragi-reanchor` بدلًا من `sumeragi-first-boot`.
4. وجّه Ingress أو موازن أحمال مع TLS إلى المنفذ 8080 الخاص بالمراقب.

لا تسمح بالوصول إلى المنفذ 1337 إلا بين العقد. ويمكن أن تفرض [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) ذلك.

## مدققون في عناقيد مختلفة {#validators-in-different-clusters}

لا يعمل الاسم الذي ينتهي بـ `.svc.cluster.local` إلا داخل عنقود واحد. وإذا كان المدققون في عناقيد مختلفة، فامنح كلًا منهم اسمًا أو عنوانًا عامًا ثابتًا للمنفذ 1337، باستخدام كائن Service من النوع `LoadBalancer` مثلًا. واستخدم ذلك الاسم في `--public-address` قبل أن تنشئ الشبكة.

## تغيير شبكة قيد التشغيل {#change-a-running-network}

اعمل على مدقق واحد في كل مرة. تبقى الشبكة المكوّنة من أربعة مدققين متاحة عند توقف مدقق واحد، لا عند توقف اثنين. ويحميك أيضًا كائن PodDisruptionBudget الموجود في `scripts.yaml` عندما يُخلي أحدهم عقدة عنقود (drain).

**تغيير إعداد.** عدّل الملف، وافحصه، واستبدل ConfigMap، ثم أعد تشغيل الـ pod:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**ترقية `iroha3d`.** تحقق أولًا من أن النسخة المبنية الجديدة تعيد إنتاج السلسلة. اتبع [فحص ملفاتك قبل الترقية](/ar/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade). ثم عيّن الصورة الجديدة في StatefulSet واحد، وانتظر حتى يصبح الـ pod جاهزًا ويطابق ارتفاعه ارتفاع الآخرين، ثم انتقل إلى التالي.

**لا تغيّر** ملفات التكوين ولا مفاتيح شبكة قيد التشغيل. فالمدقق الذي لديه كتلة تكوين أخرى ينتمي إلى شبكة أخرى.

## عند فقدان وحدة تخزين أو استعادتها {#when-a-volume-is-lost-or-restored}

تجعل وحدة التخزين الفارغة الـ pod ينتظر في `prepare` من جديد. لا تنشئ الرمز `sumeragi-first-boot` الآن: فقد وقّع المفتاح أصواتًا من قبل.

- **فُقدت وحدة التخزين.** أنشئ رمز إعادة تثبيت المفتاح (re-anchor). تنزّل العقدة السلسلة، ولا توقّع شيئًا حتى يسجّل المدققون العاملون مفتاحها مرة أخرى:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **استعدت لقطة من وحدة التخزين.** قد تحتوي اللقطة على سجلات أمان قديمة. أنشئ رمز التخزين المستعاد قبل أول تشغيل بعد الاستعادة:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  لا ينتظر الـ pod قرارًا إلا إذا كانت السجلات مفقودة. اخفض عدد نسخ StatefulSet إلى صفر قبل الاستعادة، وعيّن `WAIT_FOR_DECISION` على `always` في `validator.yaml` لهذا التشغيل.

أصلح في المرة الواحدة مدققًا واحدًا على الأكثر من كل أربعة. راجع [استعادة مدقّق](/ar/guide/best-practices/operations.md#validator-recovery).

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

| ما تراه | ما يجب فحصه |
| --- | --- |
| يبقى الـ pod في الحالة `Init:0/1` | اقرأ سجل `prepare`. ينتظر الـ pod قرارك بشأن التشغيل الأول |
| يفيد السجل بأن مجلدًا قابل للكتابة من مستخدمين آخرين | أزل `fsGroup` من الـ pod |
| يفيد السجل بأن ملفًا هو رابط رمزي | تقرأ العقدة مباشرةً كائن Secret أو ConfigMap مركّبًا. انسخ الملف أولًا، كما يفعل `prepare.sh` |
| يعمل pod لكنه لا يصبح جاهزًا أبدًا | اقرأ سجله. فهو يوضّح السبب |
| تبقى قيمة `peers` أقل من `3` | تحقق من أن اسم DNS لكل Service قابل للتحليل، ومن أن المنفذ 1337 مفتوح بين وحدات pods، ومن أن `genesis.expected_hash` متطابق على كل المدققين |
| أحد المدققين جاهز لكنه لا يصوّت | ليس لديه رمز التشغيل الأول، أو فقد بياناته. راجع [استعادة مدقّق](/ar/guide/best-practices/operations.md#validator-recovery) |

## صفحات ذات صلة {#related-pages}

- [إدارة النظراء](/ar/guide/configure/peer-management.md)
- [التشغيل على العتاد مباشرةً](/ar/guide/advanced/running-iroha-on-bare-metal.md)
- [الأداء والمقاييس](/ar/guide/advanced/metrics.md)
- [`iroha3d` CLI](/ar/reference/iroha3d-cli.md)
