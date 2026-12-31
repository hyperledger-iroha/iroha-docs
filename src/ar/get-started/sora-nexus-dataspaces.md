---
translation_locale: ar
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# التطوير على SORA Nexus باستخدام Taira وMinamoto {#build-on-sora-3-taira-and-minamoto}

تعمل SORA Nexus على Iroha 3. طوّر تطبيقك واختبره أولاً على Taira. لا تنقل إعدادات العميل نفسها إلى Minamoto إلا بعد أن تحصل على مفاتيح مستقلة للشبكة الرئيسية، ورصيد حقيقي من XOR لدفع الرسوم، وموافقة على التشغيل في بيئة الإنتاج.

يوضح هذا الدليل كيفية إعداد عميل Iroha للعمل على الشبكتين العامتين لمنصة SORA Nexus.

- شبكة الاختبار Taira على `https://taira.sora.org`
- الشبكة الرئيسية Minamoto على `https://minamoto.sora.org`

استخدم Taira لاختبارات التكامل، وعمليات الكتابة التجريبية الممولة من الصنبور، والتجارب التمهيدية للنشر. ولا تستخدم Minamoto إلا للنشاط الجاهز للإنتاج على الشبكة الرئيسية. وتفرض الشبكتان الرسوم بأصل XOR:

- تستخدم Taira أصل XOR للاختبار من الصنبور العام.
- تستخدم Minamoto أصل XOR الحقيقي. ولا يوجد صنبور لـ Minamoto.

## خطوات المطوّر {#builder-path}

| الخطوة | شبكة الاختبار Taira | الشبكة الرئيسية Minamoto |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| بدء قراءة حالة الشبكة | استعلم عن `/status` بلا مفاتيح | استعلم عن `/status` بلا مفاتيح |
| اختر مساحة البيانات | استخدم `universal` العامة ما لم يكن تطبيقك بحاجة إلى مساحة بيانات خاصة به خاضعة للحوكمة | استخدم مساحة البيانات نفسها فقط بعد الموافقة على الشبكة الرئيسية |
| الحصول على أصل الرسوم | استخدم صنبور Taira العام | استلم XOR من حساب Minamoto ممول أو عبر تدفق خزانة معتمد |
| عمليات كتابة اختبارية | استخدم XOR اختباريًا ممولًا من خدمة التمويل | لا تستخدم أدوات الاختبار؛ فعمليات الكتابة تنفق XOR حقيقيًا |
| الانتقال إلى الإنتاج | أبقِ منطق إعادة المحاولة والمراقبة والتعامل مع الموقّع | استخدم مفاتيح وتمويلًا وضوابط إصدار منفصلة |

التدفق العملي هو:

1. طوّر العميل باستخدام Taira ومساحة البيانات العامة `universal`.
2. أضف موقّعًا وموّله من صنبور Taira.
3. اختبر منطق تطبيقك على Taira إلى أن تصبح حالات الفشل متوقعة وقابلة للرصد.
4. أنشئ موقّعًا منفصلًا لـ Minamoto، وموّله بأصل XOR حقيقي، ولا تنقل إلى الشبكة الرئيسية إلا العمليات نفسها التي ثبت نجاحها.

## المتابعة مع الوصفات {#continue-with-the-cookbook}

استخدم هذا الدليل لاختيار شبكة وضبط موقّع وتمويل الرسوم. ثم تابع مع الوصفة التي تناسب سلوك التطبيق الذي تريد بناءه:

| الهدف | الوصفة |
| --- | --- |
| فحص Taira وضبط عميل | [الاتصال بشبكة Taira](/ar/cookbook/connect-to-taira.md) |
| إرسال أول عملية كتابة والتحقق من نتيجتها | [إرسال المعاملات والتحقق منها](/ar/cookbook/submit-and-verify-transactions.md) |
| تسجيل القيمة وسكّها ونقلها | [الأصول القابلة للاستبدال](/ar/cookbook/fungible-assets.md) |
| قراءة حالة التطبيق بعد تصفيتها | [الاستعلام عن حالة دفتر الأستاذ](/ar/cookbook/query-ledger-state.md) |
| الاستجابة للتغييرات المعتمدة | [بث الأحداث](/ar/cookbook/stream-events.md) |

تُبقي الوصفات كل سير عمل مركّزًا، وتحيل إلى هذه الصفحة عندما تحتاج إلى التمويل على Taira أو إلى سياق شبكة SORA Nexus.

## 1. فهم ما ستُعدّه {#_1-understand-what-you-are-setting-up}

في SORA Nexus، مساحة البيانات هي البيئة الخاصة بحالة مؤسسة أو تطبيق، وسلطتها، وحوكمتها، وسياسة الخصوصية والوصول، وتطبيقاتها. يوجّه المسار دفعات المعاملات لمساحة بيانات وينشرها ويصادق عليها. يحدد كتالوج مساحات البيانات مساحات البيانات. ويحدد كتالوج المسارات المسارات بصورة منفصلة: ينتمي كل مسار إلى مساحة بيانات واحدة (`LaneConfig.dataspace_id` الخاص به)، ويمكن أن تحتوي مساحة البيانات على عدة مسارات. `LaneId` و`DataSpaceId` معرّفان مختلفان. ترتّب السلسلة العالمية المسار `0` مباشرة؛ أما المسارات العامة النشطة الأخرى فتصادق على دفعات مرتبة تدمجها السلسلة العالمية وتنفذها على الحالة المشتركة. جذر مساحة البيانات الموقّع بشكل مستقل، الذي يملك كتلة تكوين موقّعة وحالة ونسخة إجماع ونهائية محلية خاصة به، هو حد تنفيذ منفصل؛ ولا يُنشئ إدخال الكتالوج أو المسار وحده مثل هذا الجذر. راجع [المسرد](/ar/reference/glossary.md#data-space).

لا ينشئ العميل مساحة بيانات عامة جديدة بمجرد تغيير `client.toml`. يؤدي إعداد العميل وظيفتين:

1. يوجّه العميل إلى نقطة نهاية Torii الصحيحة
2. يثبّت معرّف الشبكة وحساب التوقيع

لا يرتبط معرّف الحساب بنطاق أو بمساحة بيانات، ولا يحتوي `client.toml` على إعداد لأي منهما. وأنت تختار مساحة البيانات من خلال الأسماء التي تستخدمها. لمعظم التطبيقات، ابدأ بمساحة البيانات العامة `universal`. ويتخذ اسم النطاق الصيغة `domain.dataspace`، على سبيل المثال:

```text
wonderland.universal
```

إذا احتجت إلى مساحة بيانات جديدة لمؤسستك، فخطّط لتعريف مساحة بيانات وطبّقه. راجع [إنشاء مساحة بيانات جديدة](#_8-provision-a-new-dataspace) أدناه.

## 2. التحقق من نقطة نهاية Torii العامة {#_2-check-the-public-torii-endpoint}

تأكد من أن نقطة النهاية المستهدفة تعمل قبل إعداد موقّع.

لشبكة Taira:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

لشبكة Minamoto:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

افحص عرض مساحات البيانات ومسارات التنفيذ الذي تتيحه العقدة:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

استخدم الأمر نفسه مع `https://minamoto.sora.org/status` للشبكة الرئيسية.

## Taira MCP للوكلاء {#taira-mcp-for-agents}

توفّر Taira أيضًا جسر Model Context Protocol (MCP) مدمجًا في Torii لبيئات تشغيل الوكلاء. استخدمه عندما يحتاج وكيل إلى قراءات حية من شبكة الاختبار، أو تشخيصات بنصوص برمجية، أو تدريبات على الكتابة تخضع لمراجعة دقيقة، دون بناء عميل Torii مخصص أولًا.

| الإعداد | القيمة |
| --- | --- |
| نقطة نهاية MCP | `https://taira.sora.org/v1/mcp` |
| جذر الشبكة | `https://taira.sora.org` |
| الاستخدام المقصود | قراءات شبكة الاختبار Taira وتدريبات على الكتابة ممولة من الصنبور |
| إصدار البروتوكول | `2026-07-28`، بلا حالة؛ لا تقبل نقطة النهاية سوى `POST` |
| المقابل في بيئة الإنتاج | يستخدم Minamoto العنوان `https://minamoto.sora.org/v1/mcp`. أبقِه إدخالًا منفصلًا للقراءة فقط إلى أن توافق ضوابط الإصدار لديك على عمليات الكتابة |

تحقق من الجسر قبل إضافة مواد التوقيع:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

تعني الاستجابة `404` أن بيئة النشر لا تفعّل MCP.

اضبط عنوان URL بوصفه خادم MCP محليًا للمستخدم في بيئة تشغيل الوكيل. لا تودِع إعدادات MCP الخاصة بالوكيل، أو رموز API، أو ترويسات المصادقة المُمرَّرة، أو قيم `authority` أو `private_key` في مستودع هذه الوثائق أو في مستودع أي تطبيق.

قواعد لنص توجيه الوكيل تناسب العمل مع Taira:

- اعرض قائمة الأدوات من خادم MCP قبل استدعائها، واعرضها مرة أخرى قبل كل سير عمل جديد. لا يرسل الخادم إشعارات بتغيّر الأدوات.
- فضّل أدوات `iroha.*` المنتقاة على أدوات `torii.*` الخام.
- ابدأ بالقراءة فقط: افحص الحالة والحسابات والأصول والأسماء المستعارة والكتل وحالة الحوكمة وحالة المعاملات قبل اقتراح عمليات كتابة.
- اشترط تعليمات صريحة من إنسان قبل إجراء تغييرات حية على شبكة الاختبار. ولمغلّفات المعاملات الموقّعة مسبقًا، استخدم `iroha.transactions.submit_and_wait` لينتظر الوكيل النتيجة بدلًا من الاكتفاء بالإرسال.
- لخّص قيم تجزئة المعاملات والحالة النهائية وأخطاء التحقق من الخادم في رد الوكيل.

### سير عمل التطوير مع الوكلاء {#development-workflow-with-agents}

استخدم الوكلاء مساعدين في تطوير عملاء Iroha وأدوات بناء المعاملات ونصوص التشخيص وأدلة تشغيل شبكة الاختبار. أبقِ صلاحيات الوكيل ضيقة: يمكنه فحص الشيفرة وقراءة حالة Taira واقتراح التغييرات وتشغيل الاختبارات المحلية، لكن ينبغي ألا يغيّر شبكة حية إلى أن يوافق إنسان على العملية بالضبط.

سير العمل العملي هو:

1. اطلب من الوكيل فحص الوثائق ذات الصلة أو شيفرة SDK أو أمر CLI أو مخطط أداة MCP قبل أن يكتب الشيفرة.
2. اجعل الوكيل يكتب أصغر مسار للعميل أولًا: فحص الحالة، أو البحث عن حساب، أو تحليل اسم مستعار، أو البحث عن رصيد.
3. لا تضف شيفرة بناء المعاملات إلا بعد أن تعمل استدعاءات القراءة فقط على Taira.
4. اجعل اختبارات الشبكة الحية اختيارية، مثلًا بربطها بـ `TAIRA_LIVE=1`، كي لا ينفق تشغيل اختبارات الوحدة المعتاد أموال شبكة الاختبار أبدًا ولا يعتمد على توفّر الشبكة.
5. اشترط أن يبلّغ الوكيل عن جذر الشبكة، والسلسلة، وحساب التفويض، وملخص التعليمات، وأصل الرسوم، والتغيير المتوقع في الحالة قبل أن يرسل أي معاملة.
6. راجع الشيفرة المولَّدة من حيث التعامل مع الأسرار، وسلوك إعادة المحاولة، وثبات الأثر عند التكرار، ومعالجة الرفض، قبل نقلها إلى CI أو إلى سير عمل الشبكة الرئيسية.

من أدوات MCP للقراءة فقط المفيدة في التطوير: البحث عن أصول الحسابات، وتحليل الأسماء المستعارة، والبحث عن الكتل، والبحث عن المعاملات، وقوائم المعاملات، وفحص حالة خط المعالجة. استخدمها لتزداد ثقتك قبل إرسال أي حمولة موقّعة.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### سير عمل المعاملات عبر الوكلاء {#transaction-workflow-through-agents}

يستطيع جسر MCP إرسال معاملة Iroha موقّعة، لكنه لا يلغي متطلبات المعاملات المعتادة. وتظل المعاملة بحاجة إلى حساب تفويض صحيح، وأذونات، واختيار لطريقة دفع الرسوم، ومعرّف شبكة، وتوقيع.

لمعاملات Iroha الخام، ابنِ مغلّف المعاملة ووقّعه باستخدام SDK أو CLI أولًا، ثم أعطِ الوكيل فقط بايتات المعاملة المعيارية الموقّعة المرمّزة في `body_base64`. ويستطيع الوكيل إرسال المغلّف باستخدام `iroha.transactions.submit_and_wait`، أو إرساله باستخدام `iroha.transactions.submit` ثم متابعة نتيجته باستخدام `iroha.transactions.wait`.

لا تلصق المفاتيح الخاصة في مطالبة الوكيل. إذا احتاج الوكيل إلى إنشاء معاملة، فوجّهه إلى شفرة محلية تحمّل الأسرار من بيئة تشغيل برنامج المستخدم، أو سلسلة المفاتيح، أو موقّع تشفيري عتادي، أو ملف إعداد testnet متجاهَل. يجب ألا يكتب الوكيل مادة المفتاح مطلقًا في Markdown أو ملفات الاختبار أو السجلات أو عمليات الإيداع في نظام التحكم بالمصدر.

قبل إرسال معاملة، اجعل الوكيل يقدّم خطة قصيرة للمعاملة:

- `network`: جذر شبكة الاختبار Taira ومعرّف الشبكة
- `authority`: الحساب الذي يوقّع ويدفع الرسوم
- `instructions`: ملخص للتسجيل أو السكّ أو الحرق أو النقل أو البيانات الوصفية أو الأذونات أو استدعاء العقد
- `fee asset`: الأصل الذي ستُخصم منه الرسوم على Taira
- `preflight reads`: فحوص الحساب أو رصيد الأصل أو الأذونات أو الاسم المستعار أو الكتل التي أُجريت بالفعل
- `expected result`: الحالة التي ينبغي أن تظهر بعد التأكيد
- `idempotency`: ما يحدث إذا أُعيدت محاولة الطلب نفسه

بعد الإرسال، اجعل الوكيل ينتظر حالة نهائية، ثم يتحقق من تغيّر الحالة باستعلام قراءة. ويتضمن تقرير الإنجاز المفيد ما يلي:

- قيمة تجزئة المعاملة
- الحالة النهائية: `Applied` أو `Rejected` أو `Expired`
- تفاصيل الكتلة أو المستكشف عند توفّرها
- نتائج قراءات التحقق
- رسالة الرفض، وهل يبدو أن سبب الفشل هو الأذونات أو الرسوم أو التحقق من الصلاحية أو حالة قديمة أو توفّر نقطة النهاية

مثال على نص توجيه يتضمن ضوابط:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

عندما يكون المغلّف الموقّع جاهزًا:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

تعامل مع MCP الخاص بـ Taira على أنه واجهة تحكم في شبكة اختبار عامة. فمفاتيح Taira وXOR الخاص بشبكة الاختبار وحسابات الصنبور والموقّعون التجريبيون كلها مؤقتة، ويجب أن تبقى منفصلة عن مفاتيح Minamoto وعن إجراءات الإصدار في بيئة الإنتاج.

## أمثلة بسيطة يمكنك تجربتها الآن {#toy-examples-you-can-try-now}

هذه الأمثلة للقراءة فقط ما لم يُذكر خلاف ذلك. وهي تعمل قبل أن تولّد المفاتيح، ويمكن تشغيلها بأمان على الشبكتين العامتين.

قارن سلامة شبكة الاختبار Taira والشبكة الرئيسية Minamoto:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

اعرض كل مسار تنفيذ في Taira مع مساحة بياناته ونطاق رؤيته:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

شغّل الأمر نفسه على Minamoto عندما تحتاج إلى عرض الشبكة الرئيسية:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

ابنِ أداة صغيرة بلغة Node.js لفحص الحالة، تصلح للوحة معلومات أو روبوت أو فحص نشر:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

ينبغي أن يكون أول مثال مبسط لعملية كتابة مطالبة بتمويل من خدمة Taira. فهو يستخدم XOR الخاص بالشبكة التجريبية، ويجب ألا يوجّه مطلقًا إلى Minamoto.

## 3. إنشاء إعدادات عميل Taira {#_3-create-a-taira-client-config}

أسرع طريقة هي استخدام محفظة Musubi. فهي تنشئ مفتاحًا، وتقرأ معرّف الشبكة من Taira، وتخزّن ملف إعدادات عميل جاهزًا خارج مشروعك:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

مرّر ملف الإعدادات المخزّن إلى العميل `iroha`:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

إذا أردت ملف إعدادات تديره بنفسك، فولّد زوج مفاتيح:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

أنشئ `taira.client.toml` بجانب مجلد المفاتيح:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| الإعداد | المعنى |
| --- | --- |
| `chain` | معرّف سلسلة Taira |
| `network_id` | قيمة تجزئة كتلة التكوين في Taira؛ ويرتبط بها كل توقيع |
| `[account].profile` | يحدد تنسيق عناوين Taira؛ ولا يحدده معرّف السلسلة ولا اسم المضيف |
| `public_key` | محتويات `public.key` |

تغيّر إعادة ضبط Taira معرّف الشبكة. قارن قيمتك بالقيمة التي تعلنها الشبكة وبإعلان المشغّل:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

شغّل فحصًا للقراءة فقط:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

شغّل تشخيصات Taira العامة قبل اختبارات الكتابة:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

موّل حساب Taira من الصنبور قبل إرسال المعاملات. راجع [الحصول على XOR للاختبار على Taira](#_4-get-testnet-xor-on-taira).

بعد تمويل الحساب، أرسل معاملة اختبار صغيرة:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

يطلب الأمر تقدير الرسوم، ويوقّع، ويرسل، ثم ينتظر حتى تُطبَّق المعاملة. وTaira شبكة اختبار عامة مشتركة، لذا قد تؤخر قائمة انتظار المعاملات الممتلئة معاملتك أو ترفضها. وإذا أفاد `taira doctor` بأن قائمة الانتظار مشبعة، فانتظر قبل أن تعدّ الفشل خطأً في الإعدادات. أما نتائج التشخيص المتعلقة بـ DNS وTLS والقيمة `status = "fail"` فليست مشكلات في قائمة الانتظار.

## توليد معرّف حساب SORA Nexus {#generate-a-sora-nexus-account-id}

معرّف الحساب في SORA Nexus عنوان I105 معياري. وهو يرمّز التزامًا تشفيريًا بالمفتاح العام للحساب مع بادئة الشبكة المستهدفة، لذا لا يكشف المفتاح. وينتج المفتاح العام نفسه معرّفات مختلفة على Taira وMinamoto، وعلى مستخدمي بيئة الإنتاج توليد زوج مفاتيح منفصل لشبكة Minamoto.

ولّد زوج مفاتيح Ed25519 الذي سيتحكم في الحساب، أو حمّله:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

حوّل المفتاح العام إلى معرّف حساب على Taira:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

حوّل مفتاح Minamoto العام باستخدام بادئة الشبكة الرئيسية:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

استخدم معرّف الحساب الناتج كلما طلبت API أو CLI في SORA Nexus معرّف حساب معياريًا، مثل استعلامات الأرصدة أو حقول الحسابات الصارمة أو روابط الأسماء المستعارة. احتفظ بالمفتاح الخاص المطابق في إعداد العميل، واختر الشبكة العامة نفسها باستخدام `[account].profile = "taira"` أو `[account].profile = "minamoto"`.

لا يكفي توليد المعرّف وحده لإنشاء حساب ممول على السلسلة. على Taira، يستطيع الصنبور إنشاء الحساب وتمويله لعمليات الكتابة على شبكة الاختبار. وعلى Minamoto، استخدم تدفقًا معتمدًا لإعداد الحسابات على الشبكة الرئيسية أو تدفق خزانة معتمدًا.

### تخزين المفاتيح ونسخها احتياطيًا {#key-storage-and-backup}

يمكن مشاركة معرّف الحساب والمفتاح العام. أما المفتاح الخاص المطابق وعبارة المرور والبذرة ومواد الاستعادة فيجب التعامل معها على أنها أسرار.

اتبع هذه الممارسات لحسابات SORA Nexus:

- خزّن المفاتيح الخاصة في مدير كلمات مرور مشفّر، أو مخزن مفاتيح مدعوم بالعتاد، أو خدمة توقيع مخصصة. لا تودِع المفاتيح في نظام إدارة الشيفرة المصدرية، ولا تترك مفاتيح الإنتاج في سجل أوامر الطرفية أو سجلات التشغيل أو المحادثات أو التذاكر أو النسخ الاحتياطية غير المشفّرة.
- استخدم عبارة مرور فريدة عالية العشوائية لكل خزنة أو موقّع إنتاج. خزّن عبارات المرور في مدير كلمات مرور أو ضمن إجراء حفظ مقسّم بين عدة أشخاص، لا في الملف نفسه أو حزمة النسخ الاحتياطي نفسها مع المفتاح الخاص المشفّر.
- افصل بين مفاتيح Taira ومفاتيح Minamoto. تعامل مع مفاتيح Taira على أنها مواد اختبار يمكن الاستغناء عنها، ومع مفاتيح Minamoto على أنها تتحكم في أموال الإنتاج.
- انسخ احتياطيًا المفتاح الخاص والمفتاح العام ومعرّف الحساب وملف تعريف الحساب، وأي ملاحظات عن استعادة الحساب أو حفظ مفاتيحه تلزم لاستعادة الموقّع. فمن السهل إساءة استخدام مفتاح خاص بلا سياق الشبكة أثناء الاستعادة.
- احتفظ لموقّعي الإنتاج بنسخة احتياطية مشفّرة واحدة على الأقل غير متصلة بالشبكة، وبنسخة احتياطية مشفّرة أخرى في موقع جغرافي منفصل. واختبر الاستعادة بعملية صغيرة للقراءة فقط قبل الاعتماد على النسخة الاحتياطية.
- دوّر الموقّع أو استبدله إذا كان من المحتمل أن يكون المفتاح الخاص أو عبارة المرور أو وسيط النسخ الاحتياطي أو مضيف التوقيع قد انكشف.

لمزيد من التفاصيل، راجع [تخزين المفاتيح التشفيرية](/ar/guide/security/storing-cryptographic-keys.md) و[أمان كلمات المرور](/ar/guide/security/password-security.md).

## 4. الحصول على XOR للاختبار على Taira {#_4-get-testnet-xor-on-taira}

يرسل صنبور Taira أصل XOR الخاص بشبكة الاختبار إلى حسابك. وينشئ الحساب إن لم يكن موجودًا، ويدفع رسوم المعاملات.

مع محفظة Musubi، ينجز أمر واحد كل شيء:

```bash
musubi wallet fund
musubi wallet balance
```

إذا انقطع الأمر، فإنه يطبع مسار ملف اليومية. مرّر ذلك المسار إلى `musubi wallet fund --resume <JOURNAL>` لمتابعة الطلب نفسه بدلًا من إنشاء طلب ثانٍ.

لتمويل الحساب الموجود في `taira.client.toml` مباشرةً:

1. اقرأ سياسة الصنبور.
2. جهّز المطالبة ووقّعها. تحلّ CLI لغز إثبات العمل الخاص بالصنبور.
3. أرسل المطالبة وانتظر النتيجة.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

تبيّن السياسة الجهة التي تصدر الأموال ومقدارها. قارن جهة الإصدار بالجهة التي ينشرها مشغّل الشبكة قبل أن تجهّز المطالبة. وتعني الاستجابة `503` بالرمز `account_faucet_disabled` أن بيئة النشر لا تتضمن صنبورًا.

السياسة هي بيانات اكتشاف غير موقعة. يجب على الأتمتة تثبيت صاحب الصلاحية وتعريف الأصل والمبلغ المتوقع بدلاً من الثقة في كل رد. `prepare` يرفض معاملة مُعدة تختلف عن القيم التي تمررها.

يجب أن يكون مجلد اليومية جديدًا. وهو يحتفظ بالمطالبة الموقّعة، فيمكن للطلب المنقطع أن يستمر من دون مطالبة ثانية:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

تأكد من الرصيد قبل إرسال المعاملات:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

إذا تم تطبيق المطالبة ولكن الأصل غير مرئي بعد، انتظر وأعد محاولة القراءة قبل إرسال عمليات الكتابة.

الصنبور خدمة عامة. إذا أعاد أحد الطلبات `502` أو انتهت مهلته، فانتظر قبل تغيير مفاتيحك أو إعداداتك.

الصنبور مخصص لأموال شبكة الاختبار Taira فقط. لا تستخدم XOR الخاص بشبكة الاختبار أو حسابات الصنبور أو الموقّعين التجريبيين في Taira ضمن إجراءات Minamoto.

## 5. إنشاء إعدادات عميل Minamoto {#_5-create-a-minamoto-client-config}

قبل استخدام Minamoto، تأكّد من عنوان خدمة الشبكة الرئيسية لدى المشغّل، وتحقّق من أن شهادة TLS تطابق اسم المضيف.

استخدم زوج مفاتيح منفصلًا لـ Minamoto. لا تُعِد استخدام مفاتيح Taira على الشبكة الرئيسية.

أنشئ `minamoto.client.toml`:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

القيمة `chain` في المستوى الأعلى هي معرّف سلسلة شبكة SORA Nexus الرئيسية. وتحدد `[account].profile = "minamoto"` مميِّز سلسلة I105 الخاص بـ Minamoto؛ ولا يحدده اسم مضيف نقطة النهاية ولا معرّف السلسلة ضمنيًا.

احصل على معرّف الشبكة من مشغّلي الشبكة الرئيسية عبر قناة تثق بها. وتعلنه نقطة النهاية أيضًا في `/v1/accounts/capabilities`، لكن لا تستخدم تلك الاستجابة إلا للمقارنة: فنقطة النهاية لا تستطيع إثبات هويتها بنفسها.

حوّل مفتاح Minamoto العام إلى معرّف حسابه المعياري I105 باستخدام بادئة الشبكة الرئيسية:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

لا تشغّل إلا فحوص القراءة إلى أن يُجهَّز الحساب ويُموَّل عبر تدفق إعداد الحسابات على الشبكة الرئيسية أو تدفق الحوكمة:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

لا تشغّل أوامر صنبور Taira على Minamoto.

## 6. تمويل حساب Minamoto بأصل XOR {#_6-fund-a-minamoto-account-with-xor}

تُدفع رسوم Minamoto بأصل XOR الخاص بالإنتاج، وليس لدى Minamoto صنبور عام. موّل الحساب المضبوط عبر إعداد حسابات معتمد على الشبكة الرئيسية أو تحويل معتمد من الخزانة، أو استلم XOR من حساب Minamoto ممول قائم.

تحقق من معرّف الحساب المعياري ومن التمويل بفحوص للقراءة فقط قبل إرسال عملية كتابة. تعامل مع XOR على Minamoto على أنه أموال إنتاج: تدرّب على العملية نفسها على Taira أولًا، واحتفظ بمفاتيح إنتاج منفصلة، ولا تفترض أنه يمكن التراجع عن معاملة على الشبكة الرئيسية.

لا يمكن دفع رسوم Minamoto بأصل XOR من Taira. ولا تنتقل أرصدة شبكة الاختبار ولا مطالبات الصنبور إلى Minamoto.

## 7. العمل داخل مساحة بيانات موجودة {#_7-work-inside-an-existing-dataspace}

استخدم أسماء نطاقات مؤهّلة بالكامل لكائنات دفتر السجل الموجودة داخل مساحة بيانات. مثلًا، ينبغي أن يستخدم نطاق مشروع في مساحة البيانات العامة ما يلي:

```text
apps.universal
```

النطاق يُستأجر. ويستطيع الحساب الممول الحصول على اسم متاح بدفع رسوم الإيجار لسنة واحدة إضافةً إلى رسوم المعاملات. وتطلب محفظة Musubi تقدير رسوم الإيجار وتسجّل النطاق في خطوة واحدة:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

أضف `--prepare` للتوقيع من دون إرسال، ثم مرّر مسار اليومية المطبوع إلى `--submit`.

لمراجعة الخطة في ملف أولًا، صف النطاق في ملف JSON يعبّر عن القصد واستخدم أداة التخطيط في `iroha`. وتصف [واجهة API لمسجّل SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) حقول القصد:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

طبّق الخطة خلال دقيقة، وإلا فأنشئها من جديد. فالخطة مرتبطة بشبكتها وحساب التفويض وحالة دفتر الأستاذ التي أُنشئت منها، لذا لا تعمل خطة Taira على Minamoto. ولّد خطة منفصلة للشبكة الرئيسية ووافق عليها باستخدام `minamoto.client.toml`.

تستخدم الأسماء المستعارة للحساب نفس لاحقة مساحة البيانات:

```text
alice@apps.universal
alice@universal
```

تظل حقول الحساب الصارمة تستخدم معرّفات حساب I105 المعيارية. تعامل مع الأسماء المستعارة بوصفها روابط مقروءة للبشر تُحل إلى معرّفات الحساب المعيارية.

## 8. إنشاء مساحة بيانات جديدة {#_8-provision-a-new-dataspace}

تغيّر مساحة البيانات الجديدة الشبكة الأم، لذا يشارك فيها كل من مشغّل الشبكة الأم ومالك مساحة البيانات. تصف مساحة البيانات في ملف TOML صغير، ثم تتولى أوامر `iroha dataspace` التخطيط لها وتطبيقها وفحصها. ويشغّل مدققو الشبكة الأم مساحة البيانات الجديدة.

مساحة البيانات الجديدة تغيير في الكتالوج يُثبَّت على شبكتها الأم، وليست إعدادًا للعميل. الأمر المدعوم هو `iroha dataspace plan|apply|status`. وهو يسجّل مساحة بيانات واحدة لتطبيق خاص على عُقَد التحقق الحالية في الشبكة الأم. تتطلب بيئة التشغيل هذه شبكة أمًّا عبر HTTPS تضم أربع عُقَد تحقق NPoS حالية تطابق قائمة كتلة التكوين الموقّعة، وترفض اللجان التي يوفّرها المالك، والتجهيز عبر SSH أو على الحافة، وإعدادات `[monitor]`. تصادق عُقَد التحقق في الشبكة الأم على الكتل في مسار مساحة البيانات الجديدة؛ وتدمج السلسلة العالمية تلك الكتل بالإشارة إليها وتنفذ معاملاتها على الحالة المشتركة، لذلك فإن مساحة البيانات ليست جذر مساحة بيانات موقّعًا بشكل مستقل. تفلتر الرؤية المقيّدة قراءات Torii والنشر بين العُقَد، لكن كل عقدة تحقق ومراقب في الشبكة الأم لا يزال ينفّذ بيانات ذلك المسار ويخزّنها: المقيّد لا يعني السري.

سير العمل هذا غير مؤهل لشبكات الإنتاج. تدرّب عليه أولًا على شبكة اختبار.

### المتطلبات المسبقة {#prerequisites}

| الطرف | ما يحتاج إليه |
| --- | --- |
| مشغّل الشبكة الأم | أربعة مدققين يستخدمون إثبات الحصة ويقدّمون Torii عبر HTTPS، مع بيانات اعتماد `Committee` مسجّلة لكل مدقق |
| مشغّل الشبكة الأم | ملف تعريف ثقة يحدد هوية الشبكة ومدققيها، يُرسل إليك عبر قناة تثق بها |
| مالك مساحة البيانات | حساب ممول يملك `CanSetParameters`، وهو إذن يتطلبه تسجيل مساحة بيانات |
| مالك مساحة البيانات | مفتاح مشغّل يقبله المدققون لعمليات القراءة الموثَّقة؛ وهو ليس مفتاح المالك |

تحتاج الأوامر أيضًا إلى ملف ثقة عام. يصدّره مشغّل الشبكة لكل شبكة أم باستخدام `iroha dataspace export-profile`، انطلاقًا من كتلة التكوين الموقّعة، والمفتاح العام لكتلة التكوين، وسجلات النظراء لعُقَد التحقق الأربع، ومعرّف الشبكة ومعرّف السلسلة ومميّز الحسابات المختارة بشكل مستقل. احصل عليه من المشغّل عبر قناة موثوقة: لا يمكن للاستجابات الصادرة عن نقطة النهاية نفسها أن تختار جذر الثقة الخاص بها. أعد استخدام الملف لعمليات النشر الجديدة على تلك الشبكة الأم ما دامت هويات عُقَد التحقق وبصمات بنائها وتكوينها لا تزال متطابقة. تحتاج قراءات الشبكة المصادق عليها أيضًا إلى بيانات اعتماد منفصلة للمشغّل، يجب أن تدرجها عُقَد التحقق المختارة في قائمة السماح؛ أبقِها منفصلة عن مفتاح المالك.

### وصف مساحة البيانات {#describe-the-dataspace}

أنشئ `dataspaces/payments.toml`:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

يحدّ `max_fee` من كل ما تدفعه: إيجارات الأسماء وجميع المعاملات. ويجب ألا يستطيع أحد غيرك قراءة ملف مفتاح المالك. وتكون مساحة البيانات خاصة افتراضيًا، ويُستأجر اسمها لسنة واحدة.

### التخطيط والتطبيق والفحص {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` يفحص المدققين وأذوناتك وأموالك، ثم يحفظ خطة لتراجعها. ولا يرسل أي معاملة.
- `apply` يسجّل مساحة البيانات ويمنح ملكيتها ويستأجر اسمها.
- `status` يقرأ النتيجة من الشبكة ولا يرسل شيئًا أبدًا.

لا تأخذ هذه الأوامر ملف إعدادات عميل. وهي تحفظ حالتها في `~/.iroha-dataspaces`. احتفظ بهذا المجلد: فبعد انتهاء المهلة، شغّل الأمر نفسه مرة أخرى فيتابع العملية نفسها.

تُشتق هوية العملية من الشبكة والمالك واسم مساحة البيانات، لذلك تحتاج مساحة البيانات على شبكة أم أخرى، مثل Minamoto، إلى تعريف وملف ثقة وعملية خاصة بها؛ ولا يمكن ترقية عملية Taira. راجع [عقد النشر](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) للاطلاع على القواعد الكاملة للتخطيط والاسترداد.

تكتمل العملية عندما يعلن `status` أن `deployment_complete` تساوي `true`. وعندها تظهر مساحة البيانات الجديدة أيضًا في الفهرس العام:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

يصف [مواصفة نشر مساحات البيانات](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) ملف تعريف الثقة والاستعادة والتحقق بالتفصيل. ويستطيع المشغّلون أيضًا التحقق من أن لكل مسار ملف البيان الخاص به:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## صفحات ذات صلة {#related-pages}

- [تثبيت Iroha 3](/ar/get-started/install-iroha.md)
- [تشغيل Iroha 3 عبر CLI](/ar/get-started/operate-iroha-via-cli.md)
- [رعاية رسوم مساحة بيانات خاصة](/ar/get-started/private-dataspace-fee-sponsor.md)
- [نقاط نهاية Torii](/ar/reference/torii-endpoints.md)
- [مرجع كتلة التكوين](/ar/reference/genesis.md)
- [الورقة البيضاء لـ SORA Nexus](/downloads/sora-nexus-whitepaper.pdf) (PDF، بالإنجليزية)
