---
translation_locale: ar
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# تشغيل Iroha على العتاد مباشرةً {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

استخدم هذا الأسلوب عندما تريد تشغيل النظراء مباشرة على الأجهزة المضيفة بدلًا من Docker Compose. ويكتب Kagami كتلة التكوين وإعدادات النظراء وإعدادات العميل ونصوص البدء والإيقاف متوافقةً بعضها مع بعض.

## 1. بناء الملفات التنفيذية {#_1-build-the-binaries}

من مساحة عمل Iroha الأصلية:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

ينتج عن ذلك:

- `target/release/iroha3d` لبرنامج العقدة الخاص بالنظير
- `target/release/iroha` لأداة CLI
- `target/release/kagami` لتوليد المفاتيح وكتلة التكوين والشبكة المحلية والشبكات

## 2. توليد شبكة محلية {#_2-generate-a-local-network}

ولّد شبكة محلية من أربعة نظراء تعمل بالإصدار Iroha 3:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

يجب أن يكون مجلد الإخراج جديدًا أو فارغًا. وسيحتوي بعد ذلك على `genesis.json` و`genesis.signed.nrt` المولّدين، وملف `peerN.toml` لكل نظير، و`client.toml`، ونصوص مساعدة، وملف `README.md` مولّد يتضمن الأوامر الدقيقة لتلك الحزمة. وتوجد مفاتيح كل نظير وحالته في `nodes/peerN/`.

يقدّم النظير `0` خدمة Torii على المنفذ 8080 وP2P على المنفذ 1337. ويستخدم كل نظير لاحق المنفذ التالي. استخدم `--base-api-port` و`--base-p2p-port` لتغييرهما.

::: tip

ينشئ `kagami localnet up` شبكة من أربعة مدققين ويبدؤها، ويديرها Kagami نيابةً عنك. ويُبقي على دفتر الأستاذ بين مرات التشغيل. استخدم `kagami localnet status` و`logs` و`down` لتشغيلها، و`kagami localnet reset <NAME>` لإنهائها.

:::

## 3. بدء تشغيل النظراء {#_3-start-peers}

للشبكة المحلية المؤقتة المولَّدة، استخدم النص البرمجي المولَّد:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

اضبط `IROHAD_BIN` لاختيار ملف `iroha3d` التنفيذي الذي يبدؤه النص. ويكتب كل نظير سجل تشغيله في `peerN.log`.

إذا احتجت إلى ربط كل نظير بمدير عمليات مثل systemd، فابدأ كل واحد باستخدام `iroha3d --config <file>`. وافصل بين النظراء في ملف الإعدادات والمفاتيح الخاصة ومجلد التخزين والمنافذ.

## 4. تشغيل الشبكة {#_4-operate-the-network}

استخدم ملف إعدادات العميل المولَّد:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

أوقف الشبكة المحلية المولَّدة باستخدام:

```bash
bash ./localnet/stop.sh
```

## 5. تشغيل النظراء على أجهزة مضيفة منفصلة {#_5-run-peers-on-separate-hosts}

تحتفظ الشبكة المحلية بجميع المفاتيح على جهاز واحد، لذا لا تستخدمها إلا للتطوير. وللأجهزة المضيفة المنفصلة، شغّل `kagami node init` على كل جهاز و`kagami network create` مرة واحدة. ولا يغادر أي مفتاح خاص جهازه المضيف. اتبع [إنشاء المدققين الأوائل](/ar/guide/configure/peer-management.md#create-the-first-validators).

يحتاج أول تشغيل لشبكة جديدة إلى خيار إضافي واحد:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

لا تضع هذا الخيار في وحدة systemd. ولا يستخدم كل تشغيل لاحق سوى ما يلي:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. ملاحظات لبيئة الإنتاج {#_6-production-notes}

- ولّد مفاتيح خاصة جديدة للإنتاج وخزّنها خارج المستودع.
- أعطِ كل نظير ملف `network.toml` نفسه وملف التكوين الموقّع نفسه، كي يتفق النظراء على المدققين وإثباتات الحيازة الخاصة بهم.
- شغّل `iroha3d --config <file> --check-config` قبل كل بدء تشغيل بملف معدّل.
- استبعد سجلات أمان الإجماع (`kura-sumeragi-records` في مجلد الحالة) من النسخ الاحتياطية. فقد يتيح سجل قديم مستعاد لمدقق أن يصوّت مرتين.
- لا تربط عناوين الاستماع بالواجهات المحلية للجهاز المضيف إلا عندما ينبغي ألا يكون الوصول إلى النظير ممكنًا من أجهزة أخرى.
- استخدم وكيلًا عكسيًا أو جدار حماية للتحكم في إتاحة Torii والمصادقة الأساسية وTLS وتقييد المعدل.
- لا تعدّل كتلة التكوين أو قائمة المدققين على نظير واحد. فهما ثابتتان طوال عمر الشبكة.

للتطوير المحلي داخل حاويات، استخدم سير عمل Docker Compose في [تشغيل Iroha 3](../../get-started/launch-iroha.md).
