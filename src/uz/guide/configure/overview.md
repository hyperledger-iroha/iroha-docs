---
translation_locale: uz
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Konfiguratsiya va boshqarish {#configuration-and-management}

Iroha konfiguratsiyasining uchta asosiy qatlami bor:

- **imzolangan genezis** — zanjir identifikatorini, birinchi validatorlarni va har bir tugunda bir xil bo‘lishi shart bo‘lgan konsensus sozlamalarini belgilab qo‘yadi
- **tugun va mijozning mahalliy konfiguratsiyasi** TOML fayllarida saqlanadi va jarayon ishga tushganda o‘qiladi
- **zanjirdagi konfiguratsiya** [`SetParameter`](/uz/blockchain/instructions.md#setparameter) orqali tranzaksiyalar bilan o‘zgartiriladi

Tugun identifikatori, manzillar, jurnal yuritish, saqlash va mijozning imzolash kalitlari uchun mahalliy konfiguratsiyadan foydalaning. Tarmoq kelishishi va deterministik tarzda qayta ijro etishi shart bo‘lgan qiymatlar uchun zanjirdagi konfiguratsiyadan foydalaning.

Ishlab chiqarish muhitidagi xatti-harakat shu konfiguratsiya qatlamlaridan kelib chiqishi shart. `--config` berilganda `iroha3d` konfiguratsiya qiymatlarini muhit o‘zgaruvchilaridan o‘qimaydi. Mijoz dasturlari esa bir nechta [muhit o‘zgaruvchisini](/uz/guide/configure/client-configuration.md#environment-overrides) qabul qiladi.

## Tugun faylida nimalar bo‘ladi {#what-goes-in-a-node-file}

Tugun fayliga faqat tugunlar o‘rtasida farq qiladigan qiymatlar kerak. `kagami node init` to‘liq faylni yozadi:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` avval boshqa TOML faylini yuklaydi. Joriy fayldagi qiymatlar ustun turadi.
- `data_dir` — tugun katalogi. Maxfiy kalitlar `<data_dir>/secrets/` dan o‘qiladi, reyestr holati esa `<data_dir>/state/` ostida saqlanadi.
- `network.toml` — har bir tugunda bir xil bo‘lgan fayl. Uni `kagami network create` zanjir identifikatori, validatorlar ro‘yxati, genezis sozlamalari va imzolangan genezis belgilab qo‘yadigan har bir sozlama bilan yozadi.

Qolgan hamma narsaning standart qiymati bor. Noma’lum kalitlar rad etiladi, shuning uchun noto‘g‘ri yozilgan sozlama e’tiborsiz qolmaydi, balki tugunni to‘xtatadi.

<FlowScene name="configLayers">

1. Tugun `iroha3d` ichiga o‘rnatilgan standart qiymatlardan boshlaydi.
2. `network.toml` har bir tugun uchun umumiy qiymatlarni qo‘shadi.
3. `config.toml` shu tugunning qiymatlarini qo‘shadi va ikkalasidan ham ustun turadi.
4. Tugun natijani imzolangan genezis bilan solishtiradi.
5. Ular mos kelsa, tugun ishga tushadi. Mos kelmasa, u rad etadi va farqni ko‘rsatadi.

</FlowScene>

## Genezis belgilab qo‘ygan sozlamalar {#settings-fixed-by-genesis}

Imzolangan genezis `chain` ni hamda `nexus`, `gov` va `oracle` bo‘limlaridagi konsensus sozlamalarini belgilab qo‘yadi. Tugun faylida ulardan biriga boshqa qiymat berilgan bo‘lsa, tugun ishga tushishni rad etadi. Bloklar oralig‘i va konsensus rejimi ham genezisdan olinadi; ularning hech biri uchun tugun sozlamasi yo‘q.

Tugunni ishga tushirishdan oldin faylni tekshiring:

```bash
iroha3d --config node/config.toml --check-config
```

`nexus-amx-context.v1.bin` imzolangan genezis faylining yonida bo‘lsa, hisobotda farq qiladigan har bir `nexus` maydoni va ikkala qiymat ko‘rsatiladi:

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## Sozlamalarni o‘zgartirish {#changing-settings}

| Nimani o‘zgartirish kerak | Nima qilish kerak |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Manzillar, saqlash, jurnallash, navbatlar | Tugun faylini tahrirlang, `--check-config` ni ishga tushiring va o‘sha tugunni qayta ishga tushiring |
| Zanjirdagi parametrlar | `CanSetParameters` ruxsatiga ega hisobdan [`SetParameter`](/uz/blockchain/instructions.md#setparameter) yuboring |
| Zanjir identifikatori, genezis validatorlari, bloklar oralig‘i | Yangi imzolangan genezis bilan yangi tarmoq yarating |

Konfiguratsiya bo‘yicha asosiy sahifalar:

- [Genezis](/uz/guide/configure/genesis.md)
- [Mijoz konfiguratsiyasi](/uz/guide/configure/client-configuration.md)
- [Tarmoqni joylashtirish uchun kalitlar](/uz/guide/configure/keys-for-network-deployment.md)
- [Tugunlarni boshqarish](/uz/guide/configure/peer-management.md)
- [Jismoniy serverda ishga tushirish](/uz/guide/advanced/running-iroha-on-bare-metal.md)
- [Tugun konfiguratsiyasi ma’lumotnomasi](/uz/reference/peer-config/index.md)
