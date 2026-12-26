---
translation_locale: uz
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Nomlash qoidalari {#naming-conventions}

Hisoblar, domenlar, aktivlar va boshqa obyektlar uchun bir xil nom qoidalari qo‘llanadi. Bu sahifada nomda qanday belgilar bo‘lishi mumkinligi va nomlar qanday qilib taxalluslar hamda identifikatorlarga birlashishi ko‘rsatilgan.

## Nom qoidalari {#rules-for-a-name}

Nom quyidagi shartlarga javob berishi kerak:

- UTF-8 kodlashida kamida 1 bayt va ko‘pi bilan 255 bayt bo‘lishi
- bo‘sh joylar, boshqaruv belgilari yoki matn yo‘nalishini o‘zgartiradigan belgilar bo‘lmasligi
- zaxiralangan `@`, `#` va `$` belgilarining birortasi ham bo‘lmasligi
- oldindan Unicode-ning birlashtirilgan shakli NFC ko‘rinishida bo‘lishi. Iroha `e` va undan keyin kelgan birlashuvchi urg‘u belgisini rad etadi, yagona `é` belgisini esa qabul qiladi. U matnni siz uchun o‘girmaydi.

Nomlarda katta va kichik harflar farqlanadi.

Domen va ma’lumotlar makoni yorliqlarining qoidalari qat’iyroq, chunki ular internet xost nomlari qoidalariga bo‘ysunadi. Har bir yorliq 1–63 ta belgidan iborat, kichik harflarda yoziladi va faqat ASCII harflari, raqamlar va defislardan tashkil topadi. Xalqaro nomni avval `xn--` shakliga o‘giring.

## Ajratgichlar {#separators}

Ajratgichlar nomlarni uzunroq identifikatorga birlashtiradi:

| Ajratgich | Nima uchun ishlatiladi | Shakli | Misol |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | Ma’lumotlar makonidagi domen | `domain.dataspace` | `wonderland.universal` |
| `@` | Hisob taxallusi | `name@dataspace` yoki `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | Aktiv ta’rifi taxallusi | `name#dataspace` yoki `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | Hisobdagi bitta aktiv balansi | `definition#account`, ma’lumotlar makoni balansi uchun `#dataspace:<id>` qo‘shiladi | [Aktivlar](/uz/blockchain/assets.md) sahifasiga qarang |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | Real dunyo aktivi loti | `hash$domain.dataspace` | [RWA](/uz/blockchain/rwas.md) sahifasiga qarang |
| `::` | Shartnoma taxallusi | `name::dataspace` yoki `name::domain.dataspace` | `router::dex.universal` |

Taxallus — obyektga ishora qiladigan, o‘qish oson bo‘lgan yorliq. Yorliq boshqa obyektga o‘tishi mumkin, lekin kanonik identifikator o‘zgarmaydi:

- Hisob identifikatori nom emas, balki [I105 manzilidir](./i105.md).
- Aktiv ta’rifi identifikatori — Base58 satri.

To‘lov yoki ruxsat identifikatorga bog‘liq bo‘lsa, kanonik identifikatorni saqlang. Odamdan taxallus qabul qilganda, uni har safar qaytadan aniqlang.

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Ommaviy aktiv taxallusi bo‘yicha kanonik aktiv ta’rifi identifikatorini aniqlang:

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

Uni aktiv ta’riflari ro‘yxati bilan solishtiring:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

Agar Taira tarmog‘ida shunday taxallusli aktiv bo‘lmasa, birinchi buyruq xato qaytaradi. Ikkinchi ro‘yxatdan taxallus tanlab, qayta urinib ko‘ring.
