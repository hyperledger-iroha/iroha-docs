---
translation_locale: az
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Izanami ilə xaos testi {#chaos-testing-with-izanami}

Izanami, Iroha-nın mənbə kodunun iş sahəsindəki xaos testi alətidir. O, birdəfəlik lokal Iroha klasterini işə salır, konfiqurasiya edilə bilən iş yükü göndərir və seçilmiş qovşaqlarda nasazlıqlar yaradır. Beləliklə, operatorlar nəzarətli nasazlıq şəraitində şəbəkənin irəliləməyə davam edib-etmədiyini yoxlaya bilir.

Izanami-dən real istismardan əvvəl davamlılıq yoxlamaları, reqressiyaların təkrar yaradılması və konsensusun tənzimlənməsi üçün istifadə edin. Onu real istismar şəbəkəsinə yönəltməyin: alət öz işə saldığı qovşaqları tam idarə etmək üçün hazırlanıb; buraya qovşaqların yenidən işə salınması, yaddaşın silinməsi, etibarlı qovşaqların müvəqqəti ayrılması və lokal CPU və ya disk yükü daxildir.

## İlkin şərtlər {#prerequisites}

Izanami-ni bu sənəd repozitoriyasından deyil, [Iroha mənbə kodu repozitoriyasından](https://github.com/hyperledger-iroha/iroha) işə salın:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

İcra faylına şəbəkədə işləyən qovşaqlar yaratmağa və onları idarə etməyə açıq icazə verilməlidir. TUI olmadan hər test üçün `--allow-net` ötürün və ya TUI-də `allow_net` ayarını aktivləşdirin.

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

Testin interaktiv konfiqurasiyası üçün:

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami hər işə salınmanın ayarlarını istifadəçinin konfiqurasiya qovluğunda saxlayır. TUI saxlanılmış ayarlarla başlayır, ötürdüyünüz seçimlər isə onları əvəz edir. `--tui` olmadan işə salındıqda yalnız ötürülən seçimlər və onların standart dəyərləri istifadə olunur. Testi başlatmazdan əvvəl göstərilən ayarları yoxlayın.

## Baza sınağı {#baseline-run}

Ağır nasazlıqlar əlavə etməzdən əvvəl təkrar yaradıla bilən bir baza testindən başlayın:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` seçimi `3f + 1` qovşaqdan ibarət düzgün validatorlar qrupunu göstərməlidir: 4, 7, 10 və bu ardıcıllıqla 31-ə qədər. `--faulty` dəyəri `f` dəyərini aşa bilməz, ona görə də dörd qovşaqlı test bir nasaz qovşağa icazə verir.

Bu test yalnız klaster tələb olunan hədəf blokuna çatdıqda, vaxt aşımı daxilində irəliləməyə davam etdikdə və blok intervalının istəyə bağlı p95 həddindən aşağı qaldıqda uğurlu sayılır.

Loqlarla birlikdə əmri, ilkin dəyəri (seed), Iroha kommitini, qovşaqların sayını, nasaz qovşaqların sayını, iş yükü profilini, hədəf TPS dəyərini və gecikmə həddini qeyd edin. Bu dəyərlər olmadan başqa operator eyni nasazlıq ardıcıllığını təkrar yarada bilməz.

## İş yükü profilləri {#workload-profiles}

Izanami-nin iki iş yükü profili var:

| Profil | Nə üçün istifadə etməli | Qeydlər |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | Uzun davamlı testlər və təkrar yaradıla bilən məhsuldarlıq yoxlamaları | İcrası təhlükəsiz olan əməliyyat ssenarilərinə üstünlük verir |
| `chaos` | Nasazlıq yollarının əhatə edilməsi | Qəsdən etibarsız hazırlanmış əməliyyat ssenariləri daxildir |

Əvvəlcə sabit profildən istifadə edin:

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

Baza davranışı artıq aydın olduqda xaos profilinə keçin:

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

Açıq icazə verilmədikcə müqavilə yerləşdirmə ssenariləri sabit testlərdə söndürülüb:

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

Testdə mənbə kodunun iş sahəsinə daxil edilmiş SORA Nexus standart dəyərlərindən istifadə etmək üçün `--nexus` seçimini əlavə edin. Bu standart dəyərlər NPoS konsensusunu da seçir.

Qovşaqların diaqnostika məlumatlarının nüsxəsini saxlamaq üçün `--diagnostic-dir <DIR>` seçimini ötürün. Test bitəndə Izanami klasteri silir.

## Nasazlıqların idarə edilməsi {#fault-controls}

`--faulty` sıfırdan böyükdürsə, ən azı bir nasazlıq ssenarisi aktiv olmalıdır. Nasazlıq seçimləri standart olaraq aktivdir, məntiqi seçimləri isə `=false` ilə söndürmək olar. Izanami nasazlıqlar arasında 5 ilə 20 saniyə arasında gözləyir; bu aralığı `--fault-interval-min` və `--fault-interval-max` ilə dəyişin.

| Nasazlıq | CLI seçimi | Nəyi sınayır |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| Qəza və yenidən işə salma | `--fault-enable-crash-restart` | Qovşaq prosesinin itməsi və bərpası |
| Yaddaşın silinməsi və yenidən işə salma | `--fault-enable-wipe-storage` | Çatışmayan lokal vəziyyətdən bərpa |
| Etibarsız tranzaksiya axını | `--fault-enable-spam-invalid-transactions` | Qəbul və rədd yolları |
| Şəbəkə gecikməsi | `--fault-enable-network-latency` | Qovşaqlar arasında yavaş mesaj yayılması |
| Şəbəkənin parçalanması | `--fault-enable-network-partition` | Etibarlı qovşaqların müvəqqəti təcrid edilməsi |
| CPU yükü | `--fault-enable-cpu-stress` | Lokal yoxlama və planlaşdırma yükü |
| Diskin dolması | `--fault-enable-disk-saturation` | Lokal yaddaş yükü |

Yalnız şəbəkənin parçalanması ilə test üçün:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

Yaradılan nasazlıqdan əvvəl və sonra nəzarət altında sabit iş dövrünü saxlamaq üçün `--fault-window-start` və `--fault-window-end` istifadə edin. Bu, işə düşmə zamanı küyü nasazlığın təsirindən ayırmağı asanlaşdırır.

## Ssenari formaları {#scenario-shapes}

Mənbə repozitoriyasındakı [Izanami ssenarilər kataloqu](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md) blokçeyn rabitəsinin geniş yayılmış nasazlıq növlərini CLI profilləri ilə uyğunlaşdırır. Onları eyni seçimlərlə modelləşdirə bilərsiniz:

| Ssenari | Adi forması |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Məqsədli yük | `--faulty 0`, yüksək `--tps`, bir göndərən, yüksək `--max-inflight` |
| Müvəqqəti nasazlıq | Qəza/yenidən işə salmanı yalnız məhdud nasazlıq aralığında aktivləşdirin |
| Dayanma və bərpa | Qovşaq sayının icazə verdiyi ən böyük `--faulty` dəyərini qəza/yenidən işə salma ilə birlikdə tətbiq edin |
| Liderin təcrid edilməsi | Yalnız şəbəkənin parçalanması nasazlığı ilə dəqiq bir nasaz qovşaqdan istifadə edin; Izanami Sumeragi liderinin telemetriyasını izləyir |

Izanami şəbəkə paketlərini ata bilmir, ona görə də paket itkisi ssenarilərini yaratmır.

Bütün dəsti icra etmək üçün mənbə kodundakı matris skriptindən istifadə edin:

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

Hər dəfə yalnız bir dəyişəni dəyişin. Eyni testdə qovşaqların sayını, iş yükü profilini, nasazlıq aralığını və TPS dəyərini birlikdə dəyişsəniz, nəticəni şərh etmək çətin olur.

## Nəyi izləmək lazımdır {#what-to-watch}

Test zamanı məhsuldarlığın yoxlanması üçün istifadə olunan eyni siqnalları izləyin:

- işləyən hər qovşaqda blok hündürlüyünün artması
- göndərilmiş, qəbul edilmiş, rədd edilmiş və vaxtı aşmış tranzaksiyalar
- növbənin dərinliyi, növbənin dolması və son nöqtənin əks təzyiqi
- raund dəyişiklikləri və vaxt aşımı səsləri
- çatışmayan blokların və blok gövdələrinin sorğuları
- qovşaqları işlədən serverdə CPU, yaddaş, disk və şəbəkənin yüklənməsi

Loqun sonuncu `izanami::summary` sətri testin nəticəsini bildirir. Izanami-nin öz fəaliyyətini daha ətraflı görmək üçün `--log-filter` və ya `RUST_LOG` ilə loq səviyyəsini yüksəldin:

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

Vaxt ayarlarını dəyişməzdən əvvəl bloklar arasındakı intervalların p95 dəyərini `sumeragi_commit_latency_ms`, raund dəyişikliyi sayğacları və növbə yükü ilə müqayisə edin. [Məhsuldarlıq və metrikalar](./metrics.md#prometheus-signals) səhifəsinə baxın.

## Nəticələrin şərhi {#interpreting-results}

Seçilmiş bütün qovşaqlar blokları təsdiqləməyə davam etdikdə, yığılmış iş hədsiz artmadıqda və konfiqurasiya edilmiş aralıq bitdikdən sonra nasazlıqlar yeni bərpa fəaliyyətinə səbəb olmadıqda testi sağlam sayın.

Bu hallarda testi uğursuz sayın:

- blokların irəliləməsi `--progress-timeout` dəyərindən uzun müddət dayanır
- qovşaqların hündürlükləri bir-birindən ayrılır və yenidən eyniləşmir
- p95 gecikməsi `--latency-p95-threshold` dəyərini aşır
- nasazlıq aralığı bitdikdən sonra növbələr testin sonuna qədər böyüyür
- rədd edilmiş və ya vaxtı aşmış tranzaksiyalar seçilmiş iş yükü ilə izah olunmur
- qovşağın yenidən işə salınmasından, yaddaşın silinməsindən və ya şəbəkənin parçalanmasından sonra bərpa əl ilə təmizləmə tələb edir

Nasazlıqdan sonra testi eyni ilkin dəyərlə və bir nasazlıq növü az olmaqla yenidən işə salın. Bu, iş yükünü və vaxtı təkrar yaradıla bilən saxlayır və nasazlığın mümkün səbəblərini daraldır.

## Əlaqəli səhifələr {#related-pages}

- [Məhsuldarlıq və metrikalar](./metrics.md)
- [Iroha-nın birbaşa serverdə işə salınması](./running-iroha-on-bare-metal.md)
- [Torii son nöqtələri](../../reference/torii-endpoints.md)
