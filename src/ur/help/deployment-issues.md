---
translation_locale: ur
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# ڈیپلائمنٹ کے مسائل کا حل {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

[میرا نوڈ بلاک نہیں بنا رہا](./overview.md#no-blocks) · [رن بُکس](/ur/guide/best-practices/operations.md#runbooks)

## تیار کردہ آرٹیفیکٹس سے آغاز کریں {#start-with-generated-artifacts}

مقامی اور ٹیسٹ ڈیپلائمنٹس کے لیے ہاتھ سے لکھی گئی پیئر فائلوں کے بجائے Kagami کے تیار کردہ آرٹیفیکٹس کو ترجیح دیں:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

تیار کردہ ڈائریکٹری میں پیئر کنفیگریشنز، جینیسس مواد، اسٹارٹ اسکرپٹس اور Iroha 3 بلڈ لائن کا README شامل ہوتا ہے۔ الگ الگ مشینوں پر ویلیڈیٹرز کے لیے `kagami node init` اور `kagami network create` استعمال کریں۔ [نیٹ ورک ڈیپلائمنٹ کی کلیدیں](/ur/guide/configure/keys-for-network-deployment.md) دیکھیں۔

## پیئر شروع نہیں ہوتا {#peer-does-not-start}

پہلے ڈیمن سے کنفیگریشن کی جانچ کرائیں۔ وہ پہلا مسئلہ بتاتا ہے اور نوڈ شروع نہیں کرتا:

```bash
iroha3d --config ./config.toml --check-config
```

حتمی کنفیگریشن اور دستیاب جینیسس مواد کی توثیق کرتا ہے، پھر نیٹ ورک ساکٹس کھولے بغیر بند ہو جاتا ہے۔ کنفیگریشن اور جینیسس درست ہوں تو ڈیمن `Ready` پرنٹ کرتا ہے، اور اگر کنفیگریشن درست ہو مگر جینیسس بلاک مقامی طور پر دستیاب نہ ہو تو `Pending`۔ حقیقی آغاز کی طرح، اگر SoraNet ٹرانسپورٹ یا اسٹریمنگ کی شناخت موجود نہ ہو تو پہلے وہ بنائی جاتی ہے۔

پھر یہ چیزیں جانچیں:

- `iroha3d --config <path>` پیئر کی اپنی TOML فائل کی طرف اشارہ کرتا ہے۔
- پیئر کنفیگریشن میں `public_key` اسی نجی کلید کی ہے جو `<data_dir>/secrets/validator.key` میں ہے۔
- `<data_dir>/secrets/` کی فائلیں صرف وہ صارف پڑھ سکتا ہے جو `iroha3d` چلاتا ہے۔
- `genesis.public_key` اس کلید سے میل کھاتی ہے جس سے جینیسس ٹرانزیکشن پر دستخط کیے گئے، اور `genesis.expected_hash_file` اسی ہیش فائل کا نام دیتا ہے جو اس کے ساتھ بنائی گئی تھی۔
- ویلیڈیٹر پیئرز کی شناختیں BLS-Normal یا ML-DSA-65 کلیدیں استعمال کرتی ہیں، اور `trusted_peers_pop` میں ہر ویلیڈیٹر کے لیے کلید کی ملکیت کے ثبوت کا اندراج موجود ہے۔ آبزرور کا کوئی اندراج نہیں ہوتا۔
- کنفیگریشن میں کوئی نامعلوم کلید نہیں ہے۔
- Torii اور P2P کے پورٹس پہلے سے کسی دوسرے پروسیس کے استعمال میں نہیں ہیں۔
- Kura کی اسٹوریج ڈائریکٹری اسی چین کی ہے اور کسی دوسرے نیٹ ورک پروفائل سے کاپی نہیں کی گئی۔

جب ڈیمن TOML کی ایک سے زیادہ تہیں پڑھتا ہو تو کنفیگریشن ٹریسنگ استعمال کریں:

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## نیا نیٹ ورک کوئی بلاک نہیں بناتا {#new-network-creates-no-blocks}

`blocks` لیجر کی اونچائی ہے، `peers` جڑے ہوئے پیئرز کی گنتی ہے، اور `queue_size` انتظار میں موجود ٹرانزیکشنز کی گنتی ہے۔ ویلیڈیٹرز خالی بلاکس نہیں بناتے، اس لیے غیر مصروف نیٹ ورک پر اونچائی کا ایک ہی رہنا معمول کی بات ہے۔

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

اگر پیئرز جڑ جائیں مگر بلاک کی اونچائی 1 پر رکی رہے تو لاگز میں `this validator key has no safety record for this chain` تلاش کریں۔ نئے نیٹ ورک کے پہلے آغاز پر ہر ویلیڈیٹر کو ایک بار `--sumeragi-assert-fresh-key` کے ساتھ شروع کرنا لازمی ہے:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Kagami کا تیار کردہ اسٹارٹ اسکرپٹ اور Compose فائل یہ فلیگ آپ کے لیے خود دے دیتے ہیں۔

یہ فلیگ ایسے ویلیڈیٹر کے لیے کبھی استعمال نہ کریں جس کا ڈیٹا ضائع ہو چکا ہو۔ ایسا ویلیڈیٹر اس وقت تک کسی چیز پر دستخط نہیں کرتا جب تک چلتے ہوئے پیئرز اس کی کلید دوبارہ ریکارڈ نہ کر لیں۔ `kagami localnet generate` کے بنڈل میں ویلیڈیٹر کو ایک بار اس طرح شروع کرنے کے لیے خالی فائل `nodes/peerN/state/sumeragi-reanchor` بنائیں۔

**تصدیق کریں**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` صرف یہ طے کرنے کے لیے استعمال کریں کہ پروسیس جواب دے رہا ہے یا نہیں۔ ٹریفک قبول کرنے کا فیصلہ `/readyz` سے کریں۔ یہ `Ready` جواب دیتا ہے، یا `503` ایک `service_unavailable` ایرر کے ساتھ جو وجہ نہیں بتاتا۔ اگر `503` ملے تو `/status` اور پیئر کا لاگ پڑھیں۔

[ویلیڈیٹر کی بحالی](/ur/guide/best-practices/operations.md#validator-recovery)

## Docker اور Compose {#docker-and-compose}

Compose فائل Kagami کے مقامی نیٹ ورک کے موجودہ آؤٹ پٹ سے بنائیں تاکہ کمانڈ لائن کے آرگیومنٹس اور کنفیگریشن فائلیں چیک آؤٹ کیے گئے کوڈ سے مطابقت رکھیں:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

ایک ہی نظرثانی سے بنی بائنری فائلوں کے ساتھ Docker میں چار توثیقی نوڈ بنانے اور چلانے کے لیے [لانچ Iroha 3](/ur/get-started/launch-iroha.md#docker-kit) کی ہدایات پر عمل کریں۔

کٹ کی ڈائریکٹری میں `python3 poc.py logs` چلائیں تاکہ توثیقی نوڈز کے لاگ دیکھ سکیں۔

اگر Compose ڈیپلائمنٹ شروع ہو کر رک جائے تو ڈیمن کے لاگز میں یہ چیزیں تلاش کریں:

- `chain` کی قدروں میں عدم مطابقت
- کوئی ایک پیئر جو مختلف جینیسس ٹرانزیکشن یا مینی فیسٹ استعمال کر رہا ہو
- اعلان کردہ P2P ایڈریسز جو صرف کنٹینر نیٹ ورک کے اندر کام کرتے ہوں
- جینیسس دوبارہ بنانے کے بعد پیئر کی پرانی حالت کا دوبارہ استعمال

تیار کردہ Compose فائل مقامی نیٹ ورک کے بنڈل سے ہر پیئر کی `nodes/peerN` ڈائریکٹری ماؤنٹ کرتی ہے۔ نیا جینیسس آزماتے وقت اسٹیک روکیں، پورا بنڈل حذف کریں، اور بنڈل اور Compose فائل دونوں دوبارہ بنائیں۔ پیئر نئے جینیسس کے ساتھ پرانا بلاک اسٹوریج استعمال نہیں کر سکتا۔

## Kubernetes {#kubernetes}

مکمل مینی فیسٹس اور ہدایات [Kubernetes پر Iroha چلائیں](/ur/guide/advanced/kubernetes.md) میں موجود ہیں۔ ہر ویلیڈیٹر کو ایسا انفراسٹرکچر سمجھیں جو اپنی حالت محفوظ رکھتا ہے:

- ہر پیئر کو ایک مستقل شناختی کلید اور ایک مستقل پرسسٹنٹ والیوم دیں۔ ایک ہی ویلیڈیٹر کلید کے ساتھ کبھی دو pods نہ چلائیں
- ایسے P2P ایڈریسز فراہم کریں جنہیں دوسرے پیئرز کلسٹر کے اندر سے ریزولو کر سکیں
- کنفیگریشن، جینیسس اور کلیدوں کی فائلیں والیوم میں کاپی کریں۔ `iroha3d` ایسی نوڈ فائل یا نجی کلید کو رد کر دیتا ہے جو سمبولک لنک ہو، اور Kubernetes کے ماؤنٹس سمبولک لنک ہوتے ہیں
- جینیسس یا ٹوپولوجی کی تمام تبدیلیاں سوچ سمجھ کر خود نافذ کریں، config map کی خودکار تازہ کاری کے طور پر نہیں

اگر کوئی pod بار بار ری اسٹارٹ ہو تو pod میں تیار ہونے والی کنفیگریشن کا متوقع [`peer.template.toml`](/ur/reference/peer-config/index.md#template) سے موازنہ کریں اور دیکھیں کہ پیئر Kura کے پرانے ڈیٹا کا ری پلے تو نہیں کر رہا۔

## SORA Nexus پروفائل {#sora-profile}

Iroha 3 کی وہ نجی یا مقامی ڈیپلائمنٹس جو SoraFS، کسٹم لینز یا کئی لینز کی روٹنگ فعال کرتی ہیں، انہیں معیاری ڈیمن Sora پروفائل فعال کر کے شروع کرنا ہوگا۔ `--sora` کے بغیر ڈیمن ایسی کنفیگریشن کے ساتھ شروع ہونے سے انکار کر دیتا ہے:

```bash
iroha3d --config ./config.toml --sora
```

ایک ہی نیٹ ورک کے تمام ویلیڈیٹرز پر یکساں طور پر ایک ہی پروفائل استعمال کریں۔ `--sora` کو ایسی نوڈ فائل کے ساتھ نہ ملائیں جس میں `profile` کلید ہو۔ وہ کلید پہلے ہی ایک مکمل بلٹ اِن پروفائل منتخب کر لیتی ہے۔

Taira کے عوامی ویلیڈیٹرز اپنا مخصوص لانچر استعمال کرتے ہیں، جو Taira کی عین چین، روسٹر، ویلیڈیٹر میں شامل SoraFS اسٹوریج کے غیر فعال ہونے، اور رن ٹائم دستخط کنندہ کے پروفائل کو لازم کرتا ہے۔ لانچر شروع کرنے سے پہلے Taira کی تیار شدہ کنفیگریشن کی توثیق کریں:

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Taira کا عوامی ویلیڈیٹر عام `iroha3d` سے شروع نہ کریں؛ لازم کیے جانے والے پروفائل کے لیے [`iroha3d` CLI کا حوالہ](/ur/reference/iroha3d-cli.md) دیکھیں۔
