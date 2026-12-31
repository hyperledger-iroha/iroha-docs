---
translation_locale: uz
translation_source: /guide/best-practices/application-development.md
translation_source_hash: 20b7e66009dd74a3457bf74d5adc293126779db1ce9751636b9ae0479e4a4e97
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+reviewed-source-title-amendment
---

# Ilovalar ishlab chiqish {#application-development}

Iroha ilovalarida tranzaksiyalar qanday ishlashi ochiq ko‘rinib turishi, imzolash holati cheklangan doirada saqlanishi, so‘rovlar va hodisalardan esa ishlab chiqarish muhitida kuzatish oson bo‘ladigan tarzda foydalanilishi kerak.

## Mijozni sozlash {#client-setup}

- Mijoz konfiguratsiyasini ilovaning manba kodidan tashqarida saqlang. Zanjir identifikatori, tarmoq identifikatori, Torii URL manzili, imzolovchi hisob va tranzaksiya sozlamalarini muhitga xos konfiguratsiyadan yuklang.
- Mahalliy tarmoq, Taira, Minamoto va yopiq tarmoqlar uchun alohida `client.toml` fayllarini saqlang. Sinov tarmog‘idan nusxalangan imzolovchi hech qachon asosiy tarmoq imzolovchisiga aylanmasligi kerak.
- Tranzaksiyalarning amal qilish muddati va holatni kutish taym-autlarini o‘ylab belgilang. Juda qisqa muddat tarmoqdagi odatiy kechikish tebranishlarida tugab qolishi mumkin, juda uzuni esa takroriy yuborishlarni tushunishni qiyinlashtiradi.
- `nonce = true` dan faqat takroriy tranzaksiyalarning xeshlari har xil bo‘lishi kerak bo‘lganda foydalaning. Idempotent biznes amallari uchun ilova so‘rovi identifikatorini saqlang va qayta ishlating, shunda qayta urinishlarni kuzatib borish mumkin bo‘ladi.

Joriy TOML maydonlari uchun [Mijoz konfiguratsiyasi](/uz/guide/configure/client-configuration.md) sahifasiga qarang.

## Tranzaksiyalar {#transactions}

- Imkon qadar tranzaksiyalarni xom JSON yoki satrlardan yig‘ilgan foydali yuklar o‘rniga SDK-ning tiplangan ko‘rsatmalaridan tuzing.
- Har bir tranzaksiya uchun komissiyani kim to‘lashini tanlang: vakolatli hisob yoki homiy.
- Muhim yozuvlarni faqat o‘qiydigan so‘rovlar bilan oldindan tekshiring: hisob mavjudligi, aktiv balanslari, ruxsatlar holati, komissiya aktivining mavjudligi va maqsadli obyekt holati.
- Yuborishdan oldin tranzaksiya xeshi, vakolatli hisob, ko‘rsatmalarning qisqacha mazmuni va kutilayotgan holat o‘zgarishini qayd eting.
- `Rejected`, `Expired` va taym-aut natijalarini turlicha qayta ishlang. Taym-aut mijoz yakuniy holatni ko‘rmaganini bildiradi; u tarmoq tranzaksiyani e’tiborsiz qoldirganini isbotlamaydi.
- Muvaffaqiyatli yozuvdan keyin hosil bo‘lgan holatni biznes amaliga mos so‘rov yoki hodisalar nazorat nuqtasi yordamida tekshiring.

Tranzaksiyalar qanday ishlashi haqida [Tranzaksiyalar](/uz/blockchain/transactions.md) sahifasiga qarang.

## So‘rovlar va hodisalar {#queries-and-events}

- Joriy holat uchun so‘rovlardan, o‘zgarishlar haqidagi bildirishnomalar uchun hodisa oqimlaridan foydalaning. Hodisalarni qayta ishlashni takrorlanadigan keng qamrovli so‘rovlar bilan almashtirmang.
- Hisoblar, aktivlar va bloklar ro‘yxati kabi keng qamrovli iteratsiyalanadigan so‘rovlarni sahifalang.
- Obunalar va triggerlar uchun tor filtrlarni afzal ko‘ring. Keng filtrlar diagnostika uchun foydali, lekin ortiqcha bajarish va mijoz tomonidagi qayta ishlashni ko‘paytirishi mumkin.
- So‘nggi nuqta mavjudligini aniqlash oson bo‘lishi uchun faqat o‘qiydigan tezkor tekshiruvlarni imzolangan tranzaksiya sinovlaridan alohida saqlang.

[So‘rovlar](/uz/blockchain/queries.md), [Hodisalar](/uz/blockchain/events.md) va [Filtrlar](/uz/blockchain/filters.md) sahifalariga qarang.

## Agentlar yordamida ishlab chiqish {#agent-assisted-development}

- Agentlardan tranzaksiya kodini yozishni so‘rashdan oldin ularga hujjatlar, SDK kodi va tarmoq holatini faqat o‘qish rejimida ko‘rib chiqish imkonini bering.
- Jonli tarmoqdagi sinovlar faqat `TAIRA_LIVE=1` kabi muhit bayrog‘i bilan ataylab yoqilganda ishlasin.
- Maxfiy kalitlar, hisobni tiklash ma’lumotlari, API tokenlari yoki uzatilgan autentifikatsiya sarlavhalarini promptlarga qo‘ymang.
- Har qanday agent jonli sinov tarmog‘iga tranzaksiya yuborishidan oldin tranzaksiya rejasini talab qiling. Rejada tarmoq, vakolatli hisob, ko‘rsatmalar, komissiya aktivi, oldindan bajariladigan o‘qishlar, kutilayotgan natija va qayta urinish tartibi ko‘rsatilishi kerak.

Taira MCP ish jarayoni uchun [SORA Nexus ustida ishlab chiqish: Taira va Minamoto](/uz/get-started/sora-nexus-dataspaces.md#taira-mcp-for-agents) bo‘limiga qarang.

## SDK bilan ishlash tartibi {#sdk-hygiene}

- [Moslik jadvali](/uz/reference/compatibility-matrix.md) yordamida SDK va bajariladigan fayl versiyalarini birga qat’iy belgilang.
- Yaratilgan mijoz kodi, kod parchalari va misollarni asosiy ish maydonining qat’iy belgilangan reviziyasi bilan bir xil holatda saqlang.
- Tranzaksiya tuzadigan kod uchun birlik testlarini, ilovangiz tayanadigan eng kichik o‘qish va yozish yo‘llari uchun integratsiya testlarini qo‘shing.
