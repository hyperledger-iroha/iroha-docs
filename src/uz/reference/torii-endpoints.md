---
translation_locale: uz
translation_source: /reference/torii-endpoints.md
translation_source_hash: 6334158abe5942cb2e173f44738a330c268b0572bf731a6a4477ac5f1b645366
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Torii so‘nggi nuqtalari {#torii-endpoints}

Torii — Iroha 3 uchun HTTP, SSE va WebSocket shlyuzi. U reyestr bilan ishlaydigan API interfeyslarini ham, operator so‘nggi nuqtalarini ham taqdim etadi.

Protokolning joriy qoidalari:

- kanonik ikkilik format — **Norito**
- ikkala ko‘rinishni taqdim etadigan oxirgi nuqtalar so‘rovda `Accept` sarlavhasi bo‘lmasa yoki faqat noldan farqli sifatli `*/*` yoki `application/*` diapazonlari bo‘lsa, JSON da javob beradi; Norito uchun `Accept: application/x-norito` ni yuboring
- metrikalar Prometheus formatida taqdim etiladi

Bu sahifadan vazifaga mos marshrut guruhini, unga kerakli hisobga kirish ma’lumotlarini va barcha marshrutlar uchun umumiy qoidalarni toping. [Torii API konsoli](/uz/reference/torii-api-console.md) hujjatlashtirilgan har bir amalni parametrlari va sxemalari bilan keltiradi.

Format tafsilotlari, kontent turini kelishish, joylashuv bayroqlari, sxema xeshlari va Norito RPC bo‘yicha tavsiyalar uchun [Norito ma’lumotnomasiga](/uz/reference/norito.md) qarang.

## Keng tarqalgan so‘nggi nuqtalar {#common-endpoints}

| So‘nggi nuqta | Format | Vazifasi |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito yoki JSON | Imzolangan tranzaksiyani yuborish; `202` u qabul qilinganini bildiradi, bajarilganini emas |
| `GET /v1/pipeline/transactions/status` | Norito yoki JSON | Bitta tranzaksiya xeshining konveyerdagi holatini o‘qish |
| `POST /v1/pipeline/transactions/batch` | Norito | Bitta so‘rovda bir nechta mustaqil imzolangan tranzaksiyani yuborish |
| `POST /v1/pipeline/transactions/details` | Norito yoki JSON | Imzolangan reyestr so‘rovi bilan bitta tranzaksiyaning to‘liq yozuvini o‘qish |
| `POST /v1/fees/quote` | JSON | Imzolanmagan tranzaksiyaning komissiya niyatini oldindan hisoblash |
| `POST /v1/query` | Norito yoki JSON | Imzolangan reyestr so‘rovini yuborish |
| `GET /v1/events/ws` | WebSocket | Hodisa oqimlariga obuna bo‘lish |
| `GET /v1/events/sse` | SSE | Hodisa oqimlariga SSE orqali obuna bo‘lish |
| `GET /v1/blocks/stream` | WebSocket | Yakunlangan bloklarni oqim tarzida uzatish |
| `GET /v1/peers` | Norito yoki JSON | Onlayn tugunlar; operator imzosi talab qilinadi |
| `GET /livez` | Matn | Faqat jarayonning ishlab turgani; protokol tayyorligini bildirmaydi |
| `GET /readyz` | Matn | Konsensus qabuli va tasodifiylik mayog‘ini saqlash mavjud bo‘lganda tayyor; favqulodda Fast ishga tushishi vaqtida yoki sozlangan ISO 20022 ko‘prigi audit yozuvlarini mustahkam saqlay olmaganda `503` |
| `GET /health` | Matn | Torii so‘rovlarga javob berayotganini tasdiqlaydi; tayyorlikni tekshirmaydi |
|`GET /v1/api/version` |Matn |Imzolangan blokning kanonik uzatish formati versiyasi; genezisdan oldin `503` |
| `GET /status` | Norito yoki JSON | Yuqori darajadagi diagnostika holati |
| `GET /metrics` | Prometheus | Prometheus metrikalarni o‘qiydigan so‘nggi nuqta |
| `GET /v1/schema` | JSON | Har bir turkumdagi ma’lumotlar modeli turlari soni va 64 ta namuna tur nomi |
| `GET /openapi.json` | JSON | Faol Torii HTTP marshrutlari uchun OpenAPI hujjati |
| `GET /v1/parameters` | JSON | Tugun parametrlarining holat nusxasi |
| `GET /v1/node/capabilities` | JSON | Tugun imkoniyatlari va ma’lumotlar modeli metama’lumotlari |
| `GET /v1/accounts/capabilities` | JSON | Tarmoq identifikatsiyasi va imzolash algoritmlari; hisobsiz o‘qish mumkin |
| `GET /v1/time/now` | JSON | Tarmoq vaqtining siljish va ishonch darajasi ko‘rsatilgan holat nusxasi |
| `GET /v1/time/status` | JSON | Vaqtni sinxronlash diagnostikasi; operator imzosi talab qilinadi |

Konsensusga qabul qilish mumkin bo‘lganda `/readyz` `Ready` javobini qaytaradi. Konsensus drayveri yo‘q yoki to‘xtagan bo‘lsa, tugun favqulodda Fast rejimida ishlayotgan bo‘lsa yoki yoqilgan ISO 20022 ko‘prigi audit yozuvlarini saqlay olmasa, u `503` qaytaradi. Trafikni o‘tkazish yoki to‘xtatish uchun `/readyz` dan, qayta ishga tushirish haqida qaror qilish uchun `/livez` dan foydalaning.

SSE marshrutlari `Accept: text/event-stream` so‘roviga javob beradi:

```http
Accept: text/event-stream
```

Faqat boshqa media turini qabul qiladigan so‘rov `406` bilan rad etiladi. Oqimni ochib bo‘lmasa, masalan, autentifikatsiya muvaffaqiyatsiz tugagani uchun, Torii o‘z holat kodiga ega oddiy JSON xato o‘ramini qaytaradi. Hodisa va blok oqimlari `Last-Event-ID` uchun qayta o‘qish jurnalini saqlamaydi: `/v1/events/sse` va `/v1/events/ws` faqat obunadan keyin sodir bo‘lgan hodisalarni yetkazadi, `/v1/blocks/stream` esa obuna so‘rovida ko‘rsatilgan blok balandligidan davom etadi. WebSocket mijozlari `iroha-norito-v1` quyi protokolini taklif qiladi. To‘liq mijoz uchun [hodisalar oqimi amaliy misoliga](/uz/cookbook/stream-events.md) qarang.

`/openapi.json` — marshrutlarning to‘liq ro‘yxati emas, balki sxemadagi marshrutlar uchun generatsiya qilingan spetsifikatsiya. Tugun o‘z yig‘masiga kirmagan amallarni tashlab ketadi; ommaviy SoraFS shlyuzi va joylashtirilgan ilovalar shlyuzi kabi ayrim ulangan marshrutlar ham hujjatda yo‘q. Marshrut mijozlarini jonli hujjatdan yarating. Shu jonli hujjatni yuklash, JSON marshrutlarini sinash, curl so‘rovlarini nusxalash va joriy sxemadan mijoz kodini yaratish uchun [Torii API konsolidan](/uz/reference/torii-api-console.md) foydalaning.

Katalogga asoslangan har bir OpenAPI amalida `x-iroha-route-auth` obyekti bor. Katalogga asoslangan MCP vositalari ham xuddi shu ma’lumotni `_meta["iroha/routeAuth"]` sifatida taqdim etadi. Ikkala proyeksiyada ham `schemaVersion`, `stableRouteId`, `authentication` va `admission` bo‘ladi. `1` versiyasini aniq format deb hisoblang: qo‘llab-quvvatlanmaydigan `schemaVersion` uchun autentifikatsiya yoki qabul yorliqlarini qanday talqin qilishni taxmin qilmang, balki uni rad eting. Marshrut metama’lumotlari so‘rov chegarasini tavsiflaydi; ular shu chegara talab qiladigan hisobga kirish ma’lumotlarining o‘rnini bosmaydi.

## Autentifikatsiya qisqacha {#authentication-at-a-glance}

`authentication` yorlig‘i marshrut qanday hisobga kirish ma’lumotlarini kutishini bildiradi:

| `authentication` | Chaqiruvchi nimani yuboradi |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated` | Marshrutga xos hech narsa |
| `torii_default` | Standart holatda hech narsa; tugunda `torii.require_api_token` yoqilgan bo‘lsa, `x-api-token` sarlavhasi |
| `canonical_account_signature` | Ro‘yxatdan o‘tgan hisobning [ilova hisobi sarlavhalari](#app-account-request-protocol) |
| `optional_canonical_account_signature` | Ommaviy ma’lumotlar makonlari uchun hech narsa; hisob o‘qiy oladigan cheklangan ma’lumotlar makonlarini ham qo‘shish uchun ilova hisobi sarlavhalari |
| `canonical_signed_body` | O‘zi imzolangan so‘rov tanasi, masalan, tranzaksiya yoki imzolangan reyestr so‘rovi |
| `operator_signature` | Ruxsat etilganlar ro‘yxatidagi kalitning [operator sarlavhalari](#operator-request-protocol) |
| `operator_credential_exchange` | Operator seansi marshrutlari uchun WebAuthn ro‘yxatga olish yoki kirish ma’lumotlari |
| `onboarding_token` | Homiylik bilan hisob ochish uchun `x-iroha-onboarding-token` sarlavhasidagi maxsus token |
| `identity_bound_signature` | Muayyan validator yoki boshqaruv tomonidan belgilangan auditor kalitining operator uslubidagi imzosi |
| `protocol_handshake` | Protokol belgilagan hisobga kirish ma’lumotlari, masalan, Connect seans tokeni yoki SoraFS oqim tokeni |
| `manifest_conditional_content` | Ochiq kontent to‘plami uchun hech narsa; rol yoki homiy bilan cheklangan to‘plam uchun ilova hisobi sarlavhalari |
| `nested_route_authentication` | MCP vositasi chaqiruvi tanlagan marshrutning hisobga kirish ma’lumotlari; vosita argumentlarida uzatiladi |

API tokeni butun tugunga taalluqli nazoratdir. U yoqilganda, jadvaldagi hisobga kirish ma’lumotlariga qo‘shimcha ravishda qo‘llanadi. Mahalliy yakuniylikka ega maxfiy ma’lumotlar makoni har doim API tokenini talab qiladi.

## Jonli Taira marshrutlarini sinab ko‘rish {#try-live-taira-routes}

Ommaviy Taira sinov tarmog‘i ilova mijozlari faqat o‘qish uchun ishlatadigan Torii JSON interfeysining o‘zini taqdim etadi. Bu buyruqlarga kalit kerak emas:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

Joriy global holatdagi resurslarni o‘qib ko‘ring:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

Ommaviy sinov tarmog‘i marshruti `502` qaytarsa, taym-aut bilan tugasa yoki navbat to‘lganini bildirsa, buni so‘nggi nuqta mavjudligi muammosi deb hisoblang va mijoz kodidagi xatoni izlashdan oldin keyinroq qayta urining.

## Konsensus va bajarish muhiti so‘nggi nuqtalari {#consensus-and-runtime-endpoints}

Quyidagi har bir Sumeragi marshruti operatorning so‘rov imzosini talab qiladi. Dalil marshrutlaridan tashqari ularning hammasi telemetriya yoqilgan yig‘mani va ularni ochib beradigan [telemetriya profilini](#telemetry-profiles) ham talab qiladi.

| So‘nggi nuqta | Format | Vazifasi |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status` | Norito yoki JSON | Reducer yuritadigan ishonchli konsensus holati |
| `GET /v1/sumeragi/diagnostics` | JSON | Konveyer, navbat va yo‘laklarning rasmiy manba hisoblanmaydigan diagnostikasi |
| `GET /v1/sumeragi/status/sse` | SSE | Ishonchli konsensus holatining uzluksiz oqimi |
| `GET /v1/sumeragi/lanes` | Norito yoki JSON | Yakunlangan yo‘laklar va har bir yo‘lakning shu tugundagi nusxasi |
| `GET /v1/sumeragi/consensus-keys` | JSON | Faol konsensus kalitlari |
| `GET /v1/sumeragi/bls-keys` | JSON | Faol BLS konsensus kalitlari |
| `GET /v1/sumeragi/params` | JSON | Zanjirdagi joriy Sumeragi parametrlari |
| `GET /v1/sumeragi/evidence` | JSON | Dalil yozuvlari; so‘rov satri orqali filtrlash mumkin |
| `GET /v1/sumeragi/evidence/count` | JSON | Dalil yozuvlari soni |

Joriy raund, yetakchi, qulf va yakunlangan balandlik — holat nusxasining maydonlari. Validatorlar to‘plamidan tashqarida turib yakuniylikni tekshirish uchun operator diagnostikasi o‘rniga `/v1/bridge/finality/*` isbotlaridan foydalaning.

Bajarish muhitini yangilash — boshqaruv tomonidan belgilangan o‘zgarishlar to‘plami. Quyidagi marshrutlar uni hech qachon faollashtirmaydi: ular mahalliy imzolash uchun takliflar va tasdiqnomalar qoralamasini tuzadi, tarmoq esa ma’qullangan o‘zgarishlar to‘plamini kuchga kirish balandligida qo‘llaydi.

| So‘nggi nuqta | Autentifikatsiya | Vazifasi |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active` | Hisob imzosi | Faol IVM ABI versiyasi |
| `GET /v1/runtime/abi/hash` | Yo‘q | Faol IVM ABI xeshi |
| `GET /v1/runtime/metrics` | Hisob imzosi | Bajarish muhiti metrikalarining holat nusxasi |
| `GET /v1/runtime/release` | Operator imzosi | Shu tugunning relizi va u joriy hamda rejalashtirilgan tanlovlarni bajara olishi |
| `GET /v1/runtime/upgrades` | Operator imzosi | Bajarish muhitining yakunlangan tanlovi va qayd etilgan har bir o‘zgarishlar to‘plami |
| `POST /v1/runtime/upgrades/draft` | Operator imzosi | Shu reliz bilan yetkazilgan qo‘shimchani faollashtiradigan o‘zgarishlar to‘plami qoralamasini tuzish |
| `POST /v1/runtime/upgrades/propose` | Operator imzosi | O‘zgarishlar to‘plamini rejalashtiradigan SORA Parlamenti taklifi qoralamasini tuzish |
| `POST /v1/runtime/upgrades/attest/{id}` | Operator imzosi | Shu validator relizi rejalashtirilgan o‘zgarishlar to‘plamini qo‘llab-quvvatlashi haqidagi bayonot qoralamasini tuzish |
| `POST /v1/runtime/upgrades/cancel/{id}` | Operator imzosi | Rejalashtirilgan o‘zgarishlar to‘plamini qaytarib oladigan taklif qoralamasini tuzish |
| `POST /v1/runtime/migrations/draft` | Operator imzosi | Ombor migratsiyasining bitta bosqichi qoralamasini tuzish |
| `GET /v1/runtime/containments` | Operator imzosi | Favqulodda cheklashlar va ularning holati |
| `GET /v1/runtime/boundaries` | Operator imzosi | Tarix chegaralari: qabul qilish langari, ishga tushishning quyi chegaralari va nazorat nuqtalari |
| `GET /v1/runtime/checkpoint/package` | Operator imzosi | Shu tugun yangi tugunga taqdim etadigan nazorat nuqtasi paketining tavsifi |

## Ilova va SORA Nexus marshrut oilalari {#app-and-sora-route-families}

Torii ilovalarga mo‘ljallangan funksiyalar to‘plami bilan yig‘ilganda, eksplorerlar, SORA xizmatlari, ko‘prik jarayonlari, isbotlar va saqlash uchun qo‘shimcha JSON guruhlarini taqdim etadi. Standart tugun yig‘masida bu to‘plam bor, ammo guruh faqat tarmoqda mos holat yoki xizmat mavjud bo‘lganda foydali javob beradi.

`/openapi.json` ilova API interfeysining yaratilgan katalogida ro‘yxatga olingan marshrutlarni tavsiflaydi; u jarayon ulagan har bir marshrut uchun emas, faqat o‘zidagi yozuvlar uchun ishonchli manbadir. Xususan, ommaviy mahalliy SoraFS CID va well-known marshrutlari shu yaratilgan hujjatdan tashqarida ulanadi va ularni bevosita tekshirish shart.

Quyidagi jadvallarda har bir guruh vazifasi bo‘yicha ajratilgan. “Hisob” [ilova hisobi sarlavhalarini](#app-account-request-protocol) bildiradi, “ixtiyoriy hisob” imzolanmagan so‘rov faqat ommaviy ma’lumotlar makonlarini ko‘rishini, “operator” [operator sarlavhalarini](#operator-request-protocol), “yo‘q” esa faqat butun tugunga taalluqli API tokeni qo‘llanishini bildiradi. Har bir guruhning qolgan marshrutlari [API konsolida](/uz/reference/torii-api-console.md) keltirilgan.

Nomida `draft`, `prepare`, `plan`, `propose` yoki `instructions` bor marshrutlar chaqiruvchi mahalliy ravishda tekshirib imzolashi uchun imzolanmagan ko‘rsatma yoki tranzaksiyani qaytaradi. Torii hech qachon maxfiy kalitni qabul qilmaydi.

### Hisoblar, nomlar va identifikatsiya {#accounts-names-and-identity}

| Marshrut guruhi | Autentifikatsiya | Vazifasi va asosiy marshrutlar |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*` | Ixtiyoriy hisob | Hisoblar ro‘yxatini olish hamda bitta hisobning aktivlari, tarixi, tranzaksiyalari, rollari va ruxsatlarini o‘qish; `/v1/accounts/{uaid}/portfolio` bitta universal hisob identifikatoriga tegishli hisoblardagi aktivlarni jamlaydi |
| `/v1/accounts/{account_id}/signing-key` | Yo‘q | Hisob ro‘yxatdan o‘tkazgan zanjirdan tashqari imzolash kaliti bo‘lsa, uni o‘qish |
| `/v1/accounts/onboard/*` | Hisob ochish tokeni | Komissiyalarini homiy to‘laydigan hisob yaratish; `/v1/accounts/onboarding/readiness` xizmat tayyorligini bildiradi |
| `/v1/accounts/faucet/*` | Ish isboti masalasi | Kran ishlaydigan tarmoqda sinov mablag‘ini so‘rash; `/v1/accounts/faucet/puzzle` dan boshlang |
| `/v1/accounts/recovery/*` | Hisob | Vasiylarni belgilash hamda yo‘qotilgan kontrollerni almashtirishni taklif qilish, tasdiqlash, bekor qilish yoki yakunlash |
| `/v1/aliases/*` | Hisob; `resolve` va `by-account` uchun ixtiyoriy hisob | Hisob taxalluslarini aniqlash hamda taxallusni sozlash, uzaytirish va avtomatik uzaytirishni rejalashtirish |
| `/v1/sns/*` | Yo‘q | SORA Name Service nomlari va suffiks siyosatlarini o‘qish |
| `/v1/identifiers/*`, `/v1/identifier-policies` | Aniqlash uchun hisob; siyosatlar va kvitansiyalar uchun yo‘q | E’lon qilingan siyosat bo‘yicha shifrlangan identifikatorni, masalan, telefon raqamini hisobga bog‘lab aniqlash |
| `/v1/multisig/*` | Hisob | Ko‘p imzoli takliflarni kiritish, tasdiqlash, bekor qilish va so‘rov orqali o‘qish |
| `/v1/roles` | Ixtiyoriy hisob | Rollar va ularning ruxsatlari ro‘yxatini olish |
| `/v1/space-directory/*` | O‘qish uchun ixtiyoriy hisob; qoralama tuzish uchun hisob | Universal hisob identifikatorini ma’lumotlar makonlariga bog‘laydigan manifestlarni o‘qish yoki ularning qoralamasini tuzish |

### Aktivlar va to‘lovlar {#assets-and-payments}

| Marshrut guruhi | Autentifikatsiya | Vazifasi va asosiy marshrutlar |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains` | Ixtiyoriy hisob | Domenlar ro‘yxatini olish va ularga so‘rov yuborish |
| `/v1/assets/*` | Ixtiyoriy hisob; `transfer` uchun hisob | Aktiv ta’riflari, egalari va harakatlarini o‘qish, aktiv taxalluslarini aniqlash, o‘tkazmani tayyorlash yoki yuborish |
| `/v1/nfts`, `/v1/rwas` | Ixtiyoriy hisob | NFT tokenlari va real dunyo aktivlari lotlari ro‘yxatini olish hamda ularga so‘rov yuborish |
| `/v1/nft-offers/*` | Yo‘q | Bir martalik NFT sotuv takliflarini va o‘rnatilgan NFT bozori mavjudligini o‘qish |
| `/v1/bonds/*` | Yo‘q | Obligatsiyalarni va ular egalariga tegishli to‘lov huquqlarini o‘qish |
| `/v1/confidential/assets/{definition_id}/transitions` | Yo‘q | Maxfiy aktivning siyosat o‘zgarishlarini o‘qish |
| `/v1/controls/asset-transfer/query` | Hisob | Aktiv o‘tkazmasiga qo‘llanadigan muzlatish va cheklov nazoratlarini o‘qish |
| `/v1/repo/agreements` | Ro‘yxat uchun yo‘q; so‘rov uchun hisob | Qayta sotib olish shartnomalari ro‘yxatini olish |
| `/v1/subscriptions/*` | O‘qish uchun yo‘q; o‘zgartirish uchun hisob | Rejalar va obunalarni o‘qish, foydalanishni qayd etish, haq undirish, to‘xtatib turish, davom ettirish yoki bekor qilish |
| `/v1/retail/recipients/*` | Hisob | Operator sozlagan bank marshrutlari orqali to‘lov oluvchini topish |
| `/v1/fees/quote`, `/v1/fee-sponsor-programs/by-id`, `/v1/fee-sponsor-enrollments/by-id` | Hisob | Tranzaksiyaning komissiya niyatini oldindan hisoblash hamda komissiya homiyligi dasturlari va ularga qo‘shilishlarni o‘qish |
| `/v1/validation-fee/*` | Hisob | Validatsiya komissiyalarini oldindan hisoblash hamda hisobning oylik holati, hisobotlari, kvitansiyalari va boshqaruv takliflarini o‘qish |
| `/v1/kagemusha/*` | Hisob | Oflayn naqd pul hamyonini ro‘yxatga olish hamda uning yuklash kvitansiyalari va reyestrdagi yakuniyligini tiklash |
| `/v1/iso20022/*` | Operator va qo‘shimcha ravishda ishtirokchi yoki audit roli | [ISO 20022 xabarlarini](#iso-20022-bridge) yuborish va kuzatish |

### Tranzaksiyalar, tarix va isbotlar {#transactions-history-and-proofs}

| Marshrut guruhi | Autentifikatsiya | Vazifasi va asosiy marshrutlar |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*` | Yuborish uchun imzolangan so‘rov tanasi; `status` uchun yo‘q; tiklash va dastlabki tekshiruv uchun operator | Tranzaksiyalarni yuborish va ularni konveyer bo‘ylab kuzatish |
| `/v1/transactions/query` | Ixtiyoriy hisob | Yakunlangan tranzaksiyalarni eng yangisidan boshlab so‘rash |
| `/v1/explorer/*` | Ixtiyoriy hisob; `metrics` uchun hisob | Hisoblar, aktivlar, domenlar, bloklar, tranzaksiyalar va ko‘rsatmalarning SSE oqimlari bilan [eksplorer ko‘rinishlari](#ledger-visibility-and-explorer-cursors) |
| `/v1/ledger/*` | `headers`, `state` va `state-proof` uchun yo‘q; bloklar va blok isbotlari uchun hisob | Blok sarlavhalari, holat ildizlari va yozuv blokka tegishli ekani haqidagi isbotlarni o‘qish |
| `/v1/bridge/finality/*` | Yo‘q | Validatorlar to‘plamidan tashqaridagi mijoz tekshira oladigan yakuniylik isbotlari va to‘plamlarini o‘qish |
| `/v1/proofs/*` | Bitta isbot uchun yo‘q; so‘rov uchun imzolangan so‘rov tanasi; `retention` uchun operator | Tekshirilgan isbotlar yozuvlarini o‘qish |
| `/v1/zk/*` | Kalitlar, isbotlar va teglar uchun yo‘q; qolganlari uchun hisob | Tekshirish kalitlari va isbot yozuvlarini o‘qish, biriktirilgan isbotlarni saqlash va isbotlar paketini tekshirish |
| `/v1/privacy/*` | `capabilities` uchun hisob; berish uchun emitentning hisobga kirish ma’lumotlari | Maxfiylik protokoli imkoniyatlarini o‘qish va joylashtirishda emitent sozlangan bo‘lsa, anonim guvohnomalar berish |
| `/v1/triggers/*` | `completed` uchun operator; hayot sikli isbotlari uchun yo‘q | Triggerlarning tugallangan bajarilishlarini va hayot siklini tasdiqlovchi ma’lumotlarni o‘qish |
| `/v1/amx/debit-approval/{height}` | `CanReadAllLedgerData` ruxsatiga ega hisob | Ma’lumotlar makonlari o‘rtasidagi atomik tranzaksiyaning mablag‘ yechish tasdig‘ini bitta balandlikda isbotlash |

### Shartnomalar, boshqaruv va ilovalar {#contracts-governance-and-applications}

| Marshrut guruhi | Autentifikatsiya | Vazifasi va asosiy marshrutlar |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*` | Faollik, hodisalar va jamlanmalar uchun ixtiyoriy hisob; `state` uchun yo‘q; qolganlari uchun hisob | [Aqlli shartnomalarni](/uz/blockchain/smart-contracts.md) chaqirish, simulyatsiya qilish, ko‘rish funksiyalarini bajarish va ko‘zdan kechirish |
| `/v1/gov/*` | Ko‘pchilik marshrutlar uchun hisob; anonim byulletenlar uchun yo‘q | Referendumlar, qulflar va ovozlar hisobini o‘qish, Parlament takliflari va o‘tishlari qoralamasini tuzish hamda ovoz berish; `/v1/gov/stream` yangilanishlarni oqim tarzida uzatadi |
| `/v1/ministry/agenda/proposals/*` | Hisob | Axborot vazirligi uchun kun tartibi takliflari qoralamasini tuzish va ularni o‘qish |
| `/v1/musubi/*` | Hisob | `queries/` ostida Musubi paketlari registriga so‘rov yuborish va `instructions/` ostida uning ko‘rsatmalarini tuzish |
| `/v1/games/*` | Yo‘q | Qo‘llab-quvvatlanadigan o‘yin profillari, seanslar va seans isbotlarini o‘qish |
| `/v1/ram-lfe/*` | Siyosatlar uchun yo‘q; bajarish uchun hisob | [Yashirin funksiyali dasturlarni](/uz/blockchain/ram-lfe.md#torii-routes) bajarish va ularning kvitansiyalarini tekshirish |
| `/v1/soracles/*` | Yo‘q | Orakul ma’lumot oqimlari, ularning tarixi va eng so‘nggi DeFi tasdiqnomasini o‘qish |
| `/v1/connect/*` | Connect seans tokenlari | Ilova va hamyon o‘rtasida [Iroha Connect](/uz/cookbook/wallet-connect.md) seanslarini yaratish va ularning WebSocket kadrlarini uzatish |
| `/v1/kaigi/*` | [Kaigi seanslari](#kaigi-sessions) bo‘limiga qarang | Uchrashuv yozuvlari, signal metama’lumotlari va uzatish holatini o‘qish |
| `/v1/notify/devices` | Hisob | Push-bildirishnomalar uchun qurilmani ro‘yxatdan o‘tkazish yoki olib tashlash |
| `/v1/webhooks/*` | Operator | Webhooklarni ro‘yxatdan o‘tkazish, ro‘yxatini olish yoki o‘chirish |
| `/v1/mcp` | Tanlangan vosita marshrutiniki | Torii marshrutlarini Model Context Protocol vositalari sifatida taqdim etish; standart profil `read_only` bo‘lib, operator marshrutlarini yashiradi |

### SORA Nexus, ko‘priklar va saqlash {#nexus-bridges-and-storage}

| Marshrut guruhi | Autentifikatsiya | Vazifasi va asosiy marshrutlar |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*` | Hayot sikli, steyking va ommaviy yo‘laklar uchun yo‘q; maxfiy hisob-kitob uchun hisob yoki shaxsga bog‘langan imzo | Ma’lumotlar makonining hayot sikli, validatorlar, steyk va kutilayotgan mukofotlarni o‘qish; steykingni tayyorlash; maxfiy hisob-kitoblar va maxfiy almashtirishlarni bajarish |
| `/v1/sccp/*` | Yo‘q | SCCP yengil mijozlari, qo‘mitalari, xabarlari, isbotlari, nazoratlari va boshqaruvga tayyorligini o‘qish |
| `/v1/da/*` | Manifestlar, kommitmentlar va siyosatlar uchun yo‘q; qabul qilish yoki isbotlash uchun hisob | [Ma’lumotlar mavjudligi](/uz/blockchain/sora-nexus-services.md) foydali yuklarini qabul qilish va ularning kommitmentlarini isbotlash yoki tekshirish |
| `/v1/sorafs/*` | Vazifaga bog‘liq | Saqlangan kontentni biriktirish, e’lon qilish, tuzatish va audit qilish; provayderlarni topish; apellyatsiyalar, moderatsiya, to‘lov hisoblari va shaffoflik hisobotlarini kuzatish |
| `/routing/v1/*` | Yo‘q | Kontent identifikatori provayderlarini yoki tugun manzillarini topish |
| `/sorafs/cid/{cid}`, `/.well-known/sorafs/manifest` | Yo‘q | Shu tugundan SoraFS kontentini uzatish |
| `/v1/evidence/*` | Tayinlangan hay’at a’zosi, auditor yoki ko‘rib chiquvchining hisobi | SoraFS moderatsiyasi dalillarini vaqti cheklangan seans, huquqiy saqlash talablari va kirish jurnali nazoratida ko‘rish |
| `/v1/soracloud/*` | Hisob; ochiq qidiruv uchun yo‘q | SoraCloud xizmatlari, ilovalari, agentlari, modellari va o‘qitish vazifalarini joylashtirish va ishlatish |
| `/v1/content/{bundle}/{path}` | To‘plam manifestiga bog‘liq | Zanjirdagi kontent to‘plamidan faylni uzatish |
| `/api/*`, `/v1/app-api/*`, `/v1/api/cid/*` | Joylashtirilgan xizmat belgilaydi | So‘rovlarni SoraCloud-da joylashtirilgan ilovaga yo‘naltirish |
| `/v1/soradns/directory/*` | Yo‘q | Eng so‘nggi SoraDNS nom aniqlovchilari katalogini va uning hodisalarini o‘qish |
| `/v1/vpn/*` | Hisob; `profile` uchun yo‘q | SoraNet VPN seanslari uchun narx smetasini olish, ularni ochish va kvitansiyalarini o‘qish |
| `/v1/soranet/privacy/*` | Operator | Uzatish tugunlaridan maxfiylikni saqlaydigan telemetriya yig‘ish |

SCCP — SORA zanjirlararo protokoli. Uning marshrutlari faqat yakunlangan holatni o‘qiydi; o‘tkazma uchun Parlament faollashtirgan marshrut kerak va protokol ishlab chiqarish muhitida foydalanish uchun tasdiqlanmagan.

### Tugunni ishlatish {#node-operation}

| Marshrut guruhi | Autentifikatsiya | Vazifasi va asosiy marshrutlar |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*` | `capabilities` uchun yo‘q; proyeksiyalar uchun operator yoki hisob | Tugunning ABI versiyasi, ma’lumotlar modeli versiyasi va so‘rov imkoniyatlarini o‘qish |
| `/v1/configuration`, `/v1/policy` | Operator | Tugunning faol konfiguratsiyasi va qabul qilish siyosatini o‘qish |
| `/v1/operator/auth/*` | WebAuthn yoki kirish kalitlarini boshqarish uchun operator | Operatorning xavfsizlik kalitlarini ro‘yxatga olish va [operator seanslarini](#operator-request-protocol) ochish |
| `/v1/telemetry/*` | Yo‘q | Tugunlar telemetriyasining eng so‘nggi holat nusxasini o‘qish yoki jonli tarmoq telemetriyasini oqim tarzida olish |
| `/v1/sumeragi/*`, `/v1/runtime/*` | [Konsensus va bajarish muhiti](#consensus-and-runtime-endpoints) bo‘limiga qarang | Konsensusni kuzatish va bajarish muhiti yangilanishlarini tayyorlash |
| `/v1/debug/*`, `/debug/pprof/profile` | Operator | Ma’lumotlar makonlari o‘rtasidagi isbotlar keshini ko‘zdan kechirish; CPU profilini olish uchun `profiling-endpoint` funksiyasi yoqilgan yig‘ma kerak |

### Konveyer holatini o‘qish cheklovlari {#pipeline-status-read-limits}

`GET /v1/pipeline/transactions/status` resurs cheklovlari sababli o‘qishni rad etishi mumkin:

- **413, `history_read_exceeds_request_budget`:** Kerakli tarix elementi so‘rovga ajratilgan byudjetdan oshib ketadi. `details.field` resursni, `details.actual` kerakli miqdorni, `details.expected` esa cheklovni ko‘rsatadi. Javobda qayta urinish bo‘yicha ko‘rsatma bo‘lmaydi; xuddi shu so‘rovni xuddi shu byudjet bilan takrorlash bu cheklovni bartaraf etmaydi.
- **429:** Mahalliy o‘qish quvvati so‘rovni yakunlashga imkon bermadi. Qayta urinishdan oldin `Retry-After` va unga mos `details.retry_after_seconds` ko‘rsatmasiga muvofiq kuting.

Bu ikki rad etishning hech biri tranzaksiya yo‘qligini ham, bajarilishning yakuniy natijasini ham isbotlamaydi.

## To‘plam so‘rovlari {#collection-queries}

`/v1/accounts`, `/v1/assets/definitions`, `/v1/nfts`, `/v1/transactions/query` va `/v1/subscriptions` kabi to‘plamni sanab beradigan marshrutlar yagona so‘rov tilidan foydalanadi. Boshqaruv qiymatlarini `GET` marshrutiga so‘rov parametrlari sifatida yoki unga mos `POST .../query` marshrutiga JSON maydonlari sifatida yuboring.

| Boshqaruv qiymati | Ma’nosi |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter` | Satr maydonlariga qo‘yiladigan shart, ko‘pi bilan 32 KiB |
| `sort` | Vergul bilan ajratilgan 8 tagacha maydon; boshidagi `-` kamayish tartibida saralaydi |
| `select` | Qaytariladigan 64 tagacha maydon |
| `limit` | Sahifadagi satrlar soni; operator o‘zgartirmagan bo‘lsa, standart qiymat 100, eng katta qiymat 500 |
| `cursor` | Oldingi sahifaning `next_cursor` qiymati |
| `include_total` | Mos keladigan barcha satrlarni sanaydi va sonini `total` sifatida qaytaradi |
| `aggregate` | Faqat `POST`: satrlarni guruhlaydi va `count`, `sum`, `min`, `max`, `avg` yoki `distinct_count` ni hisoblaydi |

Filtr maydonlarni `=`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in`, `is null` yoki `exists()` bilan solishtiradi va shartlarni `and`, `or` va `not` bilan birlashtiradi. Javobning tuzilishi har doim bir xil:

```json
{ "items": [], "next_cursor": null }
```

`next_cursor` `null` bo‘lguncha davom eting. Sahifa qisqa yoki bo‘sh bo‘lsa ham, undan keyin yana sahifa bo‘lishi mumkin. Tranzaksiyalar, hisob tarixi, aktiv harakatlari va shartnoma hodisalari kabi tarix to‘plamlari eng yangi satrlarni birinchi qaytaradi hamda `sort`, `include_total` va `aggregate` ni rad etadi.

Torii hech narsani indamay e’tiborsiz qoldirmaydi: noma’lum parametr, to‘plamda ochilmagan maydon yoki noto‘g‘ri tuzilgan qiymat `400` javobini hamda `invalid_filter` yoki `invalid_cursor` kabi boshqaruv qiymatini ko‘rsatadigan kodni qaytaradi. Haddan tashqari ko‘p satrni tekshiradigan so‘rov `query_scan_limit_exceeded` bilan muvaffaqiyatsiz tugaydi; filtrni toraytiring. Har bir to‘plamning maydonlari [to‘plam so‘rovlari spetsifikatsiyasida](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md) keltirilgan.

Bu to‘plamlar bitta so‘rov tili va sahifa konvertidan foydalanadi. Ikkala usul mavjud bo‘lganda `GET` va `POST …/query` bir xil so‘rov semantikasiga ega, `aggregate` ni esa faqat `POST` qabul qiladi. Repo bitimlari uchun `POST` kanonik hisob imzosini talab qiladi, `GET` esa imzosiz o‘qishga ruxsat beradi:

| To‘plam | Ro‘yxat | So‘rov |
| --- | --- | --- |
|domenlar |`GET /v1/domains` |`POST /v1/domains/query` |
| hisoblar | `GET /v1/accounts` | `POST /v1/accounts/query` |
|aktivlarning taʼriflari |`GET /v1/assets/definitions` |`POST /v1/assets/definitions/query` |
|NFTs |`GET /v1/nfts` |`POST /v1/nfts/query` |
| RWA lotlari | `GET /v1/rwas` | `POST /v1/rwas/query` |
|hisob balanslari |`GET /v1/accounts/{account_id}/assets` |`POST /v1/accounts/{account_id}/assets/query` |
|aktiv egalari |`GET /v1/assets/{definition_id}/holders` |`POST /v1/assets/{definition_id}/holders/query` |
| aktiv harakatlari | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
| tranzaksiyalar | — | `POST /v1/transactions/query` |
| hisob tranzaksiyalari | `GET /v1/accounts/{account_id}/transactions` | `POST /v1/accounts/{account_id}/transactions/query` |
|repo bitimlari |`GET /v1/repo/agreements` |`POST /v1/repo/agreements/query` |
| hisob ruxsatlari | `GET /v1/accounts/{account_id}/permissions` | `POST /v1/accounts/{account_id}/permissions/query` |
| obuna rejalari | `GET /v1/subscriptions/plans` | `POST /v1/subscriptions/plans/query` |
|obunalar |`GET /v1/subscriptions` |`POST /v1/subscriptions/query` |
| UAID manifestlari | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
|hisobdagi harakatlar |`GET /v1/accounts/{account_id}/history` |`POST /v1/accounts/{account_id}/history/query` |
| shartnoma faolligi | `GET /v1/contracts/activity` | `POST /v1/contracts/activity/query` |
| shartnoma hodisalari | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| obligatsiyalar | `GET /v1/bonds` | — |
| obligatsiya bo‘yicha huquqlar | `GET /v1/bonds/{bond_id}/entitlements` | — |

Ruxsat qatorlari `name` va `payload` ni, jumladan bevosita va roldan meros qolgan ruxsatlarni o‘z ichiga oladi. Obuna rejalari `id`, `provider`, `billing` va `pricing` ni o‘z ichiga oladi. Obunalar `id`, `owned_by`, kichik harflardagi `status`, ularning holat maydonlari, `invoice` va `plan` ga ega tekis qatorlardir. UAID manifest yozuvlari `items` ichida bo‘ladi; UAID yo‘l va kursor doirasini belgilaydi.

## Hisob autentifikatsiyasi, ko‘rinuvchanlik va eksplorer kursorlari {#account-authentication-visibility-and-explorer-cursors}

### Ilova hisobi so‘rovlari protokoli {#app-account-request-protocol}

<FlowScene name="signedRequest">

1. Mijoz bitta tarmoq uchun so‘rov baytlarini tuzadi va ularni imzolaydi.
2. So‘rov hisob, ochiq kalit, imzo, vaqt va nonce qiymatini olib yuradi.
3. Torii kalit hisobga tegishli ekanini, imzo yaroqli ekanini hamda so‘rov yaqinda yuborilgan va yangi ekanini tekshiradi.
4. Torii faqat shu hisob ko‘rishi mumkin bo‘lgan ma’lumotlar makonlarini o‘qiydi.
5. Mijoz natijani oladi.

</FlowScene>

Ilovalarga mo‘ljallangan marshrutlar autentifikatsiya sarlavhalarisiz so‘rovni, bitta kalitning bitta bevosita isbotini yoki bitta ko‘p imzoli tasdiq tuzilmasini qabul qiladi. Har bir autentifikatsiya sarlavhasi ko‘pi bilan bir marta uchrashi shart.

Bevosita isbot uchun beshta sarlavhaning hammasini birga yuboring:

- `X-Iroha-Account`: hisob manzilining kichik harflarda yozilgan aniq kanonik `0x` o‘n oltilik shakli yoki faol kanonik ASCII hisob taxallusi. I105 matnini HTTP maydoni qiymati sifatida ishlatish xavfsiz emas; shu hisobning kanonik o‘n oltilik yozilishidan foydalaning.
- `X-Iroha-Public-Key`: imzolovchi ochiq kalitining kanonik baytlari, algoritm tegisiz, qat’iy to‘ldirilgan base64 ko‘rinishida. Hisob identifikatori kontrollerga kommitment bo‘lib, unda kalit yo‘q, shuning uchun uni so‘rov taqdim etishi shart.
- `X-Iroha-Signature`: qat’iy to‘ldirilgan base64 ko‘rinishidagi imzo foydali yuki.
- `X-Iroha-Timestamp-Ms`: millisekundlardagi Unix vaqt belgisi, kanonik ishorasiz o‘nlik son; u ruxsat etilgan soat farqi oynasida bo‘lishi kerak.
- `X-Iroha-Nonce`: 1 dan 256 gacha chop etiladigan ASCII bayti (`0x21` dan `0x7e` gacha), takrorlanishdan himoya oynasida yagona bo‘lishi kerak.

Ro‘yxatdan o‘tgan bitta kalitli kontroller aynan quyidagi baytlarni imzolaydi:

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Kanonik so‘rov satrini tuzishda xom so‘rov satri `application/x-www-form-urlencoded` sifatida tahlil qilinadi (`+` bo‘sh joyni bildiradi), juftliklari foiz kodlashdan dekodlanadi, `(key, value)` bo‘yicha saralanadi va yana forma usulida kodlanadi. Protokol ko‘pi bilan 64 ta dekodlangan juftlik va 64 KiB xom so‘rov matniga ruxsat beradi. Tana baytlarini aynan uzatilgan holida xeshlang. O‘zgarmas 32 baytli tarmoq identifikatori bilan bosh harflardagi metod orasiga ajratgich qo‘ymang.

V1 tekshiruvchisi tahlil qilishdan oldin metod tokenini 32 bayt, foiz bilan kodlangan so‘rov yo‘lini 64 KiB, bevosita hisob identifikatorini esa 36 KiB bilan ham cheklaydi. Hisob taxalluslari uchun qattiqroq tuzilish cheklovi bor: uchta nom segmenti va ularning ajratgichlari. Chegaradan oshilsa, autentifikatsiya imzo tekshirilishidan yoki kirish hajmiga mos xotira ajratilishidan oldin rad etiladi.

Tarmoq `iroha.account.signing_key.v1` qo‘shimchasini faollashtirgandan keyin hisob zanjirdan tashqari alohida imzolash kalitini ro‘yxatdan o‘tkazishi mumkin. Bunday hisob Torii so‘rovlarini faqat shu kalit bilan autentifikatsiya qiladi: uning kontrolleri imzolagan so‘rovlar va ko‘p imzoli tasdiq tuzilmalari rad etiladi. Bunda imzo faqat so‘rov baytlarini emas, balki so‘rov atrofidagi maqsadga bog‘langan o‘ramni qamrab oladi. Ro‘yxatdan o‘tgan kalitni va uning avlod raqamini `GET /v1/accounts/{account_id}/signing-key` orqali o‘qing, o‘ram uchun [imzolash kaliti spetsifikatsiyasiga](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md) qarang.

Ko‘p imzoli kontroller buning o‘rniga `X-Iroha-Witness` sarlavhasini qat’iy to‘ldirilgan base64 ko‘rinishidagi kanonik Norito sifatida yuborishi hamda `X-Iroha-Public-Key`, `X-Iroha-Signature`, `X-Iroha-Timestamp-Ms` va `X-Iroha-Nonce` ni yubormasligi shart. Bu shaklda `X-Iroha-Account` ixtiyoriy; u mavjud bo‘lsa, tasdiq tuzilmasidagi `subject_account` ga teng bo‘lishi shart. `CanonicalRequestWitnessV1` tarkibida `schema_version`, `subject_account`, `timestamp_ms`, `nonce`, aniq tarmoq uchun so‘rov baytlarining tana dayjestigacha bo‘lgan, lekin yangilik maydonlarisiz qismidan olingan Iroha `Hash` qiymati, ko‘pi bilan 64 ta a’zo imzosi va hisobning ko‘p imzoli siyosati bor. Har bir imzo o‘z a’zosini indeks orqali, o‘sish tartibida ko‘rsatadi. Har bir a’zo aynan shu foydali yukning imzolar va siyosat kiritilmagan kanonik Norito kodlanishini imzolaydi. Torii siyosat hisob kommitmentiga mos kelishini tekshiradi va tekshirilgan a’zolar siyosat talabini qondirishi shart. Kodlangan tasdiq tuzilmasining hajmi 1 MiB bilan cheklangan.

Hech qanday autentifikatsiya sarlavhasi berilmasa, anonim kirish tanlanadi. Qisman, aralash, takrorlangan, noto‘g‘ri tuzilgan, eskirgan yoki qayta yuborilgan har qanday isbot autentifikatsiyadan o‘tmaydi; u hech qachon anonim ko‘rish doirasiga o‘tkazilmaydi.

### Operator so‘rovlari protokoli {#operator-request-protocol}

Operator autentifikatsiyasi belgilangan marshrutlar har biri bir marta beriladigan to‘rtta sarlavhaning hammasini talab qiladi:

- `x-iroha-operator-public-key`: ochiq kalitning kanonik Iroha multihash ko‘rinishi.
- `x-iroha-operator-timestamp-ms`: millisekundlardagi Unix vaqt belgisi, kanonik ishorasiz o‘nlik son.
- `x-iroha-operator-nonce`: 1 dan 256 gacha chop etiladigan ASCII bayti; takrorlanishdan himoya oynasida shu kalit uchun yagona bo‘lishi kerak.
- `x-iroha-operator-signature`: qat’iy to‘ldirilgan base64 ko‘rinishidagi imzo foydali yuki.

Sarlavha qiymatlarining boshida va oxirida bo‘sh joy bo‘lishi mumkin emas. Operator kaliti quyidagini imzolaydi:

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Yo‘l, so‘rov satri, tana, vaqt belgisi va nonce qoidalari ilova protokoli ishlatadigan kanonik qoidalarning o‘zidir. Kalitga `[torii.operator_signatures]` ham ruxsat bergan bo‘lishi shart: uni `allowed_public_keys` ro‘yxatiga kiriting yoki tugun kalitidan foydalanganda `allow_node_key` ni aniq ko‘rsatib yoqing. Takrorlanishdan himoya keshi to‘lib qolsa, so‘rov xavfsizlik uchun `503 Service Unavailable` bilan rad etiladi.

So‘rovning aniq imzosi har doim majburiy. `[torii.operator_auth].enabled = true` bo‘lganda har bir oddiy operator marshruti yaroqli `x-iroha-operator-session` ni ham talab qiladi; `require_mtls = true` bo‘lganda esa bunga qo‘shimcha ravishda ishonchli kirish proksisidan kelgan `x-forwarded-client-cert` kerak. Bu omillarning hech biri so‘rov imzosining o‘rnini bosmaydi.

WebAuthn ro‘yxatga olish va kirish quyidagi to‘rtta JSON so‘nggi nuqtasidan foydalanadi:

| Metod va so‘nggi nuqta | Vazifasi |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | WebAuthn kirish kalitini ro‘yxatga olishni boshlash |
| `POST /v1/operator/auth/registration/verify` | Kirish kalitini tekshirish va doimiy saqlash |
| `POST /v1/operator/auth/login/options` | WebAuthn autentifikatsiyasini boshlash |
| `POST /v1/operator/auth/login/verify` | Autentifikatsiya javobini (assertion) tekshirish va seans berish |

`torii.operator_auth.tokens` ni maxsus boshlang‘ich qiymatlar bilan sozlang. Hali birorta kirish kaliti bo‘lmaganda, birinchi ro‘yxatdan o‘tkazishni boshlash uchun shulardan birini `x-iroha-operator-token` sifatida yuboring. Bu token oddiy operator marshrutiga hech qachon ruxsat bermaydi, tinglovchining `x-api-token` qiymatlari esa bu jarayonda hech qachon qayta ishlatilmaydi. Kirish kaliti paydo bo‘lgandan keyin yana birini ro‘yxatga olish uchun autentifikatsiyalangan seans kerak. Kirishni tekshirish seans tokenini qaytaradi; uni aniq tarmoq uchun har bir yangi operator so‘rovi imzosi bilan birga yuborish kerak. Kirish kalitlari `<torii.data_dir>/operator_auth/operator_webauthn.json` faylida saqlanadi. Operator ularni `GET /v1/operator/auth/credentials` bilan sanab chiqadi va bittasini `DELETE /v1/operator/auth/credentials/{credential_id}` bilan o‘chiradi.

ISO 20022 marshrutlari ikkita mustaqil tekshiruvni qo‘llaydi. So‘rov avval operatorning ruxsat ro‘yxati va imzo protokolidan o‘tishi shart; keyin ISO ishlovchisi xuddi shu kalit quyida tavsiflangan aniq ishtirokchi yoki audit rolida bo‘lishini talab qiladi.

### Reyestr ko‘rinuvchanligi va eksplorer kursorlari {#ledger-visibility-and-explorer-cursors}

Ilovaga mo‘ljallangan reyestr o‘qishlari yuqoridagi ixtiyoriy ilova hisobi chegarasidan foydalanadi. Imzolanmagan so‘rov faqat ochiq deb sozlangan ma’lumotlar makonlarini oladi. Yaroqli imzolangan so‘rov chaqiruvchining joriy UAID siga bog‘langan ma’lumotlar makonlarini, aniq `CanReadRestrictedDataspace { dataspace }` ruxsati nomlagan har bir cheklangan ma’lumotlar makonini yoki hisobda `CanReadAllLedgerData` bo‘lsa barcha marshrutlarni qo‘shadi.

Chaqiruvchining vakolatiga mos marshrutdan foydalaning:

| Metod va so‘nggi nuqta | Autentifikatsiya va ko‘rinish doirasi |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query` | Ixtiyoriy hisob imzosi; chaqiruvchining ko‘rish doirasini qo‘llaydi |
| `POST /v1/pipeline/transactions/details` | Imzolangan so‘rov tanasi; bitta tranzaksiyani to‘liq o‘qiydi |
| `GET /v1/triggers/completed` | Operatorning so‘rov imzosi; tugallangan triggerlarni yakunlangan bajarilish natijalaridan o‘qiydi |

Hisob, domen, aktiv ta’rifi, aktiv, NFT, RWA, aktiv egalari va eksplorer o‘qishlarini bitta ko‘rish doirasi obyekti filtrlaydi. Mavjud bo‘lmagan obyekt bilan chaqiruvchiga ko‘rinadigan marshrutlardan tashqaridagi obyekt ataylab bir-biridan farqlanmaydi. Yakunlangan tranzaksiya va ko‘rsatmalar tarixi faqat tranzaksiya uchun qayd etilgan har bir marshrut qismi ko‘rinadigan bo‘lsa ko‘rsatiladi. Shuning uchun bir nechta ma’lumotlar makonini qamrab olgan tranzaksiyaning hatto bitta ishtirokchi qismi chaqiruvchining doirasidan tashqarida bo‘lsa ham, u yashiriladi; marshrutlash konteksti yo‘q, eskirgan yoki noto‘g‘ri tuzilgan bo‘lsa, tranzaksiyani faqat global o‘qish huquqiga ega hisob ko‘radi.

Torii bu doirani SSE, WebSocket, shartnoma hodisalari va qayta yuborish yo‘llarida foydalanuvchi filtrlari, sahifalash, sanash yoki proyeksiyalardan oldin qo‘llaydi. Uzoq davom etadigan oqimlar reyestr ruxsatlari o‘zgarganda xuddi shu avtorizatsiyani qayta baholaydi va ruxsat bekor qilingandan keyin umumiy avtorizatsiya xatosi bilan yopiladi.

Eksplorer to‘plamlari [to‘plam so‘rovlarining](#collection-queries) `filter`, `select`, `limit` va `cursor` boshqaruv qiymatlarini qabul qiladi hamda `sort`, `include_total` va `aggregate` ni rad etadi. Global holatga asoslangan to‘plamlar (hisoblar, domenlar, aktiv ta’riflari, aktivlar, NFT va RWA) ichki tuzilishi yashirin, kanonik base64url kalitlar to‘plami kursorlaridan foydalanadi. Sahifaning standart cheklovi 25, eng katta qiymati 100, bitta sahifa esa ko‘pi bilan 512 ta nomzod kalitni tekshiradi. Har bir kursor o‘z to‘plamiga, filtrlariga, oxirgi kanonik kalitga va chaqiruvchiga ko‘rinadigan marshrutlar to‘plami dayjestiga bog‘langan, shuning uchun uni boshqa so‘rovda yoki chaqiruvchining ko‘rish doirasi o‘zgargandan keyin qayta ishlatib bo‘lmaydi.

Lentalar: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` va `instructions/latest`. Ulardan birini `GET /v1/explorer/{collection}` yoki `POST /v1/explorer/{collection}/query` bilan o‘qing. Bitta `blocks` sahifasida 1,000 tagacha qator bo‘lishi mumkin. A’zolik filtrlari tashqi kon’yunksiyada bitta satr tengligini qabul qiladi: hisoblar uchun `domain` va `with_asset`, NFTs va RWAs uchun `domain`, tranzaksiyalar uchun `asset_id`, ko‘rsatmalar uchun esa `account` yoki `asset_id`.

Bloklar, tranzaksiyalar, eng so‘nggi tranzaksiyalar, ko‘rsatmalar va eng so‘nggi ko‘rsatmalar tarixi kursorlari bundan tashqari yakunlangan holat nusxasining balandligi va blok xeshini ham qat’iy belgilaydi. Har bir javobda `items` va `next_cursor` bor. Boshqa marshrut yoki filtrlar to‘plamiga tegishli kursor, o‘zgargan ko‘rish doirasi dayjesti yoki tugun endi tekshira olmaydigan holat nusxasi xavfsizlik uchun rad etiladi. Bloklovchi ishchi ishlayotgan paytda tarixni skanerlash Torii so‘rovlarni qabul qilish ruxsatnomasi doirasida qoladi.

Explorer SSE oqimlari filtrlangan xulosalarni chiqaradi va reyestr ruxsatlari o‘zgarganda ko‘rinishni qayta hisoblaydi: qabul qilish paytida mavjud bo‘lgan kirish huquqining yo‘qolishi lentani yopadi, keyinroq olingan ma’lumotlar makoni ruxsatining bekor qilinishi esa keyingi chiqishni toraytiradi. `GET /v1/events/sse` kabi hodisa oqimlari o‘quvchi oqim kuzatgan biror ma’lumotlar makoni doirasini yo‘qotishi bilan tugaydi. Nativ `GET /v1/blocks/stream` marshruti boshqacha: u to‘liq imzolangan bloklarni chiqaradi, qo‘l siqish vaqtida `CanReadAllLedgerData` ni talab qiladi va bu ruxsat keyinchalik bekor qilinsa yopiladi. Ma’lumotlar makonlari doirasidagi Explorer uchun nativ oqimdan foydalanmang.

`GET /v1/sumeragi/status/sse` jonli konsensus diagnostikasi oqimi ham anonim ma’lumotlar makoni oqimi emas. U har bir ulanish urinishida operator imzosining to‘rtta sarlavhasini to‘liq talab qiladi. Mijozlar aynan shu oqim URI manzili uchun yangi imzo yaratadi, qayta yo‘naltirishlarga ergashmaydi va imzolangan urinishni aloqa darajasidagi avtomatik qayta urinish orqali takror yubormaydi.

## ISO 20022 ko‘prigi {#iso-20022-bridge}

Torii ISO 20022 ko‘prigini har bir yig‘ilmada `/v1/iso20022/*` ostida ulaydi; u yuborishlarni faqat `torii.iso_bridge.enabled` o‘rnatilganda qabul qiladi. Ko‘prik ataylab cheklangan: u umumiy maqsadli ISO 20022 kliring shlyuzi emas, balki tanlangan to‘lov xabarlarini Iroha tarmog‘idagi imzolangan atomik hisob-kitoblarga aylantirish va ularning reyestrdagi holatini kuzatish uchun qo‘llab-quvvatlanadigan qism to‘plamidir.

Har qanday yuborishni qabul qilishdan oldin doimiy mahalliy `torii.iso_bridge.store_dir` katalogini sozlang. Bu konfiguratsiya maydoni tugun o‘qish yoki diagnostika uchun ishga tusha olishi uchungina ixtiyoriy: autentifikatsiyalangan har bir ISO yuborishi shu katalogni talab qiladi hamda doimiy saqlash mavjud bo‘lmasa, takrorlanishdan himoya belgisini yoki to‘liq yozuvni yozib bo‘lmasa, qayta urinish mumkin bo‘lgan `503 Service Unavailable` ni qaytaradi.

### Torii ISO 20022 so‘nggi nuqtalari {#torii-iso-20022-endpoints}

| Metod va so‘nggi nuqta | Vazifasi |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008` | FI-to-FI mijoz kredit o‘tkazmasini yuborish va unga mos atomik hisob-kitobni tuzish |
| `POST /v1/iso20022/pacs009` | PvP yoki qimmatli qog‘ozlarga oid naqd pul moliyalashtirishi uchun ishlatiladigan FI-to-FI kredit o‘tkazmasini yuborish |
| `POST /v1/iso20022/pacs002` | Kontragentga tegishli to‘lov holati hisobotini yuborish; hisob-kitob uchun yakunlangan tranzaksiya dalili kerak |
| `POST /v1/iso20022/pacs004` | Kontragentga tegishli to‘lovni qaytarish xabarini yuborish |
| `POST /v1/iso20022/camt056` | Tashabbuskorga tegishli to‘lovni bekor qilish so‘rovini yuborish |
| `POST /v1/iso20022/sese023` | Qimmatli qog‘ozlar bo‘yicha hisob-kitob topshirig‘ini yuborish |
| `POST /v1/iso20022/sese024` | Kontragentga tegishli qimmatli qog‘ozlar hisob-kitobi holati xabarini yuborish |
| `POST /v1/iso20022/sese025` | Kontragentga tegishli qimmatli qog‘ozlar hisob-kitobi tasdig‘ini yuborish |
| `POST /v1/iso20022/colr012` | Garovni almashtirish xabarini yuborish |
| `GET /v1/iso20022/messages/{msg_id}` | Bitta xabar uchun ko‘prikning kanonik yozuvini o‘qish |
| `GET /v1/iso20022/audit/messages` | O‘zgartirilgani bilinadigan xabarlar auditi manifestini o‘qish |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | Joriy to‘lov holatini `pacs.002` XML ko‘rinishida chiqarish |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | Joriy to‘lov qaytarilishini `pacs.004` XML ko‘rinishida chiqarish |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | Bekor qilish bo‘yicha joriy qarorni `camt.029` XML ko‘rinishida chiqarish |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | Hisob-kitobning joriy holatini `sese.024` XML ko‘rinishida chiqarish |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | Hisob-kitobning joriy tasdig‘ini `sese.025` XML ko‘rinishida chiqarish |

`pacs.008` xabarlarida xabar identifikatori, UETR, banklararo hisob-kitob summasi, valyuta, hisob-kitob sanasi, debitor va kreditorning IBAN raqamlari hamda debitor va kreditorning BIC kodlari bo‘lishi shart. Ma’lumotnoma ma’lumotlari sozlangan bo‘lsa, ko‘prik yaratilgan tranzaksiya konveyerga kirishidan oldin BIC, IBAN va ISO 4217 valyuta moslik jadvallarini ham tekshiradi.

`pacs.009` xabarlarida biznes xabar identifikatori, xabar ta’rifi identifikatori, yaratilgan vaqti, UETR, banklararo hisob-kitob summasi, valyuta, hisob-kitob sanasi, ko‘rsatma beruvchi va ko‘rsatma oluvchi agentlarning BIC kodlari hamda debitor va kreditorning IBAN raqamlari bo‘lishi shart. Xabarda `Purp` bo‘lsa, ko‘prik faqat qimmatli qog‘ozlar maqsadidagi moliyalashtirishni qabul qiladi: `Purp=SECU`.

Ikkala so‘nggi nuqta ham faqat XML ISO o‘ramlarini qabul qiladi. Har bir xabarda `SplmtryData/Envlp` ichida, `urn:iroha:iso20022:nexus:v1` nomlar fazosidagi bitta `NexusSettlement` elementi ham bo‘lishi shart. U yuboruvchining hisob-kitob niyatini bildiradi va undagi har bir maydon majburiy:

| Maydon | Ma’nosi |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId` | Hisob-kitobni bajarishi shart bo‘lgan tarmoq |
| `ExpiresAtHeight` | Yakunlangan blokning shunday balandligiki, undan keyin hisob-kitob bajarilishi mumkin emas |
| `SourceAccountId` | Debitor IBAN raqamiga mos keladigan hisob |
| `TargetAccountId` | Kreditor IBAN raqamiga mos keladigan hisob |
| `AssetDefinitionId` | Valyutaga mos keladigan aktiv |

Qiymatlar shlyuz operatori xabar uchun sozlagan hisoblar va aktivga teng bo‘lishi shart; ko‘prik mos kelmaslik bo‘lganda tomonlardan birini tanlamaydi, balki xabarni rad etadi. Har bir sozlangan valyutaning eng katta summasi ham bor. Keyin ko‘prik bitta `SettleAtomic` ko‘rsatmasini yuboradi, shuning uchun hisob-kitob yo to‘liq bajariladi, yo hech narsani o‘zgartirmaydi.

Javob — `message_id`, `transaction_hash`, `status`, `pacs002_code` hamda aniqlangan reyestr, hisob va aktiv konteksti bilan `202 Accepted`. Qabul qilinish hisob-kitob bajarilganini bildirmaydi: tranzaksiya yakunlanguncha xabar yozuvini yoki uning `pacs.002` hujjatini so‘rab turing.

### Ishtirokchi avtorizatsiyasi va hayot sikli egaligi {#participant-authorization-and-lifecycle-ownership}

Yoqilgan har bir ko‘prikda ishtirokchilar katalogi bor. Har bir ishtirokchi yozuvida yagona ishtirokchi identifikatori, bir yoki bir nechta operator ochiq kaliti, bir yoki bir nechta moliyaviy identifikator, ruxsat etilgan profillar to‘plami hamda `originator`, `counterparty` yoki ikkala rol bo‘ladi. Operator kalitlari va moliyaviy identifikatorlar bittadan ortiq ishtirokchiga tegishli bo‘lishi mumkin emas. `audit_admin_keys` ni alohida sozlang; audit administratori kaliti ayni paytda ishtirokchining o‘zgartirish kaliti bo‘la olmaydi.

Barcha ISO marshrutlari yangi operator imzosini talab qiladi. Dastlabki `pacs.008`, `pacs.009`, `sese.023` yoki `colr.012` yuborishida autentifikatsiyalangan operator ilova sarlavhasidagi `From` moliyaviy identifikatori ko‘rsatgan ishtirokchiga tegishli bo‘lishi shart. `To` identifikatori `counterparty` roliga ega sozlangan ishtirokchini ko‘rsatishi, tanlangan profilga esa ikkala tomon uchun ham ruxsat berilgan bo‘lishi shart. Doimiy qabul yozuvi tashabbuskorni, kontragentni, xabarni qabul qildirgan ishtirokchi va operator kalitini hamda dastlabki profil va ichki imzo siyosatini qayd etadi.

Hayot sikli avtorizatsiyasi chaqiruvchi tanlagan qiymatlardan emas, shu o‘zgarmas yozuvdan olinadi:

| Hayot sikli xabari | Talab qilinadigan ishtirokchi |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`, `pacs.004`, `sese.024`, `sese.025` | `counterparty` roliga ega dastlabki kontragent |
| `camt.056` | `originator` roliga ega dastlabki tashabbuskor |

Dastlabki profil va imzo siyosati butun hayot sikli davomida qat’iy belgilangan holda qoladi, shuning uchun chaqiruvchi yangilash uchun kuchsizroq profilni tanlay olmaydi. Hisob-kitobni bildiruvchi `pacs.002` kodi (`ACSC`, `ACCP`, `SETT` yoki `SETTLED`) dastlabki yozuvni faqat Torii tranzaksiya muvaffaqiyatli bo‘lgani haqida yakunlangan dalilga ega bo‘lganda hisob-kitob qilingan holatga o‘tkazadi. Ungacha so‘rov `iso_settlement_outcome_pending` kodi bilan `503` qaytaradi.

Dastlabki tomonlarning har biri o‘z xabari yozuvini va yaratilgan chiquvchi hujjatlarni o‘qiy oladi. Audit so‘nggi nuqtasi faqat autentifikatsiyalangan ishtirokchi tashabbuskor yoki kontragent bo‘lgan yozuvlarni qaytaradi. Alohida sozlangan audit administratori faqat o‘qish uchun global audit ko‘rinishini oladi va xabarlarni yubora yoki o‘zgartira olmaydi. Noma’lum ishtirokchilar va aloqasi yo‘q xabar identifikatorlari oshkor qilinmaydi.

### Takrorlanishdan himoyaning doimiy identifikatori va imzolangan chiquvchi hujjatlar {#durable-replay-identity-and-signed-outbox-documents}

Takrorlanishdan himoya belgilari (tombstone) qabul qilishning qat’iy chegarasidir. Bunday belgini o‘qib bo‘lmasa yoki u juda katta, noto‘g‘ri tuzilgan, noto‘g‘ri nomlangan, ziddiyatli yoki nomosligi aniq bo‘lsa, Torii ishga tushishni to‘xtatadi. Sxema versiyasining nomosligi aniq bo‘lgan, ishtirokchisi, profili yoki imzo siyosati joriy konfiguratsiyada yo‘q yoki amaldagi himoya belgisi yo‘q yoxud mos kelmaydigan to‘liq yozuv uchun ham ishga tushish to‘xtatiladi.

To‘liq yozuvlarning boshqa shikastlari boshqacha qayta ishlanadi: o‘qib bo‘lmaydigan yoki juda katta fayllar, yaroqsiz JSON, joriy sxemadagi yaroqsiz yozuvlar, kanonik bo‘lmagan fayl nomlari va ziddiyatli takrorlanish identifikatorlari jurnalga yoziladi yoki o‘tkazib yuboriladi. O‘qib bo‘lmaydigan yoki yaroqsiz joriy versiyadagi audit indeksi saqlangan yozuvlardan qayta yaratiladi; ishga tushish faqat audit indeksi versiyasining nomosligi aniq bo‘lganda to‘xtatiladi. Har bir buzilgan to‘liq yozuv fayli tugunning xizmat ko‘rsatishiga to‘sqinlik qiladi, deb taxmin qilmang; ishga tushish jurnallarini monitoring qiling va qayta yaratilgan audit manifestini solishtirib tekshiring.

Saqlangan har bir to‘liq yozuv ishtirokchilarning o‘zgarmas kelib chiqish ma’lumotini saqlaydi. To‘liq yozuv tafsilotlari o‘chirib tashlanganidan keyin ham alohida doimiy himoya belgisi xabar identifikatori, foydali yuk xeshi, biznes xabar identifikatori va UETR qiymatini takrorlarni aniqlashning butun TTL muddati davomida saqlaydi.

Torii hayot sikli xabarini imzolash yoki qayta ishlashdan oldin takrorlanishdan himoya bo‘yicha qabul yozuvini doimiy saqlaydi. U muddati tugamagan takrorlanish identifikatorini hech qachon siqib chiqarmaydi. Sozlangan sig‘im butunlay himoyalangan yozuvlar yoki muddati tugamagan takrorlanish identifikatorlari bilan band bo‘lsa, yuborishlarga hayot sikli yoki hisob yuritish holati o‘zgartirilmasdan, qayta urinish mumkin bo‘lgan `503 Service Unavailable` qaytariladi.

Yaratilgan har bir `pacs.002`, `pacs.004`, `camt.029`, `sese.024` yoki `sese.025` hujjati `application/xml` ko‘rinishida quyidagi javob sarlavhalari bilan qaytariladi:

| Sarlavha | Ma’nosi |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | Har doim `iroha.iso20022.outbound.v2` |
| `X-Iroha-Iso-Signer` | Sozlangan ko‘prik imzolovchisining kanonik ochiq kaliti |
| `X-Iroha-Iso-Signature` | Domeni ajratilgan XML baytlari ustidagi Base64 imzosi |

Imzoni `iroha.iso20022.outbound.v2` UTF-8 baytlar ketma-ketligi, bitta nol bayt va aniq javob tanasi ustida tekshiring. Tekshirishdan oldin XML hujjatini qayta formatlamang yoki normallashtirmang.

### Qo‘shimcha tahlil va moslashtirish imkoniyatlari {#additional-parser-and-mapping-support}

IVM ISO yordamchisi o‘ramni tekshirish, hisob-kitobga moslash yoki keyingi solishtirish uchun quyidagi xabar oilalarini ham tekshiradi va tuzilmaga aylantiradi. Ularning alohida Torii marshrutlari yo‘q.

| Xabarlar oilasi | Joriy qo‘llab-quvvatlash |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001` | ISO o‘ramlari uchun biznes ilova sarlavhasini tekshirish, jumladan `BizMsgIdr`, `MsgDefIdr`, yaratilgan vaqt hamda yuboruvchi va oluvchining ixtiyoriy BIC maydonlari |
| `pacs.007`, `pacs.028`, `pacs.029` | To‘lovni ortga qaytarish, holat so‘rovi va tekshiruv natijasi yoki holatini tahlil qilish |
| `pain.001`, `pain.002` | Mijoz to‘lovini boshlash va to‘lov holati hisobotini tekshirish |
| `camt.052`, `camt.053`, `camt.054` | Hisob bo‘yicha hisobot, ko‘chirma va bildirishnomani tekshirish |

## Kaigi seanslari {#kaigi-sessions}

Kaigi uchrashuv yaratilishi, a’zolikdagi o‘zgarishlar, uzatish manifestlari, foydalanish va tugash holatini Iroha reyestrida qayd etadi. Media va signal uzatish transporti uchun ilovalar javob beradi. Maxfiy amallar aniq autentifikatsiyalangan reyestr konteksti bo‘yicha kommitmentning ochish qiymati ma’lum ekanini isbotlaydi; imzolovchilar, ishtirokchilarning dastlabki hisoblari, davomiylik va haq undirilgan gaz reyestrda ko‘rinib turadi.

Hayot sikli `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `RecordKaigiUsage` va `EndKaigi` dan iborat. `ZkRosterV1` rejimida yaratish, qo‘shilish, chiqish va tugatishning har biri to‘liq kommitment, nullifikator, joriy a’zolar ro‘yxati ildizi va avtorizatsiya isbotini talab qiladi. Maxfiy foydalanish o‘zining alohida foydalanish isbotini talab qiladi. Mezbon imzosining o‘zi mezbon tomonidan yaratish yoki tugatish avtorizatsiyasining o‘rnini bosa olmaydi.

Torii ilovalar uchun quyidagi o‘qish marshrutlarini taqdim etadi:

| Marshrut | Autentifikatsiya | Vazifasi |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}` | yo‘q | qo‘ng‘iroqning joriy yozuvi |
|`/v1/kaigi/calls/{call_id}/participation` |Kanonik aniq tarmoq hisobi so‘rovi |imzolagan chaqiruvchining o‘z ishtirok holati |
| `/v1/kaigi/calls/{call_id}/signals` | aynan shu tarmoqqa bog‘langan kanonik hisob so‘rovi | sahifalangan, yakunlangan signal metama’lumotlari |
| `/v1/kaigi/calls/{call_id}/events` | aynan shu tarmoqqa bog‘langan kanonik hisob so‘rovi | qo‘ng‘iroq hayot sikli oqimi |
| `/v1/kaigi/relays` | ruxsat etilganlar ro‘yxatidagi operator so‘rovi | uzatish tugunlarining qisqacha ma’lumoti |
| `/v1/kaigi/relays/{relay_id}` | ruxsat etilganlar ro‘yxatidagi operator so‘rovi | bitta uzatish tugunining ro‘yxat yozuvi va sog‘lomlik tafsilotlari |
| `/v1/kaigi/relays/health` | ruxsat etilganlar ro‘yxatidagi operator so‘rovi | uzatish tugunlarining umumlashtirilgan sog‘lomligi |
| `/v1/kaigi/relays/events` | aynan shu tarmoqqa bog‘langan kanonik hisob so‘rovi | uzatish tugunlarini ro‘yxatdan o‘tkazish va ularning sog‘lomligi hodisalari oqimi |

Ilovalarga mo‘ljallangan ko‘rinish proyeksiya bo‘lib, ishtirokning to‘liq ishonchli reyestri emas. Isbot tayyorlashda asl identifikatorlar va ishtirok ketma-ketliklarini autentifikatsiyalangan saqlangan holatdan oling.

`participation` va `events` qo‘ng‘iroq marshrutlari `/openapi.json` da yo‘q.

Uzatish marshrutlari joylashtirishning ilova API va telemetriya konfiguratsiyasiga ham bog‘liq. Kaigi domen hodisalariga `KaigiRosterSummary`, `KaigiRelayManifestUpdated`, `KaigiRelayHealthUpdated` va `KaigiUsageSummary` kiradi. Marshrutga ulana olishning o‘zi isbot, media, uzatish transporti yoki joylashtirish talablarga javob berishini tasdiqlamaydi.

### CLI orqali tezkor tekshiruv {#cli-smoke-test}

Tezkor boshlash buyrug‘i ochiq qo‘ng‘iroq yaratadi hamda uning identifikatori va ulanish ma’lumotlarini chiqaradi. Sozlangan hisob tanlangan, to‘liq nomi ko‘rsatilgan mavjud domen uchun vakolatga ega bo‘lishi shart. Tranzaksiya yuboradigan har bir buyruqda komissiya to‘lovchi hisob aniq ko‘rsatilishi kerak: `--fee-payer authority` komissiyani yuboruvchi hisobdan oladi.

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

Ochiq (transparent) hayot siklini aniq bajarish uchun mezbon va ishtirokchiga ro‘yxatdan o‘tgan alohida hisoblardan foydalaning. Mezbon amallarini mezbonning, ishtirokchi amallarini esa ishtirokchining mijoz konfiguratsiyasi bilan bajaring.

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

Standart holatda ishlatiladigan autentifikatsiyalangan xonaga har bir qo‘shilish uchun boshlovchining bitta taklifnomasi kerak. Istalgan hisob qo‘shila olishi uchun `--room-policy public` ni tanlang.

Maxfiy qo‘ng‘iroqlar uchun eng oson tanlov — `--secret-file`: CLI chaqiruvchining maxfiy qiymatini faqat egasi o‘qiy oladigan shu faylda saqlaydi va har bir amalni mahalliy ravishda isbotlaydi. Buning o‘rniga tashqi isbotlovchidan foydalanish uchun `create --privacy-mode zk-roster-v1` ni `--commitment-hex`, `--nullifier-hex`, `--roster-root-hex` va `--proof-hex` bilan ishlating; keyingi har bir maxfiy hayot sikli amaliga ham uning to‘liq isbot artefaktlari kerak. Skalyar argumentlar maxsus belgili reyestr xeshlari emas, balki kanonik 32 baytli little-endian Pasta qiymatlaridir. Tugunda `zk.kaigi_authorization_vk` va `zk.kaigi_usage_vk` tanlagan, boshqaruv tomonidan belgilangan faol kalitlar bo‘lishi shart. Isbot yoki siyosat tekshiruvidan o‘tmasa, so‘ralgan maxfiy amal rad etiladi.

Joriy isbot generatori, saqlangan holat bilan ishlash tartibi va tasdiqlash cheklovlari uchun [JavaScript-da Kaigi avtorizatsiyasi](/uz/guide/tutorials/kaigi.md) bo‘limiga qarang.

## Holat va metrikalar {#status-and-metrics}

Boshqaruv panellariga birinchi navbatda holat va metrika so‘nggi nuqtalarini ulash kerak:

- `/status` tugun, blok, navbat va konsensusning yuqori darajadagi maydonlarini taqdim etadi
- `/metrics` Prometheus hisoblagichlari, joriy qiymat ko‘rsatkichlari va gistogrammalarini taqdim etadi

Tugun reyestrni yangilash bilan band bo‘lsa, `/status` `status_state_busy` kodi bilan `503` javobini beradi. Birozdan keyin qayta urinib ko‘ring; `/status/blocks` va `/health` yengilroq tekshiruvlardir.

SORA Nexus marshrutlashi majburiy. Holat chiqishi sozlangan ma’lumotlar makonlari va yo‘laklarni o‘z ichiga oladi; ularning kataloglari va commit qilingan marshrutlash holati ko‘rsatiladigan topologiyani belgilaydi.

## JSON va Norito {#json-vs-norito}

`/status` va `/v1/sumeragi/status` kabi ikkala ko‘rinishni taqdim etadigan oxirgi nuqtalar so‘rovda `Accept` sarlavhasi bo‘lmasa yoki faqat noldan farqli sifatli `*/*` yoki `application/*` diapazonlari bo‘lsa, JSON da javob beradi. Norito ni aniq so‘rang:

```http
Accept: application/x-norito
```

Faqat bitta ko‘rinishni hosil qiladigan oxirgi nuqta uni istisno qiladigan `Accept` qiymatini `406` bilan rad etadi. Oxirgi nuqta tiplashtirilgan Norito ni bevosita qabul qilsa, so‘rov kontent turi sifatida `application/x-norito` dan foydalaning. Uzatish tafsilotlari uchun [Norito](/uz/reference/norito.md#torii-and-norito-rpc) ga qarang.

## Telemetriya profillari {#telemetry-profiles}

Endpoint ko‘rinishi tugun sozlamasining ildiz darajasidagi `telemetry_profile` qiymatiga bog‘liq. Joriy sozlama profilning beshta darajasini beradi:

| Profil | `/status` | `/metrics` | Dasturchi marshrutlari |
| ----------- | --------- | ---------- | ---------------- |
| `disabled` | yo‘q | yo‘q | yo‘q |
| `operator` | ha | yo‘q | yo‘q |
| `extended` | ha | ha | yo‘q |
| `developer` | ha | yo‘q | ha |
| `full` | ha | ha | ha |

Standart profil — `operator`. Dasturchi marshrutlari: `/v1/sumeragi/params`, `/v1/sumeragi/bls-keys` va `/v1/debug/axt/cache`. `/v1/sumeragi/status/sse` konsensus oqimi uchun `extended`, `developer` yoki `full` kerak. Boshqa konsensus va telemetriya marshrutlari `disabled` dan tashqari har bir profilda ishlaydi.

## CLI qisqa buyruqlari {#cli-shortcuts}

`iroha` CLI bu so‘nggi nuqtalarning ko‘pi uchun tayyor buyruqlarga ega:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` faqat `developer` yoki `full` [telemetriya profili](#telemetry-profiles) tanlangan tugunda ishlaydi.

## Asosiy repozitoriydagi ma’lumotnomalar {#upstream-references}

- [README hujjatidagi API va kuzatuvchanlik sharhi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [ISO 20022 ko‘prigi implementatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md)
