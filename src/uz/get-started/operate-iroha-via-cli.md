---
translation_locale: uz
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 3 bilan CLI orqali ishlash {#operate-iroha-3-via-cli}

`iroha` bajariladigan fayli — Iroha 3 uchun buyruqlar satri mijozi. Undan reyestr holatini so‘rash, tranzaksiyalar yuborish va operator so‘nggi nuqtalarini ko‘zdan kechirish uchun foydalaning.

## 1. Dastlabki talablar {#_1-prerequisites}

Avval mahalliy tarmoqni ishga tushiring:

- [Iroha 3 ni ishga tushirish](./launch-iroha.md)

Quyidagi misollarda `iroha` buyrug‘i `PATH` da mavjud deb hisoblanadi va [Iroha 3 ni ishga tushirish](./launch-iroha.md) sahifasida yaratilgan mahalliy tarmoqning mijoz konfiguratsiyasi ishlatiladi:

```bash
./localnet/client.toml
```

## 2. CLI vositasini dastlabki sozlash {#_2-basic-cli-setup}

Yuqori darajadagi yordamni ko‘rsating:

```bash
iroha --help
```

Har bir guruh va buyruqning o‘z yordami bor, masalan `iroha ledger asset --help`. CLI quyidagi yuqori darajali buyruq guruhlariga bo‘lingan:

| Guruh | Nima uchun ishlatiladi |
| --- | --- |
| `account` | hisoblar, ularning metama’lumotlari, rollari, ruxsatlari va tarixi |
| `ledger` | domenlar, aktivlar, NFT, rollar, parametrlar, ko‘p imzoli hisoblar, bloklar va hodisalar |
| `tx` | tranzaksiya holati, paketlar va tranzaksiya yordamchilari |
| `explorer` | filtrlar va sahifalash bilan eksplorer oqimlari |
| `trigger` | triggerlarni ro‘yxatdan o‘tkazish, ko‘rib chiqish va ishga tushirish |
| `contract` | shartnoma kodi, taxalluslar, chaqiruvlar, ko‘rish funksiyalari va mahalliy nosozliklarni tuzatish |
| `app` | taxallusni sozlash va boshqaruv kabi ilova API yordamchilari |
| `dataspace` | ma’lumotlar makoni ta’rifini rejalashtirish, qo‘llash va tekshirish |
| `ops` | operator diagnostikasi |
| `taira` | Taira sinov tarmog‘i: diagnostika, kran va ulanish |
| `tools` | manzillarni aylantirish, kalit yordamchilari va dasturchilar uchun boshqa vositalar |
| `offline`, `soracloud`, `sccp` | oflayn kodlovchilar va hisobotlar, SoraCloud ilova xizmatlari hamda SORA zanjirlararo o‘tkazmalari va isbotlari |

Global parametrlar guruh nomidan oldin yoziladi:

| Parametr | Ta’siri |
| --- | --- |
| `--config <PATH>` | mijoz konfiguratsiyasini tanlaydi |
| `--fee-payer authority` | tranzaksiya komissiyasini imzolovchi hisob to‘laydi; yuboriladigan har bir tranzaksiya uchun komissiya to‘lovchi hisob aniq ko‘rsatilishi kerak |
| `--output-format text` yoki `json` | chiqish formatini tanlaydi; standart holatda terminalda matn, kanalda (pipe) esa JSON |
| `--machine` | qat’iy avtomatlashtirish rejimi: JSON chiqishi va zaxira konfiguratsiyasiz ishlash |

Buning o‘rniga homiy to‘lashi uchun `--fee-payer sponsor` ni homiyning `--fee-program` va `--fee-program-revision` qiymatlari bilan ishlating.

## 3. Ommaviy Taira sinov tarmog‘ini sinab ko‘rish {#_3-try-the-public-taira-testnet}

Mahalliy tugunni ishga tushirish yoki imzolovchi yaratishdan oldin Taira tarmog‘ida faqat o‘qiydigan tekshiruvlarni sinab ko‘rishingiz mumkin. Bu buyruqlar ochiq Torii JSON marshrutlaridan foydalanadi va sinov tarmog‘i XOR tokenlarini sarflamaydi.

Taira holatini tekshiring:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Autentifikatsiyadan o‘tmagan o‘quvchiga ko‘rinadigan domenlarni ro‘yxatlang:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Bir nechta aktiv ta’rifi va ularning joriy taklif hajmini chiqaring:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Agar sizda joriy `iroha` bajariladigan fayli bo‘lsa, Taira diagnostika yordamchisini ishga tushiring:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml` faylini faqat imzolanadigan buyruqlarni sinashga tayyor bo‘lganda yarating. Konfiguratsiya uchun [SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md), kran uchun [Taira tarmog‘ida sinov XOR olish](/uz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) sahifasiga qarang. Kran hisobga mablag‘ tushirmaguncha Taira tarmog‘ida yozish buyruqlarini ishga tushirmang.

Balans ko‘ringandan keyin kichik tranzaksiya yuboring:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Reyestrning asosiy buyruqlari {#_4-basic-ledger-commands}

Barcha domenlar ro‘yxatini chiqaring:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Ro‘yxat buyruqlarining parametrlari bir xil: `--filter`, `--sort`, `--select`, `--limit` va `--cursor`. Masalan, aktiv ta’riflarini faqat ikkita maydon bilan ko‘rsating:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Mijoz hisobining XOR balansini o‘qing:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Oddiy ping tranzaksiyasini yuboring:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Tranzaksiya yuboradigan buyruq komissiyani oldindan hisoblaydi, imzolaydi, yuboradi va tranzaksiya qo‘llanguncha kutadi. Kvitansiyada uning `hash` qiymati bo‘ladi. Undan tranzaksiyani qayta topish uchun foydalaning:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

So‘nggi bloklardan birini o‘qing yoki blok hodisalariga obuna bo‘ling:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` har bir hodisani Base64 bilan kodlangan Norito ko‘rinishida chiqaradi. Hodisalarni JSON ko‘rinishida o‘qish uchun [hodisalar oqimi marshrutidan](/uz/cookbook/stream-events.md) foydalaning.

### Domen yaratish {#create-a-domain}

Domen ijaraga olinadigan nomdir, shuning uchun `ledger domain` guruhida `register` buyrug‘i yo‘q. Musubi hamyoni bir yillik ijara haqini oldindan hisoblaydi, to‘laydi va domenni hisobingizga ro‘yxatdan o‘tkazadi:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` imzolovchini Musubi hamyonining yopiq omboriga `local` nomi bilan nusxalaydi. `--wallet` ko‘rsatilmasa, ikkala buyruq ham `default` nomli hamyondan foydalanadi.

`iroha` mijozi ham xuddi shu ishni siz avval ko‘rib chiqadigan JSON niyat fayli asosida bajara oladi. Niyat tuzilishi [SNS registratori API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) sahifasida tavsiflangan. Rejani bir daqiqa ichida qo‘llang yoki uni qayta yarating:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Niyat ma’lumotlar makoni identifikatorini, egasining kanonik hisobini, ijara muddatini va joriy narx smetasining himoya qiymatini mahkamlaydi. Himoya qiymatlarini boshqa tarmoqdan qo‘lda ko‘chirmang.

## 5. Operator buyruqlari {#_5-operator-commands}

Konsensus operator buyruqlari validatorlar qabul qiladigan kalitni talab qiladi. Uni `client.toml` faylida saqlamang va faqat egasi o‘qiy oladigan faylni aniq ko‘rsating. Yo‘l mutlaq bo‘lishi kerak. Yaratilgan mahalliy tarmoqda bunday kalit bor:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Navbat, konveyer, saylov va yo‘laklarning ishonchli manba hisoblanmaydigan diagnostikasi:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Konsensus yo‘laklari va bu tugunning har biridagi holati:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Validatorlarning qoidabuzarligi haqida qayd etilgan dalillar:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

`ops sumeragi params` kabi ba’zi operator buyruqlari uchun `developer` yoki `full` [telemetriya profiliga](/uz/reference/torii-endpoints.md#telemetry-profiles) ega tugun ham kerak. Yaratilgan mahalliy tarmoq `extended` profilidan foydalanadi. Zanjirdagi parametrlarni operator kalitisiz o‘qish uchun quyidagidan foydalaning:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Keyingi qadamlar {#_6-where-to-go-next}

- [Amaliy misollar to‘plami](/uz/cookbook/)
- [SDK o‘quv qo‘llanmalari](/uz/guide/tutorials/)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
- [Iroha bajariladigan fayllari bilan ishlash](/uz/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

To‘liq buyruqlar ma’lumotnomasini Markdown fayliga yozish uchun quyidagini ishga tushiring:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
