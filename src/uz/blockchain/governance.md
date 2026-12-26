---
translation_locale: uz
translation_source: /blockchain/governance.md
translation_source_hash: 551988642c78fe80b3a3043b161244e9d4433d05db5258d7a66195a315e93996
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Boshqaruv va bajarish muhitini yangilash {#governance-and-runtime-upgrades}

Boshqaruv — Iroha tarmog‘ining o‘z qoidalarini o‘zgartirish usuli: parametrlarini, joylashtirilgan shartnomalarini, validatorlarini va tranzaksiyalarni bajaradigan bajarish muhiti ta’riflarini. Har bir o‘zgarish reyestr tekshiradigan va qayd etadigan oddiy imzolangan tranzaksiyadir. Bu sahifada har bir turdagi o‘zgarishni kim amalga oshirishi mumkinligi hamda uni qanday yuborish, kuzatish va unga qanday tayyorlanish tushuntiriladi.

Iroha ikkita modelga ega. Qaysi biri qo‘llanishi imzolangan genezis blokidagi konsensus rejimiga bog‘liq:

| Tarmoq | Kim qaror qiladi | Asosiy vosita |
| --- | --- | --- |
| SORA Nexus kabi nominatsiyali steyk isboti (NPoS) tarmog‘i | SORA Parlamenti: tasodifiy tanlangan fuqarolar guruhlari | Tiplangan takliflar va Parlament urinishlari |
| Mustaqil joylashtirilgan tarmoq kabi ruxsatli tarmoq | Genezis ishonadigan hisoblar | Ruxsat tokenlari, rollar va ko‘p imzoli hisoblar |

Parlamentga faqat NPoS konsensusi hosil qiladigan tasodifiylik mayog‘i kerak. Kimdir Parlament urinishini yaratmoqchi bo‘lsa, ruxsatli tarmoq uni rad etadi. O‘z ruxsatli tarmog‘ingizni yuritsangiz, [Ruxsatli tarmoqni boshqarish](#governing-a-permissioned-network) bo‘limidan boshlang.

::: warning Reliz holati

Bu sahifadagi Parlament jarayoni implementatsiya qilingan va uni sinov tarmog‘ida sinab ko‘rish mumkin. Uning yashirin ovoz berishi ishlab chiqarishdagi asosiy tarmoqda majburiy qarorlar qabul qilish uchun tasdiqlanmagan va bu relizda Parlamentning qo‘llab-quvvatlanadigan hech bir ovoz berishi shartnomani joylashtirishni ma’qullay olmaydi.

:::

## SORA Parlamenti {#sora-parliament}

SORA Parlamenti qarorlarni qur’a asosida qabul qiladi: vakillarni saylash o‘rniga reyestr har bir qaror uchun fuqarolarning kichik guruhlarini tasodifiy tanlaydi. Taklifni bir nechta guruh qat’iy tartibda ko‘rib chiqadi. So‘ng hay’at yashirin ovoz beradi. U ma’qullasa, reyestr aynan taklif qilingan o‘zgarishni qo‘llaydi. Kuchga kiritish uchun hech kim alohida tranzaksiya imzolamaydi.

### Fuqarolar {#citizens}

Fuqaro — boshqaruv aktivini garovga qo‘ygan hisob. Parlament guruhiga faqat fuqarolar tanlanishi mumkin va ko‘pchilik takliflarning muallifi garov qo‘ygan fuqaro bo‘lishi kerak.

- `RegisterCitizen { owner, amount }` egasining mablag‘ini garovga qo‘yadi. Uni egasi imzolashi va summa `gov.citizenship_bond_amount` ga yetishi shart. Keyingi chaqiruv garovni oshirishi mumkin, lekin kamaytira olmaydi.
- `UnregisterCitizen` garovni qaytaradi va fuqarolikni tugatadi. Faol urinish yoki ovoz berish uchun bu fuqaro hali kerak bo‘lsa, reyestr buni rad etadi.

Kattaroq garov tanlanish ehtimolini oshirmaydi va ovoz vaznini ko‘paytirmaydi. Ro‘yxatda ko‘pi bilan 65,536 fuqaro bo‘lishi mumkin.

### Takliflar {#proposals}

Har bir taklif quyidagi turlardan biriga kiradi. Uni qaysi guruhlar ko‘rib chiqishi shartligini tur belgilaydi.

| Taklif | Nimani o‘zgartiradi | Kim yuborishi mumkin |
| --- | --- | --- |
| Shartnomani joylashtirish | Aniq shartnoma artefaktini joylashtiradi | Shu shartnoma manzili uchun `CanProposeContractDeployment` egasi |
| Shartnoma hayot sikli | Boshqariladigan shartnomani faollashtiradi, faolsizlantiradi yoki o‘tkazadi | Shartnoma egasi; shartnoma Parlamentga tegishli bo‘lsa yoki nazorat unga topshirilgan bo‘lsa, garov qo‘ygan fuqaro |
| Shartnomani favqulodda to‘xtatib turish | Shartnomani 1 dan 3,600 gacha blokka to‘xtatadi | Garov qo‘ygan fuqaro |
| Bajarish muhitini yangilash | [Bajarish muhiti o‘zgarishlari to‘plamini](#live-runtime-upgrades) rejalashtiradi yoki bekor qiladi | `CanProposeRuntimeChangeSet` egasi |
| SCCP marshruti | Zanjirlararo marshrutni o‘zgartiradi | Garov qo‘ygan fuqaro yoki `CanProposeSccpRouteGovernance` egasi |
| Validatsiya komissiyasi siyosati | Tarmoqning to‘lov komissiyalari jadvalini belgilaydi | Garov qo‘ygan fuqaro |
| Validatsiya komissiyasini taqsimlash | Yig‘ilgan komissiyalar qanday qilib validator mukofotlariga aylanishini belgilaydi | Garov qo‘ygan fuqaro |
| SoraFS provayderi | Saqlash provayderining vakolatini o‘zgartiradi | Garov qo‘ygan fuqaro |
| Global ma’lumotlar triggeri | Butun tarmoqqa tegishli ma’lumotlar triggeri uchun ruxsat beradi | Garov qo‘ygan fuqaro |

Favqulodda to‘xtatib turish uchun retrospektiv ko‘rib chiqish ham talab qilinadi: bu to‘xtatib turishni yakunlaydigan, keyin bajariladigan shartnoma hayot sikli amalidir.

Reyestrda Musubi paketlari registridagi o‘zgarishlar uchun taklif turi ham belgilangan. Bu relizda bunday taklifni hech bir ko‘rsatma yubormaydi.

### Guruhlar {#bodies}

JSON yorlig‘i — CLI va Torii ishlatadigan nom.

| Guruh | JSON yorlig‘i | Vazifasi | Standart hajmi |
| --- | --- | --- | --- |
| Qoidalar qo‘mitasi | `rules-committee` | Taklifni qoidalar to‘plamiga nisbatan tekshiradi | 50 |
| Kun tartibi kengashi | `agenda-council` | Qabul qilingan takliflarni jadvalga kiritadi | 150 |
| Manfaatdorlar guruhi | `interest-panel` | Masalaning mazmunini ko‘rib chiqadi | 12 |
| Tekshiruv guruhi | `review-panel` | Turli sohalarga ta’sirini ko‘rib chiqadi | 150 |
| Muvofiqlashtirish kengashi | `coordination-council` | Ko‘rib chiqish xulosalarini o‘zaro muvofiqlashtiradi | 150 |
| Pul-kredit siyosati qo‘mitasi | `mpc-committee` | Pul-kredit ta’sirini ko‘rib chiqadi | 50 |
| Moliya bozorlari idorasi | `fma-committee` | Bozorga va zanjirlararo ta’sirini ko‘rib chiqadi | 50 |
| Nazorat qo‘mitasi | `oversight-committee` | Muddatlarni kuzatadi va masalani yuqoriga olib chiqadi | 50 |
| Siyosat hay’ati | `policy-jury` | Taklif bo‘yicha ovoz beradi | 500 |
| Tasdiqlash hay’ati | `confirmation-jury` | Birinchi natija farqi kichik bo‘lsa, qayta ovoz beradi | 1,000 |

Bu hajmlar eng kam son emas, balki mo‘ljaldir. Talabga javob beradigan fuqarolar kamroq bo‘lsa, guruh ham kichikroq bo‘ladi. Yashirin ovoz berish alohida ovozlarni yashira olishi uchun hay’atga talabga javob beradigan kamida uchta fuqaro kerak.

Har bir taklif ham hamma guruhlardan o‘tavermaydi:

| Taklif turi | Guruhlar, tartibi bilan |
| --- | --- |
| Shartnomani joylashtirish, hayot sikli yoki favqulodda to‘xtatib turish | Qoidalar, Kun tartibi, Manfaatdorlar, Tekshiruv, Nazorat, Siyosat hay’ati |
| Bajarish muhitini yangilash, Musubi, SoraFS provayderi yoki global ma’lumotlar triggeri | Qoidalar, Kun tartibi, Manfaatdorlar, Tekshiruv, Muvofiqlashtirish, Nazorat, Siyosat hay’ati |
| SCCP marshruti | Qoidalar, Kun tartibi, Manfaatdorlar, Tekshiruv, Muvofiqlashtirish, FMA, Nazorat, Siyosat hay’ati |
| Validatsiya komissiyasi siyosati yoki uni taqsimlash | Qoidalar, Kun tartibi, Manfaatdorlar, Tekshiruv, Muvofiqlashtirish, MPC, FMA, Nazorat, Siyosat hay’ati |

### Taklif qanday qilib qonunga aylanadi {#how-a-proposal-becomes-law}

<FlowScene name="governance">

1. Muallif tiplangan taklifni yuboradi.
2. Tasodifiylik mayog‘i impulsi barcha guruhlar a’zolarini bir vaqtda tanlaydi.
3. Ko‘rib chiqish guruhlari taklifni qat’iy tartibda o‘rganadi.
4. Siyosat hay’ati yashirin ovoz beradi.
5. Reyestr natijani sertifikatlaydi va belgilangan kechikishdan keyin o‘zgarishni qo‘llaydi.

</FlowScene>

Boshqaruv urinishi — taklifning o‘z guruhlaridan bir marta o‘tishi. U quyidagi bosqichlardan o‘tadi:

1. **Taklif qilish.** Muallif tiplangan taklifni yuboradi. Reyestr uning identifikatorini mazmunidan hosil qiladi, shuning uchun aynan bir xil taklifning identifikatori har doim bir xil bo‘ladi.
2. **Urinish yaratish.** `CanManageParliament` ruxsatiga ega hisob `CreateParliamentGovernanceAttemptV1` ni yuboradi. Reyestr xavf darajasini, guruhlar ro‘yxatini va taklif o‘zgartirishi kutilayotgan holatni aniqlaydi.
3. **Nomzodlar ro‘yxatini muzlatish.** Reyestr talabga javob beradigan har bir fuqaroni yozib qo‘yadi va tasodifiylik mayog‘ining kelajakdagi bitta impulsini oldindan qat’iy belgilaydi. Kechikish kamida `gov.parliament_sortition_pulse_delay_blocks` (standart holatda 4) bo‘ladi, shuning uchun ro‘yxat muzlatilgan paytda qur’a natijasini hech kim bilmaydi.
4. **Qur’a tashlash.** Shu impuls yakunlanganda bitta qur’a barcha zarur guruhlar uchun a’zolar va zaxira a’zolarni bir yo‘la tanlaydi.
5. **Taklif etish.** Tanlangan har bir fuqaro `gov.parliament_invitation_phase_blocks` (standart holatda 3,600) ichida taklifnomani qabul qiladi yoki rad etadi. Bo‘sh o‘rinlarni zaxira a’zolar to‘ldiradi. A’zolar ro‘yxatini tuzib bo‘lmasa, menejer yangi qur’a so‘rashi mumkin.
6. **Muhokama qilish.** Har bir ko‘rib chiqish guruhi tanishuv, dalillar, savollar, javoblar, muhokama va mulohaza bosqichlaridan o‘tadi. Dastlabki o‘rinlarining uchdan ikki qismiga ega a’zolar bir xil natijani qo‘llab-quvvatlasa, guruh ma’qullaydi.
7. **Ovoz berish.** Siyosat hay’ati [yashirin ovoz beradi](#private-jury-ballots). Farqi juda kichik natija boshqa fuqarolardan tanlangan Tasdiqlash hay’atiga o‘tadi.
8. **Sertifikatlash.** Reyestr qayd etilgan qarorlardan boshqaruv sertifikatini tuzadi.
9. **Kuchga kiritish.** Sertifikatlashdan keyin aynan `gov.min_enactment_delay` (standart holatda 20) blok o‘tgach, reyestr o‘sha blokning tranzaksiyalarini bajarishdan oldin o‘zgarishni qo‘llaydi.

Yakuniy holat quyidagilardan biri bo‘ladi:

| Holat | Ma’nosi |
| --- | --- |
| `Enacted` | O‘zgarish qo‘llandi |
| `Rejected` | Guruh yoki hay’at taklifni ma’qullamadi |
| `Superseded` | Boshqa o‘zgarish taklif kutgan holatni almashtirdi |
| `ExecutionFailed` | O‘zgarishni qo‘llab bo‘lmadi va u qisman ta’sir qoldirmadi |

Rad etilgan urinish o‘z taklifini o‘chirmaydi. Yangi urinish navbatdagi urinish raqamidan foydalanadi, ko‘pi bilan 16 marta qayta urinish mumkin.

### Qaror qabul qilish qoidalari {#decision-rules}

- **Ko‘rib chiqish guruhlariga** bir xil natijani qo‘llagan `ceil(2 × seats / 3)` ta ovoz kerak. Kelmaganlar bu sonni kamaytirmaydi.
- **Hay’atlarga** dastlabki o‘rinlarning kamida uchdan ikki qismidan ovoz byulletenlari kerak. Betaraf qolganlar bu kvorumga kiradi. “Ha” ovozlari “Yo‘q” ovozlaridan ko‘p bo‘lsa, taklif qabul qilinadi.
- **Farqi kichik natijalar** Tasdiqlash hay’atiga o‘tadi. “Ha” va “Yo‘q” orasidagi farq “Ha” va “Yo‘q” ovozlari yig‘indisining 5% idan kam bo‘lsa, natija farqi kichik hisoblanadi.
- **Favqulodda takliflarga** byulletenlarning shunchaki ko‘pchiligi emas, Siyosat hay’atidagi barcha o‘rinlarning uchdan ikki qismidan “Ha” ovozi kerak.

Masalan, 9 o‘rinli Siyosat hay’atiga 6 ta byulleten kerak. 4 ta “Ha”, 2 ta “Yo‘q” va 1 ta “Betaraf” bo‘lsa, taklif qabul qilinadi. 3 ta “Ha”, 3 ta “Yo‘q” va 1 ta “Betaraf” bo‘lsa, qabul qilinmaydi.

### Hay’atning yashirin ovoz berishi {#private-jury-ballots}

Hay’at a’zolari vaqt bo‘yicha belgilangan anonim ovoz berish protokoli bilan ovoz beradi:

1. O‘rin egallagan hay’at a’zolari ovoz berish kalitlarini ro‘yxatdan o‘tkazadi.
2. Reyestr hali ishtirok eta oladigan hay’at a’zolari to‘plamini muzlatadi.
3. Har bir a’zo niqoblangan ovozni unda aynan bitta tanlov kodlangani haqidagi isbot bilan birga yuboradi. Niqob tanlovni yashiradi.
4. Oldindan belgilab qo‘yilgan blok balandligida validatorlar chegaraviy imzoni e’lon qiladi. U faqat “Ha”, “Yo‘q” va “Betaraf” bo‘yicha jami sonlarni ochadi.

Bunday ovoz berish har bir a’zo qanday ovoz berganini yashiradi. U kim qatnashganini yashirmaydi va aniq jami sonlar ochiq bo‘ladi. U a’zoning o‘z ovozini boshqa birovga isbotlab berishiga ham to‘sqinlik qila olmaydi, shuning uchun ovozlarni sotib olish yoki majburlashdan himoya qilmaydi. Kerakli mayoq impulsi e’lon qilish balandligida kelmasa yoki juda kam a’zo jarayonni tugatsa, ovoz berish natijasiz yakunlanadi va uni qayta o‘tkazish mumkin.

### Urinishni kuzatish va unda harakat qilish {#follow-and-act-on-an-attempt}

Urinish yoki taklifni CLI bilan o‘qing:

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

Tanlangan fuqaro o‘z hisobidan javob beradi:

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

`CanManageParliament` ruxsatiga ega hisob boshqarish ko‘rsatmalarini tuzish uchun `draft-attempt` va `draft-transition` dan foydalanadi. Qabul qilingan a’zolar ro‘yxatini muhrlash yoki muddati o‘tganini xabar qilish kabi ko‘plab o‘tishlar uchun ruxsat kerak emas. Ularni istalgan kishi yuborishi mumkin, chunki natijani reyestrning o‘zi aniqlaydi.

Torii xuddi shu ma’lumotlarni taqdim etadi:

| Marshrut | Vazifasi |
| --- | --- |
| `GET /v1/gov/capabilities` | Sozlangan guruh hajmlari, qo‘llab-quvvatlanadigan taklif turlari va ovoz berish sozlamalari |
| `GET /v1/gov/proposals/{id}` | Bitta taklif |
| `GET /v1/gov/parliament/attempts/{id}` | Bitta urinish va uning yakunlangan holati |
| `POST /v1/gov/citizens/draft` | Imzolanmagan fuqarolik ko‘rsatmasi |
| `POST /v1/gov/parliament/attempts/draft` | Urinish yaratish uchun imzolanmagan ko‘rsatma |
| `POST /v1/gov/parliament/transitions/draft` | Imzolanmagan o‘tish ko‘rsatmasi |

Bu marshrutlar hisob imzolagan so‘rovni talab qiladi. Qoralama marshrutlari siz imzolashingiz uchun ko‘rsatmalarni qaytaradi. Ular hech narsani yubormaydi.

Boshqaruv [ma’lumot hodisalarini](/uz/blockchain/events.md) ham chiqaradi, jumladan `ProposalSubmitted`, `ParliamentAttemptCreated`, `ParliamentLifecycleTransitionApplied`, `ProposalEnacted`, `ProposalRejected`, `CitizenRegistered` va `CitizenRevoked`.

### Himoyalangan nomlar fazolari {#protected-namespaces}

`gov_protected_namespaces` maxsus parametri faqat Parlament shartnoma joylashtira oladigan shartnoma manzillarini sanab o‘tadi. Undagi yozuv quyidagilardan biri bo‘ladi:

- `*` — har bir manzilni himoya qiladi
- aniq shartnoma manzili
- `dataspace:<id>` — ma’lumotlar makonining o‘nlik identifikatori bilan
- `universal` kabi ma’lumotlar makoni taxallusi

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger Avval joylashtirilgan shartnomalarni tekshiring

Manzilni himoyalash u yerda allaqachon joylashtirilgan shartnomaga bevosita chaqiruvlarni ham to‘xtatadi; kuchga kiritilgan taklif uning joriy kodini ko‘rsatgan bo‘lsa, bundan mustasno. Bu relizda qo‘llab-quvvatlanadigan hech bir ovoz berish joylashtirishni ma’qullay olmaydi, shuning uchun ro‘yxatni o‘zgartirmaguningizcha himoyalangan manzilga hech kim shartnoma joylashtira olmaydi.

:::

### Boshqaruv sozlamalari {#governance-settings}

Parlament sozlamalari tugun konfiguratsiyasining `[gov]` bo‘limida turadi va konsensus konfiguratsiyasining bir qismidir, shuning uchun har bir validator bir xil qiymatlardan foydalanishi shart. Standart qiymatlar orasida quyidagilar bor:

| Sozlama | Standart qiymat | Ma’nosi |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | Fuqarolik garovining eng kam miqdori |
| `min_enactment_delay` | `20` | Sertifikatlash va kuchga kiritish orasidagi bloklar |
| `parliament_alternate_size` | `21` | Har bir guruh uchun tanlanadigan zaxira a’zolar |
| `parliament_sortition_pulse_delay_blocks` | `4` | Qur’agacha eng kam kutish vaqti |
| `parliament_invitation_phase_blocks` | `3600` | Taklifnomaga javob berish vaqti |
| `parliament_public_finding_phase_blocks` | `3600` | Ko‘rib chiqish guruhi natijasini qo‘llab-quvvatlash vaqti |

Taira sinov tarmog‘i ularning ko‘pini o‘zgartiradi. Masalan, unda fuqarolik garovi 1,000,000, Siyosat hay’ati 9, Tasdiqlash hay’ati esa 7 kishidan iborat.

## Boshqariladigan parametrlar {#governed-parameters}

Zanjirdagi parametrlar blok, tranzaksiya va bajarilish cheklovlarini, komissiyalarni, steykingni va Parlamentning o‘zini boshqaradi. `CanSetParameters` ruxsatiga ega hisob parametrni `SetParameter` ko‘rsatmasi bilan o‘zgartiradi.

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

Tarmoqni ikki qoida himoya qiladi:

- **Konsensus parametrlari keyinroq kuchga kiradi.** `h` balandligida yuborilgan ko‘pchilik qiymatlar `h + 2` balandligidan qo‘llanadi, shuning uchun validatorlar ulardan foydalanishdan oldin ular bo‘yicha kelishib oladi. Bloklar oralig‘i va epoxa uzunligi genezisda qat’iy belgilanadi.
- **Ba’zi parametrlar zaxiralangan.** Validatsiya komissiyasi siyosatini faqat Parlamentning kuchga kiritilgan taklifi o‘zgartirishi mumkin. `SetParameter` uni `CanSetParameters` ruxsatiga ega hisobdan kelsa ham rad etadi.

Genezis belgilaydigan parametrlar uchun [Genezis ma’lumotnomasiga](/uz/reference/genesis.md) qarang.

## Bajarish muhitini to‘xtovsiz yangilash {#live-runtime-upgrades}

Bajarish muhiti — tranzaksiyalarni bajaradigan ta’riflar to‘plami: ko‘rsatmalar, so‘rovlar, ruxsatlar, shartnomalarning tizim chaqiruvlari va saqlash tuzilmalari. Ta’riflarning birinchi tanlovi genezisda qat’iy belgilanadi. To‘xtovsiz yangilash bu tanlovni kelishilgan blok balandligida, zanjirni to‘xtatmasdan va yangisini boshlamasdan o‘zgartiradi.

Yangi ta’riflar tugun relizi bilan birga keladi, lekin faolsiz turadi. Ularni o‘zgarishlar to‘plami faollashtiradi. Bu ikki qadamni bir-biridan ajratadi: operatorlar dasturiy ta’minotni o‘zlariga qulay vaqtda o‘rnatadi, tarmoq esa uning xatti-harakati qachon o‘zgarishini hal qiladi.

### O‘zgarishlar to‘plamining bosqichlari {#stages-of-a-change-set}

<FlowScene name="runtimeUpgrade">

1. Parlament o‘zgarishlar to‘plamini ma’qullaydi va reyestr uni ma’lum balandlikka rejalashtiradi.
2. Operatorlar yangi ta’riflarni o‘z ichiga olgan tugun relizini o‘rnatadi. Ular faolsiz turadi.
3. Har bir validator o‘z relizi o‘zgarishni qo‘llab-quvvatlashini imzo bilan tasdiqlaydi.
4. Reyestr o‘zgarishni blok boshida faollashtiradi. Qo‘llab-quvvatlash oralig‘i tugaganda biror validator yetishmasa, o‘zgarish o‘z kuchini yo‘qotadi.

</FlowScene>

1. **Qoralama tuzish.** Tugun o‘zgarishlar to‘plami qoralamasini o‘z relizidagi qo‘shimchalar va tarmoqning joriy tanlovi asosida tuzadi.
2. **Taklif qilish.** `CanProposeRuntimeChangeSet` ruxsatiga ega hisob uni Parlamentga yuboradi.
3. **Rejalashtirish.** Parlament taklifni kuchga kiritganda reyestr o‘zgarishlar to‘plamini kelajakdagi balandlik uchun `Scheduled` deb qayd etadi. Tarmoqda oldindan ogohlantirish muddatini belgilaydigan yakunlangan `runtime_upgrade_policy_v1` parametri bo‘lishi shart. Standart muddat kamida 3,600 blok va 14 kun, biror narsani o‘chiradigan o‘zgarish uchun esa 30 kun.
4. **Tasdiqlash.** Har bir validator o‘zgarishni qo‘llab-quvvatlaydigan relizni o‘rnatadi va tasdiqnomani imzolaydi.
5. **Faollashtirish yoki kuchini yo‘qotish.** Rejalashtirilgan balandlikdan boshlab, qo‘mitadagi har bir validator tasdiqlashi bilan reyestr o‘zgarishlar to‘plamini blok boshida faollashtiradi. Qo‘llab-quvvatlash oralig‘ida (standart holatda 10,800 blok) bu sodir bo‘lmasa, o‘zgarishlar to‘plami o‘z kuchini yo‘qotadi va hech narsa o‘zgarmaydi.

O‘zgarishlar to‘plami `Activated`, `Lapsed` yoki `Cancelled` holati bilan yakunlanadi. U hali rejalashtirilgan holatda ekan, Parlament uni bekor qilishi mumkin.

Relizi faollashtirilgan ta’rifni qo‘llab-quvvatlamaydigan tugun bloklarni noto‘g‘ri bajarish o‘rniga to‘xtaydi. Davom etish uchun uni qo‘llab-quvvatlaydigan relizni o‘rnating va tugunni qayta ishga tushiring.

### Operator buyruqlari {#operator-commands}

Bu buyruqlar tugun holatini operator kaliti bilan o‘qiydi. Kalit parametrini `ops` dan oldin yozing:

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

Taklifni tayyorlash uchun o‘zgarishlar to‘plami qoralamasini tuzing, so‘ng uni yuboring:

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` rejalashtirilgan o‘zgarishlar to‘plamini qaytarib olishni taklif qiladi. Tarmoqda yakunlangan kelib chiqish (provenance) siyosati bo‘lsa, ishonchli reliz imzolovchilaridan imzolarni `iroha ops runtime upgrade endorse` bilan yig‘ing va har birini `propose` ga `--endorsement` orqali bering.

### Favqulodda cheklash {#emergency-containment}

Bajarish muhiti ta’rifi xavfli bo‘lsa, favqulodda guruh to‘liq yangilashni kutmasdan uni cheklashi mumkin. Bu guruh reyestrga yakuniy yozilgan a’zolar ro‘yxati bo‘lib, uning chegara qiymati kamida uchdan ikkiga teng. Har bir a’zo bir xil cheklash so‘rovini imzolaydi va yetarli sonda yaqinda qo‘yilgan imzolar bo‘lganda reyestr so‘rovni qabul qiladi.

Favqulodda cheklashning o‘z chegaralari bor. U boshqaruv yoki parametr ko‘rsatmalariga qaratilishi mumkin emas va o‘zgarishlar to‘plami uni doimiy qilmasa, har bir cheklash ajratilgan muddati oxirida tugaydi. Qayd etilgan cheklashlarni ko‘rish uchun `iroha ops runtime contain list` dan foydalaning.

## Ruxsatli tarmoqni boshqarish {#governing-a-permissioned-network}

Ruxsatli tarmoqda mayoq yo‘q, shuning uchun u Parlamentni ishlata olmaydi. U yuqorida tavsiflangan, Parlament ma’qullagan o‘zgarishlar to‘plamlarini ham rejalashtira olmaydi. Buning o‘rniga genezis siz tanlagan hisoblarga ma’muriy ruxsatlarni beradi.

| Vazifa | Ruxsat | Ko‘rsatma yoki buyruq |
| --- | --- | --- |
| Zanjirdagi parametrlarni o‘zgartirish | `CanSetParameters` | `SetParameter`, `iroha ledger parameter set` |
| Tugunlarni qo‘shish yoki olib tashlash | `CanManagePeers` | `RegisterPeerWithPop`, `Unregister<Peer>`, `iroha ledger peer` |
| Validator kalitlarini boshqarish | `CanManageConsensusKeys` | Konsensus kalitlari ko‘rsatmalari |
| Rollarni boshqarish | `CanManageRoles` | `Register<Role>`, `Grant`, `Revoke` |
| Ijrochini almashtirish | `CanUpgradeExecutor` | `Upgrade`, `iroha ops executor upgrade` |

Yaxshi boshlang‘ich tuzilma uch qismdan iborat:

1. **Bir nechta imzolovchisi bor boshqaruv hisobini yarating.** [Ko‘p imzoli hisobda](/uz/cookbook/multisig.md) har qanday o‘zgarish kuchga kirishidan oldin chegara qiymatiga yetadigan tasdiqlar kerak. Shunda hech kim tarmoqni yakka o‘zi o‘zgartira olmaydi.
2. **Genezisda ma’muriy ruxsatlarni shu hisobga bering.** Ularni ilova yoki operator hisoblariga bermang.
3. **Zanjirdan tashqari jarayon bo‘yicha kelishib oling.** Kim taklif qilishini, kim ko‘rib chiqishini va ishtirokchilarga e’tiroz bildirish uchun qancha vaqt berilishini hal qiling. Qaror havolasini tranzaksiya metama’lumotlarida qayd eting.

Masalan, beshta bankdan iborat konsorsium har bir bankdan bittadan imzolovchi va chegara qiymati to‘rt bo‘lgan ko‘p imzoli hisob yaratishi mumkin. Oltinchi validatorni qabul qilish uchun bitta bank tugunni ro‘yxatdan o‘tkazishni taklif qiladi va yana uchtasi uni tasdiqlaydi.

Bajarish muhitining o‘sha tanlovini bajaradigan yangi tugun reliziga o‘tish uchun bajariladigan fayllarni validatorma-validator, birin-ketin almashtiring. Bundan oldin yangi reliz bilan `iroha3d --check-replay` ni to‘xtatilgan tugun omborining nusxasida ishga tushiring. U reliz mavjud zanjiringizni aynan qayta hosil qilishini tasdiqlaydi.

Qaysi ko‘rsatmalarga ruxsat berilishini [ijrochi](/uz/blockchain/permissions.md) hal qiladi. Uni `Upgrade` bilan almashtirish butun tarmoq uchun avtorizatsiyani o‘zgartiradi, shuning uchun `CanUpgradeExecutor` ni genezis kaliti kabi qat’iy himoya qiling.

## Mustaqil referendumlar {#standalone-referenda}

Torii va CLI Parlamentdan tashqaridagi referendumlarni ham qo‘llab-quvvatlaydi, masalan `iroha app gov vote` va `iroha app gov referendum get`. Ovoz beruvchilar boshqaruv aktivini ma’lum sondagi bloklarga qulflaydi va uzoqroq qulflash ko‘proq vazn beradi. Mustaqil referendum maslahat xarakteriga ega: uning natijasi tiplangan taklifni ma’qullay olmaydi va boshqaruv sertifikatini hosil qila olmaydi. O‘rnatilgan ijrochi referendum ochadigan ko‘rsatmaga ruxsat bermaydi, shuning uchun bu buyruqlar faqat o‘z ijrochisi bunga ruxsat beradigan tarmoqda foydali.

## Tegishli mavzular {#related-topics}

- [Validatorlar va steyking](/uz/blockchain/staking.md)
- [Konsensus](/uz/blockchain/consensus.md)
- [Ruxsatlar](/uz/blockchain/permissions.md)
- [Ruxsat tokenlari](/uz/reference/permissions.md)
- [Boshqaruv API spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [Bajarish muhitini yangilash spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
