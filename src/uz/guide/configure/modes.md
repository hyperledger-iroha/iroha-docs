---
translation_locale: uz
translation_source: /guide/configure/modes.md
translation_source_hash: 2bb65481ee6ad963026f24e24e51df0a7f68323b29b3ee4286827066dff1752f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ommaviy va yopiq blokcheynlar {#public-and-private-blockchains}

Iroha turli konfiguratsiyalarda ishlashi mumkin. O‘z tarmog‘ingizning administratori sifatida tranzaksiya qabul qilinish-qilinmasligini qaysi ijrochi va ruxsat siyosati belgilashini siz hal qilasiz.

Keng tarqalgan profillar — _yopiq_ ruxsatli tarmoqlar va ochiqroq _ommaviy_ tarmoqlar. Ikkalasi ham alohida tugun bajariladigan fayllari orqali emas, balki genezis holati va ijrochi siyosati orqali sozlanadi.

Quyida bu ikki foydalanish holatining asosiy farqlari bayon qilingan.

## Ruxsatlar {#permissions}

_Ommaviy_ blokcheynda ko‘pchilik hisoblar bir xil ruxsatlar to‘plamiga ega. _Yopiq_ blokcheynda har bir hisob faqat o‘ziga aniq berilgan ruxsatlarni oladi.

::: info

Batafsil ma’lumot uchun [ruxsatlarga bag‘ishlangan bo‘limga](/uz/blockchain/permissions.md) qarang.

:::

## Tugunlar {#peers}

_Ommaviy_ blokcheyn odatda `npos` rejimida ishlaydi; unda validatorlarni steyk qo‘ygan nomzodlar orasidan saylovlar tanlaydi. _Yopiq_ blokcheyn odatda `permissioned` rejimida ishlaydi; unda genezisda ko‘rsatilgan validatorlar o‘zgarmaydi.

::: info

Batafsil ma’lumot uchun [tugunlarni boshqarish](peer-management.md) sahifasiga qarang.

:::

## Hisoblarni ro‘yxatdan o‘tkazish {#registering-accounts}

[Genezis bloki (`genesis.json`)](genesis.md) qanday sozlanishiga qarab, hisobni ro‘yxatdan o‘tkazish jarayoni ikki xil bo‘lishi mumkin. Sababini tushunish uchun avval ruxsatlar haqida gaplashamiz.

Qaysi ruxsat tekshiruvlari qo‘llanishini tanlangan ijrochi belgilaydi. Administrator boshqaradigan yopiq tarmoqni yoki ochiqroq tarmoqni shakllantirish uchun genezisda standart [ruxsat tokenlarini](/uz/blockchain/permissions.md) berish mumkin. Bu ruxsatlar faollashgach, hisoblarni ro‘yxatdan o‘tkazish jarayoni farq qiladi.

Ommaviy va yopiq ro‘yxatdan o‘tkazish siyosatlari odatda farq qiladi:

- _Ochiq_ ro‘yxatdan o‘tkazish siyosati talablarga javob beradigan har qanday foydalanuvchidan[^1] hisobni ro‘yxatdan o‘tkazishni qabul qiladi. Standart ijrochi shunday ishlaydi: tranzaksiya komissiyasini to‘lay oladigan har qanday ro‘yxatdan o‘tgan hisob boshqa hisobni ro‘yxatdan o‘tkazishi mumkin.

- _Yopiq_ ro‘yxatdan o‘tkazish siyosati ro‘yxatdan o‘tkazish so‘rovlarini yuborishga bitta hisob yoki bitta aqlli shartnomaga ruxsat berishi mumkin. Maxsus siyosat ro‘yxatdan o‘tkazishni vaqt oralig‘i bilan cheklashi mumkin. U yuboruvchidan, hech bir vakolatli hisobda yana zarb qilish ruxsati bo‘lmagani uchun taklif hajmi qat’iy belgilangan tokenni sarflashni ham talab qilishi mumkin.

`Register<Account>` ko‘rsatmasi har doim allaqachon mavjud hisobdan keladi. Uni kim yuborishi mumkinligini cheklash uchun maxsus ijrochini o‘rnating.

::: info

Ommaviy va yopiq rejimlar ijrochi va genezis siyosatidagi tanlovlardir. Ikkalasi ham bir xil tugun bajariladigan faylidan foydalanadi. Ochiq tarmoqni ishga tushirishdan oldin tanlangan ijrochi va genezis ruxsatlarini ko‘rib chiqing.

:::

`Register<Account>` ko‘rsatmalari haqida batafsil ma’lumot uchun [ko‘rsatmalar](/uz/blockchain/instructions.md#un-register) bo‘limiga qarang.

[^1]: `Register<Account>` kanonik, domensiz `AccountId` uchun reyestr holatini yaratadi; domen marshrutlash va taxalluslar alohida boshqariladi.
