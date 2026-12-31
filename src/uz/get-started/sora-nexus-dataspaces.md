---
translation_locale: uz
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Taira va Minamoto orqali SORA Nexus uchun ilova yaratish {#build-on-sora-3-taira-and-minamoto}

SORA Nexus Iroha 3 asosida ishlaydi. Ilovangizni avval Taira tarmog‘ida ishlab chiqing va sinab ko‘ring. Asosiy tarmoq uchun alohida kalitlar, komissiya to‘lash uchun haqiqiy XOR va ishlab chiqarish muhitida ishga tushirishga ruxsat olganingizdan keyingina mijozning shu konfiguratsiyasini Minamoto tarmog‘iga ko‘chiring.

Ushbu qo‘llanmada SORA Nexus’ning ikkita ochiq tarmog‘i uchun Iroha mijozini sozlash tushuntiriladi.

- `https://taira.sora.org` manzilidagi Taira sinov tarmog‘i
- `https://minamoto.sora.org` manzilidagi Minamoto asosiy tarmog‘i

Taira tarmog‘idan integratsiya testlari, kran mablag‘i bilan sinov yozuvlari va joylashtirish mashqlari uchun foydalaning. Minamoto tarmog‘idan faqat ishlab chiqarishga tayyor asosiy tarmoq ishlari uchun foydalaning. Ikkala tarmoq ham komissiyalarni XOR bilan oladi:

- Taira ommaviy krandan olinadigan sinov tarmog‘i XOR tokenlaridan foydalanadi.
- Minamoto haqiqiy XOR ishlatadi. Minamoto uchun kran yo‘q.

## Dasturchi yo‘li {#builder-path}

| Qadam | Taira sinov tarmog‘i | Minamoto asosiy tarmog‘i |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Tarmoq holatini o‘qishni boshlash | `/status` ni kalitlarsiz so‘rang | `/status` ni kalitlarsiz so‘rang |
| Ma’lumotlar makonini tanlash | Ilovangizga o‘zining boshqariladigan ma’lumotlar makoni kerak bo‘lmasa, ochiq `universal` makonidan foydalaning | Shu ma’lumotlar makonidan faqat asosiy tarmoq tasdiqlaganidan keyin foydalaning |
| Komissiya aktivini olish | Ommaviy Taira kranidan foydalaning | XOR-ni mablag‘i bor Minamoto hisobidan yoki tasdiqlangan g‘azna jarayoni orqali oling |
| Sinov yozuvlari | Sinov uchun ajratilgan XOR mablag‘idan foydalaning | Sinov vositalarini ishlatmang; yozuvlar haqiqiy XOR sarflaydi |
| Keyingi muhitga o‘tkazish | Qayta urinish mantig‘i, monitoring va imzolovchi bilan ishlashni saqlab qoling | Alohida kalitlar, mablag‘ va reliz nazoratidan foydalaning |

Amaliy tartib quyidagicha:

1. Mijozni Taira tarmog‘iga mos yarating va ochiq `universal` ma’lumotlar makonidan foydalaning.
2. Imzolovchi qo‘shing va unga Taira krani orqali mablag‘ kiriting.
3. Nosozliklar odatiy va kuzatiladigan holga kelguncha ilova mantiqingizni Taira da sinab ko‘ring.
4. Minamoto uchun alohida imzolovchi yarating, unga haqiqiy XOR kiriting va asosiy tarmoqqa faqat o‘sha sinalgan amallarni ko‘chiring.

## Amaliy misollar to‘plami bilan davom etish {#continue-with-the-cookbook}

Bu qo‘llanmadan tarmoqni tanlash, imzolovchini sozlash va komissiyalar uchun mablag‘ kiritishda foydalaning. So‘ngra yaratmoqchi bo‘lgan ilova xatti-harakatiga mos amaliy misol bilan davom eting:

| Maqsad | Amaliy misol |
| --- | --- |
| Taira tarmog‘ini tekshirish va mijozni sozlash | [Taira tarmog‘iga ulanish](/uz/cookbook/connect-to-taira.md) |
| Birinchi yozish amalini yuborish va natijasini tekshirish | [Tranzaksiyalarni yuborish va tekshirish](/uz/cookbook/submit-and-verify-transactions.md) |
| Qiymatni ro‘yxatdan o‘tkazish, zarb qilish va ko‘chirish | [O‘zaro almashtiriladigan aktivlar](/uz/cookbook/fungible-assets.md) |
| Ilova holatini filtrlab o‘qish | [Reyestr holatini so‘rash](/uz/cookbook/query-ledger-state.md) |
| Yakunlangan o‘zgarishlarga munosabat bildirish | [Hodisalar oqimini o‘qish](/uz/cookbook/stream-events.md) |

Amaliy misollar to‘plami har bir ish jarayonini alohida yoritadi va Taira mablag‘i yoki SORA Nexus tarmog‘i haqida ma’lumot kerak bo‘lganda shu yerga havola qiladi.

## 1. Nimani sozlayotganingizni tushunish {#_1-understand-what-you-are-setting-up}

SORA Nexus tizimida ma’lumotlar makoni — muassasa yoki ilovaning holati, vakolati, boshqaruvi, maxfiylik va kirish siyosati hamda ilovalari uchun muhit. Yo‘lak ma’lumotlar makoni uchun tranzaksiya paketlarini yo‘naltiradi, tarqatadi va sertifikatlaydi. Ma’lumotlar makoni katalogi ma’lumotlar makonlarini belgilaydi. Yo‘lak katalogi yo‘laklarni alohida belgilaydi: har bir yo‘lak bitta ma’lumotlar makoniga tegishli (uning `LaneConfig.dataspace_id` qiymati), ma’lumotlar makonida esa bir nechta yo‘lak bo‘lishi mumkin. `LaneId` va `DataSpaceId` — alohida identifikatorlar. Global zanjir `0` yo‘lakni bevosita tartiblaydi; boshqa faol ochiq yo‘laklar esa global zanjir birlashtiradigan va umumiy holatga nisbatan bajaradigan tartiblangan paketlarni sertifikatlaydi. O‘zining imzolangan genezisi, holati (State), konsensus nusxasi va mahalliy yakuniyligiga ega mustaqil imzolangan ma’lumotlar makoni ildizi alohida bajarish chegarasidir; katalog yozuvi yoki yo‘lakning o‘zi bunday ildizni yaratmaydi. [Atamalar lug‘ati](/uz/reference/glossary.md#data-space) ga qarang.

Mijoz faqat `client.toml` ni o‘zgartirish bilan yangi ochiq ma’lumotlar makonini yaratmaydi. Mijozni sozlash ikki ishni bajaradi:

1. mijozni to‘g‘ri Torii so‘nggi nuqtasiga yo‘naltiradi
2. tarmoq identifikatori va imzolovchi hisobni mahkamlaydi

Hisob identifikatori domenga ham, ma’lumotlar makoniga ham bog‘lanmagan va `client.toml` faylida ularning hech biri uchun sozlama yo‘q. Ma’lumotlar makonini siz ishlatadigan nomlar orqali tanlaysiz. Ko‘pchilik ilovalar uchun ochiq `universal` ma’lumotlar makonidan boshlang. Domen nomi `domain.dataspace` ko‘rinishida bo‘ladi, masalan:

```text
wonderland.universal
```

Tashkilotingizga yangi ma’lumotlar makoni kerak bo‘lsa, ma’lumotlar makoni ta’rifini rejalashtiring va qo‘llang. Quyidagi [Yangi ma’lumotlar makonini yaratish](#_8-provision-a-new-dataspace) bo‘limiga qarang.

## 2. Ommaviy Torii so‘nggi nuqtasini tekshirish {#_2-check-the-public-torii-endpoint}

Imzolovchini sozlashdan oldin maqsadli so‘nggi nuqta ishlayotganini tekshiring.

Taira uchun:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Minamoto uchun:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Tugun taqdim etgan ma’lumotlar makoni va yo‘lak ko‘rinishini tekshiring:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Asosiy tarmoq uchun xuddi shu buyruqni `https://minamoto.sora.org/status` bilan ishlating.

## Agentlar uchun Taira MCP {#taira-mcp-for-agents}

Taira agentlarning bajarish muhitlari uchun Torii tarkibiga o‘rnatilgan Model Context Protocol (MCP) ko‘prigini ham taqdim etadi. Undan agentga avval maxsus Torii mijozini yaratmasdan sinov tarmog‘idan jonli ma’lumot o‘qish, skriptli diagnostika yoki qattiq nazorat ostidagi yozish mashqlari kerak bo‘lganda foydalaning.

| Sozlama | Qiymat |
| --- | --- |
| MCP so‘nggi nuqtasi | `https://taira.sora.org/v1/mcp` |
| Tarmoqning ildiz manzili | `https://taira.sora.org` |
| Mo‘ljallangan foydalanish | Taira sinov tarmog‘idan o‘qish va kran mablag‘i bilan yozish mashqlari |
| Protokol versiyasi | `2026-07-28`, holatsiz; so‘nggi nuqta faqat `POST` ni qabul qiladi |
| Ishlab chiqarishdagi muqobili | Minamoto `https://minamoto.sora.org/v1/mcp` dan foydalanadi. Reliz nazoratlaringiz yozishni tasdiqlamaguncha uni alohida, faqat o‘qish uchun yozuv sifatida saqlang |

Imzolash materialini qo‘shishdan oldin ko‘prikni tekshiring:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` joylashtirilgan tizimda MCP yoqilmaganini bildiradi.

Bu URL manzilini agentning bajarish muhitida foydalanuvchining mahalliy MCP serveri sifatida sozlang. Agentning MCP konfiguratsiyasi, API tokenlari, uzatilgan autentifikatsiya sarlavhalari, `authority` yoki `private_key` qiymatlarini bu hujjatlar repozitoriysiga ham, ilova repozitoriysiga ham kommit qilmang.

Taira bilan yaxshi ishlaydigan agent promptlari qoidalari:

- MCP serveridagi vositalarni chaqirishdan oldin ularning ro‘yxatini oling va har bir yangi ish jarayonidan oldin ro‘yxatni qayta oling. Server vositalardagi o‘zgarishlarni o‘zi yubormaydi.
- Xom `torii.*` vositalaridan ko‘ra saralangan `iroha.*` vositalarini afzal ko‘ring.
- Faqat o‘qishdan boshlang: yozish amallarini taklif qilishdan oldin tarmoq holati, hisoblar, aktivlar, taxalluslar, bloklar, boshqaruv holati va tranzaksiya holatini ko‘zdan kechiring.
- Jonli sinov tarmog‘ini o‘zgartirishdan oldin insonning aniq ko‘rsatmasini talab qiling. Oldindan imzolangan tranzaksiya o‘ramlari uchun `iroha.transactions.submit_and_wait` dan foydalaning, shunda agent faqat yuborish bilan cheklanmay, natijani ham kutadi.
- Agent javobida tranzaksiya xeshlari, yakuniy holat va serverning tekshiruv xatolarini qisqacha bayon qiling.

### Agentlar bilan ishlab chiqish jarayoni {#development-workflow-with-agents}

Agentlardan Iroha mijozlari, tranzaksiya tuzuvchilari, diagnostika skriptlari va sinov tarmog‘i bo‘yicha ish yo‘riqnomalarini ishlab chiqishda yordamchi sifatida foydalaning. Agentning vakolatini tor saqlang: u kodni ko‘zdan kechirishi, Taira holatini o‘qishi, o‘zgarishlar taklif qilishi va mahalliy testlarni bajarishi mumkin, lekin inson aniq amalni tasdiqlamaguncha jonli tarmoqni o‘zgartirmasligi kerak.

Amaliy ish tartibi quyidagicha:

1. Agentdan kod yozishdan oldin tegishli hujjatlar, SDK kodi, CLI buyrug‘i yoki MCP vositasi sxemasini ko‘zdan kechirishni so‘rang.
2. Agent avval mijozning eng kichik yo‘lini yozsin: holatni tekshirish, hisobni qidirish, taxallusni aniqlash yoki balansni ko‘rish.
3. Tranzaksiya tuzadigan kodni faqat o‘qish chaqiruvlari Taira tarmog‘ida ishlagandan keyingina qo‘shing.
4. Jonli tarmoq testlari faqat ataylab yoqilganda, masalan, `TAIRA_LIVE=1` bilan ishlasin, shunda odatdagi birlik testlari hech qachon sinov tarmog‘i mablag‘ini sarflamaydi va tarmoq mavjudligiga bog‘liq bo‘lmaydi.
5. Agent biror tranzaksiyani yuborishdan oldin tarmoqning ildiz manzili, zanjir, vakolatli hisob, ko‘rsatmalar xulosasi, komissiya aktivi va kutilayotgan holat o‘zgarishini ma’lum qilishini talab qiling.
6. Yaratilgan kodni CI yoki asosiy tarmoq ish jarayonlariga o‘tkazishdan oldin unda sirlar bilan ishlash, qayta urinish, idempotentlik va rad etishlarni qayta ishlashni ko‘rib chiqing.

Ishlab chiqish uchun foydali, faqat o‘qiydigan MCP vositalariga hisob aktivlarini qidirish, taxallusni aniqlash, blokni qidirish, tranzaksiyani qidirish, tranzaksiyalar ro‘yxati va konveyer holatini tekshirish kiradi. Imzolangan foydali yukni yuborishdan oldin ishonch hosil qilish uchun ulardan foydalaning.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Agentlar orqali tranzaksiya jarayoni {#transaction-workflow-through-agents}

MCP ko‘prigi imzolangan Iroha tranzaksiyasini yuborishi mumkin, lekin tranzaksiyaga qo‘yiladigan odatdagi talablarni bekor qilmaydi. Tranzaksiya uchun baribir to‘g‘ri vakolatli hisob, ruxsatlar, komissiya to‘lash usuli, tarmoq identifikatori va imzo kerak.

Xom Iroha tranzaksiyalari uchun avval tranzaksiya o‘ramini SDK yoki CLI bilan tuzing va imzolang, so‘ngra agentga faqat `body_base64` sifatida kodlangan kanonik imzolangan tranzaksiya baytlarini bering. Agent o‘ramni `iroha.transactions.submit_and_wait` bilan yuborishi yoki `iroha.transactions.submit` bilan yuborib, `iroha.transactions.wait` bilan natijasini so‘rab turishi mumkin.

Maxfiy kalitlarni agentga beriladigan promptga qo‘ymang. Agar agent tranzaksiya tuzishi kerak bo‘lsa, uni sirlarni foydalanuvchining bajarish muhiti, tizim kalitlar ombori, apparat imzolovchi yoki versiyalarni boshqarish tizimidan chiqarilgan sinov tarmog‘i konfiguratsiya faylidan yuklaydigan mahalliy kodga yo‘naltiring. Agent kalit materialini hech qachon Markdown, sinov ma’lumotlari, jurnallar yoki kommitlarga yozmasligi kerak.

Tranzaksiyani yuborishdan oldin agentdan qisqa tranzaksiya rejasini tuzishni talab qiling:

- `network`: Taira sinov tarmog‘ining ildiz manzili va tarmoq identifikatori
- `authority`: imzolaydigan va komissiyalarni to‘laydigan hisob
- `instructions`: ro‘yxatdan o‘tkazish, zarb qilish, yo‘q qilish, o‘tkazish, metama’lumotlar, ruxsat yoki shartnoma chaqiruvi xulosasi
- `fee asset`: Taira tarmog‘ida komissiya sifatida yechib olinadigan aktiv
- `preflight reads`: hisob, aktiv balansi, ruxsatlar, taxallus yoki blok bo‘yicha allaqachon bajarilgan tekshiruvlar
- `expected result`: tasdiqlangandan keyin ko‘rinishi kerak bo‘lgan holat
- `idempotency`: xuddi shu so‘rov qayta yuborilsa nima sodir bo‘lishi

Yuborilgandan keyin agent yakuniy holatni kutsin, so‘ngra holat o‘zgarishini o‘qish so‘rovi bilan tekshirsin. Foydali yakuniy hisobot quyidagilarni o‘z ichiga oladi:

- tranzaksiya xeshi
- yakuniy holat: `Applied`, `Rejected` yoki `Expired`
- mavjud bo‘lsa, blok yoki eksplorer tafsilotlari
- tekshirish uchun bajarilgan o‘qishlar natijalari
- rad etish xabari va muvaffaqiyatsizlik ruxsatlar, komissiyalar, tekshiruv, eskirgan holat yoki so‘nggi nuqta mavjudligi bilan bog‘liqqa o‘xshash-o‘xshamasligi

Himoya shartlari qo‘shilgan prompt namunasi:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

Imzolangan o‘ram allaqachon tayyor bo‘lganda:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Taira MCP ko‘prigini sinov tarmog‘ining ommaviy boshqaruv interfeysi deb hisoblang. Taira kalitlari, sinov XOR tokenlari, kran hisoblari va sinov imzolovchilari vaqtinchalik bo‘lib, Minamoto kalitlari va ishlab chiqarish relizi jarayonlaridan alohida turishi kerak.

## Hoziroq sinab ko‘rish mumkin bo‘lgan sodda misollar {#toy-examples-you-can-try-now}

Boshqacha ko‘rsatilmagan bo‘lsa, bu misollar faqat o‘qiydi. Ular kalitlarni yaratishdan oldin ham ishlaydi va ularni ikkala ommaviy tarmoqda ham bemalol bajarish mumkin.

Taira sinov tarmog‘i va Minamoto asosiy tarmog‘ining ishchi holatini solishtiring:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

Taira’ning har bir yo‘lagini uning ma’lumotlar makoni va ko‘rinuvchanligi bilan birga sanab chiqing:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Asosiy tarmoq holati kerak bo‘lganda xuddi shu buyruqni Minamoto uchun bajaring:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Boshqaruv paneli, bot yoki joylashtirishni tekshirish uchun kichik Node.js holat tekshiruvchisini yarating:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

Yozish bo‘yicha birinchi sinov Taira kranidan mablag‘ talab qilish bo‘lishi kerak. U sinov tarmog‘i XOR tokenlaridan foydalanadi va hech qachon Minamoto tarmog‘iga yo‘naltirilmasligi kerak.

## 3. Taira mijoz konfiguratsiyasini yaratish {#_3-create-a-taira-client-config}

Eng tez yo‘l — Musubi hamyoni. U kalit yaratadi, Taira tarmog‘idan tarmoq identifikatorini o‘qiydi va tayyor mijoz konfiguratsiyasini loyihangizdan tashqarida saqlaydi:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

Saqlangan konfiguratsiyani `iroha` mijoziga bering:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

O‘zingiz boshqaradigan konfiguratsiya fayli kerak bo‘lsa, kalitlar juftini yarating:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

Kalitlar katalogi yonida `taira.client.toml` faylini yarating:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| Sozlama | Ma’nosi |
| --- | --- |
| `chain` | Taira zanjir identifikatori |
| `network_id` | Taira genezis blokining xeshi; har bir imzo unga bog‘langan |
| `[account].profile` | Taira manzil formatini tanlaydi; uni zanjir identifikatori ham, xost nomi ham tanlamaydi |
| `public_key` | `public.key` faylining mazmuni |

Taira qayta boshlanganda tarmoq identifikatori o‘zgaradi. O‘zingizdagi qiymatni tarmoq xabar qilayotgan qiymat va operatorning e’loni bilan solishtiring:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Faqat o‘qiydigan tekshiruvni bajaring:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Yozish testlaridan oldin ommaviy Taira diagnostikasini ishga tushiring:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Tranzaksiya yuborishdan oldin Taira hisobini kran orqali mablag‘ bilan ta’minlang. [Taira tarmog‘ida sinov XOR olish](#_4-get-testnet-xor-on-taira) sahifasiga qarang.

Hisobga mablag‘ tushgandan keyin kichik sinov tranzaksiyasini yuboring:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

Buyruq komissiyani oldindan hisoblaydi, imzolaydi, yuboradi va tranzaksiya qo‘llanguncha kutadi. Taira umumiy ommaviy sinov tarmog‘i bo‘lgani uchun to‘lib qolgan tranzaksiyalar navbati tranzaksiyani kechiktirishi yoki rad etishi mumkin. `taira doctor` navbat to‘lganini xabar qilsa, nosozlikni konfiguratsiya xatosi deb hisoblashdan oldin kuting. DNS, TLS va `status = "fail"` diagnostikalari navbat muammosi emas.

## SORA Nexus hisob identifikatorini yaratish {#generate-a-sora-nexus-account-id}

SORA Nexus hisob identifikatori kanonik I105 manzildir. U hisobning ochiq kalitiga kommitmentni maqsadli tarmoq prefiksi bilan birga kodlaydi, shuning uchun kalitni oshkor qilmaydi. Bir xil ochiq kalit Taira va Minamoto tarmoqlarida turli identifikatorlarga kodlanadi, ishlab chiqarish foydalanuvchilari esa Minamoto uchun alohida kalitlar jufti yaratishi kerak.

Hisobni boshqaradigan Ed25519 kalitlar juftini yarating yoki yuklang:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Ochiq kalitni Taira hisob identifikatoriga o‘giring:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Minamoto ochiq kalitini asosiy tarmoq prefiksi bilan o‘giring:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

SORA Nexus API yoki CLI buyrug‘i kanonik hisob ID sini so‘ragan har joyda, masalan balans so‘rovlari, qat’iy hisob maydonlari yoki taxallus bog‘lanishlarida, hosil bo‘lgan hisob ID sidan foydalaning. Mos maxfiy kalitni mijoz sozlamasida saqlang va `[account].profile = "taira"` yoki `[account].profile = "minamoto"` bilan ayni ochiq tarmoqni tanlang.

Identifikatorni yaratishning o‘zi zanjirda mablag‘i bor hisobni yaratmaydi. Taira tarmog‘ida kran sinov tarmog‘idagi yozish amallari uchun hisobni yaratishi va unga mablag‘ kiritishi mumkin. Minamoto tarmog‘ida asosiy tarmoq uchun tasdiqlangan ro‘yxatga olish yoki g‘azna jarayonidan foydalaning.

### Kalitlarni saqlash va zaxiralash {#key-storage-and-backup}

Hisob identifikatori va ochiq kalitni ulashish mumkin. Ularga mos maxfiy kalit, parol iborasi, kalitning boshlang‘ich qiymati va tiklash materiallarini sir deb hisoblash shart.

SORA Nexus hisoblari uchun quyidagi amaliyotlarga rioya qiling:

- Maxfiy kalitlarni shifrlangan parol menejerida, apparat bilan himoyalangan kalitlar omborida yoki maxsus imzolash xizmatida saqlang. Kalitlarni versiyalarni boshqarish tizimiga kommit qilmang va ishlab chiqarish muhiti kalitlarini qobiq tarixi, jurnallar, chat, tiketlar yoki shifrlanmagan zaxira nusxalarda qoldirmang.
- Har bir kalitlar xazinasi yoki ishlab chiqarish muhiti imzolovchisi uchun yuqori entropiyali noyob parol iborasidan foydalaning. Parol iboralarini shifrlangan maxfiy kalit bilan bir faylda yoki bir zaxira to‘plamida emas, balki parol menejerida yoki bo‘lib saqlash tartibida saqlang.
- Taira va Minamoto kalitlarini alohida saqlang. Taira kalitlariga vaqtinchalik sinov materiali, Minamoto kalitlariga esa ishlab chiqarish mablag‘larini boshqarish vakolati sifatida qarang.
- Maxfiy kalit, ochiq kalit, hisob identifikatori, hisob profili hamda imzolovchini tiklash uchun kerak bo‘ladigan hisobni tiklash yoki saqlash bo‘yicha barcha qaydlarning zaxira nusxasini oling. Qaysi tarmoqqa tegishli ekani ko‘rsatilmagan maxfiy kalitni tiklash paytida xato ishlatib yuborish oson.
- Ishlab chiqarish muhiti imzolovchilari uchun kamida bitta shifrlangan oflayn zaxira nusxani va geografik jihatdan boshqa joydagi bitta shifrlangan zaxira nusxani saqlang. Zaxira nusxaga tayanishdan oldin tiklashni kichik, faqat o‘qiydigan amal bilan sinab ko‘ring.
- Maxfiy kalit, parol iborasi, zaxira tashuvchisi yoki imzolash xosti oshkor bo‘lgan bo‘lishi mumkin bo‘lsa, imzolovchining kalitini almashtiring yoki uni boshqa imzolovchi bilan almashtiring.

Batafsil ma’lumot uchun [Kriptografik kalitlarni saqlash](/uz/guide/security/storing-cryptographic-keys.md) va [Parol xavfsizligi](/uz/guide/security/password-security.md) sahifalariga qarang.

## 4. Taira tarmog‘ida sinov XOR olish {#_4-get-testnet-xor-on-taira}

Taira krani hisobingizga sinov XOR yuboradi. Hisob mavjud bo‘lmasa, uni yaratadi va tranzaksiya komissiyalarini ham to‘laydi.

Musubi hamyoni bilan hammasini bitta buyruq bajaradi:

```bash
musubi wallet fund
musubi wallet balance
```

Buyruq uzilib qolsa, u jurnal yo‘lini chiqaradi. Ikkinchi so‘rov yubormasdan o‘sha so‘rovni kuzatishda davom etish uchun bu yo‘lni `musubi wallet fund --resume <JOURNAL>` ga bering.

`taira.client.toml` faylidagi hisobga bevosita mablag‘ tushirish uchun:

1. Kran siyosatini o‘qing.
2. Talabni tayyorlang va imzolang. CLI kranning ish isboti (proof-of-work) masalasini yechadi.
3. Talabni yuboring va natijani kuting.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

Siyosatda mablag‘ni kim va qancha berishi aytiladi. Talab tayyorlashdan oldin emitentni tarmoq operatori e’lon qilgan emitent bilan solishtiring. `account_faucet_disabled` kodli `503` joylashtirilgan tizimda kran yo‘qligini bildiradi.

Siyosat imzolanmagan topish ma’lumotidir. Avtomatlashtirish har bir javobga ishonish o‘rniga kutilgan vakolat, aktiv ta’rifi va miqdorni mahkamlashi kerak. `prepare` siz bergan qiymatlardan farq qiladigan tayyorlangan tranzaksiyani rad etadi.

Jurnal katalogi yangi bo‘lishi kerak. Unda imzolangan talab turadi, shuning uchun uzilib qolgan so‘rov ikkinchi talabsiz davom etishi mumkin:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

Tranzaksiya yuborishdan oldin balansni tekshiring:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Talab qo‘llangan, lekin aktiv hali ko‘rinmayotgan bo‘lsa, yozish yuborishdan oldin kuting va o‘qishni takrorlang.

Kran ommaviy xizmatdir. So‘rov `502` qaytarsa yoki taym-aut bo‘lsa, kalitlar yoki konfiguratsiyani o‘zgartirishdan oldin kuting.

Kran faqat Taira sinov tarmog‘i mablag‘lari uchun. Sinov XOR tokenlari, kran hisoblari yoki Taira sinov imzolovchilaridan Minamoto jarayonlarida foydalanmang.

## 5. Minamoto mijoz konfiguratsiyasini yaratish {#_5-create-a-minamoto-client-config}

Minamoto’dan foydalanishdan oldin asosiy tarmoq xizmatining manzilini operator bilan aniqlashtiring va TLS sertifikati xost nomiga mos kelishini tekshiring.

Minamoto uchun alohida kalitlar juftidan foydalaning. Taira kalitlarini asosiy tarmoqda qayta ishlatmang.

`minamoto.client.toml` faylini yarating:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

Yuqori darajadagi `chain` — SORA Nexus asosiy tarmog‘ining zanjir identifikatori. `[account].profile = "minamoto"` Minamoto I105 zanjir diskriminantini tanlaydi; so‘nggi nuqtaning xost nomi ham, zanjir identifikatori ham uni o‘z-o‘zidan tanlamaydi.

Tarmoq identifikatorini asosiy tarmoq operatorlaridan ishonchli kanal orqali oling. So‘nggi nuqta uni `/v1/accounts/capabilities` manzilida ham ko‘rsatadi, lekin bu javobdan faqat solishtirish uchun foydalaning: so‘nggi nuqta o‘z haqiqiyligini o‘zi isbotlay olmaydi.

Minamoto ochiq kalitini asosiy tarmoq prefiksi bilan uning kanonik I105 hisob identifikatoriga o‘giring:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Hisob asosiy tarmoqning ro‘yxatga olish yoki boshqaruv jarayoni orqali yaratilib, unga mablag‘ kiritilmaguncha faqat o‘qish tekshiruvlarini bajaring:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Taira krani buyruqlarini Minamoto tarmog‘ida ishga tushirmang.

## 6. Minamoto hisobini XOR bilan ta’minlash {#_6-fund-a-minamoto-account-with-xor}

Minamoto komissiyalari ishlab chiqarish muhitidagi haqiqiy XOR bilan to‘lanadi va Minamoto uchun ommaviy kran yo‘q. Sozlangan hisobga asosiy tarmoqning tasdiqlangan ro‘yxatga olish jarayoni yoki g‘azna o‘tkazmasi orqali mablag‘ kiriting yoxud mablag‘i bor mavjud Minamoto hisobidan XOR qabul qiling.

Yozish amalini yuborishdan oldin kanonik hisob identifikatori va mablag‘ni faqat o‘qiydigan tekshiruvlar bilan tasdiqlang. Minamoto tarmog‘idagi XOR-ga ishlab chiqarish mablag‘i sifatida qarang: xuddi shu amalni avval Taira tarmog‘ida mashq qiling, ishlab chiqarish kalitlarini alohida saqlang va asosiy tarmoqdagi tranzaksiyani ortga qaytarish mumkin deb o‘ylamang.

Taira tarmog‘idagi XOR Minamoto komissiyalarini to‘lay olmaydi. Sinov tarmog‘i balanslari va krandan olingan mablag‘lar Minamoto tarmog‘iga o‘tmaydi.

## 7. Mavjud ma’lumotlar makonida ishlash {#_7-work-inside-an-existing-dataspace}

Ma’lumotlar makonidagi reyestr obyektlari uchun to‘liq aniqlashtirilgan domen nomlarini ishlating. Masalan, ochiq ma’lumotlar makonidagi loyiha domeni quyidagicha bo‘lishi kerak:

```text
apps.universal
```

Domen ijaraga olinadi. Mablag‘i bor hisob bo‘sh nomni bir yillik ijara haqini va tranzaksiya komissiyalarini to‘lab olishi mumkin. Musubi hamyoni ijara haqini oldindan hisoblaydi va domenni bitta qadamda ro‘yxatdan o‘tkazadi:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

Yubormasdan imzolash uchun `--prepare` qo‘shing, so‘ng chiqarilgan jurnal yo‘lini `--submit` ga bering.

Avval rejani fayl sifatida ko‘rib chiqish uchun domenni JSON niyat faylida tavsiflang va `iroha` rejalashtiruvchisidan foydalaning. Niyat maydonlari [SNS registratori API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) sahifasida tavsiflangan:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Rejani bir daqiqa ichida qo‘llang yoki uni qayta yarating. Reja o‘z tarmog‘iga, vakolatli hisobga va u tuzilgan paytdagi reyestr holatiga bog‘langan, shuning uchun Taira rejasi Minamoto tarmog‘ida ishlamaydi. Asosiy tarmoq uchun `minamoto.client.toml` bilan alohida reja yarating va tasdiqlang.

Hisob taxalluslari ayni ma’lumotlar makoni suffiksini ishlatadi:

```text
alice@apps.universal
alice@universal
```

Qat’iy hisob maydonlarida baribir kanonik I105 hisob identifikatorlari ishlatiladi. Taxalluslarga kanonik hisob identifikatorlariga olib boradigan, odam o‘qiy oladigan bog‘lanishlar sifatida qarang.

## 8. Yangi ma’lumotlar makonini yaratish {#_8-provision-a-new-dataspace}

Yangi ma’lumotlar makoni ota tarmoqni o‘zgartiradi, shuning uchun unda ota tarmoq operatori ham, ma’lumotlar makoni egasi ham ishtirok etadi. Siz ma’lumotlar makonini kichik TOML faylida tavsiflaysiz, `iroha dataspace` buyruqlari esa uni rejalashtiradi, qo‘llaydi va tekshiradi. Yangi ma’lumotlar makonini ota tarmoq validatorlari ishlatadi.

Yangi ma’lumotlar makoni — mijoz sozlamasi emas, balki o‘zining ota tarmog‘ida qayd etiladigan katalog o‘zgarishi. Qo‘llab-quvvatlanadigan buyruq — `iroha dataspace plan|apply|status`. U ota tarmoqning mavjud validatorlarida xususiy ilova uchun bitta ma’lumotlar makonini ro‘yxatdan o‘tkazadi. Bu bajarish muhiti imzolangan genezis ro‘yxatiga mos keladigan to‘rtta joriy NPoS validatoriga ega HTTPS ota tarmog‘ini talab qiladi va egasi taqdim etgan qo‘mitalar, SSH yoki chekka tugunlarda tayyorlash hamda `[monitor]` sozlamalarini rad etadi. Ota tarmoq validatorlari yangi ma’lumotlar makoni yo‘lagidagi bloklarni sertifikatlaydi; global zanjir bu bloklarni havola orqali birlashtiradi va ularning tranzaksiyalarini umumiy holatga nisbatan bajaradi, shuning uchun bu ma’lumotlar makoni mustaqil imzolangan ma’lumotlar makoni ildizi emas. Cheklangan ko‘rinish Torii o‘qishlari va gossip tarqatishni filtrlaydi, ammo ota tarmoqning har bir validatori va kuzatuvchisi baribir shu yo‘lak ma’lumotlarini bajaradi va saqlaydi: cheklangan degani maxfiy degani emas.

Bu ish jarayoni ishlab chiqarish tarmoqlari uchun tasdiqlanmagan. Uni sinov tarmog‘ida mashq qiling.

### Dastlabki talablar {#prerequisites}

| Kim | Nima kerak |
| --- | --- |
| Ota tarmoq operatori | steyk isbotidan foydalanadigan va Torii xizmatini HTTPS orqali taqdim etadigan to‘rtta validator; har bir validator uchun `Committee` guvohnomalari ro‘yxatdan o‘tgan |
| Ota tarmoq operatori | tarmoq va uning validatorlarini belgilaydigan, sizga ishonchli kanal orqali yuborilgan ishonch profili fayli |
| Ma’lumotlar makoni egasi | ma’lumotlar makonini ro‘yxatdan o‘tkazish uchun zarur bo‘lgan `CanSetParameters` ruxsatiga ega, mablag‘i bor hisob |
| Ma’lumotlar makoni egasi | validatorlar autentifikatsiyalangan o‘qish uchun qabul qiladigan operator kaliti; bu egasining kaliti emas |

Buyruqlar uchun ochiq ishonch profili ham kerak. Tarmoq operatori uni har bir ota tarmoq uchun `iroha dataspace export-profile` yordamida imzolangan genezis, genezis ochiq kaliti, to‘rtta validator tuguni yozuvi hamda mustaqil tanlangan tarmoq ID, zanjir ID va hisob diskriminantidan eksport qiladi. Uni operatordan ishonchli kanal orqali oling: oxirgi nuqtaning o‘z javoblari uning ishonch ildizini tanlay olmaydi. Validator identifikatorlari hamda ularning yig‘ma va sozlama barmoq izlari hali mos kelar ekan, profildan shu ota tarmoqdagi yangi joylashtirishlar uchun qayta foydalaning. Autentifikatsiya qilingan tarmoq o‘qishlari uchun alohida operator hisob ma’lumoti ham kerak bo‘lib, uni tanlangan validatorlar ruxsat ro‘yxatiga kiritishi shart; uni ega kalitidan alohida saqlang.

### Ma’lumotlar makonini tavsiflash {#describe-the-dataspace}

`dataspaces/payments.toml` faylini yarating:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` siz to‘laydigan hamma narsani cheklaydi: nomlar ijarasi va barcha tranzaksiyalar. Egasining kalit faylini faqat siz o‘qiy olishingiz kerak. Ma’lumotlar makoni standart holatda maxfiy bo‘ladi, nomi esa bir yilga ijaraga olinadi.

### Rejalashtirish, qo‘llash va tekshirish {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` validatorlarni, ruxsatlaringizni va mablag‘ingizni tekshiradi. So‘ng ko‘rib chiqish uchun rejani saqlaydi. U tranzaksiya yubormaydi.
- `apply` ma’lumotlar makonini ro‘yxatdan o‘tkazadi, unga egalikni beradi va nomini ijaraga oladi.
- `status` natijani tarmoqdan o‘qiydi va hech qachon tranzaksiya yubormaydi.

Buyruqlar mijoz konfiguratsiyasini talab qilmaydi. Ular o‘z holatini `~/.iroha-dataspaces` katalogida saqlaydi. Bu katalogni saqlab qoling: taym-autdan keyin o‘sha buyruqni qayta ishga tushirsangiz, u aynan o‘sha amalni davom ettiradi.

Operatsiya identifikatori tarmoq, ega va ma’lumotlar makoni nomidan hosil qilinadi, shuning uchun Minamoto kabi boshqa ota tarmoqdagi ma’lumotlar makoniga o‘z ta’rifi, ishonch profili va operatsiyasi kerak; Taira operatsiyasini asosiy tarmoqqa ko‘tarib bo‘lmaydi. To‘liq rejalashtirish va tiklash qoidalari uchun [joylashtirish shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) ga qarang.

`status` buyrug‘i `deployment_complete` ni `true` deb ko‘rsatganda amal tugagan bo‘ladi. Shundan keyin yangi ma’lumotlar makoni ochiq katalogda ham paydo bo‘ladi:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[Ma’lumotlar makonini joylashtirish spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) ishonch profili, tiklash va tekshirishni batafsil tavsiflaydi. Operatorlar har bir yo‘lakning manifesti borligini ham tekshirishi mumkin:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## Tegishli sahifalar {#related-pages}

- [Iroha 3 ni o‘rnatish](/uz/get-started/install-iroha.md)
- [Iroha 3 bilan CLI orqali ishlash](/uz/get-started/operate-iroha-via-cli.md)
- [Xususiy ma’lumotlar makoni komissiyalariga homiylik qilish](/uz/get-started/private-dataspace-fee-sponsor.md)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
- [Genezis ma’lumotnomasi](/uz/reference/genesis.md)
- [SORA Nexus texnik hujjati](/downloads/sora-nexus-whitepaper.pdf) (PDF, ingliz tilida)
