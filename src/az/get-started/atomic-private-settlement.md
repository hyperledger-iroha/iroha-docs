---
translation_locale: az
translation_source: /get-started/atomic-private-settlement.md
translation_source_hash: 5cb2e2eaea0d52498fb4c5cfc0059d61c2e90dbe43fcf2f5617e8cdb7764b548
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Məlumat məkanları arasında atomik özəl hesablaşmanı icra edin {#run-atomic-private-cross-dataspace-settlement}

`AtomicPrivateSettlementV1` 2-dən 255-ə qədər SORA Nexus məlumat məkanının hər birində bir məxfi hesablaşma hissəsini əlaqələndirir və bütün hissələri bir qlobal vəziyyət əməliyyatında yekunlaşdırır. Rədd edilmiş, vaxtı bitmiş və ya dayandırılmış paket heç bir hissəni tətbiq etmir. Şəffaf Native AMX DvP/PvP ayrıca protokol yolu olaraq qalır.

Bu səhifədən protokolun nəyi məxfi saxladığını öyrənmək, ona lazım olan zəncir siyasətini və qovşaq limitlərini təyin etmək və bir dəsti sübutdan qəbzə qədər izləmək üçün istifadə edin.

::: warning Real istismar üçün yararlılığı təsdiqlənməyib
Protokol hər qovşağın tərkibinə kompilyasiya edilib və onu qovşaqda yandırıb-söndürən ayar yoxdur. İdarəetmə hər məlumat məkanında hesablaşma fondunu aktivləşdirənə qədər protokol heç nə etmir. O, müstəqil kriptoqrafik ekspertizadan keçməyib və real istismar üçün yararlılığı təsdiqlənməyib. Ondan həqiqi CBDC vəsaiti üçün istifadə etməyin.
:::

## Protokol nəyi gizlədir {#what-the-protocol-hides}

Hər hissə iki girişli və üç çıxışlı sabit məxfi qeyd sübutundan istifadə edir. Komitənin validatorları sübutu və qeyri-şəffaf vəziyyət keçidini yoxlayır; onlar açıq mətnlə tərəfləri, aktivi, məbləği, ödəniş qeydini və ya biznes nəticəsini almır. Səlahiyyətli lokal auditor sabit ölçüyə qədər doldurulmuş audit kapsulunu deşifrə edir, onun məzmununu yoxlayır və yalnız bu məqsəd üçün ayrılmış razılığı imzalayır. Standart siyasət idarəetmə ilə təsdiqlənən auditorlar dəstindən bir razılığı qəbul edir.

Açıq daşıyıcı və qəbz bunları qəsdən göstərir:

- şəbəkənin və dəstin identifikatorları
- iştirakçı məlumat məkanı marşrutları və iştirakçı sayı
- vaxt məlumatı və vaxtın bitdiyi hündürlüklər
- sabit qeyri-şəffaf fond identifikatorları, köklər, nullifikatorlar, kommitmentlər və sabit şifrəli mətn yuvaları
- komitələrin səlahiyyətli hesabları və dəqiq 3-of-4 əlçatanlıq, Prepare və Commit sertifikatları
- hər fondun audit siyasətlərinin daycestləri, onların açar epoxaları və aktivləşmə hündürlükləri
- sponsor, açıq şəbəkə komissiyası, kompensasiya şərtlərinin kommitmenti və son status

Bu, məzmunun məxfiliyidir, trafik axınının anonimliyi deyil. Vaxt, iştirakçı sayı, məlumat məkanı kimliyi və sabit protokol məlumat qrupunun fəaliyyəti açıq qalır. Yalnız bir CBDC saxlayan məlumat məkanında heç bir açıq aktiv identifikatoru yayımlanmasa belə, aktiv marşrutdan çıxarıla bilər.

Kim nəyi oxuya bilər:

| Oxuyan | Nəyi görür |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| Reyestri oxuya bilən hər kəs | Yuxarıdakı açıq siyahını |
| Hissə komitəsinin dörd validatoru | Həmin hissənin sübutunu, şifrələnmiş kapsulunu, qeyri-şəffaf vəziyyət dəyişikliyini və audit razılıqlarını |
| Hissənin siyasətində adı çəkilən auditor | Digər hissələrin deyil, yalnız həmin hissənin deşifrə edilmiş tərəflərini, aktivini, məbləğlərini və ödəniş qeydini |
| Dəsti quran pulqabı | İdarə etdiyi hər hissəni sübut etmək üçün lazım olan hər şeyi |

### Adi hesablardan maliyyələşdirmə açıqdır {#funding-from-ordinary-accounts-is-public}

Dəst əsas məbləği məxfi qeydlər əvəzinə adi hesab balanslarından götürə bilər. Hər ödəyən eskrou kilidini imzalayır, qeydiyyat və yekunlaşdırma tranzaksiyaları isə tam ödəniş planını daşıyır. Bu rejimdə ödənişin özü açıqdır: hər köçürmənin ödəyəni, alıcısı, aktivi, məbləği və vaxtı reyestrdə görünür. Dəst sonradan ləğv edilsə belə, qeydiyyat onları dərc edir. Yalnız aktivlərin məlumat məkanlarına və fondlara uyğunluğu, həmçinin fondların daxilindəki komissiya, kompensasiya və qalıq dəyərləri konfidensial qalır.

Hər dəstə daha iki məhdudiyyət aiddir:

- Sponsor yekunlaşdırmadan əvvəl istənilən vaxt, hətta Commit sertifikatları artıq mövcud olduqda da dəsti ləğv edə bilər. Qarşı tərəflə gizli razılığa girə biləcək sponsoru qəbul etməyin.
- Hesablaşma fondundan adi hesab balansına çıxış yoxdur. Fondun həcmi idarəetmə onu aktivləşdirəndə müəyyən edilir.

## Yerləşdirmə tələbləri {#deployment-requirements}

Dəst üzrə hesablaşmadan əvvəl operatorlara aşağıdakıların hamısı lazımdır:

1. hər iştirakçı məlumat məkanı üçün fərqli BLS konsensus açarları və sahiblik sübutları olan dəqiq dörd təsdiqləyici
2. iştirak edən hər marşrut üçün dəstin göstərdiyi hündürlükdə müəyyən edilən, təsdiqlənmiş zolaq qeydi
3. hər məlumat məkanında idarəetmə ilə təsdiqlənən və `ActivatePrivateSettlementPoolV1` ilə aktivləşdirilmiş konfidensial hesablaşma fondu
4. fondun istifadə etdiyi və təsdiqlənmiş məxfilik siyasətinin icazə verdiyi məxfi qeyd sübutu reallaşdırması
5. idarəetmə ilə təsdiqlənən ən azı bir lokal `PrivateSettlementAuditPolicyV1`; ona auditorların bir-birindən fərqli imza və hibrid şifrələmə açarları, açar epoxası, etibarlı olduğu hündürlüklər, kapsulun doldurma sinfi və razılıq həddi daxildir
6. idarəetmənin müəyyən etdiyi saxlanma müddəti üçün kifayət qədər özəl köməkçi fayl yaddaşı
7. qeydiyyat və yekunlaşdırma tranzaksiyalarını göndərən və onların şəbəkə komissiyalarını ödəyən neytral sponsor hesabı

Auditor validatoru da idarə edə bilər, lakin konsensus, auditor imzası və auditor şifrələməsi üçün ayrı-ayrı açarlardan istifadə etməlidir. İstifadədən çıxarılmış deşifrə açarlarını tənzimləyici qaydaların tələb etdiyi müddət ərzində saxlayın və ya onları istifadədən çıxarmazdan əvvəl kapsulların yenidən bükülməsini idarəetmə ilə təsdiqləyib sınaqdan keçirin.

Dörd təsdiqləyicinin səlahiyyəti vəziyyətə bağlanır, müştəri tərəfindən verilmir. Manifestin `authority_context_height` hündürlüyündə hər təsdiqləyici konsensus vəziyyətindən dəqiq sıralı zolaq/məlumat məkanı heyətini və aktiv zolaq nəslini müəyyən edir, müəyyən edilmiş hündürlüyün uyğunluğunu tələb edir və dörd BLS açarını və sahiblik sübutlarını yoxlayır. Yükləmə, Prepare və yekun qəbzin qəbulu eyni tarixi səlahiyyətdən istifadə edir.

Fondu aktivləşdirmək və ya onun rotasiyasını aparmaq üçün `CanEnactGovernance` icazəsi lazımdır. Bunların heç biri genezis blokunda icra edilə bilməz, çünki marşrut əvvəlki blokda müəyyən edilir.

## Zəncir siyasətinin təyin edilməsi {#set-the-chain-policy}

Qəbul limitləri qovşaq konfiqurasiyası deyil, zəncirin vəziyyətidir. Onlar `private_settlement_policy_v1` xüsusi parametrində saxlanılır. Parametr yoxdursa, hər qovşaq bu daxili V1 limitlərindən istifadə edir:

| Limit | Daxili dəyər | Mənası |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants` | 255 | Bir dəstdəki hissələrin ən böyük sayı |
| `max_expiry_blocks` | 7,200 | Dəstin kontekst hündürlüyündən vaxtının bitməsinə qədər ən uzun aralıq |
| `audit_timeout_blocks` | 1,200 | Audit razılığı üçün ayrılan bloklar |
| `prepare_timeout_blocks` | 1,200 | Prepare üçün ayrılan bloklar |
| `commit_timeout_blocks` | 1,200 | Commit üçün ayrılan bloklar |
| `capsule_padding_classes` | `0b1111` | İcazə verilən kapsul ölçüləri: 4, 16, 64 və 256 KiB |
| `max_proof_bytes` | 8 MiB | Ən böyük sübut |
| `max_capsule_bytes` | 1 MiB | Kodlaşdırılmış tam audit kapsulunun ən böyük ölçüsü |
| `max_carrier_bytes` | 4 MiB | Sponsorun imzaladığı tam tranzaksiyanın ən böyük ölçüsü |
| `sidecar_retention_blocks` | 1,000,000 | Validatorların şifrələnmiş materialı saxladığı bloklar |
| `min_auditor_approvals` | 1 | Audit siyasətinin istifadə edə biləcəyi ən aşağı razılıq həddi |

İdarəetmə limiti `SetParameter` ilə dəyişir. Cari limitlər planlaşdırılmış hündürlüyə qədər qüvvədə qalır; bu hündürlük cari limitlərin icazə verdiyi ən son bitmə vaxtından sonra gəlməlidir. Artıq qeydiyyatdan keçmiş dəst başladığı limitlərlə yekunlaşdırıla və ya ləğv edilə bilər.

`max_capsule_bytes` bütöv `PrivateSettlementAuditCapsuleV1` strukturunun kanonik Norito kodlaşdırmasını məhdudlaşdırır: AAD, nonce, şifrəli mətn, vektor çərçivələri, auditorların identifikatorları və bükülmüş DEK sətirlərinin hamısı. Bu, yalnız şifrəli mətnə aid limit deyil. `max_carrier_bytes` təkcə sertifikatlaşdırılmış dəsti yox, sponsorun imzaladığı tam kanonik tranzaksiyanı məhdudlaşdırır. Şəbəkənin adi tranzaksiya limitləri də müstəqil yuxarı hədd kimi tətbiq olunur.

Hər audit siyasəti bir doldurma sinfini müəyyən edir. Pulqabı həmin siyasətə aid hər kapsulu eyni ölçüyə qədər doldurur, ona görə də ölçü məbləğdən və ya ödəniş qeydindən asılı olmur. Audit məlumatı sinfə sığmayan hissə pulqabı hər hansı məxfi qeydi rezerv etməzdən əvvəl rədd edilir.

## Qovşaq tutumunun təyin edilməsi {#set-node-capacity}

`[nexus.atomic_private_settlement]` bölməsində yalnız lokal yaddaş və sorğu limitləri var. Onlar zəncirin nəyi qəbul etdiyini dəyişmir:

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

Bunlar məhsuldarlıq tövsiyəsi deyil, standart dəyərlərdir. Sponsor üzrə iki dəyər Prepare sertifikatı yaranana qədər bir sponsorun saxlaya biləcəyi qeydləri məhdudlaşdırır. `max_inflight_requests` sponsor sorğularına, validatorların və auditorların sorğularına və açıq status oxunuşlarına ayrı-ayrılıqda tətbiq olunur. Limitinə çatmış qovşaq `Retry-After: 1` başlığı ilə `503 private_settlement_overloaded`, bir hesab məşğul olduqda isə `429 private_settlement_account_busy` cavabını qaytarır. Bu cavabların heç biri dəstin nəticəsi haqqında məlumat vermir.

## Hesablaşmanın iş axını {#settlement-workflow}

<FlowScene name="privateSettlement">

1. Pulqabı hər hissənin sübutunu və şifrələnmiş təfərrüatlarını həmin hissənin dörd validatoruna göndərir.
2. Auditor hissənin təfərrüatlarını deşifrə edir, yoxlayır və razılıq verir.
3. Hər komitə Prepare mərhələsini sertifikatlaşdırır. Sponsor dəsti qeydiyyatdan keçirir və qlobal zəncir onu kilidləyir.
4. Hər komitə reyestrdə kilidləri görür və Commit mərhələsini sertifikatlaşdırır.
5. Bir qlobal tranzaksiya ya bütün hissələri tətbiq edir, ya da heç birini.

</FlowScene>

Müştəri sübutları və şifrələnmiş kapsulları lokal olaraq qurur. Məxfi sübut girişləri nativ pulqabıda və ya nativ işçi prosesdə qalmalıdır; onları tətbiq loqlarına, Python obyektlərinə, HTTP sorğularına və ya davamlı koordinasiya qeydlərinə yazmayın.

Kapsulun və hər auditor üçün DEK bükülməsinin autentifikasiya olunan verilənlərinə vəziyyətə bağlanmış dəqiq komitənin daycesti və `authority_context_height`, həmçinin şəbəkə, marşrut/inkarnasiya, dəst, hissə, siyasət, açar epoxası və açıq mətn kommitmenti daxildir. Bükülmüş açarı başqa üzv siyahısına və ya başqa tarixi səlahiyyət kontekstinə köçürmək olmaz.

Sonra koordinator hər kanonik hissə üçün bu ardıcıllığı yerinə yetirir:

1. İlkin şifrələnmiş materialı dörd validatorun hamısına göndərin, onların paylarını dəqiq 3-of-4 əlçatanlıq sertifikatında birləşdirin və sertifikatlaşdırılmış hissəni yükləyin.
2. Səlahiyyətli auditor hissənin kapsulunu alıb deşifrə etməli, açıq bağlamaları yenidən hesablamalı, lokal siyasəti tətbiq etməli və razılığını göndərməlidir.
3. Dörd validatordan Prepare səslərini istəyin. Validatorların hər biri səs verməzdən əvvəl dəyişikliyi müstəqil yoxlayır və davamlı yaddaşda hazır saxlayır. Kanonik 3-of-4 Prepare sertifikatını dəyişikliyi hazır saxlayan və cavab verən bütün validatorlarda davamlı yaddaşa yazın.
4. Hər hissənin Prepare sertifikatı olduqdan sonra dəyişməz tam Prepare baryerini qurun. Sponsor onu `RegisterAtomicPrivateSettlementPrepareV1` ilə qlobal reyestrə göndərir. Bu tranzaksiya dəst yekunlaşana, ləğv edilənə və ya vaxtı bitənə qədər onun hər nullifikatorunu, çıxışını və alıcısını kilidləyir. Tranzaksiya tətbiq edilənə qədər gözləyin.
5. Kanonik 3-of-4 Commit sertifikatlarını istəyin və davamlı yaddaşda saxlayın. Validatorlar yalnız öz reyestr vəziyyətlərində qeydiyyatdan keçmiş kilidlər olduqdan sonra səs verir.
6. Sponsor yalnız bir `FinalizeAtomicPrivateSettlementV1` təlimatı olan və həmin təlimatda tam sertifikatlaşdırılmış dəsti daşıyan bir tranzaksiyanı imzalayıb göndərməlidir. Həmin tranzaksiyada ya bütün hissələr tətbiq edilir, ya da heç biri. Yekunlaşdırmadan əvvəl sponsor bunun əvəzinə `AbortAtomicPrivateSettlementV1` göndərə bilər.
7. Qlobal yekunluğa qədər dəstin açıq statusunu və qəbzini sorğulayın. Lokal köməkçi faylın vəziyyəti həmin dəyişməz qlobal son qeydlə uzlaşdırılana qədər onu müvəqqəti hesab edin.

Qeydiyyat və yekunlaşdırma iki adi tranzaksiyadır, ona görə də sponsor hər biri üçün şəbəkə komissiyası ödəyir. Təyin edilmiş bir hissə sponsora məxfi şəkildə kompensasiya verə bilər, lakin yalnız dəst üzrə hesablaşma baş tutduqda.

Koordinator yenidən işə düşdükdə davamlı yaddaşdakı Prepare və Commit sertifikatlarını komitə üzvlərindən geri oxuyur. O, heç vaxt sertifikatı autentifikasiya olunmamış lokal keşdən yenidən qurmur.

Rust müştərisi bu axını `certify_and_upload_private_settlement_legs_v1`, `prepare_private_settlement_bundle_v1`, `register_private_settlement_prepare_and_wait_v1`, `commit_private_settlement_bundle_v1` və `submit_private_settlement_bundle_v1` kimi metodlarla təqdim edir. Yenidən işə düşməyə davamlı koordinasiya `recover_or_prepare_private_settlement_bundle_v1` və `recover_or_commit_private_settlement_bundle_v1` metodlarından istifadə edir. Komitə və auditor çağırışları üçün rola aid ayrıca giriş məlumatları tələb olunur; onlar adi hesabın imzalayanından istifadə etmir.

`AccountClient::private_settlement` hazırlanmış hissələr üçün eyni ardıcıllığı yerinə yetirir və davamlı jurnal aparır, buna görə yenidən işə salınmış proses eyni dəsti davam etdirir. [`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_private_settlement/README.md) crate-i ona nativ sübut yaradılmasını, qeydlərin şifrələnmiş şəkildə saxlanmasını və bərpanı əlavə edir. Onun `OneCallPrivateSettlementOperation` əməliyyatı hesablaşmanı yalnız yekunlaşdıran bloku bərkidilmiş genezislə yoxladıqdan sonra qaytarır.

## Auditor siyasətinin təhlükəsiz rotasiyası {#rotate-an-auditor-policy-safely}

Məxfilik idarəetməsinin icazə verdiyi `RotatePrivateSettlementPoolPolicyV1` təlimatından istifadə edin. O, cari idarəetmə daycestini dəqiq göstərməli, eyni marşrutu, fondu və aktiv bağlama kommitmentini saxlamalı, idarəetmə redaksiyasını bir vahid artırmalı, ciddi şəkildə daha yeni açar epoxasından və fərqli siyasət/idarəetmə daycestlərindən istifadə etməli və rotasiyanı ehtiva edən blokda aktivləşməlidir. Qeydiyyatdan keçmiş hər hansı dəst hələ fonddan istifadə edirsə, rotasiya rədd edilir. Fondun ön sərhədi, kökləri, nullifikatorları, çıxışları, təkrar göndərmədən qorunma dəstləri və yekunlaşmış qəbzləri saxlanılır. Rotasiyanın aktivləşmə hündürlüyündə eyni marşruta/fonda aid qəbz daxil etməyin; təlimat bu sərhədi rədd edir.

Ümumi protokol məlumat qrupu proqnozu tamamlanmış əvəz olunan siyasət-yeniləmə nəsilini saxlayır. Beləliklə, döndürməmişdən əvvəl yekunlaşmış bir protokol nəticə qeydi yenidən başladıqdan sonra da etibarlı qalır, həmin protokol nəticə qeydinin dəqiq təkrarı isə vəziyyəti dəyişdirmədən rədd edilir. Nəsil yarımçıq işə icazə vermir: aktivləşdirmə sərhədini keçən hər hansı köhnə-siyasət paketi qlobal vəziyyət dəyişmələrindən əvvəl bağlanmış hesab edilir. Saxlanmış kapsulları açmaq üçün lazım olan hər köhnə şifrələmə açarını saxlayın, ya da onu məhv etmədən əvvəl idarə olunan və sınaqdan keçirilmiş kapsul yenidən bükülməsini tamamlayın.

## Torii marşrut ailəsi {#torii-route-family}

Bu marşrutlar kanonik Norito sorğu və cavab obyektlərindən istifadə edir. Autentifikasiyalı və məhdudlaşdırılmış cavablar özəl `no-store` keş davranışından istifadə edir.

| Əməliyyat | Metod və yol | Giriş hüququ |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| Fond kontekstini oxumaq | `POST /v1/nexus/private-settlements/context/{height}` | kanonik hesab imzası |
| Hissəni yükləmək | `POST /v1/nexus/private-settlements/legs` | kanonik hesab imzası |
| Əlçatanlıq payı | `POST /v1/nexus/private-settlements/legs/availability-shares` | kanonik hesab imzası |
| Prepare səsi | `POST /v1/nexus/private-settlements/phases/prepare-votes` | kanonik hesab imzası |
| Commit səsi | `POST /v1/nexus/private-settlements/phases/commit-votes` | kanonik hesab imzası |
| Mərhələnin QC sertifikatını saxlamaq | `POST /v1/nexus/private-settlements/phases/certificates` | kanonik hesab imzası |
| Mərhələ QC bərpası | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | manifestdəki sponsor |
| Hissənin statusu | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status` | kanonik hesab imzası |
| Komitə üçün sübut | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof` | məhz həmin siyahıdakı validatorlar |
| Saxlanılan sübut | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof` | məhz həmin siyahıdakı validatorlar |
| Audit kapsulu | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule` | idarəetmə ilə təsdiqlənən auditor |
| Saxlanılan kapsul | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | idarəetmə ilə təsdiqlənən auditor |
| Auditor razılığı | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | idarəetmə ilə təsdiqlənən auditor |
| Tranzaksiya göndərmək | `POST /v1/nexus/private-settlements/bundles` | manifestdəki sponsor |
| Dəstin statusu | `GET /v1/nexus/private-settlements/bundles/{bundle_id}` | hamıya açıq |
| Qəbz və ya ləğv | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt` | hamıya açıq |

Açıq status və qəbz API yalnız sənədləşdirilmiş açıq sahələri göstərir. Xüsusilə, hissənin adi statusu razılıqların sayını və ya idarəetmə ilə təsdiqlənən auditor həddini açıqlamır. Məhdudlaşdırılmış oxunuşlar mövcud olmayan, icazə verilməyən və saxlanma müddəti bitmiş materialı qəsdən eyni “əlçatan deyil” cavab sinfində birləşdirir. Göndərmə marşrutu sponsorun birbaşa imzaladığı yalnız bir qeydiyyat, yekunlaşdırma və ya ləğv təlimatını qəbul edir. Onun `202` cavabında yalnız dəstin ID-si, müşahidə edilən qəbul hündürlüyü və daşıyıcının heşi olur; bu cavab növbədəki ləğvin artıq yekun olduğunu iddia etmir. SDK hər iki identifikatorun yoxlama cəmi olan kanonik Norito `Hash` JSON literalı, hündürlüyün isə dəqiq işarəsiz 64 bitlik tam ədəd olmasını tələb edir; çatışmayan, artıq, səhv tipli, kanonik olmayan, yoxlama cəmi yanlış, mənfi, mənfi sıfır, kəsr və ya daşmış sahələr rədd edilir. Etibarlı son vəziyyət üçün dəstin statusundan və ya qəbzindən istifadə edin. Bu qovşaqda son qeyd yoxdursa, qəbz marşrutu 200 statusu ilə `Pending` cavabını verir; bu, dəstin mövcud olduğunu göstərmir. Status kodu da dəqiqdir: bu daşıyıcı qəbulu marşrutu `202` tələb edir, digər bütün məxfi hesablaşma V1 uğurlu cavabları isə `200` tələb edir. Müştərilər digər uğurlu `2xx` kodlarını spesifikasiyadan kənarlaşma kimi rədd edir və gözlənilməz cavabın gövdəsini müştəri xətalarında təkrarlamır. Onlar serverin rədd kodunu yalnız `[A-Za-z0-9_.:-]{1,128}` ifadəsinə uyğun gəldikdə göstərir və cavabın təhlil/yoxlama səbəblərini atır; bununla da gövdə məzmununun və ya hücum edənin seçdiyi JSON sahə adlarının səbəbləri izləyən loqlarda yenidən üzə çıxmasının qarşısını alır.

## Nasazlıq və bərpa {#failure-and-recovery}

Çatışmayan və ya köhnəlmiş auditor razılıqları, validatorların üçdən az səsi, yanlış köklər və ya epoxalar, təkrarlanan nullifikatorlar, dəyişdirilmiş sübutlar və ya kapsullar, hissələrin kanonik olmayan sırası, vaxtı bitmiş dəstlər və uyğun gəlməyən kompensasiya şərtləri qlobal vəziyyət dəyişməzdən əvvəl rəddə səbəb olur. Commit sertifikatları heç vaxt məxfi vəziyyəti dəyişmir.

Təsdiqləyicilər onları təsdiqləmədən əvvəl köməkçi qeydləri, mərhələli delta dəyişikliklərini və mərhələ sertifikatlarını fsync edir. Yenidən başladıqda, tək protokol-standartına uyğun davamlı qeydlərdən rezervasiyaları bərpa edirlər, sonra isə dəyişməz qlobal protokol nəticə qeydləri, ləğv işarələri və ya müddətinin bitməsini uzlaşdırırlar. Nəzarətli uzlaşdırıcı, uzlaşdırılacaq heç bir terminal namizəd olmasa belə, eyni vaxtda müşahidə olunan səlahiyyətli hündürlükdə terminal qorunmasının kəsilməsini də həyata keçirir. və budama xətasında bağlanır. Yalnız səlahiyyətli qlobal terminal qeydi səhnəyə qoyulmuş kilidləri buraxır. Yekunlaşdırılmış protokol nəticəsi qeydinin dəqiq təkrarı vəziyyəti dəyişdirmədən rədd edilir; ziddiyyətli təkrar oynatma deterministik şəkildə uğursuz olur.

Rezervin kimliyinə tam marşrut daxildir. Nullifikatorlar `(route, pool_id, nullifier)`, çıxışlar isə `(route, pool_id, commitment)` açarından istifadə edir. Başqa marşrutdakı eyni qeyri-şəffaf dəyərlər müstəqildir; eyni marşrutdakı toqquşma isə yenidən işə düşdükdən sonra da kilidli qalır. Dəst fondun baş vəziyyətini rezerv etmir. Hissə ən çoxu 1,024 epoxa köhnə olan saxlanılmış kökə qarşı sübut yaradır, validatorlar isə dəst yekunlaşanda onun çıxışlarını cari ağaca əlavə edir. Buna görə də həmin müddətdə digər dəstlər eyni fondda hesablaşa bilər.

İstismar xəbərdarlıqlarında yalnız qeyri-şəffaf dəst, marşrut, mərhələ, daycest, hündürlük və səbəb sinfi sahələrindən istifadə edin. Deşifrə edilmiş kapsulları, hesab və ya aktiv identifikatorlarını, məbləğləri, ödəniş qeydlərini, baxış açarı verilənlərini, sübutun gizli girişlərini və ya təhlil edilən məzmunu heç vaxt loqlara, hadisələrə, metrika etiketlərinə və ya izləmə intervallarına yazmayın.

## Qiymət üzrə hesablaşma {#settle-at-a-price}

Qiymət üzrə hesablaşma iki valyutanı bir likvidlik təminatçısının kotirovkalarındakı məzənnə ilə mübadilə edir. Hər valyuta öz məlumat məkanında qalır. Açıq bəyanat fondu, istiqaməti və əməliyyatın neçə qiymət intervalından keçdiyini göstərir. Hər iki məbləğ və təminatçının rezervləri orada göstərilmir.

Bu, `/v1/nexus/private-swaps/` altında ayrıca təlimatlar və marşrutlar toplusudur. İdarəetmə `iroha.private_swap.v1` icra mühiti əlavəsini aktivləşdirənə və ya şəbəkənin imzalanmış genezisi onu seçənə qədər o, qeyri-aktivdir. Real istismar üçün yararlılığı təsdiqlənməyib.

## Real vəsaitlərlə işləməzdən əvvəl yararlılığın təsdiqlənməsi {#qualification-before-real-value}

Repozitoriyadakı testlər bunu real istismar üçün yararlı CBDC hesablaşma sisteminə çevirmir. Yerləşdirmək istədiyiniz məhz həmin yığma və konfiqurasiya üçün ən azı bunları toplayın:

- sübut, kapsul, siyasət, açar rotasiyası, kompensasiya və təkrar göndərmə üzrə hücum ssenariləri
- istifadə etməyi planlaşdırdığınız hər iştirakçı sayı üçün validatorların və koordinatorun yenidən işə salınması, mesaj itkisi və şəbəkənin parçalanması ilə sınanmış real dörd validatorlu komitələr
- Torii, qovşaqlararası trafik, bloklar, yaddaş, anlıq görüntülər, hadisələr, loqlar və telemetriya üzrə məlumat sızması analizi
- nəzərdə tutulan avadanlıqda ölçülmüş gecikmə və resurs istifadəsi
- sübut münasibətinin, audit kapsulu və kompensasiya bağlamalarının və məlumat məkanları arasındakı vəziyyət maşınının müstəqil ekspertizası

[Protokol spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement.md) və [təhdid modeli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement_threat_model.md) fərziyyələri və buraxılış üçün hələ yerinə yetirilməmiş tələbləri göstərir.
