---
translation_locale: uz
translation_source: /blockchain/interoperability.md
translation_source_hash: f5c05637d8f0c83256bb4a5d606dec6ece652172189c5510d82a333a5c44bf19
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# O‘zaro moslik {#interoperability}

Iroha o‘z bloklarini boshqa tizimlarga isbotlay oladi hamda qiymatni boshqa blokcheynlarga va ulardan ko‘chira oladi. Buning ikki qatlami bor:

- **Yakuniylik isbotlari** har qanday dasturga Iroha blokining yakuniy ekanini uni bergan tugunga ishonmasdan tekshirish imkonini beradi. Ulardan ko‘priklar, yengil mijozlar, birjalar va auditorlar uchun foydalaning.
- **SCCP**, ya’ni SORA Cross-Chain Protocol, shu isbot yordamida aktivlarni SORA Taira tarmog‘i bilan Ethereum, BNB Smart Chain va TON o‘rtasida ko‘chiradi. Mablag‘ni saqlaydigan yoki o‘tkazmalarni imzolaydigan ko‘prik operatori yo‘q.

::: warning
SCCP implementatsiya qilingan, lekin ishlab chiqarish muhiti uchun tasdiqlanmagan va standart holatda hech qanday qiymat tashimaydi. Tarmoq marshrutlarsiz ish boshlaydi. Kimdir o‘tkazma qila olishidan oldin Parlament marshrutni ro‘yxatdan o‘tkazishi kerak, bu relizda esa Parlamentga buning uchun kerak bo‘ladigan tasdiqlangan ovoz berish mexanizmi yo‘q. [Boshqaruv nimalarni faollashtirishi kerak](#what-governance-must-activate) bo‘limiga qarang.
:::

## Iroha yakuniyligini tekshirish {#verify-iroha-finality}

Validatorlarning uchdan ikki qismidan ko‘pi imzolaganda blok yakuniy bo‘ladi. Iroha bu imzolarni bitta Commit sertifikatiga birlashtiradi. Yengil mijoz — tugunni ishga tushirish o‘rniga sertifikatlarni tekshiradigan dastur.

### Isbotni olish {#get-a-proof}

| Marshrut | Nimani qaytaradi |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}` | Bitta blokning yakuniylik isboti |
| `GET /v1/bridge/finality/interval/{from}/{to}` | Ketma-ket keladigan ko‘pi bilan 64 ta blokning isbotlari |
| `GET /v1/bridge/finality/bundle/{height}` | Isbot tarmoq identifikatori bilan birga |
| `GET /v1/bridge/finality/attestation/{height}` | Eng yangi blok haqida shu tugun imzolagan bayonot |
| `GET /v1/bridge/finality/attestation/latest` | Xuddi shu, qaysi blok eng yangi bo‘lsa, o‘sha uchun |

`SumeragiFinalityProof` uch qismdan iborat: blok sarlavhasi; Commit sertifikati va natijalari bilan birga imzolangan blokning to‘liq nusxasi; shu balandlikdagi validatorlar qo‘mitasi va har bir validatorning kalitga egalik isboti. Javoblar standart holatda Norito formatida, `Accept` sarlavhasi bilan so‘ralsa, JSON formatida qaytariladi.

Tasdiqnoma uchun `X-Iroha-Finality-Challenge` sarlavhasida kichik harfli o‘n oltilik ko‘rinishdagi yangi 32 baytli tekshiruv qiymati kerak. U bitta tugun nimani ko‘rayotganini bildiradi. U yakuniylik isbotining o‘rnini bosmaydi.

::: warning
Bu isbotlar to‘liq bloklarni o‘z ichiga oladi. Ommaviy tarmoqda ularni har kim hisobsiz o‘qiy oladi, jumladan, cheklangan ma’lumotlar makonlariga tegishli yozuvlarni ham. Bunga yo‘l qo‘yib bo‘lmaydigan tugunlarda `torii.require_api_token` ni sozlang. Mahalliy yakuniylikka ega maxfiy ma’lumotlar makoni har doim o‘z tokenini talab qiladi.
:::

### Isbotni tekshirish {#check-the-proof}

Isbot o‘z qo‘mitasini o‘zi ko‘rsatadi, shuning uchun isbotning yolg‘iz o‘zi yetarli emas. O‘zingiz ishonadigan nuqtadan boshlang va oldinga qadam-baqadam yuring:

1. Imzolangan genezis blokini tekshirayotgan tugundan emas, o‘zingiz ishonadigan manbadan oling. Uni zanjir identifikatori va genezis validatorlari bilan birga `SumeragiFinalityVerifier::new` ga bering.
2. Avval 1-blokning, so‘ng 2-blokning isbotini va shu tartibda keyingilarini tekshiring. Tekshiruvchi faqat navbatdagi balandlikni qabul qiladi. Har bir blok uchun u ota blok bilan bog‘lanishni, ota blok belgilagan qo‘mitani va birlashtirilgan imzoni tekshiradi.
3. Tranzaksiya va uning muvaffaqiyatli natijasi tekshirilgan blok ichida ekanini tasdiqlash uchun `verify_committed_transaction` dan foydalaning.

Rust mijozi keyingi isbotni bitta chaqiruvda oladi va tekshiradi. Bu yerda `client` — `iroha::blocking::Client`, `verifier` esa 1-qadamdagi `SumeragiFinalityVerifier`:

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` faqat isbotning tuzilishini tekshiradi. U qo‘mitaning haqiqiyligini tasdiqlamaydi.

Har safar genezisdan boshlamaslik uchun `export_checkpoint` bilan nazorat nuqtasini saqlang va uni `from_trusted_checkpoint` bilan yuklang. Nazorat nuqtasi ishonchning yangi boshlang‘ich nuqtasidir. Faqat o‘zingiz yaratgan yoki mustaqil ravishda olgan nazorat nuqtasini yuklang, tekshirayotgan tugundan olinganini esa hech qachon yuklamang.

## Aktivlarni SCCP orqali ko‘chirish {#move-assets-with-sccp}

SCCP Taira tarmog‘ini quyidagi tarmoqlar bilan bog‘laydi:

| Tarmoq nomi | Zanjir | Aktiv | O‘sha zanjirdagi token |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum, zanjir ID 1 | XOR | ERC-20, ko‘prik ichiga o‘rnatilgan |
| `bsc-mainnet` | BNB Smart Chain, ID 56 | XOR | BEP-20, ko‘prik ichiga o‘rnatilgan |
| `ton-mainnet` | TON | XOR | Jetton, ko‘prik ichiga o‘rnatilgan |
| `ton-testnet` | TON sinov tarmog‘i | XOR | Jetton, ko‘prik ichiga o‘rnatilgan |
| `ton-testnet-kusd` | TON sinov tarmog‘i | KUSD | Jetton, ko‘prik ichiga o‘rnatilgan |

Boshqa hech qanday tarmoq yoki aktiv qo‘llab-quvvatlanmaydi.

SCCP qulflaydi va zarb qiladi. Reyestr asl aktivni faqat protokol mablag‘ yecha oladigan eskrou hisobida qulflaydi, boshqa zanjirdagi shartnoma esa o‘ralgan tokenni shu miqdorda zarb qiladi. Teskari yo‘nalishda shartnoma tokenni yo‘q qiladi, reyestr esa asl aktivni bo‘shatadi. Har bir shartnomada taklif hajmining qat’iy yuqori chegarasi bor, egasi yoki administrator kaliti esa yo‘q.

### Taira tarmog‘idan boshqa zanjirga yuborish {#send-from-taira-to-another-chain}

<FlowScene name="bridge">

1. Yuboruvchi `RecordSccpMessage` ni imzolaydi va reyestr summani qulflaydi.
2. Blok yakunlanadi. Uning sertifikati barcha zanjirlararo xabarlarning ildizini qamrab oladi.
3. Har kim isbotni Torii xizmatidan olishi mumkin.
4. U isbotni boshqa zanjirdagi shartnomaga yuboradi. Shartnoma validatorlarning imzosini, xabar yo‘lini, nonce qiymatini va muddatni tekshiradi.
5. Shartnoma oluvchiga shu summani zarb qiladi.

</FlowScene>

1. Yuboruvchi tarmoq, marshrut tahriri, summa va oluvchi manzili ko‘rsatilgan `RecordSccpMessage` ni imzolaydi. Reyestr summani qulflaydi va takrorlanmas nonce hamda muddatga ega xabarni yozib qo‘yadi.
2. Blok yakunlanadi. Uning sertifikati barcha zanjirlararo xabarlarning ildizi kiritilgan kichik sarlavhani qamrab oladi, shuning uchun isbot darhol mavjud bo‘ladi.
3. Istalgan kishi isbotni `GET /v1/sccp/messages/{message_id}/proof` dan o‘qiydi va shartnomaga yuboradi.
4. Shartnoma validatorlarning birlashtirilgan imzosini, xabardan imzolangan ildizgacha bo‘lgan yo‘lni va nonce hali ishlatilmaganini tekshiradi. Shundan keyin u oluvchiga zarb qiladi.

Oluvchi va summa imzolangan xabarning bir qismidir, shuning uchun isbotni kim yuborsa ham, ularni o‘zgartira olmaydi.

Agar isbotni muddat tugaguncha (standart holatda 7 kun) hech kim yubormasa, shartnoma endi u bo‘yicha zarb qila olmaydi. Shundan keyin har kim boshqa zanjirda nonce qiymatini bekor qilishi va bu bekor qilishni Taira tarmog‘ida `SubmitSccpOutboundVoidV1` bilan isbotlashi mumkin. Reyestr mablag‘ni yuboruvchiga qaytaradi.

Zarb qilib bo‘lingan o‘tkazmani ortga qaytarib bo‘lmaydi. Oluvchi manzilini diqqat bilan tekshiring.

### Aktivlarni Taira tarmog‘iga qaytarish {#bring-assets-back-to-taira}

1. Token egasi Ethereum yoki BNB Smart Chain shartnomasida `transferToTaira` ni chaqiradi yoki TON tarmog‘ida Jetton tokenini yo‘q qiladi va Taira tarmog‘idagi oluvchini ko‘rsatadi.
2. Boshqa zanjir yo‘q qilish amalini yakunlaydi.
3. Istalgan kishi dalillarni to‘playdi va Taira tarmog‘ida `SubmitSccpInboundMessageV1` ni yuboradi.
4. Taira tarmog‘ining har bir validatori dalilni boshqa zanjirning reyestrning o‘zida saqlanadigan yengil mijozi bo‘yicha tekshiradi. Dalil yaroqli bo‘lsa, reyestr aktivni oluvchiga bo‘shatadi.

Marshrut to‘xtatib turilgan bo‘lsa, isbotlangan talab `Pending` holatida kutadi. Uni keyinroq har kim yangi isbotsiz `SettleSccpV1` bilan qayta urinib ko‘rishi mumkin. Yo‘q qilish dalilini kechiktirmay yuboring: har bir yengil mijoz dalilni faqat cheklangan vaqt davomida qabul qiladi.

Komissiya uchun XOR tokeni bo‘lmagan oluvchi ham aktivni mustaqil talab qilib olishi mumkin. O‘zi uchun yuborilgan yaroqli talabga tranzaksiya komissiyasi olinmaydi. Reyestr bo‘shatadigan summasidan kichik komissiyani, standart holatda aktivning 0.01 birligini ushlab qoladi.

### Taira boshqa zanjirlarni qanday tekshiradi {#how-taira-checks-the-other-chains}

Reyestr har bir manba zanjir uchun bitta yengil mijozni saqlaydi:

| Zanjir | Yengil mijoz nimani tekshiradi |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum | Sinxronlash qo‘mitasining kamida uchdan ikki qismi yakunlangan blokka qo‘ygan imzolar |
| BNB Smart Chain | Validatorlar to‘plamining kamida uchdan ikki qismi bergan tezkor yakuniylik ovozlari |
| TON | Validatorlar vaznining uchdan ikki qismidan ko‘pi masterchain blokiga qo‘ygan imzolar |

Yakuniy blokdan Merkle yo‘li yo‘q qilish hodisasining o‘ziga olib boradi. Hech kim yangilamasa, yengil mijozlar eskiradi. Istalgan kishi yengil mijozni o‘z isbotini ichida olib keladigan `AdvanceSccpLightClientV1` bilan oldinga surishi mumkin.

### Uzatuvchilar nima qiladi {#what-relayers-do}

Uzatuvchi — isbotni bir zanjirdan boshqasiga yetkazadigan har qanday tomon: yuboruvchi, oluvchi yoki xizmat. Uzatuvchilarga ruxsat ham, steyk ham, maxsus kalit ham kerak emas. Ular isbotni yuboradigan zanjirda komissiya to‘laydi. Uzatuvchi sekin ishlashi yoki umuman bo‘lmasligi mumkin, lekin u o‘tkazmani soxtalashtira olmaydi, boshqa tomonga yo‘naltira olmaydi va takrorlay olmaydi.

Validator tugunlari standart holatda keeper xizmatini ham ishga tushiradi. U yengil mijozlarni yangilaydi, bo‘sh turgan tarmoqlarda SCCP uchun kerakli bloklar yaratilib turishini ta’minlaydi va shartnomalarda Taira hech qachon yaratmagan sertifikatlar paydo bo‘lishini kuzatadi. U boshqa zanjirlarning ochiq so‘nggi nuqtalaridan va mablag‘ talab qilmaydigan kalitdan foydalanadi. U sizning o‘tkazmalaringizni yetkazib bermaydi. Uni `[sccp.keeper]` va `[sccp.light_client_keeper]` bo‘limlarida sozlang.

### Nimaga ishonasiz {#what-you-trust}

- **Taira tarmog‘idan chiqishda:** shartnoma Taira validatorlariga ishonadi. Tarmoqdan ketgan validatorda eski kaliti qoladi, shuning uchun biror shartnoma o‘sha kalitni qabul qilishi mumkin bo‘lgan davrda uning steyki qulflangan bo‘ladi va undan jarima undirilishi mumkin. Soxta sertifikat haqida har kim `SubmitSccpForgeryEvidenceV1` bilan xabar berishi mumkin. Har bir shartnoma qo‘mitaga standart holatda 14 kun ishonadi. Agar hech kim unga yangiroq qo‘mitani o‘z vaqtida yetkazmasa, u zarb qilishni to‘xtatadi, kutayotgan o‘tkazmalarni esa bekor qilib, mablag‘ni qaytarish mumkin.
- **Taira tarmog‘iga kirishda:** reyestr manba zanjirning yakuniyligiga, Taira tarmog‘ining o‘z validatorlariga va Parlament tasdiqlagan yengil mijozning boshlang‘ich nuqtasiga ishonadi.
- **Boshqaruv:** marshrutlar va yengil mijozlarni Parlament nazorat qiladi.

Agar shartnomada soxta sertifikat ishlatilsa, Parlament o‘sha marshrutni karantinga olishi mumkin. Shunda talablar qolgan mablag‘dan to‘lanadi, bu esa ularning to‘liq qiymatidan kam bo‘lishi mumkin.

### Boshqaruv nimalarni faollashtirishi kerak {#what-governance-must-activate}

SCCP tarmoqda faqat uning genezisida `InitializeSccpV1` bo‘lsa mavjud bo‘ladi. Bu ko‘rsatma parametrlarni belgilaydi va eskrou hisoblarini yaratadi, lekin marshrutlarni yaratmaydi. Shundan keyin [SORA Parlamenti](/uz/blockchain/governance.md) quyidagi qadamlarning har birini SCCP marshruti bo‘yicha taklif orqali kuchga kiritishi kerak:

| Qadam | Amal |
| -------------------------------- | ---------------------------- |
| Manba zanjirning yengil mijozini o‘rnatish | `InitializeLightClient` |
| Joylashtirilgan shartnomani ro‘yxatdan o‘tkazish | `RegisterRoute` |
| Marshrutni o‘tkazmalar uchun ochish | `ActivateRevision` |

Yangi marshrut `Staged` holatida boshlanadi va faollashtirilmaguncha qiymat tashiy olmaydi. Parlament marshrutni to‘xtatib turishi, almashtirishi, yangi chiquvchi o‘tkazmalarni to‘xtatishi, uni foydalanishdan chiqarishi yoki yengil mijozni muzlatib qo‘yishi ham mumkin. Fuqarolarning kichikroq hay’ati tarmoqni tez to‘xtatib turishi mumkin. U boshqa hech narsa qila olmaydi va uning to‘xtatib turishi o‘z-o‘zidan, standart holatda 10 kundan keyin tugaydi.

`RegisterRoute` uchun yana ikkita shart bor: Parlament uchun tasdiqlangan postkvant ovoz berish mexanizmi va karantindagi marshrutlar uchun tasdiqlangan hisob yuritish. Bu relizda ularning hech biri uchun tasdiq yo‘q, shuning uchun reyestr ishlab chiqarish tarmog‘ida marshrutni ro‘yxatdan o‘tkazishni rad etadi. Yagona istisno — genezisida `sccp_test_network_operator` operatorni ko‘rsatadigan sinov tarmog‘i. Bunda o‘sha bitta hisob Parlament o‘rnini egallaydi, shuning uchun bunday tarmoqda bu sahifada tavsiflangan himoya yo‘q. U yerda marshrutni faollashtirish uchun genezisda SCCP tavakkalchilik hisobi ham tanlangan bo‘lishi kerak.

Tarmoq asosida biror narsa qurishdan oldin uning holatini tekshiring:

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### CLI yordamida o‘tkazish {#transfer-with-the-cli}

`iroha sccp` butun jarayonni qamrab oladi: `send`, `finalize`, `burn`, `claim`, `void`, `refund` va `status`. U tarmoqni tugun aytganlari bo‘yicha emas, siz taqdim etgan imzolangan genezis va reyestr holatining sertifikatlangan nusxasi bo‘yicha tekshiradi. Bu nusxani `iroha sccp export-cut` bilan saqlang. Har bir o‘tkazmaning jarayon identifikatori bor. Dastur favqulodda to‘xtab qolgandan keyin o‘sha o‘tkazmani davom ettirish uchun undan qayta foydalaning.

O‘qish marshrutlari `/v1/sccp/*` ostida joylashgan va hisob talab qilmaydi. [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md#nexus-bridges-and-storage) sahifasiga qarang.

## Umumiy ko‘prik ko‘rsatmalari {#generic-bridge-instructions}

Ma’lumotlar modelida boshqa ko‘prik loyihalari uchun `SubmitBridgeProof` va `RecordBridgeReceipt` ham belgilangan. Reyestrda ularning isbot formatlari uchun tekshiruvchi yo‘q va u har bir yuborilgan isbotni rad etadi. Ular asosida hech narsa qurmang. Boshqa zanjirni ulash uchun ko‘prigingizning Iroha tomonida yakuniylik isbotlaridan foydalaning.

## Tegishli sahifalar {#related-pages}

- [Konsensus](/uz/blockchain/consensus.md)
- [Boshqaruv](/uz/blockchain/governance.md)
- [To‘lovlar](/uz/blockchain/payments.md)
- [Ko‘prik yakuniyligi spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/bridge_finality.md)
- [SCCP spetsifikatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sccp.md)
- [EVM shartnomasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/contracts/evm/sccp/SccpTairaXor.sol)
