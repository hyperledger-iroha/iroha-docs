---
translation_locale: az
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha 3-ün quraşdırılması {#install-iroha-3}

Bu səhifə `hyperledger-iroha/iroha` mənbə kodunun iş sahəsindən istifadə edərək Iroha 3 alətlər dəstinin və icra fayllarının cari quraşdırılma qaydasını təsvir edir.

## 1. İlkin şərtlər {#_1-prerequisites}

Əvvəlcə bunları quraşdırın:

- [rustup](https://www.rust-lang.org/tools/install); onunla `rust-toolchain.toml` faylında bərkidilmiş alətlər dəsti (`1.99.1`) avtomatik quraşdırılır
- `git`
- istəyə görə, konteynerdə işləyən lokal şəbəkə üçün Linux-da Compose v2 ilə Docker
- istəyə görə, töhfə yoxlamaları üçün Python 3.11 və ya daha yeni versiya və [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. İş sahəsinin klonlanması {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

Çatışmayan hər şeyin siyahısını və onu quraşdıran əmrləri görmək üçün işçi nüsxədə `make doctor` əmrini işə salın.

## 3. İş sahəsinin yığılması {#_3-build-the-workspace}

Qovşaq proqramını, əmr sətri müştərisini və şəbəkə alətini birlikdə yığın, sonra onları `PATH` dəyişəninə əlavə edin:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` yanındakı `iroha3d` faylını işə salır və yoxlayır, ona görə də hər ikisini eyni işçi nüsxədən yığın.

Müqavilə paketləri üçün Kotodama alətlərini də yığın:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Optimallaşdırılmış icra faylları üçün `--release` əlavə edin və əvəzində `target/release` qovluğundan istifadə edin:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Yaranan icra faylları `target/debug/` və ya `target/release/` qovluğuna yazılır.

`cargo build --workspace` bütün crate-ləri kompilyasiya edir və təxminən 20 dəqiqə çəkir. O, yalnız Iroha-nın özü üzərində işləyəndə lazımdır.

## 4. Quraşdırılmış alətlərin yoxlanması {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

Adətən istifadə edəcəyiniz icra faylları bunlardır:

| İcra faylı | Nə üçündür |
| --- | --- |
| `iroha3d` | qovşağı işə salmaq |
| `iroha3d_taira` | sabit şəbəkə quruluşu ilə Taira validatorunu işə salmaq |
| `iroha` | reyestri oxumaq, tranzaksiya göndərmək və operator son nöqtələrini sorğulamaq |
| `kagami` | lokal şəbəkələri işə salmaq, müqavilələri yerləşdirmək, açarlar və genezis yaratmaq |
| `musubi` | Kotodama müqavilə paketlərini yığmaq, sınaqdan keçirmək, yerləşdirmək və çağırmaq |
| `koto` | ayrıca Kotodama mənbə fayllarını yoxlamaq, kompilyasiya etmək, sınaqdan keçirmək və formatlaşdırmaq |

## 5. İstəyə bağlı lokal şəbəkə və Docker variantı {#_5-optional-localnet-and-docker-path}

Kagami işçi nüsxədəki koda uyğun lokal şəbəkələr yaradır:

- `kagami localnet up` sizin üçün dörd validatorlu şəbəkəni işə salır və idarə edir
- `kagami localnet generate` qovşaq konfiqurasiyalarını, imzalanmış genezisi, müştəri konfiqurasiyasını, işə salma və dayandırma skriptlərini seçdiyiniz qovluğa yazır
- `kagami docker` yaradılmış qovluq üçün Docker Compose faylı yazır

[Iroha 3-ün işə salınması](/az/get-started/launch-iroha.md) səhifəsi ilə davam edin.
