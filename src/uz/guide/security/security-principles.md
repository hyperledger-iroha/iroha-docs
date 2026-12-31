---
translation_locale: uz
translation_source: /guide/security/security-principles.md
translation_source_hash: 20139011c663a0bca6f9e486ef81f698370c34f8f02319317805b0d1dfb049c7
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Xavfsizlik tamoyillari {#security-principles}

Iroha reyestri imzolangan ko‘rsatmalarni tekshiradi va ruxsatlarni qo‘llaydi. U maxfiy kalitlar, xostlar, ilovalar, operatorlarning ish stansiyalari yoki boshqaruv tartiblarini himoya qilmaydi. Bu tizimlarning himoyasini joylashtirishning o‘zi ta’minlashi shart.

Iroha tarmog‘ini loyihalash va ishlatishda quyidagi tamoyillarga amal qiling.

## Vakolatli hisobni xavfsizlik chegarasi deb hisoblash {#treat-authority-as-a-security-boundary}

- Maxfiy kalitni nazorat qiladigan shaxs yoki jarayon shu kalitga berilgan vakolat bilan ish ko‘ra oladi.
- Har bir muhit va operatsion rolga alohida vakolatli hisob bering.
- Ishlab chiqarish kalitlari va tiklash kalitlarini kundalik ishlab chiqish va sinovda ishlatiladigan hisobga kirish ma’lumotlaridan alohida saqlang.
- Har bir vakolatli hisob kimga tegishli ekanini, uning imzolovchisi qayerda saqlanishini hamda uni qanday almashtirish yoki bekor qilish mumkinligini qayd eting.

[Ochiq kalitli kriptografiya](./public-key-cryptography.md) va [Kriptografik kalitlarni saqlash](./storing-cryptographic-keys.md) bo‘limlariga qarang.

## Eng kam imtiyoz tamoyilini qo‘llash {#apply-least-privilege}

- Faqat rolga zarur bo‘lgan Iroha ruxsatlari, xostga kirish va tarmoqqa kirish huquqlarini bering.
- Tranzaksiyalarni kundalik imzolashni boshqaruv, joylashtirish va tiklash vakolatlaridan ajrating.
- Validatorlar tarkibi, imtiyozli ruxsatlar yoki yuqori qiymatli aktivlarga ta’sir qilishi mumkin bo‘lgan o‘zgarishlar uchun mustaqil tasdiqni talab qiling.
- Rollar o‘zgarganidan keyin kirish huquqlarini qayta ko‘rib chiqing va endi kerak bo‘lmaganlarini olib tashlang.

## Himoya qatlamlaridan foydalanish {#use-layers-of-protection}

- Imzolovchilar, ilovalar, operatsion tizimlar, tarmoqlar va jismoniy kirishni himoya qiling. Bitta himoya vositasiga tayanmang.
- Faqat joylashtirishga zarur bo‘lgan Torii, tugun, monitoring va ilova marshrutlarini ochiq qoldiring.
- Ma’muriy kirish va nozik ma’lumotlar uchun autentifikatsiyalangan va shifrlangan kanallardan foydalaning.
- Tizimlarga xavfsizlik yangilanishlarini o‘z vaqtida o‘rnating va joylashtirishda ishlatilmaydigan xizmatlarni o‘chirib qo‘ying.
- Sirlarni versiyalarni boshqarish tizimiga, buyruq satrlariga, jurnallarga, tiketlarga, chatga va ommaviy hujjatlarga kiritmang.

## Joylashtirishlarni ko‘rib chiqiladigan qilish {#make-deployments-reviewable}

- Maxfiy bo‘lmagan konfiguratsiya va joylashtirishni avtomatlashtirish kodini versiyalarni boshqarish tizimida saqlang.
- Bajariladigan fayllar, konfiguratsiya, genezis ma’lumotlari, validatorlar tarkibi, ruxsatlar va ommaviy marshrutlardagi o‘zgarishlarni ko‘rib chiqing.
- Reliz artefaktlarini joylashtirishdan oldin tekshiring. Tasdiqlangan versiyalar va xeshlarni qayd eting.
- Ishlab chiqarish muhitida ishlaydigan bajariladigan fayl va konfiguratsiyani aynan o‘sha birikmada sinang.
- Tarmoqning deterministik ishlashini saqlang. Apparat yordamida tezlatish tugunlarga ko‘rinadigan natijalarni o‘zgartirmasligi shart.

## Monitoring yuritish va dalillarni saqlash {#monitor-and-preserve-evidence}

- Tugunlar holati, konsensus borishi, ruxsatlar o‘zgarishi, imtiyozli ko‘rsatmalar, autentifikatsiya xatolari va konfiguratsiyadagi kutilmagan o‘zgarishlarni monitoring qiling.
- Muhim ogohlantirishlarni ta’sirlangan xostga bog‘liq bo‘lmagan tizimga yuboring.
- Tegishli jurnallar, reyestrga havolalar, konfiguratsiya nusxalari va tranzaksiya xeshlarini ishonchli vaqt belgilari bilan saqlab qo‘ying.
- Monitoring ma’lumotlari yo‘qligini tekshirishni talab qiladigan operatsion muammo deb hisoblang.

## Ishga tushirishdan oldin tiklashni tayyorlash {#prepare-recovery-before-launch}

- Kim hodisa e’lon qila olishini va kim tiklash amallarini tasdiqlay olishini belgilang.
- Zaxiralash, zaxiradan tiklash, kalitni almashtirish, ruxsatni bekor qilish va tugunni tiklash tartiblarini sinab ko‘ring.
- Hodisa paytida ishonchli reliz artefaktlari, konfiguratsiya, genezis yozuvlari va inventar ro‘yxatlari qo‘l ostida bo‘lishini ta’minlang.
- Avval o‘qish amallari va monitoringni tiklang. Yozishni faqat tiklangan tarmoq va unga bog‘liq ilovalar tekshiruvdan o‘tganidan keyin davom ettiring.
- Har bir hodisani tahlil qiling hamda himoya choralari, avtomatlashtirish va mashqlarni yangilang.

::: warning

Reyestrdagi amallarni ortga qaytarib bo‘lmasligi mumkin. Tiklash yoki boshqaruv tranzaksiyasini yuborishdan oldin oldindan ko‘rib chiqilgan tartiblarga amal qiling va zarur tasdiqlarni oling.

:::

[Operatsion xavfsizlik](./operational-security.md) va [Relizga tayyorlik](../best-practices/release-readiness.md) sahifalari bilan davom eting.
