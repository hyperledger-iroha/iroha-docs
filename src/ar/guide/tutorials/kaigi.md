---
translation_locale: ar
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# إضافة مكالمات Kaigi إلى تطبيق {#add-kaigi-calls-to-an-application}

يسجّل Kaigi المكالمة على Iroha: من يستضيفها، ومن يشارك فيها، وكم دامت الخدمة، ومتى انتهت. استخدمه للتحكم فيمن يجوز له الانضمام إلى اجتماع، ولإثبات العضوية، وللإبلاغ عن الاستخدام. ولا يحمل دفتر الأستاذ صوتًا أو صورة أبدًا.

للمكالمة أحد وضعَي خصوصية. في مكالمة `Transparent` يكفي توقيع لكل إجراء. أما الوضع `ZkRosterV1` فيتطلب أيضًا إثباتًا لكل إجراء من إجراءات دورة الحياة ولكل سجل استخدام. ويصادق توقيع المحفظة على المعاملة، ويبيّن الإثبات أن الموقّع يعرف السر الخاص بهذا العضو وبهذه المكالمة.

يبقى موقّعو المعاملات، وحسابات المشاركين الأصلية، والالتزامات التشفيرية لقائمة الأعضاء، وتوقيت الإجراءات، والمدة، والغاز المفوتر مرئية في دفتر الأستاذ. ولا تجعل هذه الإثباتات إرسال المعاملات مجهول الهوية، ولا تخفي العضوية أو المبالغ المفوترة، ولا تثبت أن بثًا صوتيًا أو مرئيًا بعينه قد حدث.

## آلية عمل المكالمة {#how-a-call-works}

<FlowScene name="kaigiCall">

1. ينشئ المضيف المكالمة على دفتر الأستاذ.
2. يدعو المضيف مشاركًا.
3. ينضم المشارك.
4. يبلّغ المضيف عن مدة المكالمة حتى الآن.
5. يغادر المشارك.
6. ينهي المضيف المكالمة.

</FlowScene>

| الخطوة | من يوقّع | التعليمة | النتيجة |
| --- | --- | --- | --- |
| الإنشاء | المضيف | `CreateKaigi` | تبقى المكالمة 24 ساعة على الأكثر |
| الدعوة | المضيف | `JoinKaigi` التي تسمّي المشارك | إذن واحد بالانضمام |
| الانضمام | المشارك | `JoinKaigi` | يصبح المشارك عضوًا |
| الإبلاغ عن الاستخدام | المضيف | `RecordKaigiUsage` | تضاف المدة والغاز إلى المجاميع |
| المغادرة | المشارك | `LeaveKaigi` | لا يعود المشارك عضوًا |
| الإزالة | المضيف | `LeaveKaigi` التي تسمّي المشارك | يُزال العضو أو تُزال الدعوة |
| الإنهاء | المضيف | `EndKaigi` | تُغلق المكالمة |

تحتاج غرفة `Authenticated`، وهي الافتراضية، إلى الدعوة. وفي غرفة `Public` يستطيع أي شخص الانضمام، ويبقى الحساب المُزال محظورًا إلى أن يدعوه المضيف. وبعد 24 ساعة يستطيع أي حساب مسجّل إنهاء المكالمة.

يجب أن يملك المضيف نطاق المكالمة، أو أن يحمل `CanModifyDomainMetadata` لذلك النطاق.

## تجربة مكالمة خاصة باستخدام CLI {#try-a-private-call-with-the-cli}

على [شبكة محلية](/ar/guide/tutorials/index.md#prepare-a-local-network) مولّدة، تعمل المكالمات الخاصة من دون إعداد إضافي، ويجوز لحساب العميل فيها استضافة المكالمات في `universal.universal`. أنشئ إعدادات عميل المشارك أولًا وأرسل إليه بعض XOR. وتحمل الخطوة الخاصة إثبات معرفة صفرية وتكلّف نحو 20 XOR على الشبكة المحلية، لذا تكفي 100 XOR لمكالمة واحدة:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

ينشئ المضيف المكالمة ويدعو المشارك:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

ينضم المشارك ويغادر باستخدام إعدادات العميل وملف السر الخاصين به:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

يبلّغ المضيف عن الاستخدام وينهي المكالمة. ولا يمكن أن يكون الوقت المبلّغ عنه أطول من مدة المكالمة الفعلية:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

تنشئ CLI ملف السر عند أول استخدام. احتفظ به: فأنت تحتاج إلى السر نفسه لمغادرة المكالمة أو إنهائها. ويطبع `app kaigi show` بيانات المكالمة، ويطبع `app kaigi standing` عضويتك أنت.

يشغّل `scripts/kaigi_demo.sh` في مستودع Iroha مكالمة خاصة كاملة على شبكة مؤقتة.

## إعداد التكامل {#prepare-the-integration}

يستخدم باقي هذه الصفحة حزمة JavaScript SDK. وتتضمن Python وSwift وKotlin وJava وC# وRust دوال الإثبات والتعليمات نفسها. في Rust، ابدأ من الوحدة `iroha::kaigi`. وفي اللغات الأخرى، ابدأ من `KaigiPrivateCallsV1` و`KaigiBlindingV1` و`KaigiSessionCallsV1`.

استخدم حزمة JavaScript SDK والإضافة الأصلية من نسخة المصدر نفسها التي بُنيت منها العقدة. [ابنِ الحزمة](/ar/guide/tutorials/javascript.md) مع إضافتها الأصلية أولًا.

تتطلب `buildKaigiAuthorizationProofV1` و`buildKaigiUsageProofV1` المكوّن الأصلي الخاص ببيئة Node. ويجب أن تستدعي شيفرة المتصفح مكوّن تطبيق محليًا موثوقًا يتولى توليد الإثباتات والتوقيع. ولا تولّد نقطة الدخول الخاصة بالمتصفح هذه الإثباتات.

للشبكة التي تقبل المكالمات الخاصة مفتاحا تحقق: أحدهما لإجراءات دورة الحياة والآخر للاستخدام. وتسمّيهما المعلمة `zk_validity_policy_v1` المخزّنة على السلسلة في `proofs.kaigi_authorization_vk` و`proofs.kaigi_usage_vk`. ثبّت المفتاحين كليهما في كتلة التكوين. فهما ليسا من إعدادات العقدة.

## قراءة السياق المرجعي {#read-the-authoritative-context}

لا يصلح الإثبات إلا للحالة الدقيقة للمكالمة. اقرأ تلك الحالة من Torii قبل إنشاء الإثبات مباشرة:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` هو الصيغة النصية `<domain>:<call-name>`، مثل `universal.universal:standup`. ويكون الطلب موقّعًا، ولا تشمل الإجابة إلا الحساب الذي يوقّعه. وتعيد الدالة `null` للمكالمة غير المعروفة.

| الحقل | الاستخدام |
| --- | --- |
| `admission_granted` | هل تسمح المكالمة لهذا الحساب بالانضمام |
| `original_account_id` | قيمة `subjectId` في الإثبات |
| `sequence` | قيمة `participationSequence` في الإثبات |
| `active_commitment_hex` | التزامك التشفيري المخزّن، ويلزم للمغادرة أو الإنهاء |
| `roster_root_hex` | قيمة `preRosterRoot` في إثباتي الإنهاء والاستخدام لدى المضيف |

لا يوجد `host_account_id` إلا للمضيف والأعضاء. ومن ينضم للمرة الأولى يأخذ معرّف حساب المضيف من الدعوة.

يرتبط كل إجراء بجزء مختلف من الحالة:

| الإجراء | الحالة المرتبطة | متى يصبح الإثبات قديمًا |
| --- | --- | --- |
| `hostCreate` | التسلسل صفر وجذر قائمة الأعضاء الفارغة `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | عندما تأخذ مكالمة أخرى الاسم |
| `join` | تسلسل المشارك، من دون التزام مخزّن | عندما يتغير وضعك |
| `leave` | تسلسل المشارك والتزامه المخزّن | عندما يتغير وضعك |
| `hostEnd` | التسلسل صفر، والتزام المضيف المخزّن، وجذر قائمة الأعضاء | عندما يتغير جذر قائمة الأعضاء |

يبدأ المشارك عند التسلسل واحد. وتستهلك المغادرة ذلك التسلسل، وتستخدم إعادة الانضمام التسلسل التالي. ويحافظ تغيير مفاتيح الحساب على صاحب الهوية الأصلي والتسلسل. ويوقّع الحساب الخلف النشط المعاملة ويمرّر معرّف حسابه الأول بوصفه `originalAccountId`.

## توليد إثبات الانضمام وإرفاقه {#generate-and-attach-a-join-proof}

تبني الدالة التالية تعليمة الانضمام. وتوقّع طبقة المحفظة المعاملة مع دفع رسومها، وترسلها، وتنتظر النهائية.

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` هو سر العضو. وتنشئه `generateKaigiBlindingV1()`. خزّنه في التخزين المحمي للمحفظة، لأن السر نفسه مطلوب لمغادرة المكالمة. وتمحو دالة الإثبات المصفوفة التي تتلقاها، لذا يمرّر المثال نسخة.

الالتزام التشفيري والمُبطِل والتفويض المُعادة هي بايتات معيارية لقيم Pasta القياسية (scalar). وتحتوي كائنات الالتزام على `commitment` فقط، وتحتوي كائنات المُبطِل على `digest` فقط. ويمثّل JSON كل قيمة من هذه القيم بمصفوفة من 32 بايتًا بالضبط. حافظ على جميع البتات وارفض القيم غير المعيارية. ولا تحوّل هذه المخرجات عبر النوع `Hash` في دفتر الأستاذ، ولا تختزل بايتات اعتباطية بباقي القسمة على رتبة الحقل، ولا ترفق تلميحات عن الهوية بهذه الكائنات.

## إكمال دورة الحياة {#complete-the-lifecycle}

تتطلب كل من تعليمات `CreateKaigi` و`JoinKaigi` و`LeaveKaigi` و`EndKaigi` الخاصة العناصر الأربعة كاملة: الالتزام التشفيري، والمُبطِل، وجذر قائمة الأعضاء، والإثبات. استخدم الإجراء المطابق في `buildKaigiAuthorizationProofV1` وأرفق النواتج المعادة بدالة بناء التعليمة المقابلة:

- يستخدم الإنشاء `privacyMode: { mode: "ZkRosterV1" }`.
- تحتاج المغادرة أيضًا إلى `activeCommitment`، أي بايتات `active_commitment_hex`.
- يحتاج إنهاء المضيف أيضًا إلى `hostCommitment`، أي بايتات `active_commitment_hex` الخاصة بالمضيف، وإلى `preRosterRoot`. ولا يكفي توقيع تعليمة إنهاء من دون إثباتها.

لا تحمل دعوة المضيف ولا الإزالة التي ينفّذها أي إثبات.

إذا تغيرت المكالمة بعد أن أنشأت إثباتًا، ترفض الشبكة المعاملة وتفرض رسومها مع ذلك. وتعيد `kaigiStaleStateV1(error)` قيمةً عندما يكون إثبات المضيف قديمًا: اقرأ السياق مرة أخرى وولّد إثباتًا جديدًا. وإذا كانت نتيجة الإرسال غير مؤكدة، فاستعد نهائية المعاملة الأصلية والحالة الناتجة عنها قبل أن تقرر هل يلزم إجراء آخر.

تبلّغ `torii.streamKaigiCallEvents(callId)` عن `roster_updated` و`ended` و`relay_manifest_updated` و`usage_updated`. استخدمها لتحديث ما تعرضه عن المكالمة.

## تسجيل الاستخدام ببيانات فتح المضيف {#record-usage-with-the-host-opening}

يتطلب الاستخدام الخاص إثباتًا منفصلًا من دائرة الاستخدام. وهو يربط بيانات فتح التزام المضيف المخزّن نفسه بالشبكة، والمكالمة، والمضيف الأصلي، والجذر الحالي، ورقم المقطع الذي يملكه دفتر الأستاذ، ومدة موجبة، والغاز المفوتر، والالتزام التشفيري للاستخدام. اقرأ التزام المضيف المخزّن ورقم المقطع التالي من الحالة الموثَّقة. واستخدم قيم `bigint` دقيقة للمدة العلنية ورسوم الغاز:

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

يقدّم المضيف بيانات الفتح الأصلية المحمية عبر `context.blinding`؛ وتستهلك الدالة ذلك العرض القابل للتعديل وتمحوه في كل استدعاء. ويرفض المولّد الأصلي بيانات فتح لا تطابق `context.hostCommitment`، ويتحقق من الإثبات الكامل قبل إعادته. أرسل باستخدام هوية التوقيع النشطة للمضيف والمقاييس العلنية نفسها. ويحدد القبول في دفتر الأستاذ هل يسمح الجذر الحالي والمقطع وسياسة المتحقق وقواعد الفوترة بهذا السجل.

الاستخدام المبلّغ عنه إحصاء يقدّمه المضيف. وهو لا ينقل أي أموال.

## المكالمات محددة النوع: مفاتيح الوسائط والدفع {#typed-calls-media-keys-and-payment}

تستطيع الشبكة اعتماد الإضافة `iroha.kaigi.sessions.v1` بقرار من الحوكمة. وهي ليست مفعّلة افتراضيًا. والمكالمات التي تُنشأ بعد ذلك مكالمات محددة النوع. وللمكالمة محددة النوع، تعيد `getKaigiCall` القيمة `instance_hex`. وتضيف المكالمة محددة النوع ما يلي:

| الميزة | ما تفعله |
| --- | --- |
| مفتاح الوسائط | يسجّل كل عضو قيمة تجزئة مفتاح منفصل للوسائط المشفّرة |
| التعرفة | يحدد المضيف سعرًا واحدًا للدقيقة لا يمكن تغييره |
| الإيداع | يدفع العضو مقدّمًا؛ وهذا أقصى ما يمكن أن يخسره |
| القسيمة | يوقّع العضو على عدد أجزاء الألف من الثانية التي وصلت من الخدمة |
| المطالبة | يُدفع للمضيف مقابل الوقت المُقرّ به، بما لا يتجاوز الوقت المنقضي في المكالمة |
| رد المبلغ | يعود باقي الإيداع إلى العضو |
| الإزالة | تبقى المكالمة المغلقة قابلة للقراءة سبعة أيام، ثم يستطيع أي شخص إزالتها |

يفتح العضو إيداعًا بالتعرفة والمثيل اللذين يبلّغ عنهما Torii بالضبط، ثم يوقّع قسائم له:

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

اعرض التعرفة على الشخص قبل إرسال الإيداع. ويغيب `call.tariff` إلى أن يحدد المضيف سعرًا. و`cumulativeMs` هو إجمالي وقت الخدمة منذ الإيداع، لذا تحل كل قسيمة جديدة محل السابقة. أرسل القسيمة إلى المضيف؛ ويرسلها المضيف إلى الشبكة باستخدام `buildClaimKaigiUsageInstruction`.

## نقل الصوت والصورة {#carry-audio-and-video}

يوفر تطبيقك برنامج ترميز الصوت والصورة. ويتوقف اتصال الوسائط المشفّر على حزمة SDK:

- تتضمنه حزمة Rust SDK. تتابع `iroha::kaigi::live::KaigiLive` أعضاء المكالمة محددة النوع، وتنشئ المفاتيح وتستبدلها، وتشفّر كل إطار. ومع الميزة `kaigi-soranet`، تنتقل الوسائط عبر عقدة ترحيل SoraNet إلى موزّع مركزي من الحزمة البرمجية `iroha_kaigi_route`. ولا يحمل الموزّع المركزي أبدًا مفتاح وسائط.
- لا تتضمنه حزم SDK الأخرى. فهي تنشئ تعليمات دفتر الأستاذ والإثباتات، ويوفر تطبيقك اتصال الوسائط والإشارات.

يستخدم تبادل المفاتيح X25519، وهو لا يحمي من حاسوب كمومي مستقبلي.

يسجّل سجل عقد الترحيل (`RegisterKaigiRelay` و`SetKaigiRelayManifest` و`ReportKaigiRelayHealth`) مشغّلي عقد الترحيل ومسارات تضم من ثلاث إلى ثماني عقد ترحيل. ولا ترسل حزمة SDK الوسائط عبر مسار كهذا.

## الحدود والتأهيل للنشر {#limits-and-deployment-qualification}

للمكالمة على شبكة لا تتضمن إضافة المكالمات محددة النوع هذه الحدود:

| المورد | الحد الأقصى |
| --- | --- |
| المشاركون المتزامنون | `4096` |
| أصحاب الهويات الخاصة المحتفظ بهم | `4096` |
| مُبطِلات الإجراءات | `8194` |
| التزامات الاستخدام | `4096` |
| السجل المرمّز | `1 MiB` |
| مدة البقاء | 24 ساعة |

يجب أيضًا أن يتسع حد البيانات الوصفية المضبوط للسجل المرمّز. ويحجز القبول مساحة ومُبطِلات لكل مغادرة لعضو حالي ولإنهاء المضيف. ولا يُحذف السجل التاريخي المحتفظ به للسماح بمزيد من الإجراءات. ولا يمكن أبدًا استخدام اسم مكالمة كهذه مرة أخرى.

تسمح المكالمة محددة النوع أيضًا بوجود 4,096 عضوًا في وقت واحد، وتدوم 24 ساعة على الأكثر. ولا تحتفظ بقائمة مُبطِلات، وتحتفظ بما يصل إلى 65,536 إدخال عضوية.

لكل دائرة عمود مدخلات علنية واحد بالضبط:

| الدائرة | المخطط | حجم المجال | الصفوف |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

تقارن العقد كل صف علني بالسياق المرجعي، وتفرض سياسة المتحقق الخاضعة للحوكمة.

مكالمات Kaigi الخاصة غير مؤهلة لبيئة الإنتاج. فما زالت الإثباتات تحتاج إلى مراجعة تشفيرية مستقلة، وما زالت دورة الحياة الكاملة تحتاج إلى تشغيل في بيئة نشر بأربعة مدققين.
