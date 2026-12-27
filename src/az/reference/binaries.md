---
translation_locale: az
translation_source: /reference/binaries.md
translation_source_hash: ecd674127aaf7142b74649daf0ad9d487604512c3fa9e4b14fdbcf30078dd6ab
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Iroha İkilik Fayllarla İş {#working-with-iroha-binaries}

Iroha 3 operator iş axını dörd əsas binar ətrafında fırlanır:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/irohad) şəbəkə həmkar demonu işlətmək üçün
- `iroha3d_taira` tək protokol-standart Taira təsdiqedicisi başlatıcısı üçün
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_cli) üçün CLI və operator əmrləri
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_kagami) açarlar, blokçeyn başlanğıcı, yerli şəbəkələr və profillər

## Mənbədən qur {#build-from-source}

Yuxarı axın iş sahəsinin kökündən:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Buraxılış binarları sonra `target/release/` ünvanında mövcuddur.

Əmr səthini yoxlamaq üçün:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Yalnız Repozitoriyadan İcra Et {#run-directly-from-the-repository}

Əgər heç nəyi qlobal şəkildə qurmaq istəmirsinizsə, `cargo run` istifadə edin:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Şəkil {#docker-image}

Yuxarı axın iş sahəsi `kagami localnet` və `kagami docker`-dən istifadə edərək yoxlanmış kod ilə uyğun gələn Docker Compose faylları yaradır. `hyperledger/iroha:dev` şəkli həmin yaradılmış fayllarla istifadə oluna bilər.

Konteynerdə CLI-i işə salın:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Bir konteynerdə Kagami-i işə salın:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Şəbəkə həmkarını işə salmaq üçün əvvəlcə bir localnet və Compose faylı yaradın:

```bash
kagami localnet --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

## Hansı ikili fayldan istifadə etməliyəm? {#which-binary-should-i-use}

- İctimai Taira doğrulayıcı buraxılışı xaricində şəbəkə tərəfdaşlarını işə salarkən və ya idarə edərkən `iroha3d`-dən istifadə edin.
- `iroha3d_taira --sora` yalnız tək bir protokol-standart Taira doğrulayıcı yerləşdirilməsi üçün istifadə edin; bu Taira-in zəncirini, yaddaşını və icraçi imzaçısının profilini tətbiq edir.
- `iroha`-dən blokçeyn dəftərini sorğulamaq, əməliyyatları təqdim etmək və ya operator API uç nöqtələrini yoxlamaq lazım olduqda istifadə edin.
- Açarlar, blokçeyn genesis texniki manifestləri, profil paketləri və ya localnet aktivlərinə ehtiyacınız olduqda `kagami`-dən istifadə edin.
