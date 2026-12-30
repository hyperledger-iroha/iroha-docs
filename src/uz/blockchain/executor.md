---
translation_locale: uz
translation_source: /blockchain/executor.md
translation_source_hash: e7bcad33772d6aa1efdb225a6a09b69c5affed858f621e28ca5d9b6a6b433c3e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ijrochi va ruxsat siyosati {#executor-and-permission-policy}

Har bir hisob nima qila olishini ijrochi hal qiladi. U tranzaksiyadagi har bir ko‘rsatmani, shuningdek, har bir so‘rovni reyestr ularni bajarishidan oldin tekshiradi. Bitta ko‘rsatma rad etilsa, butun tranzaksiya rad etiladi.

Bu sahifada himoyalangan amal qanday ishlashi, ruxsat berish bilan yangi ijrochi o‘rtasida qanday tanlash va ijrochini almashtirishdan oldin nimani ko‘rib chiqish kerakligi ko‘rsatiladi. Ruxsatlar modelining o‘zi haqida avval [Ruxsatlar](/uz/blockchain/permissions.md) sahifasini o‘qing.

## Himoyalangan amal qanday ishlaydi {#how-a-protected-operation-works}

Aytaylik, Bob Alice hisobining metama’lumotlarini o‘zgartirmoqchi:

1. Bob Alice hisobi uchun `SetKeyValue` ko‘rsatmasi bor tranzaksiyani imzolaydi.
2. Ijrochi Bob bu hisobning egasi emasligini ko‘radi. U foydali yukida Alice hisobi ko‘rsatilgan `CanModifyAccountMetadata` ruxsatini qidiradi.
3. Bobda bu ruxsat yo‘q: na bevosita, na rol orqali. Ijrochi tranzaksiyani rad etadi va hech narsa o‘zgarmaydi.
4. Alice Bobga shu ruxsatni beradigan `Grant` ko‘rsatmasini imzolaydi. U buni qila oladi, chunki ruxsatda ko‘rsatilgan obyektning egasi.
5. Bob tranzaksiyasini qayta yuboradi. Ijrochi ruxsatni topadi va tranzaksiyaga ruxsat beradi.
6. Alice istalgan vaqtda bu ruxsatni `Revoke` bilan bekor qilishi mumkin.

Hech bir qadam ijrochini o‘zgartirmadi. Alice faqat ruxsat kimda ekanini o‘zgartirdi. [Ruxsatlar va rollar](/uz/cookbook/permissions-and-roles.md) amaliy misolida bu qadamlar CLI va Rust bilan bajariladi.

## Eng kichik o‘zgarishni tanlash {#choose-the-smallest-change}

Bu jadvalning yuqorisidan boshlang va ehtiyojingizga mos keladigan birinchi qatorda to‘xtang:

| Nima qilmoqchisiz | Nimadan foydalanish kerak | Kim hal qiladi |
| --- | --- | --- |
| Bitta hisobga yana bitta amalga ruxsat berish | Ruxsat tokeni bilan `Grant` | Obyekt egasi yoki shu tokenga ega hisob |
| Bir nechta hisobga bir xil kirish huquqini berish | [Rol](/uz/blockchain/permissions.md#permission-groups-roles) | `CanManageRoles` ruxsatiga ega hisob |
| Amal uchun bir necha kishining roziligini talab qilish | Shu ruxsatga ega [ko‘p imzoli hisob](/uz/cookbook/multisig.md) | A’zolar, kvorum bilan |
| O‘z ilovangizga o‘z qoidangizni qo‘shish | O‘z ruxsati bor [shartnoma](#let-a-contract-manage-access) | Shartnoma egasi |
| Aktivga cheklov qo‘yish | [Aktiv siyosati](/uz/blockchain/assets.md) | Aktiv ta’rifi egasi |
| Butun tarmoqda nimaga ruxsat berilishini o‘zgartirish | [Yangi ijrochi](#replace-the-executor) | `CanUpgradeExecutor` ruxsatiga ega hisob |

Qoida allaqachon mavjud bo‘lib, faqat hisoblar ro‘yxati o‘zgarsa, ruxsat berish yetarli. Qoida yangi bo‘lib, faqat bitta shartnoma chaqiruvlariga taalluqli bo‘lsa, o‘sha shartnoma yetarli. Yangi ijrochi faqat tarmoq ko‘rsatmalarni hamma uchun boshqacha rad etishi yoki ularga boshqacha ruxsat berishi kerak bo‘lganda zarur.

## Kirish huquqini shartnoma orqali boshqarish {#let-a-contract-manage-access}

Shartnoma o‘z ruxsatlarini belgilashi va ularni berishi mumkin. Bu misolda klubga hamma a’zo bo‘la oladi, lekin ichkariga faqat a’zolar kira oladi:

<<< @/public/examples/contracts/club.ko{kotodama}

Bu yerda ikkita hisob harakat qiladi va har biriga o‘z huquqi kerak:

- **Chaqiruvchi.** `authorize(Member)` tufayli tarmoq chaqiruvchida shartnomaning `Member` ruxsati bor-yo‘qligini tekshiradi. Bu ruxsatsiz funksiya bajarilmaydi.
- **Shartnoma.** Reyestrga o‘zgarishlarni chaqiruvchi emas, shartnomaning o‘z hisobi kiritadi. `Member` ruxsatini berish uchun shu hisobning o‘zida ham `Member` bo‘lishi shart. Shartnoma egasi uni joylashtirishdan keyin bir marta beradi.

`Member` faqat shu shartnoma uchun amal qiladi. U aktivlar, hisoblar yoki boshqa shartnomalarga kirish huquqini bermaydi, shuning uchun shartnomadagi xato tarmoq qoidalarini zaiflashtira olmaydi. Ruxsat berishning o‘zi haqida [Aqlli shartnomalar](/uz/blockchain/smart-contracts.md) sahifasiga qarang.

## Ijrochini almashtirish {#replace-the-executor}

Tarmoq ichki o‘rnatilgan ijrochi bilan ish boshlaydi. U `iroha3d` ning bir qismi bo‘lib, har bir ko‘rsatmani [ruxsat tokenlari](/uz/reference/permissions.md) bo‘yicha tekshiradi. Genezisda uni `"executor": null` tanlaydi.

Sizning o‘z ijrochingiz — Iroha virtual mashinasi (IVM) uchun dastur. U genezisda bo‘lishi mumkin yoki uni keyinroq `CanUpgradeExecutor` ruxsatiga ega hisob `Upgrade` ko‘rsatmasi bilan o‘rnatishi mumkin.

::: danger Dasturingiz ichki o‘rnatilgan ruxsat tekshiruvlarining o‘rnini egallaydi

Yangilashdan keyin tugun ko‘rsatmaga ruxsat berilgan-berilmaganini faqat sizning dasturingizdan so‘raydi. `CanTransferAsset`, `CanModifyAccountMetadata` va boshqa ko‘pchilik tokenlarning ichki o‘rnatilgan tekshiruvlari endi bajarilmaydi. Doim “ha” deb javob beradigan dastur har bir hisobga deyarli hamma narsani qilishga, jumladan, boshqalarning aktivlarini o‘tkazishga imkon beradi.

Iroha repozitoriysidagi `defaults/executor.to` fayli aynan shunday dastur. U testlar uchun mavjud. Uni qiymat saqlaydigan tarmoqqa hech qachon o‘rnatmang.

:::

Bir nechta qoida tugunning bir qismi bo‘lib, har qanday ijrochi bilan ham kuchda qoladi:

- eskrou va aktiv qulflarining egalik qoidalari
- shartnomalarni joylashtirish va shartnoma ruxsatlari avtorizatsiyasi
- hisob taxalluslari va himoyalangan so‘rovlarning maxfiylik tekshiruvlari. Dasturingiz ko‘proq so‘rovni rad etishi mumkin, lekin tugun rad etadigan so‘rovga ruxsat bera olmaydi

### Dastur nimalarni oladi {#what-the-program-receives}

Tugun bitta dasturni uch maqsadda bajaradi: ko‘rsatmani tekshirish, so‘rovni tekshirish va dasturning o‘zini o‘rnatish uchun.

| Maqsad | Kirish ma’lumotlari | Kutiladigan natija |
| --- | --- | --- |
| Ko‘rsatmani tekshirish | Imzolovchi, eng so‘nggi blok sarlavhasi, ko‘rsatma | Ruxsat yoki sababi ko‘rsatilgan rad javobi |
| So‘rovni tekshirish | Imzolovchi, eng so‘nggi blok sarlavhasi, so‘rov | Ruxsat yoki sababi ko‘rsatilgan rad javobi |
| O‘rnatish | Imzolovchi, joriy blok sarlavhasi | Yangi ma’lumotlar modeli (ixtiyoriy) yoki rad javobi |

Dasturning reyestrga kirish huquqi yo‘q. U balanslarni, rollarni yoki hisob ruxsatlarini o‘qiy olmaydi. Shuning uchun u ruxsat tokenlarini ichki o‘rnatilgan ijrochi kabi tekshira olmaydi. U faqat imzolovchi va ko‘rsatma mazmuniga bog‘liq qoidalarga mos keladi, masalan, “aktivlarni faqat shu hisoblar ro‘yxatdan o‘tkaza oladi”.

Dastur zanjirdagi [ijrochi cheklovlaridan](/uz/reference/genesis.md) ham oshmasligi shart: `fuel`, `memory` va `execution_depth`. Haddan tashqari ko‘p yoqilg‘i sarflaydigan dastur ko‘rsatmani `TooComplex` bilan rad etadi.

::: info Vositalarning hozirgi holati

Iroha-da to‘liq ijrochilar uchun hali kompilyator yoki SDK yo‘q. Kotodama ijrochilarni emas, shartnomalarni yig‘adi. IVM baytkodini hamda uning Norito kirish va chiqish ma’lumotlarini o‘zingiz tayyorlashingiz kerak. Shuning uchun ko‘pchilik tarmoqlar ichki o‘rnatilgan ijrochini saqlab qolishi va o‘z qoidalari uchun shartnomalardan foydalanishi kerak.

:::

### O‘rnatish {#install-it}

Avval joriy ruxsatlar, parametrlar va ko‘rsatmalarni ko‘zdan kechiring:

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

So‘ngra yangi dasturni `CanUpgradeExecutor` ruxsatiga ega hisob bilan o‘rnating:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

Bu buyruq natijani kutmaydi. Tarmoq yangilashni rad etsa ham, buyruq xatosiz tugaydi. Natijani buyruq chiqargan xesh orqali tekshiring:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

Muvaffaqiyatli yangilashdan keyin `tx status` `Applied` holatini, rad etilganidan keyin esa `Rejected` holatini ko‘rsatadi. `tx get` sababini ham chiqaradi.

Yangilash — bitta tranzaksiya. O‘rnatish muvaffaqiyatsiz tugasa, eski ijrochi faol qoladi. Tarmoq quyidagi hollarda yangilashni rad etadi:

- Imzolovchida `CanUpgradeExecutor` yo‘q. Bu ruxsatni faqat genezisda berish mumkin, shuning uchun uni kim olishini tarmoqni yaratishdan oldin hal qiling.
- Eskrou, aktiv qulfi yoki shunga o‘xshash majburiyat hali ochiq. U tomonlar qabul qilgan qoidalar bo‘yicha yakunlanishi shart.
- Baytkod yaroqsiz, haddan tashqari ko‘p resurs ishlatadi yoki o‘zining o‘rnatilishini rad etadi.

### Xavflar {#risks}

| Xavf | Nima qilish kerak |
| --- | --- |
| Yangi dastur haddan tashqari ko‘p narsaga ruxsat beradi | Har bir ko‘rsatma turini hech qanday huquqi yo‘q hisob bilan sinang |
| Yangi dastur haddan tashqari ko‘p narsani, jumladan, keyingi `Upgrade` ko‘rsatmasini rad etadi | Sinov tarmog‘ida ikkinchi yangilashni ham sinang. Hech kim yangilay olmasa, qoidalarni zanjirda tuzata olmaysiz |
| Ko‘rsatma yoki token o‘zgargani uchun ilovalar to‘xtaydi | Ma’lumotlar modelini o‘zgarishdan oldin va keyin solishtiring hamda ilova jamoalarini xabardor qiling |
| Bitta o‘g‘irlangan kalit tarmoq qoidalarini o‘zgartiradi | `CanUpgradeExecutor` ruxsatini faqat ko‘p imzoli hisobga bering |
| Validatorlar natija bo‘yicha kelisha olmaydi | Dastur har bir tugunda bir xil javob berishi shart. Hech qachon mahalliy vaqtga yoki tasodifiylikka tayanmang |

Ichki o‘rnatilgan ijrochiga qaytaradigan ko‘rsatma yo‘q. Yangilashni ortga qaytarib bo‘lmaydigan o‘zgarish deb hisoblang.

## Siyosat o‘zgarishini ko‘rib chiqish {#review-a-policy-change}

Yangi rol, shartnoma ruxsati va yangi ijrochi uchun bir xil ko‘rib chiqish tartibini qo‘llang:

1. **Qoidani bitta gap bilan yozing.** Hisob, amal va obyektni ko‘rsating.
2. Yuqoridagi jadvaldan **eng kichik o‘zgarishni tanlang**.
3. **O‘zgarishni boshqa odam ko‘rib chiqsin.** Ko‘rib chiquvchi faqat baytkodni emas, manba kodini ham oladi, uni qayta yig‘adi va xeshlarni solishtiradi.
4. **Ikkala holatni ham [mahalliy tarmoqda](/uz/get-started/launch-iroha.md) sinang.** Amal mo‘ljallangan hisob uchun muvaffaqiyatli bajarilishini, boshqa hisob uchun esa rad etilishini ko‘rsating. Eski amallarni ham sinang.
5. **Uni bir nechta imzolovchi bilan tasdiqlang.** Ular tasdiqlagan xeshni yozib qo‘ying.
6. O‘zgarishdan keyin **natijani zanjirda o‘qing** va 4-qadamdagi sinovni rad etilishi shart bo‘lgan hisob bilan takrorlang.
7. **Hodisalarni kuzating.** [Ijrochi, rol va ruxsat hodisalariga](/uz/blockchain/filters.md) obuna bo‘ling, shunda hech kim siyosatni sezdirmasdan o‘zgartira olmaydi.

## Tegishli sahifalar {#related-pages}

- [Ruxsatlar](/uz/blockchain/permissions.md) — tokenlar, rollar va ularni kim bera olishi
- [Ruxsat tokenlari ma’lumotnomasi](/uz/reference/permissions.md) — har bir token va uning foydali yuki
- [Ko‘rsatmalar ma’lumotnomasi](/uz/reference/instructions.md#availability) — ichki o‘rnatilgan ijrochi qaysi ko‘rsatmalarga ruxsat berishi
- [Boshqaruv](/uz/blockchain/governance.md) — tarmoq o‘zgarishlarni qanday tasdiqlashi
- [Ruxsatlar va rollar](/uz/cookbook/permissions-and-roles.md) — buyruqlari bor amaliy misol
