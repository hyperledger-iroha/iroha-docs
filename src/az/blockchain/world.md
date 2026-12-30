---
translation_locale: az
translation_source: /blockchain/world.md
translation_source_hash: 4caff094cd7c9b066899120b1411573559142f3bab62bccb1fbeaf2e984da46c
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Qlobal vəziyyət {#world}

`World` digər obyektləri ehtiva edən qlobal obyektdir. Sorğunun oxuya bildiyi və təlimatın dəyişə bildiyi hər şey onun içindədir. Bu səhifə `World` obyektinin nəyi saxladığını, təsdiqlənmiş blokun onu necə dəyişdiyini, qovşağın blokları necə saxladığını və yenidən işə düşdükdən sonra vəziyyətini necə bərpa etdiyini izah edir. `World` bunlardan ibarətdir:

- blok və tranzaksiya limitləri kimi zəncirdaxili parametrlər
- qeydiyyatdan keçmiş qovşaqlar və konsensus cədvəli
- qeydiyyatdan keçmiş domenlər
- qeydiyyatdan keçmiş [hesablar](/az/blockchain/accounts.md) və onların ləqəbləri
- [aktiv tərifləri, balanslar](/az/blockchain/assets.md), [NFT](/az/blockchain/nfts.md) və [RWA](/az/blockchain/rwas.md)
- qeydiyyatdan keçmiş [triggerlər](/az/blockchain/triggers.md)
- qeydiyyatdan keçmiş [rollar](/az/blockchain/permissions.md#permission-groups-roles)
- qeydiyyatdan keçmiş [icazə tokeni tərifləri](/az/blockchain/permissions.md#permission-tokens)
- bütün hesabların icazə tokenləri
- [aktiv icra mühiti icraçısı](/az/blockchain/permissions.md#runtime-validators)

Domenlər, qovşaqlar və ya rollar qeydiyyatdan keçirildikdə və ya çıxarıldıqda qeydiyyat [təlimatının](/az/blockchain/instructions.md) hədəfi `World` olur.

## Qlobal vəziyyət görünüşü (WSV) {#world-state-view-wsv}

Qlobal vəziyyət görünüşü blokçeynin cari vəziyyətinin yaddaşdakı təsviridir. Ona `World`, təsdiqlənmiş blokların heşləri, tranzaksiya indeksləri və cari validatorlar komitəsi daxildir. Blokların tam məzmunu dəyişə bilən WSV məlumatı kimi təkrarlanmır, Kura-dan təqdim olunur.

WSV sorğuların oxuduğu və blok icrasının dəyişdirdiyi vəziyyətdir. O, təkbaşına davamlı əsas mənbə deyil. Davamlı tarixçə [Kura](#kura-storage) yaddaşında saxlanılır, WSV isə Kura bloklarından yenidən qurula və ya vəziyyətin anlıq görüntüsündən yüklənib daha yeni Kura bloklarının təkrar icrası ilə cari vəziyyətə çatdırıla bilər.

### WSV nəyi izləyir {#what-the-wsv-tracks}

WSV `World` obyektindən genişdir. Praktikada onun tərkibi belədir:

- `World`: parametrlər, qovşaqlar, domenlər, hesablar, aktivlər, NFT, rollar, icazələr, triggerlər, icraçının məlumatı və məlumat modelinin qeydiyyatdan keçmiş digər obyektləri
- təsdiqlənmiş blokların heşləri və ən son təsdiqlənmiş hündürlük
- sorğuların və qəbzlərin istifadə etdiyi, tranzaksiyanı blokla əlaqələndirən indekslər
- konsensusun istifadə etdiyi cari və əvvəlki təsdiqləmə topologiyası
- təsdiqlənmiş bloklardan törədilən və operativ yaddaşda saxlanılan indekslər, məsələn, məlumat əlçatanlığı kommitmentləri, qəbz kursorları, bərkitmə niyyətləri və sorğu proyeksiyası markerləri
- blokların deterministik icrası üçün lazım olan icra mühiti konfiqurasiyasının anlıq görüntüləri, məsələn, kriptoqrafiya, idarəetmə, emal xətti, məzmun, hesablaşma və SORA Nexus parametrləri

Sorğular adətən bu strukturlar üzrə yalnız oxunan `StateView` alır. Görünüş sorğunun icrası üçün ziddiyyətsiz anlıq görüntüdür; o, WSV-ni birbaşa dəyişməyə imkan vermir.

### WSV necə dəyişir {#how-the-wsv-changes}

WSV dəyişiklikləri təsdiqlənməzdən əvvəl hazırlanır. Blokun icrası blok səviyyəsində vəziyyət qatı yaradır, qəbul edilmiş hər tranzaksiya isə öz təlimatlarını tranzaksiya səviyyəsindəki qatda tətbiq edir. Həmin tranzaksiyaların çağırdığı məlumat triggerləri eyni blok kontekstində icra olunur. Vaxt triggerləri blokun tranzaksiya nəticələrindən sonra qiymətləndirilir.

Konsensus bloku təsdiqlədikdən sonra qovşaq blokları ciddi şəkildə hündürlük ardıcıllığı ilə tətbiq edir:

1. Yeni vəziyyəti hazırlayır. Adətən səs verməzdən əvvəl hesabladığı nəticədən istifadə edir; əks halda bloku yenidən icra edir.
2. Öz nəticəsini Commit sertifikatındakı nəticə ilə müqayisə edir.
3. Bloku və onun sertifikatını Kura-ya davamlı şəkildə yazır.
4. Hazırlanmış WSV dəyişikliklərini bir addımda təsdiqləyir, ona görə də oxuyanlar heç vaxt qismən təsdiqlənmiş blok görmür.

Qovşağın öz nəticəsi sertifikatlaşdırılmış nəticədən fərqlidirsə, o, bloku tətbiq etmək əvəzinə dayanır. Bundan sonra `iroha ops sumeragi status` `apply_diverged` göstərir. Adi səbəblər zədələnmiş vəziyyət və ya fərqli proqram yığmasıdır.

Konsensus üçün həlledici qayda budur: qovşaqlar eyni təsdiqlənmiş bloklardan eyni WSV-yə çatmalıdır. WSV məlumatının birbaşa lokal redaktəsi təlimatlardan yan keçir və yoxlama və ya təkrar icra zamanı qovşaqlar arasında uyğunsuzluğa səbəb olur.

### İşə salınma və təkrar icra {#startup-and-replay}

İşə düşərkən Iroha əvvəlcə Kura-nı hazırlayır və saxlanılan blok hündürlüyünü öyrənir. Sonra vəziyyətin anlıq görüntüsünü yükləməyə çalışır. Yararlı anlıq görüntü yoxdursa, Iroha ilkin vəziyyəti yaradır və Kura-dakı təsdiqlənmiş blokları təkrar icra edir. Anlıq görüntü etibarlıdır, lakin Kura-dan geri qalırsa, yalnız çatışmayan hündürlük aralığı təkrar icra olunur.

Təkrar icra saxlanılan hər bloku və onun Commit sertifikatını yoxlayır, bloku icra edir və nəticəni sertifikatlaşdırılmış nəticə ilə müqayisə edir. Yəni Kura WSV üçün bərpa yoludur, anlıq görüntülər isə bütün zəncirin təkrar icrasından yayınmağa imkan verən optimallaşdırmadır.

Qovşaq standart olaraq hər 10 dəqiqədən bir [`snapshot.store_dir`](/az/reference/peer-config/params.md#param-snapshot-store-dir) qovluğuna imzalanmış anlıq görüntü yazır.

::: info Anlıq görüntülər üçün açarlı vəziyyət kommitmenti lazımdır

Qovşaq anlıq görüntüdən yalnız idarəetmə ilə təsdiqlənən icra mühiti yeniləməsi vasitəsilə `iroha.keyed-state.radix-blake3.v1` açarlı vəziyyət kommitmentini qəbul etmiş şəbəkədə başlaya bilər. Digər şəbəkələrdə qovşaq məlumat olan anlıq görüntüləri nəzərə almır və zənciri genezisdən təkrar icra edir, ona görə də zəncir böyüdükcə yenidən işə düşmə daha uzun çəkir.

:::

## Kura yaddaşı {#kura-storage}

_Kura_ Iroha-nın daimi blok yaddaşıdır. O, imzalanmış blokları və bərpa metaməlumatını saxlayır. WSV-nin dəyişdirilə bilən ikinci nüsxəsini saxlamır.

Kura yaddaşının kökü [`kura.store_dir`](/az/reference/peer-config/params.md#param-kura-store-dir) qovluğudur. Bu kökün daxilində qlobal zəncirin və sertifikatlaşdıran hər zolağın öz faylları var:

| Yol | Təyinatı |
| --- | --- |
| `blocks/canonical/blocks.data` | Hər biri Commit sertifikatı ilə birlikdə, Norito çərçivəsində ardıcıl yazılmış imzalanmış bloklar. |
| `blocks/canonical/blocks.index` | Blok hündürlüyünü `blocks.data` faylındakı baytlara uyğunlaşdıran sabit ölçülü `(start, length)` yazıları. |
| `blocks/canonical/blocks.hashes` | Sürətli axtarış və işə düşmə yoxlaması üçün hündürlüyə görə blok heşləri. |
| `blocks/canonical/blocks.count.norito` | Blok indeksinin neçə yazısından təhlükəsiz istifadə etmək olduğunu göstərən davamlı təsdiqləmə markeri. |
| `blocks/canonical/da_blocks/` | Disk büdcəsinə nəzarət köhnə gövdələri aktiv fayldan çıxardıqda `blocks.data` xaricində saxlanılan blok məzmunu. |
| `blocks/canonical/pipeline/sidecars.norito` və `sidecars.index` | Açarı blok hündürlüyü olan konveyer bərpası üçün köməkçi fayllar. |
| `lanes/<instance>/` | Bir [zolaq](/az/blockchain/lanes-and-dataspaces.md) inkarnasiyasının sertifikatlaşdırılmış blokları, hər zolaq hündürlüyü üçün bir fayl. |

İki qovluq Kura kökünün içində deyil, yanındadır:

| Yol | Təyinatı |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | Qovşağın qəbul etdiyi, lakin hələ tətbiq etmədiyi blok gövdələri. |
| `<store_dir>-sumeragi-records/` | Bu validatorun nəyi imzaladığına dair təhlükəsizlik qeydləri. Onları ehtiyat nüsxələrə daxil etməyin və heç vaxt kopyalamayın; bax: [Raund dəyişiklikləri və bərpa](/az/blockchain/consensus.md#view-changes-and-recovery). |

Kura zəncir üçün operativ yaddaşda yığcam vektor saxlayır: hər hündürlükdə blokun heşi və istəyə bağlı olaraq gövdəsi olur. Genezis bloku keşdə qalır, genezisdən başqa ən son [`kura.blocks_in_memory`](/az/reference/peer-config/params.md#param-kura-blocks-in-memory) blok isə gövdəsini operativ yaddaşda saxlayır. Daha köhnə blokların gövdələri operativ yaddaşdan silinir və lazım olduqda Kura fayllarından yenidən yüklənir.

Hazırlıq zamanı standart olan `strict` rejimi saxlanılan hər bloku və onun əvvəlki blokla əlaqəsini yoxlayır. `fast` rejimi yalnız fövqəladə hallar üçündür: qovşaq imzalanmış anlıq görüntüdən məhdud diaqnostikanı işə salır və konsensusda iştirak etmir. Sonra `strict` rejiminə qayıdın. Bax: [`kura.init_mode`](/az/reference/peer-config/params.md#param-kura-init-mode).

Kura yeni blokları arxa planda işləyən yazma modulu vasitəsilə yazır. O, blok məzmununu, heşləri və indeks yazılarını əlavə edir, sonra konfiqurasiya edilmiş fsync siyasətinə uyğun olaraq davamlı say markerini irəli aparır: `batched` (standart dəyər) və ya `always`. Disk büdcəsinə nəzarət aktiv olduqda Kura köhnə blok gövdələrini `da_blocks/` qovluğuna çıxara bilər, heşlər və indeks yazıları isə yoxlama və axtarış üçün əlçatan qalır. Standart olaraq disk limiti yoxdur.
