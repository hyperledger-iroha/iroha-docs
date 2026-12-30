---
translation_locale: uz
translation_source: /reference/torii-endpoints.md
translation_source_hash: df7f684fe52e56fc145883bb687cf91cf4d654a9143eb45b57ae05bb2f23ef3d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Torii Oxirgi nuqtalar {#torii-endpoints}

Torii - bu HTTP, SSE va WebSocket darvozalari bo'lgan Iroha 3. U zarbaxonaga qaraydigan APIs va operatorning oxirgi nuqtalariga ham xizmat qiladi.

Amaldagi protokol qoidalari quyidagilardir:

- kanonik ikkilamchi format Norito
- ikkala ko‘rinishni taqdim etadigan oxirgi nuqtalar so‘rovda `Accept` sarlavhasi bo‘lmasa yoki faqat noldan farqli sifatli `*/*` yoki `application/*` diapazonlari bo‘lsa, JSON da javob beradi; Norito uchun `Accept: application/x-norito` ni yuboring
- Metriklar Prometheus formatida ko'rsatilgan

Format tafsilotlari, tarkib muzokaralari, layout bayroqlari, sxema hashlari va Norito RPC yo'l-yo'riq uchun [Norito ko'rsatkichini ko'ring ](/uz/reference/norito.md).

## O'zaro o'xshash maqsadlar {#common-endpoints}

|Keyingi nuqta |Format | Maqsad                                                          |
| -------------------------------- | -------------- | ---------------------------------------------------------------- |
|`POST /v1/pipeline/transactions` |Norito |Imzolangan bitimni taqdim etish |
|`POST /v1/query` |Norito |Imzolangan soʻrovni yuborish |
|`GET /v1/events/ws` |WebSocket |Tadbirlar oqimiga obuna boʻling |
|`GET /v1/events/sse` |SSE |SSE o'tkaziladigan voqealar oqimlariga obuna bo'ling. |
|`GET /v1/blocks/stream` |WebSocket |Joʻnatilgan bloklar oqimi |
|`GET /v1/peers` |JSON |Onlayn tugunlar identifikatorlari; operator so‘rovi imzosini talab qiladi |
|`GET /livez` |Matn |Faqatgina jarayonlar bilan ishlash; bu protokolga tayyorlikni anglatmaydi |
| `GET /readyz` | Matn | Konsensus qabuli va tasodifiylik mayog‘ini saqlash mavjud bo‘lganda tayyor; favqulodda Fast ishga tushishi vaqtida yoki sozlangan ISO 20022 ko‘prigi audit yozuvlarini mustahkam saqlay olmaganda `503` |
| `GET /health` | Matn | Torii tirikligi; `Healthy` qaytaradi |
|`GET /v1/api/version` |Matn |Imzolangan blokning kanonik uzatish formati versiyasi; genezisdan oldin `503` |
| `GET /status` | Norito yoki JSON | Yuqori darajadagi diagnostika holati |
|`GET /metrics` |Prometheus |Prometheus scraping oxirgi nuqtasi |
|`GET /v1/schema` |JSON |Maʼlumotlar modeli sxemasi snapshotlari |
|`GET /openapi.json` |JSON |Repozitoriyga kiritilgan OpenAPI shartnomasi, ushbu yig‘ilmaning katalog marshrutlarigacha qisqartirilgan |
|`GET /v1/parameters` |JSON |Nukl parametrlari snapshotlari |
|`GET /v1/node/capabilities` |JSON |Nukllar qobiliyati va ma'lumotlar modeli metadatalari |
|`GET /v1/time/now` |JSON |Nodular tizim soatini koʻrish |
|`GET /v1/time/status` |JSON |Vaqt sinxronizatsiyasi holati; operator so‘rovi imzosini talab qiladi |
| `GET /v1/configuration`          | JSON           | Tugun sozlamalari ([operator imzosi](#operator-request-protocol)) |

SSE so'rovi uchun mahalliy oqimni qo'shib, o'rnatilgan orqaga qaytarish:

```http
Accept: text/event-stream, application/json
```

Torii avval so'rov qatlamida JSON yoki Norito ifodalarini muzokara qiladi, so'ngra mahalliy `text/event-stream` javobini tasdiqlaydi. Shuning uchun faqat `text/event-stream` yuborish `406` bilan rad etiladi; [ oqim tadbirlari retseptasi ](/uz/cookbook/stream-events.md) to'liq boshliqdan foydalanadi.

`/openapi.json` — OpenAPI proyeksiyasi uchun belgilangan katalog marshrutlarining repozitoriyga kiritilgan shartnomasi. U `/livez`, `/health` va `/readyz`ni o‘z ichiga oladi. Marshrut mijozlarini maqsad tuguningiz taqdim etgan hujjatdan yarating va uning tekshiruvlarini bevosita sinang. Aniq sirt yig‘ilma imkoniyatlari va bajarish vaqti sozlamasiga bog‘liq. [Torii API konsoli](/uz/reference/torii-api-console.md) bilan joriy hujjatni yuklang, JSON marshrutlarini sinang, curl so‘rovlarini ko‘chiring va joriy sxemadan mijoz kodini yarating.

Har bir katalog qo'llab-quvvatlangan OpenAPI operatsiyasi `x-iroha-route-auth` ob'ektini o'z ichiga oladi. Katalog qo'llab -quvvatlanadigan MCP vositalari `_meta["iroha/routeAuth"]` bilan bir xil kontraktni aks ettiradi. Ikkala proyektsiya ham `schemaVersion`, `stableRouteId`, `authentication` va `admission` ni olib boradi. `1` versiyasini to'g'ri shartnoma sifatida ko'rib chiqing: tasdiqlanmagan `schemaVersion` ni rad eting, balki uning autentifikatsiya yoki qabul etiketalarini qanday talqin qilish kerakligini tasavvur qiling. Yo'nalish metadatalari so'rov chegaraini tasvirlaydi; u ushbu chegara tomonidan talab etiladigan ma'lumotlarni almashtirmaydi.

## Taira yo'nalishlarini sinab ko'ring {#try-live-taira-routes}

Umumiy Taira testnet dastur mijozlari faqat o'qish uchun ishlatadigan xuddi shu Torii JSON yuzasini ochadi. Ushbu buyruqlar uchun kalitlar talab qilinmaydi:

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

Hozirgi jahon holatiga qaraganda manzilni sinab koʻring:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

Agar ommaviy testnet yo'nalishi `502` ni qaytarsa, vaqt o'tib ketsa yoki to'yilgan navbat haqida xabar bersa, uni oxirgi nuqtalar mavjudligi muammosi sifatida ko'rib chiqing va keyinchalik mijoz kodingizni debug qilishdan oldin qayta urinib ko'ring.

## Qoʻshma fikrlar va ish vaqti yakuniy nuqtalari {#consensus-and-runtime-endpoints}

Quyidagi har bir Sumeragi marshrutiga operator so‘rovi imzosi kerak. Holat, diagnostika, oqim, yo‘lak, kalit va parametr marshrutlariga telemetriya yoqilgan yig‘ilma ham zarur. Bajarish muhitini yangilash, reliz va cheklash marshrutlari ham operator so‘rovi imzosini talab qiladi; `GET /v1/runtime/abi/active` va `GET /v1/runtime/metrics` kanonik hisob so‘rovi imzosini talab qiladi, `GET /v1/runtime/abi/hash` esa ochiq.

|Keyingi nuqta |Format | Maqsad                                                 |
| ----------------------------------------- | -------------- | ------------------------------------------------------- |
|`GET /v1/sumeragi/status` |Norito yoki JSON |Avtolatli reduktor egalikidagi konsensus holati |
|`GET /v1/sumeragi/diagnostics` |JSON |Sotuv, navbat va yo'nalish diagnostikasi uchun ruxsat berilmagan |
|`GET /v1/sumeragi/status/sse` |SSE |Tinchlik bilan ishonchli konsensus holati oqimi |
| `GET /v1/sumeragi/lanes` | Norito yoki JSON | Global zanjirning yakunlangan yo‘laklari va ushbu tugunning yo‘lak instansiyasi holati |
|`GET /v1/sumeragi/consensus-keys` |JSON |Aktiv konsensus kalitlari |
|`GET /v1/sumeragi/bls-keys` |JSON |Aktiv BLS konsensus kalitlari |
|`GET /v1/sumeragi/params` |JSON |Zilziladagi joriy parametrlar Sumeragi |
|`GET /v1/sumeragi/evidence` |JSON |Ko'rsatkichlar ro'yxati, tanlov asosida so'rov satrlari bilan filtrlangan |
|`GET /v1/sumeragi/evidence/count` |JSON |Koʻrsatkichlar soni |
|`GET /v1/runtime/abi/active` |JSON |Aktiv ishga tushirish vaqti ABI tavsifchisi |
|`GET /v1/runtime/abi/hash` |JSON |Aktiv ishga tushirish vaqti ABI hash |
|`GET /v1/runtime/metrics` |JSON |Ishga tushish vaqti maʼlumotlari |
| `GET /v1/runtime/upgrades` | JSON | Qayd etilgan bajarish muhiti tanlovi, attestatsiya qiluvchi qo‘mita va qayd etilgan o‘zgarishlar to‘plamlari |
|`POST /v1/runtime/upgrades/propose` |JSON |Bajarish muhiti o‘zgarishlar to‘plamini rejalashtiradigan SORA Parliament taklifi loyihasini tayyorlash |
| `POST /v1/runtime/upgrades/attest/{id}` | JSON | Rejalashtirilgan o‘zgarishlar to‘plami uchun ushbu tugun attestatsiyasini imzolash |
| `GET /v1/runtime/release` | JSON | Ushbu tugunning reliz dayjesti va u yakunlangan hamda rejalashtirilgan bajarish muhiti tanlovlarini bajarish-bajarmasligi |
| `GET /v1/runtime/containments` | JSON | Bajarish muhiti ta’riflarining qayd etilgan favqulodda cheklovlari |
|`POST /v1/runtime/upgrades/cancel/{id}` |JSON |Rejalashtirilgan o‘zgarishlar to‘plamini qaytarib oladigan SORA Parliament taklifi loyihasini tayyorlash |

Taklif, bekor qilish va attestatsiya marshrutlari operator imzolashi va yuborishi uchun ko‘rsatmalarni qaytaradi; ular boshqaruv qarorlarini o‘zlari amalga oshirmaydi. Rejalashtirilgan o‘zgarishlar to‘plami kuchga kirish balandligida faqat joriy qo‘mitaning har bir a’zosi attestatsiya qilgan va ogohlantirish muddati qayd etilgan vaqt bo‘yicha o‘tgan bo‘lsagina faollashadi; aks holda u bekor bo‘ladi va hech qachon qo‘llanmaydi. Favqulodda cheklash uning avtorizatsiyasi qayd etilgandan keyingi blokda kuchga kiradi. U qabul qilishni yopib, tor doiradagi yakunlashni saqlab qolishi mumkin.

## Ilova va SORA Nexus marshrut oilalari {#app-and-sora-route-families}

Torii ilovaga mo‘ljallangan imkoniyatlar bilan qurilganda explorerlar, SORA Nexus xizmatlari, ko‘prik jarayonlari, isbotlar va saqlash uchun qo‘shimcha JSON oilalarini beradi. Bu oilalarning hammasi har bir tarmoq profilida yoqilmagan.

`/openapi.json` faqat o‘zi o‘z ichiga olgan amallar uchun vakolatli manba hisoblanadi, jarayon ulagan har bir marshrut uchun emas. Faqat yaratilgan SDKs uchun ochiq yoki umuman proyeksiyalanmagan katalog marshrutlari ulangan, lekin unda mavjud emas. Qayd etilgan kommitda ularga Kaigi qo‘ng‘iroq marshrutlari, `/v1/app-api/*`, `/v1/kagemusha/{scheme}/wallets/*` ostidagi KAGEMUSHA hamyonini o‘qish marshrutlari hamda ochiq SoraFS `/sorafs/cid/*` va `/.well-known/sorafs/manifest` marshrutlari kiradi. Bu marshrutlarni bevosita tekshiring.

|Yoʻnalish oilasi | Maqsad                                                                                                                   |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
|`/v1/accounts/*`, `/v1/domains/*`, `/v1/assets/*` |JSON o'qishlar, so'rov yordamchilari, onboarding yordamchilari va portfel yoki egalar ko'rinishi |
|`/v1/nfts/*`, `/v1/rwas/*`, `/v1/confidential/*` |NFT, real dunyo aktivlari va maxfiy aktivlar ko'rinishi |
|`/v1/aliases/*`, `/v1/assets/aliases/*`, `/v1/sns/*`, `/v1/identifiers/*` |Ism, alias va identifikator rezolyutsiyasi |
|`/v1/explorer/*` |Explorerga yoʻnaltirilgan hisobvaraq, aktiv, blok, tranzaksiya, koʻrsatma, metrika va oqim koʻrinishlari |
|`/v1/transactions/*`, `/v1/pipeline/*`, `/v1/iso20022/*` |Transaksiya tarixi, konveyerni tiklash yoki holati va ISO 20022 yordamchilar |
|`/v1/contracts/*` |Shartnoma kodi, ishga tushirish, paketlash, qo'ng'iroq qilish, ko'rish, voqea, faoliyat, ro'yxatga olish va holat yo'nalishlari |
|`/v1/multisig/*`, `/v1/controls/*` |Multisig takliflari, ma'qullash va o'tkazib yuborishni nazorat qilishda yordamchilar |
|`/v1/bridge/*`, `/v1/ledger/*`, `/v1/proofs/*` |So'nggi muddat, holatni tasdiqlash, blokni tasdiqlash, dalillarni saqlash va dalillar so'rovini olish yo'nalishlari |
|`/v1/da/*` |Ma'lumotlar mavjudligi qabul qilinishi, manifestlar, dalil siyosati, majburiyatlar va aniq maqsadlar |
| `/v1/zk/*` | ZK ildizlari, isbot tekshiruvi, ovoz sanash, tekshirish kalitlari, isbot yozuvlari va biriktirmalar |
|`/v1/gov/*`, `/v1/ministry/*` |Boshqaruv takliflari, ovoz berish notasi, kengash holati, himoyalangan nomlar maydonlari, kun tartibidagi takliflar, qonun qabul qilinishi va yakunlanishi |
| `/v1/nexus/*`, `/v1/sccp/*` | SORA Nexus ma’lumotlar makoni, yo‘lak va zanjirlararo isbot yordamchilari |
|`/v1/musubi/*` |Musubi paketlar reyestrini oʻqish va koʻrsatmalarni yaratish |
|`/v1/subscriptions/*` |Obunalik rejalari, obunalik hayot davri, foydalanish va yordamchilarni to'lash |
|`/v1/sorafs/*`, `/sorafs/*`, `/.well-known/sorafs/*` |SoraFS provayderni kashf etish, quvvatni tasdiqlash, pinning qilish, saqlash va ommaviy tarkibni xizmat ko'rsatish |
| `/v1/soracloud/*`, `/v1/soradns/*`, `/api/*` | SoraCloud xizmat hayotiy davri, maxfiy hisoblash/model jarayonlari, ochiq topish va joylashtirilgan ilova marshrutlashi |
|`/v1/connect/*`, `/v1/vpn/*` |Iroha Qo'shish seanslari, WebSocket transport, VPN uchrashuvlar, profillar va rasmga ega bo'lish |
|`/v1/app-api/*`, `/v1/api/*`, `/v1/content/*` |App API bog'lanish va paket/CID tomonidan qo'llab-quvvatlanadigan tarkib yo'nalishi |
|`/v1/operator/*`, `/v1/mcp` |Operatorning tasdiqlanishi va mahalliy MCP JSON-RPC ko'priklari |
| `/v1/kagemusha/*`, `/v1/repo/*`, `/v1/space-directory/*`, `/v1/ram-lfe/*` | KAGEMUSHA ro‘yxatdan o‘tishi va hamyon yakuniyligini o‘qish, qayta sotib olish bitimlari, ma’lumotlar makoni manifestlari va [RAM-LFE yordamchilari](/uz/blockchain/ram-lfe.md#torii-routes) |
|`/v1/kaigi/*`, `/v1/webhooks/*`, `/v1/notify/*`, `/v1/telemetry/*` |Hamkorlik, veb-qo'shish, push xabardorlik va jonli telemetri integratsiyalari |

## To‘plam so‘rovlari {#collection-queries}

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

So‘rovlar `filter` (masalan, `owned_by = "<I105_ACCOUNT>" and quantity >= 10.5`), `sort` (`-quantity,id`, ko‘pi bilan 8 ta kalit), `select` (ko‘pi bilan 64 ta maydon), `limit`, `cursor` va `include_total` ni qabul qiladi. Sahifalarda `items`, majburiy `next_cursor` (bo‘sh bo‘lmagan token yoki `null`) va faqat so‘ralganda `total` bo‘ladi. Noma’lum parametrlar va tana a’zolari `invalid_query` bilan rad etiladi.

Ruxsat qatorlari `name` va `payload` ni, jumladan bevosita va roldan meros qolgan ruxsatlarni o‘z ichiga oladi. Obuna rejalari `id`, `provider`, `billing` va `pricing` ni o‘z ichiga oladi. Obunalar `id`, `owned_by`, kichik harflardagi `status`, ularning holat maydonlari, `invoice` va `plan` ga ega tekis qatorlardir. UAID manifest yozuvlari `items` ichida bo‘ladi; UAID yo‘l va kursor doirasini belgilaydi.

Tranzaksiyalar, hisob tranzaksiyalari, hisob harakatlari, aktiv harakatlari, shartnoma faolligi va shartnoma hodisalari tarix to‘plamlaridir. Ularning qatorlari eng yangisidan boshlab keladi va ular maxsus saralash, `include_total=true` va agregatsiyani rad etadi. Har bir sahifaning skanerlash budjeti cheklangan, shuning uchun u davom kursorini olib yurgan holda qisqa yoki bo‘sh bo‘lishi mumkin; `next_cursor` `null` bo‘lguncha unga amal qiling.

Explorer lentalari xuddi shu `filter`, `select`, `limit` va `cursor` boshqaruvlari hamda sahifa konverti bilan `GET /v1/explorer/{collection}` va `POST /v1/explorer/{collection}/query` dan foydalanadi. Lentalar: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` va `instructions/latest`. Ularning standart chegarasi 25, maksimumi 100. Ular serverning qat’iy tartibini saqlaydi, shuning uchun maxsus saralash, `include_total=true` va agregatsiya rad etiladi. Sintetik a’zolik filtrlari tashqi kon’yunksiyada bitta satr tengligini qabul qiladi: hisoblar uchun `domain` va `with_asset`, NFTs va RWAs uchun `domain`, tranzaksiyalar uchun `asset_id`, ko‘rsatmalar uchun esa `account` yoki `asset_id`.

Misollar uchun [Reyestr holatini so‘rash](/uz/cookbook/query-ledger-state.md) ga, har bir to‘plamning maydonlari uchun esa [to‘plam so‘rovlari shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md) ga qarang.

## Hisobvaraqlarni tasdiqlash, ko‘rinishi va Explorer kursorlari {#account-authentication-visibility-and-explorer-cursors}

### Dastur hisobini soʻrash protokoli {#app-account-request-protocol}

Ilovaga yo‘naltirilgan marshrutlar uch variantdan birini qabul qiladi: autentifikatsiya sarlavhalarisiz so‘rov, bitta to‘g‘ridan-to‘g‘ri bir kalitli dalil yoki bitta multisig guvoh. Har bir autentifikatsiya sarlavhasi ko‘pi bilan bir marta kelishi kerak.

To'g'ridan-to'g'ri isbot olish uchun to'rtta boshliqni birga yuboring:

- `X-Iroha-Account`: aniq kanonik kichik harfli `0x` hisob manzili hex yoki faol kanonik ASCII hisob aliasi. I105 matni HTTP maydon qiymati sifatida xavfsiz emas; ushbu hisob uchun kanonik hex sozlashdan foydalaning.
- `X-Iroha-Signature`: qat'iy padded-base64 imzo fayzli yuk.
- `X-Iroha-Timestamp-Ms`: konfiguratsiya qilingan o'zgaruvchanlik oynasida milisecondlar bo'lgan kanonik imzalanmagan o'nlik Unix vaqt belgisi.
- `X-Iroha-Nonce`: 1 dan 256 gacha bosilishi mumkin bo'lgan ASCII bytlar (`0x21` dan `0x7e`gacha), takrorlash oynasida yagona.

Ro'yxatdan o ' tkazilgan bitta kalit boshqaruvchisi ushbu baytlarni imzolaydi:

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Canonical so'rov konstruksiyasi xom so'rovni `application/x-www-form-urlencoded` (`+` o'rtacha  sifatida tahlil qiladi space), foiz - uning juftlarini dekodlaydi, ularni `(key, value)` bilan sinflashtiradi va form-kodlashni qayta amalga oshiradi. Protokolda eng ko'p 64 ta dekodlangan juftlik va 64 ta KiB xom so'rov matnlari mavjud. Jismoniy baytlar to'g'ri o'tkazilgan bo'ladi. O'rnatilgan 32-baytli tarmoq ID va katta yo'l o'rtasidagi ajratgich qo'shmang.

V1 tekshiruvchisi shuningdek usul belgisini 32 bytga, foizli kodlangan so'rov yo'lini 64 KiB ga cheklaydi. va to'g'ridan-to'g'ri hisob qaydnomasi 36 KiB raqamiga ega bo'lgan. Hisobvaraq aliaslari uchta nom segmentlari va ularning ajratib qo'yuvchilaridan iborat qattiqroq tarkibiy chegaraga ega. Qoidani o'tkazib yuborish imzolarni tekshirishdan yoki manba hajmini taqsimlashdan oldin haqiqiyligini tasdiqlamaydi.

Multisig boshqaruvchisi o'rniga `X-Iroha-Witness` ni qat'iy padded-base64 kanonik Norito sifatida jo'natishi va `X-Iroha-Signature`, `X-Iroha-Timestamp-Ms` va `X-Iroha-Nonce` dan chetda qoldirishlari kerak. `X-Iroha-Account` bu shaklda ixtiyoriy; mavjud bo'lganda u guvohning `subject_account` ga teng bo'lishi kerak. `CanonicalRequestWitnessV1` tarkibida `schema_version`, `subject_account`, `timestamp_ms`, `nonce`, aniq tarmoq so'rovi byetlarining Iroha `Hash` bahtlari mavjud, lekin yangilik maydonlari yo'q va maksimal 64 a'zo imzolar. Har bir a'zo o'sha yukning kanonik Norito kodlashini imzolar qatoridan tashqari imzolaydi. Tahqiqlangan a'zolar hisobning amaldagi multisig siyosatini qondirishlari kerak. Kodlangan guvoh 1 MiB ga cheklanadi.

To'g'rilik sarlavhalarini taqdim etmaslik anonim kirishni tanlaydi. Har qanday qisman, qarama-qarshi, takrorlangan, noto'g'ridan bo'lgan, eskirgan yoki qayta o'ynagan dalillarni taqdim etish to'g'risida tasdiqlanish muvaffaqiyatsiz tugadi; u hech qachon anonim ko'rinishga qaytmaydi.

### Operatorning talab protokoli {#operator-request-protocol}

Operator tomonidan tasdiqlangan sifatida belgilangan yo'nalishlar uchun to'rtta singleton boshliqlari kerak:

- `x-iroha-operator-public-key`: kanonik Iroha ko'p martalik ochiq kalit.
- `x-iroha-operator-timestamp-ms`: kanonik imzolanmagan o'nlik Unix vaqt belgilari millisekundlarda.
- `x-iroha-operator-nonce`: 1 dan 256 gacha bosilishi mumkin bo'lgan ASCII bytlar, takrorlash oynasida o'sha kalit uchun yagona.
- `x-iroha-operator-signature`: qat'iy padded-base64 imzo fayzli yuk.

Sarlavha qiymatlari atrofdagi oq maydonni o'z ichiga olmaydi. Operator kalit belgilari:

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Yo'l, so'rov, jism, vaqt belgisi va nonce qoidalari ilova protokoli tomonidan ishlatiladigan bir xil kanonik qoidalardir. `[torii.operator_signatures]` kalitini ham qabul qilishi kerak: uni `allowed_public_keys` da ro'yxatdan o'tkazing yoki tugma kalitidan foydalanganida `allow_node_key` ni aniq faollashtiring. Replay-cache saturatsiyasi `503 Service Unavailable` bilan yopilmaydi.

To'g'ri so'rov imzosi har doim majburiy. `[torii.operator_auth].enabled = true`da har bir odatdagi operator yo'li ham haqiqiy `x-iroha-operator-session` talab qiladi; `require_mtls = true`da u qo'shimcha ravishda ishonchli kirishdan `x-forwarded-client-cert` talab qiladi. Ikkala omil ham so'rovni almashtirmaydi.

WebAuthn ro'yxatdan o'tish va kirish uchun ushbu to'rtta JSON oxirgi nuqtalardan foydalaning:

|usuli va oxirgi nuqtasi | Maqsad                                  |
| --------------------------------------------- | ---------------------------------------- |
|`POST /v1/operator/auth/registration/options` |WebAuthn ma'lumotlar ro'yxatidan o'tish boshlanadi |
|`POST /v1/operator/auth/registration/verify` |Sertifikatlarni tekshirish va saqlab qolish |
|`POST /v1/operator/auth/login/options` |WebAuthn autentifikatsiyasini boshlash |
|`POST /v1/operator/auth/login/verify` |Talabni tasdiqlash va sessiya oʻtkazish |

`torii.operator_auth.tokens` ni maxsus bootstrap qiymatlari bilan konfiguratsiya qiling. Har qanday ma'lumotnoma mavjud bo'lishdan oldin, birinchi ro'yxatdan o'tishni boshlash uchun `x-iroha-operator-token` sifatida yuboring. Ushbu token hech qachon odatdagi operator yo'lini ruxsat bermaydi va tinglovchi `x-api-token` qiymatlari bu oqim uchun hech qachon qayta ishlatilmaydi. Bir marta ma'lumotnoma mavjud bo'lganidan so'ng, boshqa ma'lumotnomani ro'yxatdan o'tkazish uchun autentifikatsiya qilingan seans talab etiladi. Login tasdiqlash sesiya belgisini har bir yangi aniq tarmoq operatori iltimos imzosi bilan birga yuboradi. Ma'lumotnomalar `<torii.data_dir>/operator_auth/operator_webauthn.json` ostida saqlanib qoladi.

ISO 20022 yo'nalishlari ikki mustaqil tekshiruvni amalga oshiradi. Talab dastlab ushbu operator ruxsatnomalari va imzo protokolini o'tkazishi kerak; ISO boshqaruvchisi keyinchalik quyida tasvirlangan aniq ishtirokchi yoki auditorlik rolini egallashi uchun bir xil kalitni talab qiladi.

### Reyestrning ko‘rinishi va Explorer kursorlari {#ledger-visibility-and-explorer-cursors}

Ilovaga mo‘ljallangan reyestr o‘qishlari yuqoridagi ixtiyoriy ilova hisobi chegarasidan foydalanadi. Imzolanmagan so‘rov faqat ochiq deb sozlangan ma’lumotlar makonlarini oladi. Yaroqli imzolangan so‘rov chaqiruvchining joriy UAID siga bog‘langan ma’lumotlar makonlarini, aniq `CanReadRestrictedDataspace { dataspace }` ruxsati nomlagan har bir cheklangan ma’lumotlar makonini yoki hisobda `CanReadAllLedgerData` bo‘lsa barcha marshrutlarni qo‘shadi.

Chaqiruvchining vakolatlariga mos keladigan yo'ldan foydalaning:

|usuli va oxirgi nuqtasi |Tasdiqlash va koʻrinishlilik |
| ------------------------------------- | --------------------------------------------------------------- |
| `POST /v1/transactions/query` | Ixtiyoriy kanonik hisob imzosi; chaqiruvchining ma’lumotlar makoni ko‘rinishi qo‘llanadi |
|`GET /v1/triggers/completed` |Operator imzo soʻraydi; nod-lokal toʻliqlash yozuvlarini oʻqiydi |

Ayni ko‘rinish obyekti hisob, domen, aktiv ta’rifi, aktiv, NFT, RWA, ega va Explorer o‘qishlarini filtrlaydi. Mavjud bo‘lmagan obyekt va chaqiruvchiga ko‘rinadigan marshrutlardan tashqaridagi obyekt ataylab farqlanmaydi. Yakunlangan tranzaksiya va ko‘rsatma tarixi faqat tranzaksiya uchun yozilgan marshrutning barcha qismlari ko‘ringanda ko‘rsatiladi. Shuning uchun bir nechta ma’lumotlar makonidagi tranzaksiya hatto bitta ishtirokchi qismi chaqiruvchi doirasidan tashqarida bo‘lsa ham yashiriladi; yetishmayotgan, eskirgan yoki noto‘g‘ri shakllangan marshrutlash kontekstini faqat global o‘quvchi ko‘ra oladi.

Olti butun dunyo tomonidan qo'llab-quvvatlanadigan Explorer kolleksiyalarida shaffof bo'lmagan kanonik base64url tugmachalar kursorlari ishlatiladi. Standart sahifa chegarasi 25, maksimal 100 va bitta sahifa eng ko'pida 512 nomzod tugmachasini tekshiradi. Har bir kursor o'zining to'plami, filtrlari, kanonik oxirgi kalit va chaqiruvchining ko'rinadigan yo'l-qoidasi bilan bog'liq, shuning uchun uni boshqa so'rovda yoki chaqiruvchining ko'rinishi o'zgarganidan keyin takrorlash mumkin emas.

Blok, tranzaksiya, so‘nggi tranzaksiya, ko‘rsatma va so‘nggi ko‘rsatma tarix kursorlari qo‘shimcha ravishda qayd etilgan oniy tasvir balandligi va blok xeshini mahkamlaydi. Javoblar umumiy sahifa konvertidan foydalanadi: `items` va skanerlash tugaganda `null` bo‘ladigan majburiy `next_cursor`. Oniy tasvir koordinatalari shaffof bo‘lmagan kursor ichida qoladi. Boshqa marshrut yoki filtrlar to‘plami uchun kursor, o‘zgargan ko‘rinish dayjesti yoki tugun endi tekshira olmaydigan oniy tasvir xavfsiz tarzda rad etiladi. Bloklovchi ishchi ishlayotgan paytda tarix skanerlash Torii ning so‘rovlarni qabul qilish ruxsati doirasida qoladi.

Explorer SSE oqimlari filtrlangan xulosalarni chiqaradi va reyestr ruxsatlari o‘zgarganda ko‘rinishni qayta hisoblaydi: qabul qilish paytida mavjud bo‘lgan kirish huquqining yo‘qolishi lentani yopadi, keyinroq olingan ma’lumotlar makoni ruxsatining bekor qilinishi esa keyingi chiqishni toraytiradi. `GET /v1/events/sse` kabi hodisa oqimlari o‘quvchi oqim kuzatgan biror ma’lumotlar makoni doirasini yo‘qotishi bilan tugaydi. Nativ `GET /v1/blocks/stream` marshruti boshqacha: u to‘liq imzolangan bloklarni chiqaradi, qo‘l siqish vaqtida `CanReadAllLedgerData` ni talab qiladi va bu ruxsat keyinchalik bekor qilinsa yopiladi. Ma’lumotlar makonlari doirasidagi Explorer uchun nativ oqimdan foydalanmang.

## ISO 20022 ko'prik {#iso-20022-bridge}

Torii ISO 20022 ko‘prigini har bir yig‘ilmada `/v1/iso20022/*` ostida ulaydi; u yuborishlarni faqat `torii.iso_bridge.enabled` o‘rnatilganda qabul qiladi. Ko‘prik ataylab cheklangan: u umumiy maqsadli ISO 20022 kliring shlyuzi emas, balki tanlangan to‘lov xabarlarini imzolangan Iroha o‘tkazmalariga aylantirish va ularning reyestrdagi holatini kuzatish uchun qo‘llab-quvvatlanadigan qism to‘plamidir.

So'rovlarni qabul qilishdan oldin uzoq muddatli lokal `torii.iso_bridge.store_dir` ni konfiguratsiya qiling. Konfiguratsiya maydoni faqat o'qish yoki tashxis uchun ishlatilishi mumkin bo'lgan nodni ishga tushirish imkoniyatiga ega: har bir autentifikatsiya qilingan ISO taqdimot direktoriyani talab qiladi va persistensiya yo'q bo'lganda yoki takrorlash takroriy yuborishni bloklash belgisi yoki boylik bilan yozilgan yozish muvaffaqiyatsiz tugasa, qayta tiklanishi mumkin bo'lgan `503 Service Unavailable` qaytaradi.

### Torii ISO 20022 Yakuniy nuqtalar {#torii-iso-20022-endpoints}

|usuli va oxirgi nuqtasi | Maqsad                                                                                            |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
|`POST /v1/iso20022/pacs008` |FI-to-FI mijoz kreditini o'tkazish va moslashtirilgan Iroha aktivni o'tkazish |
|`POST /v1/iso20022/pacs009` |FI dan FI ga PvP yoki qimmatli qog'ozlar bilan bog ' liq naqd pul mablag ' lari uchun ishlatilgan kredit o ' tkazmasini taqdim etish |
|`POST /v1/iso20022/pacs002` |Qarzdorga tegishli toʻlov holatini koʻrsatishni taqdim etish; hisob-kitob qilish uchun commit qilingan tranzaksiya dalillari kerak |
|`POST /v1/iso20022/pacs004` |Qarzdorga tegishli to ' lov deklaratsiyasini taqdim etish |
|`POST /v1/iso20022/camt056` |To ' lovni bekor qilish uchun tashabbuskorga tegishli talabnoma taqdim etish |
|`POST /v1/iso20022/sese023` |Qimmatli qogʻozlar bilan hisob-kitob qilish boʻyicha koʻrsatma taqdim etish |
|`POST /v1/iso20022/sese024` |Qarzdorning egalikidagi qimmatli qog ' ozlar bo ' yicha hisob-kitob holati xabarini taqdim etish |
|`POST /v1/iso20022/sese025` |Qarzdorning egalikidagi qimmatli qog ' ozlar bo ' yicha hisob-kitobining tasdiqlanishini taqdim etish |
|`POST /v1/iso20022/colr012` |Qimmatli qogʻozlarni almashtirish xabarini yuboring |
|`GET /v1/iso20022/messages/{msg_id}` |Bir xabar uchun kanonik koʻprik yozuvini oʻqing .|
|`GET /v1/iso20022/audit/messages` |O ' rnatilgan xabarlarni o ' rganing .|
|`GET /v1/iso20022/messages/{msg_id}/pacs002` |Joriy to'lov holatini `pacs.002` XML deb qaytarish. |
|`GET /v1/iso20022/messages/{msg_id}/pacs004` |Joriy to'lov deklaratsiyasini `pacs.004` XML sifatida qaytaring. |
|`GET /v1/iso20022/messages/{msg_id}/camt029` |Joriy bekor qilish rezolyutsiyasini `camt.029` XML deb berish. |
|`GET /v1/iso20022/messages/{msg_id}/sese024` |Joriy hisob-kitob holatini `sese.024` XML deb berish. |
|`GET /v1/iso20022/messages/{msg_id}/sese025` |Joriy hisob-kitob tasdiqnomasi `sese.025` XML sifatida berilsin. |

`pacs.008` taqdimotlarida xabar ID, banklararo hisob-kitob miqdori, valyuta, hisob-kitob sanasi, qarzdor va kreditor IBANs hamda qarzdor bilan kreditor BICs bo'lishi kerak. Referent ma'lumotlar sozlanganda, ko'prik ishlab chiqarilgan tranzaksiya konveyerga kirishdan oldin BIC, IBAN va ISO 4217 valyutalar o'tish joylarini tekshiradi.

`pacs.009` taqdimotlarida biznes xabarini ID, xabarning ta'rifini ID, yaratilish vaqti, banklararo hisob-kitob miqdori, valyuta, hisob-kitob sanasi ko'rsatilishi kerak. topshiriq beruvchi va topshiriq beruvchi vakil BICs, qarzdor va kreditor IBANs. Agar xabarda `Purp` mavjud bo'lsa, ko'prik hozirda faqat qimmatli qog'ozlar uchun moliyalashtirishni qabul qiladi: `Purp=SECU`.

`pacs.008` va `pacs.009` yuborish endpoint-lari XML ISO konvertlarini yoki ko'prik testlarida ishlatiladigan tekis maydon formatini qabul qiladi. Ixtiyoriy `SplmtryData` maydonlari maqsad Iroha reyestrini, manba va maqsad hisob IDs yoki manzillarini hamda aktiv ta'rifi ID-sini belgilashi mumkin. Javob `message_id`, `transaction_hash`, `status`, `pacs002_code` va aniqlangan reyestr/hisob/aktiv konteksti bilan `202 Accepted` bo'ladi.

### Ishtirokchilarning ruxsatnomasi va hayot davri egaligi {#participant-authorization-and-lifecycle-ownership}

Har bir qo'llab-quvvatlangan ko'prik ishtirokchi katalogini o'z ichiga oladi. Har bir ishtirokchi kirishida noyob ishtirokchi ID, bitta yoki bir nechta operatorning ommaviy kalitlari, bir yoki bir nechta moliyaviy identifikatorlar, ruxsat etilgan profil to'plami va `originator`, `counterparty` yoki ikkala roli mavjud. Operator kalitlari va moliyaviy identifikatorlar birdan ko'proq ishtirokchiga tegishli bo'lishi mumkin emas. `audit_admin_keys`-ni alohida konfiguratsiya qiling; auditorlik boshqaruvchisi kalitini ham ishtirokchi mutatsiya kaliti bo'lishi shart emas.

Hammasi ISO yo'nalishlarda operatorning yangi imzosi talab etiladi. `pacs.008`, `pacs.009`, `sese.023`, yoki `colr.012` taqdim etish, tasdiqlangan operator talabnoma boshliqida belgilangan ishtirokchiga tegishli bo'lishi kerak `From` moliyaviy identifikatsiya. `To` o'ziga xosligi konfiguratsiya qilingan ishtirokchi bilan aniqlanishi kerak `counterparty` Roli, va tanlangan profil har ikki tomon uchun ruxsat etiladi. ishtirokchi va operator kalitini qabul qilish hamda asl profil va o'rnatilgan imzo siyosati.

Hayot davri to'g'risidagi ruxsatnoma chaqiruvchi tomonidan tanlangan qiymatlardan ko'ra ushbu o'zgaruvchan rekorddan kelib chiqadi:

|Hayot davri xabarlari |Talab qilingan ishtirokchi |
| ---------------------------------------------- | -------------------------------------------------- |
|`pacs.002`, `pacs.004`, `sese.024`, `sese.025` |`counterparty` rolini o'z ichiga olgan asl nusxasi |
|`camt.056` |`originator` vazifasini egallagan asl nusxasi |

Asl profil va imzo siyosati butun davrda saqlanib qoladi hayot davri, shuning uchun qo'ng'iroq qiluvchi yangilanish uchun zaifroq profilni tanlash mumkin emas. A `pacs.002` hisob-kitobni ifodalaydigan kod (`ACSC`, `ACCP`, `SETT`, yoki `SETTLED`) asl yozuvni faqatgina Torii to'lovni tasdiqlagan.

Asosiy tomonlarning har biri o'z xabar yozuvini va yaratilgan outbox hujjatlarini o'qishi mumkin. Audit oxirgi nuqtasi faqat tasdiqlangan ishtirokchi muallif yoki qarzdor bo'lgan hujjatlarni qaytarib beradi. Ayrim ravishda konfiguratsiya qilingan auditorlik boshqaruvchisi global faqat o'qiladigan audit ko'rinishini oladi va xabarlarni yuborish yoki o'zgartirish mumkin emas.

### Qayta oʻynashning mustahkamligi va imzolangan chipta hujjatlari {#durable-replay-identity-and-signed-outbox-documents}

Torii o'qib bo'lmaydigan, katta bo'lgan, noto'g'ri shakllangan, xato nomlangan, ziddiyatli yoki ochiqchasiga mos kelmaydigan takroriy yuborishni bloklash belgisini ishga tushirishni bekor qiladi. Shuningdek, u ochiqchasiga mos kelmaydigan sxema versiyasiga ega bo'lgan boy rekord uchun abort qiladi, hozirgi konfiguratsiyadan mavjud bo'lmagan ishtirokchi, profil yoki imzo siyosati yoki yo'qolgan yoki mos kelmagan jonli takroriy yuborishni bloklash belgisi.

Boshqa boylikdagi rekordlarga zarar yetkazilishi boshqacha tarzda hal etiladi: o'qilmaydigan yoki katta fayllar, haqiqiy bo'lmagan JSON, haqiqiy bo'lmaydigan joriy sxemasi rekordlari, kanonik bo'lmagan fayl nomlari va ziddiyatli takrorlash identifikatsiyalari qayd qilinadi yoki qoldiriladi. O'qib bo'lmaydigan yoki haqiqiy bo'lmagan joriy versiya auditorlik indeksini saqlangan yozuvlardan qayta tiklanadi; faqat ochiqchasiga mos kelmaydigan auditorlik indeksining versiyasi ishga tushirishni bekor qiladi. Boshlang'ich protokollarni kuzatib boring va qayta tiklangan audit manifestini har bir buzilgan boylikdagi fayl nodning xizmat ko'rsatishiga to'sqinlik qilishiga yo'l qo'ymang.

Har bir saqlangan boy yozuv ishtirokchining o'zgaruvchan kelib chiqishini saqlaydi. alohida chidamli takroriy yuborishni bloklash belgisi xabarni ID, foydali yuk hashini, biznes xabarini ID va UETR to'liq deduplikatsiya qilish uchun saqlaydi TTL hatto boy yozuvlarning tafsilotlari kesilganidan keyin ham.

Torii lifecycle xabarini imzolash yoki qayta ishlashdan oldin takroriy qabul qilish davom etadi. U hech qachon muddati tugab bo'lmagan takroriy identifikatsiyalarni chiqarmaydi. Agar konfiguratsiyalangan quvvat to'liq himoyalangan yozuvlar yoki muddati tugamagan takrorlash identifikatsiyalari bilan egallab olingan bo'lsa, taqdimotlarni hayot davri yoki buxgalteriya holati o'zgartirmasdan qayta tiklanishi mumkin `503 Service Unavailable` oladi.

Har bir hosil boʻlgan `pacs.002`, `pacs.004`, `camt.029`, `sese.024`, yoki `sese.025` hujjatni quyidagicha qaytarish `application/xml` javoblarning quyidagi boshliqlari bilan:

|Sarlavha |Maʼnosi |
| ------------------------------ | ----------------------------------------------------- |
|`X-Iroha-Iso-Signature-Domain` |Doimo `iroha.iso20022.outbound.v2` |
|`X-Iroha-Iso-Signer` |Konfiguratsiya qilingan koʻprik imzochisi uchun kanonik ommaviy kalit |
|`X-Iroha-Iso-Signature` |Domen bo ' yicha ajratilgan XML bytlar ustida Base64 imzosi |

Imzoni `iroha.iso20022.outbound.v2` UTF-8 bayt ketma-ketligi, bitta nol bayt va aynan javob tanasi ustidan tekshiring. Tekshirishdan oldin XML-ni qayta formatlamang yoki normallashtirmang.

### Qo‘shimcha tahlilchi va xaritalash yordami {#additional-parser-and-mapping-support}

IVM ISO yordamchisi quyidagi xabarlarni ham tekshiradi va materiallashtiradi. Ular uchun tasdiqlash, hisob-kitob xaritalash yoki keyingi oqim bo'yicha maxsus Torii yo'nalishlari yo'q.

|Xabarlar oilasi |Joriy qoʻllab-quvvatlash |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
|`head.001` | Ishlab chiqarish uchun arizalar boshliqini tasdiqlash ISO zarflar, shu jumladan: `BizMsgIdr`, `MsgDefIdr`, yaratilish vaqti va ixtiyoriy jo'natgich / qabul qiluvchi BIC maydonlar |
|`pacs.007`, `pacs.028`, `pacs.029` |To'lovni qaytarish, status so'rovi va tekshiruvni hal qilish/statusni tahlil qilish |
|`pain.001`, `pain.002` |Mijozning toʻlovni boshlash va toʻlov holati hisobotini tasdiqlash |
|`camt.052`, `camt.053`, `camt.054` |Hisobot hisoboti, ma'lumotlar va bildirishlarni tasdiqlash |

## Kaigi Uchrashuvlar {#kaigi-sessions}

Kaigi SORA Nexus-da pulli real-time audio/video room-larni taqdim etadi. Application barcha conference state-ni off-chain saqlash o'rniga reyestr-backed session creation, roster change, relay manifest, encrypted signaling va usage metering talab qilganda undan foydalaning.

Ruxsatnomaga qarab hayot davri quyidagicha:

- `CreateKaigi`: domen ostida qo'ng'iroqni yaratish va uning siyosati, jadvali, metadatalari va ixtiyoriy relay manifestini saqlash.
- `JoinKaigi`: qo'ng'iroqlar ro'yxatini yangilash. `zk-roster-v1` rejimida ishtirokchi hisob raqami IDs o'rniga, ommaviy qo'ngʻiroq ko'rinishida majburiyat va bekor qiluvchi raqamlar aniqlanadi.
- `LeaveKaigi`: ishtirokchini chiqarish. `zk-roster-v1` rejimida ishtirokchi o‘z chiqishini isbotlaydi, bu uning ro‘yxatdagi majburiyatini olib tashlaydi va nullifikatorni qayd etadi.
- `RecordKaigiUsage`: o'lchash muddati va gaz to'plamlarini qo'shish.
- `EndKaigi`: majlisni yakunlab, oxirgi vaqt belgilarini yozib oling.

Torii quyidagi ilovaga ko'ra o'qishni ochadi:

|Yo ' nalish |Tasdiqlash | Maqsad                                    |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
|`/v1/kaigi/calls/{call_id}` |ommaviy |joriy qoʻngʻiroq yozuvi |
|`/v1/kaigi/calls/{call_id}/participation` |Kanonik aniq tarmoq hisobi so‘rovi |imzolagan chaqiruvchining o‘z ishtirok holati |
|`/v1/kaigi/calls/{call_id}/signals` |Kanonik toʻgʻri tarmoq hisobini talab qilish |sahifalar bilan bogʻlangan signallash metadatalari |
|`/v1/kaigi/calls/{call_id}/events` |Kanonik toʻgʻri tarmoq hisobini talab qilish |hayot davri oqimini chaqiring |
|`/v1/kaigi/relays` |ro ' yxatga olingan operatorning iltimosi |relay qisqartmasi |
|`/v1/kaigi/relays/{relay_id}` |ro ' yxatga olingan operatorning iltimosi |bir relayning ro'yxatdan o'tishi va sog'liqni saqlash tafsilotlari |
|`/v1/kaigi/relays/health` |ro ' yxatga olingan operatorning iltimosi |agregat relay sogʻligʻi |
|`/v1/kaigi/relays/events` |Kanonik toʻgʻri tarmoq hisobini talab qilish |Relay roʻyxatdan oʻtish va sogʻliqni saqlash tadbirlari oqimi |

Ilova API yoqilgan bo‘lishi kerak. To‘rtta qo‘ng‘iroq marshruti `/openapi.json` da yo‘q: qo‘ng‘iroq yozuvi, ishtirok va signallar marshrutlari faqat yaratilgan SDKs uchun ochiq, qo‘ng‘iroq hodisalari oqimi esa umuman proyeksiyalanmaydi.

Rele xulosasi va sog‘liq marshrutlari faqat o‘qish uchun bo‘lsa ham operator interfeyslaridir; imzolanmagan `curl` so‘rovi mavjudlikni tekshirish uchun yaroqli sinov emas. Sessiya holati `KaigiRosterSummary`, `KaigiRelayManifestUpdated`, `KaigiRelayHealthUpdated` va `KaigiUsageSummary` kabi Kaigi domen hodisalarida ham aks etadi.

### CLI Tut sinovlari {#cli-smoke-test}

Boshlaning `iroha app kaigi` CLI agar siz tekshirishni istasangiz Torii oxirgi nuqta qabul qiladi Kaigi birlashtirishdan oldin amalga oshirilgan UI. Tez ishga tushirish qo'mondoni konfiguratsiya qilingan tugma nuqtaga qarshi xona yaratadi va uning qo'ng'iroq identifikatorini bosib chiqaradi va metadatalarni birlashtiradi:

```bash
iroha app kaigi quickstart \
  --domain kaigi.universal \
  --summary-out kaigi-summary.json
```

Skriptli oqimlar uchun xonaning hayot davrini aniq boshqarish:

```bash
iroha app kaigi create \
  --domain kaigi.universal \
  --call-name daily \
  --host <i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha app kaigi join \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi leave \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi record-usage \
  --domain kaigi.universal \
  --call-name daily \
  --duration-ms 120000 \
  --billed-gas 1500

iroha app kaigi end --domain kaigi.universal --call-name daily
```

Foydalanish `--room-policy public` relaylar tomoshabinlar uchun chiptalarsiz ko'rsatilishi mumkin bo'lgan xonalar uchun yoki `--room-policy authenticated` Chiqishlar tomoshabinni tasdiqlashi kerak bo'lganda. `--privacy-mode zk-roster-v1` faqat tarmoqning Kaigi ro'yxat va foydalanishni tekshirish kalitlari konfiguratsiya qilingan; boshqacha tarzda qo'shiqlar, varaqlar; va shaxsiy foydalanish yozuvlari deterministik tekshiruvda muvaffaqiyatsiz tugadi.

### JavaScript Integratsiya {#javascript-integration}

Joriy [Iroha JavaScript namoyishi](https://github.com/soramitsu/iroha-demo-javascript) shaffof, tasdiqlangan bir-bir uchrashuv profilini amalga oshiradi. Bu protokolning `zk-roster-v1` dalil oqimini oshkor qilmaydi. Uning rendereri WebRTC takliflari va javoblarini yaratadi, imtiyozli ko'prik esa mahalliy [`@iroha/iroha-js`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/javascript/iroha_js) checkoutdan foydalanib, sozlash, imzolash, taqdim etish va yakunlangan Kaigi bitimlarni kutish uchun foydalanadi. .

Koʻring [Oʻrnatilgan Kaigi a JavaScript Ilova](/uz/guide/tutorials/kaigi.md) to'g'ri yo'nalish tasdiqlanishi, taklif shakli, ko'prik chegaralari va joriy demo sinov buyruqlari uchun.

## Holat va metrikalar {#status-and-metrics}

Status va oʻlchovlar oxirgi nuqtalari dastlabki ish stoli boʻladi:

- `/status` yuqori darajadagi tugunlar, bloklar, navbat va konsensus maydonlarini ochadi
- `/metrics` Prometheus hisoblagichlari, o'lchovchilari va histogrammalarini aniqlaydi.

SORA Nexus marshrutlashi majburiy. Holat chiqishi sozlangan ma’lumotlar makonlari va yo‘laklarni o‘z ichiga oladi; ularning kataloglari va commit qilingan marshrutlash holati ko‘rsatiladigan topologiyani belgilaydi.

## JSON va Norito {#json-vs-norito}

`/status` va `/v1/sumeragi/status` kabi ikkala ko‘rinishni taqdim etadigan oxirgi nuqtalar so‘rovda `Accept` sarlavhasi bo‘lmasa yoki faqat noldan farqli sifatli `*/*` yoki `application/*` diapazonlari bo‘lsa, JSON da javob beradi. Norito ni aniq so‘rang:

```http
Accept: application/x-norito
```

Faqat bitta ko‘rinishni hosil qiladigan oxirgi nuqta uni istisno qiladigan `Accept` qiymatini `406` bilan rad etadi. Oxirgi nuqta tiplashtirilgan Norito ni bevosita qabul qilsa, so‘rov kontent turi sifatida `application/x-norito` dan foydalaning. Uzatish tafsilotlari uchun [Norito](/uz/reference/norito.md#torii-and-norito-rpc) ga qarang.

## Telemetriya profillari {#telemetry-profiles}

Endpoint ko‘rinishi tugun sozlamasining ildiz darajasidagi `telemetry_profile` qiymatiga bog‘liq. Joriy sozlama profilning beshta darajasini beradi:

|Profil |`/status` |`/metrics` |Ishlab chiquvchilar yoʻllari |
| ----------- | --------- | ---------- | ---------------- |
|`disabled` |yoʻq |yoʻq |yoʻq |
|`operator` |Ha , shunday .|yoʻq |yoʻq |
|`extended` |Ha , shunday .|Ha , shunday .|yoʻq |
|`developer` |Ha , shunday .|yoʻq |Ha , shunday .|
|`full` |Ha , shunday .|Ha , shunday .|Ha , shunday .|

## CLI Qisqa yo'nalishlar {#cli-shortcuts}

`iroha` CLI allaqachon ushbu oxirgi nuqtalarning ko'pini o'z ichiga oladi:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  ops sumeragi params
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

## Yuqori yo'nalishdagi referentlar {#upstream-references}

- [README API va kuzatuvchanlik ko'rib chiqishi](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/README.md)
- [ISO 20022 ko'priklarni amalga oshirish](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii/src/iso20022_bridge.rs)
- [Ishlab chiqarish va o'lchovlar](/uz/guide/advanced/metrics.md)
