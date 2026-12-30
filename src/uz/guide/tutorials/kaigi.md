---
translation_locale: uz
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Ilovaga Kaigi qo‘ng‘iroqlarini qo‘shish {#add-kaigi-calls-to-an-application}

Kaigi qo‘ng‘iroqni Iroha reyestriga yozib boradi: uni kim olib boradi, unda kimlar bor, xizmat qancha davom etgan va qachon tugagan. Undan uchrashuvga kim qo‘shilishi mumkinligini nazorat qilish, a’zolikni isbotlash va foydalanish hajmini bildirish uchun foydalaning. Reyestr hech qachon audio yoki video tashimaydi.

Qo‘ng‘iroq ikki maxfiylik rejimidan birida bo‘ladi. `Transparent` qo‘ng‘iroqda har bir amal uchun imzo yetarli. `ZkRosterV1` rejimi har bir hayot sikli amali va har bir foydalanish yozuvi uchun isbotni ham talab qiladi. Hamyon imzosi tranzaksiyaning haqiqiyligini tasdiqlaydi, isbot esa imzolovchi aynan shu a’zo va shu qo‘ng‘iroqqa tegishli sirni bilishini ko‘rsatadi.

Tranzaksiya imzolovchilari, ishtirokchilarning dastlabki hisoblari, a’zolar ro‘yxati kommitmentlari, amallar vaqti, davomiylik va haq undirilgan gaz reyestrda ko‘rinib turadi. Bu isbotlar tranzaksiya yuborishni anonim qilmaydi, a’zolikni yoki undirilgan haq summalarini yashirmaydi va muayyan audio yoki video oqim bo‘lganini tasdiqlamaydi.

## Qo‘ng‘iroq qanday ishlaydi {#how-a-call-works}

<FlowScene name="kaigiCall">

1. Mezbon reyestrda qo‘ng‘iroqni yaratadi.
2. Mezbon ishtirokchini taklif qiladi.
3. Ishtirokchi qo‘shiladi.
4. Mezbon qo‘ng‘iroq qancha davom etganini bildiradi.
5. Ishtirokchi chiqadi.
6. Mezbon qo‘ng‘iroqni tugatadi.

</FlowScene>

| Bosqich | Kim imzolaydi | Ko‘rsatma | Natija |
| --- | --- | --- | --- |
| Yaratish | Mezbon | `CreateKaigi` | Qo‘ng‘iroq ko‘pi bilan 24 soat mavjud bo‘ladi |
| Taklif qilish | Mezbon | Ishtirokchi ko‘rsatilgan `JoinKaigi` | Bir marta qo‘shilish ruxsati |
| Qo‘shilish | Ishtirokchi | `JoinKaigi` | Ishtirokchi a’zo bo‘ladi |
| Foydalanishni bildirish | Mezbon | `RecordKaigiUsage` | Davomiylik va gaz jami qiymatlarga qo‘shiladi |
| Chiqish | Ishtirokchi | `LeaveKaigi` | Ishtirokchi endi a’zo emas |
| Chiqarib yuborish | Mezbon | Ishtirokchi ko‘rsatilgan `LeaveKaigi` | A’zo yoki taklifnoma olib tashlanadi |
| Tugatish | Mezbon | `EndKaigi` | Qo‘ng‘iroq yopiladi |

Standart bo‘lgan `Authenticated` xonasi taklifnomani talab qiladi. `Public` xonasiga istalgan kishi qo‘shilishi mumkin, chiqarib yuborilgan hisob esa mezbon uni taklif qilmaguncha taqiqlangan holda qoladi. 24 soatdan keyin ro‘yxatdan o‘tgan istalgan hisob qo‘ng‘iroqni tugatishi mumkin.

Mezbon qo‘ng‘iroq domeniga egalik qilishi yoki u uchun `CanModifyDomainMetadata` ruxsatiga ega bo‘lishi kerak.

## CLI orqali maxfiy qo‘ng‘iroqni sinab ko‘rish {#try-a-private-call-with-the-cli}

Yaratilgan [mahalliy tarmoqda](/uz/guide/tutorials/index.md#prepare-a-local-network) maxfiy qo‘ng‘iroqlar qo‘shimcha sozlashsiz ishlaydi va uning mijoz hisobi `universal.universal` domenida qo‘ng‘iroq o‘tkaza oladi. Avval ishtirokchining mijoz konfiguratsiyasini yarating va unga biroz XOR yuboring. Maxfiy bosqich nol bilimli isbotni o‘z ichiga oladi va mahalliy tarmoqda taxminan 20 XOR turadi, shuning uchun bitta qo‘ng‘iroqqa 100 XOR yetarli:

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

Mezbon qo‘ng‘iroqni yaratadi va ishtirokchini taklif qiladi:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

Ishtirokchi o‘zining mijoz konfiguratsiyasi va sir fayli bilan qo‘shiladi hamda chiqadi:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

Mezbon foydalanishni bildiradi va qo‘ng‘iroqni tugatadi. Bildirilgan vaqt qo‘ng‘iroqning haqiqiy davomiyligidan uzun bo‘lishi mumkin emas:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI sir faylini birinchi foydalanishda yaratadi. Uni saqlab qo‘ying: qo‘ng‘iroqdan chiqish yoki uni tugatish uchun xuddi shu sir kerak. `app kaigi show` qo‘ng‘iroqni, `app kaigi standing` esa o‘z a’zoligingizni ko‘rsatadi.

Iroha repozitoriysidagi `scripts/kaigi_demo.sh` vaqtinchalik tarmoqda to‘liq maxfiy qo‘ng‘iroqni bajaradi.

## Integratsiyani tayyorlash {#prepare-the-integration}

Sahifaning qolgan qismida JavaScript SDK ishlatiladi. Python, Swift, Kotlin, Java, C# va Rust tillarida ham xuddi shu isbot va ko‘rsatma funksiyalari bor. Rust tilida `iroha::kaigi` modulidan boshlang. Boshqalarida `KaigiPrivateCallsV1`, `KaigiBlindingV1` va `KaigiSessionCallsV1` dan boshlang.

JavaScript SDK va nativ qo‘shimcha modulni tugun bilan bir xil manba kodi reviziyasidan oling. Avval [paketni](/uz/guide/tutorials/javascript.md) uning nativ qo‘shimcha moduli bilan birga yig‘ing.

`buildKaigiAuthorizationProofV1` va `buildKaigiUsageProofV1` uchun nativ Node bog‘lamasi kerak. Brauzer kodi isbot yaratish va imzolashga mas’ul bo‘lgan ishonchli mahalliy ilova komponentini chaqirishi shart. Brauzer kirish nuqtasi bu isbotlarni yaratmaydi.

Maxfiy qo‘ng‘iroqlarni qabul qiladigan tarmoqda ikkita tekshirish kaliti bor: biri hayot sikli amallari, ikkinchisi foydalanish uchun. Zanjirdagi `zk_validity_policy_v1` parametri ularni `proofs.kaigi_authorization_vk` va `proofs.kaigi_usage_vk` maydonlarida ko‘rsatadi. Ikkala kalitni ham genezis blokida o‘rnating. Ular tugun konfiguratsiyasi emas.

## Ishonchli kontekstni o‘qish {#read-the-authoritative-context}

Isbot faqat qo‘ng‘iroqning aynan shu holati uchun yaroqli. Isbotni yaratishdan bevosita oldin shu holatni Torii xizmatidan o‘qing:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` — `<domain>:<call-name>` matn shakli, masalan, `universal.universal:standup`. So‘rov imzolanadi, javob esa faqat uni imzolagan hisobga tegishli bo‘ladi. Noma’lum qo‘ng‘iroq uchun metod `null` qaytaradi.

| Maydon | Vazifasi |
| --- | --- |
| `admission_granted` | Qo‘ng‘iroq shu hisobning qo‘shilishiga ruxsat berishi yoki bermasligi |
| `original_account_id` | Isbotning `subjectId` qiymati |
| `sequence` | Isbotning `participationSequence` qiymati |
| `active_commitment_hex` | Saqlangan kommitmentingiz; chiqish yoki tugatish uchun kerak |
| `roster_root_hex` | Mezbonning tugatish va foydalanish isbotlaridagi `preRosterRoot` |

`host_account_id` faqat mezbon va a’zolar uchun mavjud. Birinchi marta qo‘shilayotgan kishi mezbonning hisob identifikatorini taklifnomadan oladi.

Har bir amal holatning turli qismiga bog‘lanadi:

| Amal | Bog‘langan holat | Isbot qachon eskiradi |
| --- | --- | --- |
| `hostCreate` | Nol tartib raqami va bo‘sh a’zolar ro‘yxati ildizi `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Boshqa qo‘ng‘iroq shu nomni egallasa |
| `join` | Ishtirokchining tartib raqami, saqlangan kommitmentsiz | O‘z a’zolik holatingiz o‘zgarsa |
| `leave` | Ishtirokchining tartib raqami va saqlangan kommitmenti | O‘z a’zolik holatingiz o‘zgarsa |
| `hostEnd` | Nol tartib raqami, mezbonning saqlangan kommitmenti va a’zolar ro‘yxati ildizi | A’zolar ro‘yxati ildizi o‘zgarsa |

Ishtirokchi birinchi tartib raqamidan boshlaydi. Chiqish shu raqamni sarflaydi, qayta qo‘shilishda esa keyingi raqam ishlatiladi. Hisob kalitini almashtirish dastlabki subyekt va tartib raqamini saqlab qoladi. Amaldagi voris hisob tranzaksiyani imzolaydi va o‘zining birinchi hisob identifikatorini `originalAccountId` sifatida beradi.

## Qo‘shilish isbotini yaratish va biriktirish {#generate-and-attach-a-join-proof}

Quyidagi funksiya qo‘shilish ko‘rsatmasini tuzadi. Hamyon qatlami tranzaksiyani komissiya to‘lovi bilan imzolaydi, yuboradi va yakuniylikni kutadi.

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

`blinding` — a’zoning siri. Uni `generateKaigiBlindingV1()` yaratadi. Uni hamyonning himoyalangan omborida saqlang, chunki qo‘ng‘iroqdan chiqish uchun xuddi shu sir kerak. Isbot funksiyasi o‘zi olgan massivni tozalaydi, shuning uchun misolda uning nusxasi beriladi.

Qaytarilgan kommitment, nullifikator va avtorizatsiya — kanonik Pasta skalyar baytlari. Kommitment o‘rovchilarida faqat `commitment`, nullifikator o‘rovchilarida faqat `digest` bo‘ladi. JSON har bir skalyarni aynan 32 baytli massiv ko‘rinishida ifodalaydi. Barcha bitlarni saqlang va kanonik bo‘lmagan qiymatlarni rad eting. Skalyar natijalarni reyestrning `Hash` turi orqali o‘zgartirmang, ixtiyoriy baytlarni maydon moduli bo‘yicha qisqartirmang va bu o‘rovchilarga shaxsga ishora qiluvchi ma’lumotlarni qo‘shmang.

## Hayot siklini yakunlash {#complete-the-lifecycle}

Maxfiy `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` va `EndKaigi` ko‘rsatmalarining har biri to‘rtta qiymatning hammasini talab qiladi: kommitment, nullifikator, a’zolar ro‘yxati ildizi va isbot. `buildKaigiAuthorizationProofV1` da mos amalni ishlating va qaytgan artefaktlarni tegishli ko‘rsatma tuzuvchisiga biriktiring:

- Yaratishda `privacyMode: { mode: "ZkRosterV1" }` ishlatiladi.
- Chiqish uchun `active_commitment_hex` baytlaridan iborat `activeCommitment` ham kerak.
- Mezbon tugatishi uchun mezbonning `active_commitment_hex` baytlaridan iborat `hostCommitment` va `preRosterRoot` ham kerak. Tugatish ko‘rsatmasini isbotsiz imzolash yetarli emas.

Taklifnoma va mezbon tomonidan chiqarib yuborishda isbot bo‘lmaydi.

Isbot yaratganingizdan keyin qo‘ng‘iroq o‘zgargan bo‘lsa, tarmoq tranzaksiyani rad etadi va baribir komissiyasini undiradi. Eskirgan mezbon isboti uchun `kaigiStaleStateV1(error)` qiymat qaytaradi: kontekstni qayta o‘qing va yangi isbot yarating. Yuborish natijasi noaniq bo‘lsa, boshqa amal kerakligini hal qilishdan oldin dastlabki tranzaksiyaning yakuniyligini va undan keyingi holatni aniqlang.

`torii.streamKaigiCallEvents(callId)` funksiyasi `roster_updated`, `ended`, `relay_manifest_updated` va `usage_updated` hodisalarini bildiradi. Undan qo‘ng‘iroq haqidagi ma’lumotingizni yangilab turish uchun foydalaning.

## Mezbon kommitmentini ochish orqali foydalanishni qayd etish {#record-usage-with-the-host-opening}

Maxfiy foydalanish uchun foydalanish isboti sxemasidan (circuit) olingan alohida isbot kerak. U mezbon kommitmentining o‘sha saqlangan ochish qiymatini tarmoq, qo‘ng‘iroq, dastlabki mezbon, joriy ildiz, reyestr yuritadigan segment indeksi, musbat davomiylik, haq undirilgan gaz va foydalanish kommitmentiga bog‘laydi. Mezbonning saqlangan kommitmentini va keyingi segment indeksini autentifikatsiyalangan holatdan o‘qing. Ochiq davomiylik va gaz haqi uchun aniq `bigint` qiymatlaridan foydalaning:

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

Mezbon kommitmentning himoyalangan dastlabki ochish qiymatini `context.blinding` orqali beradi; funksiya har bir chaqiruvda shu o‘zgaruvchan ko‘rinishdan foydalanadi va uni tozalaydi. Nativ generator `context.hostCommitment` ga mos kelmaydigan ochish qiymatini rad etadi va isbotni qaytarishdan oldin uni to‘liq tekshiradi. Mezbonning faol imzolash identifikatori va o‘sha ochiq ko‘rsatkichlar bilan yuboring. Joriy ildiz, segment, tekshiruvchi siyosati va haq undirish qoidalari yozuvga ruxsat berish-bermasligini reyestrning qabul bosqichi aniqlaydi.

Bildirilgan foydalanish — mezbonning statistikasi. U pul o‘tkazmaydi.

## Tiplangan qo‘ng‘iroqlar: media kalitlari va to‘lov {#typed-calls-media-keys-and-payment}

Tarmoq boshqaruv qarori bilan `iroha.kaigi.sessions.v1` qo‘shimchasini qabul qilishi mumkin. U standart holatda faol emas. Shundan keyin yaratilgan qo‘ng‘iroqlar tiplangan qo‘ng‘iroqlar bo‘ladi. Tiplangan qo‘ng‘iroq uchun `getKaigiCall` `instance_hex` ni qaytaradi. Tiplangan qo‘ng‘iroq quyidagilarni qo‘shadi:

| Imkoniyat | Vazifasi |
| --- | --- |
| Media kaliti | Har bir a’zo shifrlangan media uchun alohida kalitning xeshini ro‘yxatdan o‘tkazadi |
| Tarif | Mezbon bir daqiqa uchun yagona narxni belgilaydi, uni o‘zgartirib bo‘lmaydi |
| Depozit | A’zo oldindan to‘laydi; u bundan ortiq yo‘qotishi mumkin emas |
| Vaucher | A’zo necha millisoniya xizmat olganini imzolaydi |
| To‘lov talabi | Mezbonga tasdiqlangan vaqt uchun, ko‘pi bilan qo‘ng‘iroqdagi vaqt uchun to‘lanadi |
| Mablag‘ni qaytarish | Depozitning qolgan qismi a’zoga qaytadi |
| O‘chirish | Yopilgan qo‘ng‘iroqni yana yetti kun o‘qish mumkin, keyin uni istalgan kishi o‘chirishi mumkin |

A’zo aynan Torii bildirgan tarif va nusxa bilan depozit ochadi, so‘ngra u bo‘yicha vaucherlarni imzolaydi:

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

Depozitni yuborishdan oldin tarifni foydalanuvchiga ko‘rsating. Mezbon narx belgilamaguncha `call.tariff` mavjud bo‘lmaydi. `cumulativeMs` depozitdan beri o‘tgan jami xizmat vaqtidir, shuning uchun har bir yangi vaucher oldingisining o‘rnini bosadi. Vaucherni mezbonga yuboring; mezbon uni `buildClaimKaigiUsageInstruction` bilan yuboradi.

## Audio va videoni uzatish {#carry-audio-and-video}

Audio va video kodekini ilovangiz ta’minlaydi. Shifrlangan media ulanishi SDK to‘plamiga bog‘liq:

- Rust SDK to‘plamida u bor. `iroha::kaigi::live::KaigiLive` tiplangan qo‘ng‘iroq a’zolarini kuzatib boradi, kalitlarni yaratadi va almashtiradi hamda har bir kadrni shifrlaydi. `kaigi-soranet` funksiyasi yoqilganda media SoraNet uzatuvchisi orqali `iroha_kaigi_route` kreytidagi markaziy tugunga boradi. Markaziy tugunda hech qachon media kaliti bo‘lmaydi.
- Boshqa SDK to‘plamlarida u yo‘q. Ular reyestr ko‘rsatmalari va isbotlarini yaratadi, media va signal ulanishini esa ilovangiz ta’minlaydi.

Kalit almashinuvida X25519 ishlatiladi, u kelajakdagi kvant kompyuteridan himoya qilmaydi.

Uzatuvchilar registri (`RegisterKaigiRelay`, `SetKaigiRelayManifest` va `ReportKaigiRelayHealth`) uzatuvchi operatorlarini hamda uchtadan sakkiztagacha uzatuvchidan iborat marshrutlarni qayd etadi. SDK mediani bunday marshrut orqali yubormaydi.

## Cheklovlar va joylashtirish uchun tasdiqlash {#limits-and-deployment-qualification}

Tiplangan qo‘ng‘iroqlar qo‘shimchasi bo‘lmagan tarmoqdagi qo‘ng‘iroqning cheklovlari:

| Resurs | Eng katta qiymat |
| --- | --- |
| Bir vaqtdagi ishtirokchilar | `4096` |
| Saqlanadigan maxfiy subyektlar | `4096` |
| Amal nullifikatorlari | `8194` |
| Foydalanish kommitmentlari | `4096` |
| Kodlangan yozuv | `1 MiB` |
| Amal qilish muddati | 24 soat |

Kodlangan yozuv sozlangan metama’lumotlar cheklovidan ham oshmasligi kerak. Qabul qilish vaqtida har bir faol a’zoning chiqishi va mezbonning tugatishi uchun joy va nullifikatorlar band qilib qo‘yiladi. Qo‘shimcha amallarga joy ochish uchun saqlangan tarix o‘chirilmaydi. Bunday qo‘ng‘iroq nomidan boshqa hech qachon foydalanib bo‘lmaydi.

Tiplangan qo‘ng‘iroq ham bir vaqtda 4,096 a’zoga ruxsat beradi va ko‘pi bilan 24 soat davom etadi. U nullifikatorlar ro‘yxatini yuritmaydi va 65,536 tagacha a’zolik yozuvini saqlaydi.

Har bir isbot sxemasida (circuit) ochiq kirish qiymatlarining aynan bitta ustuni bor:

| Isbot sxemasi | Ma’lumotlar sxemasi | Domen o‘lchami | Qatorlar |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Tugunlar har bir ochiq qatorni ishonchli kontekst bilan solishtiradi va boshqaruv tomonidan belgilangan tekshiruvchi siyosatini qo‘llaydi.

Maxfiy Kaigi qo‘ng‘iroqlari ishlab chiqarish muhiti uchun tasdiqlanmagan. Isbotlar hali mustaqil kriptografik auditdan o‘tishi, to‘liq hayot sikli esa to‘rtta validatorli joylashtirishda sinovdan o‘tkazilishi kerak.
