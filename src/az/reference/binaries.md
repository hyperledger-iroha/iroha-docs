---
translation_locale: az
translation_source: /reference/binaries.md
translation_source_hash: b27960bfc83d7cfc8bfb834979ff35da9bbcb6a99b883613fa71bb60eaa3aac9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha icra faylları ilə iş {#working-with-iroha-binaries}

Bu səhifə hər Iroha proqramının nə etdiyini və onun necə yığılıb işə salındığını izah edir.

Iroha 3 operatorunun iş axını dörd əsas icra faylı üzərində qurulub:

- qovşaq proqramını işlətmək üçün [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/irohad)
- Taira validatorlarının kanonik işəsalma proqramı olan `iroha3d_taira`
- CLI və operator əmrləri üçün [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli)
- açarlar, genezis, lokal şəbəkələr və profillər üçün [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami)

Repozitoriyada müəyyən tapşırıqlar üçün alətlər də var:

| İcra faylı | Təyinatı |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama paketlərini](/az/guide/tutorials/musubi.md) idarə etmək |
| `koto` | Kotodama müqavilələrini kompilyasiya etmək, sınaqdan keçirmək və redaktorlara dil dəstəyi vermək |
| `iroha_monitor` | Bir neçə qovşağı terminaldan izləmək |
| `izanami` | Test qovşaqlarından ibarət şəbəkədə [xaos testləri](/az/guide/advanced/chaos-testing.md) aparmaq |

## Mənbə kodundan yığma {#build-from-source}

İlkin mənbədəki iş sahəsinin kök qovluğundan:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Buraxılış icra faylları bundan sonra `target/release/` qovluğunda olur.

`kagami` və `iroha3d` fayllarını eyni işçi nüsxədən yığın. `kagami localnet up` yanındakı `iroha3d` icra faylını işə salır və başqa mənbədən olanı rədd edir.

Əmrlər dəstinə baxmaq üçün:

```bash
./target/release/iroha3d --help
./target/release/iroha3d_taira --help
./target/release/iroha --help
./target/release/kagami --help
```

## Birbaşa repozitoriyadan işə salma {#run-directly-from-the-repository}

Heç nəyi sistem üzrə quraşdırmaq istəmirsinizsə, `cargo run` istifadə edin:

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run -p iroha_cli --bin iroha -- --help
cargo run -p iroha_kagami --bin kagami -- --help
```

## Docker imici {#docker-image}

Mənbə kodunun iş sahəsi işçi nüsxədəki koda uyğun Docker Compose faylları yaratmaq üçün `kagami localnet generate` və `kagami docker` əmrlərindən istifadə edir. İmic Kagami ilə eyni Git reviziyasından yığılmalıdır. Onu lokal teqlə yığın:

```bash
docker build -t hyperledger/iroha:dev .
```

CLI-ni konteynerdə icra edin:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami-ni konteynerdə icra edin:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Qovşağı işə salmaq üçün əvvəlcə lokal şəbəkə və Compose faylı yaradın:

```bash
cargo run -p iroha_kagami --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run -p iroha_kagami --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` qovluğundakı fayllarda şəxsi açarlar var. Konteynerdə qovşaq proqramını işlədən istifadəçi ID-si qovşaq qovluqlarının sahibi olmalıdır. Linux-da `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` layihəni düzgün sahibliklə hazırlayır.

Konteynerlərə ehtiyacınız yoxdursa, `kagami localnet up` dörd validatorlu şəbəkəni birbaşa işə salır və idarə edir.

## Hansı icra faylından istifadə etməli? {#which-binary-should-i-use}

- Taira validatorlarının ictimai buraxılışından kənar qovşaqları işə salarkən və ya istismar edərkən `iroha3d` istifadə edin.
- `iroha3d_taira --sora` əmrindən yalnız Taira validatorunun kanonik yerləşdirilməsi üçün istifadə edin; o, Taira-nın zəncir, yaddaş və icra mühitindəki imzalayan profilini məcburi tətbiq edir. O, yalnız Unix sistemlərində işləyir.
- Reyestri sorğulamaq, tranzaksiya göndərmək və ya operator son nöqtələrinə baxmaq lazım olduqda `iroha` alətindən istifadə edin.
- Açarlar, genezis manifestləri, profil dəstləri və ya lokal şəbəkə faylları lazım olduqda `kagami` istifadə edin.
