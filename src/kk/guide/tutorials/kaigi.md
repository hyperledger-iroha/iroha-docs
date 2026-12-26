---
translation_locale: kk
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Қолданбаға Kaigi қоңырауларын қосу {#add-kaigi-calls-to-an-application}

Kaigi қоңырауды Iroha желісінде тіркейді: оны кім жүргізеді, оған кім қатысады, қызмет қанша уақытқа созылды және қашан аяқталды. Оны кездесуге кім қосыла алатынын бақылау, мүшелікті дәлелдеу және пайдалану туралы есеп беру үшін қолданыңыз. Тізілім аудионы немесе бейнені ешқашан тасымалдамайды.

Қоңырауда екі құпиялық режимнің бірі болады. `Transparent` қоңырауында әр әрекет үшін қолтаңба жеткілікті. `ZkRosterV1` режимі өмірлік циклдің әр әрекеті және пайдалану туралы әр жазба үшін дәлелдеме де талап етеді. Әмиян қолтаңбасы транзакцияны аутентификациялайды, ал дәлелдеме қол қоюшының осы мүше мен осы қоңырауға тиесілі құпияны білетінін көрсетеді.

Транзакцияларға қол қоюшылар, қатысушылардың бастапқы аккаунттары, құрам коммитменттері, әрекеттер уақыты, ұзақтық және есептелген газ тізілімде көрініп тұрады. Бұл дәлелдемелер транзакция жіберуді анонимді етпейді, мүшелікті немесе төлем сомаларын жасырмайды және белгілі бір аудио не бейне ағынының болғанын растамайды.

## Қоңырау қалай жұмыс істейді {#how-a-call-works}

<FlowScene name="kaigiCall">

1. Жүргізуші тізілімде қоңырау жасайды.
2. Жүргізуші қатысушыны шақырады.
3. Қатысушы қосылады.
4. Жүргізуші қоңыраудың қанша уақытқа созылғанын хабарлайды.
5. Қатысушы шығады.
6. Жүргізуші қоңырауды аяқтайды.

</FlowScene>

| Қадам | Кім қол қояды | Нұсқау | Нәтиже |
| --- | --- | --- | --- |
| Жасау | Жүргізуші | `CreateKaigi` | Қоңырау ең көбі 24 сағат болады |
| Шақыру | Жүргізуші | Қатысушыны атап көрсететін `JoinKaigi` | Қосылуға берілетін бір реттік рұқсат |
| Қосылу | Қатысушы | `JoinKaigi` | Қатысушы мүше болады |
| Пайдалануды хабарлау | Жүргізуші | `RecordKaigiUsage` | Ұзақтық пен газ жалпы қосындыларға қосылады |
| Шығу | Қатысушы | `LeaveKaigi` | Қатысушы енді мүше емес |
| Алып тастау | Жүргізуші | Қатысушыны атап көрсететін `LeaveKaigi` | Мүше немесе шақыртпа алып тасталады |
| Аяқтау | Жүргізуші | `EndKaigi` | Қоңырау жабылады |

Әдепкі `Authenticated` бөлмесіне шақыртпа қажет. `Public` бөлмесіне кез келген адам қосыла алады, ал алып тасталған аккаунт жүргізуші оны шақырғанша бұғатталған күйде қалады. 24 сағаттан кейін қоңырауды кез келген тіркелген аккаунт аяқтай алады.

Жүргізуші қоңырау доменінің иесі болуы немесе сол доменге арналған `CanModifyDomainMetadata` рұқсатын ұстауы тиіс.

## CLI арқылы құпия қоңырауды сынап көру {#try-a-private-call-with-the-cli}

Жасалған [жергілікті желіде](/kk/guide/tutorials/index.md#prepare-a-local-network) құпия қоңыраулар қосымша баптаусыз жұмыс істейді, ал оның клиент аккаунты `universal.universal` ішінде қоңырау жүргізе алады. Алдымен қатысушының клиент конфигурациясын жасап, оған біраз XOR жіберіңіз. Құпия қадам нөлдік білімді дәлелдемені қамтиды және жергілікті желіде шамамен 20 XOR тұрады, сондықтан бір қоңырауға 100 XOR жеткілікті:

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

Жүргізуші қоңырау жасап, қатысушыны шақырады:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

Қатысушы өзінің клиент конфигурациясымен және құпия файлымен қосылады және шығады:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

Жүргізуші пайдалануды хабарлап, қоңырауды аяқтайды. Хабарланған уақыт қоңыраудың нақты созылған уақытынан ұзақ бола алмайды:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI құпия файлды алғаш пайдаланғанда жасайды. Оны сақтап қойыңыз: қоңыраудан шығу немесе оны аяқтау үшін дәл сол құпия қажет. `app kaigi show` қоңырауды, ал `app kaigi standing` сіздің мүшелігіңізді көрсетеді.

Iroha репозиторийіндегі `scripts/kaigi_demo.sh` уақытша желіде толық құпия қоңырауды орындайды.

## Интеграцияны дайындау {#prepare-the-integration}

Беттің қалған бөлігі JavaScript SDK құралын пайдаланады. Python, Swift, Kotlin, Java, C# және Rust тілдерінде дәл осындай дәлелдеме және нұсқау функциялары бар. Rust тілінде `iroha::kaigi` модулінен бастаңыз. Басқаларында `KaigiPrivateCallsV1`, `KaigiBlindingV1` және `KaigiSessionCallsV1` түрлерінен бастаңыз.

JavaScript SDK мен нативті қосымша модульді түйінмен бірдей бастапқы код ревизиясынан алып пайдаланыңыз. Алдымен [пакетті](/kk/guide/tutorials/javascript.md) нативті қосымша модулімен бірге құрастырыңыз.

`buildKaigiAuthorizationProofV1` және `buildKaigiUsageProofV1` үшін нативті Node байланысы қажет. Браузер коды дәлелдеме жасау мен қол қоюға жауап беретін сенімді жергілікті қолданба құрамдасын шақыруы тиіс. Браузерге арналған кіру нүктесі бұл дәлелдемелерді жасамайды.

Құпия қоңырауларды қабылдайтын желіде екі тексеру кілті бар: бірі өмірлік цикл әрекеттеріне, екіншісі пайдалануға арналған. Блокчейндегі `zk_validity_policy_v1` параметрі оларды `proofs.kaigi_authorization_vk` және `proofs.kaigi_usage_vk` өрістерінде көрсетеді. Екі кілтті де генезис блогында орнатыңыз. Олар түйін конфигурациясына жатпайды.

## Негізгі контекстті оқу {#read-the-authoritative-context}

Дәлелдеме қоңыраудың дәл сол күйі үшін ғана жарамды. Дәлелдемені жасамас бұрын ғана сол күйді Torii-ден оқыңыз:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` — `<domain>:<call-name>` мәтіндік пішімі, мысалы `universal.universal:standup`. Сұранысқа қол қойылады, ал жауап тек оған қол қойған аккаунтты қамтиды. Белгісіз қоңырау үшін әдіс `null` қайтарады.

| Өріс | Қолданылуы |
| --- | --- |
| `admission_granted` | Қоңырау бұл аккаунттың қосылуына рұқсат бере ме |
| `original_account_id` | Дәлелдеменің `subjectId` мәні |
| `sequence` | Дәлелдеменің `participationSequence` мәні |
| `active_commitment_hex` | Сіздің сақталған коммитментіңіз, шығу немесе аяқтау үшін қажет |
| `roster_root_hex` | Жүргізушінің аяқтау және пайдалану дәлелдемелерінің `preRosterRoot` мәні |

`host_account_id` тек жүргізуші мен мүшелерге беріледі. Алғаш рет қосылатын адам жүргізушінің аккаунт ID-ін шақыртпадан алады.

Әр әрекет күйдің әртүрлі бөлігін байлайды:

| Әрекет | Байланған күй | Дәлелдеме қашан ескіреді |
| --- | --- | --- |
| `hostCreate` | Нөлінші реттік нөмір және бос құрам түбірі `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Бұл атауды басқа қоңырау алғанда |
| `join` | Қатысушының реттік нөмірі, сақталған коммитмент жоқ | Өз мүшелік мәртебеңіз өзгергенде |
| `leave` | Қатысушының реттік нөмірі және сақталған коммитменті | Өз мүшелік мәртебеңіз өзгергенде |
| `hostEnd` | Нөлінші реттік нөмір, жүргізушінің сақталған коммитменті және құрам түбірі | Құрам түбірі өзгергенде |

Қатысушы бірінші реттік нөмірден бастайды. Шығу сол нөмірді жұмсайды, ал қайта қосылу келесі нөмірді пайдаланады. Аккаунт кілтін ауыстыру бастапқы субъект пен реттік нөмірді сақтайды. Транзакцияға қазір белсенді мұрагер аккаунт қол қояды және өзінің ең алғашқы аккаунт ID-ін `originalAccountId` ретінде береді.

## Қосылу дәлелдемесін жасау және қоса беру {#generate-and-attach-a-join-proof}

Келесі функция қосылу нұсқауын құрастырады. Әмиян қабаты транзакцияға комиссия төлемімен бірге қол қояды, оны жібереді және түпкіліктілікті күтеді.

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

`blinding` — мүшенің құпиясы. Оны `generateKaigiBlindingV1()` жасайды. Оны әмиянның қорғалған қоймасында сақтаңыз, себебі қоңыраудан шығу үшін дәл сол құпия қажет. Дәлелдеме функциясы алған массивін тазалайды, сондықтан мысалда көшірмесі беріледі.

Қайтарылған коммитмент, нуллификатор және авторизация — канондық Pasta скаляр байттары. Коммитмент орамаларында тек `commitment`, ал нуллификатор орамаларында тек `digest` болады. JSON әр скалярды дәл 32 байттық массив түрінде көрсетеді. Барлық битті сақтаңыз және канондық емес мәндерді қабылдамаңыз. Скаляр нәтижелерді тізілімнің `Hash` түрі арқылы түрлендірмеңіз, кез келген байттарды өріс модулі бойынша келтірмеңіз және бұл орамаларға жеке басты көрсететін белгілерді тіркемеңіз.

## Өмірлік циклді аяқтау {#complete-the-lifecycle}

Құпия `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` және `EndKaigi` нұсқауларының әрқайсысына коммитмент, нуллификатор, құрам түбірі және дәлелдемеден тұратын толық төрттік қажет. `buildKaigiAuthorizationProofV1` ішінде сәйкес әрекетті пайдаланып, қайтарылған артефактілерді тиісті нұсқау құрастырушысына тіркеңіз:

- Жасау `privacyMode: { mode: "ZkRosterV1" }` мәнін пайдаланады.
- Шығуға `activeCommitment`, яғни `active_commitment_hex` байттары да қажет.
- Жүргізушінің аяқтауына `hostCommitment`, яғни жүргізушінің `active_commitment_hex` байттары, және `preRosterRoot` та қажет. Аяқтау нұсқауына дәлелдемесіз қол қою жеткіліксіз.

Жүргізушінің шақыруы мен алып тастауы дәлелдемені қамтымайды.

Сіз дәлелдеме жасағаннан кейін қоңырау өзгерсе, желі транзакцияны қабылдамайды, бірақ оның комиссиясын бәрібір алады. Ескірген жүргізуші дәлелдемесі үшін `kaigiStaleStateV1(error)` мән қайтарады: контексті қайта оқып, жаңа дәлелдеме жасаңыз. Жіберу нәтижесі белгісіз болса, басқа әрекет қажет пе, жоқ па шешпес бұрын бастапқы транзакцияның түпкіліктілігін және одан туындаған күйді анықтаңыз.

`torii.streamKaigiCallEvents(callId)` мына оқиғаларды хабарлайды: `roster_updated`, `ended`, `relay_manifest_updated` және `usage_updated`. Оны қоңыраудың көрінісін жаңартып отыру үшін пайдаланыңыз.

## Пайдалануды жүргізушінің ашу деректерімен тіркеу {#record-usage-with-the-host-opening}

Құпия пайдалану үшін пайдалануға арналған дәлелдеу схемасынан алынған бөлек дәлелдеме қажет. Ол жүргізушінің дәл сол сақталған ашу деректерін желіге, қоңырауға, бастапқы жүргізушіге, ағымдағы түбірге, тізілім жүргізетін сегмент индексіне, оң ұзақтыққа, есептелген газға және пайдалану коммитментіне байланыстырады. Жүргізушінің сақталған коммитментін және келесі сегмент индексін аутентификацияланған күйден оқыңыз. Жалпыға ашық ұзақтық пен газ ақысы үшін дәл `bigint` мәндерін пайдаланыңыз:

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

Жүргізуші бастапқы қорғалған ашу деректерін `context.blinding` арқылы береді; функция әр шақыруда осы өзгермелі көріністі пайдаланып, тазалайды. Нативті генератор `context.hostCommitment` мәніне сәйкес келмейтін ашу деректерін қабылдамайды және толық дәлелдемені қайтармас бұрын тексереді. Нұсқауды жүргізушінің белсенді қол қою аккаунтымен және дәл сол жалпыға ашық метрикалармен жіберіңіз. Ағымдағы түбір, сегмент, тексеруші саясаты және есептеу ережелері жазбаға рұқсат бере ме, жоқ па — оны тізілімнің қабылдау тексеруі анықтайды.

Хабарланған пайдалану — жүргізушінің статистикасы ғана. Ол ақша аудармайды.

## Типтелген қоңыраулар: медиа кілттері және төлем {#typed-calls-media-keys-and-payment}

Желі `iroha.kaigi.sessions.v1` қосымшасын басқару шешімімен қабылдай алады. Ол әдепкі бойынша белсенді емес. Одан кейін жасалған қоңыраулар типтелген болады. Типтелген қоңырау үшін `getKaigiCall` әдісі `instance_hex` мәнін қайтарады. Типтелген қоңырау мыналарды қосады:

| Мүмкіндік | Не істейді |
| --- | --- |
| Медиа кілті | Әр мүше шифрланған медиаға арналған бөлек кілттің хэшін тіркейді |
| Тариф | Жүргізуші минутына бір баға белгілейді, ол өзгермейді |
| Депозит | Мүше алдын ала төлейді; бұл — мүше жоғалтуы мүмкін ең көп сома |
| Ваучер | Мүше қанша миллисекунд қызмет алғанына қол қояды |
| Өтінім | Жүргізушіге расталған уақыт үшін, қоңырауда болған уақыттан асырмай төленеді |
| Қайтару | Депозиттің қалған бөлігі мүшеге қайтарылады |
| Алып тастау | Жабылған қоңырау жеті күн бойы оқуға қолжетімді болады, содан кейін оны кез келген адам алып тастай алады |

Мүше депозитті Torii хабарлаған тариф пен данаға дәл сәйкес ашады, содан кейін оған арналған ваучерлерге қол қояды:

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

Депозитті жібермес бұрын тарифті адамға көрсетіңіз. Жүргізуші баға белгілегенге дейін `call.tariff` болмайды. `cumulativeMs` — депозит енгізілгеннен бергі қызметтің жалпы уақыты, сондықтан әр жаңа ваучер алдыңғысын алмастырады. Ваучерді жүргізушіге жіберіңіз; жүргізуші оны `buildClaimKaigiUsageInstruction` арқылы жібереді.

## Аудио мен бейнені тасымалдау {#carry-audio-and-video}

Аудио және бейне кодегін қолданбаңыз қамтамасыз етеді. Шифрланған медиа қосылымы SDK түріне байланысты:

- Rust SDK құралында ол бар. `iroha::kaigi::live::KaigiLive` типтелген қоңырау мүшелерін қадағалайды, кілттерді жасайды және ауыстырады, әр кадрды шифрлайды. `kaigi-soranet` мүмкіндігі қосылса, медиа SoraNet ретрансляторы арқылы `iroha_kaigi_route` крейтіндегі хабқа жетеді. Хаб медиа кілтін ешқашан ұстамайды.
- Басқа SDK нұсқаларында ол жоқ. Олар тізілім нұсқаулары мен дәлелдемелерді жасайды, ал медиа және сигнал беру қосылымын қолданбаңыз қамтамасыз етеді.

Кілт алмасу X25519 алгоритмін пайдаланады, ал ол болашақтағы кванттық компьютерден қорғамайды.

Ретрансляторлар тізбесі (`RegisterKaigiRelay`, `SetKaigiRelayManifest` және `ReportKaigiRelayHealth`) ретранслятор операторларын және үштен сегізге дейінгі ретранслятордан тұратын маршруттарды жазады. SDK медианы ондай маршрут арқылы жібермейді.

## Шектеулер және орналастыруға жарамдылық {#limits-and-deployment-qualification}

Типтелген қоңырау қосымшасы жоқ желідегі қоңырауға мына шектеулер қолданылады:

| Ресурс | Ең көп мәні |
| --- | --- |
| Бір мезгілдегі қатысушылар | `4096` |
| Сақталатын құпия субъектілер | `4096` |
| Әрекет нуллификаторлары | `8194` |
| Пайдалану коммитменттері | `4096` |
| Кодталған жазба | `1 MiB` |
| Өмір сүру ұзақтығы | 24 сағат |

Кодталған жазба метадеректердің конфигурацияланған шегіне де сыюы керек. Қабылдау кезінде әр белсенді мүшенің шығуына және жүргізушінің қоңырауды аяқтауына орын мен нуллификаторлар резервтеледі. Қосымша әрекеттерге орын босату үшін сақталған тарих шығарып тасталмайды. Мұндай қоңыраудың атауын ешқашан қайта пайдалануға болмайды.

Типтелген қоңырау бір мезгілде 4,096 мүшеге дейін рұқсат етеді және ең көбі 24 сағатқа созылады. Ол нуллификаторлар тізімін жүргізбейді және 65,536 мүшелік жазбасына дейін сақтайды.

Әр дәлелдеме схемасында дәл бір жалпыға ашық кіріс бағаны бар:

| Дәлелдеме схемасы | Деректер схемасы | Домен өлшемі | Жолдар |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Түйіндер әрбір жалпыға ашық жолды сенімді контекстпен салыстырып, басқару белгілеген тексеруші саясатын қолданады.

Құпия Kaigi қоңыраулары өндірістік пайдалануға жарамды деп танылмаған. Дәлелдемелер әлі де тәуелсіз криптографиялық аудитті, ал толық өмірлік цикл төрт валидатормен орналастырып сынауды қажет етеді.
