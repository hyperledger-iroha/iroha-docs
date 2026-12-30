---
translation_locale: uz
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex-semantic-review
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Iroha NFT — yagona egasi bo‘lgan noyob reyestr obyekti. Yozuvga o‘z identifikatori, metama’lumotlari, hayot sikli hodisalari va egalikni o‘tkazish semantikasi kerak bo‘lib, sonli balans kerak bo‘lmaganda NFT-dan foydalaning.

Sonli [aktivdan](/uz/blockchain/assets.md) farqli ravishda, NFT uchun aniqlik, zarb qilish siyosati yoki har bir hisobdagi miqdor bo‘lmaydi. NFT ro‘yxatdan o‘tkazilgan bitta obyekt sifatida mavjud bo‘ladi va egalik bevosita shu obyektda yuritiladi.

## Tuzilishi {#structure}

Ro‘yxatdan o‘tgan `Nft` quyidagilarni o‘z ichiga oladi:

- `id`: `NftId` identifikatori
- `content`: NFT-ni tavsiflaydigan metama’lumotlar
- `owned_by`: NFT egasi bo‘lgan hisob

`content` maydoni — `Metadata` xaritasi. Uni ixcham saqlang: unda tavsif maydonlari, barqaror havolalar, xeshlar, URI yoki SoraFS yo‘llarini saqlang. Katta hujjatlar, media yoki tez-tez o‘zgaradigan ilova holatini zanjirdan tashqarida saqlang va NFT-da faqat tekshirish mumkin bo‘lgan havolani qoldiring.

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Ommaviy Taira sinov tarmog‘ida hozir NFT yozuvlari bor-yo‘qligini tekshiring:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Tugun taqdim etadigan NFT marshrutlarini jonli OpenAPI hujjatidan tekshiring:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Bo‘sh `items` massivi ommaviy sinov tarmog‘ida to‘g‘ri javobdir. U joriy sahifada NFT yo‘qligini bildiradi, NFT ko‘rsatmalari mavjud emasligini emas.

## NFT identifikatorlari {#nft-ids}

`NftId` quyidagi matn shaklidan foydalanadi:

```text
name$domain
name$domain.dataspace
```

Masalan, `badge$docs.universal` identifikatori `docs.universal` domenidagi `badge` NFT tokenini bildiradi. Ma’lumotlar makoni ko‘rsatilmasa, tahlilchi `universal` ma’lumotlar makonidan foydalanadi, shuning uchun `badge$docs` identifikatori `badge$docs.universal` deb aniqlanadi.

NFT identifikatorlari uchun barqaror nomlardan foydalaning. Identifikator obyektni ko‘rsatmalar, so‘rovlar, ruxsatlar, hodisa filtrlari va ilova havolalarida bir xil tanitadi.

## Hayot sikli {#lifecycle}

NFT hayot sikli amallari Iroha maxsus ko‘rsatmalaridan foydalanadi:

- [`Register`](/uz/blockchain/instructions.md#un-register) boshlang‘ich `content` bilan NFT yaratadi. Imzolagan hisob uning egasi bo‘ladi.
- [`Unregister`](/uz/blockchain/instructions.md#un-register) NFT-ni olib tashlaydi.
- [`Transfer`](/uz/blockchain/instructions.md#transfer) `owned_by` ni o‘zgartiradi.
- [`SetKeyValue` va `RemoveKeyValue`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) NFT metama’lumotlarini yangilaydi.

## Mahalliy tarmoqda sinab ko‘rish {#try-it-locally}

Bu misollarda siz mahalliy tarmoqni ishga tushirgansiz va [CLI qo‘llanmasida](/uz/get-started/operate-iroha-via-cli.md) yaratilgan mijoz konfiguratsiyasiga egasiz deb hisoblanadi. Tranzaksiya yuboradigan buyruqlar komissiya to‘lovchi hisobni `--fee-payer authority` bilan ko‘rsatadi:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Yaratilgan localnet o‘z mijozi uchun ilova domenini ro‘yxatdan o‘tkazmaydi. `NFT_DOMAIN`ni imzolovchi hisob egalik qiladigan yoki unga `CanRegisterNft` ruxsati berilgan domenga sozlang. Domen yaratish uchun [Domenlar](/uz/blockchain/domains.md#registration)da tavsiflangan deklarativ `app alias setup plan` va `app alias setup apply` jarayonidan foydalaning.

NFT-ni ro‘yxatdan o‘tkazing. Bunda boshlang‘ich mazmunning JSON matni standart kirishdan o‘qiladi:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT tokenini bevosita ko‘ring, so‘ng barcha NFT ro‘yxatini chiqaring:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Metama’lumot kalitini qo‘shing va NFT-ni qayta o‘qing:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Metama’lumot kalitini olib tashlang:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Ixtiyoriy ravishda NFT aktivini o‘tkazing. Joriy egani `owned_by`dan o‘qish uchun `ledger nft get`, qabul qiluvchi hisob ID sini topish uchun esa `account list --all`dan foydalaning.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Mashqdan keyin namunaviy NFT tokenini o‘chiring. NFT domenining egasi uni hatto boshqa hisobga o‘tkazilganidan keyin ham o‘chirishi mumkin:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## So‘rovlar va hodisalar {#queries-and-events}

NFT ro‘yxatini olish uchun [`FindNfts`](/uz/reference/queries.md#assets-nfts-and-rwas), bittasini o‘qish uchun [`FindNftById`](/uz/reference/queries.md#assets-nfts-and-rwas), hisobga tegishli NFT ro‘yxatini olish uchun esa [`FindNftsByAccountId`](/uz/reference/queries.md#assets-nfts-and-rwas) dan foydalaning.

NFT-ni ro‘yxatdan o‘tkazish, o‘chirish, o‘tkazish va metama’lumotlarini yangilash NFT ma’lumot hodisalarini chiqaradi. Reyestr o‘zgarishlariga obuna bo‘lishda yoki NFT hayot sikli hodisalariga javob beradigan triggerlar tuzishda `Nft` ma’lumot hodisasi filtridan foydalaning.

## Ruxsatlar {#permissions}

Domen egasi undagi NFT ustidan nazorat qiladi. NFT egasi uni o‘tkazishi mumkin, lekin ruxsat tokenisiz uning mazmunini o‘zgartira olmaydi va uni o‘chira olmaydi:

| Amal | Standart holatda kim bajarishi mumkin | Boshqa hisob uchun token |
| --- | --- | --- |
| NFT-ni ro‘yxatdan o‘tkazish | Domen egasi | `CanRegisterNft` |
| NFT-ni ro‘yxatdan chiqarish | Domen egasi | `CanUnregisterNft` |
| NFT-ni o‘tkazish | NFT egasi yoki domen egasi | `CanTransferNft` |
| NFT mazmunini o‘zgartirish | Domen egasi | `CanModifyNftMetadata` |

Bu qoidalarga rioya etilishini tarmoqning [ijrochisi](/uz/blockchain/permissions.md#runtime-validators) ta’minlaydi, shuning uchun tarmoq uni yangilab, avtorizatsiyani o‘ziga moslashtirishi mumkin. Standart tokenlar ro‘yxati uchun [Ruxsat tokenlari](/uz/reference/permissions.md) sahifasiga qarang.

## NFT sotish {#selling-nfts}

Oddiy o‘tkazma to‘lovni undirmaydi. Ma’lumotlar modelida qat’iy narxdagi sotuv ham bor: sotuvchi NFT tokenini ma’lum narxda taklif qiladi, xaridor esa bitta qadamda ham to‘laydi, ham uni oladi. Standart ijrochi bu ko‘rsatmalarni rad etadi. [NFT takliflari](/uz/blockchain/financial-instruments.md#nft-offers) bo‘limiga qarang.

## NFT tokenlarini qachon tanlash kerak {#choosing-nfts}

Noyoblik va egalik muhim bo‘lgan yozuvlar uchun NFT-dan foydalaning:

- sertifikatlar, nishonlar, litsenziyalar va tasdiqnomalar
- a’zolik yoki kirish huquqi yozuvlari
- shaxsga bog‘langan yoki hisobga tegishli ilova yozuvlari
- zanjirdan tashqari media, hujjatlar yoki manifestlarga havolalar

O‘zaro almashtiriladigan balanslar uchun sonli aktivdan foydalaning, ma’lumot mavjud reyestr obyektining ixcham atributi bo‘lsa, oddiy [metama’lumotlardan](/uz/blockchain/metadata.md) foydalaning.

Shuningdek qarang:

- [Aktivlar](/uz/blockchain/assets.md)
- [Metama’lumotlar](/uz/blockchain/metadata.md)
- [Ko‘rsatmalar](/uz/blockchain/instructions.md)
- [So‘rovlar](/uz/blockchain/queries.md)
