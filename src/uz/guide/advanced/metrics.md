---
translation_locale: uz
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Unumdorlik va metrikalar {#performance-and-metrics}

Iroha unumdorligi ish yuki, validatorlar topologiyasi, tarmoq sharoiti va konsensus sozlamalariga bog‘liq. Shuning uchun bitta TPS soni faqat qat’iy belgilangan konfiguratsiyadagi unumdorlik sinoviga bog‘langanda foydali bo‘ladi.

Sig‘imni rejalashtirishda unumdorlikka ishlash chegaralari sifatida qarang:

- tarmoq so‘ralgan tranzaksiyalar tezligini qabul qiladi
- yakunlash kechikishi, ya’ni taklifni bajarishdan uning blokini yakunlashgacha o‘tgan vaqt, belgilangan chegaradan chiqmaydi
- tranzaksiya navbatlari cheklangan hajmda qoladi
- konsensus ko‘rinishni takroran almashtirishga yoki tiklash yo‘llariga tayanib qolmaydi

Bu sahifadan joylashtirilgan tarmoq berilgan tugunlar soni, tarmoq kechikishi chegarasi va maqsadli TPS uchun yuqori, o‘rta yoki past unumdorlik holatida ekanini baholash uchun foydalaning.

## Nimani o‘lchash kerak {#what-to-measure}

Avval tugunning ochiq holat nusxasi va Prometheus o‘qiydigan metrikalardan boshlang, so‘ngra operator autentifikatsiyasini talab qiladigan konsensus holatini CLI orqali oling. Operator kalitiga maqsadli tugun ruxsat bergan bo‘lishi kerak; kalit faqat ish vaqtida yuklanadi. Uning yo‘li mutlaq bo‘lishi, faylni esa faqat egasi o‘qiy olishi shart. `kagami localnet generate` bilan yaratilgan mahalliy tarmoqda tayyor kalit bor:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` har bir konsensus yo‘lagi uchun xuddi shu holatni, `ops sumeragi evidence list` esa validatorlarning qayd etilgan qoidabuzarliklarini ko‘rsatadi.

Ommaviy Taira anonim o‘qiladigan tugun holati nusxalarining tuzilishini o‘rganish uchun foydali. Uning operator diagnostikasi Taira operator kalitisiz ataylab yopiq qo‘yilgan:

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

Ommaviy sinov tarmog‘idagi kuzatuvlarni o‘z tarmog‘ingizning ishlab chiqarish muhitidagi sig‘im ko‘rsatkichlari sifatida ishlatmang.

Tugun nimalarni ko‘rsatishi uning tugun faylidagi `telemetry_profile` qiymatiga bog‘liq:

| Profil | `/status` | Imzolangan holat, yo‘laklar va diagnostika | `/metrics` | Imzolangan konsensus parametrlari |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | yo‘q | yo‘q | yo‘q | yo‘q |
| `operator` (standart) | ha | ha | yo‘q | yo‘q |
| `extended` | ha | ha | ha | yo‘q |
| `developer` | ha | ha | yo‘q | ha |
| `full` | ha | ha | ha | ha |

```toml
telemetry_profile = "full"
```

`/status` va `/metrics` imzo talab qilmaydi, shuning uchun ularni kirish nazoratisiz internetga ochmang. Yaratilgan mahalliy tarmoqlar `extended` profilidan foydalanadi. Ularda `full` tanlanmaguncha `ops sumeragi params` rad etiladi, ammo `iroha ledger parameter list all` zanjirdagi xuddi shu parametrlarni o‘qiydi.

## Unumdorlik darajalari {#performance-bands}

Quyidagi darajalardan maqsadli o‘tkazish qobiliyati `Y` TPS va kechikish byudjeti `L` millisekund bo‘lgan, kuzatilgan sinov uchun foydalaning. Ish yukini qizish davri, barqaror holat va kutilayotgan eng yuqori yukning kamida bitta davrini qamrab oladigan darajada uzoq ishlating.

| Daraja | Shartlar | Ma’nosi |
| --- | --- | --- |
| Yuqori | Qabul qilingan tranzaksiyalar tezligi `Y` ga teng yoki undan yuqori, yakunlash kechikishining p95 qiymati `0.8 * L` dan past, navbatlar sig‘imning 10% qismidan past, ko‘rinishni almashtirish va tiklash hisoblagichlari esa o‘zgarmaydi | Joylashtirilgan tarmoqda so‘ralgan ish yuki uchun zaxira quvvat bor |
| O‘rta | Qabul qilingan tranzaksiyalar tezligi `Y` ga yaqin, yakunlash kechikishining p95 qiymati `L` dan past, navbatlar sig‘imning 50% qismidan pastda barqaror, ko‘rinishni almashtirishlar esa kam uchraydi | Tarmoq ishlaydi, lekin keskin yuk ortishiga bardoshi cheklangan |
| Past | Qabul qilingan tranzaksiyalar tezligi `Y` dan past, yakunlash kechikishining p95 qiymati `L` dan oshadi, navbatlar sinov davomida o‘sadi yoki ko‘rinishni almashtirish/teskari bosim hisoblagichlari uzluksiz ortib boradi | So‘ralgan ish yuki kamida bitta tor joyning imkoniyatidan oshadi |

Asosiy qoida — navbatning o‘zgarish yo‘nalishi. Yuborilgan TPS yakunlangan TPS dan katta bo‘lib, navbat o‘sishda davom etsa, qisqa o‘lchovlar yaxshi ko‘rinsa ham, tarmoq haddan tashqari yuklangan bo‘ladi.

## Tugunlar soni va kvorum {#node-count-and-quorum}

Validatorlarni ko‘paytirish nosozliklarga chidamlilikni oshiradi, lekin muvofiqlashtirish, imzolar va tarmoq bo‘ylab tarqatish xarajatlarini ham ko‘paytiradi. Birinchi relizdagi Sumeragi protokoli quyidagilarni talab qiladi:

- aynan `n = 3f + 1` a’zodan iborat ovoz beruvchi qo‘mita
- `4 <= n <= 31`, ya’ni yaroqli o‘lchamlar 4, 7, 10 va hokazo
- `2f + 1` ovozdan iborat yakunlash kvorumi
- kuzatuvchi tugunlar bloklarni sinxronlaydi, lekin ovoz bermaydi va blok taklif qilmaydi

| Validatorlar | Ruxsat etilgan nosozliklar | Yakunlash kvorumi | Sig‘im bo‘yicha izoh |
| --- | --- | --- | --- |
| 4 | 1 | 3 | Bitta nosozlikka chidamlilik uchun odatdagi eng kichik o‘lcham |
| 7 | 2 | 5 | Bardoshliroq, ovozlar va tarqatish trafigi ko‘proq |
| 10 | 3 | 7 | Muvofiqlashtirish xarajati yuqoriroq; tarmoq va kirish trafigini sozlash muhimroq bo‘ladi |
| 31 | 10 | 21 | Birinchi relizdagi eng katta qo‘mita; muvofiqlashtirish va imzolash xarajatini sinchiklab o‘lchang |

Genezis yaratish va ishga tushishdagi tekshiruv talabga mos kelmaydigan qo‘mita o‘lchamlarini rad etadi; reliz qabul qila olmaydigan topologiyada unumdorlik sinovini o‘tkazmang.

“X ta tugun” ni baholashda ovoz beruvchi validatorlarni kuzatuvchilardan ajrating. Kuzatuvchi qo‘shish odatda validator qo‘shishdan arzonroq, lekin kuzatuvchilar ham blok gossip xabarlari, bloklarni sinxronlash, disk va tarmoq o‘tkazuvchanligidan foydalanadi.

## Unumdorlikka ta’sir qiluvchi omillar {#factors-that-influence-performance}

### Ish yukining tarkibi {#workload-shape}

Har bir tranzaksiya nima qilishiga qarab, bir xil TPS arzon ham, qimmat ham bo‘lishi mumkin. Quyidagilarni yozib qo‘ying:

- har bir tranzaksiyadagi ko‘rsatmalar soni
- imzolar soni va imzolash algoritmlari
- tranzaksiyaning bayt hajmi va siqilishdan ochilgan foydali yuk hajmi
- o‘qish va yozish nisbati
- metama’lumotlar hajmi va aktiv amallari
- aqlli shartnoma, trigger va IVM bajarilishining xarajati
- xuddi shu tugunlarga tushayotgan so‘rovlar yuki

Kichik o‘tkazma tranzaksiyalari shartnomalar yoki metama’lumotlar ko‘p ishlatiladigan ish yuklarining o‘rnini bosa oladigan o‘lchov emas.

### Konsensus sur’ati {#consensus-cadence}

Amaldagi Sumeragi parametrlari nusxasida imzolangan o‘zgarmas bloklar oralig‘i va soatlar farqining chegarasi bor:

- `block_cadence_ms`
- `max_clock_drift_ms`

Ularni quyidagi buyruq bilan ko‘ring:

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` imzolangan genezisda yakuniy belgilanadi va o‘zgarmaydi; u ish vaqtida sozlanadigan parametr emas. Imzolangan genezis ma’lumotlari har xil bo‘lgan tarmoqlarni faqat alohida unumdorlik sinovi ssenariylari sifatida solishtiring. Ko‘rinishni almashtirishlar, yetishmayotgan foydali yuk so‘rovlari yoki teskari bosim paydo bo‘lgach, bloklar oralig‘ini qisqartirish odatda barqaror o‘tkazish qobiliyatini oshirmaydi, balki ortiqcha yuklanishni yaqqolroq ko‘rsatadi.

### Blok va kirish chegaralari {#candidate-and-ingress-bounds}

Blok hajmi zanjirdagi parametrdir, shuning uchun har bir validator bir xil cheklovlarni qo‘llaydi: tranzaksiyalarning eng ko‘p soni (blok parametrlaridagi `max_transactions`) va foydali yukning eng katta hajmi (Sumeragi parametrlaridagi `max_block_bytes`).

Vaqt sozlamalarini qayta belgilash har bir tugunning o‘ziga tegishli. O‘lchov muammoni ko‘rsatmasa, ularni belgilamang. Har biri validatorlar soniga mos standart qiymatni oladi:

| Tugun sozlamasi | Nimani boshqaradi |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | Tugun yetakchidan voz kechguncha kutadigan vaqt (2000 ms, 10 va undan ortiq validator bo‘lsa 3000 ms) |
| `sumeragi.view_timeout_max_ms` | Takroriy muvaffaqiyatsizliklardan keyingi eng uzoq kutish (30000 ms) |
| `sumeragi.build_timeout_ms` | Yetakchi blok tuzishga sarflashi mumkin bo‘lgan vaqt |
| `sumeragi.rebroadcast_interval_ms` | Tugun o‘zining konsensus holatini qanchalik tez-tez qayta yuborishi |
| `sumeragi.fetch_retry_ms` | Yetishmayotgan blok tanasini boshqa tugundan so‘rashgacha o‘tadigan vaqt |
| `sumeragi.sync_batch`, `sumeragi.sync_retry_ms` | Ortda qolgan bloklarni yetkazib olish so‘rovlarining hajmi va qayta urinish vaqti |
| `sumeragi.max_observers` | Tugun hisobini yuritadigan kuzatuvchilar soni (64) |

Tugun ishga tushishda bu qiymatlarni birgalikda tekshiradi va oldinga siljishni to‘xtatib qo‘yishi mumkin bo‘lgan birikmani rad etadi. Qiymatlarni bittadan o‘zgartirishdan oldin diagnostika holati nusxasini jarayon xotirasi va quyidagi Sumeragi metrikalari bilan solishtiring:

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### Tarmoq sharoitlari {#network-conditions}

Konsensus unumdorligi quyidagilarga sezgir:

- validatorlar orasidagi RTT
- kechikish tebranishlari va paketlar yo‘qolishi
- blok foydali yuklari uchun o‘tkazish qobiliyati. Yetakchi har bir foydali yukni yo‘qotishlarni tiklovchi kod bilan kodlangan bo‘laklarga ajratadi (Reed-Solomon, RS16), shuning uchun validatorlar blok hajmidan ko‘proq bayt yuboradi
- mintaqalar orasidagi assimetrik aloqa kanallari
- tugunlarning ulanishini kechiktiradigan NAT, xavfsizlik devori yoki uzatish tugunlari

Rejalashtirishda kechikish byudjetini validatorlar orasidagi bir nechta borib-kelish vaqtini hamda bajarish va diskka yozish vaqtini qoplaydigan darajada katta belgilang. Tarmoqdagi RTT p95 qiymati istalgan p95 yakunlash kechikishiga allaqachon yaqin bo‘lsa, bunday maqsad haqiqatga to‘g‘ri kelmaydi.

### Navbatlar va qabul qilish cheklovlari {#queues-and-admission-limits}

Qabul qilish va navbat sozlamalari tugun yukning qanchalik keskin ortishiga dosh berishini belgilaydi:

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- genezisdagi tranzaksiya cheklovlari, masalan, imzolar, ko‘rsatmalar, baytlar va siqilishdan ochilgan baytlarning eng ko‘p miqdori
- `network.p2p_queue_cap_high` va `network.p2p_queue_cap_low` kabi P2P navbat chegaralari

Navbatning katta sig‘imi haddan tashqari yuklanishni bir muddat yashirishi mumkin, lekin barqaror o‘tkazish qobiliyatini oshirmaydi. Barqaror navbat — sog‘lom holat; o‘sib borayotgan navbat esa to‘planib qolgan ish.

### Apparat ta’minoti va ombor {#hardware-and-storage}

Faqat yetakchini emas, har bir validatorni o‘lchang:

- tekshirish, imzolarni tekshirish va bajarish paytida CPU to‘yinishi
- navbatlar, holat nusxalari va foydali yukni tiklash buferlari sababli xotiraga bosim
- bloklar ombori va holat nusxalari uchun diskka yozish kechikishi
- tarmoqda yuborish va qabul qilishning to‘yinishi
- ish yuki foydalansa, ixtiyoriy apparat tezlatish sozlamalari

Tarmoqning eng yomon holatlardagi kechikishini ovoz beruvchi eng sekin validator belgilashi mumkin.

## Prometheus ko‘rsatkichlari {#prometheus-signals}

Metrika nomlari repozitoriyda saqlanadigan [telemetriya katalogidan](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv) olingan. Qatorlarning mavjudligi va namuna olish baribir yig‘ish funksiyalari hamda `telemetry_profile` qiymatiga bog‘liq, shuning uchun boshqaruv panelini tuzishdan oldin maqsadli tugundagi `/metrics` chiqishini ko‘rib chiqing.

Sumeragi qatorlarida `lane` yorlig‘i bor. Uning qiymati asosiy zanjir uchun `global`, yo‘lak uchun esa shu yo‘lakning raqami bo‘ladi.

Ko‘p ishlatiladigan ko‘rsatkichlar:

| Ko‘rsatkich | Prometheus misollari | Nimaga e’tibor berish kerak |
| --- | --- | --- |
| Qabul qilingan tranzaksiyalar tezligi | `sum(rate(txs{type="accepted"}[5m]))` | Barqaror holatda maqsadli TPS qiymatiga yetishi yoki undan oshishi kerak |
| Rad etishlar | `sum(rate(txs{type="rejected"}[5m]))` | Sinov rejasi bilan izohlanishi kerak |
| Yakunlash kechikishi | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | p95/p99 qiymatlarini ruxsat etilgan kechikish bilan solishtiring |
| Qo‘llash kechikishi | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | Yakunlashdan doimiy omborga yozishgacha o‘tgan vaqt; sekin disklar uni oshiradi |
| Oldinga siljish | `sumeragi_committed_height`, `sumeragi_applied_height` | Yuklama ostida ikkalasi birga o‘sishi kerak |
| Navbat chuqurligi | `queue_size`, `sumeragi_tx_queue_depth` | Eng yuqori yuk paytida ham chegaradan chiqmasligi kerak |
| Navbatning to‘lib qolishi | `sumeragi_tx_queue_saturated` | Uzoq vaqt noldan farqli qiymatlar haddan tashqari yuklanishni bildiradi |
| Ko‘rinishni almashtirishlar | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | O‘sayotgan qiymatlar vaqt sozlamalari, topologiya, foydali yuk yoki tarmoqdagi muammoni bildiradi |
| Tashlab yuborilgan xabarlar | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`, `p2p_dropped_posts`, `p2p_dropped_broadcasts` | Kechikishning keskin oshishi odatda yuklama paytidagi tashlab yuborishlar bilan izohlanadi |
| Yetkazib olish va yetishmayotgan tanalar | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | Barqaror sur’at tugunda muntazam ravishda bloklar (`sync`) yoki blok tanalari (`body`) yetishmayotganini bildiradi |
| To‘xtagan konsensus | `sumeragi_halted` | Qiymat 1 bo‘lsa, operator aralashuvi kerak; sababi `reason` yorlig‘ida ko‘rsatiladi |
| Imzolash | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Bu tugun ovoz berayotganini ko‘rsatadi. Kaliti langarlanmagan validator imzolamaydi |

[`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3) versiyasidan yigʻilgan tugunlarda `torii_websocket_connections_active` koʻrsatkichi protokol muvaffaqiyatli almashtirilgan paytdan ulanish uzilguncha WebSocket ulanishlarini hisoblaydi. `/v1/blocks/stream` uchun `stream="blocks"` ni, `/v1/events/ws` uchun esa `stream="events"` ni tanlang. Ushbu qoʻllanmaga asos boʻlgan `ccca3ef0fa` versiyasida bu koʻrsatkich mavjud emas.

Joriy yetakchi kabi qiymat faqat `/v1/sumeragi/status` javobida bo‘lsa, JSON holat nusxasini Prometheus yig‘gan metrikalar bilan birga o‘sha sinov artefaktlariga saqlang.

Manba kodi daraxtida shu qatorlar uchun Grafana boshqaruv paneli [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json) va Prometheus ogohlantirishlari [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml) bor. Ogohlantirishlar to‘xtagan konsensus, to‘xtab qolgan yakunlashlar, blokni qo‘llashni kutayotgan tugun va langarlanmagan kalitni qamrab oladi.

Prometheus xizmatisiz tezda ko‘rib chiqish uchun `iroha_monitor` bir yoki bir nechta tugun holatini terminalda ko‘rsatadi:

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## Baholash jarayoni {#estimation-workflow}

1. Ssenariyni belgilang:
   - validatorlar va kuzatuvchilar soni
   - konsensus rejimi
   - maqsadli TPS
   - p95 va p99 yakunlash kechikishi byudjetlari
   - tranzaksiyalar tarkibi
   - tarmoqda kutilayotgan RTT, kechikish tebranishlari va o‘tkazuvchanlik
2. Amaldagi konfiguratsiyani yozib qo‘ying:

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. Ish yukini maqsadli TPS bilan ishga tushiring.
4. Sinovning boshida, o‘rtasida va oxirida holat va metrikalarni yozib oling.
5. Sinovni unumdorlik darajalari jadvali bo‘yicha tasniflang.
6. Daraja “O‘rta” yoki “Past” bo‘lsa, har safar bitta omilni o‘zgartirib, sinovni takrorlang.

## Benchmark hisoboti shabloni {#benchmark-report-template}

Unumdorlik ko‘rsatkichlarini faqat ularni qayta hosil qilish uchun yetarli ma’lumot bilan birga e’lon qiling:

- Iroha kommiti, relizi va funksiya bayroqlari
- validatorlar va kuzatuvchilar soni
- konsensus rejimi va imzolangan bloklar oralig‘i
- aniq `3f + 1` qo‘mitasi, kvorum va kuzatuvchilar ro‘yxati
- zanjirdagi blok cheklovlari, qayta belgilangan `sumeragi` vaqt sozlamalari hamda `network` va `queue` chegaralari
- telemetriya profili
- apparat, ombor va OS tafsilotlari
- tarmoqdagi RTT, kechikish tebranishlari, yo‘qotishlar va o‘tkazuvchanlik bo‘yicha taxminlar
- tranzaksiyalar tarkibi va foydali yuk hajmlari
- berilgan TPS va sinov davomiyligi
- qabul qilingan/rad etilgan TPS
- p50/p95/p99 yakunlash kechikishi
- navbat chuqurligi va to‘lib qolishi
- ko‘rinishni almashtirishlar, tashlab yuborilgan xabarlar va yetkazib olish so‘rovlari
- har bir validatorda CPU, xotira, disk va tarmoqdan foydalanish darajasi

Bu tafsilotlarsiz TPS soniga ishonchli dalil deb qarab bo‘lmaydi.

## Tegishli sahifalar {#related-pages}

- [Izanami bilan xaos testlash](./chaos-testing.md)
- [Torii so‘nggi nuqtalari](../../reference/torii-endpoints.md)
- [Iroha 3 bilan CLI orqali ishlash](../../get-started/operate-iroha-via-cli.md)
- [Tugun konfiguratsiyasi ma’lumotnomasi](../../reference/peer-config/params.md)
