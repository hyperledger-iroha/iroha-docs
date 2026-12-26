---
translation_locale: uz
translation_source: /blockchain/assets.md
translation_source_hash: 2ed64cf36a3d8b4ba0fbe7523de6954ab76aac2f30f2632842430af44583defe
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Aktivlar {#assets}

Iroha aktivi — hisobda turadigan sonli balans. Har bir aniq balans `AssetDefinition` ga ishora qiladi, bu ta’rif esa aktiv qanday nomlanishi, zarb qilinishi, ko‘rsatilishi va bo‘linishi mumkinligini belgilaydi.

## Aktiv ta’rifi {#asset-definition}

`AssetDefinition` quyidagilarni o‘z ichiga oladi:

- `id`: aktiv ta’rifining kanonik manzili
- `name`: odam o‘qiy oladigan ko‘rsatiladigan nom
- `description`: odam o‘qiy oladigan, majburiy bo‘lmagan tavsif
- `alias`: `<name>#<domain>.<dataspace>` yoki `<name>#<dataspace>` shaklidagi majburiy bo‘lmagan taxallus
- `spec`: balanslar uchun sonli aniqlik va cheklovlar
- `mintable`: zarb qilish siyosati
- `logo`: majburiy bo‘lmagan `SoraFS` URI manzili
- `metadata`: ixtiyoriy kalit-qiymat ko‘rinishidagi metama’lumotlar
- `balance_scope_policy`: balanslar globalmi yoki ma’lumotlar makoni bilan cheklanganmi
- `owning_domain`: ta’rif tegishli bo‘lgan domen, agar bo‘lsa
- `owned_by`: ta’rifni ro‘yxatdan o‘tkazgan yoki unga egalik qiladigan hisob
- `total_quantity`: chiqarilgan umumiy miqdor
- `confidential_policy`: himoyalangan aktiv amallari siyosati

Aktiv ta’rifi identifikatorlari mazmuni yashirin kanonik manzillardir. Ta’rif domen va nomdan tuzilganda, Iroha bu domen/nom proyeksiyasini foydalanuvchi interfeysi (UX) va so‘rovlar uchun saqlab qolishi mumkin, lekin kanonik matn shakli yaratilgan manzildir.

## Aktiv balansi {#asset-balance}

`Asset` quyidagilarni o‘z ichiga oladi:

- `id`: aktiv ta’rifi, egasi bo‘lgan hisob va majburiy bo‘lmagan balans doirasini birlashtiradigan `AssetId`
- `value`: `Quantity` balansi; u manfiy bo‘lishi mumkin emas

Egasi bo‘lgan hisob kanonik va domensizdir. Aktiv ta’rifi ma’lumotlar makoni ko‘rsatilgan domen ostida proyeksiyalanishi mumkin, masalan, `payments.universal`.

## Zarb qilish imkoniyati {#mintability}

Aktiv ta’riflari quyidagi zarb qilish rejimlarini qo‘llab-quvvatlaydi:

| Rejim | Ma’nosi |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | O‘zgaruvchan taklif hajmi. Aktivni qayta-qayta zarb qilish va yo‘q qilish mumkin. |
| `Once` | Taklif hajmi qat’iy belgilangan token. Uni bir marta zarb qilish, keyin esa yo‘q qilish mumkin. |
| `Not` | Taklif hajmi qat’iy belgilangan, yo‘q qilish mumkin, lekin qayta zarb qilib bo‘lmaydigan token. |
| `Limited(n)` | Siyosat cheklangan sondagi qo‘shimcha amallarda yangi aktiv birliklarini chiqarishga ruxsat beradi. |

Odatdagi o‘zgaruvchan hajmli aktivlar uchun `Infinitely`, hajmi qat’iy belgilangan yoki yuqoridan cheklangan aktivlar uchun `Once` yoki `Limited(n)` dan foydalaning. Aktivning taklif hajmi allaqachon belgilanmagan bo‘lsa, `Not` ni boshlang‘ich siyosat sifatida ishlatmang.

## Balans doirasi {#balance-scope}

`balance_scope_policy` balanslar qanday guruhlanishini boshqaradi:

- `Global`: har bir hisob va aktiv ta’rifi uchun bitta balans guruhi
- `DataspaceRestricted`: balanslar ma’lumotlar makoni konteksti bo‘yicha ajratiladi

Ma’lumotlar makoni bilan cheklangan balanslar bitta aktiv ta’rifi bir nechta Nexus ma’lumotlar makonida ishlatilib, balanslar esa bir-biridan ajratilgan holda qolishi kerak bo‘lganda foydali.

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Quyidagi faqat o‘qiydigan chaqiruvlar ommaviy Taira sinov tarmog‘idagi haqiqiy aktiv ta’riflarini ko‘rsatadi:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Taira tarmog‘ining joriy XOR komissiya aktivi ta’rifini toping:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Metama’lumotlari bor ta’riflarni qidiring:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Uchala misol ham faqat o‘qiydi. Taira tarmog‘ida aktivlarni zarb qilish, yo‘q qilish yoki o‘tkazish uchun krandan mablag‘ olgan hisobdan va [SORA Nexus ma’lumotlar makonlariga ulanish](/uz/get-started/sora-nexus-dataspaces.md) sahifasidagi himoyalangan tartibdan foydalaning.

Har bir `ledger asset mint`, `burn` va `transfer` buyrug‘i uchun komissiya to‘lovchi hisob kerak. Imzolovchi hisobdan to‘lash uchun `--fee-payer authority` dan foydalaning.

## Ko‘rsatmalar {#instructions}

Aktivlarni Iroha maxsus ko‘rsatmalari bilan ro‘yxatdan o‘tkazish, zarb qilish, yo‘q qilish va o‘tkazish mumkin:

- [`Register` va `Unregister`](/uz/blockchain/instructions.md#un-register)
- [`Mint` va `Burn`](/uz/blockchain/instructions.md#mint-burn)
- [`Transfer`](/uz/blockchain/instructions.md#transfer)
- [`SetKeyValue` va `RemoveKeyValue`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Standart holatda quyidagi qoidalar amal qiladi:

| Amal | Kim bajara oladi | Boshqa hisoblar uchun tokenlar |
| --- | --- | --- |
| Domenda ta’rifni ro‘yxatdan o‘tkazish | Domen egasi | Yo‘q |
| Zarb qilish | Ta’rif egasi | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Yo‘q qilish | Balans egasi yoki ta’rif egasi | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Balansni o‘tkazish | Balans egasi | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Ta’rif egasi hisoblarni ham cheklashi mumkin: o‘tkazmalarni bloklash, ma’lum davr uchun chiquvchi summani cheklash yoki balansga yuqori chegara qo‘yish. [Aktiv o‘tkazmalarini nazorat qilish](/uz/blockchain/financial-instruments.md#asset-transfer-controls) bo‘limiga qarang.

Shuningdek qarang:

- [CLI qo‘llanmasi](/uz/get-started/operate-iroha-via-cli.md)
- [Rust o‘quv qo‘llanmasi](/uz/guide/tutorials/rust.md)
- [Python o‘quv qo‘llanmasi](/uz/guide/tutorials/python.md)
- [JavaScript/TypeScript o‘quv qo‘llanmasi](/uz/guide/tutorials/javascript.md)
- [Ma’lumotlar modeli](/uz/blockchain/data-model.md)
- [NFT](/uz/blockchain/nfts.md)
- [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md)
- [Moliyaviy instrumentlar](/uz/blockchain/financial-instruments.md)
