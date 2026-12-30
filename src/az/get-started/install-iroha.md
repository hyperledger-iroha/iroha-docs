---
translation_locale: az
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Iroha 3 quraşdır {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Bu səhifə yuxarı axın `hyperledger-iroha/iroha` iş sahəsini istifadə edərək Iroha 3 alət dəsti və ikili faylların cari quraşdırma iş axışını əhatə edir.

Birbaşa hostda quraşdırmaq üçün aşağıdakı Rust təlimatlarına əməl edin. Docker ilə dörd validatoru işə salmaq üçün [Iroha 3-ün işə salınması](/az/get-started/launch-iroha.md) təlimatından başlayın.

## 1. Tələblər {#_1-prerequisites}

İlk olaraq bunları quraşdırın:

- [rustup](https://www.rust-lang.org/tools/install), buna görə də bərkidilmiş `rust-toolchain.toml` alət zənciri (`1.99.1`) avtomatik olaraq quraşdırılır
- `git`
- istəyə görə, yerli çoxnövlü sürətli başlatma üçün Docker və Docker Compose

## 2. İş sahəsini klonlayın {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### Nix ilə əlavə tərtibat mühiti {#optional-nix-development-shell}

Nix istifadə edirsinizsə, mühiti repozitoriyanın kök qovluğundan açın. Fenix Rust-un sabit versiyasını təqdim edir və bu versiya `rust-toolchain.toml` faylında göstəriləndən fərqlənə bilər. Bu əmr `flake.lock` faylını dəyişmir, buna görə də versiyası sabitlənməmiş asılılıqlar hər işəsalmada dəyişə bilər.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Alət əlavə etmək üçün [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) faylında `devShells.default` bölməsini tapın. `nativeBuildInputs` siyahısında `pkg-config` sətrindən sonra ayrıca sətirdə `jq` əlavə edin. `exit` əmrini icra edin, mühiti yenidən açın və `jq --version` ilə versiyanı yoxlayın.

## 3. İş sahəsini qurun {#_3-build-the-workspace}

Hər şeyi qurun:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Daha kiçik operator yönümlü bir quruluş üçün yalnız əsas ikilikləri tərtib edin:

[Mənbədən qur](/az/reference/binaries.md#build-from-source)

Alınan ikili fayllar `target/debug/` və ya `target/release/` ünvanına yazılır.

## 4. Quraşdırılmış Alətləri Yoxlayın {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Siz adətən istifadə edəcəyiniz dörd ikilik bunlardır:

- standart şəbəkə iştirakçısı demonu üçün `iroha3d`
- `iroha3d_taira` tək protokol-standart Taira təsdiqedicisi başlatıcısı üçün
- `iroha` üçün CLI Torii və operator API son nöqtələrinə giriş
- `kagami` açarlar, blokçeyn genesis texniki göstərişləri və lokalnet profilləri üçün

## 5. İxtiyari Localnet və Docker Yolu {#_5-optional-localnet-and-docker-path}

Cari mənbə dəstəklənən lokalnet axını Kagami tərəfindən yaradılır. Bu, şəbəkə həmkarı konfiqurasiyalarını, blockchain genesis sənədlərini, müştəri konfiqurasiyasını, köməkçi skriptləri və çıxarılan kodla uyğunlaşan istəyə bağlı Compose faylını yazır:

- Kagami tərəfindən başladılan və nəzarət olunan yerli şəbəkə üçün `kagami localnet up`
- yerli həmyaşıd qovşaqların birbaşa işləyən skriptləri üçün `kagami localnet generate`
- `kagami docker` üçün Docker Compose localnet qovluğundan yaradıldı

[Başlat Iroha 3](/az/get-started/launch-iroha.md) ilə davam et.
