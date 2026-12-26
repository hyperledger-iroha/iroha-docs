---
translation_locale: uz
translation_source: /cookbook/index.md
translation_source_hash: 1fc8744cf7d610659380c2922cd158e0a41ab88ee955976d9eb3c0a04bd593f5
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha 3 ilovalari uchun amaliy misollar to‘plami {#iroha-3-application-cookbook}

Iroha 3 bilan kichik, tekshirsa bo‘ladigan amaliy misollar asosida ishlang. O‘qish amallarida ommaviy Taira sinov tarmog‘i ishlatiladi. Yozish amallarining ko‘pi kompyuteringizda yaratadigan mahalliy tarmoqda bajariladi; u yerda mijoz hisobida mablag‘ va kerakli ruxsatlarning ko‘pi bor. Buyruqlarda I105 hisob identifikatorlari, aniq ko‘rsatilgan komissiya tanlovi va Iroha manba kodining [`a75648058b70af6a961af0570ed8142520aeca8b`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b) kommitidagi xatti-harakat ishlatiladi.

Mahalliy tarmoq va uning `./localnet/client.toml` faylini olish uchun [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasidan boshlang. Sinov tarmog‘iga tranzaksiyalar yuborish uchun `taira.client.toml` yaratiladigan [Taira tarmog‘iga ulanish](./connect-to-taira.md) sahifasiga amal qiling.

## Kirish darajalari {#access-levels}

- **Ommaviy o‘qish** — Taira tarmog‘ida imzolovchisiz ishlaydi.
- **Taira yozuvi** — kran mablag‘ kiritgan Taira hisobini talab qiladi.
- **Mahalliy tarmoq** — yaratilgan mahalliy tarmoqda ishlaydi. Hisobingizda amaliy misolda ko‘rsatilgan domen, ruxsat yoki balans bo‘lsa, xuddi shu buyruqlar Taira tarmog‘ida ham ishlaydi; mahalliy muvaffaqiyat Taira tarmog‘ida vakolat bermaydi.

To‘plamdagi hech bir amaliy misol Minamoto tarmog‘iga yozuv yubormaydi.

## Boshlash va yuborish {#start-and-submit}

| Amaliy misol | Kirish darajasi | Yakuniy natija |
| --------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------ |
| [Taira tarmog‘iga ulanish](./connect-to-taira.md) | Taira yozuvi | Mablag‘ kiritilgan I105 hisobi va bitta qo‘llangan sinov tranzaksiyasi |
| [Tranzaksiyalarni yuborish va tekshirish](./submit-and-verify-transactions.md) | Taira yozuvi | Smetasi olingan tranzaksiya, konveyerning yakuniy natijasi va saqlangan kvitansiya |

## Reyestr holati {#ledger-state}

| Amaliy misol | Kirish darajasi | Yakuniy natija |
| ------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| [Hisoblar va taxalluslar](./accounts-and-aliases.md) | Ommaviy o‘qish, keyin mahalliy tarmoq | I105 hisobi hamda aniqlasa bo‘ladigan, odam o‘qiy oladigan taxallus |
| [O‘zaro almashtiriladigan aktivlar](./fungible-assets.md) | Ommaviy o‘qish, keyin mahalliy tarmoq | Ro‘yxatdan o‘tgan ta’rif, zarb qilingan balans va tekshirilgan o‘tkazma |
| [NFT](./nfts.md) | Ommaviy o‘qish, keyin mahalliy tarmoq | Ro‘yxatdan o‘tgan NFT, o‘tkazilgan egalik va amaldan keyingi holat so‘rovi |
| [Metama’lumotlar](./metadata.md) | Ommaviy o‘qish, keyin Taira yozuvi | Metama’lumot yozuvi va undan keyingi aniq o‘qish |
| [Reyestr holatini so‘rash](./query-ledger-state.md) | Ommaviy o‘qish | Hech narsa yozmasdan olingan, sahifalangan va filtrlangan natijalar |

## Kirish huquqi va avtomatlashtirish {#access-and-automation}

| Amaliy misol | Kirish darajasi | Yakuniy natija |
| --------------------------------------------------- | ------------- | --------------------------------------------------------------------- |
| [Ruxsatlar va rollar](./permissions-and-roles.md) | Mahalliy tarmoq | Boshqa hisob ishlatgan, so‘ngra rolga jamlangan cheklangan ruxsat |
| [Hodisalar oqimini o‘qish](./stream-events.md) | Ommaviy o‘qish | Uzilishdan keyin ma’lumotlarni solishtirib to‘ldiradigan, qayta ulanuvchi SSE iste’molchisi |
| [Triggerlar](./triggers.md) | Mahalliy tarmoq | Chaqiruv bilan ishga tushadigan trigger, bajarilish kvitansiyasi va yakunlanish hodisasi |
| [Ko‘p imzoli hisob](./multisig.md) | Mahalliy tarmoq | Vaznli ko‘p imzoli hisob va kvorum tasdiqlagan taklif |

## Ilova andozalari {#application-patterns}

| Amaliy misol | Kirish darajasi | Yakuniy natija |
| --------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| [Aqlli shartnomalar](./smart-contracts.md) | Mahalliy tarmoq, keyin Taira yozuvi | Sinalgan Kotodama shartnomasi, uning joylashtirilishi va shartnoma chaqiruvi |
| [Wallet Connect](./wallet-connect.md) | Mahalliy tarmoq | Hamyon tasdiqlagan aktiv o‘tkazmasi va uning tranzaksiya xeshi |
| [O‘rnatilgan eskrou](./native-escrow.md) | Mahalliy tarmoq | Yakuniy holati so‘rov bilan tekshirilgan o‘rnatilgan qulf yoki savdo maydonchasi eskrousi |

## Tekshirilgan misol interfeyslari {#verified-example-surfaces}

Quyidagi belgilar har bir amaliy misoldagi namunalarni bildiradi, bu imkoniyatdan foydalana oladigan barcha SDK to‘plamlarini emas.

| Amaliy misol | HTTP / curl | CLI | Rust | JavaScript | Python | Kotodama |
| --------------------- | :---------: | :-: | :--: | :--------: | :----: | :------: |
| Taira tarmog‘iga ulanish | ✓ | ✓ | — | — | — | — |
| Yuborish va tekshirish | ✓ | ✓ | — | — | — | — |
| Hisoblar va taxalluslar | ✓ | ✓ | — | — | — | — |
| O‘zaro almashtiriladigan aktivlar | ✓ | ✓ | — | ✓ | — | — |
| NFT | ✓ | ✓ | — | — | — | ✓ |
| Metama’lumotlar | ✓ | ✓ | — | — | — | — |
| Reyestr holatini so‘rash | ✓ | ✓ | ✓ | ✓ | — | — |
| Ruxsatlar va rollar | — | ✓ | ✓ | — | — | — |
| Hodisalar oqimini o‘qish | ✓ | ✓ | — | ✓ | — | — |
| Triggerlar | — | ✓ | ✓ | — | — | — |
| Ko‘p imzoli hisob | — | ✓ | ✓ | — | — | — |
| Aqlli shartnomalar | — | ✓ | — | — | — | ✓ |
| Wallet Connect | — | ✓ | ✓ | ✓ | — | — |
| O‘rnatilgan eskrou | — | — | ✓ | ✓ | ✓ | ✓ |

Har bir amaliy misolda ishlab chiqarish arxitekturasi, ekspluatatsiya, SDK va API bo‘yicha tavsiyalarga havolalar bor. Misolning o‘zi bitta muvaffaqiyatli yo‘lni ko‘rsatadi. Unda natijani isbotlash uchun zarur tekshiruvlar ham bor.
