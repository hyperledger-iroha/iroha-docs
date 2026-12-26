---
translation_locale: ar
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 891a1ceaf39c67c535f0c02d00843d8a1bb3424f859e90f404c9d6dcbc8d186a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# بناء عقد ذكي ونشره {#build-and-deploy-a-smart-contract}

## النتيجة {#outcome}

اكتب عقد Kotodama صغيرًا، واختبره على حاسوبك، وانشره على شبكة محلية، واستدعه. ويعدّ العقد التحيات في حالة دفتر الأستاذ.

## المتطلبات المسبقة {#prerequisites}

- نسخة محلية من مستودع Iroha عند الإيداع `a75648058b70af6a961af0570ed8142520aeca8b`، مع وجود `kagami` و`iroha3d` و`iroha` من البناء نفسه في `PATH` لديك. راجع [تثبيت Iroha](/ar/get-started/install-iroha.md).
- المصرِّف `koto`، من الصفحة نفسها.
- `jq`.

لا تحتاج إلى حساب مموَّل. ينشئ `kagami` عند النشر شبكة محلية بحساب مطوّر مموَّل.

تتقاسم هذه الأدوات العمل:

| الأداة | استخدمها من أجل |
| --- | --- |
| `koto` | فحص ملفات Kotodama المفردة واختبارها وتنسيقها وتصريفها |
| `kagami contract` | نشر العقود على شبكة محلية واستدعائها |
| `musubi` | إدارة العقد بوصفه حزمة، ونشره على Taira أو شبكة أخرى |
| `iroha contract` | تصحيح أخطاء البايت كود محليًا وقراءة العقود على أي شبكة |

## الخطوات {#steps}

### 1. كتابة العقد {#_1-write-the-contract}

أنشئ مجلدًا في مستودع Git لديك، واحفظ هذا الملف باسم `contracts/hello.ko`. وهو [مثال `hello`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/examples/hello/hello.ko) من مستودع Iroha:

```kotodama
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| الكلمة المفتاحية | المعنى |
| --- | --- |
| `seiyaku` | عقد |
| `state` | قيمة يحتفظ بها دفتر الأستاذ بين الاستدعاءات |
| `hajimari` | الدالة التي تضبط الحالة الأولى؛ وتعمل مرة واحدة |
| `kotoage fn` | دالة عامة تستدعيها معاملة؛ وتستطيع تغيير الحالة |
| `view fn` | دالة عامة تقرأ الحالة فقط؛ ولا تحتاج إلى معاملة |
| `authorize(anyone)` | من يجوز له استدعاء الدالة؛ ويجب أن تحدد كل دالة عامة ذلك |

تُصرَّف Kotodama إلى بايت كود لآلة Iroha Virtual Machine (IVM). وهي ليست لغة مصدر لـ WASM أو EVM.

### 2. اختبار العقد {#_2-test-it}

توجد الاختبارات في وحدة منفصلة تسمّي العقد. احفظ هذا الملف باسم `tests/hello.test.ko`:

```kotodama
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

افحص العقد، ثم شغّل الاختبار. ويشغّل الاختبار العقد المصرَّف في IVM محلية، من دون شبكة:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. تصريف البايت كود وفحصه {#_3-compile-and-inspect-the-bytecode}

يصرّف `kagami contract deploy` العقد نيابةً عنك. وابنِ الملف بنفسك عندما تريد مراجعة الناتج بعينه أو تشغيل نقطة دخول واحدة في مصحح الأخطاء:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

ملف `.to` هو البايت كود. ويسرد ملف البيان نقاط الدخول ووسائطها ومن يجوز له استدعاؤها. وللتأكد لاحقًا من أن الملفين ما زالا يطابقان المصدر، كرّر الأمر مع `--verify`؛ فهو لا يكتب شيئًا.

### 4. نشر العقد على شبكة محلية {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

يصرّف `deploy` المصدر، ويرفع البايت كود، ويسجّل ملف البيان، وينشئ مثيل العقد. ويوقّع كل معاملة على حاسوبك وينتظر إلى أن تصبح Applied. ويحصل العقد على الاسم المستعار `Hello::universal`: وهو اسمه في مساحة البيانات `universal`.

إذا توقف النشر في منتصفه، يعرض `kagami contract saved` ملف اليومية الخاص به. شغّل `kagami contract deploy --resume <JOURNAL>` للمتابعة بالمعاملات الموقّعة نفسها.

### 5. تهيئة العقد واستدعاؤه {#_5-initialize-and-call-it}

لا يشغّل النشر `hajimari`. ويرفض العقد كل استدعاء آخر إلى أن تشغّلها:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

كل استدعاء معاملة تُدفع عنها رسوم. ويحدد `--max-fee` أقصى ما توافق على دفعه؛ والقيمة الافتراضية 1000 وحدة من أصل الرسوم في الشبكة. ويشغّل `--readback` استدعاء قراءة بعد أن يصبح الاستدعاء Applied ويطبع نتيجته.

مرّر الوسائط كائن JSON واحدًا. واكتب قيم `int` سلاسل نصية عشرية، مثل `--args '{"step":"2"}'`.

### 6. النشر على Taira {#_6-deploy-to-taira}

يدير `kagami` شبكاتك أنت. أما على Taira، فضع العقد في حزمة Musubi تربطه بمحفظة وباسم مستعار للعقد في نطاق تملكه:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

يستطيع أي حساب عادي مموَّل أن ينشر؛ ولا يلزم منح من المشغّل. ويكلّف النطاق رسوم إيجار سنوية، لذا اقرأ التقدير. راجع [حزم Musubi](/ar/guide/tutorials/musubi.md) للاطلاع على الاستدعاءات واستدعاءات القراءة والترقيات.

## التحقق {#verify}

اقرأ العدّاد من دون معاملة:

```bash
kagami contract view Hello::universal --entrypoint count
```

النتيجة هي `"1"` بعد تحية واحدة. ثم اقرأ العقد نفسه عبر `iroha` CLI، التي تعمل مع أي شبكة وأي إعدادات عميل:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

يجب أن يدل الاسم المستعار على العنوان الموجود في `build/deployment.json`. أوقف الشبكة باستخدام `kagami localnet down`؛ فهو يُبقي على دفتر الأستاذ.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يعطي `koto` رمزًا مع كل خطأ من المصرِّف. ويوضح `koto explain <CODE>` معناه وكيفية إصلاحه.
- يعني رفض استدعاء قبل التهيئة أن `hajimari` لم تعمل بعد. ويطبع خرج النشر الأمر الدقيق.
- يُرفض المستدعي الذي لا يحمل إذنًا عندما تعلن نقطة الدخول عن إذن، مثل `authorize(Increment)`. ويمنحه مالك العقد باستخدام `CanUseContractPermission`؛ راجع [العقود الذكية](/ar/blockchain/smart-contracts.md).
- يتصرف العقد الذي ينقل الأصول أو يغيّر كائنات أخرى في دفتر الأستاذ بوصفه حسابًا خاصًا به. امنح ذلك الحساب الأذونات والأرصدة التي يحتاج إليها، لا المستدعي.
- يجب أن يأتي `kagami` و`iroha3d` من البناء نفسه. وإذا رفض `localnet up` دفتر الأستاذ المخزّن بعد إعادة البناء، فشغّل `kagami localnet reset local`.
- تستطيع الشبكة حماية مساحة أسماء. وتُنشر العقود فيها بمقترح حوكمة معتمد، ويُرفض النشر المباشر.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [أمثلة العقود عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/examples/README.md)
- [أمر سلسلة أدوات Kotodama عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/kotodama_toolchain/src/bin/koto.rs)
- [دليل Kagami عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami/README.md)
- [مواصفة نشر العقود عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/contract_deployment.md)
- [اختبارات تكامل العقود عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/contracts.rs)
- [العقود الذكية](/ar/blockchain/smart-contracts.md)
- [مرجع CLI](/ar/get-started/operate-iroha-via-cli.md)
