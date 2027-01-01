---
translation_locale: uz
translation_source: /blockchain/lanes-and-dataspaces.md
translation_source_hash: f0e70842053f7b6067dc9f074e8b7d256330527a5693a393a90370858d3afd72
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Yo‘laklar va ma’lumotlar makonlari {#lanes-and-data-spaces}

Iroha ishni ikki xil usulda taqsimlaydi. **Ma’lumotlar makoni** “bu kimning muhiti?” degan savolga javob beradi. Uning o‘z nomlari, balanslari, ruxsatlari va siyosati bor. **Yo‘lak** esa “bu tranzaksiyani avval qaysi validatorlar sertifikatlaydi?” degan savolga javob beradi. U zanjirga olib kiradigan parallel yo‘ldir.

Bu sahifa yordamida ulardan qaysi biri kerakligini hal qiling, tranzaksiya yo‘lak orqali qanday o‘tishini tushunib oling va ma’lumotlar makonlari o‘rtasidagi to‘lovlar qanday qilib atomik bo‘lib qolishini ko‘ring.

| Savol | Ma’lumotlar makoni | Yo‘lak |
| --------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Bu nima? | Ma’lumotlar, vakolat va siyosat uchun muhit | Tranzaksiyalar paketlarini sertifikatlaydigan yo‘l |
| U qanday aniqlanadi? | `DataSpaceId` raqami va `universal` kabi taxallus bilan | `LaneId` raqami bilan |
| Ular qanday bog‘langan? | Ma’lumotlar makonida bir nechta yo‘lak bo‘lishi mumkin | Yo‘lak aynan bitta ma’lumotlar makoniga tegishli |
| U holatni saqlaydimi? | Balanslar va domenlar unga tegishli. Uning o‘z global holati ham bo‘lishi mumkin | Yo‘q. Yo‘lak global holatni hech qachon o‘zgartirmaydi |
| U nimani miqyoslaydi? | Mahalliy yakuniylikka ega bo‘lganda — bajarilishni | Tranzaksiyalarni qabul qilish, tarqatish va sertifikatlashni; bajarilishni emas |

## Ma’lumotlar makonlari {#data-spaces}

Har bir ma’lumotlar makoni SORA Nexus tarmog‘iga ulangan. `0` identifikatori global zanjirning o‘z ma’lumotlar makoni bo‘lgan `universal` uchun zaxiralangan. Boshqa ma’lumotlar makonlarining takrorlanmas identifikatori va taxallusi bo‘ladi. Taxallus domen nomlarining bir qismidir: `payments.universal` domeni `universal` ichida joylashgan. Hisob identifikatori ma’lumotlar makoniga bog‘lanmagan, shuning uchun bitta hisob ularning bir nechtasida ishlashi mumkin.

Ma’lumotlar makoni ikki shakldan birida bo‘ladi. Ikkalasi ham SORA Nexus tarmog‘iga ulangan:

- **Global zanjir ichida.** Uning domenlari, balanslari va qoidalari alohida saqlanadi, lekin u global zanjirning holati va bloklar tarixidan birga foydalanadi. Uning tranzaksiyalarini global zanjirning barcha validatorlari bajaradi.
- **Mahalliy yakuniylik bilan.** Uning o‘z imzolangan genezisi, qo‘mitasi, global holati va bloklar ombori bor va u o‘z bloklarini o‘zi yakunlaydi. Uning genezisi global zanjirni ota zanjir sifatida ko‘rsatadi. Uning tranzaksiyalari global zanjirga hech qanday yuk tushirmaydi. [Mahalliy yakuniylikka ega ma’lumotlar makonlari](#data-spaces-with-their-own-chain) bo‘limiga qarang.

Ma’lumotlar makonining barcha yo‘laklari yo `public`, yo `restricted` bo‘ladi, hech qachon aralash emas. `universal` ma’lumotlar makoni doim ochiq. Cheklangan ma’lumotlar makoni kutayotgan tranzaksiyalarini qaysi tugunlar olishini cheklaydi. Buning o‘zi hech narsani shifrlamaydi: summalar yashirin qolishi kerak bo‘lsa, [maxfiy aktivlardan](/uz/blockchain/anonymous-transactions.md) foydalaning.

## Yo‘lak qanday ishlaydi {#how-a-lane-works}

`0` yo‘lagi global zanjirning bir qismidir: global yetakchi uning tranzaksiyalarini bevosita navbatdan oladi. Qolgan har bir yo‘lak — [Sumeragi](/uz/blockchain/consensus.md) protokolining o‘z qo‘mitasi, yetakchisi, balandliklari va sertifikatlariga ega alohida nusxasi.

<FlowScene name="lanes">

1. Har bir tranzaksiya biror yo‘lakka yo‘naltiriladi. `0` yo‘lagi global zanjirga tegishli.
2. Qolgan har bir yo‘lak tranzaksiyalar paketlarini bajarmasdan sertifikatlaydi.
3. Global yetakchi navbatdagi sertifikatlangan yo‘lak bloklarini o‘z blokida ko‘rsatadi.
4. Global zanjirning har bir validatori ularni bir xil tartibda bajaradi va natija yakuniy bo‘ladi.

</FlowScene>

3-yo‘lakdagi tranzaksiya quyidagi qadamlardan o‘tadi:

1. Tugun tranzaksiyani 3-yo‘lakka yo‘naltiradi va uni shu yo‘lak ishtirokchilariga tarqatadi.
2. 3-yo‘lak yetakchisi uni paketga qo‘shadi. Paketda global zanjirning **langar** deb ataladigan, yaqinda yakunlangan bloki ham ko‘rsatiladi.
3. Yo‘lak qo‘mitasi tarmoq identifikatorini, imzoni, tranzaksiya takroriy emasligini va langarni tekshiradi. U tranzaksiyani bajarmaydi va balanslarni o‘qimaydi. Kvorum yo‘lak blokini sertifikatlaydi.
4. Global zanjir yetakchisi navbatdagi sertifikatlangan yo‘lak bloklarini o‘z blokida ko‘rsatadi. Bu **birlashtirish** deyiladi.
5. Global zanjirning har bir validatori shu yo‘lak bloklarini mahalliy omboridan yuklaydi va ularning tranzaksiyalarini qolganlar bilan bir xil tartibda bajaradi.
6. Global Commit sertifikati natijani yakuniy qiladi.

Demak, yo‘lak sertifikati tranzaksiya yo‘lakka qabul qilinganini isbotlaydi. U tranzaksiya bajarilganini isbotlamaydi. To‘lovni yakuniy deb hisoblashdan oldin global zanjirni kuting.

### Langarlar va yangilik muddati {#anchors-and-freshness}

Langar yo‘lak bloki qancha vaqt yaroqli bo‘lib turishini cheklaydi. Har bir yo‘lakda `A` yangilik chegarasi bor, u standart holatda 16 ta global blokka teng. Langari `a` balandlikda bo‘lgan yo‘lak bloki `h` balandlikdagi global blokda `a + A < h` bo‘lganda eskirgan hisoblanadi.

Eskirgan yo‘lak bloki baribir birlashtiriladi, shuning uchun yo‘lak oldinga siljiydi, lekin uning tranzaksiyalari bajarilmaydi va ular uchun hech narsa olinmaydi. Ular navbatda qoladi va yana taklif qilinadi.

### Global zanjir yo‘laklarni qanday birlashtiradi {#how-the-global-chain-merges-lanes}

Global blok har bir yo‘lakning navbatdagi sertifikatlangan bloklarini uzilishsiz, har bir yo‘lak uchun `max_merge_blocks` tagacha olishi mumkin. Tranzaksiyalar bitta qat’iy tartibda bajariladi:

1. Global blokning o‘z tranzaksiyalari.
2. Birlashtirilgan yo‘lak bloklari, eng kichik yo‘lak raqamidan eng kattasiga qarab.
3. Yo‘lak ichida — eng past yo‘lak balandligidan eng yuqorisiga qarab.
4. Yo‘lak bloki ichida — paketdagi tartibda.

Bu yagona tartib tufayli yo‘laklararo protokolga ehtiyoj qolmaydi. Turli yo‘laklardagi ikki tranzaksiya bitta hisobga taalluqli bo‘lishi mumkin va ulardan qaysi biri avval bajarilishini global blok hal qiladi.

Birlashtirilgan tranzaksiya noto‘g‘ri yo‘lak orqali yuborilgan bo‘lsa, takroriy bo‘lsa, muddati tugagan bo‘lsa yoki boshqa sababga ko‘ra qabul qilib bo‘lmasa, tashlab yuboriladi: u hech narsani o‘zgartirmaydi va komissiya olinmaydi. Global yetakchi qaysi yo‘lakka birinchi xizmat ko‘rsatishni navbatma-navbat almashtiradi, shuning uchun bitta band yo‘lak boshqalarni ishsiz qoldira olmaydi.

### Tranzaksiya qaysi yo‘lakdan o‘tadi {#which-lane-a-transaction-takes}

Zanjir marshrutni yakunlangan holat asosida belgilaydi. Qoidalar quyidagi tartibda tekshiriladi:

1. Butun zanjirni boshqarishga oid ishlar `0` yo‘lagiga boradi: faqat parametrlarni sozlaydigan, taxalluslarni boshqaradigan yoki zanjirlararo xabarlarni tashiydigan paketlar hamda maxfiy boshqaruv ovoz byulletenlari.
2. `universal` dan boshqa ma’lumotlar makoniga mo‘ljallangan tranzaksiya shu ma’lumotlar makonining birinchi faol doimiy yo‘lagiga boradi. Bunday yo‘lak bo‘lmasa, tranzaksiya rad etiladi.
3. Yo‘lak siyosatidagi aniq ko‘rsatilgan `routes` marshrutlari, tartib bo‘yicha. Marshrut hisobga, ko‘rsatma turiga yoki ikkalasiga mos keladi.
4. Qolgan hamma narsa `0` yo‘lagi va faol elastik yo‘laklar o‘rtasida hisob bo‘yicha taqsimlanadi. Bitta hisobning tranzaksiyalari bitta yo‘lakda qoladi, shuning uchun yo‘laklar to‘plami o‘zgarmaguncha ularning tartibi saqlanadi.

Agar tranzaksiya oldinga siljimayotgan yo‘lakda juda uzoq kutsa, global zanjir uni bevosita bajarishi mumkin.

### Yo‘laklar qachon ochiladi va yopiladi {#when-lanes-open-and-close}

**Doimiy** yo‘lak siyosatda o‘z qo‘mitasi bilan ko‘rsatiladi. **Elastik** yo‘lak yukka qarab o‘zi ochiladi va yopiladi. Uning qo‘mitasini tarmoq global validatorlardan tuzadi.

Yo‘lak har safar yaratilganda yangi **inkarnatsiya** oladi: o‘z qo‘mitasi va sozlamalariga ega yangi nusxa identifikatori. Inkarnatsiya hech qachon qayta ishlatilmaydi, shuning uchun eski yo‘lak sertifikati xuddi shu raqamli yangi yo‘lak uchun hech qanday kuchga ega emas.

| Hodisa | Nima bo‘ladi |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Yo‘lak yaratildi | U ikki global blokdan keyin faollashadi |
| Yuk oshdi | `scale_out_permille` ga yetganda yoki undan oshganda bitta elastik yo‘lak ochiladi |
| Yuk kamaydi | `scale_in_permille` dan pastga tushganda eng yuqori raqamli elastik yo‘lak yopiladi |
| Yo‘lak yopiladi | U yangi langarlarni qabul qilmaydi. Yangilik chegarasi o‘tgach, u foydalanishdan chiqariladi |
| Yo‘lak to‘xtab qoldi | Kutayotgan ish bo‘la turib, `stall_window` global blok davomida hech narsa birlashtirilmasa, yo‘lak yopiladi. Doimiy yo‘lak qayta yaratiladi |

Bitta global blokda ko‘pi bilan bitta avtomatik o‘zgarish yuz beradi va ikki o‘zgarish orasida `cooldown` blok o‘tishi kerak. Har bir validator yakunlangan yuk asosida bir xil qarorni hisoblab chiqadi, shuning uchun operatordan hech qanday amal talab qilinmaydi.

### Yo‘laklar nimani miqyoslaydi {#what-lanes-scale}

Yo‘laklar ko‘p bo‘lsa, tarmoq bir vaqtning o‘zida ko‘proq tranzaksiyani qabul qilishi va sertifikatlashi mumkin. Ular global zanjir bajara oladigan tranzaksiyalar sonini oshirmaydi, chunki global zanjirning har bir validatori ularning hammasini birin-ketin bajaradi.

Yuqori chegarani uch qiymat belgilaydi: blokdagi kirish o‘rinlari, blokning gaz cheklovi va har bir blok oralig‘ida bitta blok yaratilishi. Elastik miqyoslash bu chegaraga amal qiladi va maqsadli yuki global zanjir bajara oladigan miqdordan oshib ketadigan yo‘lakni hech qachon ochmaydi. Ko‘proq bajarish uchun ish yukiga mahalliy yakuniylikka ega ma’lumotlar makonini bering.

## Yo‘laklarni sozlash {#configure-lanes}

Yo‘laklar faqat zanjirdagi `sumeragi_lane_policy` parametri ularni belgilaganda mavjud bo‘ladi. Usiz zanjirda faqat `0` yo‘lagi bo‘ladi. Siyosatni `kagami genesis generate --lane-policy <PATH>` bilan genezisga kiriting yoki keyinroq `CanSetParameters` ruxsatini talab qiladigan `SetParameter` bilan o‘zgartiring.

| Maydon | Ma’nosi |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `da_layout` | Yangi yo‘laklar foydali yukining ma’lumot qatorlari va juftlik qatorlari |
| `anchor_freshness` | Yangi yo‘laklar uchun `A` yangilik chegarasi |
| `max_merge_blocks` | Bitta global blok har bir yo‘lakdan birlashtiradigan yo‘lak bloklari soni |
| `stall_window` | Kutayotgan yo‘lak yopilishidan oldin siljishsiz o‘tadigan global bloklar soni |
| `lane_params` | Yangi yo‘laklarning konsensus parametrlari |
| `fixed` | Doimiy yo‘laklar: raqami, ma’lumotlar makoni va kalitga egalik isbotlari bilan qo‘mitasi |
| `routes` | Hisob yoki ko‘rsatma turi bo‘yicha marshrutlash qoidalari |
| `autoscale` | Elastik yo‘laklarning oralig‘i, qo‘mita hajmi, maqsadli yuki, chegara qiymatlari va kutish davri. Ko‘rsatilmasa, elastik yo‘laklar bo‘lmaydi |

Yo‘lak qo‘mitasining hajmi global qo‘mita bilan bir xil qoidaga bo‘ysunadi: BLS-normal kalitlariga ega, 4 dan 31 gacha bo‘lgan `3f + 1` a’zo. Yo‘lak yaratilgan paytdagi sozlamalarini saqlab qoladi. Siyosatdagi o‘zgarishlar keyin yaratiladigan yo‘laklarga taalluqli.

::: warning Nomlari o‘xshash ikki sozlama

Tugun konfiguratsiyasining o‘z `nexus.lane_catalog`, `nexus.dataspace_catalog` va `nexus.routing_policy` sozlamalari bor. Ular boshqaruv manifestlari, maxfiylik, qoidalarga muvofiqlik, komissiyalar va tranzaksiyalarni tugunlar o‘rtasida tarqatish uchun ma’lumotlar makonlari va mantiqiy yo‘laklarni tavsiflaydi. U yerga yozuv qo‘shish sertifikatlovchi yo‘lakni ishga tushirmaydi. Buni faqat `sumeragi_lane_policy` qiladi.

:::

## Mahalliy yakuniylikka ega ma’lumotlar makonlari {#data-spaces-with-their-own-chain}

Ma’lumotlar makoni o‘z bloklarini o‘zi yakunlashi mumkin. Uning validatorlari faqat o‘z tranzaksiyalarini bajaradi va global zanjirni kutmasdan yakuniylikka erishadi. SORA Nexus bajarishni aynan shunday miqyoslaydi: ikki ma’lumotlar makoni o‘z ishini bir vaqtda bajaradi.

Mahalliy yakuniylik ma’lumotlar makonini alohida tarmoqqa aylantirmaydi. Uning imzolangan genezisi SORA Nexus tarmog‘ining global zanjirini ota zanjir sifatida ko‘rsatadi va u shu zanjirda ro‘yxatdan o‘tadi. Ota zanjirni keyin o‘zgartirib bo‘lmaydi, shuning uchun alohida ishga tushirgan tarmog‘ingiz ma’lumotlar makoniga aylana olmaydi.

Global zanjir har bir ro‘yxatdan o‘tgan ma’lumotlar makoni uchun kichik yozuv saqlaydi. Bu yozuv unga sertifikat haqiqatan ham o‘sha ma’lumotlar makonidan kelganini tekshirish imkonini beradi va ma’lumotlar makoni o‘z qo‘mitasini o‘zgartirgan har safar yangilanadi.

::: warning Yetuklik darajasi

Mahalliy yakuniylikka ega ma’lumotlar makonlari va quyidagi atomik tranzaksiyalar manba kodida implementatsiya qilingan va sinovdan o‘tgan, lekin hali ishlab chiqarish muhiti uchun tasdiqlanmagan. Ulardan haqiqiy qiymat uchun foydalanmang.

:::

## Ma’lumotlar makonlari o‘rtasidagi atomik tranzaksiyalar {#atomic-transactions-across-data-spaces}

Ma’lumotlar makonlari o‘rtasidagi atomik tranzaksiya, ya’ni **AMX**, mahalliy yakuniylikka ega bir nechta ma’lumotlar makonini shunday o‘zgartiradiki, yo ularning hammasi o‘ziga tegishli ishni bajaradi, yo hech biri bajarmaydi. Masalan, Alice bir bankning ma’lumotlar makonida iyena to‘laydi, Bob esa boshqasida dollar to‘laydi.

Global zanjir koordinator vazifasini bajaradi. U hech qachon mablag‘ni o‘zida saqlamaydi.

<FlowScene name="amx">

1. Global zanjir har bir ishtirokchining ulushini ko‘rsatadigan Begin yozuvini yakunlaydi.
2. Har bir ishtirokchi o‘z summasini eskrouga o‘tkazib, `Yes` deb yozadi yoki `No` deb yozadi.
3. Sertifikatlangan javoblar global zanjirga qaytadi.
4. Global zanjir barcha javoblar `Yes` bo‘lsa, Commit qarorini, aks holda Abort qarorini yozadi.
5. Har bir ishtirokchi eskroudagi summani to‘lab beradi yoki qaytaradi.

</FlowScene>

1. **Boshlash.** Global zanjir `BeginAmxV1` ni yakunlaydi. Unda ishtirokchilar, ularning har biri bajarishi kerak bo‘lgan va qism deb ataladigan ish hamda global balandlik ko‘rinishidagi muddat ko‘rsatiladi.
2. **Tayyorlash.** Har bir ishtirokchi boshlash isbotini tekshiradi va `PrepareAmxV1` ni bajaradi. U summani eskrouga o‘tkazib, `Yes` deb yozadi yoki `No` deb yozadi.
3. **Uzatish.** Har bir ishtirokchining sertifikatlangan javobi global zanjirga `RelayAmxPreparedV1` bilan yetkaziladi.
4. **Qaror qilish.** Har bir ishtirokchi muddat ichida `Yes` deb javob bergan bo‘lsa, global zanjir Commit qarorini yozadi. Aks holda Abort qarorini yozadi.
5. **Hisob-kitob.** Har bir ishtirokchi qaror isbotini tekshiradi va `SettleAmxV1` ni bajaradi. Commit eskroudagi summani oluvchiga to‘laydi. Abort uni qaytaradi.

Ishtirokchi `Yes` deb javob berganidan keyin eskrouni faqat yozilgan qaror bo‘shatishi mumkin. Bir muddat oflayn bo‘lgan ishtirokchi qaytib kelganda hisob-kitobni bajaradi va uning tomonidagi taym-aut boshqalar yakunlagan to‘lovni ortga qaytara olmaydi.

Mablag‘i yechiladigan hisobning egasi avval aynan shu tranzaksiyani tasdiqlaydigan `CanPrepareAmx` ruxsatini berishi kerak. Aktivni o‘tkazish ruxsatining o‘zi yetarli emas.

| Cheklov | Qiymat |
| ----------------------------------- | ------------------------------- |
| Ishtirokchilar | 2 dan 16 gacha |
| Bitta qism hajmi | 64 KiB |
| Muddat | Ko‘pi bilan 7,200 global blok oldinga |
| Qaror kutayotgan tranzaksiyalar | 4,096 |
| Mahalliy yakuniylikka ega ma’lumotlar makonlari | 256 |

Oddiy tranzaksiya buni qila olmaydi. Tugun ko‘rsatmalari bittadan ortiq ma’lumotlar makoniga tegishli bo‘lgan tranzaksiyani rad etadi. Global zanjirdan birga foydalanadigan ma’lumotlar makonlari o‘rtasidagi maxfiy hisob-kitob uchun [Ma’lumotlar makonlari o‘rtasida atomik maxfiy hisob-kitobni amalga oshirish](/uz/get-started/atomic-private-settlement.md) sahifasiga qarang.

## Yo‘laklarni monitoring qilish {#monitor-lanes}

Har bir yo‘lakning yakunlangan balandligini global zanjir birlashtirgan balandlik bilan solishtiring. Farq kattalashib borsa, global zanjir ulgurmayapti yoki yo‘lak bloklari eskirib qolmoqda.

- `iroha ops sumeragi lanes` har bir yo‘lakning zanjirdagi yozuvini va uning nusxasi holatini chiqaradi. HTTP marshruti — `GET /v1/sumeragi/lanes`.
- `sumeragi_committed_height{lane="3"}` — 3-yo‘lak sertifikatlagan balandlik.
- `sumeragi_global_work_merged_frames_total` birlashtirilgan yo‘lak bloklarini yo‘laklar bo‘yicha sanaydi.
- `sumeragi_global_work_inputs_total` bajarilgan tranzaksiyalarni yo‘laklar bo‘yicha sanaydi. `0` yo‘lagi — global zanjirning o‘z ishi.
- `sumeragi_global_work_block_inputs` ni `sumeragi_global_work_input_slots` bilan solishtirish global bloklar qanchalik to‘lganini ko‘rsatadi. Ular doim to‘la bo‘lsa, yo‘laklar sonini ko‘paytirish yordam bermaydi.

## Keyin o‘qing {#read-next}

- [Konsensus](/uz/blockchain/consensus.md)
- [Iroha haqida tushuncha](/uz/blockchain/iroha-explained.md)
- [Global holat, WSV va Kura ombori](/uz/blockchain/world.md)
- [Genezis ma’lumotnomasi](/uz/reference/genesis.md)
