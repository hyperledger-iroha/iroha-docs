---
translation_locale: uz
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Docker konteynerida Iroha dasturini to‘xtatmasdan almashtirish {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Ishlab turgan konteynerdagi faylni almashtirishdan faqat mahalliy nosozliklarni tuzatish uchun foydalaning. Odatdagi mahalliy ishlab chiqishda obrazni qayta yig‘ishni yoki yangi Kagami to‘plamidan yaratilgan Docker Compose xizmatlarini qayta ishga tushirishni afzal ko‘ring.

Docker’da bir xil manba versiyasidan yigʻilgan bajariladigan fayllar bilan toʻrtta validatorni ishga tushirish uchun [Ishga tushurish Iroha 3](/uz/get-started/launch-iroha.md#docker-kit) qoʻllanmasiga amal qiling.

## Tugunning bajariladigan faylini almashtirish {#replace-the-peer-binary}

Asosiy manba kodining ish maydonidan Linux uchun fon xizmatining bajariladigan faylini yig‘ing. Yig‘ish maqsadi obrazning CPU turi va C kutubxonasiga mos bo‘lishi kerak, masalan:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Uni ishlab turgan tugun konteyneriga nusxalang, so‘ngra shu konteynerni qayta ishga tushiring:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Barcha tugunlar Iroha manba kodining bir xil reviziyasida ishlashi kerak. Protokoli yoki bajarish siyosati har xil bo‘lgan tugunlar bir-biriga ulanishni rad etadi.

Konteyner nomini aniqlash uchun `docker ps` dan foydalaning. Yaratilgan xizmatlar to‘plamida tugun konteynerlari `./docker-compose.yml` faylida belgilangan.

## Vaqtinchalik tarmoqda genezisni qayta yakunlash {#recommit-genesis-in-a-disposable-network}

Tugun genezisni faqat ombori bo‘sh bo‘lganda yakuniy yozadi. Vaqtinchalik Docker tarmog‘i uchun xizmatlarni to‘xtating, eski to‘plamni holati bilan birga o‘chiring, yangi to‘plam yarating va qaytadan ishga tushiring:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Bu eski tarmoq reyestrini o‘chirib tashlaydi. Compose faylini ko‘rsatilganidek to‘plam katalogidan tashqarida saqlang. `kagami docker` faqat BLS-normal validatorlarini qo‘llab-quvvatlaydi; `localnet generate` uchun standart qiymat ham shu.

Holatini saqlab qolish shart bo‘lgan tarmoqda genezisni almashtirmang.

## Maxsus konfiguratsiyadan foydalanish {#use-custom-configuration}

Tugun konfiguratsiyasi TOML formatida yoziladi. Yaratilgan to‘plamda har bir tugun uchun bittadan fayl bor: `peer0.toml` dan `peer3.toml` gacha. Compose fayli ularning har birini xeshi bilan birga o‘z ichiga oladi va tugun kalitlari hamda holatini `./localnet/nodes/` katalogidan ulaydi.

Sozlamani o‘zgartirish uchun `./localnet` ichidagi tugun faylini tahrirlang, `kagami docker` buyrug‘ini `--force` bilan qayta bajaring va xizmatlarni yana ishga tushiring. Konteyner ichidagi nusxani tahrirlamang. Yaratilgan fayllarni birga saqlang: tugun o‘zining imzolangan genezisiga mos kelmaydigan konfiguratsiyani rad etadi.
