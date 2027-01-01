---
translation_locale: uz
translation_source: /get-started/launch-iroha.md
translation_source_hash: 0ac43e5e6c5f024f01680df00fcb72feaca3137fef1f0e74b4a5106e226bf0df
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex+reviewed-supplemental-naming-link
---

# Iroha 3 ni ishga tushirish {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Bu sahifa kompyuteringizda to‘rt validatorli vaqtinchalik Iroha 3 tarmog‘ini ishga tushiradi. Oxirida sizda ishlayotgan reyestr, mablag‘li mijoz hisobi va shu saytdagi boshqa barcha o‘quv qo‘llanmalarda ishlatsa bo‘ladigan mijoz konfiguratsiyasi bo‘ladi.

`PATH` ingizda [Iroha 3 ni o‘rnatish](/uz/get-started/install-iroha.md) sahifasidagi bajariladigan fayllar bo‘lishi kerak. Buyruqlarni Iroha ishchi nusxasining ildiz katalogidan ishga tushiring.

Tarmoqni ishga tushirishning uchta usuli bor:

| Usul | Qachon tanlanadi |
| --- | --- |
| [Yaratilgan to‘plam](#_1-generate-a-local-multi-peer-network) | sizga qat’iy portlar, o‘qish oson konfiguratsiyalar va o‘zingiz boshqaradigan skriptlar kerak |
| [Boshqariladigan tarmoq](#managed-network) | tarmoqni bitta buyruq bilan olmoqchisiz va uning fayllari qayerda turishi muhim emas |
| [Docker to‘plami](#docker-kit) | sizga Linux VM uchun sinovdan o‘tgan, bitta validator to‘xtagandan keyin tiklanishni ham tekshiradigan yuklab olinadigan to‘plam kerak |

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

### To‘rt validatorli Docker to‘plami {#docker-kit}

Yopiq muhitda integratsiyani tekshirish uchun bitta Linux virtual mashinasida (VM) to‘rtta Iroha 3 validatorini ishga tushiring. Imzolangan tranzaksiyani yuboring, bitta validatorni to‘xtating va qolgan uchtasi keyingi tranzaksiyani tasdiqlashini tekshiring. Shu tariqa ma’lumotlar makoni emas, balki ishtirok etish uchun ruxsat talab qiladigan mustaqil reyestr yaratiladi. Ma’lumotlar makoni har doim SORA Nexus tarmog‘iga ulangan bo‘ladi va o‘sha yerda alohida sozlanadi.

#### VM ni tayyorlang {#prepare-the-vm}

Linux x86_64 tizimida Docker Engine, Buildx, Compose v2, Python 3.8 yoki undan yangi versiya hamda `unzip` dasturidan foydalaning. Hisobingiz Docker bilan ishlash huquqiga ega bo‘lishi kerak. Birinchi yig‘ish uchun GitHub, Docker Hub, Debian paketlarining ko‘zgu serverlari va crates.io manziliga HTTPS orqali chiquvchi ulanish kerak.

Biz to‘plamni VM da, olti vCPU va 32 ta GiB RAM bilan bir necha sun’iy tranzaksiyalar yordamida qurdik va sinovdan o‘tkazdik. O‘z ish yukingiz va saqlash muddatingiz uchun xotira hajmini aniqlang. Har bir Docker dvigateli uchun to‘plamning bitta nusxasini ishlating va loopback portlari 18080–18083 ni mavjud holda saqlang.

[To‘rt validatorli to‘plamni yuklab oling](/downloads/iroha-trade-poc.zip). U ishga tushirish dasturi, qulflangan bog‘liqliklar ro‘yxati va ikkita patchni o‘z ichiga oladi. To‘plam o‘zining validatori va mijozini Iroha `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` commitidan yig‘adi va har bir validator shu commitning `irohad` demonini ishga tushiradi. Bu yig‘ma [`iroha3d` ma’lumotnomasi](/uz/reference/iroha3d-cli.md) va ushbu saytning qolgan qismi hujjatlashtiradigan `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` commitidan alohida. Yuklab olingan fayl joylashgan papkada uni tekshiring va arxivdan chiqaring.

```sh
echo '0fe5b372afa026073a0fc0d09b26f8bcc24c86c034da6e018d7c726d37aa3b35  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### Toʻrtta validatorni ishga tushiring va tekshiring {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

Birinchi ishga tushirishda konteyner obrazi yig‘iladi, virtual mashinada (VM) zanjir identifikatori, kalitlar va imzolangan boshlang‘ich blok yaratiladi. Har bir validatorning o‘z doimiy saqlash tomi bor. Tekshiruv dasturi sinov tranzaksiyasini imzolaydi va to‘rtta validatorning har biri uchta qo‘shni tugunga ulanganini hamda yangi blokning xeshi bir xil ekanini bildirishini kutadi. Boshlang‘ich blokda namunaviy hisoblar bor. Sun’iy ma’lumotlardan foydalaning va APIs faqat mahalliy loopback interfeysi orqali ochiq bo‘lsin.

Birinchi validatorning holatini VM dan o‘qish uchun, JSON ni aniq so‘rang.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### Validatorning muvaffaqiyatsizligini sinash {#test-a-validator-failure}

```sh
python3 poc.py failover
```

Sinov bitta validatorni to‘xtatadi, yangi tranzaksiya yuboradi va qolgan uchta validatorda tasdiqlangan blok xeshini solishtiradi. Keyin to‘rtinchi validatorni qayta ishga tushirib, uning ham o‘sha blokka yetishini kutadi. Virtual mashina (VM) ishdan chiqsa, to‘rtta validator ham to‘xtaydi. Bitta jismoniy xostning ishdan chiqishini sinash uchun to‘rtta mustaqil xostning har biriga bittadan validator joylashtiring.

#### To'xtatish va davom ettirish {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

Ikkala buyrug‘ni ham bir xil chiqarilgan katalogdan ishlating. Uning `state/` katalogini va to‘rt Docker hajmini birga saqlang, shunda qayta ishga tushirilgan validatorlar bir xil blokcheyn ledjerini ochishi mumkin. Agar ishga tushirish to‘xtab qolsa, u yerda `python3 poc.py logs` ni ishga tushiring.

### SORA Nexus profili {#_3-nexus-profile}

`kagami localnet` bilan yaratilgan mahalliy tarmoq dasturchilar uchun oddiy tarmoqdir. Yo‘laklar va steyk isbotiga asoslangan validatorlar kabi SORA Nexus xatti-harakatini sinash uchun buning o‘rniga SORA Nexus to‘plamini yarating:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

U yuqoridagi to‘plam bilan bir xil fayl nomlaridan foydalanadi, shuning uchun uning mijoz konfiguratsiyasi `./nexus/client.toml` bo‘ladi. U standart portlar ham bir xil. Avval boshqa tarmoqni to‘xtating yoki `--base-api-port` va `--base-p2p-port` bilan boshqa portlarni tanlang.

Manba daraxtidagi `defaults/nexus/config.toml` operatorlar uchun namunadir. Unda siz taqdim etishingiz kerak bo‘lgan kalit fayllari va genezis xeshi ko‘rsatilgan, shuning uchun u o‘z-o‘zidan ishga tushmaydi. Mavjud SORA Nexus tarmog‘i uchun tugun tayyorlashda `kagami wizard` dan foydalaning; [SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md) sahifasiga qarang.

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

## Jamoat API endpointini sinab ko‘ring {#try-the-public-endpoint}

Ilova reyestr uchun virtual mashina (VM) ishga tushirmasdan Taira tarmog‘idagi SORA Nexus universal ma’lumotlar makonini o‘qishi mumkin. `curl` va `jq` o‘rnatilgan ish stansiyasidan sinov tarmog‘iga quyidagi faqat o‘qish uchun so‘rovni yuboring.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Javob so'ralgan tugunning ulanayotgan tarmoq tengdoshlarini, yakunlangan bloklarni, tasdiqlangan tranzaksiyalarni va navbatdagi tranzaksiyalarni bildiradi. Joylashtirish rejalashtirish uchun [Tarmoqni joylashtirish](/uz/guide/best-practices/network-deployment.md) ga qarang.
