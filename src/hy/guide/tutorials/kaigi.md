---
translation_locale: hy
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Kaigi զանգերի ավելացում հավելվածին {#add-kaigi-calls-to-an-application}

Kaigi-ն Iroha-ում գրանցում է զանգը՝ ով է այն կազմակերպում, ովքեր են մասնակցում, որքան է տևել ծառայությունը և երբ է զանգն ավարտվել։ Օգտագործեք այն՝ վերահսկելու, թե ով կարող է միանալ հանդիպմանը, ապացուցելու անդամությունը և հաղորդելու օգտագործման մասին։ Մատյանը երբեք ձայն կամ տեսապատկեր չի պարունակում։

Զանգն ունի գաղտնիության երկու ռեժիմներից մեկը։ `Transparent` զանգում յուրաքանչյուր գործողության համար բավական է ստորագրությունը։ `ZkRosterV1` ռեժիմը նաև ապացույց է պահանջում կենսացիկլի յուրաքանչյուր գործողության և օգտագործման յուրաքանչյուր գրառման համար։ Դրամապանակի ստորագրությունը հաստատում է գործարքի իսկությունը, իսկ ապացույցը ցույց է տալիս, որ ստորագրողը գիտի այս անդամին և այս զանգին պատկանող գաղտնիքը։

Գործարքները ստորագրողները, սկզբնական մասնակիցների հաշիվները, անդամների ցանկի կրիպտոգրաֆիկ հանձնառությունները, գործողությունների ժամանակը, տևողությունը և հաշվառված գազը մատյանում մնում են տեսանելի։ Այս ապացույցները գործարքի ուղարկումն անանուն չեն դարձնում, չեն թաքցնում մասնակցությունը կամ վճարման գումարները և չեն հաստատում, որ որոշակի աուդիո կամ վիդեո հոսք իսկապես տեղի է ունեցել։

## Ինչպես է աշխատում զանգը {#how-a-call-works}

<FlowScene name="kaigiCall">

1. Կազմակերպիչը մատյանում ստեղծում է զանգը։
2. Կազմակերպիչը հրավիրում է մասնակցին։
3. Մասնակիցը միանում է։
4. Կազմակերպիչը հաղորդում է, թե որքան է տևել զանգը։
5. Մասնակիցը դուրս է գալիս։
6. Կազմակերպիչն ավարտում է զանգը։

</FlowScene>

| Քայլ | Ով է ստորագրում | Հրահանգ | Արդյունք |
| --- | --- | --- | --- |
| Ստեղծում | Կազմակերպիչ | `CreateKaigi` | Զանգը գոյություն ունի առավելագույնը 24 ժամ |
| Հրավեր | Կազմակերպիչ | `JoinKaigi`, որում նշված է մասնակիցը | Միանալու մեկ թույլտվություն |
| Միացում | Մասնակից | `JoinKaigi` | Մասնակիցն անդամ է |
| Օգտագործման հաղորդում | Կազմակերպիչ | `RecordKaigiUsage` | Տևողությունն ու գազն ավելացվում են հանրագումարներին |
| Ելք | Մասնակից | `LeaveKaigi` | Մասնակիցն այլևս անդամ չէ |
| Հեռացում | Կազմակերպիչ | `LeaveKaigi`, որում նշված է մասնակիցը | Անդամը կամ հրավերը հեռացվում է |
| Ավարտ | Կազմակերպիչ | `EndKaigi` | Զանգը փակվում է |

Լռելյայն `Authenticated` սենյակին միանալու համար հրավեր է պետք։ `Public` սենյակին կարող է միանալ ցանկացած ոք, իսկ հեռացված հաշիվը մնում է արգելափակված, մինչև կազմակերպիչը հրավիրի այն։ 24 ժամ անց զանգը կարող է ավարտել ցանկացած գրանցված հաշիվ։

Կազմակերպչին պետք է պատկանի զանգի դոմենը, կամ նա պետք է դրա համար ունենա `CanModifyDomainMetadata`։

## Գաղտնի զանգի փորձարկում CLI-ով {#try-a-private-call-with-the-cli}

Գեներացված [տեղային ցանցում](/hy/guide/tutorials/index.md#prepare-a-local-network) գաղտնի զանգերն աշխատում են առանց լրացուցիչ կարգավորման, և դրա կլիենտային հաշիվը կարող է զանգեր կազմակերպել `universal.universal`-ում։ Նախ ստեղծեք մասնակցի կլիենտի կազմաձևումը և նրան ուղարկեք որոշ քանակի XOR։ Գաղտնի քայլը պարունակում է զրոյական գիտելիքի ապացույց և տեղային ցանցում արժե մոտ 20 XOR, ուստի մեկ զանգի համար բավական է 100 XOR՝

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

Կազմակերպիչը ստեղծում է զանգը և հրավիրում մասնակցին՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

Մասնակիցը միանում և դուրս է գալիս՝ օգտագործելով կլիենտի իր կազմաձևումը և գաղտնիքի իր ֆայլը՝

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

Կազմակերպիչը հաղորդում է օգտագործման մասին և ավարտում զանգը։ Հաղորդված ժամանակը չի կարող ավելի երկար լինել, քան տևել է զանգը՝

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI-ն գաղտնիքի ֆայլն ստեղծում է առաջին օգտագործման ժամանակ։ Պահեք այն. նույն գաղտնիքն անհրաժեշտ է զանգից դուրս գալու կամ այն ավարտելու համար։ `app kaigi show`-ը տպում է զանգը, իսկ `app kaigi standing`-ը՝ ձեր անդամության տվյալները։

Iroha-ի պահոցի `scripts/kaigi_demo.sh`-ը ժամանակավոր ցանցում կատարում է ամբողջական գաղտնի զանգ։

## Ինտեգրման նախապատրաստում {#prepare-the-integration}

Էջի մնացած մասում օգտագործվում է JavaScript SDK-ն։ Python-ը, Swift-ը, Kotlin-ը, Java-ն, C#-ը և Rust-ն ունեն ապացույցների և հրահանգների նույն ֆունկցիաները։ Rust-ում սկսեք `iroha::kaigi` մոդուլից։ Մյուսներում սկսեք `KaigiPrivateCallsV1`-ից, `KaigiBlindingV1`-ից և `KaigiSessionCallsV1`-ից։

Օգտագործեք JavaScript SDK-ն և նատիվ հավելումը սկզբնական կոդի նույն վերանայումից, ինչ հանգույցը։ Նախ [կառուցեք փաթեթը](/hy/guide/tutorials/javascript.md)՝ իր նատիվ հավելման հետ միասին։

`buildKaigiAuthorizationProofV1`-ին և `buildKaigiUsageProofV1`-ին անհրաժեշտ է Node-ի նատիվ կապակցումը։ Դիտարկիչի կոդը պետք է կանչի հավելվածի վստահելի տեղային բաղադրիչը, որին են պատկանում ապացույցների գեներացումն ու ստորագրումը։ Դիտարկիչի մուտքի կետն այս ապացույցները չի գեներացնում։

Գաղտնի զանգեր ընդունող ցանցն ունի ստուգման երկու բանալի՝ մեկը կենսացիկլի գործողությունների, մյուսը՝ օգտագործման համար։ Շղթայում պահվող `zk_validity_policy_v1` պարամետրը դրանք նշում է `proofs.kaigi_authorization_vk`-ում և `proofs.kaigi_usage_vk`-ում։ Երկու բանալիներն էլ տեղադրեք գենեզիսի բլոկում։ Դրանք հանգույցի կազմաձևման մաս չեն։

## Հավաստի համատեքստի ընթերցում {#read-the-authoritative-context}

Ապացույցը վավեր է միայն զանգի ճշգրիտ վիճակի համար։ Այդ վիճակը կարդացեք Torii-ից ապացույցն ստեղծելուց անմիջապես առաջ՝

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId`-ն `<domain>:<call-name>` տեքստային ձևն է, օրինակ՝ `universal.universal:standup`։ Հարցումը ստորագրվում է, և պատասխանը վերաբերում է միայն այն ստորագրող հաշվին։ Անհայտ զանգի դեպքում մեթոդը վերադարձնում է `null`։

| Դաշտ | Կիրառություն |
| --- | --- |
| `admission_granted` | Արդյոք զանգը թույլ է տալիս այս հաշվին միանալ |
| `original_account_id` | Ապացույցի `subjectId`-ն |
| `sequence` | Ապացույցի `participationSequence`-ը |
| `active_commitment_hex` | Ձեր պահված կրիպտոգրաֆիկ հանձնառությունը, որն անհրաժեշտ է դուրս գալու կամ ավարտելու համար |
| `roster_root_hex` | Կազմակերպչի ավարտման և օգտագործման ապացույցների `preRosterRoot`-ը |

`host_account_id`-ն առկա է միայն կազմակերպչի և անդամների համար։ Առաջին անգամ միացողը կազմակերպչի հաշվի ID-ն վերցնում է հրավերից։

Յուրաքանչյուր գործողություն կապվում է վիճակի տարբեր մասի հետ՝

| Գործողություն | Կապված վիճակ | Երբ է ապացույցը հնանում |
| --- | --- | --- |
| `hostCreate` | Զրոյական հաջորդական համարը և անդամների դատարկ ցանկի `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` արմատը | Անունը զբաղեցնում է այլ զանգ |
| `join` | Մասնակցի հաջորդական համարը՝ առանց պահված հանձնառության | Փոխվում է ձեր անդամության վիճակը |
| `leave` | Մասնակցի հաջորդական համարը և պահված հանձնառությունը | Փոխվում է ձեր անդամության վիճակը |
| `hostEnd` | Զրոյական հաջորդական համարը, կազմակերպչի պահված հանձնառությունը և անդամների ցանկի արմատը | Փոխվում է անդամների ցանկի արմատը |

Մասնակիցն սկսում է մեկ հաջորդական համարից։ Դուրս գալն սպառում է այդ համարը, իսկ կրկին միանալն օգտագործում է հաջորդը։ Հաշվի բանալիների փոխարինումը պահպանում է սկզբնական սուբյեկտն ու հաջորդական համարը։ Գործարքն ստորագրում է գործող իրավահաջորդ հաշիվը և իր առաջին հաշվի ID-ն փոխանցում որպես `originalAccountId`։

## Միանալու ապացույցի գեներացում և կցում {#generate-and-attach-a-join-proof}

Հետևյալ ֆունկցիան կառուցում է միանալու հրահանգը։ Դրամապանակի շերտը գործարքն ստորագրում է միջնորդավճարի վճարման հետ միասին, ուղարկում է այն և սպասում վերջնականության։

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

`blinding`-ն անդամի գաղտնիքն է։ Այն ստեղծում է `generateKaigiBlindingV1()`-ը։ Պահեք այն դրամապանակի պաշտպանված պահոցում, քանի որ նույն գաղտնիքն անհրաժեշտ է զանգից դուրս գալու համար։ Ապացույցի ֆունկցիան մաքրում է իր ստացած զանգվածը, ուստի օրինակը պատճեն է փոխանցում։

Վերադարձված հանձնառությունը, նուլիֆիկատորը և լիազորումը Pasta սկալյարների կանոնիկ բայթեր են։ Հանձնառության օժանդակ օբյեկտները պարունակում են միայն `commitment`, իսկ նուլիֆիկատորինը՝ միայն `digest`։ JSON-ը յուրաքանչյուր սկալյարը ներկայացնում է որպես ճիշտ 32 բայթանոց զանգված։ Պահպանեք բոլոր բիթերը և մերժեք ոչ կանոնիկ արժեքները։ Սկալյար արդյունքները մի փոխակերպեք մատյանի `Hash` տիպի միջոցով, կամայական բայթերը մի հանգեցրեք ըստ դաշտի մոդուլի և այդ օժանդակ օբյեկտներին ինքնության հուշումներ մի կցեք։

## Կենսացիկլի ավարտում {#complete-the-lifecycle}

Գաղտնի `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` և `EndKaigi` հրահանգներից յուրաքանչյուրը պահանջում է ամբողջական քառյակը՝ հանձնառությունը, նուլիֆիկատորը, անդամների ցանկի արմատը և ապացույցը։ `buildKaigiAuthorizationProofV1`-ում օգտագործեք համապատասխան գործողությունը և վերադարձված արտեֆակտները կցեք համապատասխան հրահանգը կառուցող մեթոդին՝

- Ստեղծման համար օգտագործվում է `privacyMode: { mode: "ZkRosterV1" }`։
- Դուրս գալու համար անհրաժեշտ է նաև `activeCommitment`-ը՝ `active_commitment_hex`-ի բայթերը։
- Կազմակերպչի կողմից ավարտելու համար անհրաժեշտ են նաև `hostCommitment`-ը՝ կազմակերպչի `active_commitment_hex`-ի բայթերը, և `preRosterRoot`-ը։ Ավարտման հրահանգն առանց դրա ապացույցի ստորագրելը բավարար չէ։

Կազմակերպչի կատարած հրավերն ու հեռացումն ապացույց չեն պարունակում։

Եթե ապացույցն ստեղծելուց հետո զանգը փոխվել է, ցանցը մերժում է գործարքը և, այնուամենայնիվ, գանձում դրա միջնորդավճարը։ Կազմակերպչի հնացած ապացույցի դեպքում `kaigiStaleStateV1(error)`-ը վերադարձնում է արժեք. կրկին կարդացեք համատեքստը և գեներացրեք նոր ապացույց։ Եթե ուղարկման արդյունքն անորոշ է, նախ պարզեք սկզբնական գործարքի վերջնականությունն ու դրա ստեղծած վիճակը և միայն հետո որոշեք՝ արդյոք այլ գործողություն է պետք։

`torii.streamKaigiCallEvents(callId)`-ը հաղորդում է `roster_updated`, `ended`, `relay_manifest_updated` և `usage_updated`։ Օգտագործեք այն՝ զանգի ձեր ներկայացումը թարմացնելու համար։

## Օգտագործման գրանցում կազմակերպչի հանձնառության բացմամբ {#record-usage-with-the-host-opening}

Գաղտնի օգտագործման համար պահանջվում է առանձին ապացույց՝ օգտագործման սխեմայից։ Այն կազմակերպչի նույն պահպանված բացումը կապում է ցանցի, զանգի, սկզբնական կազմակերպչի, ընթացիկ արմատի, մատյանի կառավարած հատվածի ինդեքսի, դրական տևողության, հաշվառված գազի և օգտագործման հանձնառության հետ։ Կազմակերպչի պահպանված հանձնառությունը և հաջորդ հատվածի ինդեքսը կարդացեք նույնականացված վիճակից։ Հանրային տևողության և գազի վճարի համար օգտագործեք ճշգրիտ `bigint` արժեքներ՝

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

Կազմակերպիչը սկզբնական պաշտպանված բացումը տրամադրում է `context.blinding`-ով. ֆունկցիան յուրաքանչյուր կանչի ժամանակ օգտագործում և մաքրում է այդ փոփոխելի տիրույթը։ Նատիվ գեներատորը մերժում է այն բացումը, որը չի համապատասխանում `context.hostCommitment`-ին, և ամբողջ ապացույցը ստուգում է այն վերադարձնելուց առաջ։ Ուղարկեք կազմակերպչի ակտիվ ստորագրող ինքնությամբ և նույն հանրային չափանիշներով։ Մատյանի ընդունման ստուգումը որոշում է, թե արդյոք ընթացիկ արմատը, հատվածը, ստուգիչի քաղաքականությունը և հաշվառման կանոնները թույլ են տալիս գրառումը։

Հաղորդված օգտագործումը կազմակերպչի ներկայացրած վիճակագրությունն է։ Այն գումար չի փոխանցում։

## Տիպավորված զանգեր. մեդիա բանալիներ և վճարում {#typed-calls-media-keys-and-payment}

Ցանցը կառավարման որոշմամբ կարող է ընդունել `iroha.kaigi.sessions.v1` հավելումը։ Լռելյայն այն ակտիվ չէ։ Դրանից հետո ստեղծված զանգերը տիպավորված զանգեր են։ Տիպավորված զանգի համար `getKaigiCall`-ը վերադարձնում է `instance_hex`։ Տիպավորված զանգն ավելացնում է՝

| Հնարավորություն | Ինչ է անում |
| --- | --- |
| Մեդիա բանալի | Յուրաքանչյուր անդամ գրանցում է գաղտնագրված մեդիայի համար նախատեսված առանձին բանալու հեշը |
| Սակագին | Կազմակերպիչը սահմանում է մեկ րոպեի գինը, որը չի կարող փոխվել |
| Դեպոզիտ | Անդամը վճարում է նախապես. սա առավելագույնն է, որ նա կարող է կորցնել |
| Վաուչեր | Անդամը ստորագրում է, թե քանի միլիվայրկյան ծառայություն է ստացել |
| Պահանջ | Կազմակերպչին վճարվում է հաստատված ժամանակի համար՝ զանգում անցկացված ժամանակի սահմաններում |
| Գումարի վերադարձ | Դեպոզիտի մնացած մասը վերադարձվում է անդամին |
| Հեռացում | Փակված զանգը ընթեռնելի է մնում յոթ օր, որից հետո այն կարող է հեռացնել ցանկացած ոք |

Անդամը դեպոզիտը բացում է հենց այն սակագնով և ինստանսով, որոնք հայտնում է Torii-ն, ապա դրա համար ստորագրում է վաուչերներ՝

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

Դեպոզիտն ուղարկելուց առաջ սակագինը ցույց տվեք օգտատիրոջը։ `call.tariff`-ը բացակայում է, մինչև կազմակերպիչը գին սահմանի։ `cumulativeMs`-ը դեպոզիտից հետո ծառայության ընդհանուր ժամանակն է, ուստի յուրաքանչյուր նոր վաուչեր փոխարինում է նախորդին։ Վաուչերն ուղարկեք կազմակերպչին. նա այն ներկայացնում է `buildClaimKaigiUsageInstruction`-ով։

## Ձայնի և տեսապատկերի փոխանցում {#carry-audio-and-video}

Ձայնի և տեսապատկերի կոդեկն ապահովում է ձեր հավելվածը։ Գաղտնագրված մեդիա կապը կախված է SDK-ից՝

- Rust SDK-ն ունի այն։ `iroha::kaigi::live::KaigiLive`-ը հետևում է տիպավորված զանգի անդամներին, ստեղծում և փոխարինում է բանալիները և գաղտնագրում յուրաքանչյուր կադր։ `kaigi-soranet` հնարավորությամբ մեդիան SoraNet-ի վերահաղորդիչով հասնում է `iroha_kaigi_route` crate-ի հաբին։ Հաբը երբեք մեդիա բանալի չի ունենում։
- Մյուս SDK-ները այն չունեն։ Դրանք ստեղծում են մատյանի հրահանգներն ու ապացույցները, իսկ մեդիա և ազդանշանային կապն ապահովում է ձեր հավելվածը։

Բանալիների փոխանակումն օգտագործում է X25519, որը չի պաշտպանում ապագա քվանտային համակարգչից։

Վերահաղորդիչների ռեեստրը (`RegisterKaigiRelay`, `SetKaigiRelayManifest` և `ReportKaigiRelayHealth`) գրանցում է վերահաղորդիչների օպերատորներին և երեքից ութ վերահաղորդիչից կազմված երթուղիները։ SDK-ն մեդիան այդպիսի երթուղով չի ուղարկում։

## Սահմանափակումներ և տեղակայման որակավորում {#limits-and-deployment-qualification}

Տիպավորված զանգերի հավելումը չունեցող ցանցում զանգն ունի հետևյալ սահմանափակումները՝

| Ռեսուրս | Առավելագույնը |
| --- | --- |
| Միաժամանակյա մասնակիցներ | `4096` |
| Պահպանվող գաղտնի սուբյեկտներ | `4096` |
| Գործողությունների նուլիֆիկատորներ | `8194` |
| Օգտագործման հանձնառություններ | `4096` |
| Կոդավորված գրառում | `1 MiB` |
| Կյանքի տևողություն | 24 ժամ |

Կոդավորված գրառումը պետք է տեղավորվի նաև մետատվյալների կազմաձևված սահմանաչափում։ Ընդունման ժամանակ տեղ և նուլիֆիկատորներ են պահուստավորվում յուրաքանչյուր ներկա անդամի դուրս գալու և կազմակերպչի կողմից զանգն ավարտելու համար։ Պահպանվող պատմությունը չի հեռացվում՝ ավելի շատ գործողություններ թույլ տալու համար։ Այդպիսի զանգի անունն այլևս երբեք չի կարող օգտագործվել։

Տիպավորված զանգը նույնպես թույլ է տալիս միաժամանակ 4,096 անդամ և տևում է առավելագույնը 24 ժամ։ Այն նուլիֆիկատորների ցանկ չի պահում և պահպանում է անդամության մինչև 65,536 գրառում։

Յուրաքանչյուր սխեմա ունի հանրային մուտքերի ճիշտ մեկ սյունակ՝

| Ապացույցի սխեմա | Տվյալների սխեմա | Տիրույթի չափ | Տողեր |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Հանգույցները յուրաքանչյուր հանրային տողը համեմատում են հավաստի համատեքստի հետ և կիրառում ստուգիչի՝ կառավարմամբ հաստատված քաղաքականությունը։

Kaigi-ի գաղտնի զանգերը որակավորված չեն արտադրական կիրառման համար։ Ապացույցներին դեռ անհրաժեշտ է անկախ կրիպտոգրաֆիկ աուդիտ, իսկ ամբողջական կենսացիկլը պետք է փորձարկվի չորս վալիդատորով տեղակայման մեջ։
