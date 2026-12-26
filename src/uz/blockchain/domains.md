---
translation_locale: uz
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Domenlar {#domains}

Domenlar — `World` tuzilmasida ro‘yxatdan o‘tgan nomli nomlar fazolari. Domen o‘zi tegishli ma’lumotlar makoni bilan aniqlashtiriladi, shuning uchun kanonik identifikator quyidagicha:

```text
domain.dataspace
```

Masalan, `payments.universal` `universal` ma’lumotlar makonidagi `payments` domenini bildiradi.

## Tuzilishi {#structure}

Ro‘yxatdan o‘tgan `Domain` quyidagilarni o‘z ichiga oladi:

- `id`: ma’lumotlar makoni ko‘rsatilgan `DomainId`
- `logo`: domen logotipi uchun majburiy bo‘lmagan `SoraFS` URI manzili
- `metadata`: ixtiyoriy kalit-qiymat ko‘rinishidagi metama’lumotlar
- `owned_by`: domenga egalik qiladigan hisob, odatda uni ro‘yxatdan o‘tkazgan hisob

Domenni hosil qilish uchun ishlatiladigan dastlabki foydali yuk — `NewDomain`. U `id`, majburiy bo‘lmagan `logo` va boshlang‘ich `metadata` ni o‘z ichiga oladi. Bajarish muhiti `owned_by` ni vakolatli hisobdan to‘ldiradi. Oddiy mijozlar bu foydali yukni bevosita yubormaydi.

## Ro‘yxatdan o‘tkazish {#registration}

Odatda domen yaratish taxallusni deklarativ sozlash jarayoni orqali bajariladi. Bunda SNS ijarasi, egasining vakolatlari, narx smetasining himoya qiymati va domen qatori bitta atomik `EnsureAlias` tranzaksiyasida bo‘ladi. `Register::Domain` faqat genezis blokida ishlaydi va `ledger domain` buyrug‘ining `register` quyi buyrug‘i yo‘q.

SDK yoki ro‘yxatga olish xizmati yordamida sirlarni o‘z ichiga olmagan `AliasSetupPlanRequestV1` niyatini yarating, so‘ngra CLI uni jonli holat asosida rejalashtirsin va aynan shu rejani yuborsin:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

Niyatda `payments.universal`, uning raqamli ma’lumotlar makoni, egasining kanonik I105 manzili, ijaraga olish muddati hamda siyosat/to‘lov bo‘yicha joriy narx smetasining himoya qiymati ko‘rsatiladi. Rejalashtiruvchining so‘nggi nuqtasi — `POST /v1/aliases/setup/plan`; u qaytargan reja tarmoqqa, vakolatli hisobga, holatga va muddatga bog‘langan. Domenni o‘chirish uchun esa [`Unregister`](/uz/blockchain/instructions.md#un-register) ishlatiladi.

Domen egasi domenni o‘chirishi, uni boshqa hisobga o‘tkazishi hamda unda aktiv ta’riflari va NFT tokenlarini ro‘yxatdan o‘tkazishi mumkin. Boshqa hisoblarga `CanUnregisterDomain` kabi [ruxsat tokeni](/uz/reference/permissions.md) kerak. Domen metama’lumotlarini egasi yoki `CanModifyDomainMetadata` ruxsatiga ega hisob [`SetKeyValue` va `RemoveKeyValue`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) bilan yangilashi mumkin.

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Hozir ommaviy Taira sinov tarmog‘ida ko‘rinadigan domenlar ro‘yxatini chiqaring:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Ommaviy yo‘laklar katalogini ma’lumotlar makoni taxalluslariga moslang:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Ilova domen mavjudligini tekshirishi kerak bo‘lganda birinchi buyruqdan foydalaning. Ma’lumotlar makoni ommaviy yoki cheklanganini, yoxud asosiy yo‘lakdan ortda qolayotganini aniqlash kerak bo‘lganda yo‘laklar katalogidan foydalaning.

Domenni sozlash komissiya to‘lanadigan yozish amalidir. Uni Taira tarmog‘ida sinashdan oldin [Taira tarmog‘ida sinov XOR olish](/uz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) sahifasida tavsiflanganidek kran orqali imzolovchiga mablag‘ tushiring:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Sinov tarmog‘ida takroriy bajarishlar uchun niyatni noyob domen nomi bilan tuzing va Taira tarmog‘ining joriy siyosati hamda komissiya aktivi bo‘yicha narx smetasining himoya qiymatidan foydalaning. Mahalliy tarmoq yoki Minamoto uchun yaratilgan rejani qayta ishlatmang.

## Boshqa obyektlar bilan bog‘liqligi {#relationship-to-other-entities}

Domenlar reyestr obyektlarini guruhlaydi va domenga tegishli ma’lumotlar uchun nomlar fazosini beradi. Aktiv ta’rifi domenga tegishli bo‘lishi mumkin, NFT va RWA identifikatorlarida domen bo‘ladi, so‘rovlar esa domenlar ro‘yxatini chiqarishi yoki domen doirasidagi obyektlarni topishi mumkin. Hisob identifikatorlarida domen bo‘lmaydi, lekin hisoblar domenlarga egalik qilishi va ta’riflari domenlar ostida joylashgan aktivlarni saqlashi mumkin.

Shuningdek qarang:

- [Global holat](/uz/blockchain/world.md)
- [Aktivlar](/uz/blockchain/assets.md)
- [Metama’lumotlar](/uz/blockchain/metadata.md)
- [Nomlash qoidalari](/uz/reference/naming.md)
