---
translation_locale: uz
translation_source: /guide/security/operational-security.md
translation_source_hash: 042673aca63962b4b3f91e59c29bc5030ada7d63f082991899951301cb1f6887
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Operatsion xavfsizlik {#operational-security}

Operatsion xavfsizlik Iroha joylashtirilgan tizim atrofidagi odamlar, xostlar, hisobga kirish ma’lumotlari va tartiblarni himoya qiladi. Reyestr qabul qilingan holat o‘zgarishlarini qayd etadi. Operatorlar o‘z ish stansiyalari, imzolash kalitlari va hodisalarga javob berish jarayonini alohida himoya qilishi shart.

Quyidagi nazorat choralaridan joylashtirish uchun boshlang‘ich talablar sifatida foydalaning. Ularni xavf ostidagi qiymat va tashkilotingiz talablariga moslang.

## Ekspluatatsiya uchun asosiy talablarni belgilash {#establish-an-operational-baseline}

- Validator xostlari, tugun identifikatorlari, vakolatli hisoblar, imzolash qurilmalari, ochiq so‘nggi nuqtalar va mas’ul shaxslar ro‘yxatini yuriting.
- Ishlab chiqish, sinov va ishlab chiqarish muhitlari uchun alohida hisobga kirish ma’lumotlaridan foydalaning. Har bir imzolovchi, bearer tokeni va maxfiy kalitni bitta muhitga biriktiring.
- Konfiguratsiya va joylashtirishni avtomatlashtirish kodini ko‘rib chiqish mumkin bo‘lgan versiyalarni boshqarish tizimida saqlang. Sirlarni bajarish vaqtida tasdiqlangan sirlar omboridan yoki imzolash qurilmasidan uzating.
- Reliz artefaktlarining kutilayotgan xeshlari yoki imzolarini qayd eting. Joylashtirishdan oldin ularni tekshiring. Bajariladigan fayllar, genezis materiali, konfiguratsiya yoki xizmat ta’riflarini almashtira oladigan shaxslar doirasini cheklang.
- Operatsion tizim hisoblari, Iroha ruxsatlari va tarmoq ma’muriyati uchun eng kam imtiyoz tamoyilini qo‘llang. Har bir rolga faqat ishi uchun zarur vakolatni bering.
- Ishlab chiqarish muhitida ishga tushirishdan oldin zaxira nusxa olish, undan tiklash, kalitni almashtirish va tugunni tiklash tartiblarini sinab ko‘ring.

Boshlang‘ich talablarni belgilashda [Xavfsizlik tamoyillari](./security-principles.md) va [Relizga tayyorlik](../best-practices/release-readiness.md) sahifalarini ko‘rib chiqing.

## Kalitlar va imzolovchilarni himoya qilish {#protect-keys-and-signers}

- Maxfiy kalitlar, boshlang‘ich qiymat materiallari, bearer tokenlari, avtorizatsiya sarlavhalari va tiklash sirlarini versiyalarni boshqarish tizimiga, muammolarni kuzatish tizimlariga, chat yozishmalariga, ekran tasvirlariga va ochiq hujjatlarga kiritmang.
- Yuqori qiymatli vakolatli hisoblar uchun apparat himoyasidagi yoki ajratilgan imzolashdan foydalaning. Mijoz imzolashni topshira olsa, xom kalit materialini brauzerlar va umumiy maqsadli ilova jarayonlaridan tashqarida saqlang.
- Odatdagi tranzaksiyalar, boshqaruv, joylashtirish va tiklash uchun alohida vakolatli hisoblardan foydalaning.
- Sirlar omborini va uning zaxira nusxalarini shifrlang. Maxfiy kalitning zaxira nusxasiga amaldagi kalitga qo‘llanadigan kirish nazoratini qo‘llang.
- Sinovdan o‘tgan almashtirish yoki bekor qilish tartibini yuriting. Siyosat talab qilganda yoki oshkor bo‘lganlik shubhasi tug‘ilganda kalitni almashtiring.
- Validatorlar tarkibi, imtiyozli rollar yoki yuqori qiymatli aktivlardagi o‘zgarishlar uchun mustaqil ko‘rib chiqishni talab qiling.

Kalitlarga oid ko‘rsatmalar uchun [Kriptografik kalitlarni yaratish](./generating-cryptographic-keys.md) va [Kriptografik kalitlarni saqlash](./storing-cryptographic-keys.md) sahifalariga qarang.

## Tugunlar va operator kirishini mustahkamlash {#harden-nodes-and-operator-access}

- Tugunlar va operator vositalarini ishlab chiqaruvchisi hozir qo‘llab-quvvatlaydigan, xavfsizlik yangilanishlari o‘rnatilgan tizimlarda ishlating. Keraksiz xizmatlarni o‘chiring.
- Ma’muriy kirish huquqini faqat nomma-nom belgilangan operatorlarga va faqat auditdan o‘tkaziladigan shifrlangan kanallar orqali bering.
- Ochiq bo‘lmagan interfeyslarni yopiq tarmoqqa yoki [VPN](./vpn.md) ortiga joylang.
- Faqat joylashtirish talab qiladigan Torii, monitoring va ilova marshrutlarini tashqariga oching.
- Har bir ommaviy kirish nuqtasini so‘rovlar tezligini cheklash va muhitga mos transport xavfsizligi bilan himoya qiling.
- Konfiguratsiya fayllari va xizmatning hisobga kirish ma’lumotlarini qat’iy fayl ruxsatlari bilan himoya qiling. Sirlarni buyruqlar satriga, jarayonlar ro‘yxatiga va qobiq tarixiga tushirmang.
- Xavf modeli mustaqil nazoratni talab qilsa, validator, mijoz, monitoring va zaxira nusxa vazifalarini bir-biridan ajrating.
- Vaqtni ishonchli manbalar bilan sinxronlang. Tekshiruv uchun yetarli tizim, xizmat va tarmoq jurnallarini saqlang.

## Brauzer va administrator jarayonlarini himoyalash {#secure-browser-and-admin-workflows}

Veb-interfeysdan foydalanadigan operator uchun:

- Boshqariladigan ish stansiyasida ishlab chiqaruvchisi hali qo‘llab-quvvatlaydigan, to‘liq yangilangan brauzerdan foydalaning.
- Faqat zarur kengaytmalari bor alohida operator profili yoki qurilmasidan foydalaning.
- So‘rovni tasdiqlashdan oldin manba va sertifikatni tekshiring.
- O‘xshash domenlar, kutilmagan yo‘naltirishlar va xom kalit materialini so‘rashlarni xavfsizlik hodisasi deb hisoblang.
- Faol operator seansida ishga aloqasi bo‘lmagan saytlar va kengaytmalarni bloklang.
- Qisqa muddatli seanslardan foydalaning. Imtiyozli amallar uchun qayta autentifikatsiyani talab qiling.
- Imzolovchiga tranzaksiya tafsilotlarini ko‘rsating. Operator tasdiqlashdan oldin vakolatli hisob, tarmoq, ko‘rsatmalar, aktivlar va komissiyalarni tekshira olishi shart.

Brauzerni ajratish xavfni kamaytiradi. Operatorlar baribir tranzaksiyalarni ko‘rib chiqishi va xavfsiz imzolashdan foydalanishi shart.

## Monitoring va javob berish {#monitor-and-respond}

Quyidagi signallarni kuzating:

- validatorlar va tugunlar tarkibidagi o‘zgarishlar
- takroriy avtorizatsiya muvaffaqiyatsizliklari yoki odatdan tashqari imtiyozli ko‘rsatmalar
- dasturiy ta’minot, konfiguratsiya yoki marshrutlardagi kutilmagan o‘zgarishlar
- odatdagi darajadan tashqaridagi imzolash, so‘rov va tranzaksiya muvaffaqiyatsizliklari
- resurslar tugashi, konsensusning to‘xtab qolishi yoki kutilgan tugunlarning yo‘qolishi
- firibgarlik qoidalariga mos keladigan aktiv, ruxsat va hisob o‘zgarishlari

Ogohlantirishlarni ta’sirlangan xostga bog‘liq bo‘lmagan kanalga yuboring. Tegishli jurnallar, konfiguratsiya nusxalari, reyestr hodisalari va tranzaksiya xeshlarini vaqt belgilari bilan saqlang. [Firibgarlik monitoringi](./fraud-monitoring.md) va [Unumdorlik va metrikalar](../advanced/metrics.md) sahifalariga qarang.

## Tiklash rejasi {#recovery-plan}

Tiklash rejasini ishlab chiqarish muhitida ishga tushirishdan oldin tayyorlang. Tiklash rejasida quyidagilar belgilanishi shart:

- hodisani kim e’lon qilishi va muvofiqlashtirishi mumkin
- validatorlar, infratuzilma operatorlari, ilova egalari va ta’sirlangan foydalanuvchilar bilan qanday bog‘lanish mumkin
- qaysi vakolatli hisoblar ruxsatlarni bekor qilishi, kalitlarni almashtirishi yoki tugunlar tarkibini o‘zgartirishi mumkin
- ishonchli bajariladigan fayllar, konfiguratsiya, genezis yozuvlari, zaxira nusxalar va kalitlar ro‘yxati qayerda saqlanadi
- tiklashdan keyin tarmoq va unga bog‘liq ilovalar qanday tekshiriladi

Hodisa yuz berganda:

1. Ta’sirlangan xost, hisobga kirish ma’lumotlari, marshrut yoki vakolatli hisobni ajratib qo‘ying. Dalillarni saqlang.
2. Jurnallar va reyestrga havolalarni saqlang. Har bir tiklash amalini qayd eting.
3. Oshkor bo‘lgan hisobga kirish ma’lumotlari va ruxsatlarni tasdiqlangan boshqaruv jarayoni orqali bekor qiling yoki almashtiring.
4. Dasturiy ta’minot va konfiguratsiyani tekshirilgan artefaktlardan tiklang.
5. Tugunlar tarkibi, konsensus sog‘lomligi, ochiq marshrutlar, monitoring va ilova o‘qishlarini tasdiqlang. Yozish amallarini faqat bu tekshiruvlar muvaffaqiyatli o‘tgandan keyin davom ettiring.
6. Asosiy sababni hujjatlashtiring. Nazorat choralari, avtomatlashtirish va mashqlarni yangilang.

::: warning

Qaytarib bo‘lmaydigan reyestr amallari uchun oldindan ko‘rib chiqilgan tartiblarga amal qiling. Ta’sirlangan vakolatli hisob va aktivlarga mos tasdiqlarni talab qiling.

:::
