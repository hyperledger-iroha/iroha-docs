---
translation_locale: uz
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Izanami bilan xaos testlash {#chaos-testing-with-izanami}

Izanami — asosiy Iroha ish maydonidagi xaos testlash vositasi. U vaqtinchalik mahalliy Iroha klasterini ishga tushiradi, sozlanadigan ish yukini yuboradi va tanlangan tugunlarda nosozliklar hosil qiladi, shunda operatorlar boshqariladigan nosozlik sharoitida tarmoq oldinga siljishda davom etishini tekshira oladi.

Izanami vositasidan ishlab chiqarishdan oldingi bardoshlilik tekshiruvlari, regressiyalarni takrorlash va konsensusni sozlash uchun foydalaning. Uni ishlab chiqarish tarmog‘iga yo‘naltirmang: vosita o‘zi ishga tushirgan tugunlarni to‘liq boshqarishga mo‘ljallangan, jumladan, tugunlarni qayta ishga tushirish, omborni tozalab tashlash, ishonchli tugunlarni vaqtincha ajratish hamda mahalliy CPU yoki diskka yuklama berish.

## Dastlabki talablar {#prerequisites}

Izanami vositasini bu hujjatlar repozitoriysidan emas, [Iroha manba kodi repozitoriysidan](https://github.com/hyperledger-iroha/iroha) ishga tushiring:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

Bajariladigan faylga tarmoqqa ulangan tugunlarni yaratish va boshqarishga aniq ruxsat berilishi shart. TUI ishlatilmaydigan har bir ishga tushirishda `--allow-net` ni bering yoki TUI ichida `allow_net` ni yoqing.

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

Ishga tushirishni interaktiv sozlash uchun:

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami har bir ishga tushirish sozlamalarini foydalanuvchi konfiguratsiyasi katalogida saqlaydi. TUI saqlangan sozlamalardan boshlaydi, siz bergan bayroqlar esa ulardan ustun turadi. `--tui` berilmagan ishga tushirishlar faqat bayroqlar va ularning standart qiymatlaridan foydalanadi. Ishga tushirishdan oldin ko‘rsatilgan sozlamalarni ko‘rib chiqing.

## Boshlang‘ich ishga tushirish {#baseline-run}

Og‘ir nosozliklarni qo‘shishdan oldin bitta takrorlanadigan tayanch sinovdan boshlang:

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

`--peers` `3f + 1` tugundan iborat yaroqli validatorlar guruhi bo‘lishi shart: 4, 7, 10 va hokazo, 31 gacha. `--faulty` `f` dan oshmasligi kerak, shuning uchun to‘rt tugunli ishga tushirishda bitta nosoz tugunga ruxsat beriladi.

Bu ishga tushirish klaster so‘ralgan bloklar soniga yetsa, taym-aut doirasida oldinga siljishda davom etsa va bloklar oralig‘i bo‘yicha ixtiyoriy p95 chegarasidan oshmasagina muvaffaqiyatli bo‘ladi.

Buyruq, boshlang‘ich qiymat, Iroha kommiti, tugunlar soni, nosoz tugunlar soni, ish yuki profili, maqsadli TPS va kechikish chegarasini jurnallar bilan birga yozib qo‘ying. Bu qiymatlarsiz boshqa operator aynan shu nosozlik shaklini takrorlay olmaydi.

## Ish yuki profillari {#workload-profiles}

Izanami ikkita ish yuki profiliga ega:

| Profil | Nima uchun ishlatiladi | Izohlar |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | Uzoq davom etadigan sinovlar va takrorlanadigan unumdorlik tekshiruvlari | Xavfsiz bajariladigan ssenariylarni afzal ko‘radi |
| `chaos` | Nosozlik yo‘llarini qamrab olish | Ataylab noto‘g‘ri tuzilgan ssenariylarni o‘z ichiga oladi |

Avval barqaror profildan foydalaning:

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

Tayanch sinov natijalari tushunarli bo‘lgach, xaos profiliga o‘ting:

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

Shartnomani joylashtirish ssenariylari aniq ruxsat berilmagan bo‘lsa, barqaror sinovlarda o‘chirilgan bo‘ladi:

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

Ishga tushirish asosiy ish maydoniga o‘rnatilgan standart SORA Nexus sozlamalaridan foydalanishi kerak bo‘lsa, `--nexus` dan foydalaning. Bu standart sozlamalar NPoS konsensusini ham tanlaydi.

Tugunlar diagnostikasining nusxasini saqlash uchun `--diagnostic-dir <DIR>` ni bering. Ishga tushirish tugaganda Izanami klasterni o‘chirib tashlaydi.

## Nosozliklarni boshqarish {#fault-controls}

`--faulty` noldan katta bo‘lganda kamida bitta nosozlik ssenariysi yoqilgan bo‘lishi shart. Nosozlik kalitlari standart holatda yoqilgan, mantiqiy bayroqlarni esa `=false` bilan o‘chirish mumkin. Izanami nosozliklar orasida 5 dan 20 soniyagacha kutadi; oraliqni `--fault-interval-min` va `--fault-interval-max` bilan o‘zgartiring.

| Nosozlik | CLI bayrog‘i | Nimani sinaydi |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| Ishdan chiqish va qayta ishga tushish | `--fault-enable-crash-restart` | Tugun jarayonining to‘xtashi va tiklanishi |
| Omborni tozalash va qayta ishga tushirish | `--fault-enable-wipe-storage` | Mahalliy holat yo‘qolganda tiklanish |
| Noto‘g‘ri tranzaksiyalar oqimi | `--fault-enable-spam-invalid-transactions` | Qabul qilish va rad etish yo‘llari |
| Tarmoq kechikishi | `--fault-enable-network-latency` | Tugunlar o‘rtasidagi sekin xabar tarqatish |
| Tarmoq bo‘linishi | `--fault-enable-network-partition` | Ishonchli tugunlarni vaqtincha ajratib qo‘yish |
| CPU yuklamasi | `--fault-enable-cpu-stress` | Mahalliy tekshirish va rejalashtirishga bosim |
| Diskning to‘yinishi | `--fault-enable-disk-saturation` | Mahalliy omborga bosim |

Faqat tarmoq bo‘linishi sinaladigan ishga tushirish uchun:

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

Kiritilgan nosozlikdan oldin va keyin boshqariladigan barqaror davrni saqlash uchun `--fault-window-start` va `--fault-window-end` dan foydalaning. Bu ishga tushish davridagi tebranishlarni nosozlik ta’siridan ajratishni osonlashtiradi.

## Ssenariy shakllari {#scenario-shapes}

Asosiy repozitoriydagi [Izanami ssenariylar katalogi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md) blokcheyn aloqasidagi keng tarqalgan nosozlik shakllarini CLI profillariga moslaydi. Ularni xuddi shu bayroqlar bilan modellashtirish mumkin:

| Ssenariy | Odatdagi tuzilishi |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Maqsadli yuklama | `--faulty 0`, yuqori `--tps`, bitta yuboruvchi, yuqori `--max-inflight` |
| Vaqtinchalik nosozlik | Ishdan chiqish/qayta ishga tushishni faqat cheklangan nosozlik oralig‘i ichida yoqing |
| To‘xtash va tiklanish | Tugunlar soni ruxsat beradigan eng katta `--faulty` qiymatini ishdan chiqish/qayta ishga tushish bilan ishlating |
| Yetakchini ajratib qo‘yish | Aynan bitta nosoz tugun va faqat tarmoq bo‘linishi nosozligidan foydalaning; Izanami Sumeragi yetakchisi telemetriyasini kuzatib boradi |

Izanami tarmoq paketlarini tashlab yubora olmaydi, shuning uchun u paketlar yo‘qolishi ssenariylarini takrorlamaydi.

Butun to‘plamni ishga tushirish uchun manba kodi daraxtidagi matritsa skriptidan foydalaning:

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

Bir vaqtda bitta o‘zgaruvchini o‘zgartiring. Bitta ishga tushirishda tugunlar soni, ish yuki profili, nosozlik oralig‘i va TPS qiymatini birga o‘zgartirsangiz, natijani talqin qilish qiyin bo‘ladi.

## Nimalarni kuzatish kerak {#what-to-watch}

Sinov davomida unumdorlikni tekshirishda ishlatiladigan ko‘rsatkichlarni kuzating:

- ishlab turgan har bir tugunda blok balandligining o‘sishi
- yuborilgan, qabul qilingan, rad etilgan va taym-aut bo‘lgan tranzaksiyalar
- navbat chuqurligi, navbatning to‘lib qolishi va so‘nggi nuqtalardagi teskari bosim
- ko‘rinishni almashtirishlar va taym-aut ovozlari
- yetishmayotgan bloklar va blok tanalariga so‘rovlar
- tugunlar ishlayotgan xostda CPU, xotira, disk va tarmoqning to‘yinishi

Jurnaldagi oxirgi `izanami::summary` satri sinov natijasini bildiradi. Izanami dasturining o‘z faoliyatini batafsilroq ko‘rish uchun `--log-filter` yoki `RUST_LOG` orqali jurnal darajasini oshiring:

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

Vaqt sozlamalarini o‘zgartirishdan oldin bloklar orasidagi p95 oralig‘ini `sumeragi_commit_latency_ms`, ko‘rinishni almashtirish hisoblagichlari va navbat bosimi bilan solishtiring. [Unumdorlik va metrikalar](./metrics.md#prometheus-signals) sahifasiga qarang.

## Natijalarni talqin qilish {#interpreting-results}

Tanlangan barcha tugunlar bloklarni yakunlashda davom etsa, to‘planib qolgan navbat cheksiz o‘smasa va sozlangan oraliq tugagandan keyin nosozliklar yangi tiklash faoliyatini keltirib chiqarmasa, sinovni sog‘lom deb hisoblang.

Quyidagi hollarda sinovni muvaffaqiyatsiz deb hisoblang:

- bloklar bo‘yicha oldinga siljish `--progress-timeout` dan uzoqroq to‘xtab qoladi
- tugunlar balandligi bir-biridan uzoqlashadi va qayta tenglashmaydi
- p95 kechikishi `--latency-p95-threshold` dan oshadi
- nosozlik oralig‘i yopilgandan keyin navbatlar sinov oxirigacha o‘sib boradi
- rad etilgan yoki taym-aut bo‘lgan tranzaksiyalarni tanlangan ish yuki bilan izohlab bo‘lmaydi
- tugunni qayta ishga tushirish, omborni tozalash yoki tarmoq bo‘linishidan tiklanish qo‘lda tozalashni talab qiladi

Muvaffaqiyatsizlikdan keyin sinovni xuddi shu boshlang‘ich qiymat bilan, nosozlik turlaridan bittasini kamaytirib qayta ishga tushiring. Bu ish yuki va vaqt sozlamalarini takrorlanadigan holda saqlab, nosozlik sababini izlash doirasini toraytiradi.

## Tegishli sahifalar {#related-pages}

- [Unumdorlik va metrikalar](./metrics.md)
- [Iroha dasturini jismoniy serverda ishga tushirish](./running-iroha-on-bare-metal.md)
- [Torii so‘nggi nuqtalari](../../reference/torii-endpoints.md)
