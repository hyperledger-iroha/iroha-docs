---
translation_locale: az
translation_source: /blockchain/iroha-explained.md
translation_source_hash: 6fa79c912ae7a67424b0d7b40ec91724a9542d81d177e49fd16be352f15f4f04
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha-nın izahı {#iroha-explained}

Iroha 3 Hyperledger Iroha platformasının ilk buraxılışıdır. Eyni nüvə həm özünüzün yerləşdirdiyi şəbəkələri, həm də məlumat məkanları və çoxzolaqlı marşrutlaşdırma üçün SORA Nexus icra modelini dəstəkləyir.

Iroha hesabların, aktivlərin və digər obyektlərin ortaq reyestrini aparır. Müştərilər onu imzalanmış tranzaksiyalarla dəyişir, validatorlar qrupu isə hər dəyişiklik üzrə razılığa gəlir. Bu səhifə əsas hissələrin adlarını verir, tranzaksiyanın onlardan necə keçdiyini izləyir və reyestrin məlumat məkanlarına necə bölündüyünü göstərir.

## Əsas tərkib hissələri {#core-building-blocks}

- **`iroha3d`** qovşaqları işlədir
- **Torii** müştərilər və operatorlar üçün şlüzdür
- **Sumeragi** konsensusu aparır
- **Norito** [kanonik ikilik formatdır](/az/reference/norito.md)
- **IVM** daşına bilən smart müqavilələri və baytkodu icra edir
- **Kotodama** yüksək səviyyəli `.ko` müqavilələrini IVM `.to` baytkoduna kompilyasiya edir
- **Kagami** açarları, genezisi, profilləri və lokal şəbəkələri hazırlayır
- **SORA Nexus xidmət müstəviləri** tətbiqlərin yerləşdirilməsi, məxfi nəqliyyat, saxlama və adlandırma üçün Soracloud, Inrou, SoraNet, SoraFS və SoraDNS əlavə edir

## İcra modeli {#execution-model}

Qlobal vəziyyətin hər dəyişikliyi tranzaksiyalar vasitəsilə baş verir. Tranzaksiyalar təlimatları, müqavilə çağırışlarını və ya IVM baytkodunu daşıyır, Torii isə müştərilərin onları göndərdiyi və ya təsirini müşahidə etdiyi əsas vasitədir.

<FlowScene name="transaction">

1. Müştəri tranzaksiyanı imzalayır və istənilən qovşaqdakı Torii-yə göndərir.
2. Qovşaq onu yoxlayır, öz növbəsinə qoyur və digər qovşaqlarla paylaşır.
3. Cari Sumeragi lideri onu bloka daxil edir və bloku digər validatorlara göndərir. Onların hər biri bloku icra edir və hesabladığı nəticə üçün səs verir.
4. Kvorum razılığa gəldikdə blok yekun olur. Hər qovşaq onu Kura-da saxlayır və öz qlobal vəziyyətini yeniləyir.
5. Müştəri nəticəni tranzaksiyanın statusundan və ya hadisədən öyrənir.

</FlowScene>

Tranzaksiya ya tam tətbiq olunur, ya da heç tətbiq olunmur. Bir təlimat uğursuz olarsa, tranzaksiya rədd edilir və onun heç bir təlimatı qüvvəyə minmir.

- Məlumat məkanları bir reyestr modeli daxilində adları, balansları və siyasəti ayırır
- Zolaqlar tranzaksiyaları qlobal zəncir onları icra etməzdən əvvəl paralel şəkildə sertifikatlaşdırır
- Marşrutlaşdırma tranzaksiyanı hansı zolağın və məlumat məkanının emal edəcəyini müəyyən edir

## Çoxlu məlumat məkanı arxitekturası {#multi-dataspace-architecture}

Məlumat məkanı öz adları, balansları, icazələri və siyasəti olan SORA Nexus mühitidir. Məlumat məkanlarının çoxu qlobal zəncirin daxilindədir: onlar bir `World` strukturunu paylaşır və qlobal validatorların hər biri onların tranzaksiyalarını icra edir. Məlumat məkanının öz imzalanmış genezisi, validatorları və qlobal vəziyyəti ilə yerli yekunluğu da ola bilər. O, yenə də SORA Nexus şəbəkəsinə bağlıdır: onun genezisi qlobal zənciri ana zəncir kimi göstərir. [Zolaqlar və məlumat məkanları](/az/blockchain/lanes-and-dataspaces.md) səhifəsi bu ikisini müqayisə edir.

İcra zamanı məlumat məkanı ədədi `DataSpaceId` və kataloq metaməlumatı ilə təmsil olunur. `DataSpaceId::UNIVERSAL` üçün `0` ayrılıb; standart kataloq `universal` məlumat məkanını ehtiva edir. Hər konfiqurasiya edilmiş məlumat məkanında bunlar var:

- unikal rəqəmli ID
- `universal` kimi unikal ləqəb və ya açıq şəkildə qeydiyyatdan keçirilmiş qurum adı
- operator interfeysləri üçün istəyə bağlı təsvir
- məlumat məkanı və retranslyator komitələrinin ölçüsünü müəyyən edən, sıfırdan fərqli `fault_tolerance` dəyəri

`DataSpaceCatalog` məlumat məkanlarını, `LaneCatalog` isə zolaqları müəyyən edir. Hər zolaq `dataspace_id` vasitəsilə dəqiq bir məlumat məkanına istinad edir; bir məlumat məkanı bir neçə zolaq saxlaya bilər. `DataSpaceId` və `LaneId` ayrı kimliklərdir və zolaq ləqəbi başqa məlumat məkanı yaratmır.

Qovşaq konfiqurasiyasında zolaqlar kataloqu da var. Zolaq yazısında `LaneId`, onun xidmət etdiyi `DataSpaceId`, ləqəb, görünmə (`public` və ya `restricted`), saxlama profili (`full_replica`, `commitment_only` və ya `split_replica`), sübut sxemi və istəyə bağlı idarəetmə, hesablaşma və planlaşdırıcı metaməlumatı olur. Kataloq yazısı müəyyən iş sinfi üçün siyasəti təyin edir. O, ayrıca sertifikatlaşdıran zolağı işə salmır: bunun üçün zəncirdaxili `sumeragi_lane_policy` parametri lazımdır.

Marşrutlaşdırma yolu belədir:

1. Konfiqurasiya yoxlanmış `DataSpaceCatalog`, `LaneCatalog` və `LaneRoutingPolicy` obyektlərini qurur.
2. Tranzaksiya növbəsi aktiv zolaq marşrutlaşdırıcısından zolaq ID-sini və məlumat məkanı ID-sini ehtiva edən `RoutingDecision` istəyir.
3. Qlobal icra üçün tam idarəetmə müstəvisi paketləri və məlumat məkanlarıarası əlaqələndiricilər `0` zolağından istifadə edir. Konkret qeyri-universal təlimat və ya müqavilə ünvanı hədəfləri hesab və ya təlimat etiketi qaydalarından əvvəl uyğun məlumat məkanı və komitəsi olan qəbul edilmiş sabit zolağı seçir. Digər iş təsdiqlənmiş açıq qaydalara və standart bölmələməyə əsaslanır; konkret universal hədəflər universal zolaqlarda qalır.
4. Müəyyən edilmiş marşrut hər iki kataloqla yoxlanılır. Naməlum zolaqlar, naməlum məlumat məkanları və zolaqla məlumat məkanının uyğunsuzluğu deterministik marşrutlaşdırma xətalarıdır. İki fərqli məlumat məkanına toxunan tranzaksiya növbəyə daxil olmazdan əvvəl rədd edilir. Bunun üçün [məlumat məkanları arasında atomik protokoldan](/az/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces) istifadə edin.
5. Telemetriya təyinatı zolağın və məlumat məkanının aktivliyi və yığılmış işi kimi göstərir.

Obyekt identifikatorları məhz buna görə vacibdir. Domenlərin ID-sinə məlumat məkanının ləqəbi daxildir, məsələn, `payments.universal`, buna görə domenə aid yazma əməliyyatlarını marşrutlaşdırmaq mümkündür. Hesablar kanonik və domensiz qalır, ona görə də eyni hesab `AccountId` dəyəri dəyişmədən müxtəlif tətbiq sahələrinə bağlana bilər. Aktiv tərifinin sahib domeni və ya əsas məlumat məkanı ola bilər; bu, aktiv əməliyyatlarına məlumat məkanının düzgün marşrutunu götürməyə imkan verir.

Standart olaraq qovşaq `universal` məlumat məkanında bir zolaqdan istifadə edir. `iroha3d --sora` ilə seçilən daxili SORA profili həmin məlumat məkanında (`DataSpaceId::UNIVERSAL == 0`) üç zolaq müəyyən edir:

| Zolaq | ID | Zolağın görünməsi | İş yükü |
| --- | --- | --- | --- |
| `core` | 0 | `public` | Adi reyestr trafiki və standart marşrutlaşdırma. |
| `governance` | 1 | `public` | İdarəetmə təlimatları. |
| `zk` | 2 | `public` | Sıfır bilik qoşmaları və müqavilələrin yerləşdirilməsi. |

`DataSpaceId::UNIVERSAL == 0` ayrılmış əsas qiymətdir. Yuxarıdakı `governance` və `zk` adları ayrı məlumat məkanlarını deyil, zolaqları göstərir. Fərqli qurum sərhədləri açıq məlumat məkanı qeydləri tələb edir; öz tranzaksiyalarını icra edən məlumat məkanına əlavə olaraq SORA Nexus şəbəkəsinə bağlı öz imzalanmış kökü lazımdır.

Məlumat məkanının bütün zolaqlarının görünməsi eynidir və `universal` həmişə açıqdır. `restricted` məlumat məkanına aid tranzaksiyalar yalnız onları almağa icazəsi olan qovşaqlarla paylaşılır. Görünmə təkbaşına məlumatı konfidensial etmir.

Bu əlaqələri sabitlənmiş [profil qurucuları](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs), [zolaq tətbiqi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs) və [müstəqil kök müqaviləsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) müəyyən edir.

Sumeragi həmişə məlumat əlçatanlığından istifadə edir. O, Iroha 3 konsensus protokolunun bir hissəsidir və yerləşdirmə profili ilə söndürülə bilməz.

İcra zamanı davranış konfiqurasiya fayllarından və zəncirdəki parametrlərdən götürülür. Mühit dəyişənləri real istismarda imkanları açıb-bağlamaq üçün nəzərdə tutulmayıb.

## Növbəti oxu {#read-next}

- [Konsensus](/az/blockchain/consensus.md)
- [Zolaqlar və məlumat məkanları](/az/blockchain/lanes-and-dataspaces.md)
- [SORA Nexus xidmətləri](/az/blockchain/sora-nexus-services.md)
- [Iroha 3-ün işə salınması](/az/get-started/launch-iroha.md)
- [Qlobal vəziyyət, WSV və Kura yaddaşı](/az/blockchain/world.md)
- [Genezis üzrə istinad](/az/reference/genesis.md)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
