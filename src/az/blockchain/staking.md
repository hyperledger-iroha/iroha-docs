---
translation_locale: az
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Validatorlar və steykinq {#validators-and-staking}

Validatorlar blokları təklif edən, yoxlayan və yekunlaşdıran qovşaqlardır. Nominasiyalı steyk sübutu (NPoS) şəbəkəsində hesablar XOR kilidləməklə bu rolu yerinə yetirmək hüququ qazanır. Digər hesablar öz XOR-unu həvalə etməklə validatora dəstək verə bilər. Bu səhifə necə qoşulmağı, seçkilərin və mükafatların necə işlədiyini, vəsaitin necə çıxarıldığını və validatorun qaydaları pozduğu halda nə baş verdiyini izah edir.

Bu səhifə imzalanmış genezisi NPoS konsensusunu seçən şəbəkələrə, məsələn, SORA Nexus-a aiddir. İcazəli şəbəkədə validatorları inzibatçılar seçir və heç kim steyk qoymur. Bax: [İcazəli şəbəkənin idarə edilməsi](/az/blockchain/governance.md#governing-a-permissioned-network) və [Qovşaqların idarə edilməsi](/az/guide/configure/peer-management.md).

::: warning Buraxılış statusu

Qeydiyyat, steykinq, seçkilər, maliyyələşdirilmiş mükafatlar və cərimələr reallaşdırılıb. Validatorların epoxalar arasında rotasiyasının real istismar şəbəkələri üçün yararlılığı hələ təsdiqlənməyib.

:::

## Terminlər {#terms}

| Termin | Mənası |
| --- | --- |
| Validatorun hesabı | Validatorun qeydiyyatına və öz steykinə sahib olan hesab |
| Qovşağın kimliyi | Həmin validatorun adından səs verən qovşağın konsensus açarı |
| Öz steyki | Validatorun hesabının özünə girov qoyduğu XOR |
| Nominasiya | Başqa hesabın validatora həvalə etdiyi XOR |
| Epoxa | Seçkilər arasında sabit sayda blok, standart olaraq 3,600 |
| Komitə | Bir epoxa ərzində səs verən validatorlar |
| Eskrou | Girov qoyulmuş XOR-u saxlayan reyestr hesabı |
| Zolaq | İcra zolağı. `0` nömrəli zolaq əsas komitəni seçən qlobal zolaqdır |

Bütün steyk genezisin şəbəkə üçün müəyyən etdiyi XOR aktivi ilə qoyulur. Məbləğlərin doqquza qədər onluq yeri ola bilər.

## Seçkilər necə işləyir {#how-elections-work}

<EpochTimeline>

1. `E` epoxası ərzində cari komitə səs verir.
2. `E` epoxasının son bloku namizədləri dondurur və növbəti komitəni seçir.
3. `E + 1` epoxası ərzində seçilmiş validatorlar açarlarını hazırlayır.
4. Onların hamısı hazırdırsa, `E + 2` epoxasının əvvəlindən səs verirlər. Əks halda cari komitə qalır.

</EpochTimeline>

Yeni validatorların səs verməzdən əvvəl açarlarını hazırlaya bilməsi üçün seçki iki epoxa çəkir. `E` epoxasının sonundakı seçki belə keçir:

1. **Namizədlərin dondurulması.** `E` epoxasının son blokunda reyestr qeydiyyatdan keçmiş validatorları həmin blokdan əvvəlki vəziyyətdən oxuyur.
2. **Süzgəcdən keçirmə.** Qeydiyyatı bütün hədəf epoxasını əhatə edən, açarı və sahiblik sübutu etibarlı olan, öz steyki isə `min_self_bond` dəyərinə çatan namizəd siyahıda qalır.
3. **Sıralama.** Reyestr qalan hər namizədə şəbəkənin, epoxanın, təsadüfi ilkin dəyərin və qovşaq kimliyinin heşindən alınan yer verir. İlkin dəyər şəbəkənin hədli təsadüfilik mənbəyindən gəlir.
4. **Seçim.** Ən yaxşı yer tutan namizədlər `max_validators` həddinə qədər növbəti komitəni təşkil edir. Komitənin ölçüsü həmişə `3f + 1` olur: 4, 7, 10 və bu qayda ilə 31-ə qədər.
5. **Hazırlıq.** `E + 1` epoxası ərzində seçilmiş validatorlar təsadüfilik mənbəyinin ortaq açarlarını yaradır və onlara sahib olduqlarını sübut edir.
6. **Aktivləşdirmə və ya saxlama.** `E + 1` epoxasının sonunda cari komitə nəticəni sertifikatlaşdırır. Seçilmiş validatorların hər biri hazırdırsa, `E + 2` epoxasında yeni komitə səs verir. Biri belə çatışmırsa, cari komitə qalır.

Steyk validatora seçilmək hüququ verir. O, əlavə səs və ya daha yüksək ehtimal qazandırmır: uyğun namizədlərin hamısının şansı eynidir və komitənin hər üzvünün bir səsi var.

Məsələn, 12 namizədin uyğun olduğunu və `max_validators` dəyərinin 31 olduğunu fərz edək. Reyestr 10 namizəd seçir, çünki 12 namizədin doldura biləcəyi ən böyük `3f + 1` ölçüsü 10-dur.

Hazırlıq sübutunu vaxtında verməyən validatorun statusu `AwaitingReadiness` olur. Sahibi qeydiyyatı `iroha app staking rebind` ilə yeniləyənə qədər yeni seçkilər onu nəzərə almır.

## Validatorlar sırasına qoşulma {#become-a-validator}

Sizə sinxronlaşdırılmış qovşaq, onun konsensus üçün şəxsi açarı və öz steykiniz və komissiyalar üçün kifayət qədər XOR saxlayan validatorun hesabı lazımdır.

### 1. Planın hazırlanması {#_1-prepare-a-plan}

Hər steykinq ödənişi üçün pul planı lazımdır: bu, dəqiq hesabları, məbləği və bitmə hündürlüyünü sabitləyən kiçik fayldır. Siz onu tranzaksiya ilə birlikdə imzalayırsınız, ona görə də həmin faktlardan hər hansı biri dəyişibsə, reyestr ödənişi rədd edir. Sorğunuzu fayla yazın:

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

Sonra planı qovşaqdan istəyin:

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

Cavabda müşahidə edilən blok, balansınız və plan olur. Onları yoxlayın və `plan.value` obyektini `candidate-plan.json` kimi saxlayın. Bu əmr reyestri yalnız oxuyur.

`valid_for_blocks` ən çoxu bir epoxa ola bilər. Digər əməliyyat növləri `Bond`, `FinalizeUnbond` və `ClaimRewards` növləridir.

### 2. Qeydiyyat {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

Aktivləşmə hündürlüyü plandakı ilə eyni olmalıdır. Açar faylı yalnız sizin oxuya bildiyiniz (`0600` rejimli) fayla aparan mütləq yol kimi göstərilməlidir. Əmr qeydiyyatı qovşaq açarı ilə imzalayır, ona görə də razılığınız olmadan heç kim qovşağınızı qeydiyyatdan keçirə bilməz.

`--delegation-limit-xor` və `--operator-commission-bps` həvalə şərtlərinizi təyin edir. Limit bütün nominasiyaların cəminə yuxarı hədd qoyur. Komissiya mükafatların steyk qoyanlara ödənişdən əvvəl sizə çatan payıdır və faizin yüzdə biri ilə ölçülür, yəni `500` 5% deməkdir. Bu şərtlər qeydiyyat müddətində dəyişmir. Nominasiya qəbul etməmək üçün hər iki seçimi yazmayın.

### 3. Komitəyə hazırlıq {#_3-prepare-for-the-committee}

Qeydiyyatınız `PendingActivation` statusu ilə başlayır və aktivləşmə hündürlüyündə `Active` olur. Seçki sizi seçdikdə qovşağınız növbəti epoxada açar yaratma mərasimində iştirak etməlidir. Gedişatı bununla izləyin:

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

Etimadnamələrinizi və hazırlıq sübutunuzu `iroha app nexus public-lane committee-submit --file operation.json` ilə göndərin. `H` hündürlüyündə başlayan komitə üçün etimadnamələriniz `H - 3`, hazırlıq sübutunuz isə `H - 2` hündürlüyünə qədər bloka düşməlidir.

### Validatorların statusları {#validator-statuses}

| Status | Mənası |
| --- | --- |
| `PendingActivation` | Qeydiyyatdan keçib, aktivləşmə hündürlüyünü gözləyir |
| `Active` | Seçilmək hüququ var |
| `AwaitingReadiness` | Hazırlıq sübutunu buraxıb və qeydiyyatı yeniləməlidir |
| `Exiting` | Çıxır, vəsaitin buraxılma vaxtını gözləyir |
| `Exited` | Buraxılma vaxtı keçib və komitə öhdəliyi qalmayıb |
| `Slashed` | Cərimələnib və yeni seçkilərdən çıxarılıb |

## Validatora steykin həvalə edilməsi {#delegate-to-a-validator}

Əvvəlcə validatorun şərtlərini oxuyun:

```bash
iroha app nexus public-lane validators --lane 0
```

`Bond` planını hazırlayın, sonra nominasiyanı validatorun qeydiyyatdan keçirdiyi eyni şərtlərlə imzalayın:

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

Şərtləri imzalamağınız onlarla razılaşdığınızı sübut edir. Şərtlər fərqli olduqda, nominasiya validatorun limitini aşdıqda və ya yaranan steykiniz `min_nomination_bond` dəyərindən aşağı olduqda reyestr onu rədd edir.

Nominasiya edilmiş validatorun cərimələnməsi mümkündür və bu halda sizin steykiniz də dəyərini itirə bilər. Həvalə etməzdən əvvəl [Cərimələr](#penalties) bölməsini oxuyun.

## Mükafatlar {#rewards}

Validatorlar istifadəçilərin ödədiyi komissiyalardan qazanır. Protokol mükafatlar üçün yeni XOR yaratmır.

1. İdarəetmə ilə təsdiqlənən yoxlama komissiyası siyasətinə əsasən şəbəkə siyasətin ödəniş aktivi ilə edilən ödənişlər üçün komissiya tutur.
2. İdarəetmə ilə təsdiqlənən müqavilə toplanmış komissiyaları XOR-a çevirir.
3. Reyestr aldığı XOR-u qorunan mükafat fonduna yerləşdirir və onu validatorların hər birinin təqvim ayı ərzində xidmət etdiyi bloklara görə bölür.
4. Validatorların hər biri üçün əvvəlcə operator komissiyası ödənilir. Qalanı validatorla nominatorlar arasında girov qoyduqları steykə mütənasib bölünür.

Məsələn, validatorun bir aylıq qazancı 100 XOR-dur. Girov qoyulmuş steykin 20%-i onun özünə, 30%-i və 50%-i isə iki nominatora məxsusdur:

| Komissiya | Validatorun payı | Birinci nominator | İkinci nominator |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

Mükafatlar həmin vaxt saxladığınız steyk üçün avtomatik hesablanır. Çıxardığınız steyk çıxarışı planlaşdırdığınız blokdan etibarən qazanc gətirmir.

Şəbəkə mükafatları yalnız idarəetmə yoxlama komissiyası siyasətini və ödəniş quruluşunu qüvvəyə mindirdikdən sonra ödəyir. Bax: [SORA Parlamenti](/az/blockchain/governance.md#sora-parliament).

### Mükafatların alınması {#claim-rewards}

Balansınızı Torii vasitəsilə `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>` marşrutunda yoxlayın. Məbləğ siyasətin ödəniş həddinə çatdıqda `claimable` sahəsi doğru dəyər alır. Daha kiçik məbləğlər sizin üçün ayrılmış qalır və toplanmağa davam edir.

`ClaimRewards` planını hazırlayın, sonra mükafatı tələb edin:

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

Tələbi yalnız mükafatı alan imzalaya bilər. Tələblərin son müddəti yoxdur.

## Steykin çıxarılması {#withdraw-stake}

Çıxarış aralarında gözləmə müddəti olan iki tranzaksiya tələb edir:

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

Unikal sorğu heşi seçin və onu saxlayın, çünki ikinci əmrə lazım olacaq. Buraxılma vaxtı birinci tranzaksiyadan ən azı `unbonding_delay_ms` sonra olmalıdır. Reyestr vəsaiti yalnız hər iki şərt yerinə yetirildikdə ödəyir:

- buraxılma vaxtı keçib
- steyk dəstəklədiyi bloklara görə artıq cərimələnə bilməz

İkinci şərt birincidən uzun çəkə bilər. Standart parametrlərlə o, steykin dəstəklədiyi son blokdan sonra daha 10,800 blok əlavə edir. Vaxtı çatmış çıxarışın son müddəti yoxdur.

Qismən çıxarışdan sonra ən azı `min_nomination_bond` qədər nominasiya qalmalıdır. Əks halda onun hamısını çıxarın.

## Validatorlar dəstindən çıxma {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

Çıxış validatoru sonrakı seçkilərdən kənarlaşdırır. O, artıq planlaşdırılmış xidməti dayandırmır. Cari komitə səlahiyyəti təhvil verənə qədər qovşağı işlək saxlayın: validatorun səs verməsi o vaxta qədər davam edir və onu hələ də cərimələmək mümkündür. Onu əvəz edən komitə hazır deyilsə, cari komitə yerində qalır.

Sonra öz steykinizi yuxarıda təsvir edildiyi kimi çıxarın. Öz steykinizin sonuncu hissəsini çıxarmaq da çıxışı başladır. Reyestr qovşağın kimliyini yalnız qeydiyyatdakı bütün steyk ödənildikdən sonra azad edir. Sonradan qayıtmaq üçün yeni qovşaq kimliyi ilə qeydiyyatdan keçin.

## Cərimələr {#penalties}

İmzalanmış dəlil validatorun konsensus qaydalarını pozduğunu sübut etdikdə o, cərimələnir, yəni steykinin bir hissəsini itirir.

| Dəlil | Validatorun imzaladığı |
| --- | --- |
| Ziddiyyətli təkliflər | Eyni hündürlük və raund üçün iki fərqli təklif |
| Ziddiyyətli səslər | Eyni dövrədə iki fərqli səs |
| Ziddiyyətli vaxt aşımı mesajları | Eyni raund üçün bir-birinə zidd iki vaxt aşımı mesajı |
| Etibarsız təklif | İmzalanmış sahələri protokolu pozan təklif |
| Ziddiyyətli sertifikatlar | Eyni raundda fərqli bloklar üçün Commit sertifikatları |

Fərqli raundlardan olan iki Commit sertifikatı da təhlükəsizliyin pozulduğunu sübut edir, lakin buna kimin səbəb olduğunu göstərmir. Reyestr onları cəriməsiz qeydə alır. Oflayn olmaq dəlil sayılmır və cərimələnmir.

### Dəlildən cəriməyə {#from-evidence-to-penalty}

1. Qovşaqlar dəlilləri konsensus şəbəkəsi üzərindən mübadilə edir. Onları göndərmək üçün tranzaksiya və ya API yoxdur.
2. Validatorlardan biri dəlili bloka daxil edir, hamısı isə imzaları yoxlayır. Reyestr onu `pending` statusu ilə qeydə alır. Dəlil pozuntudan sonra `evidence_horizon_blocks` sayda blok keçənə qədər qəbul edilir.
3. `slashing_delay_blocks` keçdikdən sonra reyestr cəriməni blokun əvvəlində tətbiq edir və dəlili `applied` kimi qeyd edir. Bunu heç nə ləğv edə bilməz.

Cərimə pozuntu hündürlüyündə validatoru dəstəkləyən steykin `max_slash_bps` payıdır. Genezis şablonlarındakı standart siyasət 10,000, yəni 100% təyin edir. Əvvəlcə validatorun öz steyki tutulur. Qalan cərimə nominatorlardan steyklərinə mütənasib tutulur. Pozuntudan sonra əlavə edilmiş steykə toxunulmur, lakin çıxarılmaqda olan steyk hələ də cərimə kimi tutula bilər. Tutulan vəsait siyasətdə göstərilən toplayıcı hesaba gedir. Cərimə həmçinin validatoru sonrakı seçkilərdən kənarlaşdırır.

Operator qeydə alınmış dəlilləri oxuya bilər:

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

Model əl ilə tətbiq edilən cərimələr üçün `SlashPublicLaneValidator` təlimatını da müəyyən edir. Daxili icraçı onu yalnız genezisdə qəbul edir.

## Parametrlər {#parameters}

Steykinqi iki zəncirdaxili parametr idarə edir. Hər ikisini genezis təyin edir.

`sumeragi_npos_parameters` seçkiləri və dəlilləri idarə edir:

| Sahə | Standart dəyər | Mənası |
| --- | --- | --- |
| `max_validators` | `31` | Komitənin ən böyük ölçüsü, 4-dən 31-ə qədər `3f + 1` dəyəri |
| `min_self_bond` | `1000` | Seçilmək üçün ən kiçik öz steyki |
| `min_nomination_bond` | `1` | Ən kiçik nominasiya |
| `epoch_length_blocks` | `3600` | Epoxadakı bloklar, genezisdən sonra dəyişmir |
| `evidence_horizon_blocks` | `7200` | Dəlilin qəbul edildiyi müddət, genezisdən sonra dəyişmir |
| `slashing_delay_blocks` | `3600` | Cərimədən əvvəl gözləmə, genezisdən sonra dəyişmir |

`public_lane_staking_v1` vəsaiti idarə edir. Aşağıdakı dəyərlər genezis alətlərinin yazdığı standart dəyərlərdir:

| Sahə | Standart dəyər | Mənası |
| --- | --- | --- |
| `min_validator_stake` | `1` | Ən kiçik ilkin steyk. `min_self_bond` da tətbiq olunur |
| `unbonding_delay_ms` | `0` | Çıxarışın ödənilməsindən əvvəl ən az gözləmə vaxtı |
| `max_slash_bps` | `10000` | Cərimə, faizin yüzdə biri ilə |
| `max_stake_shares_per_validator` | `256` | Bir validatora düşən steyk sahibləri |
| `max_pending_unbonds_per_share` | `8` | Bir validatorda hər steyk sahibinin açıq çıxarışları |

Şəbəkələr öz dəyərlərini seçir. Məsələn, Taira genezis şablonu `unbonding_delay_ms` parametrini 1,814,400,000, yəni 21 gün təyin edir. Cari dəyərləri `iroha ledger parameter list all` ilə oxuyun.

Hər qovşağın `[nexus.staking]` konfiqurasiyası zolaqların validatorları necə aldığını seçir. Açıq zolaqlar `public_validator_mode = "stake_elected"`, məhdud zolaqlar isə `restricted_validator_mode = "admin_managed"` istifadə edir.

## API və monitorinq {#apis-and-monitoring}

| Marşrut | Nə qaytarır |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | Validatorları, qovşaqları, steyki və statusu |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | Steyk paylarını və gözləyən çıxarışları |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | Bir hesabın alınmamış mükafatlarını |
| `POST /v1/nexus/staking/prepare` | Bir steykinq ödənişi üçün dəqiq planı |
| `GET /v1/sumeragi/evidence` | Operatorlar üçün qeydə alınmış dəlilləri |

Faydalı Prometheus metrikaları sırasında `nexus_public_lane_validator_total`, `nexus_public_lane_validator_activation_total`, `nexus_public_lane_stake_bonded`, `nexus_public_lane_unbond_pending` və `nexus_public_lane_slash_total` var.

Steykinq təlimatları [məlumat modelinin mənbə kodunda](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs) sadalanır.

## Əlaqəli mövzular {#related-topics}

- [Konsensus](/az/blockchain/consensus.md)
- [İdarəetmə və icra mühiti yeniləmələri](/az/blockchain/governance.md)
- [Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md)
- [Açıq zolaqda steykinq spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
