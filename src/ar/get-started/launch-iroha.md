---
translation_locale: ar
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# تشغيل Iroha 3 {#launch-iroha-3}

تبدأ هذه الصفحة شبكة Iroha 3 مؤقتة من أربعة مدققين على جهازك. وفي النهاية يكون لديك دفتر أستاذ يعمل، وحساب عميل ممول، وملف إعدادات عميل يمكن لكل درس تعليمي آخر في هذا الموقع استخدامه.

تحتاج إلى وجود الملفات التنفيذية من صفحة [تثبيت Iroha 3](/ar/get-started/install-iroha.md) في `PATH`. شغّل الأوامر من جذر النسخة المحلية لمستودع Iroha.

هناك طريقتان لتشغيل الشبكة:

| الطريقة | اخترها عندما |
| --- | --- |
| [حزمة مُولَّدة](#_1-generate-a-local-multi-peer-network) | تريد منافذ ثابتة وإعدادات مقروءة ونصوصًا تتحكم فيها |
| [شبكة مُدارة](#managed-network) | تريد شبكة بأمر واحد ولا يهمك مكان ملفاتها |

تستخدم الصفحات الأخرى الحزمة المُولَّدة، لأن مساراتها ومنافذها معروفة مسبقًا.

## 1. توليد شبكة محلية متعددة النظراء {#_1-generate-a-local-multi-peer-network}

ولّد الإعدادات وكتلة التكوين لأربعة مدققين:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

يجب أن يكون عدد النظراء 4 أو 7 أو 10 أو قيمة أخرى من الصيغة `3f + 1` حتى 31. ويجب أن يكون مجلد الإخراج جديدًا أو فارغًا. ويحتوي على ما يلي:

| المسار | المحتويات |
| --- | --- |
| `client.toml` | حساب العميل الممول؛ يدفع الرسوم بأصل XOR (`xor#universal`)، ويستطيع تسجيل الحسابات ونشر العقود |
| `peer0.toml` إلى `peer3.toml` | إعدادات المدققين |
| `nodes/peerN/secrets/`، `nodes/peerN/state/` | المفاتيح الخاصة لكل مدقق ودفتر الأستاذ المخزّن لديه |
| `genesis.json`، `genesis.signed.nrt` | ملف بيان التكوين وكتلة التكوين الموقّعة |
| `genesis.expected_hash` | معرّف الشبكة الذي يجب أن يطابقه العملاء والنظراء |
| `runtime/operator-signer.key` | مفتاح التشخيصات المخصصة للمشغّل فقط |
| `start.sh`، `stop.sh` | نصان يبدآن المدققين ويوقفانهم |

::: warning
يحتوي المجلد على مفاتيح خاصة. أبقِه خارج نظام إدارة الإصدارات، ولا تعد استخدام هذه المفاتيح على شبكة أخرى.
:::

لإجراء اختبار أولي سريع على جهازك دون حاويات، ابدأ النظراء المولَّدين مباشرةً:

```bash
bash ./localnet/start.sh
```

يستخدم النص ملف `iroha3d` الذي بُني مع Kagami. عيّن `IROHAD_BIN` لاستخدام ملف تنفيذي آخر. ويكتب كل مدقق سجل تشغيله في `./localnet/peerN.log`.

توفّر المجموعة المولَّدة افتراضيًا ما يلي:

- منافذ P2P للنظراء من `1337` إلى `1340`
- منافذ HTTP لـ Torii من `8080` إلى `8083`
- ملف إعدادات عميل جاهز للاستخدام في `./localnet/client.toml`

## 2. التحقق من أن الشبكة تعمل {#_2-verify-that-the-network-is-up}

تحقق من نقطة نهاية الحالة على النظير الأول:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` هو ارتفاع دفتر الأستاذ، و`peers` عدد النظراء المتصلين، و`queue_size` عدد المعاملات المنتظرة. ولا ينشئ المدققون كتلًا فارغة، لذا فإن بقاء الارتفاع ثابتًا في شبكة خاملة أمر طبيعي.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

انتظر الرد `Ready` قبل إرسال أي معاملة. [استكشاف الأخطاء وإصلاحها →](/ar/help/overview.md)

لقراءة ارتفاع دفتر الأستاذ فقط، استخدم:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

يمكنك توجيه CLI فورًا إلى ملف إعدادات العميل المرفق:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

تحتوي الشبكة الجديدة مسبقًا على النطاق `universal.universal`. أرسل معاملة للتأكد من أن المدققين يتفقون على كتلة جديدة:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

ينتظر الأمر حتى تُطبَّق المعاملة، ثم يطبع إيصالها.

::: tip
اترك الشبكة تعمل أثناء تطبيق درس واجهة سطر الأوامر (CLI). أوقفها عند الانتهاء.

[تشغيل Iroha 3 عبر CLI](/ar/get-started/operate-iroha-via-cli.md)
:::

## طرق أخرى لتشغيل Iroha {#other-options}

### الشبكة المُدارة {#managed-network}

ينشئ `kagami localnet up` المفاتيح وكتلة التكوين، ويبدأ أربعة مدققين، ثم ينتهي عندما يكون الأربعة جميعًا قد اعتمدوا معاملة اختبار:

```bash
kagami localnet up
kagami localnet status
```

تتضمن المخرجات قيمتي `account` و`client config` الخاصتين بالشبكة. مرّر ذلك المسار إلى العميل `iroha`:

```bash
iroha --config '<client config path>' ledger domain list
```

يطبع `kagami context show` المسار نفسه مرة أخرى لاحقًا. وتوجد الملفات في مجلد خاص خارج مشروعك، بمخزن واحد لكل مستودع Git أو مساحة عمل Musubi. ويوقف `down` المدققين ويُبقي على دفتر الأستاذ، فيتابع `up` التالي من حيث توقفت. ويُنهي `kagami localnet reset local` استخدام دفتر الأستاذ ذلك، ويطبع `kagami localnet logs --peer 0 --follow` سجل تشغيل أحد المدققين.

أضف `--with-storage` عند إنشاء شبكة تحتاج أيضًا إلى تخزين محلي وسجل حزم، مثل `kagami localnet up registry --with-storage`.

### Docker Compose {#docker-compose}

على Linux مع Compose v2، يستخدم نص مساعد الصورة المنشورة لإعداد مشروع منفصل من أربعة مدققين:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

ملف إعدادات العميل هو `$HOME/iroha-compose/localnet/client.toml`، والمنافذ هي نفسها المذكورة أعلاه. أوقف أولًا الشبكة العاملة مباشرةً على الجهاز إذا كانت قيد التشغيل.

لكتابة ملف Compose لحزمة ولّدتها مسبقًا، استخدم `kagami docker` مع صورة من نسخة مصدر Iroha نفسها:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

تُحمِّل الحاويات المجلد `localnet/nodes/`، لذا يجب أن يملك مستخدم الحاوية تلك الملفات. يتولى النص المساعد إعداد ذلك نيابةً عنك، أما مع الأمر اليدوي فعليك إعداده بنفسك.

### ملف تعريف Nexus {#_3-nexus-profile}

الشبكة المحلية المُنشأة باستخدام `kagami localnet` شبكة بسيطة للمطورين. لاختبار سلوك SORA Nexus، مثل مساراتها ومدققي إثبات الحصة فيها، ولّد حزمة Nexus بدلًا منها:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

تستخدم أسماء الملفات نفسها الموجودة في الحزمة أعلاه، فملف إعدادات عميلها هو `./nexus/client.toml`. كما تستخدم المنافذ الافتراضية نفسها. أوقف الشبكة الأخرى أولًا، أو اختر منافذ أخرى باستخدام `--base-api-port` و`--base-p2p-port`.

الملف `defaults/nexus/config.toml` في شجرة المصدر مثال موجّه إلى المشغّلين. وهو يذكر ملفات مفاتيح وقيمة تجزئة لكتلة التكوين عليك توفيرها، لذا لا يعمل من تلقاء نفسه. لإعداد نظير لشبكة Nexus قائمة، استخدم `kagami wizard`؛ راجع [الاتصال بمساحات بيانات SORA Nexus](/ar/get-started/sora-nexus-dataspaces.md).

## إيقاف الشبكة المحلية {#_4-stop-the-local-network}

لشبكة محلية مولَّدة تعمل دون حاويات:

```bash
bash ./localnet/stop.sh
```

لمشروع Compose:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

كلاهما يُبقي على دفتر الأستاذ. ابدأ الشبكة من جديد بالأمر نفسه كما في السابق. وللبدء بدفتر أستاذ فارغ، احذف المجلد وولّد مجلدًا جديدًا.

**الشبكة المُدارة**

```bash
kagami localnet down
```
