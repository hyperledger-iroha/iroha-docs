---
translation_locale: uz
translation_source: /blockchain/staking-rewards.md
translation_source_hash: d4630f9a80485c498524ec05311769980fa62e9892d61d497d703823c2d1eaae
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Steyking mukofotlari {#staking-rewards}

SORA Nexus moliyalashtirilgan validator mukofotlarini o‘sha validatorni nominatsiya qilgan hisoblar bilan avtomatik ravishda bo‘lishadi. Validatorlar va xazina operatorlari oluvchilar ro‘yxatini yubormaydi.

Mukofotlar uchun faqat autentifikatsiya qilingan komissiya konvertatsiyasi orqali haqiqatda olingan XOR ishlatiladi. Steykingning asosiy summasi va yangi chiqarilgan tokenlar hech qachon mukofotlarni moliyalashtirmaydi.

## Steyk qachon daromad keltiradi {#when-stake-earns}

Har bir validator o‘zining yalpi mukofotini Honiara kalendar oyi uchun autentifikatsiya qilingan xizmat sanoqlari asosida oladi. To‘lov bog‘lamasi xizmat balandligida o‘zining steyking vakolati yo‘lagida ro‘yxatdan o‘tishi faol bo‘lgan validatorlar imzolagan yakunlangan bloklarni sanaydi. Mukofot taqsimoti har bir yakunlangan xizmat bloki oxirida qayd etilgan mukofotga loyiq steykdan foydalanadi. Konvertatsiya va talab qoldiqlari o‘tgan ulushlarni belgilamaydi.

Faqat garovga qo‘yilgan o‘z steyki va garovga qo‘yilgan nominatsiyalar daromad keltiradi. Depozit u qayd etilgan blokdan boshlab daromad keltira boshlaydi.

Garovdan chiqarish uchun so‘ralgan miqdor qo‘mitada ushlab turish yoki jarima javobgarligi davom etayotgan bo‘lsa ham, o‘sha so‘rov qayd etilgan blokda daromad keltirishni to‘xtatadi. Jarima solish mukofotga loyiq steykni u qo‘llangan blokdan boshlab o‘zgartiradi va avvalgi ulush tarixini qayta yozmaydi.

## Mukofotlar qanday taqsimlanadi {#how-rewards-are-divided}

Steyklari bir xil bo‘lgan ketma-ket xizmat bloklari guruh hosil qiladi. Validatorning kichik birliklardagi yalpi mukofoti `G` va umumiy xizmat sanog‘i `T` bo‘lsa, `P` dan `C` gacha bo‘lgan jamlangan xizmat sanoqlarini qamrab olgan guruh `floor(G*C/T) - floor(G*P/T)` oladi.

Har bir guruhdan avval validatorning operator ulushi to‘lanadi. Qolgani — guruh taqsimlaydigan summa. Validator bu ulushni ro‘yxatdan o‘tayotganda belgilaydi. Misol uchun [Mukofotlar](/uz/blockchain/staking.md#rewards) bo‘limiga qarang.

Har bir guruh o‘z summasini aniq steyk miqdorlari asosida mutanosib taqsimlaydi. Qolgan kichik birliklar eng katta kasr qoldiqlariga beriladi, tenglik holatlari esa hisoblarning kanonik tartibi bo‘yicha hal qilinadi. Har bir kichik birlik saqlanib qoladi.

Mukofotga loyiq steyki bo‘lmagan xizmat guruhi o‘z mukofotini xizmatni bajargan validatorga beradi.

## Hisoblanish va yechib olish {#accrual-and-withdrawal}

Konvertatsiya har qanday talab mavjud bo‘lishidan oldin moliyalashtirilgan XOR ni zaxiraga ajratadi. Har bir moliyalashtirilgan taqsimot har bir qayd etilgan blokda, mijoz ko‘rsatmalari bajarilishidan oldin, ko‘pi bilan bitta hajmi cheklangan ulush tarixi sahifasiga oldinga siljiydi. Ayni to‘lov bog‘lamasi uchun keyingi konvertatsiya bu sahifalar tugashini kutadi.

Shu sababli moliyalashtirish va hisoblanish kechikishi mumkin; nominator ulushini tasdiqlash uchun validatordan hech qanday amal talab qilinmaydi. Hisoblanish bloklar yoki tranzaksiyalar yaratmaydi; butunlay faoliyatsiz zanjir navbatdagi blok hosil bo‘lishi uchun odatiy yuborilgan ish yoki sertifikatlangan yo‘lak birlashmalarini kutadi.

Mavjud mukofotlarni autentifikatsiya qilingan `ClaimPublicLaneRewards` ko‘rsatmasi bilan yechib oling. Oluvchi o‘zining tarmoq qamrovi, amal qilish muddati tugaydigan balandlik va bitta `fee_claim` ni o‘z ichiga olgan `PublicLaneRewardClaimPlanV1` ni imzolaydi. Talab konvertatsiya hayot siklining muhrini, benefitsiar identifikatori va tahririni, mukofot pulining XOR aktivini, oluvchining XOR aktivini, talab qilinadigan to‘liq summani va keyingi talab tartib raqamini bog‘laydi. Yetishmayotgan, eskirgan va hech narsani o‘zgartirmaydigan talablar mablag‘ ko‘chishidan oldin rad etiladi. Komissiya siyosatidagi to‘lov chegarasidan past summalar zaxirada qoladi va to‘planishda davom etadi; ular hech qachon yo‘qotilmaydi.

So‘ralgan yo‘lak faol bo‘lsa va faol to‘lov bog‘lamasining mukofot yo‘lagiga mos kelsa, `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account>` joriy benefitsiarning hisoblangan XOR ini, jumladan to‘lov chegarasidan past summalarni ham ko‘rsatadi. Faol bo‘lmagan bog‘lama mukofotlar zaxirada qolgan bo‘lsa ham bo‘sh ro‘yxat qaytaradi. `iroha --fee-payer authority app staking claim-rewards --lane-id <LANE_ID> --claim-plan <PATH>` Norito JSON talab rejasini yuboradi; oluvchi sukut bo‘yicha sozlangan vakolat hisoblanadi.

Hisobni tiklash benefitsiar tarixini saqlab qoladi, shu tufayli autentifikatsiya qilingan vorisi to‘lanmagan va kechikkan mukofotlarni olishi mumkin. Garovdan chiqarish, chiqish va validatorni qayta bog‘lash qayd etilgan huquqlarni o‘chirmaydi.

Talablar takroriy yuborishdan himoyalangan va muvaffaqiyatsiz to‘lov talabni hamda uning hisobini orqaga qaytaradi. Qayta ishga tushirishdagi solishtirish moliyalashtirilgan taqsimotlar, hisobga o‘tkazilgan huquqlar, talablar va zaxiradagi saqlovni tekshiradi. Mukofotlar steykingning asosiy summasidan alohida saqlanadi, shuning uchun hisoblanish garovdagi steykni o‘zgartirmaydi va qo‘mitaning har bir a’zosi konsensusda bitta teng ovozga ega bo‘lib qoladi.

Steyking ulushlari tarixining yopilgan sahifalari va mukofot kvitansiyalari blokcheynning haqiqiyligi tasdiqlangan asl arxivida qoladi. Faol holat hajmi cheklangan oxirgi sahifalarni, tarixga ixcham havolalarni, tekshiruv nuqtalarini va to‘lanmagan qoldiqlarni saqlaydi. Daromad oyi tugagach, uning oxirgi sahifasi kechikkan mablag‘ kelishidan oldin ham faol holatdan chiqarilishi mumkin; mukofot hisoblash kerak bo‘lganda arxivdagi sahifani o‘qiydi.

Oyning qolgan havolalari faqat moliyalashtirish va mukofot hisoblash to‘liq yakunlanib, hamyonlar hisob-kitobining doimiy yozuvi o‘sha oy uchun boshqa komissiya mablag‘i kelmasligini tasdiqlagandan so‘ng o‘chiriladi. Arxiv mavjud bo‘lmasa, ishlov berish qoldiqlarni yoki to‘lov talablarini qisman o‘zgartirmasdan kutadi. Qayd etilgan mukofot huquqlarining muddati tugamaydi.

Mahkamlangan nomzod relizda avtomatik moliyalashtirilgan konvertatsiya va bir nechta nominator imzolagan talablarni haqiqiy ko‘p tugunli tarmoqda malaka sinovidan o‘tkazish hali ochiq masala bo‘lib qolmoqda. Mahkamlangan [ochiq yo‘lak steykingi spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_public_lanes.md) va [mukofot hisoblanishining amalga oshirilishi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/validation_fee_rewards.rs) bilan tanishing.
