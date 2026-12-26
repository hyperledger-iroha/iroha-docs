---
translation_locale: az
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 5fc2eacb2a5e357149282c74e041563625536421227185dd4668476ce3431ed5
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Docker konteynerində Iroha-nın operativ yenilənməsi {#hot-reload-iroha-in-a-docker-container}

Operativ yenilənmədən yalnız lokal sazlama üçün istifadə edin. Adi lokal inkişaf üçün imici yenidən yığmağa və ya yaradılmış Docker Compose konteynerlərini yeni Kagami dəsti ilə yenidən işə salmağa üstünlük verin.

## Qovşağın icra faylının əvəz edilməsi {#replace-the-peer-binary}

Mənbə kodunun iş sahəsindən Linux üçün qovşaq proqramının icra faylını yığın. Hədəf platforma konteyner imicinin CPU növünə və C kitabxanasına uyğun olmalıdır, məsələn:

```bash
cargo build --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Onu işləyən qovşaq konteynerinə kopyalayın, sonra həmin konteyneri yenidən işə salın:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Bütün qovşaqlar eyni Iroha reviziyasını işlətməlidir. Protokolu və ya icra siyasəti fərqli olan qovşaqlar bir-birinə qoşulmaqdan imtina edir.

Konteynerin adını dəqiqləşdirmək üçün `docker ps` istifadə edin. Yaradılmış dəstdə qovşaq konteynerləri `./docker-compose.yml` faylında müəyyən edilir.

## Müvəqqəti şəbəkədə genezisin yenidən təsdiqlənməsi {#recommit-genesis-in-a-disposable-network}

Qovşaq genezisi yalnız yaddaşı boş olduqda təsdiqləyir. Birdəfəlik Docker şəbəkəsi üçün konteynerləri dayandırın, köhnə dəsti vəziyyəti ilə birlikdə silin, yeni dəst yaradın və yenidən işə salın:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Bu, köhnə şəbəkənin reyestrini silir. Göstərildiyi kimi, Compose faylını dəstin qovluğundan kənarda saxlayın. `kagami docker` yalnız BLS-normal validatorlarını dəstəkləyir; `localnet generate` standart olaraq məhz bu növü yaradır.

Vəziyyəti saxlanılmalı olan şəbəkədə genezisi əvəz etməyin.

## Xüsusi konfiqurasiyadan istifadə {#use-custom-configuration}

Qovşaq konfiqurasiyası TOML formatındadır. Yaradılmış dəstdə hər qovşaq üçün bir fayl var: `peer0.toml` faylından `peer3.toml` faylına qədər. Compose faylı onların hər birini heşi ilə birlikdə öz içinə daxil edir, qovşağın açarlarını və vəziyyətini isə `./localnet/nodes/` qovluğundan qoşur.

Ayarı dəyişmək üçün `./localnet` qovluğundakı qovşaq faylını redaktə edin, `kagami docker` əmrini `--force` ilə yenidən icra edin və konteynerləri yenidən işə salın. Konteynerin içindəki nüsxəni redaktə etməyin. Yaradılmış faylları bir yerdə saxlayın: qovşaq öz imzalanmış genezisinə uyğun gəlməyən konfiqurasiyanı rədd edir.
