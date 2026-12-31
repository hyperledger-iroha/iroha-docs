---
translation_locale: uz
translation_source: /guide/best-practices/data-modeling.md
translation_source_hash: 0d75717181cf9b5931d9330e9b774c4909ea9a3dd90d56d23854fa22aea5f02a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ma’lumotlarni modellashtirish {#data-modeling}

Reyestr ma’lumotlarini egalik, o‘tkazish tartibi, ruxsat chegaralari va so‘rov shakllariga tayanib modellashtirish kerak. Audit qilish va deterministik bajarishni ta’minlay oladigan eng kichik zanjirdagi ifodani tanlang.

## Domenlar va hisoblar {#domains-and-accounts}

- Ma’muriy va siyosat chegaralarini ifodalash uchun domenlardan foydalaning. Domen nomlarini o‘zgartirmang, chunki ular hisob va aktiv taxalluslarida ishlatiladi. Hisob identifikatorlarida domen bo‘lmaydi.
- Bitta hisobga bir-biriga aloqasi yo‘q vazifalarni yuklamang. Foydalanuvchilar, xizmatlar, triggerlar, operatorlar va komissiya homiylari uchun alohida hisoblardan foydalaning.
- Konfiguratsiya va testlarda kanonik hisob va domen identifikatorlaridan foydalaning. Kanonik tahlildan keyin Iroha nomlarida katta-kichik harflar farqlanadi.
- Sinov va ishlab chiqarish identifikatorlari nomlar, domenlar va konfiguratsiya fayllari yo‘llarida bir-biridan yaqqol ajralib tursin.

[Domenlar](/uz/blockchain/domains.md), [Hisoblar](/uz/blockchain/accounts.md) va [Nomlash qoidalari](/uz/reference/naming.md) sahifalariga qarang.

## Aktivlar va NFT {#assets-and-nfts}

- O‘zaro almashtiriladigan balanslar va o‘tkaziladigan miqdorlar uchun sonli aktivlardan foydalaning.
- Yagona egasi bo‘lgan noyob yozuvlar uchun NFT yoki sohaga xos obyektlardan foydalaning.
- Qiymatga ega holatni faqat metama’lumotlarda saqlamang. Aktivlar va NFT metama’lumotlarda bo‘lmagan hayot sikli hodisalari, o‘tkazish semantikasi va ruxsat tekshiruvlarini taqdim etadi.
- Aktivni ilovalarga taqdim etishdan oldin aniqlik, taklif hajmi siyosati, emitent mas’uliyati hamda yo‘q qilish va zarb qilish vakolatini belgilang.

[Aktivlar](/uz/blockchain/assets.md), [NFT](/uz/blockchain/nfts.md) va [RWA](/uz/blockchain/rwas.md) sahifalariga qarang.

## Metama’lumotlar {#metadata}

- Metama’lumotlardan yorliqlar, integratsiya identifikatorlari, siyosat bayroqlari, xeshlar, URI yoki mazmuni bo‘yicha manzillanadigan havolalar kabi reyestr obyektlarining ixcham atributlari uchun foydalaning.
- Metama’lumot kalitlarini barqaror va hujjatlashtirilgan holda saqlang. Mijozlar kalit nomlariga tayanib qolgandan keyin ularni o‘zgartirish migratsiya muammosini keltirib chiqaradi.
- Katta hujjatlar, jurnallar, foydalanuvchilarning shaxsiy ma’lumotlari yoki tez-tez o‘zgaradigan ilova holatini bevosita metama’lumotlarda saqlamang.
- Metama’lumotlar zanjirdan tashqari ma’lumotlarga ishora qilsa, tekshirsa bo‘ladigan havolani saqlang: mazmun xeshi, URI, SoraFS yo‘li, manifestga havola yoki ixcham kommitment.

[Metama’lumotlar va reyestr omborini tanlash](/uz/guide/configure/metadata-and-store-assets.md) va [Metama’lumotlar](/uz/blockchain/metadata.md) sahifalariga qarang.

## Model bo‘yicha ruxsatlar {#permissions-by-model}

- Rollarni implementatsiya qulayligiga emas, biznes amallariga qarab loyihalang. Vazifa yoki xizmat nomi bilan atalgan rolni audit qilish keng texnik imkoniyat nomi bilan atalgan roldan osonroq.
- Ruxsat tokenlarini ish jarayoniga yetadigan eng kichik obyekt bilan cheklang.
- Zarb qilish, yo‘q qilish, tugunlarni boshqarish, ijrochini o‘zgartirish, triggerlarni boshqarish va metama’lumotlarni o‘zgartirish ruxsatlarini katta ta’sirli ruxsatlar deb hisoblang.
- Butun tarmoqqa tegishli ruxsatlar kimda bo‘lishini ishga tushirishdan oldin hal qiling. Standart ijrochida ularning ayrimlarini, jumladan `CanManagePeers`, `CanManageRoles` va `CanUpgradeExecutor` ruxsatlarini faqat genezis bera oladi.
- Vaqtinchalik ruxsatlar uchun bekor qilish va almashtirish tartiblarini aniq belgilang.

[Ruxsatlar](/uz/blockchain/permissions.md) va [Ruxsat tokenlari](/uz/reference/permissions.md) sahifalariga qarang.

## So‘rov tuzilishi {#query-shape}

- Ilovangizga eng ko‘p kerak bo‘ladigan so‘rovlarga mos identifikatorlar va metama’lumot kalitlarini tanlang.
- Katta natija to‘plamlarini sahifalang va oddiy amallar uchun butun reyestrni cheklovsiz ko‘rib chiqishni talab qiladigan foydalanuvchi interfeyslaridan qoching.
- Zanjirdan tashqari indekslar ilovaning muhim vazifalarida ishlatilsa, ularni reyestr ma’lumotlari va hodisalardan qayta tiklash mumkin bo‘lsin.
