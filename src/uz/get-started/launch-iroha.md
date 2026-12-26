---
translation_locale: uz
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# Iroha 3 ni ishga tushirish {#launch-iroha-3}

Bu sahifa kompyuteringizda to‘rt validatorli vaqtinchalik Iroha 3 tarmog‘ini ishga tushiradi. Oxirida sizda ishlayotgan reyestr, mablag‘li mijoz hisobi va shu saytdagi boshqa barcha o‘quv qo‘llanmalarda ishlatsa bo‘ladigan mijoz konfiguratsiyasi bo‘ladi.

`PATH` ingizda [Iroha 3 ni o‘rnatish](/uz/get-started/install-iroha.md) sahifasidagi bajariladigan fayllar bo‘lishi kerak. Buyruqlarni Iroha ishchi nusxasining ildiz katalogidan ishga tushiring.

Tarmoqni ishga tushirishning ikki usuli bor:

| Usul | Qachon tanlanadi |
| --- | --- |
| [Yaratilgan to‘plam](#_1-generate-a-local-multi-peer-network) | sizga qat’iy portlar, o‘qish oson konfiguratsiyalar va o‘zingiz boshqaradigan skriptlar kerak |
| [Boshqariladigan tarmoq](#managed-network) | tarmoqni bitta buyruq bilan olmoqchisiz va uning fayllari qayerda turishi muhim emas |

Boshqa sahifalar yaratilgan to‘plamdan foydalanadi, chunki uning yo‘llari va portlari oldindan ma’lum.

## 1. Bir nechta tugunli mahalliy tarmoq yaratish {#_1-generate-a-local-multi-peer-network}

To‘rtta validator uchun konfiguratsiyalar va genezisni yarating:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Tugunlar soni 4, 7, 10 yoki 31 gacha bo‘lgan boshqa `3f + 1` qiymat bo‘lishi kerak. Chiqish katalogi yangi yoki bo‘sh bo‘lishi kerak. Unda quyidagilar bo‘ladi:

| Yo‘l | Mazmuni |
| --- | --- |
| `client.toml` | mablag‘li mijoz hisobi; u komissiyalarni XOR (`xor#universal`) bilan to‘laydi, hisoblarni ro‘yxatdan o‘tkaza oladi va shartnomalarni joylashtira oladi |
| `peer0.toml` dan `peer3.toml` gacha | validator konfiguratsiyalari |
| `nodes/peerN/secrets/`, `nodes/peerN/state/` | har bir validatorning maxfiy kalitlari va saqlangan reyestri |
| `genesis.json`, `genesis.signed.nrt` | genezis manifesti va imzolangan genezis bloki |
| `genesis.expected_hash` | mijozlar va tugunlar mos kelishi shart bo‘lgan tarmoq identifikatori |
| `runtime/operator-signer.key` | faqat operatorga ochiq diagnostika uchun kalit |
| `start.sh`, `stop.sh` | validatorlarni ishga tushiradigan va to‘xtatadigan skriptlar |

::: warning
Katalogda maxfiy kalitlar bor. Uni versiyalarni boshqarish tizimiga qo‘shmang va bu kalitlardan boshqa tarmoqda qayta foydalanmang.
:::

Mahalliy muhitda konteynersiz tezkor sinov o‘tkazish uchun yaratilgan tugunlarni bevosita ishga tushiring:

```bash
bash ./localnet/start.sh
```

Skript Kagami bilan birga yig‘ilgan `iroha3d` faylidan foydalanadi. Boshqa bajariladigan fayldan foydalanish uchun `IROHAD_BIN` ni belgilang. Har bir validator o‘z jurnalini `./localnet/peerN.log` fayliga yozadi.

Standart holatda yaratilgan xizmatlar to‘plami quyidagilarni ochadi:

- tugunlarning `1337` dan `1340` gacha bo‘lgan P2P portlari
- Torii xizmatining `8080` dan `8083` gacha bo‘lgan HTTP portlari
- `./localnet/client.toml` manzilidagi tayyor mijoz konfiguratsiyasi

## 2. Tarmoq ishlayotganini tekshirish {#_2-verify-that-the-network-is-up}

Birinchi tugunda holat so‘nggi nuqtasini tekshiring:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` — reyestr balandligi, `peers` ulangan tugunlar sonini, `queue_size` esa kutayotgan tranzaksiyalar sonini ko‘rsatadi. Validatorlar bo‘sh blok yaratmaydi, shuning uchun bo‘sh turgan tarmoqda balandlikning o‘zgarmasligi normal holat.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Tranzaksiya yuborishdan oldin `Ready` javobini kuting. [Muammolarni bartaraf etish →](/uz/help/overview.md)

Faqat reyestr balandligini o‘qish uchun quyidagidan foydalaning:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

CLI dasturiga darhol to‘plamdagi mijoz konfiguratsiyasini ko‘rsatishingiz mumkin:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Yangi tarmoqda `universal.universal` domeni allaqachon mavjud. Validatorlar yangi blok bo‘yicha kelishishini tasdiqlash uchun tranzaksiya yuboring:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Buyruq tranzaksiya qo‘llanguncha kutadi, so‘ng uning kvitansiyasini chiqaradi.

::: tip
CLI darsi davomida tarmoq ishlab tursin. Dars tugagach uni to‘xtating.

[Iroha 3 bilan CLI orqali ishlash](/uz/get-started/operate-iroha-via-cli.md)
:::

## Iroha’ni ishga tushirishning boshqa usullari {#other-options}

### Boshqariladigan tarmoq {#managed-network}

`kagami localnet up` kalitlar va genezisni yaratadi, to‘rtta validatorni ishga tushiradi va to‘rttalasi sinov tranzaksiyasini yakunlaganda ishini tugatadi:

```bash
kagami localnet up
kagami localnet status
```

Chiqishda tarmoqning `account` va `client config` qiymatlari bo‘ladi. Bu yo‘lni `iroha` mijoziga bering:

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` shu yo‘lni keyinroq yana chiqaradi. Fayllar loyihangizdan tashqaridagi yopiq katalogda, har bir Git repozitoriysi yoki Musubi ish maydoni uchun alohida omborda saqlanadi. `down` validatorlarni to‘xtatadi va reyestrni saqlab qoladi, shuning uchun keyingi `up` to‘xtagan joyingizdan davom etadi. `kagami localnet reset local` o‘sha reyestrni foydalanishdan chiqaradi, `kagami localnet logs --peer 0 --follow` esa validator jurnalini chiqaradi.

Mahalliy ombor va paketlar registri ham kerak bo‘lgan tarmoqni yaratayotganda `--with-storage` qo‘shing, masalan `kagami localnet up registry --with-storage`.

### Docker Compose {#docker-compose}

Compose v2 o‘rnatilgan Linux tizimida yordamchi skript e’lon qilingan obrazdan foydalanib, to‘rt validatorli alohida loyihani tayyorlaydi:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

Mijoz konfiguratsiyasi `$HOME/iroha-compose/localnet/client.toml` faylida, portlar esa yuqoridagi bilan bir xil. Nativ tarmoq ishlab turgan bo‘lsa, avval uni to‘xtating.

Allaqachon yaratgan to‘plamingiz uchun Compose faylini yozish uchun `kagami docker` buyrug‘ini xuddi shu Iroha reviziyasidan olingan obraz bilan ishlating:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

Konteynerlar `localnet/nodes/` katalogini ulaydi, shuning uchun bu fayllar konteyner foydalanuvchisiga tegishli bo‘lishi kerak. Yordamchi skript buni siz uchun sozlaydi; buyruqni qo‘lda ishlatganda buni o‘zingiz qilishingiz kerak.

### Nexus profili {#_3-nexus-profile}

`kagami localnet` bilan yaratilgan mahalliy tarmoq dasturchilar uchun oddiy tarmoqdir. Yo‘laklar va steyk isbotiga asoslangan validatorlar kabi SORA Nexus xatti-harakatini sinash uchun buning o‘rniga Nexus to‘plamini yarating:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

U yuqoridagi to‘plam bilan bir xil fayl nomlaridan foydalanadi, shuning uchun uning mijoz konfiguratsiyasi `./nexus/client.toml` bo‘ladi. U standart portlar ham bir xil. Avval boshqa tarmoqni to‘xtating yoki `--base-api-port` va `--base-p2p-port` bilan boshqa portlarni tanlang.

Manba daraxtidagi `defaults/nexus/config.toml` operatorlar uchun namunadir. Unda siz taqdim etishingiz kerak bo‘lgan kalit fayllari va genezis xeshi ko‘rsatilgan, shuning uchun u o‘z-o‘zidan ishga tushmaydi. Mavjud Nexus tarmog‘i uchun tugun tayyorlashda `kagami wizard` dan foydalaning; [SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md) sahifasiga qarang.

## Mahalliy tarmoqni to‘xtatish {#_4-stop-the-local-network}

Konteynersiz yaratilgan mahalliy tarmoq uchun:

```bash
bash ./localnet/stop.sh
```

Compose loyihasi uchun:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

Ikkalasi ham reyestrni saqlab qoladi. Tarmoqni avvalgi buyruq bilan qayta ishga tushiring. Bo‘sh reyestrdan boshlash uchun katalogni o‘chiring va yangisini yarating.

**Boshqariladigan tarmoq**

```bash
kagami localnet down
```
