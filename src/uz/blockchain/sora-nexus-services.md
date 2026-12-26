---
translation_locale: uz
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# SORA Nexus xizmatlari {#sora-nexus-services}

SORA Nexus Iroha 3 atrofiga ilovalarga mo‘ljallangan xizmat qatlamlarini qo‘shadi. Bu xizmatlar alohida reyestrlar emas. Ular Iroha global holatiga, Norito manifestlariga, boshqaruv yozuvlariga va Torii marshrutlari oilalariga tayanadi.

Mavjudlik tugun yig‘masiga va tarmoq profiliga bog‘liq. Maqsadli tugunda generatsiya qilingan ilova API marshrutlarini aniqlash uchun [`/openapi.json`](/uz/reference/torii-endpoints.md#app-and-sora-route-families) dan foydalaning. Ommaviy mahalliy SoraFS CID va well-known marshrutlari bu generatsiya qilingan hujjatdan tashqarida ulanadi, shuning uchun joylashtirishni tekshirayotganda ularni bevosita sinab ko‘ring.

## Komponentlar xaritasi {#component-map}

| Komponent | Vazifasi | Asosiy interfeyslar |
| --- | --- | --- |
| [Soracloud](#soracloud) | Ilovalarni joylashtirish, joylashtirilgan xizmatlar va xizmatlar hayot siklini boshqarish. | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | Jonli HTTP qatlami kerak bo‘lgan Soracloud xizmat tahrirlari uchun joylashtirilgan HTTP bajarish muhiti. | Soracloud bajarish muhiti konfiguratsiyasi, xost imkoniyatlari e’lonlari, replikalarning bajarilish holati |
| [SoraNet](#soranet) | Doimiy saqlashga biriktirilgan (pin qilingan) ochiq SoraFS kontentini uch bosqich orqali o‘qish va bitta chiqish uzatuvchisiga ega pullik VPN. | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [Ma’lumotlar mavjudligi (DA)](#data-availability-da) | Nexus yo‘laklari, SoraFS manifestlari va isbot jarayonlari murojaat qiladigan foydali yuklar uchun kommitmentlar va pin niyatlari. | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | Manifestlar, CAR foydali yuklari, pin qilingan kontent, shlyuz orqali yuklab olish va qayta olish mumkinligi isbotlari uchun mazmun bo‘yicha manzillanadigan ombor. | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | SORA muhitida joylashtirilgan xizmatlar va kontent uchun deterministik nomlash va nom aniqlovchilar tasdiqnomasi. | `/v1/soradns/*`, `/soradns/*`, nom aniqlovchilar katalogi hodisalari |
| [Kontentni joylashtirish](#content-hosting) | Reyestrda saqlanadigan va Torii taqdim etadigan kichik statik to‘plamlar. | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | Qo‘ng‘iroqlarning reyestr yozuvlari: a’zolik, foydalanish va to‘lov. | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | Jonli efirning DA orqali e’lon qilinadigan imzolangan segmentlari. | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | Alohida reyestrga emas, o‘rnatilgan eskrou yozuvlariga tayanadigan, ilova darajasidagi fiat va aktiv hisob-kitobi. | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`, Kotodama tilining o‘rnatilgan `escrow_*` funksiyalari |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## Odatiy jarayonlar {#common-flows}

### Xostingdagi bo‘lingan ilova {#hosted-split-application}

Bir nechta qatlamdan foydalanadigan odatiy ilova barcha qismlarni birgalikda ishlatadi:

<FlowScene name="hostedApp">

1. Brauzer SoraDNS orqali ro‘yxatdan o‘tgan ochiq xostni, masalan `<app>.sora` ni ochadi.
2. Statik frontend fayllari paketlab, pin qilib qo‘yilgan SoraFS omboridan keladi.
3. Soracloud `/api/v1/search` ni Inrou HTTP xizmatiga yo‘naltiradi.
4. Soracloud `/api/auth` va `/api/v1/user` ni deterministik IVM ishlovchilariga yo‘naltiradi.

</FlowScene>

| Yo‘l | Ta’minlovchi qatlam | Sababi |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | SoraFS statik kontenti | Qayta hosil qilinadigan kontent ildizi va shlyuzda keshlash |
| `/assets/*` | SoraFS statik kontenti | Mazmuni bo‘yicha manzillanadigan fayllar va manifest isbotlari |
| `/api/auth*` | Soracloud IVM | Takrorlash hujumidan himoyalangan autentifikatsiya va hamyon tasdiqlash so‘rovlari holati |
| `/api/v1/user*` | Soracloud IVM | Boshqaruvga daxldor holat o‘zgarishlari |
| `/api/v1/search*` | Soracloud Inrou | O‘z keshi yoki indeksiga ega jonli HTTP xizmati |

### Kontentni nashr qilish {#content-publication}

SoraFS orqali e’lon qilish biror nom kontentga ishora qilishidan oldin saqlash va yakuniylikni ta’minlaydi:

<FlowScene name="sorafsPublish">

1. Nashr etuvchi kontentni va uning manifestini paketlaydi.
2. Nashr etuvchi pullik pinni ro‘yxatdan o‘tkazadi, reyestr esa provayderlarni tayinlaydi.
3. Nashr etuvchi bo‘laklarni tayinlangan provayderlarga yuklaydi.
4. Har bir provayder to‘liq foydali yukni tekshiradi va uning yakunlanganini yozib qo‘yadi.
5. Nashr etuvchi kontentni qayta o‘qiydi va har bir dayjestni tekshiradi.

</FlowScene>

To‘liq tartib quyidagicha:

1. Foydali yukni deterministik CAR, bo‘laklash rejasi va Norito manifestiga joylang.
2. To‘lovli pinni ro‘yxatdan o‘tkazing va uning yakunlangan provayder tayinlovini sozlangan tarmoq uchun mustaqil ishonchli nazorat nuqtasiga nisbatan tekshiring.
3. Autentifikatsiyalangan manba bo‘laklarini tayinlangan provayderlarga yuklang. Har bir provayder to‘liq foydali yukni tekshiradi va o‘zining nativ bajarilganlik yozuvini yuboradi.
4. Har bir tayinlangan provayder uchun yakunlangan bajarilishni tekshiring, so‘ngra joylangan har bir faylni qayta o‘qib, uning dayjesti va uzunligini tekshiring.
5. Maqsadli profil talab qiladigan qo‘shimcha DA dalillarini qayd eting va tekshirilgan kontentni SoraDNS nomiga yoki Soracloud statik frontend marshrutiga bog‘lang.

## Aitai xizmati {#aitai}

Aitai — SORA ilovalarining savdo maydonchasi uslubidagi hisob-kitob yo‘nalishi: xaridor va sotuvchi zanjirdan tashqari to‘lovni kelishadi, Iroha esa zanjirdagi aktiv saqlovini boshqaradi. Sonli aktivlarni saqlashning yangi jarayonlarida u shartnomaga tegishli eskrou hisobi o‘rniga o‘rnatilgan eskrou ko‘rsatmalari oilasidan foydalanishi kerak.

O‘rnatilgan eskrou aktivlarni reyestrning o‘zida saqlaydi. Sotuvchi `OpenAssetEscrow` bilan taklif ochadi, xaridor uni `AcceptAssetEscrow` bilan qabul qiladi va zanjirdan tashqari to‘lovni `MarkEscrowPaymentSent` bilan belgilaydi, sotuvchi esa `ReleaseAssetEscrow` bilan aktivni bo‘shatadi yoki to‘lov belgilanmasidan oldin bekor qiladi. Xaridor va sotuvchi kelisha olmasa, istalgan tomon nizo ochishi mumkin va `CanResolveEscrowDispute` ruxsatiga ega hal qiluvchi qulflangan summani bo‘lib berishi mumkin.

To‘liq hayot sikli, umumiy aktiv qulflari, anonim eskrou, so‘rovlar, hodisalar va Rust misollari uchun [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md) sahifasiga qarang.

| Aitai interfeysi | Nima uchun ishlatiladi |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow` | Ochiq sonli aktiv takliflari, jumladan, XOR bilan ifodalangan hisob-kitob jarayonlari. |
| `OpenAnonymousAssetEscrow`, `AcceptAnonymousAssetEscrow`, `MarkAnonymousEscrowPaymentSent`, `ReleaseAnonymousAssetEscrow`, `CancelAnonymousAssetEscrow` | Himoyalangan takliflar mablag‘ kiritish va yakunlovchi harakatlar uchun biriktirilgan isbotlardan foydalanadi. |
| `OpenEscrowDispute`, `ResolveEscrowDispute`, `OpenAnonymousEscrowDispute`, `ResolveAnonymousEscrowDispute` | Nizoni ochish va sud uslubida hal qilish. |
| `FindAssetEscrowById`, `FindAssetEscrowsBySeller`, `FindAssetEscrowsByBuyer`, `FindAssetEscrowsByStatus` | Ilovaning holat sahifalari, solishtirish vazifalari va yordam xizmati vositalari. |
| `EscrowEventFilter` | Ochiq eskrou hodisalariga eskrou identifikatori, sotuvchi, xaridor, holat yoki hodisa turi bo‘yicha jonli obuna. |
| Kotodama `escrow_open_offer`, `escrow_accept`, `escrow_mark_payment_sent`, `escrow_release`, `escrow_cancel`, `escrow_open_dispute`, `escrow_resolve_dispute` | V1 eskrou tizim chaqiruvlariga tayanadigan Kotodama shartnoma chaqiruvlari. |

Ommaviy Taira yoki Minamoto tarmog‘idan foydalanganda zanjirdan tashqari to‘lov tizimiga hamda har qanday yordam yoki sud jarayoniga ilova siyosati sifatida qarang. Iroha saqlov holati, hayot sikli hodisalari, dalil xeshlari va aktivning yakuniy harakatini qayd etadi; fiat hisob-kitobini o‘zi tekshirmaydi.

## Maqsadli tugunni tekshirish {#check-a-target-node}

Bu sahifadagi misollardan foydalanishdan oldin maqsadli tugunda tegishli marshrutlar oilasi mavjudligiga ishonch hosil qiling:

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` — kanonik OpenAPI so‘nggi nuqtasi. Marshrutlarning aniq mavjudligi yig‘ish funksiyalari va tarmoq konfiguratsiyasiga bog‘liq. Hujjatda ommaviy mahalliy SoraFS CID va well-known marshrutlari sanab o‘tilmaydi; bu so‘nggi nuqtalarni quyida tasvirlanganidek bevosita tekshiring.

### Taira tarmog‘ida faqat o‘qiydigan tezkor tekshiruvlar {#taira-read-only-smoke-checks}

Ommaviy Taira so‘nggi nuqtasi o‘qish tekshiruvlari uchun foydali, lekin undan holatni o‘zgartiradigan misollar uchun faqat vakolatli hisobdan ishlayotgan va ommaviy sinov tarmog‘i holatini ataylab o‘zgartirmoqchi bo‘lsangiz foydalaning.

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira muayyan joylashtirishga xos, OpenAPI yo‘llar xaritasida ko‘rsatilmagan boshqarish qatlami marshrutlarini ham taqdim etishi mumkin. `/openapi.json` ni undagi marshrutlarning generatsiya qilingan spetsifikatsiyasi deb biling, so‘ngra muayyan joylashtirishga xos va ommaviy mahalliy SoraFS marshrutlarini mavjud deb hujjatlashtirishdan oldin bevosita tekshiring.

## Soracloud {#soracloud}

Soracloud — SORA ilovalarini boshqarish qatlami. U joylashtirish to‘plamlarini, xizmat tahrirlarini, marshrutlashni, bosqichma-bosqich chiqarish holatini, asosiy manba hisoblanadigan konfiguratsiya yozuvlarini, shifrlangan xizmat sirlarini, modellar registri yozuvlarini va bajarish kvitansiyalarini kuzatib boradi.

Soracloud ikkita bajarish qatlamidan foydalanadi:

| Bajarish qatlami | Bajarish muhiti | Nima uchun ishlatiladi |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | Autentifikatsiya, xazina holati, sertifikatlangan o‘qishlar, tartiblangan pochta qutisi ishlovchilari, boshqaruvga daxldor o‘zgarishlar |
| `HttpService` | `Inrou` | Jonli HTTP API hamda kesh yoki indeksga tayanadigan xizmatlar |

Boshqarish qatlami asosiy ishonchli manbadir. Joylashtirish, yangilash, ortga qaytarish, konfiguratsiya, sirlar, model va holat buyruqlari Torii orqali yuboriladi va yakunlangan global holatni o‘qiydi; ular CLI ichidagi alohida mahalliy nusxaga tayanmaydi. Ommaviy marshrutlash eng uzun prefiksga asoslanadi, shuning uchun ro‘yxatdan o‘tgan bitta xost trafikni joylashtirilgan HTTP marshrutlari va deterministik API marshrutlari o‘rtasida bo‘lishi mumkin.

Soracloud agentlar, modellar, o‘qitish vazifalari va Hugging Face ijaralari uchun ham reyestr yozuvlarini yuritadi (`iroha soracloud agent`, `model` va `hf`). Bu buyruqlar yozuvlar, artefaktlar va ijaralarni boshqaradi. Soracloud yuklangan modelda yoki ijaraga olingan Hugging Face modelida inferensni bajarmaydi.

### Bo‘lingan ilova shablonini yaratish {#scaffold-a-split-app}

Bo‘lingan ilova shabloni statik frontend hamda bitta joylashtirilgan jonli API va bitta deterministik xazina/API xizmatini yaratadi:

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` marshrutlar taqsimotini, quyi xizmatlar manifestlarini, ish maydoni skriptlarining yo‘llarini va frontendni e’lon qilishning kutilayotgan rejimini chiqaradi. `doctor` Torii ishtirokisiz avval relizning mahalliy talablarga mosligini tekshiradi.

### Ilovani joylashtirish va holatini ko‘rish {#deploy-and-inspect-app-state}

Relizning har bir qayta urinishi uchun kelajakdagi bitta SoraFS saqlash epoxasidan qayta foydalaning. Bo‘lingan ilova shablonida Inrou xizmati bo‘lgani uchun onlayn o‘zgartirishdan oldin aynan uning artefaktini tanlangan oflayn provayder omborlarida yaroqlilikka tekshiring:

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Joylashtirish siyosati talab qiladigan har bir provayder ombori uchun `--inrou-preseed-target` ni takrorlang. `release` manifestlarni yig‘adi va sinxronlaydi, ilova diagnostikasini ishga tushiradi, ilova infratuzilmasini o‘zgartiradigan bitta kanonik amalni yuboradi, asosiy manbadagi holatni solishtirib moslashtiradi va e’lon qilingan ishlab turgan manzillarni tekshiradi. Inrou artefaktlariga ega ilovaga yo oldindan yuklash kvitansiyasi, yo har bir rejalashtirilgan xost uchun `--inrou-host-receipt` bilan beriladigan bittadan imzolangan validator kvitansiyasi kerak.

Allaqachon joylashtirilgan xizmat uchun shu xizmat doirasidagi buyruqlardan foydalaning:

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### Konfiguratsiya va maxfiy materiallar {#config-and-secret-material}

Soracloud konfiguratsiyasi va sir yozuvlari ishonchli joylashtirish holatining bir qismidir. Kerakli konfiguratsiya yoki sir bog‘lanishlari yo‘q bo‘lsa yoki faol manifestlarga mos kelmasa, joylashtirish, yangilash va ortga qaytarish xavfsiz tomonga og‘ib rad etiladi.

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Profilingiz talab qiladigan hisobga kirish ma’lumotlari bayroqlarini aniq bilish uchun CLI yordamidan foydalaning:

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou xizmati {#inrou}

Inrou — Soracloud foydalanadigan, xizmatlarni joylashtirish uchun HTTP bajarish muhiti. Ichiga Soracloud bajarish muhiti o‘rnatilgan Iroha tuguni qabul qilingan Soracloud holatini mahalliy tayyorlash rejasiga aylantiradi, o‘ziga tayinlangan xizmat replikalarini loopback xizmatlari sifatida ishga tushiradi va replikalarning bajarilish holatini asosiy modelga qaytarib xabar qiladi. Joylashtirish standart holatda o‘chirilgan. Operator uni mehmon virtual mashinalarni ishga tushira oladigan xostda `[soracloud_runtime.inrou] enabled = true` bilan yoqadi.

Qidiruv API va keshga tayanadigan ishlov beruvchilar kabi jonli HTTP interfeysi kerak bo‘lgan ish yuklari uchun Inrou muhitidan foydalaning. Replika so‘rovlarga javob beradi, lekin tashqariga tarmoq ulanishlarini ocha olmaydi, shuning uchun boshqa saytlardan ma’lumot yig‘a olmaydi. `text/event-stream` javobi faqat replika so‘rovni qabul qilgan tugunning o‘zida ishlayotganda ishlaydi. Istalgan tugun orqali ishlashi kerak bo‘lgan ilova buning o‘rniga davriy so‘rov yuborishi kerak.

### Bajarish muhiti talablari {#runtime-requirements}

- Konteyner manifestidagi bajarish muhiti `Inrou` bo‘lishi shart.
- Xizmat manifestidagi bajarish qatlami `HttpService` bo‘lishi shart.
- `HttpService + Inrou` uchun `/` ga ulangan aynan bitta `PersistentRootLeaseVolume` kerak.
- Xizmat 32 tagacha ma’lumotlar tomini qo‘shishi mumkin. Har biri `/var/lib/soracloud/volumes/<volume_name>` ga ulanadi va nomi ko‘pi bilan 15 bayt bo‘ladi.
- Har bir tom bitta replikaga tegishli. Replikalarning umumiy diski yo‘q, shuning uchun barcha replikalarga kerak bo‘lgan holatni deterministik xizmatda saqlang.
- Xizmatda bittadan to‘rttagacha replika bo‘ladi va har bir replikaga o‘z xosti kerak.
- Ishlab chiqarish muhitidagi joylashtirish tugunlari faqat proksi sifatida ishlamasdan, haqiqiy Inrou sig‘imini e’lon qilishi kerak.

### Manifest parchasi {#manifest-fragment}

Quyidagi misol ikki manifestning tuzilishini ko‘rsatadi. Bu to‘liq joylashtirish to‘plami emas, balki parcha. `guest_images` uchun kamida bitta ko‘rsatmalar arxitekturasi kerak. `published_artifact` e’lon qilish bosqichi obrazning manifest dayjesti va kontent identifikatorini to‘ldirmaguncha `null` bo‘lib qoladi.

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

Bajarish vaqtida har bir ulangan ijara tomi uning nomidan hosil qilingan muhit o‘zgaruvchilari orqali taqdim etiladi:

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet — mijoz va xizmat o‘rtasida turadigan uzatuvchilar tarmog‘i. Undan ikki maqsadda foydalaniladi: ochiq SoraFS kontentini maxfiy o‘qish va pullik VPN. Ikkalasi ham implementatsiya qilingan, lekin yopiq. QUIC transporti reliz uchun tasdiqlanmaguncha mijoz ham, uzatuvchi ham ulanish ochishni rad etadi va bevosita ulanishga o‘tadigan zaxira yo‘l yo‘q.

### Maxfiy o‘qish {#private-reads}

Maxfiy o‘qish pin qilingan ochiq SoraFS obyektini kirish, oraliq va chiqish uzatuvchilari orqali oladi. Kirish uzatuvchisi kim o‘qiyotganini, chiqish uzatuvchisi esa nima o‘qilayotganini ko‘radi. Hech bir uzatuvchi yolg‘iz o‘zi ikkalasini ko‘rmaydi. Uchala uzatuvchi birgalikda yoki ikkala uchdagi vaqt va hajmni solishtiradigan kuzatuvchi baribir o‘quvchini kontent bilan bog‘lashi mumkin. SoraNet trafik tahliliga qarshi kafolat bermaydi.

Reyestr joriy uzatuvchilar katalogiga kommitmentni `soranet_directory_v1` maxsus parametrida saqlaydi. Mijoz katalogni shu parametrning yakunlangan blokdagi isboti bilan solishtiradi, so‘ng qo‘riqchi deb ataladigan kirish uzatuvchilarining kichik to‘plamini 30 kun saqlaydi. Standart holatda u ikkita qo‘riqchidan foydalanadi.

CLI uchta qadamdan iborat:

| Buyruq | Nima qiladi |
| --- | --- |
| `iroha app sorafs private-read evidence` | Katalog va uning yakuniylik isbotini olish |
| `iroha app sorafs private-read update` | Shu dalilni tekshirish va mahalliy katalog arxivini yangilash |
| `iroha app sorafs private-read fetch` | Bitta obyektni uzatuvchilar orqali o‘qish |

`fetch` ishonchli manifest dayjesti va bo‘laklar rejasini qabul qiladi. U manifest uchun va har bir bo‘laklar guruhi uchun yangi aloqa yo‘lidan foydalanadi, har bir uzatuvchi bilan autentifikatsiyalangan gibrid qo‘l siqishuvini bajaradi va olingan baytlarni tekshiradi. Obyekt hajmi 64 MiB gacha bo‘lishi mumkin. Rust ilovalari `sorafs_orchestrator` kreytidan foydalanishi mumkin.

CLI yoki SDK orqali bevosita SoraFS shlyuziga qilingan chaqiruvlar `soranet-strict` va `upload-pq-only` siyosatlarini tarmoqqa chiqishdan oldin rad etadi. `RoutePlan` faqat nomzod uzatuvchilarni aniqlaydi.

### Pullik VPN {#paid-vpn}

Pullik VPN mijozning IP trafigini bitta uzatuvchi orqali ommaviy internetga olib chiqadi. O‘sha uzatuvchi chiqish nuqtasidir. Uning operatori har bir manzilni ko‘radi va uni mijozning tarmoq manzili hamda to‘lov bilan bog‘lay oladi, shuning uchun VPN trafikni faqat chiqish nuqtasigacha bo‘lgan tarmoqlardan yashiradi.

1. Mijoz ochiq shartlarni `GET /v1/vpn/profile` orqali o‘qiydi va `POST /v1/vpn/quotes` bilan narx so‘raydi.
2. To‘lovchi ijara uchun XOR tokenlarini `OpenVpnLeaseEscrow` bilan qulflaydi.
3. `POST /v1/vpn/sessions` uzatuvchi uchun chipta qaytaradi.
4. Mijoz ishlatgan hajmi uchun vaucherlarni imzolaydi.
5. Operator ishlatilgan summani olish va qolganini qaytarish uchun `SettleVpnLease` ni yuboradi. Agar operator qo‘shimcha muddat (standart holatda 15 daqiqa) ichida hisob-kitob qilmasa, har kim butun komissiyani to‘lovchiga qaytarish uchun `RefundExpiredVpnLease` ni yuborishi mumkin.

Reyestr kim qaysi operatorga, qachon va qancha to‘laganini hamda jami baytlar va xizmat vaqtini ko‘rsatadi. O‘z validator tarmog‘ingizni himoya qiladigan VPN haqida [Virtual xususiy tarmoqlar](/uz/guide/security/vpn.md) sahifasida o‘qing.

### Uzatish mukofotlari tekshiruvchilari ro‘yxati {#relay-incentive-verifier-roster}

Uzatuvchilarni rag‘batlantirish ma’lumotlarini qabul qilish shubha bo‘lsa, xavfsiz tomonga og‘ib rad etadi. `incentives.enable` rost bo‘lganda `incentives.trusted_verifier_ids` da kamida bitta kanonik hisob identifikatori bo‘lishi shart. Rag‘batlantirish o‘chirilgan paytda ham ro‘yxatdagi yozuvlar soni 64 tadan oshmasligi shart. Bajarish muhiti uni deterministik tartiblangan to‘plam sifatida saqlaydi va uzatuvchi ishga tushayotganda ro‘yxat tuzilishi noto‘g‘ri bo‘lsa, uni rad etadi.

Har bir `RelayBandwidthProofV1` kadr va xotira ajratish uchun belgilangan byudjet doirasida dekodlanadi va butun kadrni to‘liq o‘qib bo‘lishi shart. Uzatuvchi o‘z unumdorlik akkumulyatorini qulflashi yoki o‘zgartirishidan oldin isbotning tekshiruvchi hisobi sozlangan ro‘yxatda bo‘lishi, `RelayBandwidthProofV1::verify_signature()` esa muvaffaqiyatli o‘tishi shart. Shuning uchun ishonchsiz imzolovchi yoki imzosi noto‘g‘ri yoxud buzib o‘zgartirilgan isbot hech qanday o‘lchov qo‘shmaydi va rag‘batlantirish holat nusxasini hosil qila olmaydi.

## Ma’lumotlar mavjudligi (DA) {#data-availability-da}

DA — bevosita global holatga joylash uchun juda katta, maxfiyligi juda muhim yoki muayyan xizmatga juda xos bo‘lgan foydali yuklar uchun mavjudlik dalillari qatlami. U deterministik kommitmentlar va qayta olishga oid majburiyatlarni yozib boradi, shunda validatorlar, shlyuzlar va mijozlar qaysi baytlar va’da qilingani va qaysi siyosat qo‘llanishi bo‘yicha kelisha oladi.

DA Kura yoki SoraFS o‘rnini bosmaydi:

- Kura yakunlangan bloklar oqimini va konsensusni tiklash ma’lumotlarini saqlaydi.
- SoraFS mazmuni bo‘yicha manzillanadigan baytlar, CAR foydali yuklari va manifestlarni saqlaydi va taqdim etadi.
- DA shu baytlarni rejalashtirish, audit qilish va reyestr holatiga bog‘lash imkonini beradigan kommitmentlar, isbot siyosatlari, isbot ochilishlari va pin niyatlarini qayd etadi.

Ilova yoki Nexus yo‘lagiga zanjirdan tashqari ma’lumotlarni qayta olish mumkinligi haqida reyestrda ko‘rinadigan kafolat kerak bo‘lganda DA-dan foydalaning. Keng tarqalgan misollar: hisob-kitob jarayonlari uchun yo‘lak foydali yuki kommitmentlari, e’lon qilingan kontent uchun SoraFS pin niyatlari, keyinchalik tekshirish uchun saqlanishi shart bo‘lgan isbot to‘plamlari hamda ochiq holati to‘liq foydali yuk emas, balki dayjest bo‘lishi kerak bo‘lgan ilova artefaktlari.

### Hayot sikli {#lifecycle}

| Bosqich | Nima bo‘ladi |
| --- | --- |
| Niyat | Ishlab chiqaruvchi yo‘lak, epoxa va ketma-ketlik raqami uchun qabul qilish so‘rovini imzolaydi. Tugun ishlab chiqaruvchidan tasdiqlash so‘ralayotgan pinning aniq doirasi ko‘rsatilgan imzolangan kvitansiyani qaytaradi. |
| Kommitment | Ishlab chiqaruvchi shu doirani imzolaydi. Shundan keyin blokka kommitment yozuvi va pin niyati kiritiladi va har bir validator ikkalasini tekshiradi. |
| Saqlash | SoraFS provayderlari foydali yukni saqlaydi va o‘zlarining yakunlash yozuvlarini yuboradi. |
| So‘rov | Mijozlar pin niyatlarini `FindDaPinIntentByTicket`, `FindDaPinIntentByManifest`, `FindDaPinIntentByAlias` yoki `FindDaPinIntentByLaneEpochSequence` bilan topadi. |

Tarmoq har bir yo‘lakda qaysi hisoblar va qaysi epoxalarda e’lon qilishi mumkinligini ko‘rsatadigan `iroha:da_ingest_admission_policy_v1` maxsus parametrini belgilamaguncha DA qabuli yopiq bo‘ladi. Uni `CanSetParameters` ruxsatiga ega hisob belgilaydi. Birga yetkaziladigan tarmoq shablonlarining hech birida u belgilanmagan. [Taikai](#taikai) oqimi bundan mustasno: u o‘z qabuli uchun o‘zi to‘laydi.

DA-ga tayanadigan odatiy e’lon qilish jarayoni:

1. Foydali yukni WSV tashqarisida tuzing yoki qabul qiling, masalan, SoraFS CAR fayli yoki Nexus yo‘lagi foydali yuki.
2. Uni `iroha app da submit` yoki `POST /v1/da/ingest` bilan yuboring. Birinchi so‘rov `pending_pin_authorization` holatidagi kvitansiyani qaytaradi.
3. Kvitansiyani tekshiring, qaytarilgan pin doirasini imzolang va xuddi shu so‘rovni o‘sha imzo bilan yana yuboring. `iroha app da submit` ikkala so‘rovni ham bajaradi.
4. Kommitment va pin niyati kiritilgan blokni kuting.
5. Foydali yukka bog‘liq taxallus, hisob-kitob isboti yoki shlyuz marshrutini amalga kiritishdan oldin hosil bo‘lgan pin niyatini yoki kommitmentni so‘rang.

### Algoritmik model {#algorithmic-model}

DA foydali yukni imzolangan, takrorlash hujumidan himoyalangan va bloklar bo‘yicha indekslangan kommitmentga aylantiradi. Muhim algoritmlar deterministik, shuning uchun validatorlar va shlyuzlar bir xil baytlardan bir xil dayjestlarni qayta hisoblay oladi.

1. **Yuborilgan foydali yukni kanoniklashtirish.** Torii tarmoq identifikatori, `(lane_id, epoch, sequence)`, foydali yuk baytlari, siqish metama’lumotlari, bo‘lak hajmi, yo‘qotishlarni tiklovchi kod profili, saqlash siyosati, ega hisob va yuboruvchi imzosi bor qabul qilish so‘rovini oladi. Tugun so‘ralganda gzip, deflate yoki Zstandard foydali yuklarini ochadi, so‘ng kanonik bayt uzunligi `total_size` ga tengligini tekshiradi. Foydali yuk ko‘pi bilan 64 MiB bo‘ladi.
2. **Yo‘lak va bo‘lak parametrlarini tekshirish.** Yo‘lak Nexus yo‘laklar katalogida mavjud bo‘lishi kerak. `chunk_size` 1 KiB dan 2 MiB gacha bo‘lgan ikkining darajasi bo‘lishi kerak, foydali yukda esa ko‘pi bilan 1,024 ta manba bo‘lagi bo‘lishi mumkin. Yo‘qotishlarni tiklovchi kod profilida 1 dan 64 gacha ma’lumot bo‘lagi, 2 dan 64 gacha juftlik bo‘lagi va ko‘pi bilan 64 ta qator juftligi guruhi bo‘ladi. Har bir yo‘lak `sorafs_por_blake3` isbot sxemasidan, ya’ni BLAKE3 bo‘laklar daraxti bo‘yicha qayta olish mumkinligi isbotidan foydalanadi.
3. **Tarmoq siyosatini qo‘llash.** Tugun blob sinfi uchun sozlangan replikatsiya va saqlash muddatining asosiy talablarini qo‘llaydi. Ochiq metama’lumotlar ochiq matnda qolishi shart; faqat boshqaruvga mo‘ljallangan metama’lumotlar esa manifestga yozilishidan oldin tugunda sozlangan boshqaruv metama’lumotlari kaliti bilan shifrlanadi.
4. **Bo‘laklash va kommitment tuzish.** Kanonik foydali yuk `chunk_size` dan hosil qilingan qat’iy o‘lchamli profil bo‘yicha bo‘laklanadi. Torii foydali yuk dayjestini, qayta olish mumkinligi isboti daraxtining ildizini va har bir bo‘lak kommitmentini hisoblaydi. Ma’lumot bo‘laklari o‘z baytlari bo‘yicha BLAKE3 kommitmentlariga ega.
5. **Yo‘qotishlarni tiklovchi kod kommitmentlarini qo‘shish.** Bo‘laklar har birida `data_shards` ta ma’lumot bo‘lagi bo‘lgan qatorlar guruhlariga birlashtiriladi. Oxirgi guruhdagi yetishmayotgan kataklar juftlikni hisoblash uchun nollar bilan to‘ldiriladi. RS(16) juftligi qator/global juftlik bo‘laklarini yaratadi; ixtiyoriy `row_parity_stripes` matritsa bo‘ylab ustun ko‘rinishidagi guruh juftligini qo‘shadi. Juftlik bo‘laklarining kommitmentlari little-endian tartibidagi `u16` belgilarining BLAKE3 dayjestlaridir.
6. **Manifestni tuzish.** `DaManifestV1` yo‘lak, epoxa, blob sinfi, kodek, foydali yuk dayjesti, bo‘laklar ildizi, bo‘lak o‘lchami, yo‘qotishlarni tiklovchi kod profili, saqlash muddati siyosati, ijara haqi smetasi, bo‘lak kommitmentlari, ixtiyoriy IPA kommitmenti, metama’lumotlar va chiqarilgan vaqtni qayd etadi. Saqlash chiptasi deterministikdir: tugun avval chiptasi bo‘sh manifest shablonini xeshlaydi, so‘ngra shu barmoq izini yakuniy `storage_ticket` sifatida qayta yozadi.
7. **Takroriy yuborishdagi ziddiyatlarni rad etish.** Takrorlanishdan himoya kaliti — `(lane_id, epoch, sequence, manifest_fingerprint)`. Barmoq izi bir xil bo‘lgan takroriy yuborish idempotentdir. Eskirgan ketma-ketlik raqami yoki barmoq izi boshqa bo‘lgan xuddi shu raqam rad etiladi.
8. **Imzolangan artefaktlarni chiqarish.** Torii PDP kommitmentini hisoblaydi va `DaIngestReceipt` ni imzolaydi. Ishlab chiqaruvchi pin doirasini imzolagach, Torii `DaCommitmentRecord` va pin niyatini tuzadi hamda ikkalasini blok uchun navbatga qo‘yadi. Kvitansiya kursori har bir `(lane_id, epoch)` bo‘yicha faqat oldinga siljiydi.

Bloklar aynan kommitment yozuvlarini o‘z ichiga oladi. Yozuv quyidagilarni bog‘laydi:

- yo‘lak, epoxa va ketma-ketlik raqami
- chaqiruvchining blob identifikatori va kanonik manifest xeshi
- yo‘lakning isbot sxemasi
- bo‘laklar ildizi
- PDP/isbot dayjesti, agar mavjud bo‘lsa
- saqlash muddati sinfi va saqlash chiptasi
- Torii xizmatining DA qabul qilinganini tasdiqlovchi imzosi

DA yozuvlari blokka kiritilishidan oldin blokni yig‘ish yo‘li to‘plamni tekshiradi:

- `(lane_id, epoch, sequence)` to‘plam ichida noyob bo‘lishi shart.
- Manifest xeshlari va saqlash chiptalari nolga teng bo‘lmasligi va to‘plam ichida takrorlanmasligi kerak.
- Kommitmentning isbot sxemasi yo‘lakning sozlangan siyosatiga mos kelishi shart.
- Yozuvlar kanonik tartibda bo‘lishi kerak.
- Pin niyatlari kanonik shaklga keltiriladi, saralanadi hamda yo‘lak, manifest xeshi, saqlash chiptasi, egasi bo‘lgan hisob va taxallus to‘qnashuvi qoidalari bo‘yicha filtrlanadi.

Blok sarlavhasida DA isbot siyosatlari, kommitmentlar va pin niyatlarining xeshlari saqlanadi. Kommitmentlar xeshi versiya, yozuvlar soni va Merkle ildizini qamrab oladi. Barglar — kanonik Norito kodlangan `DaCommitmentRecord` qiymatlarining xeshlari. Ota tugunlar chap va o‘ng bolalarni boshqa domen tegi ostida xeshlaydi, juftsiz qolgan barg esa keyingi qatlamga o‘zgarishsiz ko‘tariladi.

### Isbotni tekshirish {#proof-verification}

`/v1/da/commitments/prove` blokdagi bitta kommitment uchun isbot yaratishi mumkin. Isbotda kommitment, blok balandligi, to‘plamdagi indeks, to‘plam xeshi, to‘plam uzunligi, Merkle ildizi va qo‘shni barglar yo‘li bo‘ladi. Tekshirish quyidagilarni aniqlaydi:

1. Isbotdagi to‘plam xeshi blok sarlavhasidagi DA kommitmenti xeshiga mos keladi.
2. Isbotdagi blok balandligi ko‘rsatilgan blok sarlavhasiga mos keladi.
3. Indeks chegaradan chiqmaydi va qo‘shni barglar yo‘li shu indeks va to‘plam uzunligi talab qiladigan tuzilishga ega.
4. Isbot siyosatlari blok sarlavhasidagi xeshga mos keladi va yo‘lak siyosati kommitmentni qabul qiladi.
5. Kommitment bargidan boshlab qo‘shni barglar yo‘lini ketma-ket yig‘ish berilgan ildizni qayta hosil qiladi.
6. Versiya, to‘plam uzunligi va ildizning birgalikdagi xeshi blok sarlavhasidagi DA kommitmentlari xeshiga teng.

Bu muayyan mavjudlik kommitmenti muayyan blok foydali yukiga kiritilganini isbotlaydi; har bir replika onlayn ekanini isbotlamaydi. Amalda qayta olish mumkinligi SoraFS provayderlaridan yuklab olish va qayta olish mumkinligi isbotini tekshirish orqali alohida aniqlanadi.

### Konsensus bilan o‘zaro ishlash {#consensus-interaction}

Konsensusning bloklar uchun o‘z ma’lumotlar mavjudligi qoidasi bor va u bu sahifadagi DA yozuvlaridan alohida. Validator blokning to‘liq tanasini olgandan keyingina u uchun ovoz beradi, sertifikatni imzolagan tugunlar esa uni o‘tkazib yuborgan har qanday tugunga shu tanani beradi. Buni hech qanday sozlama o‘chirmaydi. [Ma’lumotlar mavjudligi va foydali yukni tiklash](/uz/blockchain/consensus.md#data-availability-and-payload-recovery) bo‘limiga qarang.

### Operatorlar uchun eslatmalar {#operator-notes}

Marshrutlarni aniqlash uchun tugunning OpenAPI hujjatidan boshlang:

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

DA so‘rovlarining joriy nomlari uchun [so‘rovlar ma’lumotnomasidan](/uz/reference/queries.md#nexus-data-availability-and-packages), ilova darajasidagi `[nexus.da]` qabul qilish, namuna olish, audit va tiklash chegaralari hamda Sumeragi mexanizmining mahalliy blok va navbat cheklovlari uchun [tugun konfiguratsiyasi shablonidan](/uz/reference/peer-config/) foydalaning.

## SoraFS {#sorafs}

SoraFS — markazlashmagan, mazmuni bo‘yicha manzillanadigan saqlash tizimi. U baytlarni deterministik bo‘laklarga, CAR arxivlariga hamda kontent ildizlari, bo‘laklash profillari, pin siyosatlari va boshqaruv tasdiqnomalarini bog‘laydigan Norito manifestlariga joylaydi. Saqlash provayderlari sig‘imni va kontent mavjudligini e’lon qiladi, shlyuzlar esa kontentni taqdim etishdan oldin manifestlar va bo‘lak kommitmentlarini tekshiradi.

SoraFS odatda ilovalarning statik fayllari, hujjatlar yig‘malari, zona to‘plamlari, model yoki artefakt havolalari va boshqaruv dalillari to‘plamlari uchun ishlatiladi. Iroha ma’lumotlar modeli SoraFS shlyuzi hodisalarini va provayder egasini aniqlash uchun [`FindSorafsProviderOwner`](/uz/reference/queries.md#nexus-data-availability-and-packages) so‘rovini taqdim etadi.

### Taira sinov tarmog‘i profili {#taira-testnet-profile}

Taira — kanonik ommaviy SoraFS sinov tarmog‘i. Uning repozitoriyga kiritilgan validator profili `fc56984b-2be7-431d-840e-21514d1883f0` zanjiri va `369` zanjir diskriminantidan foydalanadi. `NetworkId` imzolangan genezisdan hosil qilinadi, shuning uchun Taira qayta boshlansa, zanjir yorlig‘i o‘zgarmagan holda u o‘zgarishi mumkin. Uni hech qachon zanjir UUID qiymatidan hosil qilmang. So‘nggi nuqta beradigan qiymatni o‘qing:

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

Biror narsani imzolashdan oldin uni ishonchli joylashtirish profilidagi qiymat bilan solishtiring. Taira tarmog‘ining amaldagi SoraFS sozlamalari quyidagicha:

- shlyuzning asosiy URL manzili: `https://taira.sora.org`
- pin uchun Torii URL: `https://taira-validator-1.sora.org` dan `https://taira-validator-4.sora.org` gacha
- aniqlash imkoniyatlari: `torii_gateway`, `chunk_range_fetch` va `potr_mldsa`
- ajratilgan kontent manbasi: `https://{cid}.sorafs.taira.sora.org/{path}`
- ommaviy pin siyosati: ruxsat talab qilmaydi, komissiya bilan cheklangan, `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

Yuqori darajadagi uchta shlyuz qiymati hamda `[sorafs.repair]` va `[sorafs.gc]` jadvallari meros olingan standart qiymatlardir; parchadagi qolgan barcha qiymatlar Taira tarmog‘ining repozitoriydagi profilida aniq ko‘rsatilgan. Xizmat ko‘rsatiladigan har bir so‘rovda manifest o‘rami bo‘lishi, u provayder qabulidan o‘tishi va e’lon qilingan imkoniyatdan foydalanishi shart.

Taira validatorlarida o‘rnatilgan SoraFS ombori, tuzatish va keraksiz ma’lumotlarni tozalash o‘chirilgan. Ularning sozlangan sig‘imi validatorning disk byudjetini tekshirishda baribir hisobga olinadi; bu validator saqlash provayderi ekanini bildirmaydi. Sinovdan oldin joriy sozlangan shlyuz va pin manzillarini o‘qish uchun `GET /v1/sorafs/storage/peers?limit=4` dan foydalaning.

Taira tarmog‘ining sxema konfiguratsiyasi CID xost suffiksi uchun `live` kalitini ham, `taira` kalitini ham qabul qiladi. Ommaviy sinov tarmog‘i manifestlari, manba tekshiruvlari va brauzer testlari kelib chiqishi Taira tarmog‘iga bog‘liqligi ochiq ko‘rinishi uchun `sorafs.taira.sora.org` dan foydalanishi kerak; `live` kaliti qabul qilinishini sinov kontentini ishlab chiqarish muhitiga o‘xshash manba ostida e’lon qilish tavsiyasi deb tushunmang. Boshqa joylashtirishlar o‘z tarmoq identifikatori, boshqaruv kalitlari, pin so‘nggi nuqtalari va sig‘im/ta’mirlash siyosatidan foydalanishi shart.

### Ommaviy mahalliy CID va sayt shlyuzlari {#public-local-cid-and-site-gateways}

SoraFS yoqilgan har bir Torii tuguni ixtiyoriy ilova API interfeysi yig‘ilmagan bo‘lsa ham, quyidagi anonim ommaviy marshrutlarni ulaydi:

| Metod va so‘nggi nuqta | Vazifasi |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | So‘rovning kanonik xosti bo‘yicha tanlangan manifestni qaytaradi |
| `GET /v1/sorafs/cid/{cid}` | Bitta CID uchun hajmi cheklangan mahalliy manifest metama’lumotlari va fayl yozuvlarini qaytaradi |
| `GET /sorafs/cid/{cid}` | Mazmuni bo‘yicha manzillanadigan bitta mahalliy saytning ildiz hujjatini uzatadi |
| `GET /sorafs/cid/{cid}/{*path}` | Shu CID ostidagi bitta normallashtirilgan yo‘lni yoki bitta cheklangan bayt oralig‘ini uzatadi |

Bu marshrutlar `x-sorafs-stream-token` yoki `x-sorafs-token-id` ni hech qachon qabul qilmaydi. Bu sarlavhalardan birortasi mavjud bo‘lsa, so‘rov noto‘g‘ri hisoblanadi. Tugunning ishonchli mahalliy omborida allaqachon mavjud bo‘lgan kanonik manifest ommaviy o‘qish huquqini beradi; keshda topilmaslik uzoqdagi provayderdan yuklab olishga ruxsat bermaydi. Himoyalangan provayder CAR va bo‘lak marshrutlari alohida autentifikatsiyalangan protokol interfeyslari bo‘lib qoladi.

Baytlarni o‘qishdan oldin Torii mahalliy manifestning kanonik kodlanishini, semantik cheklovlarini, dayjestini va ildiz CID qiymatini tekshiradi. So‘ngra u ishonchli mahalliy provayder identifikatorini, boshqaruv tomonidan qabul qilinganlikni hamda manifest, CID va provayder uchun boshqaruv belgilagan muvofiqlik va olib tashlash tekshiruvlarini talab qiladi. Shlyuzning tezlikni cheklash va taqiqlash siyosati mijozning amaldagi manzilidan foydalanadi, uzatilgan manzillarni esa faqat sozlangan ishonchli proksilar orqali hisobga oladi. Siyosat, muvofiqlik, olib tashlash, identifikator yoki qabul qilish holati mavjud bo‘lmasa, so‘rov xavfsiz tomonga og‘ib rad etiladi.

Bitta so‘rov boshidan oxirigacha ommaviy shlyuzning bitta ruxsatnomasini band qiladi; butun jarayon uchun cheklov bir vaqtdagi 64 ta o‘qish bo‘lib, ortiqcha so‘rovlar `503 Service Unavailable` va `Retry-After: 1` qaytaradi. Manifest javoblari 16 MiB bilan cheklangan, fayllar ro‘yxatida standart holatda 50 ta yozuv bo‘ladi va ko‘pi bilan 500 ta qaytariladi, to‘liq fayl yoki bitta bayt oralig‘i esa 8 MiB bilan cheklangan. So‘rov parametrlarini tahlil qilish yig‘maga bog‘liq. Yetkazib beriladigan `app_api` yig‘masi dekodlangan ishorasiz 32 bitli `limit` ni qabul qiladi, boshqa so‘rov kalitlarini e’tiborsiz qoldiradi, takrorlangan `limit` qiymatlaridan oxirgisini oladi va qiymatni `1..=500` oralig‘iga keltiradi. `app_api` bo‘lmagan minimal funksiyali yig‘ma faqat bitta kanonik `limit=1..500` juftini qabul qiladi hamda noma’lum, takroriy, foizli kodlangan yoki kanonik bo‘lmagan shakllarni rad etadi. Barcha yig‘malarda bir xil ishlashi uchun aynan bitta `limit=<1..500>` juftini yuboring. CID, xostlar, yo‘llar va oraliq sarlavhalari ikkala yig‘mada ham kanonik va bir qiymatli bo‘lib qoladi. Faol HTML, CSS, JavaScript, SVG, XML, PDF yoki Wasm kontenti faqat CID asosida hosil qilingan, sozlangan ajratilgan manbadan uzatiladi (yoki o‘sha manbaga yo‘naltiriladi); bu umumiy yo‘l asosidagi shlyuz manbasida ishonchsiz kontent bajarilishining oldini oladi.

### Moderatsiya e’tirozlari {#moderation-challenges}

SoraFS moderatsiyasidagi e’tirozlar iqtisodiyoti konsensus holatining bir qismidir. Faol siyosat boshqaruvda ovoz berish aktivini hamda eskrou va jarima uchun ishlatiladigan boshqaruv hisoblarini ko‘rsatadi. Har bir e’tiroz uchun shu aktivning aynan 150 birligi talab qilinadi; e’tiroz bildirilganda garov atomik tarzda eskrouga ko‘chiriladi. Ish takroriy e’tiroz identifikatorini, xuddi shu hisobning ikkinchi e’tirozini yoki qayta ishlatilgan dalil dayjestini balanslar yoki e’tiroz hisoblagichlarini o‘zgartirmasdan rad etadi. Ish ochilgach, mablag‘ kiritish va hisob-kitob uchun uning to‘liq siyosat nusxasi asosiy manba bo‘ladi. Boshqaruv konfiguratsiyasi yoki faol siyosatning keyingi tahriri bu ishning aktivi, saqlash hisoblari, garovi, jarimasi yoki qo‘shimcha muddatini o‘zgartira olmaydi.

E’tiroz yuborish muddati va e’tirozni hal qilish muddati bir-biridan alohida. Yuborish yopilgach, boshqaruvga kutilayotgan e’tirozni qabul qilish yoki rad etish uchun aynan 24 soat beriladi. Kutilayotgan e’tirozlar ovozlarni ochishni faqat shu hal qilish muddatigacha to‘sib turadi:

- qabul qilingan e’tiroz ishni to‘xtatadi va garov to‘liq qaytariladi;
- rad etilgan e’tirozda ish davom etadi, garovning 25% qismi (ovoz berish aktivining aniqligi bo‘yicha pastga yaxlitlanadi) jarima oluvchiga yuboriladi, qolgani qaytariladi; va
- hal qilinmagan e’tirozning muddati qo‘shimcha muddatdan keyin tugaydi, u ishni to‘smaydi va garov to‘liq qaytariladi.

`ExpireSorafsModerationChallenge` ruxsat talab qilmaydi va muddati allaqachon tugagan e’tiroz uchun idempotentdir. Ishni yakunlash zaxira chorasi sifatida muddat tugashi bo‘yicha xuddi shu hisob-kitobni bajaradi, shuning uchun uni ishga tushiradigan ishtirokchi bo‘lmasa ham, mablag‘ qulflangan holda va ovozlarni ochish to‘silgan holda qolib ketmaydi. Har bir hisob-kitob atomikdir: qaytarish yoki jarima qismlaridan birortasi muvaffaqiyatsiz bo‘lsa, butun hisob-kitob ortga qaytariladi.

Har bir kutilayotgan e’tiroz aynan o‘z aktivi va eskrousi balansining umumiy majburiyatiga qo‘shiladi. Oddiy o‘tkazmalar, yo‘q qilishlar, paketli ko‘chirishlar va protokol saqlovidan boshqa chiqarishlar, jumladan, ustma-ust tushadigan SCCP marshruti, bu umumiy zaxirani to‘liq ta’minlangan holda qoldirishi shart. Uning asosiy summasini faqat e’tirozning tiplangan qaytarish va jarima hisob-kitobi sarflashi mumkin. Joriy yoki tarixiy moderatsiya holati saqlovni tekshirish yoki hisob-kitob qilish uchun hisoblar va aktiv ta’riflariga muhtoj ekan, ular faol siyosat almashtirilgandan keyin ham saqlab qolinadi.

### Nashr qilish va yakunlanganini tekshirish {#publish-and-verify-completion}

To‘lovli va avtomatik tasdiqlanadigan pinlar uchun joylashtirish misolini `sorafs.gateway.require_manifest_envelope = false` aniq sozlangan shlyuz bilan ishlating. To‘lov, qabul qilish, imkoniyat, muvofiqlik va yakuniylik tekshiruvlari baribir qo‘llanadi.

Standart `require_manifest_envelope = true` aniq dayjesti muvaffaqiyatli `ApprovePinManifest` orqali qayd etilgan o‘ramni talab qiladi. Nativ tasdiqlash sozlangan faol kengash a’zolari ro‘yxatini va kvorumni tekshiradi. Kontentni mahalliy tekshirish kengash tasdig‘ining o‘rnini bosmaydi.

`sorafs_manifest_builder` dagi `--manifest-signatures-out=PATH` `--council-signing-key-file=PATH` orqali beriladigan, faqat egasi o‘qiy oladigan boshlang‘ich qiymat faylini (32 xom Ed25519 bayti) ish vaqtida talab qiladi. U imzolanmagan manifest uchun ichki joylangan imzolardan alohida ravishda yakuniy kanonik manifest dayjestini imzolaydi. Shlyuz so‘rovlari uchun tasdiqlangan JSON baytlarini aynan saqlang. Autentifikatsiyalangan dasturiy saqlash uchun HSM kerak emas; yaratilgan imzoning o‘zi tasdiqlanganlikni isbotlamaydi.

E’lon qiluvchi dasturni orkestrator kreytidan yig‘ing va mo‘ljallangan tarmoqning mijoz konfiguratsiyasidan foydalaning:

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

Nazorat nuqtasi — mustaqil autentifikatsiyalangan kanal orqali olingan kanonik `SumeragiFinalityCheckpoint`. Uning genezisdan hosil qilingan `network_id` qiymati mijoz konfiguratsiyasiga mos kelishi shart. Ishonchsiz e’lon qilish so‘nggi nuqtasi qaytargan nazorat nuqtasi ishonch langari bo‘la olmaydi. Nazorat nuqtasi e’lon qilish bayonotidan oldin yakunlangan blokni ko‘rsatishi va ko‘pi bilan 256 validator epoxasi oldingi bo‘lishi shart. `/v1/sorafs/publish/proof` isbotni faqat bayonotni imzolagan hisobga qaytaradi, shuning uchun nashr etuvchiga butun reyestrni o‘qish ruxsati kerak emas. Unga tarmoq talab qiladigan pin ruxsatlari va komissiya uchun balans esa kerak. Ixcham nazorat nuqtasida imzolangan genezis, tanlangan boshlang‘ich a’zolar ro‘yxati, sertifikatlangan oxirgi blok va undan oldingi ko‘pi bilan ikkita qaror saqlanadi; tekshirish ichidagi Commit sertifikatlarini va konfiguratsiyadagi `chain` qiymatini tekshiradi.

`deploy` tayinlash va yakunlash bo‘yicha tekshiruv qiymatli nativ bayonotlarni tekshiradi, hajmi cheklangan manba bo‘laklarini bosqichma-bosqich yuklaydi, barcha tayinlangan nativ yakunlashlarni kutadi va paketlangan har bir shlyuz faylining dayjesti hamda uzunligini tekshiradi. U tayinlash isbotini, yakunlash isbotini va tekshirilgan keyingi nazorat nuqtasini chiqish katalogida saqlab qoladi. Yuborilgan tranzaksiya, HTTP muvaffaqiyati yoki manifest so‘rovining o‘zi e’lon qilish yakunlanganini ko‘rsatmaydi. E’lon qilishning standart muddati o‘n daqiqa; `--client-deadline-secs` 60 dan 86,400 soniyagacha qiymatni qabul qiladi. Boshqa muddat tanlamasangiz, yaratilgan manifest yaratilganidan 48 soat o‘tgach eskiradi. Keyinchalik oflayn saqlash bu muddatni yangilamaydi. Quyiroq darajadagi `car pack`, `manifest build` va `manifest submit` buyruqlari artefaktlar yaratadi yoki ro‘yxatdan o‘tkazishni yuboradi, lekin bu to‘liq tekshiruvni bajarmaydi.

`--name=site` bilan chiqish katalogida `site.car`, `site.plan.json` va `site.manifest.to` bo‘ladi. Isbot fayllari `publication.assigned.proof.to` va `publication.completed.proof.to` bo‘lib, har biri mos `.assertion.to` fayli yonida turadi. Buyruq tugaguncha manba katalogini o‘zgartirmang, chunki `deploy` bo‘laklarni bosqichma-bosqich yuklayotganda uni qayta o‘qiydi.

Oflayn `sorafs_cli manifest build` uchun `--pin-retention-epoch=UNIX_SECS`, `iroha app sorafs toolkit pack` uchun esa `--retention-epoch=UNIX_SECS` kerak. Rejalashtirilgan yakunlangan ro‘yxatdan o‘tkazish vaqti bilan to‘liq qabul qilish SLA muddati yig‘indisidan keyingi musbat mutlaq Unix tugash vaqtini bering. Bu buyruqlar soatni o‘qimaydi, shuning uchun natija deterministik bo‘lib qoladi.

### Provayderni dastlabki sozlash va tiklash {#provider-bootstrap-and-recovery}

Dastlabki qabul qilish imzolangan genezisda `InitializeSorafsProviderAdmissionV1` orqali autentifikatsiyalanadi; u tarmoqdan mustaqil provayder materialini haqiqiy tarmoqqa bog‘laydi. Keyingi qabul qilish, uzaytirish va bekor qilish Parlamentning o‘rnatilgan boshqaruvi orqali bajariladi. Mahalliy e’lon yoki operator konfiguratsiyasi qabul qilish huquqini bermaydi. Provayderlarga boshqaruv belgilagan sig‘im, mablag‘ bilan ta’minlangan zaxiralar, joriy ega va bajarish siyosati hamda tayinlovlarni bajarish ruxsati ham kerak.

Standart fon xizmati autentifikatsiyalangan dasturiy saqlashni qo‘llab-quvvatlaydi. Uni `sorafs.storage.provider_ingest_runtime.native_completion_credential` bilan tanlang; bu sozlangan ochiq bog‘lanish va provayderning nativ egasiga mos keladigan, faqat egasi o‘qiy oladigan maxfiy kalit faylining mutlaq yo‘li bo‘lishi kerak. Validator konsensusi uchun va `proof_outcome`, `repair`, `reserve` hamda `orderbook` tranzaksiya rollari uchun alohida hisobga kirish ma’lumotlaridan foydalaning; ularning bog‘lanishlari `software_credential` ni qabul qiladi. Fayl tizimidagi nazorat nuqtalari jarayon ishdan chiqqanda ma’lumotlar saqlanishini va bir vaqtda bir nechta yozuvchi ishlamasligini ta’minlaydi. Tiklash baribir yakunlangan reyestrni qayta ijro etishni autentifikatsiya qiladi; dasturiy fayllar apparat darajasida ortga qaytarishdan himoya muhrini bermaydi.

E’lon qiluvchining yuklamalari `/v1/sorafs/publish/source` dan foydalanadi va oddiy qabul qilish jarayoni to‘liq CAR hamda kommitmentlarni tekshirmaguncha uzatish indeksidan tashqarida tayyorlab qo‘yilgan holda turadi. Ixtiyoriy `native_source_origins` tayinlangan tugunlarga `/v1/sorafs/provider/source` orqali tekshirilgan bo‘laklarni bittadan yuklab olish imkonini beradi. Tuzatish alohida `sorafs.repair.source` konfiguratsiyasidan va joriy vakolatli tuzatish ijarasini talab qiladigan `/v1/sorafs/repair/source` dan foydalanadi. Ikkala manba yo‘li ham foydali yukni o‘qishdan oldin va keyin joriy qabul qilinganlik, ruxsat, aynan mos nativ tayinlov yoki ijara hamda yakunlangan ajdodlar zanjirini tekshiradi. Ishlab chiqarish muhitidagi manbalar HTTPS orqali ishlaydi; ochiq matnli HTTP faqat mahalliy tarmoqlar uchun aniq raqamli loopback manzillari bilan cheklangan.

Ixtiyoriy `[sorafs.repair.recovery]` sozlamasi reyestr tuzatish muvaffaqiyatsizligini yoki uning yuqori bosqichga o‘tkazilganini tasdiqlagach, `iroha3d` dasturiga ro‘yxatdagi asl replikalar uchun almashtirishga buyurtma berish imkonini beradi. `CanIssueSorafsReplicationOrder` ruxsatiga ega alohida hisobdan foydalaning. Yopiq jurnali buzilmagan bo‘lsa, bu buyurtma beruvchi har bir replika uchun ko‘pi bilan bitta yuborish urinishini bajaradi. Natijasi noaniq holatlarni qo‘lda ko‘rib chiqing. Buyurtma berilishi ma’lumotlar muvaffaqiyatli qabul qilinganini tasdiqlamaydi.

Avtomatik almashtirish uchun tuzatish hisoboti ham, uning reyestrga yuborilishi ham asl replika bajarilgan soniyadan keyinroq bo‘lgan soniyaga to‘g‘ri kelishi shart. Undan oldingi yoki o‘sha soniyadagi hisobotlarni qo‘lda ko‘rib chiqing. Buyurtma beruvchi zaxira provayderning va bajarilgan nusxasi saqlanib qolgan kamida bitta provayderning joriy sertifikatlangan qabul qilinganligini tekshiradi. Tiklash vaqtida qabul qiluvchi metama’lumotlar yoki tekshirilgan bo‘laklarni bergan har bir tugunning, jumladan, zaxira tugunlarning vakolatini qayta tekshiradi.

Qayta ishga tushganda yo‘qolgan yoki buzilgan foydali yuklar autentifikatsiyalangan manifest metama’lumotlarini saqlab qoladi, lekin ularni qayta olish va isbotlash mumkin bo‘lmaydi. Nativ tuzatish karantinni faqat foydali yuk kommitmentlarini qayta tiklab, tekshirgandan keyin bekor qiladi. Keraksiz ma’lumotlarni tozalash yakunlangan saqlash muddati qoidalariga amal qiladi; oxirgi murojaatning vaqtinchalik qaydi saqlash huquqini bermaydi. Oqim tokenlarini qabul qiladigan shlyuz o‘zi qabul qilgan har bir so‘rovni qayd etishi shart. Buning uchun unga atomik kvota, sekvenser va obro‘ uchun sozlangan bajarish muhiti provayderlari ham kerak. Nativ dasturiy imzolovchilarning o‘zi bu talablarni qondirmaydi.

### Paketlash, yig‘ish va yuborish {#pack-build-and-submit}

Quyidagi o‘zgartirish misoli Taira pin so‘nggi nuqtasi, eng kam replikalar soni va boshqaruv siyosatidan foydalanadi. `TAIRA_NETWORK_ID` ga [Taira sinov tarmog‘i profili](#taira-testnet-profile) bo‘limida tekshirgan identifikatorni bering. Mablag‘li sinov tarmog‘i hisobidan va faqat egasi o‘qiy oladigan bir martalik kalit faylidan foydalaning. Taira ruxsat talab qilmaydigan pinlarni kengash imzolarisiz qabul qiladi, lekin boshqaruv belgilagan komissiyani baribir undiradi.

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

Saqlash epoxasi 24 soatlik qabul qilish oralig‘idan keyinda bo‘lishi kerak, aks holda reyestr pinni rad etadi. Misolda kontent ikki kun saqlanadi.

`manifest submit` uchun `/v1/sorafs/pin/register` kerak. Agar mo‘ljaldagi tugunda bu marshrut bo‘lmasa, buyruq xato bilan tugaydi.

### Tekshirish va yuklab olish {#verify-and-fetch}

Torii `/routing/v1/providers/{cid}` va `/routing/v1/peers/{peer_id}` ni sertifikatlangan reyestr holati va provayderlarning joriy e’lonlari yordamida onlayn aniqlaydi. Javoblarda `Cache-Control: no-store` bo‘ladi. Har safar yangi marshrut so‘rang.

Himoyalangan olish korteji xizmat ko‘rsatuvchiga xosdir. Uning xizmat ko‘rsatuvchi identifikatori va e’lon qilingan asosiy URL manzilini Taira xizmat ko‘rsatuvchilar katalogidan, shlyuz kaliti va oqim tokenini esa shu xizmat ko‘rsatuvchining qabul jarayonidan oling. Bu qiymatlar validator saqlash sozlamalari emas. Repozitoriydagi Taira validatorlarida ichki saqlash o‘chirilgan, shuning uchun xizmat ko‘rsatuvchi URL manzili o‘rniga validatorning mahkamlash URL manzilini qo‘ymang.

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

Arxivda bittadan ortiq fayl bo‘lsa, `proof verify` ga dastlabki manba katalogi ko‘rsatilgan `--payload` kerak.

### Qayta olish mumkinligi isboti tekshiruvlari {#proof-of-retrievability-checks}

Operatorlar qayta olish mumkinligi isbotlari natijalarini ko‘zdan kechirishi, eksport qilishi va hisobotga kiritishi mumkin. Tekshiruv so‘rovlarini tarmoqning isbotlash konveyeri rejalashtiradi; CLI ularning natijalarini ko‘rsatadi.

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS — SORA xizmatlari va kontenti uchun deterministik nomlash qatlami. U nomlarni normallashtiradi, nom aniqlovchilar katalogi yangilanishlarini Iroha reyestriga bog‘laydi va imzolangan zona yoki nom aniqlovchi to‘plamlarini SoraFS orqali tarqatadi. Nom aniqlovchilar va shlyuzlar aniqlash metama’lumotlariga ishonishdan oldin nom aniqlovchining tasdiqnoma hujjatlarini tekshiradi.

Brauzer orqali kirish uchun SoraDNS shlyuz xostlarini ro‘yxatdan o‘tgan FQDN asosida hosil qiladi. Ro‘yxatdan o‘tgan maxsus nomli xost ilovaning kanonik manbasi bo‘lib qoladi, joylashtirilgan shlyuz profillari esa shu manba uchun brauzer va Torii zaxira marshrutlarini taqdim etadi.

### Xost shakllari {#host-forms}

| Shakl | Misol | Vazifasi |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Maxsus nomli manba | `https://<fqdn>/<path>` | Manifestlar va reliz izohlarida qayd etiladigan kanonik ilova URL manzili |
| Taira brauzer shlyuzi | `https://<fqdn>.mon.taira.sora.net/<path>` | Faol taxallus uchun ommaviy brauzer shlyuzi |
| Torii zaxira yo‘li | `https://taira.sora.org/soradns/<fqdn>/<path>` | Faol taxallus uchun Torii nosozliklarni tuzatish va zaxira marshruti |
| Kanonik xeshli shlyuz | `<base32(blake3(name))>.gw.sora.id` | Shlyuzning deterministik identifikatori va GAR tekshiruvi |

Zaxira `/soradns/<alias>/...` yo‘li afzal ko‘riladigan ommaviy URL emas. Vositalar, ilova manifestlari va frontend konfiguratsiyasi maxsus nomli xostning o‘zini afzal ko‘rishi kerak. Agar taxallus Taira tarmog‘ida faol bo‘lmasa, brauzer shlyuzi yoki zaxira yo‘l ilova marshrutlashi boshlanmasidan oldin `404` qaytarishi yoki TLS bosqichida xato bilan to‘xtashi mumkin.

### Shlyuz xostlarini hosil qilish {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

GAR foydali yuklari kanonik xeshli xostni, kanonik wildcard nomni va tanlangan qulay nomli xostni qamrab olishi kerak.

### Nom aniqlovchilar katalogining holat nusxasini olish {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

Yig‘uvchi kaliti va kutilgan ildiz — sizning ishonch langarlaringiz. Ularni tekshirayotgan tugundan emas, e’lon qilingan boshqaruv qaroridan oling.

Tasdiqnoma hujjati yo‘q, muddati tugagan, imzolanmagan yoki katalogning eng so‘nggi Merkle ildiziga bog‘lanmagan nom aniqlovchilarni shlyuzlar rad etishi kerak. Nom aniqlovchilar katalogi hali e’lon qilinmagan tarmoqda marshrut yoqilgan bo‘lsa ham, `/v1/soradns/directory/latest` `404` qaytarishi mumkin.

O‘rnatilgan ijrochida katalogni e’lon qiladigan, reliz imzolovchilarini boshqaradigan va nom aniqlovchilarni bekor qiladigan ko‘rsatmalar faqat genezisda ishlaydi. Keyinchalik katalogini o‘zgartirishi kerak bo‘lgan tarmoq bu ko‘rsatmalarni qabul qiladigan ijrochini o‘rnatishi shart.

### Ommaviy DNS delegatsiyasi {#public-dns-delegation}

SoraDNS xost nomlarini hosil qilishi odatdagi internet DNS vakolatini topshirish o‘rnini bosmaydi. Agar ommaviy DNS nomi SoraDNS shlyuziga yo‘naltirilishi kerak bo‘lsa:

- quyi domenlar uchun tanlangan qulay nomli xostga CNAME yozuvini e’lon qiling
- asosiy (apex) nomlar uchun ALIAS/ANAME yoki shlyuzning anycast IP manzillariga A/AAAA yozuvlaridan foydalaning
- GAR tekshiruvlari uchun kanonik xeshli xostni SoraDNS shlyuzi domeni ostida saqlang

## Kontentni joylashtirish {#content-hosting}

Kontentni joylashtirish kichik statik to‘plamni reyestrda saqlaydi, Torii esa uning fayllarini taqdim etadi. Undan har bir tugunda saqlanishi kerak bo‘lgan kichik sahifa yoki hujjatlar to‘plami uchun foydalaning. Kattaroq hamma narsa uchun [SoraFS](#sorafs) dan foydalaning. To‘plam — standart holatda hajmi ko‘pi bilan 1 MiB va 128 ta fayldan iborat tar arxivi, uning identifikatori esa arxivning BLAKE2b xeshi.

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

Javoblarda `ETag` bo‘ladi va bayt oraliqlari qo‘llab-quvvatlanadi. Manifest kesh qoidalarini va kim o‘qiy olishini belgilaydi: hamma, biror rolga ega hisoblar yoki bitta UAID ortidagi hisob.

O‘rnatilgan ijrochida `PublishContentBundle` boshqaruv `iroha.permission.content_publish.v1` qo‘shimchasini faollashtirmaguncha faqat genezisda ishlaydi. Shundan keyin hisobga bevosita berilgan `CanPublishContentBundle` ruxsati ham kerak. [Boshqaruv va bajarish muhitini yangilash](/uz/blockchain/governance.md) sahifasiga qarang.

## Kaigi {#kaigi}

Kaigi qo‘ng‘iroqning reyestrga tegishli qismini yuritadi: uni kim o‘tkazayotgani, kim qo‘shilishi mumkinligi, kim a’zo ekani va xizmatdan qancha foydalanilgani. Reyestr, validatorlar va Torii audio yoki video tashimaydi, shuning uchun ilova o‘z media transportini ta’minlaydi. SoraNet uzatuvchisi orqali shifrlangan media marshruti ham [SoraNet](#soranet) bilan bir xil sababga ko‘ra yopiq.

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

Qo‘ng‘iroq ikki xona siyosatidan birini qo‘llaydi. Standart bo‘lgan autentifikatsiyalangan xonada har bir a’zoga mezbonning taklifnomasi kerak. Ochiq xonaga ishtirokchi o‘z imzosi bilan qo‘shiladi. Qo‘ng‘iroqda bir vaqtning o‘zida ko‘pi bilan 4,096 a’zo bo‘ladi va u ko‘pi bilan 24 soat davom etadi.

Qo‘ng‘iroqning maxfiylik rejimi ham bor. `Transparent` uchun isbot kerak emas. `ZkRosterV1` har bir amal uchun nol bilimli isbotni talab qiladi. Hech bir rejim tranzaksiyani kim va qachon imzolaganini yashirmaydi.

Boshqaruv `iroha.kaigi.sessions.v1` qo‘shimchasini faollashtirgach, a’zolar qo‘ng‘iroq uchun to‘lashi mumkin:

1. Mezbon `SetKaigiTariffV1` bilan bir daqiqa uchun bitta narx va undirish oralig‘ini belgilaydi. Qo‘ng‘iroq davomida narxni o‘zgartirib bo‘lmaydi.
2. A’zo `FundKaigiUsageV1` bilan mablag‘ni depozitga qo‘yadi. A’zo ko‘pi bilan shu depozitni yo‘qotishi mumkin.
3. Qo‘ng‘iroq davomida a’zo olgan xizmati uchun vaucherlarni imzolaydi.
4. Mezbon eng yangi vaucherni `ClaimKaigiUsageV1` bilan yuboradi.
5. Qolgani `RefundKaigiUsageV1` bilan a’zoga qaytadi.

Bu qo‘shimchasiz mezbon foydalanishni `RecordKaigiUsage` bilan yozib qo‘yishi mumkin, lekin mablag‘ ko‘chmaydi. Mijoz yaratish uchun [JavaScript ilovasiga Kaigi avtorizatsiyasini integratsiya qilish](/uz/guide/tutorials/kaigi.md) sahifasiga qarang.

## Taikai xizmati {#taikai}

Taikai jonli efirni tomoshabinlar tekshira oladigan imzolangan media segmentlari sifatida e’lon qiladi. Oqimni har kim ochishi mumkin. Nashr etuvchi buning uchun komissiyali oddiy tranzaksiya bilan to‘laydi va shu tranzaksiyaning xeshi oqimni aniqlaydi.

1. `iroha app taikai open-stream` ochish tranzaksiyasini yuboradi.
2. Koder video yoki audioning qisqa parchalari bo‘lgan CMAF fragmentlarini katalogga yozadi.
3. `iroha app taikai ingest watch` har bir fragmentni CAR arxivi va imzolangan o‘ramga joylaydi, so‘ng uni `/v1/da/ingest` orqali yuboradi.
4. Tomoshabin segmentni ijro etishdan oldin nashr etuvchining imzosini, manifestni va arxivni tekshiradi.

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` bitta segmentni paketlaydi. `published` kvitansiyasi qabul qilgan tugun segmentni saqlaganini tasdiqlaydi. U boshqa provayderlarda nusxa borligini isbotlamaydi. Formatlar [segment o‘rami spetsifikatsiyasida](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md) belgilangan.

## FHE va UAID {#fhe-and-uaid}

Universal hisob identifikatori (UAID) bitta hisobni uning biriktirilgan identifikatorlari va har bir ma’lumotlar makonidagi huquqlari bilan bog‘laydi. To‘liq gomomorf shifrlash (FHE) xizmatga shifrlangan qiymatlar ustida hisoblash imkonini beradi. Bu relizda UAID implementatsiya qilingan. Unda FHE taklif etilmaydi: mavjud BFV shifrlash profili xavfsiz emas, shuning uchun Taira sinov tarmog‘idan boshqa har bir tarmoq FHE holatini, siyosatlarini va vazifalarini rad etadi. Taira ularni faqat ochiq sinov kaliti bilan qabul qiladi. Taira tarmog‘idagi FHE imkoniyatini faqat sintetik ma’lumotlar bilan ishlating, chunki uning shifrini har kim ocha oladi.

### Universal hisob identifikatorlari {#universal-account-ids}

Hisob telefon raqami yoki elektron pochta manzilini uning qiymatini reyestrga yozmasdan o‘ziga biriktirishi mumkin. Siyosat egasi normallashtirilgan qiymatni tugunga yuboradi, tugun `OpaqueAccountId` ni hosil qiladi va kvitansiyani imzolaydi, `ClaimIdentifier` esa bu kvitansiyani mo‘ljaldagi hisobning UAID identifikatoriga bog‘laydi. Ega ham, tugun ham qiymatni ko‘radi. Qadamlar va ishonch modeli uchun [RAM-LFE](/uz/blockchain/ram-lfe.md) sahifasiga qarang.

UAID bu jarayonda shaxs va imkoniyatlar langari vazifasini bajaradi. Ma’lumotlar modelida `UniversalAccountId` xeshga asoslangan bo‘lib, 64 ta kichik harfli o‘n oltilik raqamdan iborat `uaid:<hash>` ko‘rinishida chiqariladi. Tahlilchilar faqat shu shaklni qabul qiladi. `Account` va `NewAccount` ixtiyoriy `uaid` va `opaque_ids` maydonlariga ega. Bajarish muhitidagi ro‘yxatdan o‘tkazish UAID va hisob o‘rtasida birga bir indeksni ta’minlaydi, takroriy yoki to‘qnashuvchi yashirin identifikatorlarni hamda UAID bo‘lmagan yashirin identifikatorlarni rad etadi. UAID hisobining bog‘lanishi o‘zgargan har safar bajarish muhiti o‘sha UAID uchun makonlar katalogidagi ma’lumotlar makoni bog‘lanishlarini qayta tuzadi.

Makonlar katalogi manifestlari imkoniyatlarni UAID identifikatoriga biriktiradi. `AssetPermissionManifest` da UAID, ma’lumotlar makoni, faollashtirish epoxasi va ixtiyoriy tugash epoxasi hamda ma’lumotlar makoni, dastur, metod, aktiv va AMX roli bo‘yicha chegaralangan tartibli ruxsat berish/taqiqlash yozuvlari ko‘rsatiladi. Baholashda taqiq ustun turadi: birinchi mos kelgan taqiq so‘rovni rad etadi, aks holda eng oxirgi mos kelgan ruxsat nomzodi summa cheklovi (agar bo‘lsa) bo‘yicha tekshiriladi. Bu manifestlarni `iroha app space-directory manifest` bilan e’lon qiling, muddatini tugating va bekor qiling. Imzolovchiga quyidagi ruxsatlardan biri kerak:

| Ruxsat | Doirasi |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | Bitta ma’lumotlar makonidagi har bir manifest |
| `CanPublishSpaceDirectoryManifestForUaid` | Bitta ma’lumotlar makonidagi bitta UAID |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | Bitta ma’lumotlar makonida bitta taxallus domeniga bog‘langan hisoblar |

### Shifrlangan xizmat holati {#encrypted-service-state}

Soracloud xizmat holati ochiq matnli qiymatlarni ham, mijoz yuborishdan oldin shifrlagan qiymatlarni ham qabul qiladi. Quyidagi sxemalar FHE ish yuklarini tavsiflaydi. Ularni mahalliy ravishda tuzish va tekshirish hamda yuqoridagi cheklovlar doirasida Taira tarmog‘ida ishlatish mumkin:

| Sxema | Nimani boshqaradi |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1`, `FheCiphertext` bilan | Holat kaliti prefiksi ostidagi qiymatlar FHE shifrmatnlari ekanini e’lon qiladi. |
| `FheParamSetV1` | Sxema, backend, modullar zanjiri, ko‘phad darajasi, o‘rinlar soni, xavfsizlik maqsadi, hayot sikli va parametr dayjestini ko‘rsatadi. |
| `FheExecutionPolicyV1` | Shifrmatn hajmi, ochiq matn hajmi, kirish va chiqishlar soni, ko‘paytirish chuqurligi, siljitishlar, bootstrap amallari va yaxlitlash rejimini cheklaydi. |
| `FheGovernanceBundleV1` | Qabul qilish tekshiruvi uchun bitta parametrlar to‘plamini bitta bajarish siyosati bilan birlashtiradi. |
| `FheJobSpecV1` | Shifrmatn holati kalitlari va kommitmentlari ustidagi deterministik `Add`, `Multiply`, `RotateLeft` yoki `Bootstrap` ishini tavsiflaydi. |
| `CiphertextQuerySpecV1` | Faqat shifrmatndan iborat holatni xizmat, bog‘lanish, kalit prefiksi, natijalar cheklovi, metama’lumotlar darajasi va ixtiyoriy tarkibga kirish isboti bo‘yicha so‘raydi. |
| `DecryptionRequestV1` | Shifr ochish vakolati siyosati doirasida bitta shifrmatn kommitmentining mazmunini oshkor qilishni so‘raydi. |

`FheJobSpecV1::validate_for_execution` qabul qilishdan oldin vazifa, bajarish siyosati va parametrlar to‘plami bir-biriga mosligini tekshiradi. U har bir amalga xos qoidalarni ham qo‘llaydi: qo‘shish va ko‘paytirish uchun kamida ikkita kirish, siljitish va bootstrap uchun esa aynan bitta kirish kerak; so‘ralgan chuqurlik, siljitishlar soni, bootstrap amallari soni, kirishlar soni, foydali yuk baytlari va deterministik chiqish hajmi siyosat chegaralaridan oshmasligi shart. Shifrmatn so‘rovi natijalari ochiq matnli qatorlarni qaytarmasligi shart.

UAID shifrlangan matn ham, FHE siyosatining o‘zi ham emas. U hisobni, yashirin identifikator da’volarini va xizmat yoki ma’lumotlar makoni jarayoniga ruxsat beradigan Makon katalogi bog‘lanishlarini topish uchun ishlatiladigan barqaror hisob imkoniyati tayanchidir. FHE sxemalari shifrlangan foydali yukni qabul qilish va bajarishni parametrlar to‘plami, bajarish siyosati, shifrlangan matn majburiyatlari va shifrni ochish vakolati siyosatlari orqali alohida boshqaradi.

Tegishli Torii interfeyslari:

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

Ochiq metama’lumotlar chegarasi sxemalarda aniq ko‘rsatilgan: UAID bog‘lanishlari, mazmuni yashirin identifikator yozuvlari, manifest hayot sikli, holat kaliti dayjestlari, shifrmatn hajmlari, shifrmatn kommitmentlari, siyosat nomlari, parametrlar to‘plami versiyalari, vazifa amallari, chiqish holati kalitlari va oshkor qilish so‘rovi metama’lumotlari ko‘rinishi mumkin. Identifikatorlarning ochiq matni, shifri ochilgan holat, modelning kirish va chiqishlari hamda FHE maxfiy kalitlari bu ochiq so‘rov yozuvlariga kirmaydi.

## Ekspluatatsiya uchun nazorat ro‘yxati {#operational-checklist}

- Generatsiya qilingan xizmat oilalarini maqsadli Torii tugunidagi `/openapi.json` orqali tasdiqlang, ommaviy mahalliy SoraFS CID va well-known marshrutlarini esa bevosita sinab ko‘ring.
- Soracloud joylashtirish manifestlari, SoraFS manifestlari, SoraDNS nom aniqlovchilar katalogi yozuvlari, SoraNet uzatuvchilar katalogi yozuvlari hamda DA pin niyatlari yoki mavjudlik kommitmentlariga boshqaruvga daxldor artefaktlar sifatida qarang.
- Bitta tarmoqdagi barcha validatorlarda bir xil SORA Nexus profilidan foydalaning.
- Inrou ildiz tomi va ma’lumotlar tomlarini tugunning o‘ziga xos, tasodifiy tanlangan mahalliy yo‘llarga tayanmasdan, manifestlarda ko‘rsating.
- Kontent taxalluslarini amalga kiritishdan oldin SoraFS isbotini tekshirishdan foydalaning.
- Sumeragi blok tanalari holatini va yetishmayotgan foydali yuklarni tiklashni, SoraFS shlyuzi rad etishlarini, SoraDNS RAD ma’lumotlarining yangiligini va Soracloud bosqichma-bosqich chiqarish holatini monitoring qiling.
- Ommaviy sinov tarmog‘idan foydalanish uchun Taira profilini ishlating va [SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md) sahifasidan boshlang.

Shuningdek qarang:

- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
- [Ma’lumot hodisalari filtrlari](/uz/blockchain/filters.md#data-event-filters)
- [So‘rovlar ma’lumotnomasi](/uz/reference/queries.md#nexus-data-availability-and-packages)
- [Mahkamlangan manba kodi tahriridagi kanonik Taira validatori konfiguratsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
