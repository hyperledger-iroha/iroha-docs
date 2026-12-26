---
translation_locale: uz
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Validatorlar va steyking {#validators-and-staking}

Validatorlar — bloklarni taklif qiladigan, tekshiradigan va yakunlaydigan tugunlar. Nominatsiyali steyk isboti (NPoS) tarmog‘ida hisoblar XOR tokenlarini qulflab, validator yuritish huquqini oladi. Boshqa hisoblar o‘z XOR tokenlarini validatorga delegatsiya qilib, uni qo‘llab-quvvatlashi mumkin. Bu sahifada qanday qo‘shilish, saylovlar va mukofotlar qanday ishlashi, mablag‘ni qanday yechib olish va validator qoidalarni buzsa nima bo‘lishi tushuntiriladi.

Bu sahifa imzolangan genezisi NPoS konsensusini tanlaydigan tarmoqlarga, masalan, SORA Nexus tarmog‘iga tegishli. Ruxsatli tarmoqda validatorlarni administratorlar tanlaydi va hech kim steyk qo‘ymaydi. [Ruxsatli tarmoqni boshqarish](/uz/blockchain/governance.md#governing-a-permissioned-network) va [Tugunlarni boshqarish](/uz/guide/configure/peer-management.md) sahifalariga qarang.

::: warning Reliz holati

Ro‘yxatdan o‘tkazish, steyking, saylovlar, mablag‘ bilan ta’minlangan mukofotlar va jarimalar implementatsiya qilingan. Validatorlarni epoxalar o‘rtasida almashtirish hali ishlab chiqarish tarmoqlari uchun tasdiqlanmagan.

:::

## Atamalar {#terms}

| Atama | Ma’nosi |
| --- | --- |
| Validator hisobi | Validator ro‘yxat yozuvi va uning o‘z steyki egasi bo‘lgan hisob |
| Tugun identifikatori | Shu validator nomidan ovoz beradigan tugunning konsensus kaliti |
| O‘z steyki | Validator hisobi o‘zi uchun steykka qo‘ygan XOR |
| Nominatsiya | Boshqa hisob validatorga delegatsiya qilgan XOR |
| Epoxa | Saylovlar orasidagi bloklarning belgilangan soni, standart holatda 3,600 |
| Qo‘mita | Bitta epoxa davomida ovoz beradigan validatorlar |
| Eskrou | Steykka qo‘yilgan XOR saqlanadigan reyestr hisobi |
| Yo‘lak | Bajarish yo‘lagi. `0` yo‘lagi — asosiy qo‘mitani saylaydigan global yo‘lak |

Barcha steyklar genezis tarmoq uchun belgilagan XOR aktividan foydalanadi. Summalarda verguldan keyin to‘qqiztagacha raqam bo‘lishi mumkin.

## Saylovlar qanday o‘tadi {#how-elections-work}

<EpochTimeline>

1. Joriy qo‘mita `E` epoxasi davomida ovoz beradi.
2. `E` epoxasining oxirgi bloki nomzodlar ro‘yxatini qotiradi va keyingi qo‘mitani tanlaydi.
3. `E + 1` epoxasi davomida tanlangan validatorlar kalitlarini tayyorlaydi.
4. Ularning hammasi tayyor bo‘lsa, ular `E + 2` epoxasining boshidan ovoz beradi. Aks holda joriy qo‘mita qoladi.

</EpochTimeline>

Yangi validatorlar ovoz berishdan oldin kalitlarini tayyorlay olishi uchun saylov ikki epoxa davom etadi. `E` epoxasi oxiridagi saylov quyidagicha o‘tadi:

1. **Nomzodlarni qotirish.** `E` epoxasining oxirgi blokida reyestr ro‘yxatdan o‘tgan validatorlarni shu blokdan oldingi holatdan o‘qiydi.
2. **Saralab olish.** Nomzodning ro‘yxat yozuvi butun mo‘ljaldagi epoxani qamrab olsa, kaliti va egalik isboti yaroqli bo‘lsa hamda o‘z steyki `min_self_bond` ga yetsa, u nomzodlar orasida qoladi.
3. **Tartiblash.** Reyestr qolgan har bir nomzodga tarmoq, epoxa, tasodifiy boshlang‘ich qiymat va tugun identifikatorining xeshi asosida o‘rin beradi. Boshlang‘ich qiymat tarmoqning chegara imzosiga asoslangan tasodifiylik mayog‘idan olinadi.
4. **Tanlash.** Eng yuqori o‘rindagi nomzodlar `max_validators` sonigacha keyingi qo‘mitani tashkil etadi. Qo‘mita hajmi har doim `3f + 1` bo‘ladi: 4, 7, 10 va hokazo, 31 gacha.
5. **Tayyorlash.** `E + 1` epoxasi davomida tanlangan validatorlar o‘zlarining umumiy mayoq kalitlarini yaratadi va ularga egaligini isbotlaydi.
6. **Faollashtirish yoki saqlab qolish.** `E + 1` epoxasining oxirida joriy qo‘mita natijani sertifikatlaydi. Tanlangan har bir validator tayyor bo‘lsa, yangi qo‘mita `E + 2` epoxasida ovoz beradi. Hatto bittasi yetishmasa ham, joriy qo‘mita qoladi.

Steyk validatorga saylanish huquqini beradi. U qo‘shimcha ovoz yoki kattaroq imkoniyat bermaydi: saylanish huquqiga ega har bir nomzodning imkoniyati bir xil va har bir qo‘mita a’zosining bitta ovozi bor.

Masalan, 12 nomzod saylanish huquqiga ega va `max_validators` 31 ga teng, deylik. Reyestr 10 nomzodni tanlaydi, chunki 10 — 12 nomzod to‘ldira oladigan eng katta `3f + 1` hajm.

Tayyorlik isbotini o‘tkazib yuborgan validator `AwaitingReadiness` holatini oladi. Egasi ro‘yxat yozuvini `iroha app staking rebind` bilan yangilamaguncha yangi saylovlar uni o‘tkazib yuboradi.

## Validator bo‘lish {#become-a-validator}

Sizga sinxronlangan tugun, uning konsensus maxfiy kaliti hamda o‘z steyki va komissiyalar uchun yetarli XOR tokeniga ega validator hisobi kerak.

### 1. Rejani tayyorlash {#_1-prepare-a-plan}

Har bir steyking to‘loviga pul rejasi kerak: bu aniq hisoblar, summa va muddat tugash balandligini belgilab qo‘yadigan kichik fayl. Siz uni tranzaksiya bilan birga imzolaysiz, shuning uchun shu ma’lumotlardan birortasi o‘zgargan bo‘lsa, reyestr to‘lovni rad etadi. So‘rovingizni faylga yozing:

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

So‘ng tugundan rejani so‘rang:

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

Javobda kuzatilgan blok, balansingiz va reja bo‘ladi. Ularni tekshiring va `plan.value` obyektini `candidate-plan.json` nomi bilan saqlang. Bu buyruq reyestrni faqat o‘qiydi.

`valid_for_blocks` ko‘pi bilan bitta epoxa bo‘lishi mumkin. Boshqa amal turlari: `Bond`, `FinalizeUnbond` va `ClaimRewards`.

### 2. Ro‘yxatdan o‘tkazish {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

Faollashtirish balandligi rejadagisiga mos kelishi shart. Kalit fayli faqat siz o‘qiy oladigan (`0600` rejimi) faylning mutlaq yo‘li ko‘rinishida ko‘rsatilishi kerak. Buyruq ro‘yxatdan o‘tkazishni tugun kaliti bilan imzolaydi, shuning uchun hech kim tuguningizni roziligingizsiz ro‘yxatdan o‘tkaza olmaydi.

`--delegation-limit-xor` va `--operator-commission-bps` delegatsiya shartlaringizni belgilaydi. Birinchisi barcha nominatsiyalarning jami summasini cheklaydi. Ikkinchisi — steyk egalariga to‘lashdan oldin mukofotlardan olinadigan ulushingiz; u foizning yuzdan biri birligida beriladi, ya’ni `500` — bu 5%. Bu shartlar ro‘yxat yozuvi davomida o‘zgarmaydi. Nominatsiyalarni qabul qilmaslik uchun ikkala parametrni ham ko‘rsatmang.

### 3. Qo‘mitaga tayyorgarlik {#_3-prepare-for-the-committee}

Ro‘yxat yozuvingiz `PendingActivation` holatida boshlanadi va faollashtirish balandligida `Active` bo‘ladi. Saylov sizni tanlaganda, tuguningiz keyingi epoxa davomida kalit yaratish marosimida qatnashishi kerak. Jarayonni quyidagi buyruq bilan kuzating:

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

Guvohnomalaringiz va tayyorlik isbotingizni `iroha app nexus public-lane committee-submit --file operation.json` bilan yuboring. `H` balandlikda ish boshlaydigan qo‘mita uchun guvohnomalaringiz `H - 3` gacha, tayyorlik isbotingiz esa `H - 2` gacha blokka kirishini ta’minlang.

### Validator holatlari {#validator-statuses}

| Holat | Ma’nosi |
| --- | --- |
| `PendingActivation` | Ro‘yxatdan o‘tgan, faollashtirish balandligini kutmoqda |
| `Active` | Saylanish huquqiga ega |
| `AwaitingReadiness` | Tayyorlik isbotini o‘tkazib yuborgan, yozuvini yangilashi shart |
| `Exiting` | Chiqmoqda, bo‘shatish vaqtini kutmoqda |
| `Exited` | Bo‘shatish vaqti o‘tgan va qo‘mita oldidagi vazifasi qolmagan |
| `Slashed` | Jarimaga tortilgan va yangi saylovlardan chiqarilgan |

## Validatorga delegatsiya qilish {#delegate-to-a-validator}

Avval validatorning shartlarini o‘qing:

```bash
iroha app nexus public-lane validators --lane 0
```

`Bond` rejasini tayyorlang, so‘ng nominatsiyani validator ro‘yxatdan o‘tkazgan shartlarning o‘zi bilan imzolang:

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

Shartlarni imzolash ularga rozi bo‘lganingizni isbotlaydi. Shartlar farq qilsa, nominatsiya validator cheklovidan oshib ketadigan bo‘lsa yoki yakuniy steykingiz `min_nomination_bond` dan past bo‘lsa, reyestr nominatsiyani rad etadi.

Siz nominatsiya qilgan validator jarimaga tortilishi mumkin, shunda sizning steykingiz ham qiymatini yo‘qotishi mumkin. Delegatsiya qilishdan oldin [Jarimalar](#penalties) bo‘limini o‘qing.

## Mukofotlar {#rewards}

Validatorlar foydalanuvchilar to‘laydigan komissiyalardan daromad oladi. Protokol mukofotlar uchun yangi XOR yaratmaydi.

1. Boshqaruv tomonidan belgilangan tekshirish komissiyasi siyosatiga ko‘ra tarmoq siyosatda ko‘rsatilgan to‘lov aktividagi to‘lovlar uchun haq oladi.
2. Boshqariladigan shartnoma yig‘ilgan komissiyalarni XOR tokeniga ayirboshlaydi.
3. Reyestr olgan XOR tokenlarini himoyalangan mukofotlar jamg‘armasiga joylaydi va uni har bir validator har kalendar oyida xizmat qilgan bloklar soniga qarab taqsimlaydi.
4. Har bir validator bo‘yicha avval operator ulushi to‘lanadi. Qolgani validator va uning nominatorlari o‘rtasida ularning qo‘ygan steykiga mutanosib taqsimlanadi.

Masalan, validator bir oyda 100 XOR ishlab topadi. Unga qo‘yilgan steykning 20% o‘ziniki, ikki nominatorniki esa 30% va 50%:

| Operator ulushi | Validator | Birinchi nominator | Ikkinchi nominator |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

Mukofotlar o‘sha paytdagi steykingiz uchun avtomatik hisoblanadi. Yechib olinayotgan steyk yechib olishni rejalashtirgan blokingizdayoq daromad keltirishdan to‘xtaydi.

Tarmoq mukofotlarni faqat boshqaruv tekshirish komissiyasi siyosatini va to‘lovlarni taqsimlash sozlamasini kuchga kiritgandan keyin to‘laydi. [SORA Parlamenti](/uz/blockchain/governance.md#sora-parliament) sahifasiga qarang.

### Mukofotlarni olish {#claim-rewards}

Balansingizni Torii orqali `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>` bilan tekshiring. Summa siyosatdagi to‘lov chegarasiga yetganda `claimable` maydoni rost qiymatni oladi. Kichikroq summalar siz uchun saqlab qo‘yiladi va yig‘ilib boradi.

`ClaimRewards` rejasini tayyorlang, so‘ng mukofotni oling:

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

Olish so‘rovini faqat oluvchining o‘zi imzolashi mumkin. Buning uchun muddat belgilanmagan.

## Steykni yechib olish {#withdraw-stake}

Yechib olish uchun ikkita tranzaksiya kerak, ular orasida kutish davri bo‘ladi:

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

Takrorlanmas so‘rov xeshini tanlang va uni saqlab qo‘ying, chunki u ikkinchi buyruqqa kerak bo‘ladi. Bo‘shatish vaqti birinchi tranzaksiyadan kamida `unbonding_delay_ms` keyin bo‘lishi kerak. Reyestr mablag‘ni faqat ikkala shart bajarilganda to‘lab beradi:

- bo‘shatish vaqti o‘tgan
- steyk o‘zi ta’minlagan bloklar uchun endi jarimaga tortilishi mumkin emas

Ikkinchi shartning bajarilishi birinchisidan uzoqroq davom etishi mumkin. Standart parametrlarda bu steyk ta’minlagan oxirgi blokdan keyin yana 10,800 blokni qo‘shadi. Muddati yetgan yechib olish uchun oxirgi muddat yo‘q.

Qisman yechib olishdan keyin kamida `min_nomination_bond` miqdoridagi nominatsiya qolishi kerak. Aks holda hammasini yechib oling.

## Validatorlar safidan chiqish {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

Chiqish validatorni keyingi saylovlardan olib tashlaydi. U allaqachon rejalashtirilgan xizmatni to‘xtatmaydi. Joriy qo‘mita vazifasini topshirguncha tugunni ishlatib turing: o‘shangacha validator ovoz berishda davom etadi va hali ham jarimaga tortilishi mumkin. O‘rinbosar qo‘mita tayyor bo‘lmasa, joriysi o‘z o‘rnida qoladi.

So‘ng o‘z steykingizni yuqorida tavsiflanganidek yechib oling. O‘z steykining oxirgi qismini yechib olish ham chiqishni boshlaydi. Reyestr tugun identifikatorini faqat ro‘yxat yozuvidagi butun steyk to‘lab berilgandan keyin bo‘shatadi. Keyinroq qaytish uchun yangi tugun identifikatori bilan ro‘yxatdan o‘ting.

## Jarimalar {#penalties}

Validator konsensus qoidalarini buzgani imzolangan dalil bilan isbotlanganda jarimaga tortiladi, ya’ni uning steykidan jarima undiriladi.

| Dalil | Validator nimani imzolagan |
| --- | --- |
| Ziddiyatli takliflar | Bitta balandlik va ko‘rinish uchun ikki xil taklif |
| Ziddiyatli ovozlar | Bitta raundda ikki xil ovoz |
| Ziddiyatli taym-autlar | Bitta ko‘rinish uchun bir-biriga zid ikki taym-aut xabari |
| Yaroqsiz taklif | Imzolangan maydonlari protokolni buzadigan taklif |
| Zid sertifikatlar | Bitta ko‘rinishda turli bloklar uchun Commit sertifikatlari |

Turli ko‘rinishlardagi ikki Commit sertifikati ham xavfsizlik buzilganini isbotlaydi, lekin bunga kim sabab bo‘lganini ko‘rsatmaydi. Reyestr ularni jarimasiz yozib qo‘yadi. Oflayn bo‘lish dalil hisoblanmaydi va buning uchun jarima undirilmaydi.

### Dalildan jarimagacha {#from-evidence-to-penalty}

1. Tugunlar dalillarni konsensus tarmog‘i orqali almashadi. Ularni yuborish uchun tranzaksiya ham, API ham yo‘q.
2. Validator dalilni blokka kiritadi va har bir validator imzolarni tekshiradi. Reyestr uni `pending` holati bilan yozib qo‘yadi. Dalil qoidabuzarlikdan keyin ko‘pi bilan `evidence_horizon_blocks` blok davomida qabul qilinadi.
3. `slashing_delay_blocks` o‘tgach, reyestr jarimani blok boshida qo‘llaydi va dalilni `applied` deb belgilaydi. Uni hech narsa bekor qila olmaydi.

Jarima qoidabuzarlik balandligida validatorni ta’minlab turgan steykning `max_slash_bps` qismiga teng. Genezis shablonlaridagi standart siyosatda bu 10,000, ya’ni 100%. Avval validatorning o‘z steyki to‘laydi. Qolgan qismi bo‘lsa, uni nominatorlar o‘z steykiga mutanosib bo‘lishadi. Qoidabuzarlikdan keyin qo‘shilgan steykka tegilmaydi, lekin yechib olinayotgan steykdan hali ham jarima undirilishi mumkin. Undirilgan mablag‘ siyosatda ko‘rsatilgan jarimalar hisobiga tushadi. Jarima validatorni keyingi saylovlardan ham chiqaradi.

Operator yozib qo‘yilgan dalillarni o‘qishi mumkin:

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

Modelda qo‘lda jarima qo‘llash uchun `SlashPublicLaneValidator` ham belgilangan. O‘rnatilgan ijrochi uni faqat genezisda qabul qiladi.

## Parametrlar {#parameters}

Steykingni zanjirdagi ikki parametr boshqaradi. Ikkalasini ham genezis belgilaydi.

`sumeragi_npos_parameters` saylovlar va dalillarni boshqaradi:

| Maydon | Standart qiymat | Ma’nosi |
| --- | --- | --- |
| `max_validators` | `31` | Qo‘mitaning eng katta hajmi, 4 dan 31 gacha bo‘lgan `3f + 1` qiymat |
| `min_self_bond` | `1000` | Saylanishi mumkin bo‘lgan eng kichik o‘z steyki |
| `min_nomination_bond` | `1` | Eng kichik nominatsiya |
| `epoch_length_blocks` | `3600` | Epoxadagi bloklar soni, genezisdan keyin o‘zgarmaydi |
| `evidence_horizon_blocks` | `7200` | Dalil qancha vaqt qabul qilinishi, genezisdan keyin o‘zgarmaydi |
| `slashing_delay_blocks` | `3600` | Jarimadan oldingi kutish, genezisdan keyin o‘zgarmaydi |

`public_lane_staking_v1` mablag‘larni boshqaradi. Quyidagi qiymatlar — genezis vositalari yozadigan standart qiymatlar:

| Maydon | Standart qiymat | Ma’nosi |
| --- | --- | --- |
| `min_validator_stake` | `1` | Eng kichik boshlang‘ich steyk. `min_self_bond` ham qo‘llanadi |
| `unbonding_delay_ms` | `0` | Yechib olish to‘lanishi mumkin bo‘lgunga qadar eng kam vaqt |
| `max_slash_bps` | `10000` | Jarima, foizning yuzdan biri birligida |
| `max_stake_shares_per_validator` | `256` | Bitta validatorga to‘g‘ri keladigan steyk egalari soni |
| `max_pending_unbonds_per_share` | `8` | Har bir steyk egasi va validator uchun ochiq yechib olishlar soni |

Tarmoqlar o‘z qiymatlarini tanlaydi. Masalan, Taira genezis shablonida `unbonding_delay_ms` 1,814,400,000 ga, ya’ni 21 kunga teng. Amaldagi qiymatlarni `iroha ledger parameter list all` bilan o‘qing.

Yo‘laklar validatorlarni qanday olishini har bir tugunning `[nexus.staking]` konfiguratsiyasi belgilaydi. Ommaviy yo‘laklar `public_validator_mode = "stake_elected"` dan, cheklangan yo‘laklar esa `restricted_validator_mode = "admin_managed"` dan foydalanadi.

## API va monitoring {#apis-and-monitoring}

| Marshrut | Nimani qaytaradi |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | Validatorlar, tugunlar, steyk va holat |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | Steyk ulushlari va kutilayotgan yechib olishlar |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | Bitta hisobning olinmagan mukofotlari |
| `POST /v1/nexus/staking/prepare` | Bitta steyking to‘lovining aniq rejasi |
| `GET /v1/sumeragi/evidence` | Yozib qo‘yilgan dalillar, operatorlar uchun |

Foydali Prometheus metrikalari qatoriga `nexus_public_lane_validator_total`, `nexus_public_lane_validator_activation_total`, `nexus_public_lane_stake_bonded`, `nexus_public_lane_unbond_pending` va `nexus_public_lane_slash_total` kiradi.

Steyking ko‘rsatmalari [ma’lumotlar modelining manba kodida](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs) keltirilgan.

## Tegishli mavzular {#related-topics}

- [Konsensus](/uz/blockchain/consensus.md)
- [Boshqaruv va bajarish muhitini yangilash](/uz/blockchain/governance.md)
- [Unumdorlik va metrikalar](/uz/guide/advanced/metrics.md)
- [Ommaviy yo‘laklarda steyking spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
