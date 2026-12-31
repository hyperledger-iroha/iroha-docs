---
translation_locale: ar
translation_source: /get-started/launch-iroha.md
translation_source_hash: 0ac43e5e6c5f024f01680df00fcb72feaca3137fef1f0e74b4a5106e226bf0df
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex+reviewed-supplemental-naming-link
---

# تشغيل Iroha 3 {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

تبدأ هذه الصفحة شبكة Iroha 3 مؤقتة من أربعة مدققين على جهازك. وفي النهاية يكون لديك دفتر أستاذ يعمل، وحساب عميل ممول، وملف إعدادات عميل يمكن لكل درس تعليمي آخر في هذا الموقع استخدامه.

تحتاج إلى وجود الملفات التنفيذية من صفحة [تثبيت Iroha 3](/ar/get-started/install-iroha.md) في `PATH`. شغّل الأوامر من جذر النسخة المحلية لمستودع Iroha.

هناك ثلاث طرق لتشغيل الشبكة:

| الطريقة | اخترها عندما |
| --- | --- |
| [حزمة مُولَّدة](#_1-generate-a-local-multi-peer-network) | تريد منافذ ثابتة وإعدادات مقروءة ونصوصًا تتحكم فيها |
| [شبكة مُدارة](#managed-network) | تريد شبكة بأمر واحد ولا يهمك مكان ملفاتها |
| [عُدّة Docker](#docker-kit) | تريد تنزيلًا مُختبَرًا لآلة افتراضية (VM) تعمل بنظام Linux يتحقق أيضًا من الاستعادة بعد توقف مدقق واحد |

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

### عُدّة Docker بأربعة مدققين {#docker-kit}

شغّل أربع عُقَد تحقق من Iroha 3 على آلة افتراضية (VM) واحدة بنظام Linux لاختبار التكامل في بيئة خاصة. سترسل معاملة موقعة، ثم توقف إحدى العُقَد وتتحقق من أن العُقَد الثلاث الأخرى تثبّت معاملة ثانية في السجل. بهذه الطريقة تُنشئ سجلاً مستقلاً لا يشارك فيه إلا من لديه إذن، وليس مساحة بيانات. فمساحة البيانات مرتبطة دائماً بمنصة SORA Nexus وتُجهَّز فيها بصورة منفصلة.

#### إعداد VM {#prepare-the-vm}

استخدم Linux x86_64 مع Docker Engine وBuildx وCompose v2 وPython 3.8 أو أحدث وأداة `unzip`. يحتاج حسابك إلى صلاحية استخدام Docker. يتطلب البناء الأول اتصالات HTTPS صادرة إلى GitHub وDocker Hub ومرايا حزم Debian وcrates.io.

بنينا الحزمة واختبرناها باستخدام عدد قليل من المعاملات الاصطناعية على VM مزودة بست وحدات vCPU وذاكرة RAM بسعة 32 GiB. حدّد سعة التخزين وفقاً لحجم العمل ومدة الاحتفاظ بالبيانات. استخدم نسخة واحدة من الحزمة لكل محرك Docker، واترك المنافذ من 18080 إلى 18083 متاحة على واجهة الاسترجاع المحلية.

[نزّل حزمة عُقَد التحقق الأربع](/downloads/iroha-trade-poc.zip). تتضمن الحزمة برنامج التشغيل وقائمة تبعيات مقفلة ورقعتين. تبني الحزمة عقدة التحقق والعميل من الإيداع البرمجي `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` في Iroha، وتشغّل كل عقدة تحقق البرنامج الخفي `irohad` من ذلك الإيداع. هذا البناء منفصل عن الإيداع `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` الذي يوثّقه [مرجع `iroha3d`](/ar/reference/iroha3d-cli.md) وبقية هذا الموقع. من الدليل الذي يحتوي على الملف المنزَّل، تحقّق منه ثم فكّ ضغطه.

```sh
echo '0fe5b372afa026073a0fc0d09b26f8bcc24c86c034da6e018d7c726d37aa3b35  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### تشغيل عُقَد التحقق الأربع وفحصها {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

عند التشغيل الأول، يبني البرنامج صورة الحاوية وينشئ معرّف السلسلة والمفاتيح وكتلة التكوين الموقعة على VM. لكل عقدة تحقق وحدة تخزين دائمة خاصة بها. يوقّع الفحص معاملة تجريبية وينتظر حتى تفيد كل عقدة من العُقَد الأربع باتصالها بثلاث عُقَد نظيرة وبتطابق بصمة الكتلة الجديدة. تتضمن كتلة التكوين حسابات نموذجية. استخدم بيانات اصطناعية واقصر واجهات APIs على واجهة الاسترجاع المحلية.

لقراءة حالة عقدة التحقق الأولى من VM، اطلب تنسيق JSON صراحةً.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### اختبار تعطل إحدى عُقَد التحقق {#test-a-validator-failure}

```sh
python3 poc.py failover
```

يوقف الاختبار عقدة تحقق واحدة، ويرسل معاملة جديدة، ويتحقق من بصمة الكتلة المثبّتة على العُقَد الثلاث المتبقية. ثم يعيد تشغيل العقدة الرابعة وينتظر حتى تصل إلى الكتلة نفسها. إذا تعطلت VM تتوقف العُقَد الأربع جميعاً. لاختبار تعطل أي مضيف مادي واحد، ضع عقدة تحقق واحدة على كل مضيف من أربعة مضيفين مستقلين.

#### الإيقاف واستئناف التشغيل {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

نفّذ الأمرين من الدليل نفسه الذي فككت فيه ضغط الحزمة. احتفظ بالدليل `state/` ووحدات تخزين Docker الأربع معاً حتى تتمكن العُقَد من فتح السجل نفسه بعد إعادة تشغيلها. إذا توقف بدء التشغيل عن إحراز تقدم، فنفّذ `python3 poc.py logs` من ذلك الدليل.

### ملف تعريف SORA Nexus {#_3-nexus-profile}

الشبكة المحلية المُنشأة باستخدام `kagami localnet` شبكة بسيطة للمطورين. لاختبار سلوك SORA Nexus، مثل مساراتها ومدققي إثبات الحصة فيها، ولّد حزمة SORA Nexus بدلًا منها:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

تستخدم أسماء الملفات نفسها الموجودة في الحزمة أعلاه، فملف إعدادات عميلها هو `./nexus/client.toml`. كما تستخدم المنافذ الافتراضية نفسها. أوقف الشبكة الأخرى أولًا، أو اختر منافذ أخرى باستخدام `--base-api-port` و`--base-p2p-port`.

الملف `defaults/nexus/config.toml` في شجرة المصدر مثال موجّه إلى المشغّلين. وهو يذكر ملفات مفاتيح وقيمة تجزئة لكتلة التكوين عليك توفيرها، لذا لا يعمل من تلقاء نفسه. لإعداد نظير لشبكة SORA Nexus قائمة، استخدم `kagami wizard`؛ راجع [الاتصال بمساحات بيانات SORA Nexus](/ar/get-started/sora-nexus-dataspaces.md).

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

## تجربة نقطة الاتصال العامة {#try-the-public-endpoint}

يمكن للتطبيق قراءة مساحة البيانات العامة الشاملة لمنصة SORA Nexus على Taira من دون تشغيل VM للسجل. من محطة عمل تتوفر فيها أداتا `curl` و`jq`، جرّب طلب القراءة التالي على شبكة الاختبار.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

يبيّن الرد عدد العُقَد النظيرة المتصلة بالعقدة المستعلَم منها، وعدد الكتل المثبّتة، والمعاملات المعتمدة، والمعاملات المنتظرة في الطابور. للتخطيط للنشر، راجع [نشر الشبكة](/ar/guide/best-practices/network-deployment.md).
