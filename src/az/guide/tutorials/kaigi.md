---
translation_locale: az
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Tətbiqə Kaigi zənglərinin əlavə edilməsi {#add-kaigi-calls-to-an-application}

Kaigi zəngi Iroha-da qeydə alır: onu kimin təşkil etdiyini, zəngdə kimlərin olduğunu, xidmətin nə qədər çəkdiyini və nə vaxt bitdiyini. Ondan görüşə kimin qoşula biləcəyini idarə etmək, üzvlüyü sübut etmək və istifadə haqqında hesabat vermək üçün istifadə edin. Reyestr heç vaxt audio və ya video daşımır.

Zəngin iki məxfilik rejimindən biri olur. `Transparent` zəngdə hər əməliyyat üçün imza kifayətdir. `ZkRosterV1` rejimi zəngin həyat dövrünün hər əməliyyatı və hər istifadə qeydi üçün həm də sübut tələb edir. Pulqabının imzası tranzaksiyanı autentifikasiya edir, sübut isə imzalayanın məhz bu üzvə və bu zəngə aid gizli dəyəri bildiyini göstərir.

Tranzaksiyaları imzalayanlar, iştirakçıların ilkin hesabları, üzv siyahısının kommitmentləri, əməliyyatların vaxtı, müddət və hesablanmış gas reyestrdə görünən qalır. Bu sübutlar tranzaksiyanın göndərilməsini anonim etmir, üzvlüyü və ya hesablanmış məbləğləri gizlətmir və müəyyən audio və ya video axınının baş verdiyini təsdiq etmir.

## Zəng necə işləyir {#how-a-call-works}

<FlowScene name="kaigiCall">

1. Təşkilatçı reyestrdə zəngi yaradır.
2. Təşkilatçı iştirakçını dəvət edir.
3. İştirakçı qoşulur.
4. Təşkilatçı zəngin nə qədər davam etdiyini bildirir.
5. İştirakçı ayrılır.
6. Təşkilatçı zəngi bitirir.

</FlowScene>

| Addım | Kim imzalayır | Təlimat | Nəticə |
| --- | --- | --- | --- |
| Yaratmaq | Təşkilatçı | `CreateKaigi` | Zəng ən çoxu 24 saat mövcud olur |
| Dəvət etmək | Təşkilatçı | İştirakçının adını göstərən `JoinKaigi` | Bir dəfə qoşulmaq icazəsi |
| Qoşulmaq | İştirakçı | `JoinKaigi` | İştirakçı üzv olur |
| İstifadəni bildirmək | Təşkilatçı | `RecordKaigiUsage` | Müddət və gas ümumi cəmlərə əlavə olunur |
| Ayrılmaq | İştirakçı | `LeaveKaigi` | İştirakçı daha üzv deyil |
| Çıxarmaq | Təşkilatçı | İştirakçının adını göstərən `LeaveKaigi` | Üzv və ya dəvət silinir |
| Bitirmək | Təşkilatçı | `EndKaigi` | Zəng bağlanır |

Standart olan `Authenticated` otağı üçün dəvət lazımdır. `Public` otağına hər kəs qoşula bilər, çıxarılmış hesab isə təşkilatçı onu dəvət edənə qədər qadağada qalır. 24 saatdan sonra istənilən qeydiyyatlı hesab zəngi bitirə bilər.

Təşkilatçı zəngin domeninin sahibi olmalı və ya həmin domen üçün `CanModifyDomainMetadata` icazəsinə malik olmalıdır.

## CLI ilə məxfi zəngin sınanması {#try-a-private-call-with-the-cli}

Yaradılmış [lokal şəbəkədə](/az/guide/tutorials/index.md#prepare-a-local-network) məxfi zənglər əlavə quraşdırma olmadan işləyir və onun müştəri hesabı `universal.universal` domenində zəng təşkil edə bilər. Əvvəlcə iştirakçının müştəri konfiqurasiyasını yaradın və ona bir qədər XOR göndərin. Məxfi addım sıfır bilik sübutu daşıyır və lokal şəbəkədə təxminən 20 XOR tutur, ona görə də bir zəng üçün 100 XOR kifayətdir:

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

Təşkilatçı zəngi yaradır və iştirakçını dəvət edir:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

İştirakçı öz müştəri konfiqurasiyası və gizli dəyər faylı ilə qoşulur və ayrılır:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

Təşkilatçı istifadəni bildirir və zəngi bitirir. Bildirilən vaxt zəngin faktiki müddətindən uzun ola bilməz:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI gizli dəyər faylını ilk istifadədə yaradır. Onu saxlayın: zəngdən ayrılmaq və ya onu bitirmək üçün eyni gizli dəyər lazımdır. `app kaigi show` zəngi, `app kaigi standing` isə öz üzvlüyünüzü göstərir.

Iroha repozitoriyasındakı `scripts/kaigi_demo.sh` müvəqqəti şəbəkədə tam məxfi zəngi icra edir.

## İnteqrasiyanın hazırlanması {#prepare-the-integration}

Bu səhifənin qalan hissəsi JavaScript SDK-sından istifadə edir. Python, Swift, Kotlin, Java, C# və Rust eyni sübut və təlimat funksiyalarına malikdir. Rust-da `iroha::kaigi` modulundan başlayın. Digərlərində `KaigiPrivateCallsV1`, `KaigiBlindingV1` və `KaigiSessionCallsV1` ilə başlayın.

Qovşaqla eyni mənbə reviziyasından olan JavaScript SDK-sından və nativ əlavədən istifadə edin. Əvvəlcə [paketi](/az/guide/tutorials/javascript.md) nativ əlavəsi ilə birlikdə yığın.

`buildKaigiAuthorizationProofV1` və `buildKaigiUsageProofV1` nativ Node bağlamasını tələb edir. Brauzer kodu sübutun yaradılmasına və imzalamaya cavabdeh olan etibarlı lokal tətbiq komponentini çağırmalıdır. Brauzer giriş nöqtəsi bu sübutları yaratmır.

Məxfi zəngləri qəbul edən şəbəkənin iki yoxlama açarı var: biri həyat dövrü əməliyyatları, digəri isə istifadə üçündür. Zəncirdəki `zk_validity_policy_v1` parametri onları `proofs.kaigi_authorization_vk` və `proofs.kaigi_usage_vk` sahələrində göstərir. Hər iki açarı genezis blokunda quraşdırın. Onlar qovşaq konfiqurasiyası deyil.

## Zəngin mötəbər vəziyyətinin oxunması {#read-the-authoritative-context}

Sübut yalnız zəngin dəqiq həmin vəziyyəti üçün etibarlıdır. Sübutu yaratmazdan dərhal əvvəl bu vəziyyəti Torii-dən oxuyun:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` dəyəri `<domain>:<call-name>` mətn formasındadır, məsələn, `universal.universal:standup`. Sorğu imzalanır və cavab yalnız onu imzalayan hesabı əhatə edir. Metod naməlum zəng üçün `null` qaytarır.

| Sahə | Nə üçündür |
| --- | --- |
| `admission_granted` | Zəngin bu hesaba qoşulmağa icazə verib-vermədiyi |
| `original_account_id` | Sübutun `subjectId` dəyəri |
| `sequence` | Sübutun `participationSequence` dəyəri |
| `active_commitment_hex` | Ayrılmaq və ya bitirmək üçün lazım olan, saxlanılmış kommitmentiniz |
| `roster_root_hex` | Təşkilatçının bitirmə və istifadə sübutlarının `preRosterRoot` dəyəri |

`host_account_id` yalnız təşkilatçı və üzvlər üçün mövcuddur. İlk dəfə qoşulan şəxs təşkilatçının hesab ID-sini dəvətdən götürür.

Hər əməliyyat vəziyyətin fərqli hissəsini bağlayır:

| Əməliyyat | Bağlanan vəziyyət | Sübut nə vaxt köhnəlir |
| --- | --- | --- |
| `hostCreate` | Sıfır ardıcıllıq nömrəsi və üzv siyahısının boş kökü `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Adı başqa zəng tutur |
| `join` | İştirakçının ardıcıllıq nömrəsi, saxlanılmış kommitment olmadan | Öz üzvlük vəziyyətiniz dəyişir |
| `leave` | İştirakçının ardıcıllıq nömrəsi və saxlanılmış kommitmenti | Öz üzvlük vəziyyətiniz dəyişir |
| `hostEnd` | Sıfır ardıcıllıq nömrəsi, təşkilatçının saxlanılmış kommitmenti və üzv siyahısının kökü | Üzv siyahısının kökü dəyişir |

İştirakçının başlanğıc ardıcıllıq nömrəsi birdir. Ayrılmaq həmin nömrəni sərf edir, yenidən qoşulmaq isə növbəti nömrədən istifadə edir. Hesabın açarının dəyişdirilməsi ilkin subyekti və ardıcıllıq nömrəsini saxlayır. Aktiv varis hesab tranzaksiyanı imzalayır və özünün ilk hesab ID-sini `originalAccountId` kimi ötürür.

## Qoşulma sübutunun yaradılması və əlavə edilməsi {#generate-and-attach-a-join-proof}

Aşağıdakı funksiya qoşulma təlimatını qurur. Pulqabı səviyyəsi tranzaksiyanı komissiya ödənişi ilə birlikdə imzalayır, göndərir və yekunluğu gözləyir.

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

`blinding` üzvün gizli dəyəridir. Onu `generateKaigiBlindingV1()` yaradır. Dəyəri pulqabının qorunan yaddaşında saxlayın, çünki zəngdən ayrılmaq üçün eyni gizli dəyər lazımdır. Sübut funksiyası aldığı massivi təmizləyir, ona görə də nümunə onun surətini ötürür.

Qaytarılan kommitment, nullifikator və avtorizasiya kanonik Pasta skalyarlarının baytlarıdır. Kommitment örtüklərində yalnız `commitment`, nullifikator örtüklərində isə yalnız `digest` olur. JSON hər skalyarı dəqiq 32 baytlıq massiv kimi göstərir. Bütün bitləri saxlayın və kanonik olmayan dəyərləri rədd edin. Skalyar çıxışları reyestrin `Hash` tipi vasitəsilə çevirməyin, ixtiyari baytları sonlu meydanın modulu üzrə qalığa gətirməyin və bu örtüklərə kimlik işarələri əlavə etməyin.

## Həyat dövrünün tamamlanması {#complete-the-lifecycle}

Məxfi `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` və `EndKaigi` təlimatlarının hər biri tam dördlük tələb edir: kommitment, nullifikator, üzv siyahısının kökü və sübut. `buildKaigiAuthorizationProofV1` funksiyasında uyğun əməliyyatdan istifadə edin və qaytarılan artefaktları müvafiq təlimat qurucusuna əlavə edin:

- Yaratma `privacyMode: { mode: "ZkRosterV1" }` dəyərindən istifadə edir.
- Ayrılma üçün `active_commitment_hex` dəyərinin baytları olan `activeCommitment` də lazımdır.
- Təşkilatçının zəngi bitirməsi üçün təşkilatçının `active_commitment_hex` dəyərinin baytları olan `hostCommitment` və `preRosterRoot` da lazımdır. Bitirmə təlimatını sübutu olmadan imzalamaq kifayət etmir.

Təşkilatçının etdiyi dəvət və çıxarma sübut daşımır.

Siz sübutu yaratdıqdan sonra zəng dəyişibsə, şəbəkə tranzaksiyanı rədd edir və yenə də komissiyasını tutur. `kaigiStaleStateV1(error)` təşkilatçının köhnəlmiş sübutu üçün dəyər qaytarır: konteksti yenidən oxuyun və yeni sübut yaradın. Göndərmənin nəticəsi qeyri-müəyyəndirsə, başqa əməliyyatın lazım olub-olmadığına qərar verməzdən əvvəl ilkin tranzaksiyanın yekunluğunu və onun yaratdığı vəziyyəti öyrənin.

`torii.streamKaigiCallEvents(callId)` metodu `roster_updated`, `ended`, `relay_manifest_updated` və `usage_updated` hadisələrini bildirir. Zəngin sizdəki görünüşünü yeniləmək üçün ondan istifadə edin.

## Təşkilatçı açılışı ilə istifadənin qeydə alınması {#record-usage-with-the-host-opening}

Məxfi istifadə qeydi istifadə sxemindən alınan ayrıca sübut tələb edir. O, təşkilatçının eyni saxlanılmış kommitmentinin açılışını şəbəkəyə, zəngə, ilkin təşkilatçıya, cari kökə, reyestrin idarə etdiyi seqment indeksinə, müsbət müddətə, hesablanmış gas miqdarına və istifadə kommitmentinə bağlayır. Təşkilatçının saxlanılmış kommitmentini və növbəti seqment indeksini autentifikasiya olunmuş vəziyyətdən oxuyun. Açıq müddət və gas haqqı üçün dəqiq `bigint` dəyərlərindən istifadə edin:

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

Təşkilatçı ilkin qorunan açılışı `context.blinding` vasitəsilə ötürür; funksiya hər çağırışda həmin dəyişdirilə bilən massivi istifadə edib təmizləyir. Nativ generator `context.hostCommitment` dəyərinə uyğun olmayan açılışı rədd edir və tam sübutu qaytarmazdan əvvəl yoxlayır. Təşkilatçının aktiv imzalama kimliyi və eyni açıq göstəricilərlə göndərin. Cari kökün, seqmentin, yoxlayıcı siyasətinin və hesablama qaydalarının qeydə icazə verib-vermədiyini reyestrin qəbul mərhələsi müəyyən edir.

Bildirilən istifadə təşkilatçının statistikasıdır. O, heç bir vəsaiti hərəkət etdirmir.

## Tipləşdirilmiş zənglər: media açarları və ödəniş {#typed-calls-media-keys-and-payment}

Şəbəkə `iroha.kaigi.sessions.v1` əlavəsini idarəetmə qərarı ilə qəbul edə bilər. O, standart olaraq aktiv deyil. Əlavə qəbul edildikdən sonra yaradılan zənglər tipləşdirilmiş zənglərdir. Tipləşdirilmiş zəng üçün `getKaigiCall` metodu `instance_hex` dəyərini qaytarır. Tipləşdirilmiş zəng bunları əlavə edir:

| Xüsusiyyət | Nə edir |
| --- | --- |
| Media açarı | Hər üzv şifrələnmiş media üçün ayrıca açarın heşini qeydiyyatdan keçirir |
| Tarif | Təşkilatçı dəqiqə üçün bir qiymət təyin edir və bu qiymət dəyişə bilməz |
| Depozit | Üzv əvvəlcədən ödəyir; bu, onun itirə biləcəyi ən böyük məbləğdir |
| Vauçer | Üzv neçə millisaniyəlik xidmət aldığını imzalayır |
| Tələb | Təşkilatçıya təsdiqlənən vaxt üçün, ən çoxu zəngdə keçirilən vaxt qədər ödənilir |
| Geri qaytarma | Depozitin qalığı üzvə qayıdır |
| Silinmə | Bağlanmış zəng yeddi gün oxuna bilir, sonra onu hər kəs silə bilər |

Üzv depoziti məhz Torii-nin bildirdiyi tarif və nüsxə ilə açır, sonra onun üçün vauçerlər imzalayır:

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

Depoziti göndərməzdən əvvəl tarifi istifadəçiyə göstərin. Təşkilatçı qiymət təyin edənə qədər `call.tariff` mövcud olmur. `cumulativeMs` depozitdən sonrakı ümumi xidmət vaxtıdır, ona görə də hər yeni vauçer əvvəlkini əvəz edir. Vauçeri təşkilatçıya göndərin; təşkilatçı onu `buildClaimKaigiUsageInstruction` ilə təqdim edir.

## Audio və videonun ötürülməsi {#carry-audio-and-video}

Audio və video kodekini tətbiqiniz təmin edir. Şifrələnmiş media bağlantısı isə SDK-dan asılıdır:

- Rust SDK-sında bu bağlantı var. `iroha::kaigi::live::KaigiLive` tipləşdirilmiş zəngin üzvlərini izləyir, açarları yaradıb əvəz edir və hər kadrı şifrələyir. `kaigi-soranet` xüsusiyyəti ilə media SoraNet retranslyatorundan keçərək `iroha_kaigi_route` crate-indəki mərkəzi qovşağa çatır. Mərkəzi qovşaqda heç vaxt media açarı olmur.
- Digər SDK bu bağlantını təmin etmir. Onlar reyestr təlimatlarını və sübutları yaradır, media və siqnal bağlantısını isə tətbiqiniz təmin edir.

Açar mübadiləsi X25519 alqoritmindən istifadə edir və bu alqoritm gələcəkdəki kvant kompüterindən qorumur.

Retranslyator reyestri (`RegisterKaigiRelay`, `SetKaigiRelayManifest` və `ReportKaigiRelayHealth`) retranslyator operatorlarını və üçdən səkkizə qədər retranslyatordan ibarət marşrutları qeydə alır. SDK medianı belə marşrutla göndərmir.

## Məhdudiyyətlər və yerləşdirmə üçün yararlılıq {#limits-and-deployment-qualification}

Tipləşdirilmiş zəng əlavəsi olmayan şəbəkədəki zəngin bu məhdudiyyətləri var:

| Resurs | Maksimum |
| --- | --- |
| Eyni vaxtda iştirakçılar | `4096` |
| Saxlanılan məxfi subyektlər | `4096` |
| Əməliyyat nullifikatorları | `8194` |
| İstifadə kommitmentləri | `4096` |
| Kodlaşdırılmış qeyd | `1 MiB` |
| Mövcudluq müddəti | 24 saat |

Kodlaşdırılmış qeyd konfiqurasiyadakı metaməlumat limitinə də sığmalıdır. Qəbul mərhələsi hər aktiv üzvün ayrılması və təşkilatçının zəngi bitirməsi üçün yer və nullifikatorlar rezerv edir. Daha çox əməliyyata yer açmaq üçün saxlanılan tarixçə silinmir. Belə zəngin adından bir daha heç vaxt istifadə etmək olmaz.

Tipləşdirilmiş zəng də eyni vaxtda 4,096 üzvə icazə verir və ən çoxu 24 saat davam edir. O, nullifikatorlar siyahısı aparmır və 65,536-ya qədər üzvlük yazısı saxlayır.

Hər sübut sxemində dəqiq bir açıq giriş sütunu var:

| Sübut sxemi | Məlumat sxemi | Domen ölçüsü | Sətirlər |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Qovşaqlar hər açıq sətri mötəbər kontekstlə müqayisə edir və idarəetmə ilə təsdiqlənən yoxlayıcı siyasətini tətbiq edir.

Məxfi Kaigi zənglərinin real istismar üçün yararlılığı təsdiqlənməyib. Sübutlar hələ müstəqil kriptoqrafik auditdən keçməli, tam həyat dövrü isə dörd validatorla aparılan yerləşdirmədə sınaqdan keçirilməlidir.
