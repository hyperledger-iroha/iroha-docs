---
translation_locale: az
translation_source: /blockchain/staking-rewards.md
translation_source_hash: a5cfb9a0f9b4911348d2f3b293a47d2f582b375d6c3682b635f94b480893cd04
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Steykinq mükafatları {#staking-rewards}

SORA Nexus maliyyələşdirilmiş təsdiqləyici mükafatlarını həmin təsdiqləyicini nominasiya edən hesablarla avtomatik bölüşür. Təsdiqləyicilər və xəzinə operatorları alıcı siyahıları təqdim etmir.

Mükafatlar üçün yalnız autentifikasiya olunmuş ödəniş konvertasiyası vasitəsilə faktiki alınmış XOR istifadə olunur. Steykinq əsas məbləği və yeni buraxılmış tokenlər heç vaxt mükafatları maliyyələşdirmir.

## Steyk nə vaxt gəlir gətirir {#when-stake-earns}

Hər təsdiqləyici öz ümumi mükafatını Honiara təqvim ayı üzrə autentifikasiya olunmuş xidmət saylarından qazanır. Ödəniş bağlaması qeydiyyatı xidmət hündürlüyündə öz steykinq səlahiyyəti zolağında aktiv olan təsdiqləyicilərin imzaladığı yekunlaşdırılmış blokları sayır. Mükafat bölgüsü hər yekunlaşdırılmış xidmət blokunun sonunda təsdiqlənmiş uyğun steykdən istifadə edir. Konvertasiya və tələb balansları keçmiş payları müəyyən etmir.

Yalnız bağlanmış öz steyki və bağlanmış nominasiyalar gəlir gətirir. Depozit təsdiqləndiyi blokda gəlir gətirməyə başlayır.

Bağlamadan çıxarılması tələb olunan məbləğ, komitədə saxlanma və ya cərimə öhdəliyi davam etsə belə, həmin tələbin təsdiqləndiyi blokda gəlir gətirməyi dayandırır. Cərimələmə uyğun steyki onun tətbiq blokundan etibarən dəyişir və əvvəlki iştirakı yenidən yazmır.

## Mükafatlar necə bölünür? {#how-rewards-are-divided}

Komissiya sıfırdır. Təsviri təsdiqləyici metadatalar komissiya tələb edə bilməzlər.

Uyğun steyklər sabit olaraq təsdiqləyici üçün `20`, bir nominator üçün `30` və digəri üçün `50` olduqda, `100` XOR mükafat müvafiq olaraq `20`, `30` və `50` XOR kimi bölüşdürülür.

Eyni steykləri olan ardıcıl xidmət blokları qrup təşkil edir. Təsdiqləyicinin kiçik vahidlərlə ümumi mükafatı `G` və ümumi xidmət sayı `T` olduqda, `P`-dən `C`-yə qədər kumulyativ xidmət saylarını əhatə edən qrup `floor(G*C/T) - floor(G*P/T)` alır.

Hər qrup öz məbləğini dəqiq steyk miqdarlarından istifadə edərək mütənasib bölür. Qalan kiçik vahidlər ən böyük kəsr qalıqlarına verilir, bərabərlik halında isə kanonik hesab sırası həlledicidir. Hər kiçik vahid qorunur.

Uyğun steyki olmayan xidmət qrupu öz mükafatını xidməti yerinə yetirən təsdiqləyiciyə verir.

## Hesablanma və çıxarılma {#accrual-and-withdrawal}

Konvertasiya hər hansı tələb əlçatan olmazdan əvvəl maliyyələşdirilmiş XOR-u ehtiyatda saxlayır. Hər maliyyələşdirilmiş bölgü müştəri təlimatları icra olunmazdan əvvəl hər təsdiqlənmiş blokda ən çox bir məhdud iştirak səhifəsi qədər irəliləyir. Eyni ödəniş bağlaması üçün növbəti konvertasiya həmin səhifələrin bitməsini gözləyir.

Buna görə maliyyələşdirmə və hesablanma gecikə bilər; nominatorun payını təsdiqləmək üçün təsdiqləyicinin heç bir hərəkəti tələb olunmur. Hesablanma blok və ya əməliyyat yaratmır; tam boş dayanan zəncir növbəti blokun yaranması üçün adi təqdim edilmiş işi və ya sertifikatlaşdırılmış zolaq birləşmələrini gözləyir.

Əlçatan mükafatları autentifikasiya olunmuş `ClaimPublicLaneRewards` təlimatı ilə çıxarın. Alıcı öz şəbəkə əhatəsini, bitmə hündürlüyünü və bir `fee_claim` ehtiva edən `PublicLaneRewardClaimPlanV1` imzalayır. Tələb konvertasiya həyat dövrü möhürünü, benefisiarın identikliyini və reviziyasını, mükafat fondunun XOR aktivini, alıcının XOR aktivini, tələb edilə bilən tam məbləği və növbəti tələb ardıcıllıq nömrəsini bağlayır. Çatışmayan, köhnəlmiş və heç nə dəyişməyən tələblər vəsait hərəkət etməzdən əvvəl rədd edilir. Ödəniş siyasətinin ödəniş həddindən aşağı olan məbləğlər ehtiyatda qalır və toplanmağa davam edir; onlar heç vaxt itirilmir.

`GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account>` sorğu edilən zolaq aktiv olduqda və aktiv ödəniş bağlamasının mükafat zolağına uyğun gəldikdə cari benefisiarın hesablanmış XOR məbləğini, o cümlədən ödəniş həddindən aşağı məbləğləri bildirir. Qeyri-aktiv bağlama mükafatlar ehtiyatda qalsa belə boş siyahı qaytarır. `iroha --fee-payer authority app staking claim-rewards --lane-id <LANE_ID> --claim-plan <PATH>` Norito JSON tələb planı təqdim edir; alıcı standart olaraq konfiqurasiya edilmiş səlahiyyətli hesabdır.

Hesabın bərpası benefisiar tarixçəsini qoruyur ki, autentifikasiya olunmuş varis ödənilməmiş və gecikmiş mükafatları ala bilsin. Bağlamadan çıxarma, çıxış və təsdiqləyicinin yenidən bağlanması qeydə alınmış hüquqları silmir.

Tələblər təkrar göndərmədən qorunur və uğursuz ödəniş tələbi və onun uçotunu geri qaytarır. Yenidən başlatma zamanı uzlaşdırma maliyyələşdirilmiş bölgüləri, hesablanmış hüquqları, tələbləri və ehtiyatda saxlanılan vəsaiti yoxlayır. Mükafatlar steykinq əsas məbləğindən ayrı qalır, buna görə hesablanma bağlanmış steyki dəyişmir və hər komitə üzvü bir bərabər konsensus səsini saxlayır.

Steykinq paylarının tarixçəsinin bağlanmış səhifələri və mükafat qəbzləri blokçeynin autentifikasiya edilmiş ilkin arxivində qalır. Aktiv vəziyyət məhdud ölçülü son səhifələri, tarixçəyə yığcam istinadları, yoxlama nöqtələrini və ödənilməmiş qalıqları saxlayır. Qazanc ayı bitdikdən sonra onun son səhifəsi gecikmiş maliyyələşdirmə gəlməmişdən əvvəl də aktiv vəziyyətdən çıxarıla bilər; hesablanma lazım olduqda arxivdəki səhifəni oxuyur.

Ayın qalan istinadları yalnız maliyyələşdirmə və hesablanma tam bitdikdən, pulqabı hesablaşmalarının daimi qeydləri həmin ay üçün daha heç bir komissiya vəsaitinin gəlməyəcəyini sübut etdikdən sonra silinir. Arxiv əlçatan deyilsə, emal qalıqları və ödəniş tələblərini qismən dəyişdirmədən gözləyir. Qeydə alınmış mükafat hüquqlarının müddəti bitmir.

Avtomatik maliyyələşdirilmiş konvertasiyanın və bir neçə nominatorun imzalı tələblərinin real çoxqovşaqlı şəbəkədə kvalifikasiyası sabitlənmiş namizəd versiyada hələ açıq qalır. Sabitlənmiş [ictimai zolaq steykinq spesifikasiyasına](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/nexus_public_lanes.md) və [mükafat hesablanması implementasiyasına](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_core/src/validation_fee_rewards.rs) baxın.
