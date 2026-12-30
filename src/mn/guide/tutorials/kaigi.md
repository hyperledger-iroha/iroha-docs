---
translation_locale: mn
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Аппликейшнд Kaigi дуудлага нэмэх {#add-kaigi-calls-to-an-application}

Kaigi дуудлагыг Iroha дээр бүртгэнэ: хэн хөтөлж байгаа, хэн оролцож байгаа, үйлчилгээ хэр удаан үргэлжилсэн, хэзээ дууссан. Хуралд хэн нэгдэж болохыг хянах, гишүүнчлэлийг нотлох, хэрэглээг мэдээлэхэд ашиглана уу. Бүртгэл аудио, видеог хэзээ ч тээдэггүй.

Дуудлага хоёр нууцлалын горимын нэгтэй. `Transparent` дуудлагад үйлдэл бүрд гарын үсэг хангалттай. `ZkRosterV1` горим амьдралын мөчлөгийн үйлдэл бүр болон хэрэглээний бичлэг бүрд нотолгоо нэмж шаарддаг. Хэтэвчийн гарын үсэг гүйлгээг таниулж, нотолгоо нь гарын үсэг зурагч энэ гишүүн, энэ дуудлагад хамаарах нууц утгыг мэддэгийг харуулна.

Гүйлгээнд гарын үсэг зурагчид, оролцогчдын анхны данс, бүрэлдэхүүний коммитмент, үйлдлийн цаг, үргэлжилсэн хугацаа, тооцсон газ бүртгэлд харагдсаар байна. Эдгээр нотолгоо гүйлгээ илгээлтийг нэргүй болгохгүй, гишүүнчлэл эсвэл төлбөрийн дүнг нуухгүй, тодорхой аудио, видео урсгал болсныг гэрчлэхгүй.

## Дуудлага хэрхэн ажилладаг вэ {#how-a-call-works}

<FlowScene name="kaigiCall">

1. Хөтлөгч дуудлагыг бүртгэл дээр үүсгэнэ.
2. Хөтлөгч оролцогчийг урина.
3. Оролцогч нэгдэнэ.
4. Хөтлөгч дуудлага хэр удаан үргэлжилснийг мэдээлнэ.
5. Оролцогч гарна.
6. Хөтлөгч дуудлагыг дуусгана.

</FlowScene>

| Алхам | Гарын үсэг зурах тал | Заавар | Үр дүн |
| --- | --- | --- | --- |
| Үүсгэх | Хөтлөгч | `CreateKaigi` | Дуудлага дээд тал нь 24 цаг оршино |
| Урих | Хөтлөгч | Оролцогчийг нэрлэсэн `JoinKaigi` | Нэгдэх нэг удаагийн зөвшөөрөл |
| Нэгдэх | Оролцогч | `JoinKaigi` | Оролцогч гишүүн болно |
| Хэрэглээг мэдээлэх | Хөтлөгч | `RecordKaigiUsage` | Үргэлжилсэн хугацаа ба газ нийт дүнд нэмэгдэнэ |
| Гарах | Оролцогч | `LeaveKaigi` | Оролцогч гишүүн байхаа болино |
| Хасах | Хөтлөгч | Оролцогчийг нэрлэсэн `LeaveKaigi` | Гишүүн эсвэл урилга хасагдана |
| Дуусгах | Хөтлөгч | `EndKaigi` | Дуудлага хаагдана |

Анхдагч болох `Authenticated` өрөөнд урилга шаардлагатай. `Public` өрөөнд хэн ч нэгдэж болох бөгөөд хасагдсан данс хөтлөгч урих хүртэл хориотой хэвээр байна. 24 цагийн дараа бүртгэгдсэн ямар ч данс дуудлагыг дуусгаж болно.

Хөтлөгч дуудлагын домэйныг эзэмшдэг, эсвэл тэр домэйны `CanModifyDomainMetadata` зөвшөөрөлтэй байх ёстой.

## Нууцлалтай дуудлагыг CLI-аар туршиж үзэх {#try-a-private-call-with-the-cli}

Үүсгэсэн [дотоод сүлжээ](/mn/guide/tutorials/index.md#prepare-a-local-network)-нд нууцлалтай дуудлага нэмэлт тохиргоогүйгээр ажилладаг бөгөөд түүний клиентийн данс `universal.universal`-д дуудлага хөтөлж болно. Эхлээд оролцогчийн клиентийн тохиргоог үүсгэж, түүнд бага зэрэг XOR илгээнэ үү. Нууцлалтай алхам тэг мэдлэгийн нотолгоо агуулдаг бөгөөд дотоод сүлжээнд ойролцоогоор 20 XOR-ын өртөгтэй тул нэг дуудлагад 100 XOR хангалттай:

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

Хөтлөгч дуудлагыг үүсгэж, оролцогчийг урина:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

Оролцогч өөрийн клиентийн тохиргоо болон нууц утгын файлаар нэгдэж, гарна:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

Хөтлөгч хэрэглээг мэдээлж, дуудлагыг дуусгана. Мэдээлсэн хугацаа дуудлагын бодит үргэлжилсэн хугацаанаас урт байж болохгүй:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI нууц утгын файлыг анх ашиглахад үүсгэнэ. Үүнийг хадгална уу: дуудлагаас гарах эсвэл дуудлагыг дуусгахад ижил нууц утга хэрэгтэй. `app kaigi show` дуудлагыг, `app kaigi standing` өөрийн гишүүнчлэлийг хэвлэнэ.

Iroha репозитор дахь `scripts/kaigi_demo.sh` түр сүлжээнд нууцлалтай дуудлагыг бүтнээр нь гүйцэтгэнэ.

## Нэгтгэлийг бэлтгэх {#prepare-the-integration}

Энэ хуудасны үлдсэн хэсэг JavaScript SDK ашиглана. Python, Swift, Kotlin, Java, C#, Rust-д ижил нотолгоо, зааврын функцүүд бий. Rust дээр `iroha::kaigi` модулиас эхэлнэ үү. Бусад дээр `KaigiPrivateCallsV1`, `KaigiBlindingV1`, `KaigiSessionCallsV1`-ээс эхэлнэ үү.

JavaScript SDK болон нэйтив нэмэлт модулийг зангилаатай ижил эх кодын хувилбараас ашиглана уу. Эхлээд [багцыг](/mn/guide/tutorials/javascript.md) нэйтив нэмэлт модультай нь хамт бүтээнэ үү.

`buildKaigiAuthorizationProofV1` ба `buildKaigiUsageProofV1`-д Node-ийн нэйтив холболт шаардлагатай. Хөтчийн код нотолгоо үүсгэх, гарын үсэг зурахыг хариуцдаг, итгэмжлэгдсэн дотоод аппликейшний бүрдэл хэсгийг дуудах ёстой. Хөтчид зориулсан эхлэх цэг эдгээр нотолгоог үүсгэдэггүй.

Нууцлалтай дуудлага хүлээн авдаг сүлжээ нотолгоо шалгах хоёр түлхүүртэй: нэг нь амьдралын мөчлөгийн үйлдэлд, нөгөө нь хэрэглээнд. Гинжин дэх `zk_validity_policy_v1` параметр тэдгээрийг `proofs.kaigi_authorization_vk` ба `proofs.kaigi_usage_vk`-д нэрлэнэ. Хоёр түлхүүрийг генезис блокт суулгана уу. Эдгээр нь зангилааны тохиргоо биш.

## Албан ёсны контекстыг унших {#read-the-authoritative-context}

Нотолгоо зөвхөн дуудлагын яг тухайн төлөвт хүчинтэй. Нотолгоо үүсгэхийн яг өмнө тэр төлөвийг Torii-оос уншина уу:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` нь `<domain>:<call-name>` гэсэн текст хэлбэртэй, жишээ нь `universal.universal:standup`. Хүсэлтэд гарын үсэг зурдаг бөгөөд хариу нь зөвхөн гарын үсэг зурсан дансыг хамарна. Мэдэгдэхгүй дуудлагад метод `null` буцаана.

| Талбар | Хэрэглээ |
| --- | --- |
| `admission_granted` | Дуудлага энэ дансыг нэгдэхийг зөвшөөрөх эсэх |
| `original_account_id` | Нотолгооны `subjectId` |
| `sequence` | Нотолгооны `participationSequence` |
| `active_commitment_hex` | Хадгалсан коммитмент; гарах эсвэл дуусгахад хэрэгтэй |
| `roster_root_hex` | Хөтлөгчийн дуусгах ба хэрэглээний нотолгооны `preRosterRoot` |

`host_account_id` зөвхөн хөтлөгч болон гишүүдэд харагдана. Анх удаа нэгдэж буй хүн хөтлөгчийн дансны ID-г урилгаас авна.

Үйлдэл бүр төлөвийн өөр хэсгийг холбодог:

| Үйлдэл | Холбосон төлөв | Нотолгоо хэзээ хуучрах |
| --- | --- | --- |
| `hostCreate` | Тэг дарааллын дугаар ба хоосон бүрэлдэхүүний үндэс `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Өөр дуудлага нэрийг авахад |
| `join` | Хадгалсан коммитментгүй, оролцогчийн дарааллын дугаар | Өөрийн гишүүнчлэлийн төлөв өөрчлөгдөхөд |
| `leave` | Оролцогчийн дарааллын дугаар ба хадгалсан коммитмент | Өөрийн гишүүнчлэлийн төлөв өөрчлөгдөхөд |
| `hostEnd` | Тэг дарааллын дугаар, хөтлөгчийн хадгалсан коммитмент, бүрэлдэхүүний үндэс | Бүрэлдэхүүний үндэс өөрчлөгдөхөд |

Оролцогч нэгдүгээр дарааллын дугаараас эхэлнэ. Гарахад тэр дугаар зарцуулагдаж, дахин нэгдэхэд дараагийн дугаар ашиглагдана. Дансны түлхүүрийг солиход анхны субъект ба дарааллын дугаар хэвээр үлдэнэ. Идэвхтэй залгамжлагч данс гүйлгээнд гарын үсэг зурж, анхны дансны ID-г `originalAccountId` болгон дамжуулна.

## Нэгдэх нотолгоог үүсгэж, хавсаргах {#generate-and-attach-a-join-proof}

Дараах функц нэгдэх зааврыг бүтээнэ. Хэтэвчийн давхарга гүйлгээнд хураамжийн төлбөртэй нь хамт гарын үсэг зурж, илгээгээд, эцэслэлтийг хүлээнэ.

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

`blinding` нь гишүүний нууц утга юм. `generateKaigiBlindingV1()` түүнийг үүсгэнэ. Дуудлагаас гарахад ижил нууц утга хэрэгтэй тул хэтэвчийн хамгаалалттай хадгалах санд хадгална уу. Нотолгооны функц хүлээн авсан массиваа арилгадаг тул жишээнд хуулбарыг дамжуулсан.

Буцаж ирсэн коммитмент, нуллифайер, эрх олголт нь каноник Pasta скаляр байтууд юм. Коммитментийн бүрхүүл объект зөвхөн `commitment`, нуллифайерынх зөвхөн `digest` агуулна. JSON скаляр бүрийг яг 32 байтын массиваар илэрхийлнэ. Бүх битийг хэвээр хадгалж, каноник бус утгаас татгалзана уу. Скаляр гаралтыг бүртгэлийн `Hash` төрлөөр дамжуулж бүү хөрвүүл, дурын байтыг талбарын модулиар бүү бууруул, эдгээр бүрхүүл объектод таних мэдээллийн сэжүүр бүү хавсарга.

## Амьдралын мөчлөгийг дуусгах {#complete-the-lifecycle}

Нууцлалтай `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi` заавар тус бүр коммитмент, нуллифайер, бүрэлдэхүүний үндэс, нотолгоо гэсэн дөрвөн утгыг бүрэн шаарддаг. `buildKaigiAuthorizationProofV1`-д таарах үйлдлийг ашиглаж, буцаж ирсэн артефактуудыг харгалзах заавар бүтээгчид хавсаргана уу:

- Үүсгэх үйлдэл `privacyMode: { mode: "ZkRosterV1" }`-ийг ашиглана.
- Гарах үйлдэлд `activeCommitment`, өөрөөр хэлбэл `active_commitment_hex`-ийн байтууд мөн хэрэгтэй.
- Хөтлөгч дуусгахад `hostCommitment`, өөрөөр хэлбэл хөтлөгчийн `active_commitment_hex`-ийн байтууд, мөн `preRosterRoot` хэрэгтэй. Дуусгах зааварт нотолгоогүйгээр гарын үсэг зурах нь хангалтгүй.

Хөтлөгчийн урилга болон хасалт нотолгоо агуулдаггүй.

Нотолгоо үүсгэсний дараа дуудлага өөрчлөгдсөн бол сүлжээ гүйлгээнээс татгалзах боловч хураамжийг нь авна. Хөтлөгчийн хуучирсан нотолгоонд `kaigiStaleStateV1(error)` утга буцаана: контекстыг дахин уншиж, шинэ нотолгоо үүсгэнэ үү. Үр дүн нь тодорхойгүй илгээлтийн хувьд өөр үйлдэл хэрэгтэй эсэхийг шийдэхээс өмнө анхны гүйлгээний эцэслэлт болон үүссэн төлөвийг сэргээж тогтооно уу.

`torii.streamKaigiCallEvents(callId)` нь `roster_updated`, `ended`, `relay_manifest_updated`, `usage_updated`-ийг мэдээлнэ. Дуудлагын харагдацаа шинэчлэхэд ашиглана уу.

## Хөтлөгчийн нээлтээр хэрэглээг бүртгэх {#record-usage-with-the-host-opening}

Нууцлалтай хэрэглээнд хэрэглээний нотолгооны схемээс (circuit) гаргасан тусдаа нотолгоо шаардлагатай. Энэ нь хөтлөгчийн хадгалсан коммитментийг нээх ижил өгөгдлийг сүлжээ, дуудлага, анхны хөтлөгч, одоогийн үндэс, бүртгэлийн хөтөлдөг сегментийн индекс, тэгээс их үргэлжлэх хугацаа, тооцсон газ, хэрэглээний коммитменттой холбоно. Хөтлөгчийн хадгалсан коммитмент болон дараагийн сегментийн индексийг баталгаажсан төлөвөөс уншина уу. Нийтэд ил үргэлжлэх хугацаа ба газын төлбөрт яг `bigint` утга ашиглана уу:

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

Хөтлөгч анхны хамгаалалттай нээх өгөгдлийг `context.blinding`-ээр өгнө; функц дуудлага бүрд тэр өөрчлөгдөх боломжтой массивыг ашиглаад арилгана. Нэйтив үүсгэгч `context.hostCommitment`-тэй таарахгүй нээх өгөгдлөөс татгалзаж, нотолгоог буцаахаас өмнө бүрэн шалгадаг. Хөтлөгчийн идэвхтэй гарын үсэг зурах таних мэдээлэл болон ижил ил үзүүлэлтээр илгээнэ үү. Одоогийн үндэс, сегмент, шалгагчийн бодлого, тооцооны дүрэм бичлэгийг зөвшөөрөх эсэхийг бүртгэлийн хүлээн авалт тодорхойлно.

Мэдээлсэн хэрэглээ нь хөтлөгчийн статистик юм. Мөнгө шилжүүлдэггүй.

## Төрөлжүүлсэн дуудлага: медиа түлхүүр ба төлбөр {#typed-calls-media-keys-and-payment}

Сүлжээ `iroha.kaigi.sessions.v1` нэмэлтийг засаглалын шийдвэрээр нэвтрүүлж болно. Анхдагчаар идэвхгүй. Үүний дараа үүсгэсэн дуудлагууд нь төрөлжүүлсэн дуудлага болно. Төрөлжүүлсэн дуудлагад `getKaigiCall` нь `instance_hex` буцаана. Төрөлжүүлсэн дуудлага дараахыг нэмнэ:

| Боломж | Юу хийдэг |
| --- | --- |
| Медиа түлхүүр | Гишүүн бүр шифрлэсэн медиад зориулсан тусдаа түлхүүрийн хэшийг бүртгэнэ |
| Тариф | Хөтлөгч минутын нэг үнэ тогтооно, түүнийг өөрчлөх боломжгүй |
| Орлого | Гишүүн урьдчилан төлнө; гишүүн үүнээс илүүг алдах боломжгүй |
| Ваучер | Гишүүн хэдэн миллисекундийн үйлчилгээ хүрч ирснийг гарын үсгээр баталгаажуулна |
| Нэхэмжлэл | Хөтлөгч гишүүний баталгаажуулсан хугацааны төлбөрийг авна; дээд хязгаар нь дуудлагад байсан хугацаа |
| Буцаан олголт | Орлогын үлдсэн хэсэг гишүүнд буцна |
| Устгалт | Хаагдсан дуудлага долоо хоног уншигдах боломжтой хэвээр байж, дараа нь хэн ч түүнийг устгаж болно |

Гишүүн Torii-ийн мэдээлсэн яг тэр тариф, инстанцаар орлого нээж, дараа нь түүнд хамаарах ваучеруудад гарын үсэг зурна:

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

Орлогыг илгээхээс өмнө тарифыг хэрэглэгчид харуулна уу. Хөтлөгч үнэ тогтоох хүртэл `call.tariff` байхгүй. `cumulativeMs` нь орлого хийснээс хойших үйлчилгээний нийт хугацаа тул шинэ ваучер бүр өмнөхийг орлоно. Ваучерыг хөтлөгчид илгээнэ үү; хөтлөгч түүнийг `buildClaimKaigiUsageInstruction`-ээр илгээнэ.

## Аудио, видео дамжуулах {#carry-audio-and-video}

Аудио, видеоны кодекийг аппликейшн өөрөө хангана. Шифрлэсэн медиа холболт SDK-гаас хамаарна:

- Rust SDK-д энэ бий. `iroha::kaigi::live::KaigiLive` төрөлжүүлсэн дуудлагын гишүүдийг дагаж, түлхүүр үүсгэж, сольж, кадр бүрийг шифрлэнэ. `kaigi-soranet` боломжийг идэвхжүүлбэл медиа SoraNet-ийн дамжуулагч зангилаагаар дамжин `iroha_kaigi_route` крейтийн төв зангилаанд (hub) хүрнэ. Төв зангилаа медиа түлхүүрийг хэзээ ч эзэмшдэггүй.
- Бусад SDK-д энэ байхгүй. Тэдгээр нь бүртгэлийн заавар ба нотолгоог үүсгэдэг бөгөөд медиа болон дохиоллын холболтыг аппликейшн өөрөө хангана.

Түлхүүр солилцоонд X25519 ашигладаг бөгөөд энэ нь ирээдүйн квант компьютероос хамгаалдаггүй.

Дамжуулагчийн бүртгэл (`RegisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth`) нь дамжуулагч зангилааны операторууд болон гурваас найман дамжуулагчаас бүрдсэн маршрутыг бүртгэнэ. SDK медиаг ийм маршрутаар илгээдэггүй.

## Хязгаар ба байршуулалтын шалгуур {#limits-and-deployment-qualification}

Төрөлжүүлсэн дуудлагын нэмэлтгүй сүлжээн дэх дуудлага дараах хязгаартай:

| Нөөц | Дээд хэмжээ |
| --- | --- |
| Нэгэн зэрэг байх оролцогч | `4096` |
| Хадгалсан нууцлалтай субъект | `4096` |
| Үйлдлийн нуллифайер | `8194` |
| Хэрэглээний коммитмент | `4096` |
| Кодолсон бичлэг | `1 MiB` |
| Оршин тогтнох хугацаа | 24 цаг |

Кодолсон бичлэг тохируулсан метадатагийн хязгаарт бас багтах ёстой. Хүлээн авалтын шат идэвхтэй гишүүн бүрийн гаралт болон хөтлөгчийн дуусгалтад зориулж зай ба нуллифайер нөөцөлдөг. Хадгалсан түүхийг нэмэлт үйлдэлд зай гаргахын тулд устгадаггүй. Ийм дуудлагын нэрийг дахин хэзээ ч ашиглах боломжгүй.

Төрөлжүүлсэн дуудлага мөн нэгэн зэрэг 4,096 гишүүн зөвшөөрч, дээд тал нь 24 цаг үргэлжилнэ. Энэ нь нуллифайерын жагсаалт хөтөлдөггүй бөгөөд 65,536 хүртэлх гишүүнчлэлийн бичлэг хадгална.

Нотолгооны схем бүр яг нэг ил оролтын баганатай:

| Нотолгооны схем | Өгөгдлийн схем | Мужийн хэмжээ | Мөр |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Зангилаанууд ил мөр бүрийг албан ёсны контексттэй харьцуулж, засаглалын тогтоосон шалгагчийн бодлогыг мөрдүүлнэ.

Нууцлалтай Kaigi дуудлага бодит ашиглалтад зөвшөөрөгдөөгүй. Нотолгоонууд криптографын бие даасан аудит, амьдралын мөчлөг бүхэлдээ дөрвөн баталгаажуулагчтай байршуулалтын туршилт шаардсан хэвээр байна.
