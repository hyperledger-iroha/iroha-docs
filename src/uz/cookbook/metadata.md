---
translation_locale: uz
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Metama’lumotlar {#metadata}

## Natija {#outcome}

Taira tarmog‘ida metama’lumotlarni o‘qing, komissiya to‘lovi aniq ko‘rsatilgan tranzaksiya bilan hisobning bitta metama’lumot qiymatini belgilab, tekshiring va qiymatni yana olib tashlang. Metama’lumotlar — hisob, domen, aktiv ta’rifi, NFT yoki triggerda saqlanadigan JSON qiymatlarining kichik xaritasi.

## Dastlabki talablar {#prerequisites}

- `curl`, `jq`, Python 3.11 yoki undan yangi versiya va joriy `iroha` CLI vositasi.
- [Taira tarmog‘iga ulanish](./connect-to-taira.md) sahifasida yaratilgan, hisobiga mablag‘ kiritilgan `taira.client.toml`.
- Maqsadli hisob metama’lumotlari ustidan vakolat. Misolda maqsad sifatida sozlangan vakolatli hisobning o‘zi olingan; boshqa hisob uchun aniq ruxsat kerak.

## Qadamlar {#steps}

### 1. Metama’lumotlarni imzolovchisiz o‘qish {#_1-read-metadata-without-a-signer}

Metama’lumotlar — `Name` kalitlarini JSON qiymatlariga moslaydigan, tekshiriladigan to‘plam. Bo‘sh to‘plamlar va filtrlangandan keyingi bo‘sh natija to‘g‘ri hisoblanadi.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Metama’lumotlardan kichik tavsifiy yoki indekslash maydonlari uchun foydalaning. Katta foydali yuklarni reyestrdan tashqarida saqlang va o‘rniga dayjest, URI yoki SoraFS havolasini yozing.

### 2. Maqsadli hisobni hosil qilish {#_2-derive-the-target-account}

Taira konfiguratsiyasidan faqat ochiq kalitni o‘qing va uni domensiz kanonik I105 shakliga o‘tkazing.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Bitta JSON qiymatini belgilash {#_3-set-one-json-value}

Standart kirishdan o‘qilgan JSON hisobning `cookbook_profile` qiymatiga aylanadi. U [kanonik JSON](/uz/blockchain/metadata.md#json-input-for-the-cli) bo‘lishi shart: kalitlari saralangan, bo‘shliqlarsiz va oxirida satr uzilishisiz. Umumiy `--metadata <PATH>` parametri boshqacha: u xaritani hisobga emas, tranzaksiyaning o‘ziga biriktiradi.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI imzolashdan oldin Taira to‘lov aktividagi aniq to‘lov narxini oladi, so‘ng tranzaksiyani yuboradi va natija qaytarishdan oldin Applied yakuniy holatini kutadi.

::: warning Ruxsat chegarasi

Har bir obyektni kim o‘zgartirishi mumkinligini tarmoq ijrochisi hal qiladi. Boshqa hisobni yangilash uchun odatda `CanModifyAccountMetadata` kerak; domenlar, aktiv ta’riflari, NFT tokenlari va triggerlarning har biri uchun alohida metama’lumot ruxsatlari bor. Mahalliy tarmoqda mashq qilish uchun xuddi shu buyruqlarni `./localnet/client.toml` va o‘sha hisobning kanonik I105 identifikatori bilan bajaring.

:::

### 4. Kalitni o‘chirish {#_4-remove-the-key}

Avval yakunlangan qiymatni o‘qing, keyin olib tashlash uchun alohida tranzaksiya yuboring.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python ilovalari uchun mos tiplangan tuzuvchilar — `Instruction.set_account_key_value` va `Instruction.remove_account_key_value`; ularni [Python o‘quv qo‘llanmasidagi](/uz/guide/tutorials/python.md#shared-setup) kutuvchi yordamchi funksiya bilan yuboring.

## Tekshirish {#verify}

Qiymat o‘rnatish tranzaksiyasidan keyin `meta get` `version: 1` ko‘rsatilgan obyektni qaytarishi shart. Olib tashlangandan keyin bevosita qidirish endi qiymat qaytarmasligi kerak:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

Hisobni alohida o‘qish metama’lumot kaliti yo‘qligini tarmoq yoki hisob xatosidan farqlaydi. Ishlab chiqarish kodi qiymat o‘rnatilgandan keyin butun JSON qiymatini ham tekshirishi kerak.

## Muammolarni bartaraf etish {#troubleshooting}

- Standart kirishda bitta to‘g‘ri JSON qiymati bo‘lishi shart. Satrlar JSON qo‘shtirnoqlarida yozilishi, obyektlar va massivlar esa to‘g‘ri tuzilgan bo‘lishi kerak.
- Metama’lumot kalitlari `Name` qiymatlari bo‘lib, tahlildan keyin ularda katta-kichik harflar farqlanadi. Sxemaning har bir o‘zgarishi uchun versiyali kalitlar yaratish o‘rniga kalit nomlarining barqaror ro‘yxatini saqlang.
- `--metadata` tranzaksiya metama’lumotlariga tegishli; u reyestr obyekti metama’lumotlarini o‘rnatmaydi. Buning uchun tegishli obyektning `meta set` quyi buyrug‘idan foydalaning.
- Yozuvdan so‘ng darhol eski qiymat qaytsa, o‘qish bir blok orqada qolgan tugunga tushgan bo‘lishi mumkin. Qayta yuborishdan oldin so‘rovni takrorlang.
- Ruxsat sababli rad etish maqsadli obyektni va vakolat chegarasini ko‘rsatadi. Mahalliy tarmoqda mashq qiling yoki aniq tokenni so‘rang; kirish nazoratini chetlab o‘tish uchun ilovaning maxfiy ma’lumotlarini ochiq metama’lumot maydoniga ko‘chirmang.
- Maxfiy kalitlar, xom shaxsiy identifikatorlar, kirish tokenlari yoki katta hujjatlarni hech qachon metama’lumotlarda saqlamang.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi metama’lumot so‘rovlari integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Qat’iy belgilangan kommitdagi Python SDK tranzaksiya tuzuvchilari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Metama’lumotlar](/uz/blockchain/metadata.md)
- [Metama’lumotlar va reyestr omborini tanlash](/uz/guide/configure/metadata-and-store-assets.md)
- [Ko‘rsatmalar ma’lumotnomasi](/uz/reference/instructions.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
