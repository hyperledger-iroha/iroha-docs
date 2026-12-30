---
translation_locale: ur
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Kubernetes پر Iroha چلائیں {#run-iroha-on-kubernetes}

یہ رہنما Kubernetes پر چار ویلیڈیٹرز کا نیٹ ورک چلاتا ہے۔ ہر ویلیڈیٹر کو اپنا الگ StatefulSet، والیوم، کلیدیں اور نیٹ ورک نام ملتا ہے۔

آپ کو یہ چیزیں درکار ہیں:

- ایسا کلسٹر جس میں پرسسٹنٹ والیوم فراہم کرنے والی StorageClass ہو
- `kubectl`، اور آپ کی اپنی مشین پر `kagami` اور `iroha` بائنریز
- ایسی کنٹینر امیج جس میں اسی بلڈ کا `iroha3d` ہو جس کا `kagami` ہے۔ امیج کا حوالہ اس کے ڈائجسٹ سے دیں، تاکہ بدلنے والا ٹیگ کسی ویلیڈیٹر کو نہ بدل سکے

اگر آپ صرف Iroha کو آزمانا چاہتے ہیں تو [مقامی نیٹ ورک](/ur/get-started/launch-iroha.md) استعمال کریں۔ اس کے لیے کلسٹر کی ضرورت نہیں۔

## Kubernetes پر کیا مختلف ہے {#what-is-different-on-kubernetes}

ویلیڈیٹر کوئی اسٹیٹ لیس سروس نہیں ہے۔ یہ اصول نیچے دیے گئے مینی فیسٹس کی وضاحت کرتے ہیں:

| اصول | وجہ |
| --- | --- |
| ہر ویلیڈیٹر کے لیے ایک ریپلیکا والا ایک StatefulSet | ہر ویلیڈیٹر کی اپنی کلید ہوتی ہے۔ StatefulSet پہلا pod ختم ہونے سے پہلے کبھی دوسرا pod شروع نہیں کرتا |
| ویلیڈیٹر کے ریپلیکاز کی تعداد کبھی ایک سے زیادہ نہ کریں | ایک ہی کلید والے دو pods دو متضاد ووٹوں پر دستخط کر سکتے ہیں |
| جواب نہ دینے والے کلسٹر نوڈ پر موجود pod کو کبھی زبردستی (force) حذف نہ کریں | ہو سکتا ہے پرانا pod اب بھی اسی کلید کے ساتھ چل رہا ہو |
| شروع کرنے سے پہلے فائلیں والیوم میں کاپی کریں | Kubernetes، Secrets اور ConfigMaps کو سمبولک لنکس کے طور پر ماؤنٹ کرتا ہے۔ `iroha3d` ایسی نوڈ فائل یا نجی کلید کو رد کر دیتا ہے جو سمبولک لنک ہو |
| `fsGroup` سیٹ نہ کریں | یہ والیوم کو ایک گروپ کے لیے قابلِ تحریر بنا دیتا ہے۔ `iroha3d` ایسی ڈائریکٹری میں موجود نجی کلید کو رد کر دیتا ہے |
| ان pods کے ایڈریس بھی شائع کریں جو ابھی تیار نہیں | ویلیڈیٹرز کا ایک دوسرے کو تلاش کر پانا ضروری ہے، اس وقت بھی جب ان میں سے کچھ شروع ہو رہے ہوں یا چین کے برابر پہنچ رہے ہوں |

زیادہ ریپلیکاز سے نیٹ ورک تیز نہیں ہوتا۔ ویلیڈیٹرز کی تعداد بدلنے کے لیے نیا نیٹ ورک، یا NPoS نیٹ ورک میں انتخاب درکار ہے۔ [پیئرز کا انتظام](/ur/guide/configure/peer-management.md) دیکھیں۔

## 1. کلیدیں اور جینیسس بنائیں {#_1-create-the-keys-and-genesis}

یہ کمانڈز اپنی مشین پر چلائیں۔ ویلیڈیٹر کا عوامی ایڈریس وہ DNS نام ہے جو اس کی Service کا ہوگا۔ Torii کو دوسرے pods سے آنے والے کنکشن قبول کرنے ہوتے ہیں، اس لیے وہ تمام انٹرفیسز پر سنتا ہے:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

ہر کمانڈ ایک `validator:` سطر پرنٹ کرتی ہے جس میں صرف عوامی قدریں ہوتی ہیں۔ ان چار سطروں سے نیٹ ورک بنائیں:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

نیٹ ورک کی فائلیں ہر نوڈ کی اپنی فائل کے ساتھ رکھیں اور نتیجہ جانچیں۔ اس جانچ کے لیے آپ کی مشین پر اسی بلڈ کا `iroha3d` ہونا چاہیے:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

پروڈکشن میں ہر ادارہ `kagami node init` خود چلاتا ہے اور صرف اپنی `validator:` سطر بھیجتا ہے۔ اس طرح اس کی کلیدیں کبھی اس کے اپنے کلسٹر سے باہر نہیں جاتیں۔

## 2. فائلیں کلسٹر میں لوڈ کریں {#_2-load-the-files-into-the-cluster}

ہر ویلیڈیٹر کے لیے ایک Secret بنائیں، اور اس کی عوامی فائلوں کے لیے ایک ConfigMap۔ فنکشن `load_files` پہلے سے موجود ConfigMap کو بھی بدل دیتا ہے، اس لیے آپ کسی تبدیلی کے بعد اسے دوبارہ کال کر سکتے ہیں:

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

Secret اتنا ہی محفوظ ہے جتنا آپ کا کلسٹر۔ محفوظ شدہ ڈیٹا کی انکرپشن آن کریں، اور محدود کریں کہ نیم اسپیس میں کون Secrets پڑھ سکتا ہے اور کمانڈز چلا سکتا ہے۔ زیادہ مضبوط حفاظت کے لیے یہی فائلیں خفیہ معلومات کا انتظام کرنے والے ٹول (secret manager) سے فراہم کرائیں۔

ڈائریکٹریوں `nodes` اور `network` میں نجی کلیدیں ہوتی ہیں، `network/client.toml` اور `network/secrets` میں بھی۔ انہیں ورژن کنٹرول میں کمٹ نہ کریں، اور کلسٹر میں صرف اوپر دی گئی فائلیں لوڈ کریں۔

:::

## 3. اسٹارٹ اسکرپٹس شامل کریں {#_3-add-the-start-scripts}

`prepare.sh` نوڈ سے پہلے چلتا ہے۔ یہ فائلوں کو اس مالک اور ان فائل اجازتوں کے ساتھ والیوم میں کاپی کرتا ہے جو `iroha3d` کو درکار ہیں۔ `start.sh` نوڈ شروع کرتا ہے۔

اس فائل کو `scripts.yaml` کے نام سے محفوظ کریں:

<<< @/public/examples/kubernetes/scripts.yaml

اسکرپٹس پہلے آغاز کو احتیاط سے سنبھالتے ہیں۔ نئے ویلیڈیٹر کو بیان کرنا ہوتا ہے کہ اس کی کلید نے کبھی کسی چیز پر دستخط نہیں کیے۔ جس ویلیڈیٹر کا والیوم ضائع ہو گیا ہو، اسے یہ بیان ہرگز نہیں دینا چاہیے، کیونکہ ہو سکتا ہے اس کی کلید پہلے ووٹوں پر دستخط کر چکی ہو۔ اسکرپٹس یہ فرق نہیں پہچان سکتے، اس لیے خالی والیوم والا pod آپ کے فیصلے تک انتظار کرتا ہے۔

## 4. ویلیڈیٹرز شامل کریں {#_4-add-the-validators}

اس فائل کو `validator.yaml` کے نام سے محفوظ کریں۔ یہ ایک ویلیڈیٹر کا ٹیمپلیٹ ہے:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` بطور root چلتا ہے، کیونکہ فائلوں کی ملکیت نوڈ کے صارف کو صرف root دے سکتا ہے۔ خود نوڈ اضافی اختیارات کے بغیر صارف 1001 کے طور پر چلتا ہے۔ جو نیم اسپیس Pod Security کی `restricted` سطح نافذ کرے، وہ اس init کنٹینر کو رد کر دیتی ہے۔ `baseline` سطح استعمال کریں۔

اسکرپٹس اور چاروں ویلیڈیٹرز لاگو کریں:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. نیٹ ورک پہلی بار شروع کریں {#_5-start-the-network-for-the-first-time}

اب تمام pods `prepare` کنٹینر میں انتظار کر رہے ہیں:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

یہ نیا نیٹ ورک ہے، اس لیے کسی کلید نے کسی چیز پر دستخط نہیں کیے۔ ہر ویلیڈیٹر کے لیے پہلے آغاز کا ٹوکن بنائیں:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

اسٹارٹ اسکرپٹ ٹوکن کو ایک بار استعمال کر کے حذف کر دیتا ہے۔ تمام ویلیڈیٹرز کے تیار ہونے تک انتظار کریں:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. نیٹ ورک جانچیں {#_6-check-the-network}

کسی ایک ویلیڈیٹر کی Torii پورٹ اپنی مشین پر فارورڈ کریں:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

دوسرے ٹرمینل میں اس کی حالت پڑھیں:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

کمانڈ دہراتے رہیں یہاں تک کہ `peers` کی قدر `3` ہو جائے: تب یہ ویلیڈیٹر باقی تین سے جڑا ہوتا ہے۔ کنکشن بننے میں چند سیکنڈ لگ سکتے ہیں۔ پھر اس کلائنٹ سے پہلی ٹرانزیکشن بھیجیں جو `kagami network create` نے بنایا ہے:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## پروبز {#probes}

| پروب | پاتھ | مطلب |
| --- | --- | --- |
| آغاز (startup)، چلتے رہنا (liveness) | `/livez` | پروسیس جواب دے رہا ہے۔ اس سے اتفاقِ رائے کے بارے میں کچھ معلوم نہیں ہوتا |
| تیاری (readiness) | `/readyz` | خود اس نوڈ کا اتفاقِ رائے کا پروسیس چل رہا ہے۔ ورنہ وہ `503` کا جواب دیتا ہے، اور وجہ نوڈ کے لاگ میں ہوتی ہے |

`/readyz` کو liveness پروب کے طور پر استعمال نہ کریں۔ جو نوڈ شروع ہو رہا ہو یا چین کے برابر پہنچ رہا ہو، وہ کچھ دیر تیار نہیں ہوتا، اور Kubernetes اسے کام مکمل ہونے سے پہلے ہی ری اسٹارٹ کر دے گا۔

`Ready` کا مطلب یہ نہیں کہ نیٹ ورک آگے بڑھ رہا ہے۔ اگر چار میں سے دو ویلیڈیٹرز بند ہوں تو باقی دو پھر بھی `Ready` کا جواب دیتے ہیں، مگر کوئی ٹرانزیکشن لاگو نہیں ہوتی۔ `/status` میں `blocks` پر بھی نظر رکھیں۔

## ایپلیکیشنز کو رسائی دیں {#give-applications-access}

عوامی ٹریفک ویلیڈیٹرز کو نہ بھیجیں۔ اس کے لیے ایک یا زیادہ آبزرور چلائیں:

1. `kagami node init` سے آبزرور کی فائلیں بنائیں، اور نیٹ ورک کی فائلیں اوپر بتائے گئے طریقے سے کاپی کریں۔
2. اس کی `config.toml` کی `[sumeragi]` ٹیبل میں `role = "observer"` سیٹ کریں، اور ویلیڈیٹرز سے اسے قبول کروائیں۔ [آبزرور شامل کریں](/ur/guide/configure/peer-management.md#add-an-observer) میں دونوں کی وضاحت ہے۔
3. وہی آبجیکٹس بنائیں جو ویلیڈیٹر کے لیے بنائے جاتے ہیں۔ آبزرور کبھی ووٹ نہیں دیتا، اس لیے `sumeragi-first-boot` کے بجائے `sumeragi-reanchor` ٹوکن بنائیں۔
4. کسی Ingress یا TLS والے لوڈ بیلنسر کا رخ آبزرور کی پورٹ 8080 کی طرف کریں۔

پورٹ 1337 کی اجازت صرف نوڈز کے درمیان دیں۔ [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) اسے نافذ کر سکتی ہے۔

## مختلف کلسٹرز میں ویلیڈیٹرز {#validators-in-different-clusters}

`.svc.cluster.local` پر ختم ہونے والا نام صرف ایک کلسٹر کے اندر کام کرتا ہے۔ اگر ویلیڈیٹرز مختلف کلسٹرز میں ہوں تو ہر ایک کو پورٹ 1337 کے لیے ایک مستقل عوامی نام یا ایڈریس دیں، مثلاً `LoadBalancer` قسم کی Service سے۔ نیٹ ورک بنانے سے پہلے `--public-address` میں یہی نام استعمال کریں۔

## چلتے ہوئے نیٹ ورک میں تبدیلی کریں {#change-a-running-network}

ایک وقت میں ایک ہی ویلیڈیٹر پر کام کریں۔ چار ویلیڈیٹرز کا نیٹ ورک ایک ویلیڈیٹر بند ہونے پر دستیاب رہتا ہے، مگر دو بند ہونے پر نہیں۔ `scripts.yaml` میں موجود PodDisruptionBudget اس وقت بھی آپ کی حفاظت کرتا ہے جب کوئی کلسٹر نوڈ کو خالی (drain) کرے۔

**سیٹنگ بدلیں۔** فائل میں ترمیم کریں، اسے جانچیں، ConfigMap بدلیں اور pod ری اسٹارٹ کریں:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**`iroha3d` اپ گریڈ کریں۔** پہلے جانچیں کہ نیا بلڈ چین کو دوبارہ پیدا کرتا ہے۔ [اپ گریڈ سے پہلے اپنی فائلیں جانچیں](/ur/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade) پر عمل کریں۔ پھر ایک StatefulSet پر نئی امیج سیٹ کریں، انتظار کریں کہ pod تیار ہو جائے اور اس کی اونچائی باقیوں کے برابر ہو جائے، اور پھر اگلے پر جائیں۔

چلتے ہوئے نیٹ ورک کی جینیسس فائلیں یا کلیدیں **تبدیل نہ کریں**۔ مختلف جینیسس والا ویلیڈیٹر کسی دوسرے نیٹ ورک کا ہوتا ہے۔

## جب والیوم ضائع ہو یا بحال کیا جائے {#when-a-volume-is-lost-or-restored}

والیوم خالی ہو تو pod دوبارہ `prepare` میں انتظار کرتا ہے۔ اب `sumeragi-first-boot` ٹوکن نہ بنائیں: یہ کلید پہلے ہی ووٹوں پر دستخط کر چکی ہے۔

- **والیوم ضائع ہو گیا ہے۔** دوبارہ اینکر کرنے (re-anchor) کا ٹوکن بنائیں۔ نوڈ چین ڈاؤن لوڈ کرتا ہے، اور جب تک چلتے ہوئے ویلیڈیٹرز اس کی کلید دوبارہ ریکارڈ نہ کر لیں، کسی چیز پر دستخط نہیں کرتا:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **آپ نے والیوم کا اسنیپ شاٹ بحال کیا ہے۔** اسنیپ شاٹ میں پرانے حفاظتی ریکارڈز ہو سکتے ہیں۔ بحالی کے بعد پہلے آغاز سے پہلے بحال شدہ اسٹوریج کا ٹوکن بنائیں:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  pod فیصلے کا انتظار صرف اس وقت کرتا ہے جب ریکارڈز موجود نہ ہوں۔ بحال کرنے سے پہلے StatefulSet کو صفر ریپلیکاز تک کم کریں، اور اس آغاز کے لیے `validator.yaml` میں `WAIT_FOR_DECISION` کو `always` پر سیٹ کریں۔

ایک وقت میں چار میں سے زیادہ سے زیادہ ایک ویلیڈیٹر کی مرمت کریں۔ [ویلیڈیٹر کی بحالی](/ur/guide/best-practices/operations.md#validator-recovery) دیکھیں۔

## مسائل کا حل {#troubleshooting}

| آپ کو کیا نظر آتا ہے | کیا جانچیں |
| --- | --- |
| pod `Init:0/1` پر رکا رہتا ہے | `prepare` کا لاگ پڑھیں۔ pod پہلے آغاز کے بارے میں آپ کے فیصلے کا انتظار کر رہا ہے |
| لاگ بتاتا ہے کہ کسی ڈائریکٹری میں دوسرے صارفین لکھ سکتے ہیں | pod سے `fsGroup` ہٹا دیں |
| لاگ بتاتا ہے کہ کوئی فائل سمبولک لنک ہے | نوڈ ماؤنٹ کیے گئے Secret یا ConfigMap کو براہِ راست پڑھ رہا ہے۔ پہلے فائل کاپی کریں، جیسے `prepare.sh` کرتا ہے |
| کوئی pod چلتا ہے مگر کبھی تیار نہیں ہوتا | اس کا لاگ پڑھیں۔ اس میں وجہ درج ہوتی ہے |
| `peers` کی قدر `3` سے کم رہتی ہے | جانچیں کہ ہر Service کا DNS نام ریزولو ہوتا ہے، pods کے درمیان پورٹ 1337 کھلی ہے، اور `genesis.expected_hash` تمام ویلیڈیٹرز پر ایک جیسا ہے |
| ایک ویلیڈیٹر تیار ہے مگر ووٹ نہیں دیتا | اس کے پاس پہلے آغاز کا ٹوکن نہیں ہے، یا اس کا ڈیٹا ضائع ہو گیا ہے۔ [ویلیڈیٹر کی بحالی](/ur/guide/best-practices/operations.md#validator-recovery) دیکھیں |

## متعلقہ صفحات {#related-pages}

- [پیئرز کا انتظام](/ur/guide/configure/peer-management.md)
- [براہِ راست فزیکل سرور پر چلائیں](/ur/guide/advanced/running-iroha-on-bare-metal.md)
- [کارکردگی اور میٹرکس](/ur/guide/advanced/metrics.md)
- [`iroha3d` CLI](/ur/reference/iroha3d-cli.md)
