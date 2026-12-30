---
translation_locale: uz
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# O‘zaro almashtiriladigan aktivlar {#fungible-assets}

## Natija {#outcome}

O‘z tokeningizni yarating. Taira tarmog‘idagi jonli aktiv ta’riflarini ko‘rib chiqing, so‘ngra yaratilgan mahalliy tarmoqda aktivni ro‘yxatdan o‘tkazing, zarb qiling, o‘tkazing va yo‘q qiling hamda balanslarni tekshiring. Bu amaliy misolda prefikssiz kanonik Base58 aktiv ta’rifi identifikatorlari, domen ko‘rsatilgan taxalluslar, domensiz I105 hisob identifikatorlari va aniq ko‘rsatilgan komissiya to‘lovi ishlatiladi.

## Dastlabki talablar {#prerequisites}

- `curl`, `jq`, Node.js 24 hamda joriy `iroha`, `kagami` va `musubi` bajariladigan fayllari.
- Taira tarmog‘iga faqat o‘qish uchun kirish.
- Yozish qadamlari uchun [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasida yaratilgan mahalliy tarmoq; `./localnet/client.toml` fayli va Torii manzili `http://127.0.0.1:8080` bo‘lishi kerak.

## Qadamlar {#steps}

### 1. Taira ta’riflarini imzolovchisiz ko‘rib chiqish {#_1-inspect-taira-definitions-without-a-signer}

Aktiv ta’rifida shaffof bo‘lmagan Base58 ID, ko‘rsatiladigan nom, chiqarish siyosati, raqamli aniqlik, ixtiyoriy taxallus, egasi, unga egalik qiluvchi ixtiyoriy domen yoki ma’lumotlar makoni, balans siyosati va umumiy miqdor bo‘ladi. Muayyan qoldiqda uni saqlovchi hisob va ixtiyoriy ma’lumotlar makoni doirasi ham mavjud.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript shaklini `node taira-assets.mjs` bilan ishga tushiring. Ommaviy aktiv identifikatorlari oddiy Base58 qiymatlaridir; `cookbook_credit#docs.universal` kabi o‘qiladigan qiymat esa shu identifikatorlardan biriga olib boradigan taxallusdir.

### 2. Mahalliy vakolatli hisob va oluvchini tayyorlash {#_2-prepare-the-local-authority-and-destination}

Har bir aktiv ta’rifi uni yaratgan hisobga tegishli domenda bo‘ladi. Mahalliy mijoz hisobi uchun domen oling:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Mijozning hisob identifikatorini uning ochiq kalitidan hosil qiling, keyin aktivni oladigan ikkinchi hisobni yarating. Hech qanday maxfiy kalit ekranga chiqarilmaydi.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Bu tarmoqda boshqa amaliy misolni allaqachon bajargan bo‘lsangiz, `musubi`, `kagami` va `account register` buyruqlarini o‘tkazib yuboring, faqat o‘zgaruvchilarni belgilang.

### 3. Sonli aktiv ta’rifini ro‘yxatdan o‘tkazish {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` kabi taxallus odamlarga Base58 identifikatori o‘rniga o‘qiladigan nomdan foydalanish imkonini beradi. Domen egasi shu domendagi aktiv taxalluslarini boshqarish ruxsatini o‘ziga berishi mumkin:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI `payload` ni faqat bo‘shliqlarsiz [kanonik JSON](/uz/blockchain/metadata.md#json-input-for-the-cli) ko‘rinishida qabul qiladi.

Ta’rifni ro‘yxatdan o‘tkazing. `2` aniqligi verguldan keyin ikkita kasr raqamiga ruxsat beradi; `--mint-once` ko‘rsatilmasa, standart `Infinitely` siyosati saqlanadi.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Identifikator yopiq tarmoq uchun misol sifatida berilgan. Taira tarmog‘idagi ta’rifga o‘zining identifikatori va hisobingiz u yerda ijaraga olgan domen kerak. Rust tilida `AssetDefinitionId::derive_from_components(domain, name)` domeningiz va aktiv nomidan yaroqli identifikator hosil qiladi.

### 4. Zarb qilish, o‘tkazish va yo‘q qilish {#_4-mint-transfer-and-burn}

Barcha yozish buyruqlari komissiya to‘lovchi hisob sifatida vakolatli hisobni aniq tanlaydi. CLI imzolashdan oldin aynan shu tranzaksiya uchun smeta oladi va standart holatda natijani kutadi.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Yo‘q qilishdan keyin manba balansi `64.50`, oluvchi balansi `25.50` va umumiy miqdor `90.00` bo‘lishi kerak.

::: warning Ruxsat chegarasi

Taira-da har bir yozish amali uchun `--fee-payer authority` dan foydalaning; CLI imzolashdan oldin Taira to‘lov aktividagi aniq to‘lov narxini oladi. Ro‘yxatdan o‘tkazish uchun ta’rifning `--domain` domeniga egalik qilish kerak, taxallus uchun esa `CanManageAssetDefinitionAlias` ham zarur. Chiqarish ta’rifga egalik qilishni yoki `CanMintAssetWithDefinition` yoxud `CanMintAssetToAccount` ruxsatiga ega bo‘lishni talab qiladi; o‘tkazish va muomaladan chiqarish esa manba qoldig‘i ustidan vakolatni talab qiladi. Kran moliyalashtirgan hisob avtomatik ravishda emitent bo‘lib qolmaydi.

:::

## Tekshirish {#verify}

Ikkala aniq balansni, so‘ngra ta’rifni o‘qing. Muvaffaqiyat mezoni — amaldan keyingi holatni o‘qiydigan shu so‘rovlar; yuborish kvitansiyasining o‘zi mezon emas. Oxirgi buyruq barcha egalarni sanab beradi:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Ilovadagi tekshiruvlar sonli qiymatlarni ikkilik suzuvchi nuqtali sonlar sifatida emas, qat’iy nuqtali o‘nli sonlar sifatida solishtirishi va hisob bilan birga ta’rif identifikatorini ham tekshirishi kerak.

## Muammolarni bartaraf etish {#troubleshooting}

- `#` belgisi bor identifikator kanonik aktiv ta’rifi identifikatori emas, balki taxallus yoki aniq balans yozuvidir. `--definition` bilan prefikssiz Base58 qiymatini ishlating yoki bog‘langan taxallusni `--definition-alias` bilan bering.
- `Scale` xatolari miqdorda ta’rif ruxsat berganidan ko‘p kasr raqami borligini bildiradi.
- `Mintability` sababli rad etish `Once`, `Not` yoki `Limited(n)` siyosati bo‘yicha zarb qilish imkoniyati tugaganini yoki unga ruxsat yo‘qligini bildiradi. Tarixni qayta yozmang; ta’rif so‘rovi qaytargan siyosatdan foydalaning.
- Standart holatda ro‘yxatdan o‘tmagan hisob identifikatoriga o‘tkazma shu hisobni yaratadi. Tarmoq buni o‘chirib qo‘yishi mumkin, shuning uchun 2-qadamda avval oluvchi hisob ro‘yxatdan o‘tkaziladi.
- `Can't register asset definition` imzolovchi `--domain` da ko‘rsatilgan domenga egalik qilmasligini bildiradi. `CanManageAssetDefinitionAlias` haqidagi xato taxallus ruxsati berilmaganini bildiradi.
- Komissiya rad etilishi ko‘rsatma bajarilishidan oldin yuz beradi. To‘lovchini tanlang va uning XOR balansini tekshiring.
- Mahalliy tarmoqdagi qat’iy belgilangan ta’rif oldingi ishga tushirishdan qolgan bo‘lsa, yangi mahalliy tarmoq yarating yoki uning mavjud holati bilan davom eting. Base58 identifikatori o‘rniga hech qachon noto‘g‘ri tuzilgan tasodifiy satr qo‘ymang.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi aktiv hayot sikli integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Qat’iy belgilangan kommitdagi Rust tilida aktiv yaratish misollari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Aktivlar](/uz/blockchain/assets.md)
- [Ko‘rsatmalar](/uz/blockchain/instructions.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
- [JavaScript va TypeScript](/uz/guide/tutorials/javascript.md)
