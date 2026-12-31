---
translation_locale: uz
translation_source: /blockchain/transactions.md
translation_source_hash: 0d69da8272b9edf46dac7f98045effdf064abdeef65300deb5b85fa99e0fa5f1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# Tranzaksiyalar {#transactions}

**Tranzaksiya** — blokcheynda ish bajarish uchun imzolangan so‘rov. Bajariladigan foydali yuk quyidagi shakllardan birida bo‘ladi:

| `Executable` varianti | Mazmuni |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | [Ko‘rsatmalarning](./instructions.md) tartiblangan ketma-ketligi |
| `ContractCall` | Joylashtirilgan shartnomaning bitta kirish nuqtasini chaqirish |
| `Batch` | Ko‘rsatmalar va shartnoma chaqiruvlarining tartiblangan aralashmasi |
| `Ivm` | Bir marta bajariladigan va joylashtirilmaydigan IVM baytkodi |
| `IvmProved` | Bajarilish isboti bor IVM baytkodi. Tarmoq uni qabul qilmaydi: navbat har bir bunday tranzaksiyani rad etadi |

Shartnomalarni bajarishning joriy modeli [Aqlli shartnomalar](./smart-contracts.md) sahifasida tushuntirilgan.

Tranzaksiya atomikdir. Uning barcha ko‘rsatmalari va shartnoma chaqiruvlari yo tartib bilan birga kuchga kiradi, yo hech biri kuchga kirmaydi.

Tranzaksiyalar holatni o‘zgartiradigan yoki bajariladigan ishni amalga oshiradi. Faqat o‘qish uchun imzolangan so‘rovlar yoki ochiq o‘qish so‘nggi nuqtalari ishlatiladi va bunda tranzaksiya yaratilmaydi.

Yakunlangan blokka qabul qilingan tranzaksiya bajarilish natijasi bilan birga saqlanadi, bu bajarilishda rad etilgan bo‘lsa ham shunday. Blokka qabul qilinishidan oldin rad etilgan so‘rovlar, masalan, noto‘g‘ri o‘ram yoki navbat rad etgan tranzaksiya, blokda saqlanmaydi.

## Tranzaksiya nimalardan iborat {#what-a-transaction-contains}

Yuboruvchi bu maydonlarning hammasini imzolaydi, shuning uchun ularni yo‘lda hech kim o‘zgartira olmaydi:

| Maydon | Ma’nosi |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | Genezis blokidan hosil qilingan `NetworkId`. Bitta tarmoq uchun imzolangan tranzaksiya boshqa har qanday tarmoqda yaroqsiz, hatto ikkalasi bir xil zanjir identifikatoridan foydalansa ham |
| `authority` | Tranzaksiyani yuboradigan va ruxsatlari qo‘llanadigan hisob |
| `creation_time_ms` | Mijoz tranzaksiyani yaratgan vaqt |
| `time_to_live_ms` | Tranzaksiya qancha kutishi mumkinligi. Shundan keyin uning muddati tugaydi. Majburiy, standart holatda ko‘pi bilan bir kun |
| `nonce` | Boshqa jihatdan bir xil ikki tranzaksiyani farqlaydigan ixtiyoriy son |
| `instructions` | Bajariladigan foydali yuk |
| `fee_payment` | Komissiyalarni kim to‘lashi va ko‘pi bilan qancha to‘lashga rozi ekani |
| `metadata` | Ixtiyoriy [metama’lumotlar](./metadata.md) |
| `attachments` | Ko‘rsatmalar foydalanadigan ixtiyoriy isbotlar |

`fee_payment` yo vakolatli hisobni, yo reyestrdagi homiylik dasturini ko‘rsatadi. U har bir komissiya turi uchun eng yuqori summani belgilashi mumkin va gaz cheklovini tashiydi; tranzaksiya shartnomani yoki IVM baytkodini bajarganda gaz cheklovi majburiy. Imzo bu cheklovni qamrab oladi, shuning uchun tranzaksiya hech qachon yuboruvchi rozi bo‘lganidan qimmatga tushmaydi. `fee_sponsor`, `gas_limit` va `gas_asset_id` metama’lumot kalitlari rad etiladi.

Bitta kalit boshqaradigan hisob bir marta imzolaydi. Ko‘p imzoli siyosatga ega hisobning tranzaksiyasida siyosatni qanoatlantirish uchun yetarli a’zolarning imzolari bo‘ladi.

Tarmoq har bir tranzaksiya hajmini cheklaydi. Standart qiymatlar — boshqaruv o‘zgartirishi mumkin bo‘lgan zanjirdagi parametrlar:

| Parametr | Standart qiymat |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 kun |

## Tranzaksiya bilan nima sodir bo‘ladi {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. Tugun tranzaksiyani qabul qiladi va navbatga qo‘yadi.
2. Validator uni navbatdan oladi va blokka qo‘shadi.
3. Har bir ko‘rsatma muvaffaqiyatli bajarilsa, tranzaksiya tasdiqlanadi.
4. Bitta ko‘rsatma muvaffaqiyatsiz tugasa, tranzaksiya rad etiladi va komissiyadan (agar olinsa) tashqari hech narsani o‘zgartirmaydi.
5. Yashash muddatidan uzoqroq kutsa, uning muddati tugaydi va u hech qachon bajarilmaydi.

</FlowScene>

| Holat | Ma’nosi |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | Tugun tranzaksiyani qabul qilgan va u blokni kutmoqda |
| `Expired` | U yashash muddatidan uzoqroq kutgan va bajarilmaydi |
| `Approved` | U blokda muvaffaqiyatli bajarilgan |
| `Rejected` | U blokda bajarilgan va muvaffaqiyatsiz tugagan. Komissiyadan (agar olinsa) tashqari hech narsani o‘zgartirmagan, sababi esa saqlangan |

Tranzaksiya uning bloki yakunlanganda yakuniy bo‘ladi, so‘rovlar esa uning natijalarini blok qo‘llanganda ko‘radi. Rust mijozining `submit_transaction_and_wait` metodi ham, `iroha tx status --wait` ham shu nuqtani kutadi. Qabul qilingan HTTP so‘rovi faqat bitta tugun tranzaksiyani navbatga qo‘yganini bildiradi.

Aktivlarni maxfiylikni saqlagan holda ko‘chirish uchun [Anonim tranzaksiyalar](./anonymous-transactions.md) sahifasiga qarang. Anonim tranzaksiyalarda hisoblar o‘rtasidagi ochiq balans o‘zgarishlari o‘rniga himoyalangan maxfiy aktiv yozuvlari, kommitmentlar, nullifikatorlar va nol bilimli isbotlar ishlatiladi.

Ochiq bajarilishning tanlangan natijalari bo‘yicha isbotlar uchun [FastPQ](./fastpq.md) sahifasiga qarang. FastPQ oddiy tranzaksiya bajarilgandan keyin bajarilishning isbot uchun kirish ma’lumotlarini oladi va qo‘llab-quvvatlanadigan holat o‘tishlari uchun deterministik isbot paketlarini tuzadi.

### Merkle daraxti (xesh daraxti) {#merkle-tree-hash-tree}

Xeshlar daraxti. U butun to‘plamni yubormasdan, bitta element katta to‘plamga tegishli ekanini isbotlaydi. Blok sarlavhasida shu blokdagi tranzaksiyalarning Merkle ildizi bor, shuning uchun mijoz tranzaksiya blokda ekanini tekshira oladi. Batafsil ma’lumot uchun [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) sahifasiga qarang.

Daraxtda uchta barg bo‘lsa, oxirgi xesh yuqori bosqichga o‘zgarishsiz o‘tadi. Tekshiruvchiga bir ota tugunga mansub qo‘shni tugunning xeshi kerak. U daraxt ildizining ham, barglar sonining ham haqiqiyligini tasdiqlashi lozim. Oraliq xeshlarni keshda saqlash keyingi isbotlar uchun zarur hisoblashlarni kamaytiradi. Bajarilish natijasini alohida tekshiring.

Xotirada `MerkleTree` mavjud bo‘lmagan tugunlarni `None` bilan belgilaydi. Hatto bo‘sh katak ham xotirada joy egallaydi. Daraxt mavjud bo‘lmagan tugun o‘rniga hech qachon faqat nollardan iborat xeshni ishlatmaydi. Ikkala farzand tugun ham yo‘q bo‘lsa, ota tugunning xeshi hisoblanmaydi.

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Imzolovchi hisobsiz Taira tarmog‘ining so‘nggi ochiq bloklari va tranzaksiya holatlarini ko‘rish uchun eksplorer marshrutlaridan foydalaning:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{next_cursor, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Eksplorer xeshni `hash:<HEX>#<CHECKSUM>` ko‘rinishida yozadi. Tafsilotlar marshruti faqat o‘n oltilik qismini qabul qiladi; CLI va SDK ham aynan shuni chiqaradi:

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Bu hali ham faqat o‘qish. Tranzaksiya yuborish uchun Taira tarmog‘iga mo‘ljallangan imzolangan Norito o‘rami, komissiya to‘lovi va kran orqali mablag‘ olgan Taira hisobi kerak.

1. [Taira mijoz konfiguratsiyasini yaratish](/uz/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
2. [Maxfiy kalitni ekranga chiqarmasdan Taira hisob identifikatorini hosil qilish](/uz/cookbook/connect-to-taira.md#_3-derive-the-taira-account-id-without-printing-a-secret)
3. [Sinov tarmog‘i XOR mablag‘ini olish](/uz/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

So‘ng kichik tranzaksiya yuboring. `--fee-payer authority` komissiyani imzolovchi hisob to‘lashini bildiradi. CLI tugundan smeta so‘raydi, tranzaksiyani imzolaydi va u qo‘llanguncha kutadi:

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

To‘liq amaliy misol uchun [Tranzaksiyalarni yuborish va tekshirish](/uz/cookbook/submit-and-verify-transactions.md) sahifasiga qarang.

## Oflayn tranzaksiyalar {#offline-transactions}

Iroha tranzaksiyalar bilan ikki xil oflayn ish tartibini taqdim etadi:

- **Oflayn imzolash** imzolovchi qurilma tarmoqdan uzilgan paytda oddiy imzolangan tranzaksiyani yaratadi. Onlayn mijoz imzolangan o‘ramni Torii xizmatiga yubormaguncha tranzaksiya qayta ishlanmaydi, shuning uchun unga baribir to‘g‘ri tarmoq identifikatori, vakolatli hisob, ruxsatlar, komissiyalar va tranzaksiyaning amal qilish muddati kerak.
- **Kagemusha oflayn naqd puli** hamyonga onlayn paytida pul yuklaydi, ikki hamyonga ikkalasi ham oflayn bo‘lganda bir-biriga to‘lash imkonini beradi va pulni keyinroq reyestrga qaytaradi. Hamyon yana onlayn bo‘lmaguncha reyestr oflayn to‘lovni ko‘ra olmaydi. Bu ish jarayoni implementatsiya qilingan, lekin hali haqiqiy pul uchun tasdiqlanmagan. [Oflayn to‘lash](/uz/blockchain/payments.md#pay-offline) bo‘limiga qarang.

## Tranzaksiya yaratish {#create-a-transaction}

Quyida `Grant` ko‘rsatmasi bilan yangi tranzaksiya yaratish misoli keltirilgan. Bu tranzaksiyada Mouse ko‘rsatilgan rolni (`role_id`) Alice hisobiga beradi. [To‘liq misolga](./permissions.md#register-a-new-role) qarang.

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` mijoz konfiguratsiyasidan olinadi. Ilovada [Rust o‘quv qo‘llanmasidagi](/uz/guide/tutorials/rust.md) mijozdan foydalaning; u komissiyani oldindan hisoblaydi va tranzaksiyani yuboradi ham.
