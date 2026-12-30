---
translation_locale: az
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

`iroha3d` Iroha 3-ün standart qovşaq proqramıdır. Cargo paketi `irohad` adlanır, ona görə də icra faylını mənbə kodunun işçi nüsxəsindən belə çağırın:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

Bu səhifədə operatorların qovşağı işə salmaq, yoxlamaq və bərpa etmək üçün istifadə etdiyi seçimlər sadalanır.

Taira ictimai test şəbəkəsi üçün buraxılış imici `iroha3d_taira` proqramından istifadə edir. O, eyni CLI-ni qəbul edir, lakin əlavə olaraq Taira-nın kanonik zəncir, validatorlar, yaddaş və icra zamanı imzalayan profilini məcburi yoxlayır. Taira konfiqurasiyasını icra zamanı istifadə olunan giriş məlumatlarını açmadan belə yoxlayın:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Kanonik Taira profilinin operator tərəfindən hazırlanmış formasından istifadə edin; depodakı şablonda hələ yerləşdirmə üçün əvəzedici dəyərlər var. Taira üzərində sınaq keçirərkən onu ümumi SORA Nexus və ya istehsal SoraFS parametrləri ilə əvəz etməyin.

## `--config` {#arg-config}

- **Tip:** fayl yolu
- **Qısa ad:** `-c`

[Qovşaq konfiqurasiyasının](/az/reference/peer-config/index.md) yolu.

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **Tip:** fayl yolu

Konsensusun yoxlanması üçün istifadə olunan istəyə bağlı genezis manifesti JSON faylı.

## `--check-config` {#arg-check-config}

Yekun konfiqurasiyanı və mövcud genezis materialını yoxlayır, sonra şəbəkə soketlərinə bağlanmadan işini bitirir. Konfiqurasiya və genezis etibarlı olduqda qovşaq proqramı `Ready`, konfiqurasiya etibarlı olduqda, lakin genezis bloku lokal olaraq mövcud olmadıqda isə `Pending` yazır. Həqiqi işəsalmada olduğu kimi, çatışmayan SoraNet nəqliyyat və ya axın yayımı kimliyi əvvəlcə yaradılır.

Yığmanın və konfiqurasiyanın uyğunluq dəyərlərini bir JSON obyekti kimi çap etmək üçün `--json` əlavə edin.

## `--check-storage` {#arg-check-storage}

- **Tip:** bayraq
- **Birlikdə istifadə edilə bilməz:** `--check-config`

Dayandırılmış qovşağın blok yaddaşını dəyişmədən oxuyur, saxlanılan ən yeni bloku bir JSON obyekti kimi çap edir və hansısa blok oxuna bilmədikdə xəta ilə işini bitirir. Yoxlama işləyən qovşağa məxsus yaddaşı qəbul etmir.

## `--check-replay` {#arg-check-replay}

- **Tip:** bayraq
- **Birlikdə istifadə edilə bilməz:** `--check-config`, `--check-storage`

Dayandırılmış qovşağın yaddaşını müvəqqəti qovluğa kopyalayır, orada ən yeni anlıq görüntünü bərpa edir və sonrakı hər bloku yenidən icra edir. Əmr nəticəni bir JSON obyekti kimi çap edir və hansısa blok öz sertifikatlaşdırılmış nəticəsini təkrarlamadıqda xəta ilə işini bitirir. Qovşağı yeniləməzdən əvvəl onu yeni `iroha3d` yığması ilə işə salın.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **Tip:** bayraq

Bu qovşağın konsensus açarlarının bu zəncir üçün heç vaxt imza qoymadığını bəyan edir. Sumeragi hər açar üçün təhlükəsizlik qeydi saxlayır və bu qeydin itirilmədiyini bilənə qədər heç nə imzalamır. Bu seçimdən bir dəfə, yeni açarın ilk işə salınmasında istifadə edin. Verilənlər itdikdən sonra ondan heç vaxt istifadə etməyin.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **Tip:** bayraq
- **Birlikdə istifadə edilə bilməz:** `--sumeragi-assert-fresh-key` və yoxlama seçimləri

Bərpa edilmiş təhlükəsizlik qeydlərini kənara qoyur ki, qovşaq imza qoymazdan əvvəl öz tarixçəsini digər validatorlarla yoxlasın. Bu qeydlərin olduğu disk surətini bərpa etdikdən və ya klonladıqdan sonra, yaxud əmin olmadıqda bu seçimdən bir dəfə istifadə edin. `3f + 1` validatordan ibarət komitədə eyni vaxtda ən çoxu `f` üzvü bərpa edin.

## İcra mühitinin nəzarət nöqtələri {#runtime-checkpoints}

Nəzarət nöqtəsi paketi yeni qovşağa bütün zənciri icra etmək əvəzinə yaxın keçmişdəki vəziyyətdən başlamağa imkan verir.

- `--receive-runtime-checkpoint-from <URL>` paketi başqa qovşağın Torii ünvanından endirir, yoxlayır və növbəti bloku surət üzərində təkrar icra edir.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` paket üçün yeni özəl qovluq seçir.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` digər qovşaq tələb etdikdə API tokenini verir.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` bu qovşağın saxladığı nəzarət nöqtəsindən paket yaradır.

Bu əmrlər qovşağı işə salmır.

## `--trace-config` {#arg-trace-config}

- **Tip:** bayraq
- **Mühit dəyişəni:** `TRACE_CONFIG`

Konfiqurasiya qatları oxunub təhlil edilərkən izləmə loqlarını aktivləşdirir.

## `--config-blake3` {#arg-config-blake3}

- **Tip:** 64 rəqəmli onaltılıq BLAKE3 daycesti
- **Tələb edir:** `--config`

Konfiqurasiya faylının baytlarının verilmiş daycestə uyğun olmasını tələb edir. Bütövlüyü daycestə bağlanan fayl vahid fayl olmalıdır; onda `extends` ola bilməz.

## `--terminal-colors` {#arg-terminal-colors}

- **Tip:** məntiqi dəyər; `--terminal-colors=true` və ya `--terminal-colors=false` kimi ötürülür
- **Standart dəyər:** terminalın imkanlarının aşkarlanması
- **Mühit dəyişəni:** `TERMINAL_COLORS`

ANSI rəngli çıxışı idarə edir.

## `--language` {#arg-language}

- **Tip:** sətir

Qovşaq proqramının mesajları üçün istifadə olunan sistem dilini əvəz edir.

## `--sora` {#arg-sora}

- **Tip:** bayraq
- **Mühit dəyişəni:** `IROHA_SORA_PROFILE`

SoraFS, SoraNet əlaqə razılaşdırması və çoxzolaqlı konsensus tərəfindən istifadə olunan SORA Nexus profilini aktivləşdirir. Açıq şəkildə konfiqurasiya etdiyiniz SORA Nexus topologiyası saxlanılır. Taira-nı işə salan proqram həmişə bu seçimlə çağırılır.

## FastPQ ayarlarının əvəzlənməsi {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` və `--fastpq-poseidon-mode <MODE>` yalnız `cpu` və ya `gpu` qəbul edir. Qalan seçimlər telemetriya etiketlərini əvəz edir:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

Məsələn:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## Oflayn ixraclar və sınaq icraları {#offline-exports-and-rehearsals}

Bu seçimlər şəbəkə operatorları və auditorlar üçündür. Onların heç biri qovşağı işə salmır. Cədvəldə başqa cür göstərilməyibsə, onlar dayandırılmış qovşağın yaddaşının surəti üzərində işləyən `--check-replay` ilə birlikdə icra olunur.

| Seçim | Nəticə |
| --- | --- |
| `--export-taira-history` | yeni özəl qovluqda Taira təkrar icra indeksi və ilkin bloklar |
| `--attest-runtime-floor <HEIGHT>` | saxlanılan nəzarət nöqtəsi haqqında bir imzalanmış bəyanat; bu, ayrıca əməliyyatdır və `--check-replay` ilə birlikdə icra edilə bilməz |
| `--rehearse-sorafs-repair`, `--repair-execution-time-ms` | imzalanmış SoraFS bərpa tranzaksiyasını müvəqqəti vəziyyət üzərində icra edir |
| `--rehearse-taira-activation`, `--rehearse-taira-sponsor-stage`, `--rehearse-taira-keyed-state` | planlaşdırılmış Taira dəyişikliklərini birdəfəlik açarlarla müvəqqəti vəziyyət üzərində icra edir |
| `--recover-stock-row`, `--stock-row-output` | bir Stock sessiyasının açıq sübutu |
| `--runtime-addition-review-request`, `--runtime-addition-review-output` | SoraFS-in səlahiyyətli hesablarının yenilənməsi üçün yoxlama paketi |
| `--world-payout-export-request`, `--world-payout-export-output` | mövcud komissiya qeydi və onu təsdiq edən vəziyyət və yekunluq sübutları |
| `--ironwood-context-export-request`, `--ironwood-context-export-output` | ilkin Ironwood vəziyyət qeydləri, yalnız operator üçün |
| `--fee-evidence-anchor-range`, `--fee-evidence-anchor`, `--fee-evidence-anchor-sha256`, `--fee-evidence-output` | sertifikatlaşdırılmış komissiya qeydlərindən yaradılan etibar dayağı və ya sübut |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | `--check-config` ilə birlikdə hesabın genezisdən sonra SoraCloud xidmətlərini yerləşdirə bildiyini yoxlayır |

Sınaq icrası öz dəyişikliklərini atır. O, heç bir bloku imzalamır və heç nə dərc etmir.

## Avtomatik yaradılan kömək mətni {#generated-help}

Versiyası bərkidilmiş `iroha3d` yığmasının tam yardım mətni belədir:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

Öz işçi nüsxənizin yardım mətninə baxmaq üçün bu əmri icra edin:

```shell
iroha3d --help
```
