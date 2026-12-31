---
translation_locale: az
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Terminlər lüğəti <!-- omit in toc --> {#glossary}

Bu sənədlərdə işlənən terminlərin qısa tərifləri. Hər maddə termini tam izah edən səhifəyə keçid verir.

- [Şəbəkə və konsensus](#network-and-consensus)
- [Qovşağın komponentləri](#node-components)
- [Reyestr obyektləri](#ledger-objects)
- [Tranzaksiyalar və proqramlar](#transactions-and-programs)
- [SORA Nexus və tətbiqlər](#sora-nexus-and-applications)

## Şəbəkə və konsensus {#network-and-consensus}

### Blokçeyn reyestrləri {#blockchain-ledgers}

Blokçeyn reyestri çoxlu kompüterin birlikdə apardığı qeyddir. Tranzaksiyalar bloklara toplanır və hər blok özündən əvvəlki blokun heşini göstərir. Köhnə blokda edilən dəyişiklik onun heşini dəyişir, ona görə digər kompüterlər bunu aşkar edir.

### Qovşaq {#peer}

Iroha-da qovşaq dedikdə digər Iroha proseslərinin və müştəri tətbiqlərinin qoşula biləcəyi Iroha prosesi nəzərdə tutulur. Proqramın adı `iroha3d`-dir. Bir maşında bir neçə Iroha qovşağı işləyə bilər.

Digər blokçeynlərdə eyni anlayış “node” adlana bilər.

Qovşaq öz server sistemindəki proses ola bilər. O, Docker konteynerində və Kubernetes podunda da işləyə bilər.

### Validatorlar {#validator}

Bloklara səs verən qovşaqlar. Zənciri səs vermədən izləyən qovşaq _müşahidəçi_ adlanır. Bax: [Kvorum və müşahidəçilər](/az/blockchain/consensus.md#quorum-and-observers).

### Genezis bloku {#genesis-block}

Şəbəkənin ilk bloku. O, ilk hesabları, aktivləri və ayarları yaradır. Hər qovşağa eyni imzalanmış genezis bloku lazımdır. Bax: [Genezis bloku](/az/guide/configure/genesis.md).

### Şəbəkə ID-si {#network-id}

Genezis blokunun heşi. İmzalanmış sorğularda və tranzaksiyalarda bu heş olur, buna görə bir şəbəkə üçün verilmiş imza başqa şəbəkədə etibarlı sayılmır. Şəbəkənin həmçinin konfiqurasiyadan götürülən etiket olan _zəncir ID-si_ və hesab ünvanlarının prefiksini müəyyən edən ədəd olan _zəncir diskriminantı_ var.

### Bizans nasazlıqlarına dözümlülük (BFT) {#byzantine-fault-tolerance-bft}

Bəzi validatorlar nasaz olduqda və ya vicdansız davrandıqda düzgün işləmək qabiliyyəti. `3f + 1` validatordan ibarət komitə `f` nasaz üzvə dözür: 4 üzvdən 1, 7 üzvdən 2 və ya 10 üzvdən 3.

### Kvorum {#quorum}

Mərhələnin tamamlanması üçün razılaşmalı olan validatorların sayı: `3f + 1` üzvdən `2f + 1`.

### Hündürlük {#height}

Blokun zəncirdəki mövqeyi. Genezis blokunun hündürlüyü 1-dir.

### Raund {#view}

Müəyyən hündürlükdəki blok üzrə razılığa gəlmək üçün bir cəhd.

### Raund dəyişikliyi {#view-change}

Konsensusa gəlmək cəhdi uğursuz olduqda baş verən proses. Validatorlar sırasındakı növbəti üzv növbəti raundun [lideri](#leader) olur. Bax: [Raund dəyişiklikləri və bərpa](/az/blockchain/consensus.md#view-changes-and-recovery).

### Lider {#leader}

Validatorlar arasında bir raundda bloku quran üzv. Hər epoxa üçün bütün validatorlar ortaq təsadüfi verilənlərdən eyni sıranı hesablayır. Lider mövqeyi hər hündürlükdə və hər uğursuz raunddan sonra bu sıra ilə irəliləyir.

### Epoxa {#epoch}

Validatorlar komitəsi və ilkin təsadüfi dəyəri sabit olan hündürlüklər aralığı. Bax: [Epoxalar və seçkilər](/az/blockchain/consensus.md#epochs-and-elections).

### NPoS {#npos}

Nominasiyalı steyk sübutu (Nominated Proof-of-Stake). Bu rejimdə komitəyə hansı validatorların daxil olacağını steyk edilmiş tokenlər müəyyən edir. İcazəli rejimdə buna şəbəkənin üzvləri qərar verir. Bax: [Steykinq](/az/blockchain/staking.md).

## Qovşağın komponentləri {#node-components}

### Sumeragi (imperator) {#sumeragi-emperor}

[Konsensusa](/az/blockchain/consensus.md) cavabdeh olan Iroha modulu.

### Torii (darvaza) {#torii-gate}

[Qovşağın](#peer) HTTP serveri. O, tranzaksiyaları və sorğuları qəbul edir, hadisələri axınla ötürür, status və operator marşrutlarına xidmət göstərir. Bax: [Torii son nöqtələri](./torii-endpoints.md).

### Kura (anbar) {#kura-warehouse}

Blokların daimi yaddaşı. Kura imzalanmış blokları, blok heşlərini, hündürlük indekslərini, bərpa üçün köməkçi faylları və təsdiqləyən üzv siyahılarının metaməlumatını diskdə saxlayır. Vəziyyətin anlıq görüntüsü olmadıqda və ya blokların lokal yaddaşından geri qaldıqda [Qlobal vəziyyət görünüşü](#world-state-view-wsv) Kura bloklarından yenidən qurulur. Bax: [Kura yaddaşı](/az/blockchain/world.md#kura-storage).

### Qlobal vəziyyət görünüşü (WSV) {#world-state-view-wsv}

Blokçeynin cari vəziyyətinin yaddaşdakı təsviri. WSV `World` obyektini, təsdiqlənmiş blokların heşlərini, tranzaksiya indekslərini, konsensus topologiyasını və sorğuların istifadə etdiyi törəmə indeksləri ehtiva edir. O, yalnız təsdiqlənmiş bloklarla yenilənir və [Kura](#kura-warehouse) yaddaşından yenidən qurula bilər. Bax: [Qlobal vəziyyət görünüşü](/az/blockchain/world.md#world-state-view-wsv).

### Kagami (müəllim və nümunə və/və ya güzgü) {#kagami-teacher-and-exemplar-and-or-looking-glass}

Operator aləti. O, açarlar, genezis blokları və tam lokal şəbəkələr yaradır, həmçinin blokları və sxemləri təhlil edir. Bax: [Iroha icra faylları ilə iş](./binaries.md).

### Norito {#norito}

Tranzaksiyaların, blokların, yaddaşın və Torii gövdələrinin əksəriyyətinin binar formatı. Bax: [Norito](./norito.md).

### Versiyalaşdırma {#versioning}

Iroha 3-ün ilk buraxılışı blokların ötürülməsi üçün yalnız bir kanonik format versiyasını dəstəkləyir. Başlanğıc bloku tətbiq edildikdən sonra `/v1/api/version` son nöqtəsi `SignedBlock::WIRE_VERSION` dəyərini bildirir, bundan əvvəl isə əlçatmazlıq cavabı qaytarır. Bu məlumat dəstəklənən ötürmə formatını göstərir; müxtəlif protokol düzülüşləri arasında uyğunluğu razılaşdırmır və şəbəkə yeniləməsinə icazə vermir.

### Merkle ağacı (heş ağacı) {#merkle-tree-hash-tree}

Heşlər ağacı. O, bütün çoxluğu göndərmədən bir elementin böyük çoxluğa aid olduğunu sübut edir. Blokun başlığında onun tranzaksiyalarının Merkle kökü var, ona görə müştəri tranzaksiyanın blokda olduğunu yoxlaya bilir. Ətraflı məlumat üçün [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) məqaləsinə baxın.

## Reyestr obyektləri {#ledger-objects}

### Hesab {#account}

Aktivlərə sahib olan və tranzaksiyaları imzalayan kimlik. Onu bir açar və ya açarlar qrupu idarə edir. Bax: [Hesablar](/az/blockchain/accounts.md).

### Hesab ID-si və I105 {#account-id-and-i105}

Hesab ID-si hesabı idarə edən qaydalardan hesablanan 50 baytlıq dəyərdir. I105 onun mətn formasıdır və şəbəkəni də göstərir. Bax: [I105 hesab ünvanları](./i105.md).

### Ləqəb {#alias}

Hesaba, aktiv tərifinə və ya müqaviləyə işarə edən, oxunaqlı etiket, məsələn, `alice@wonderland.universal`. Bax: [Adlandırma qaydaları](./naming.md).

### Domen {#domain}

Aktivləri və digər obyektləri birləşdirən, öz sahibi olan adlandırılmış qrup. Tam adına məlumat məkanı da daxildir, məsələn, `wonderland.universal`. Bax: [Domenlər](/az/blockchain/domains.md).

### Aktiv {#asset}

Blokçeyn kontekstində aktiv dəyərli obyektin blokçeyndəki təsviridir.

Aktivlər haqqında əlavə məlumat [buradadır](/az/blockchain/assets.md).

### Əvəzolunan aktivlər {#fungible-assets}

Belə aktivlər bir-birini əvəz edə bildiyi üçün eyni növdən olan digər aktivlərlə asanlıqla dəyişdirilə bilər. Məsələn, eyni valyutanın bütün vahidləri bərabər dəyərə malikdir.

### Əvəzolunmaz aktivlər {#non-fungible-assets}

Əvəzolunmayan aktiv (NFT) öz məzmunu və bir sahibi olan unikal obyektdir. Bax: [NFT](/az/blockchain/nfts.md).

### Real dünya aktivləri {#real-world-assets}

Real dünya aktivi (RWA) qeydi reyestrdən kənarda olan bir şeyin, məsələn, anbardakı malların miqdarını təmsil edir. Bax: [RWA](/az/blockchain/rwas.md).

### Emissiya imkanı {#mintability}

Aktiv tərifinin yeni vahidlərin nə qədər tez-tez yaradıla biləcəyini bildirən ayarı: məhdudiyyətsiz, bir dəfə, müəyyən sayda dəfə və ya heç vaxt. Bax: [Emissiya imkanı](/az/blockchain/assets.md#mintability).

### Metaməlumat {#metadata}

Hesaba, domenə, aktiv tərifinə və ya başqa obyektə əlavə edilmiş, adlandırılmış JSON dəyərləri. Bax: [Metaməlumat](/az/blockchain/metadata.md).

### İcazə və rol {#permission-and-role}

İcazə hesaba bir növ əməliyyat aparmağa imkan verir. Rol icazələrin adlandırılmış qrupudur. Bax: [İcazələr](/az/blockchain/permissions.md).

## Tranzaksiyalar və proqramlar {#transactions-and-programs}

### Tranzaksiya {#transaction}

Reyestri dəyişmək üçün imzalanmış sorğu. Onun tərkibində təlimatlar və ya proqram olur. Bütün dəyişiklikləri ya tətbiq edilir, ya da heç biri tətbiq edilmir. Bax: [Tranzaksiyalar](/az/blockchain/transactions.md).

### Iroha xüsusi təlimatları (ISI) {#iroha-special-instructions-isi}

Reyestrin vəziyyətini dəyişən daxili əməliyyatlar, məsələn, `Register`, `Mint` və `Transfer`. ISI haqqında ətraflı məlumat [buradadır](/az/blockchain/instructions.md).

### Fərdi Iroha xüsusi təlimatı {#custom-iroha-special-instruction}

Məzmununu şəbəkənin öz _icraçısı_ müəyyən edən təlimat. İcraçı təlimatları yoxlayan və icra edən proqramdır və bütün qovşaqlar eyni icraçıdan istifadə etməlidir.

### Iroha sorğusu {#iroha-query}

Qlobal vəziyyət görünüşünü dəyişmədən onu oxumaq üçün müraciət. Sorğular haqqında ətraflı məlumat [buradadır](/az/blockchain/queries.md).

### Hadisə {#event}

Reyestrdə nəyinsə baş verdiyi, məsələn, köçürmənin edildiyi və ya blokun təsdiqləndiyi barədə bildiriş. Müştərilər hadisələrə abunə ola bilər. Bax: [Hadisələr](/az/blockchain/events.md).

### Smart müqavilələr {#smart-contracts}

Reyestrdə saxlanılan və tranzaksiyalarda və ya triggerlərdə icra olunan proqramlar. Bax: [Smart müqavilələr](/az/blockchain/smart-contracts.md).

### Kotodama {#kotodama}

Iroha smart müqavilələrini yazmaq üçün dil. Kompilyator Iroha virtual maşınında icra olunan `.to` faylı yaradır.

### IVM {#ivm}

Iroha virtual maşını. O, kompilyasiya edilmiş müqavilələri iş həcminə qoyulan limitlə icra edir, buna görə bütün validatorlar eyni nəticəni alır.

### Triggerlər {#triggers}

Trigger hadisə baş verdikdə təlimatları və ya müqaviləni icra edir. Hadisə reyestr verilənlərinin dəyişməsi, blok, vaxt və ya birbaşa çağırış ola bilər. Triggerlər haqqında ətraflı məlumat [buradadır](/az/blockchain/triggers.md).

### Musubi {#musubi}

Kotodama mənbə kitabxanaları üçün paket meneceri. Bax: [Musubi paketləri](/az/guide/tutorials/musubi.md).

### Hijiri {#hijiri}

Hesablara risk dəyəri verən və hər risk aralığı üçün komissiya əmsalı müəyyən edən zəncirdaxili qeydlər. Reyestr bu qeydləri saxlayır və yoxlayır, lakin heç bir komissiya hesablaması onlardan istifadə etmir. Onlar qovşaqların sıralanmasına və konsensus səsverməsinə təsir göstərmir.

## SORA Nexus və tətbiqlər {#sora-nexus-and-applications}

### Məlumat məkanı {#data-space}

Öz adları, balansları, icazələri və siyasəti olan mühit. Bax: [Zolaqlar və məlumat məkanları](/az/blockchain/lanes-and-dataspaces.md).

Məlumat məkanı bir qurumun və ya tətbiqin vəziyyəti, səlahiyyəti, idarəetməsi, məxfilik və giriş siyasəti, habelə tətbiqləri üçün SORA Nexus mühitidir. Onu `DataSpaceId` identifikasiya edir və məlumat məkanı kataloqu (`[[nexus.dataspace_catalog]]`) müəyyən edir. Zolaqlar məlumat məkanı kataloqu qeydlərinə istinad edir, lakin heç vaxt onları yaratmır.

Məlumat məkanı və onun [zolaqları](#lane) fərqlidir: bir neçə zolaq bir məlumat məkanına xidmət edə bilər və zolaq əlavə etmək məlumat məkanı yaratmır. Məsələn, [standart SORA Nexus konfiqurasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml) `core`, `governance` və `zk` zolaqlarını `universal` məlumat məkanına təyin edir.

Yekunluğu yerli olsa belə, hər məlumat məkanı SORA Nexus şəbəkəsinə bağlıdır. Yerli yekunluğu olan məlumat məkanının öz kökü var: bu, öz imzalanmış genezisi, vəziyyəti və konsensus nüsxəsi olan ayrıca icra sərhədidir. Genezis qlobal zənciri həmin kökün ana zənciri kimi göstərir. Məlumat məkanı kataloqu qeydi özlüyündə belə kök yaratmır. [Çoxzolaqlı konsensusa](/az/blockchain/consensus.md#multilane-consensus) baxın.

### Zolaq {#lane}

Zolaq [məlumat məkanının](#data-space) marşrutlaşdırma, yayım və sertifikatlaşdırma mexanizmidir. Zolaqları zolaq kataloqu (`[[nexus.lane_catalog]]`) müəyyən edir. Hər zolağın `LaneConfig` strukturunda `id` onun `LaneId` dəyəri, `dataspace_id` isə onun məlumat məkanının `DataSpaceId` dəyəridir. Hər məlumat məkanına bir zolaq düşən yerləşdirmədə belə bu iki identifikator bir-birini əvəz edə bilməz.

Qlobal zəncir `0` zolağını birbaşa sıralayır; digər aktiv ictimai zolaqlar qlobal zəncirin birləşdirdiyi və ortaq vəziyyətə qarşı icra etdiyi sıralanmış paketləri sertifikatlaşdırır. Zolaq sertifikatı vəziyyəti dəyişmir və vəziyyətin yekunluğu deyil. [Çoxzolaqlı konsensusa](/az/blockchain/consensus.md#multilane-consensus) baxın.

`lane_catalog` yazısı sertifikatlaşdıran zolağı işə salmır. Bunu zəncirdaxili `sumeragi_lane_policy` parametri edir. [Zolaqların konfiqurasiyası](/az/blockchain/lanes-and-dataspaces.md#configure-lanes) bölməsinə baxın.

### UAID {#uaid}

Universal hesab ID-si; `uaid:` və onaltılıq heş şəklində yazılır. O, bir kimliyi bir neçə məlumat məkanındakı hesabları ilə əlaqələndirir. Bax: [FHE və UAID](/az/blockchain/sora-nexus-services.md#fhe-and-uaid).

### Kagemusha {#kagemusha}

Oflayn ödəniş pulqabısı. İki cihaz qovşağa qoşulmadan dəyər mübadiləsi edə bilər.

### Kaigi {#kaigi}

Üzvlüyü və ödənişi reyestrdə qeyd olunan məxfi audio və video zənglər. Bax: [Kaigi avtorizasiyası](/az/guide/tutorials/kaigi.md).

### SoraFS {#sorafs}

Bloklardan kənardakı fayllar üçün saxlama xidməti. Məzmun heşinə görə tapılır və provayderlər onu hələ də saxladıqlarını sübut edir. Bax: [SoraFS](/az/blockchain/sora-nexus-services.md#sorafs).

### Soracloud {#soracloud}

SORA Nexus qovşaqlarında tətbiqlər üçün hostinq. Bax: [Soracloud](/az/blockchain/sora-nexus-services.md#soracloud).

### SoraNet {#soranet}

Hansı müştərinin hansı xidmətlə əlaqə saxladığını gizlədən ötürmə şəbəkəsi. Bax: [SoraNet](/az/blockchain/sora-nexus-services.md#soranet).
