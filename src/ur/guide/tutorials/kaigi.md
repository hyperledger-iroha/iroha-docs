---
translation_locale: ur
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# ایپلیکیشن میں Kaigi کالز شامل کریں {#add-kaigi-calls-to-an-application}

Kaigi کسی کال کو Iroha پر درج کرتا ہے: اس کا میزبان کون ہے، اس میں کون شامل ہے، سروس کتنی دیر چلی، اور کال کب ختم ہوئی۔ اسے یہ کنٹرول کرنے کے لیے استعمال کریں کہ میٹنگ میں کون شامل ہو سکتا ہے، اور رکنیت ثابت کرنے اور استعمال کی رپورٹ دینے کے لیے بھی۔ لیجر میں آڈیو یا ویڈیو کبھی نہیں آتی۔

کال میں رازداری کے دو میں سے ایک موڈ ہوتا ہے۔ `Transparent` کال میں ہر کارروائی کے لیے ایک دستخط کافی ہے۔ `ZkRosterV1` موڈ میں کال کی ہر کارروائی اور استعمال کے ہر ریکارڈ کے لیے ثبوت بھی درکار ہوتا ہے۔ والیٹ کا دستخط ٹرانزیکشن کی توثیق کرتا ہے، اور ثبوت دکھاتا ہے کہ دستخط کنندہ وہ خفیہ قدر جانتا ہے جو اس رکن اور اس کال سے تعلق رکھتی ہے۔

ٹرانزیکشن پر دستخط کرنے والے، شرکا کے اصل اکاؤنٹس، روسٹر کی کمٹمنٹس، کارروائیوں کے اوقات، دورانیہ اور بل کی گئی گیس لیجر پر نظر آتے رہتے ہیں۔ یہ ثبوت ٹرانزیکشن جمع کرانے کو گمنام نہیں بناتے، رکنیت یا بل کی رقوم نہیں چھپاتے، اور یہ تصدیق بھی نہیں کرتے کہ کوئی خاص آڈیو یا ویڈیو اسٹریم واقعی ہوئی تھی۔

## کال کیسے کام کرتی ہے {#how-a-call-works}

<FlowScene name="kaigiCall">

1. میزبان لیجر پر کال بناتا ہے۔
2. میزبان ایک شریک کو دعوت دیتا ہے۔
3. شریک کال میں شامل ہوتا ہے۔
4. میزبان بتاتا ہے کہ کال کتنی دیر چلی۔
5. شریک کال چھوڑ دیتا ہے۔
6. میزبان کال ختم کرتا ہے۔

</FlowScene>

| مرحلہ | کون دستخط کرتا ہے | انسٹرکشن | نتیجہ |
| --- | --- | --- | --- |
| بنانا | میزبان | `CreateKaigi` | کال زیادہ سے زیادہ 24 گھنٹے موجود رہتی ہے |
| دعوت دینا | میزبان | شریک کو نامزد کرنے والا `JoinKaigi` | شامل ہونے کی ایک اجازت |
| شامل ہونا | شریک | `JoinKaigi` | شریک رکن بن جاتا ہے |
| استعمال کی رپورٹ | میزبان | `RecordKaigiUsage` | دورانیہ اور گیس مجموعوں میں شامل ہو جاتے ہیں |
| چھوڑنا | شریک | `LeaveKaigi` | شریک اب رکن نہیں رہتا |
| ہٹانا | میزبان | شریک کو نامزد کرنے والا `LeaveKaigi` | رکن یا دعوت نامہ ہٹا دیا جاتا ہے |
| ختم کرنا | میزبان | `EndKaigi` | کال بند ہو جاتی ہے |

`Authenticated` روم، جو ڈیفالٹ ہے، میں دعوت نامہ درکار ہوتا ہے۔ `Public` روم میں کوئی بھی شامل ہو سکتا ہے، اور ہٹائے گئے اکاؤنٹ پر اس وقت تک پابندی رہتی ہے جب تک میزبان اسے دعوت نہ دے۔ 24 گھنٹے بعد کوئی بھی رجسٹر شدہ اکاؤنٹ کال ختم کر سکتا ہے۔

میزبان کو کال کے ڈومین کا مالک ہونا چاہیے، یا اس کے پاس اس ڈومین کے لیے `CanModifyDomainMetadata` ہونی چاہیے۔

## CLI سے نجی کال آزمائیں {#try-a-private-call-with-the-cli}

تیار کردہ [مقامی نیٹ ورک](/ur/guide/tutorials/index.md#prepare-a-local-network) پر نجی کالز مزید سیٹ اپ کے بغیر کام کرتی ہیں، اور اس کا کلائنٹ اکاؤنٹ `universal.universal` میں کالز کی میزبانی کر سکتا ہے۔ پہلے شریک کی کلائنٹ کنفیگریشن بنائیں اور اسے کچھ XOR بھیجیں۔ نجی مرحلے میں زیرو نالج ثبوت شامل ہوتا ہے اور مقامی نیٹ ورک پر اس کی لاگت تقریباً 20 XOR ہے، اس لیے ایک کال کے لیے 100 XOR کافی ہے:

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

میزبان کال بناتا ہے اور شریک کو دعوت دیتا ہے:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

شریک اپنی کلائنٹ کنفیگریشن اور اپنی خفیہ فائل کے ساتھ کال میں شامل ہوتا ہے اور اسے چھوڑتا ہے:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

میزبان استعمال کی رپورٹ دیتا ہے اور کال ختم کرتا ہے۔ رپورٹ کیا گیا وقت کال کے اصل دورانیے سے زیادہ نہیں ہو سکتا:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI خفیہ فائل پہلی بار استعمال پر بناتا ہے۔ اسے سنبھال کر رکھیں: کال چھوڑنے یا ختم کرنے کے لیے آپ کو یہی خفیہ قدر درکار ہوگی۔ `app kaigi show` کال دکھاتا ہے، اور `app kaigi standing` آپ کی اپنی رکنیت دکھاتا ہے۔

Iroha ریپوزٹری میں `scripts/kaigi_demo.sh` ایک عارضی نیٹ ورک پر مکمل نجی کال چلاتا ہے۔

## انٹیگریشن تیار کریں {#prepare-the-integration}

اس صفحے کا باقی حصہ JavaScript SDK استعمال کرتا ہے۔ Python، Swift، Kotlin، Java، C# اور Rust میں بھی ثبوت اور انسٹرکشن کے یہی فنکشنز موجود ہیں۔ Rust میں ماڈیول `iroha::kaigi` سے شروع کریں۔ باقی میں `KaigiPrivateCallsV1`، `KaigiBlindingV1` اور `KaigiSessionCallsV1` سے شروع کریں۔

JavaScript SDK اور نیٹو ایڈ آن اسی سورس ریویژن کے استعمال کریں جو نوڈ کا ہے۔ پہلے [پیکج بلڈ کریں](/ur/guide/tutorials/javascript.md)، اس کے نیٹو ایڈ آن سمیت۔

`buildKaigiAuthorizationProofV1` اور `buildKaigiUsageProofV1` کے لیے نیٹو Node بائنڈنگ درکار ہے۔ براؤزر کے کوڈ کو ایپلیکیشن کا ایسا قابلِ اعتماد مقامی جزو کال کرنا چاہیے جو ثبوت بنانے اور دستخط کرنے کا ذمہ دار ہو۔ براؤزر کا انٹری پوائنٹ یہ ثبوت نہیں بناتا۔

نجی کالز قبول کرنے والے نیٹ ورک میں تصدیق کی دو کلیدیں ہوتی ہیں: ایک کال کی کارروائیوں کے لیے اور ایک استعمال کے لیے۔ آن چین پیرامیٹر `zk_validity_policy_v1` انہیں `proofs.kaigi_authorization_vk` اور `proofs.kaigi_usage_vk` میں نامزد کرتا ہے۔ دونوں کلیدیں جینیسس بلاک میں انسٹال کریں۔ یہ نوڈ کنفیگریشن کا حصہ نہیں۔

## مستند سیاق پڑھیں {#read-the-authoritative-context}

ثبوت صرف کال کی عین اسی حالت کے لیے درست ہوتا ہے۔ ثبوت بنانے سے فوراً پہلے یہ حالت Torii سے پڑھیں:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` متنی شکل `<domain>:<call-name>` میں ہوتا ہے، جیسے `universal.universal:standup`۔ درخواست پر دستخط ہوتے ہیں، اور جواب صرف اس اکاؤنٹ کے بارے میں ہوتا ہے جس نے دستخط کیے۔ نامعلوم کال کے لیے میتھڈ `null` واپس کرتا ہے۔

| فیلڈ | استعمال |
| --- | --- |
| `admission_granted` | کال اس اکاؤنٹ کو شامل ہونے دیتی ہے یا نہیں |
| `original_account_id` | ثبوت کا `subjectId` |
| `sequence` | ثبوت کا `participationSequence` |
| `active_commitment_hex` | آپ کی محفوظ شدہ کمٹمنٹ، جو چھوڑنے یا ختم کرنے کے لیے درکار ہے |
| `roster_root_hex` | میزبان کے اختتام اور استعمال کے ثبوتوں کا `preRosterRoot` |

`host_account_id` صرف میزبان اور ارکان کو ملتا ہے۔ پہلی بار شامل ہونے والا میزبان کی اکاؤنٹ آئی ڈی دعوت نامے سے لیتا ہے۔

ہر کارروائی حالت کے ایک مختلف حصے سے منسلک ہوتی ہے:

| کارروائی | منسلک حالت | ثبوت کب پرانا ہو جاتا ہے |
| --- | --- | --- |
| `hostCreate` | سیکوئنس صفر اور خالی روسٹر کا روٹ ہیش `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | جب کوئی دوسری کال یہ نام لے لے |
| `join` | شریک کا سیکوئنس، بغیر کسی محفوظ شدہ کمٹمنٹ کے | جب آپ کی اپنی حیثیت بدل جائے |
| `leave` | شریک کا سیکوئنس اور محفوظ شدہ کمٹمنٹ | جب آپ کی اپنی حیثیت بدل جائے |
| `hostEnd` | سیکوئنس صفر، میزبان کی محفوظ شدہ کمٹمنٹ، اور روسٹر کا روٹ ہیش | جب روسٹر کا روٹ ہیش بدل جائے |

شریک سیکوئنس ایک سے شروع کرتا ہے۔ کال چھوڑنے سے یہ سیکوئنس خرچ ہو جاتا ہے، اور دوبارہ شامل ہونے پر اگلا سیکوئنس استعمال ہوتا ہے۔ اکاؤنٹ کی کلید بدلنے سے اصل سبجیکٹ اور سیکوئنس برقرار رہتے ہیں۔ فعال جانشین اکاؤنٹ ٹرانزیکشن پر دستخط کرتا ہے اور اپنی پہلی اکاؤنٹ آئی ڈی `originalAccountId` کے طور پر دیتا ہے۔

## شمولیت کا ثبوت بنائیں اور منسلک کریں {#generate-and-attach-a-join-proof}

یہ فنکشن شامل ہونے کی انسٹرکشن بناتا ہے۔ والیٹ کی تہہ فیس کی ادائیگی سمیت ٹرانزیکشن پر دستخط کرتی ہے، اسے جمع کراتی ہے، اور حتمیت کا انتظار کرتی ہے۔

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

`blinding` رکن کی خفیہ قدر ہے۔ `generateKaigiBlindingV1()` ایک نئی قدر بناتا ہے۔ اسے والیٹ کی محفوظ اسٹوریج میں رکھیں، کیونکہ کال چھوڑنے کے لیے یہی خفیہ قدر درکار ہوتی ہے۔ ثبوت کا فنکشن ملنے والی ارے کو مٹا دیتا ہے، اس لیے مثال میں اس کی نقل دی جاتی ہے۔

واپس آنے والی کمٹمنٹ، نلیفائر اور توثیقِ اختیار کینونیکل Pasta اسکیلر بائٹس ہیں۔ کمٹمنٹ کے ریپرز میں صرف `commitment` ہوتا ہے؛ نلیفائر کے ریپرز میں صرف `digest`۔ JSON ہر اسکیلر کو ٹھیک 32 بائٹس کی ارے کے طور پر دکھاتا ہے۔ تمام بٹس برقرار رکھیں اور غیر کینونیکل قدریں رد کریں۔ اسکیلر آؤٹ پٹس کو لیجر کی `Hash` ٹائپ سے نہ گزاریں، من مانے بائٹس کو فیلڈ کے ماڈیولو پر کم نہ کریں، اور ان ریپرز کے ساتھ شناخت کے اشارے منسلک نہ کریں۔

## لائف سائیکل مکمل کریں {#complete-the-lifecycle}

نجی `CreateKaigi`، `JoinKaigi`، `LeaveKaigi` اور `EndKaigi` انسٹرکشنز میں سے ہر ایک کو کمٹمنٹ، نلیفائر، روسٹر کے روٹ ہیش اور ثبوت، ان چاروں کا مکمل مجموعہ درکار ہے۔ `buildKaigiAuthorizationProofV1` میں مطابقت رکھنے والی کارروائی استعمال کریں اور واپس آنے والے آرٹیفیکٹس متعلقہ انسٹرکشن بلڈر کے ساتھ منسلک کریں:

- بنانے کے لیے `privacyMode: { mode: "ZkRosterV1" }` استعمال ہوتا ہے۔
- چھوڑنے کے لیے `activeCommitment` بھی درکار ہے، یعنی `active_commitment_hex` کے بائٹس۔
- میزبان کے کال ختم کرنے کے لیے `hostCommitment`، یعنی میزبان کے `active_commitment_hex` کے بائٹس، اور `preRosterRoot` بھی درکار ہیں۔ ثبوت کے بغیر اختتامی انسٹرکشن پر دستخط کرنا کافی نہیں۔

دعوت نامے اور میزبان کی طرف سے ہٹائے جانے میں کوئی ثبوت شامل نہیں ہوتا۔

اگر آپ کے ثبوت بنانے کے بعد کال بدل جائے تو نیٹ ورک ٹرانزیکشن رد کر دیتا ہے اور پھر بھی اس کی فیس وصول کرتا ہے۔ میزبان کا ثبوت پرانا ہو تو `kaigiStaleStateV1(error)` ایک قدر واپس کرتا ہے: کانٹیکسٹ دوبارہ پڑھیں اور نیا ثبوت بنائیں۔ اگر یقین نہ ہو کہ ٹرانزیکشن جمع ہوئی یا نہیں، تو کسی اور کارروائی کا فیصلہ کرنے سے پہلے اصل ٹرانزیکشن کی حتمیت اور اس سے بننے والی حالت معلوم کریں۔

`torii.streamKaigiCallEvents(callId)` ان کی اطلاع دیتا ہے: `roster_updated`، `ended`، `relay_manifest_updated` اور `usage_updated`۔ اپنے پاس موجود کال کی معلومات تازہ کرنے کے لیے اسے استعمال کریں۔

## میزبان کی کمٹمنٹ کھولنے کی معلومات سے استعمال درج کریں {#record-usage-with-the-host-opening}

نجی استعمال کے لیے استعمال والے سرکٹ کا ایک الگ ثبوت درکار ہے۔ یہ میزبان کی کمٹمنٹ کھولنے کی انہی محفوظ شدہ معلومات کو نیٹ ورک، کال، اصل میزبان، موجودہ روٹ ہیش، لیجر کے زیرِ انتظام سیگمنٹ انڈیکس، مثبت دورانیے، بل کی گئی گیس اور استعمال کی کمٹمنٹ سے جوڑتا ہے۔ میزبان کی محفوظ شدہ کمٹمنٹ اور اگلا سیگمنٹ انڈیکس تصدیق شدہ حالت سے پڑھیں۔ عوامی دورانیے اور گیس کے چارج کے لیے عین `bigint` قدریں استعمال کریں:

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

میزبان کمٹمنٹ کھولنے کی اصل محفوظ معلومات `context.blinding` کے ذریعے فراہم کرتا ہے؛ فنکشن ہر کال پر اس قابلِ تبدیل ویو کو استعمال کر کے صاف کر دیتا ہے۔ نیٹو جنریٹر ایسی معلومات رد کر دیتا ہے جو `context.hostCommitment` سے مطابقت نہ رکھیں، اور مکمل ثبوت واپس کرنے سے پہلے اس کی تصدیق کرتا ہے۔ اسے میزبان کی فعال دستخطی شناخت اور انہی عوامی میٹرکس کے ساتھ جمع کرائیں۔ لیجر کی قبولیت طے کرتی ہے کہ موجودہ روٹ ہیش، سیگمنٹ، ویریفائر پالیسی اور بلنگ کے قواعد ریکارڈ کی اجازت دیتے ہیں یا نہیں۔

رپورٹ کیا گیا استعمال میزبان کا دیا ہوا ایک شماریاتی عدد ہے۔ اس سے کوئی رقم منتقل نہیں ہوتی۔

## ٹائپ شدہ کالز: میڈیا کلیدیں اور ادائیگی {#typed-calls-media-keys-and-payment}

نیٹ ورک گورننس کے فیصلے سے `iroha.kaigi.sessions.v1` کا اضافہ اپنا سکتا ہے۔ یہ ڈیفالٹ طور پر فعال نہیں ہوتا۔ اس کے بعد بنائی گئی کالز ٹائپ شدہ کالز ہوتی ہیں۔ ٹائپ شدہ کال کے لیے `getKaigiCall` جواب میں `instance_hex` دیتا ہے۔ ٹائپ شدہ کال میں یہ چیزیں مزید ہوتی ہیں:

| فیچر | کیا کرتا ہے |
| --- | --- |
| میڈیا کلید | ہر رکن انکرپٹ شدہ میڈیا کے لیے ایک الگ کلید کا ہیش رجسٹر کرتا ہے |
| نرخ | میزبان فی منٹ ایک قیمت مقرر کرتا ہے جو بدل نہیں سکتی |
| ڈپازٹ | رکن پیشگی ادائیگی کرتا ہے؛ رکن کا زیادہ سے زیادہ نقصان اتنا ہی ہو سکتا ہے |
| واؤچر | رکن دستخط کر کے بتاتا ہے کہ اسے کتنے ملی سیکنڈ کی سروس ملی |
| کلیم | میزبان کو تسلیم شدہ وقت کی ادائیگی ہوتی ہے، زیادہ سے زیادہ کال میں گزارے گئے وقت تک |
| رقم کی واپسی | باقی ڈپازٹ رکن کو واپس مل جاتا ہے |
| ہٹانا | بند کال سات دن تک پڑھی جا سکتی ہے، پھر کوئی بھی اسے ہٹا سکتا ہے |

رکن بالکل اسی نرخ اور انسٹینس کے ساتھ ڈپازٹ کھولتا ہے جو Torii بتاتا ہے، اور پھر اس کے لیے واؤچرز پر دستخط کرتا ہے:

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

ڈپازٹ جمع کرانے سے پہلے صارف کو نرخ دکھائیں۔ جب تک میزبان قیمت مقرر نہ کرے، `call.tariff` موجود نہیں ہوتا۔ `cumulativeMs` ڈپازٹ کے بعد سے سروس کا کل وقت ہے، اس لیے ہر نیا واؤچر پچھلے کی جگہ لے لیتا ہے۔ واؤچر میزبان کو بھیجیں؛ میزبان اسے `buildClaimKaigiUsageInstruction` کے ذریعے جمع کراتا ہے۔

## آڈیو اور ویڈیو کی ترسیل {#carry-audio-and-video}

آڈیو اور ویڈیو کوڈیک آپ کی ایپلیکیشن فراہم کرتی ہے۔ انکرپٹ شدہ میڈیا کنکشن کا انحصار SDK پر ہے:

- Rust SDK میں یہ موجود ہے۔ `iroha::kaigi::live::KaigiLive` ٹائپ شدہ کال کے ارکان پر نظر رکھتا ہے، کلیدیں بناتا اور بدلتا ہے، اور ہر فریم انکرپٹ کرتا ہے۔ `kaigi-soranet` فیچر کے ساتھ میڈیا SoraNet ریلے کے ذریعے `iroha_kaigi_route` کریٹ کے ایک ہب تک جاتا ہے۔ ہب کے پاس کبھی کوئی میڈیا کلید نہیں ہوتی۔
- دوسرے SDK میں یہ موجود نہیں۔ وہ لیجر کی انسٹرکشنز اور ثبوت بناتے ہیں، اور میڈیا اور سگنلنگ کا کنکشن آپ کی ایپلیکیشن فراہم کرتی ہے۔

کلیدوں کے تبادلے میں X25519 استعمال ہوتا ہے، جو مستقبل کے کوانٹم کمپیوٹر سے تحفظ نہیں دیتا۔

ریلے رجسٹری (`RegisterKaigiRelay`، `SetKaigiRelayManifest` اور `ReportKaigiRelayHealth`) ریلے آپریٹرز اور تین سے آٹھ ریلے پر مشتمل روٹس درج کرتی ہے۔ SDK ایسے روٹ سے میڈیا نہیں بھیجتا۔

## حدود اور ڈیپلائمنٹ کی منظوری {#limits-and-deployment-qualification}

جس نیٹ ورک پر ٹائپ شدہ کالز کا اضافہ نہ ہو، وہاں کال کی یہ حدود ہیں:

| وسیلہ | زیادہ سے زیادہ |
| --- | --- |
| بیک وقت شرکا | `4096` |
| محفوظ رکھے گئے نجی سبجیکٹس | `4096` |
| کارروائیوں کے نلیفائرز | `8194` |
| استعمال کی کمٹمنٹس | `4096` |
| انکوڈ شدہ ریکارڈ | `1 MiB` |
| زیادہ سے زیادہ عمر | 24 گھنٹے |

انکوڈ شدہ ریکارڈ کو میٹا ڈیٹا کی کنفیگر کردہ حد میں بھی سمانا چاہیے۔ شامل کرتے وقت ہر موجودہ رکن کے کال چھوڑنے اور میزبان کے کال ختم کرنے کے لیے جگہ اور نلیفائرز مختص کر دیے جاتے ہیں۔ مزید کارروائیوں کی گنجائش نکالنے کے لیے محفوظ شدہ تاریخچہ نہیں ہٹایا جاتا۔ ایسی کال کا نام پھر کبھی استعمال نہیں ہو سکتا۔

ٹائپ شدہ کال میں بھی ایک وقت میں 4,096 ارکان ہو سکتے ہیں اور وہ زیادہ سے زیادہ 24 گھنٹے چلتی ہے۔ یہ نلیفائرز کی کوئی فہرست نہیں رکھتی اور رکنیت کے زیادہ سے زیادہ 65,536 اندراجات محفوظ رکھتی ہے۔

ہر سرکٹ میں عوامی ان پٹ کا ٹھیک ایک کالم ہوتا ہے:

| سرکٹ | اسکیما | ڈومین کا سائز | سطریں |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

نوڈز ہر عوامی سطر کا موازنہ مستند سیاق سے کرتے ہیں اور گورننس کے تحت مقرر ویریفائر پالیسی نافذ کرتے ہیں۔

نجی Kaigi کالز پروڈکشن کے لیے منظور شدہ نہیں۔ ثبوتوں کا آزادانہ کرپٹوگرافک آڈٹ ابھی باقی ہے، اور کال کے مکمل لائف سائیکل کو چار ویلیڈیٹرز والی ڈیپلائمنٹ پر چلا کر آزمانا بھی باقی ہے۔
