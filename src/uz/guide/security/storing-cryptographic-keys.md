---
translation_locale: uz
translation_source: /guide/security/storing-cryptographic-keys.md
translation_source_hash: 4427ad8f07fc3a87eae1ee5a48a142a6bbc8c4998cb4344c22637aa32d7241e0
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Kriptografik kalitlarni saqlash {#storing-cryptographic-keys}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Maxfiy kalit o‘z vakolatli hisobiga ruxsat etilgan har qanday amalni tasdiqlashi mumkin. Maxfiy kalitni hech qachon boshqalarga bermang. Kalitning boshlang‘ich qiymati, tiklash sirlari, bearer tokenlari va eksport qilingan kalit fayllarini ham xuddi shunday ehtiyotkorlik bilan himoya qiling.

Kalitlarni saqlash usulini ishlab chiqarish muhitida ishga tushirishdan oldin tanlang. U xavf ostidagi qiymatga, hisob kontrolleri siyosatiga va joylashtirishning tiklash jarayoniga mos bo‘lishi shart.

## Kalitlarni saqlash chegarasini belgilash {#define-the-custody-boundary}

- Har bir vakolatli hisob, ochiq kalit, algoritm, muhit, maqsad, mas’ul saqlovchi, saqlash joyi, zaxira nusxa va almashtirish tartibi ro‘yxatini yuriting.
- Ishlab chiqish, sinov, ishlab chiqarish, kundalik tranzaksiyalar, boshqaruv, joylashtirish va tiklash uchun alohida kalitlardan foydalaning.
- Odamlar va jarayonlarga faqat ularning roli talab qiladigan kalitlardan foydalanish huquqini bering.
- Xavf modeli talab qilsa, yuqori qiymatli yoki boshqaruvga oid imzolash uchun mustaqil tasdiqni majburiy qiling.
- Imzolovchi qaysi tarmoq va vakolatli hisobdan foydalanishi mumkinligini qayd eting. Imzolash xizmati bu doiradan tashqaridagi so‘rovlarni rad etishi shart.

## Mos saqlash usulini tanlash {#choose-an-appropriate-storage-method}

Mahalliy ishlab chiqish, nazorat ostidagi sinovlar yoki kalitni xavfsiz topshirish uchun kalitni kirish ruxsatlari cheklangan faylga eksport qilish mumkin. Qo‘llab-quvvatlanadigan Unix platformasida kalitlar uchun yangi katalogni `kagami` bilan yarating:

```bash
kagami keys --algorithm ed25519 --out-dir ./client-key
```

Ota katalog mavjud bo‘lishi, maqsadli katalog esa mavjud bo‘lmasligi kerak. Kagami uni faqat siz ocha oladigan qilib yaratadi. Kagami `public.key` va `private.key` fayllarini `0600` rejimida yozadi; `--pop` berilsa, `pop.hex` ham yoziladi. Kagami fayl tizimida faqat egasiga ruxsat berish qoidalarini ta’minlay olmaydigan platformalarda buyruq xato bilan tugaydi.

Maxfiy kalit fayli — shifrlanmagan eksport. Uni versiyalarni boshqarish tizimiga, umumiy jildlarga, jurnallarga, tiketlarga, chatga va yig‘ish artefaktlariga kiritmang. Ishlab chiqarish kalitini kalitlarni saqlash uchun tasdiqlangan himoyalangan muhitga import qiling, keyin eksport faylini joylashtirishda belgilangan tartib bo‘yicha o‘chiring. Ishlab chiqish kalitini ishlab chiqarish muhitida qayta ishlatmang.

Ishlab chiqarish uchun kalitlarni saqlashning auditdan o‘tgan himoyalangan muhitini afzal ko‘ring, masalan:

- apparat xavfsizlik moduli yoki apparat himoyasidagi kalitlar ombori
- operatsion tizim yoki mobil qurilmaning kalitlar ombori
- ajratilgan imzolash xizmati
- kalitni faqat ruxsat berilgan ish yukiga beradigan sirlar boshqaruvchisi

Tanlangan integratsiya qo‘llab-quvvatlasa, kalitlarni eksport qilib bo‘lmaydigan holatda saqlang. Kalitlarni saqlash tizimi Iroha vakolatli hisobi talab qiladigan algoritm va imzolash amalini qo‘llab-quvvatlashiga ishonch hosil qiling.

Saqlanayotgan ma’lumotni shifrlash uning saqlangan nusxasini himoya qiladi. Ruxsatsiz jarayon yoki operator shifri ochilgan baytlarni qo‘lga kiritgandan keyin bu kalitni himoya qilmaydi. Xost himoyasini kuchaytiring, bajarish muhitiga kirishni cheklang va imzolash faoliyatini monitoring qiling.

## Tugun kalit fayllari {#node-key-files}

`iroha3d` tugunning maxfiy kalitlarini `<data_dir>/secrets/` katalogidagi qat’iy belgilangan fayllardan o‘qiydi:

| Fayl | Vazifasi | Fayl bo‘lmasa |
| --------------- | ---------------------------------------------------- | ---------------------------------- |
| `validator.key` | Tugunni identifikatsiya qiladi va uning konsensus ovozlarini imzolaydi | Tugun ishga tushishni rad etadi |
| `transport.key` | Shifrlangan tugunlararo ulanishlarda tugunni identifikatsiya qiladi | Tugun yangi kalit yaratadi |
| `streaming.key` | Tugunning o‘z oqim seanslari holat nusxalarini shifrlaydi | Tugun yangi kalit yaratadi |

Tugun boshqa foydalanuvchilar o‘qiy oladigan, ramziy havola bo‘lgan yoki bittadan ortiq qattiq havolasi bor kalit faylini rad etadi. Undan yuqoridagi kataloglarga boshqa foydalanuvchilar yoza olmasligi kerak.

`validator.key` faylini undan foydalanadigan xostning o‘zida `kagami node init` bilan yarating. Hech qachon ikkita tugunni bir xil validator kaliti bilan ishga tushirmang. Ikkalasi ham imzolasa, tarmoq bir-biriga zid ovozlarni qoidabuzarlik dalili sifatida qayd etishi mumkin.

`validator.key` faylining zaxira nusxasini tugun holatidan alohida saqlang. `<data_dir>/state/kura-sumeragi-records` katalogidagi konsensus xavfsizligi yozuvlarini hech bir zaxira nusxa yoki disk obraziga kiritmang. Ular validatorning ikki marta ovoz berishiga yo‘l qo‘ymaydi, eski nusxa esa buni qila olmaydi.

## Imzolash jarayonlarini himoya qilish {#protect-signing-workflows}

- Operatorlar uchun nomma-nom identifikatorlar, kuchli autentifikatsiya va imzolash tizimlariga audit qilinadigan kirishdan foydalaning.
- Xom kalitlarni buyruq satri argumentlariga, qobiq tarixiga, muhit o‘zgaruvchilari nusxalariga, jarayonlar ro‘yxatiga, nosozlik hisobotlariga va ilova jurnallariga tushirmang.
- Imzolovchini faqat zarur amal uchun oching. Foydalangandan keyin seansni yoping yoki muddatini tugating.
- Tasdiqlashdan oldin vakolatli hisob, tarmoq, ko‘rsatmalar, aktivlar va komissiyalarni ko‘rsating.
- Imtiyozli yoki yuqori qiymatli tranzaksiyalar uchun aniq tasdiqlashni talab qiling.
- Maxsus mijoz integratsiyasi imzolashni boshqa komponentga topshira olsa, xom maxfiy kalitlarni brauzer sahifalari va umumiy maqsadli ilova jarayonlaridan tashqarida saqlang.

Ochiq matnli mijoz konfiguratsiyasi faqat mahalliy ishlab chiqish va nazorat ostidagi sinovlar uchun yaroqli. Ishlab chiqarish muhitidagi integratsiya imzolarni kalitlarni saqlash uchun tasdiqlangan himoyalangan muhitdan olishi kerak. Standart Iroha CLI maxfiy kalitni mijoz konfiguratsiyasidan yoki `private_key_file` ko‘rsatgan, faqat egasi ocha oladigan fayldan o‘qiydi. U tashqi imzolovchi uchun umumiy adapter taqdim etmaydi. Maxsus mijozlar tranzaksiya foydali yukining xeshini tuzib, tashqi imzolovchi yaratgan imzoni biriktirishi mumkin.

## Kalitlarni zaxiralash va tiklash {#back-up-and-recover-keys}

- Faqat tiklash siyosati zaxira nusxani talab qiladigan kalitlardan zaxira nusxa oling.
- Zaxira nusxalarni shifrlang va ularni ishlayotgan imzolovchidan alohida saqlang.
- Zaxira nusxaga ham ishlayotgan kalitdagi kirish va tasdiqlash nazoratini qo‘llang.
- Vazifalarni ajratish talab qilinsa, tiklash uchun hisobga kirish ma’lumotlarini mustaqil saqlovchiga topshiring.
- Zaxiradan tiklashni ishlab chiqarish kalitlarini oshkor qilmasdan sinab ko‘ring.
- Zaxira nusxaning har bir yaratilishi, unga har bir kirish, undan tiklash va uning yo‘q qilinishini qayd eting va ko‘rib chiqing.

Aloqasi bo‘lmagan hamyonning mnemonik formati Iroha maxfiy kalitini ifodalay oladi, deb taxmin qilmang. Faqat tanlangan kalitlarni saqlash tizimi qo‘llab-quvvatlaydigan va sinovdan o‘tgan tiklash formatidan foydalaning.

## Oshkor bo‘lgan yoki foydalanishdan chiqarilgan kalitlarni almashtirish {#replace-exposed-or-retired-keys}

Kalitni almashtirishga hodisa yuz berishidan oldin tayyorlaning. Tartibda quyidagilar belgilanishi shart:

1. kalit oshkor bo‘lgan yoki foydalanishdan chiqarilgan deb kim e’lon qila oladi
2. ta’sirlangan imzolovchi qanday ajratib qo‘yiladi
3. yangi kalit qanday yaratiladi va tasdiqlangan himoyalangan saqlash muhitiga qanday joylanadi
4. hisob uchun: kontrollerni ruxsat bilan almashtirish yoki ijtimoiy tiklash yangi kanonik `AccountId` identifikatorini qanday yaratadi va unga bog‘langan holatni qanday ko‘chiradi
5. tugun uchun: zanjirda ruxsat etilgan konsensus kalitini almashtirish yoki o‘chirish yangi kalitning PoP isboti, faollashtirish va bir vaqtda amal qilish siyosati, mahalliy kalit konfiguratsiyasi, `trusted_peers_pop` hamda joylashtirish topologiyasi bilan qanday muvofiqlashtiriladi. Ruxsatli tarmoqda validatorlar genezisda qat’iy belgilanadi, shuning uchun oshkor bo‘lgan validator kalitini almashtirish yangi tarmoq yaratishni anglatadi
6. bog‘liq konfiguratsiyalar, ilovalar va operatorlar yangi `AccountId`, ochiq kalit yoki tugun identifikatoriga qanday o‘tadi
7. eski kalitning vakolati qanday olib tashlanadi va uning nusxalari qanday arxivlanadi yoki yo‘q qilinadi
8. shundan keyin tarmoq va unga bog‘liq ilovalar qanday tekshiriladi

::: warning

Shifrlash yoki yangi parol nusxalangan maxfiy kalitni yana xavfsiz qila olmaydi. Kalit oshkor bo‘lgani gumon qilinsa, undan foydalanishni to‘xtating va tasdiqlangan almashtirish yoki bekor qilish tartibiga amal qiling.

:::

[Kriptografik kalitlarni yaratish](./generating-cryptographic-keys.md), [Operatsion xavfsizlik](./operational-security.md) va [Xavfsizlik tamoyillari](./security-principles.md) sahifalariga qarang.
