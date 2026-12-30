---
translation_locale: uz
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Metama’lumotlar va reyestr omborini tanlash {#metadata-and-ledger-storage-choices}

Iroha 3 ma’lumotlar modelida ixtiyoriy kalit-qiymat ma’lumotlari uchun alohida `Store` aktiv turi yo‘q. Quyidagi saqlash usullaridan birini tanlang.

## Metama’lumotlar {#metadata}

[Metama’lumotlardan](/uz/blockchain/metadata.md) reyestr obyektiga tegishli kichik JSON maydonlari uchun foydalaning:

- ko‘rsatiladigan nomlar va yorliqlar
- integratsiya identifikatorlari
- kichik siyosat bayroqlari
- kattaroq foydali yuklarga ishora qiladigan xeshlar, URI, CID yoki SoraFS yo‘llari

Metama’lumotlar global holatning bir qismi bo‘lib, ularga egalik qiladigan obyekt bilan birga qaytariladi. Kalitlarni barqaror, qiymatlarni ixcham, ruxsatlarni aniq saqlang. Katta hujjatlar, jurnallar yoki tez-tez o‘zgaradigan ilova holatini bevosita metama’lumotlarda saqlamang.

## Sonli aktivlar va NFT {#numeric-assets-and-nfts}

Holat qiymatga ega bo‘lsa, [aktivlar](/uz/blockchain/assets.md) va [NFT](/uz/blockchain/nfts.md) dan foydalaning:

- o‘zaro almashtiriladigan balanslar uchun sonli aktivlar
- yagona egaga tegishli yozuvlar uchun NFT
- faol ma’lumotlar modeli taqdim etsa, [RWA](/uz/blockchain/rwas.md) va muayyan sohaga xos boshqa obyektlar

Aktivlar va NFT o‘z identifikatorlari, hayot sikli hodisalari, o‘tkazish tartibi va ruxsat tekshiruvlariga ega. Egalik, cheklangan miqdor yoki o‘tkazmalar tarixi muhim bo‘lganda ular metama’lumotlardan yaxshiroq mos keladi.

## Zanjirdan tashqari ma’lumotlar {#off-chain-data}

Katta yoki o‘zgaruvchan foydali yuklar uchun zanjirdan tashqari ombordan foydalaning. Zanjirda faqat barqaror havolani saqlang, masalan:

- kontent xeshi
- a URI
- SoraFS yo‘li yoki manifest havolasi
- ilova isboti ishlatadigan ixcham kommitment

Bu global holat ko‘rinishini (WSV) kichik saqlaydi, shu bilan birga ilovalarga zanjirdan tashqaridagi foydali yuk zanjirdagi havolaga mos kelishini tekshirish imkonini beradi.

## Saqlash joyini tanlash {#choosing-a-location}

Quyidagi oddiy qoidaga amal qiling:

- Ma’lumot reyestr obyektining ixcham atributi bo‘lsa, metama’lumotlardan foydalaning.
- U qiymatga ega yoki o‘tkaziladigan bo‘lsa, uni aktiv, NFT yoki muayyan sohaga xos obyekt sifatida modellashtiring.
- U katta, tez-tez o‘zgaradigan yoki faqat ilovaga tegishli maxfiy ma’lumot bo‘lsa, uni WSV tashqarisida saqlang va zanjirga tekshirish mumkin bo‘lgan havolani joylang.

Metama’lumotlar ruxsatlari uchun [Ruxsat tokenlari](/uz/reference/permissions.md) sahifasiga qarang.
