---
translation_locale: uz
translation_source: /blockchain/events.md
translation_source_hash: 0880ca917faaaff76072fa722ba3a7ee515f806d3497b06fad17b7466026f520
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Hodisalar {#events}

Hodisalar blokcheynda muayyan voqealar yuz berganda chiqariladi, masalan, yangi hisob yaratilganda yoki blok yakunlanganda. Ilovalar o‘zgarishlarni takroriy so‘rovlarsiz bilish uchun ularga obuna bo‘ladi, [triggerlar](./triggers.md) esa ulardan zanjirda ish boshlash uchun foydalanadi. Hodisalarning turli xillari bor:

- konveyer hodisalari
- ma’lumot hodisalari
- vaqt hodisalari
- triggerning bajarilish hodisalari

## Konveyer hodisalari {#pipeline-events}

Konveyer hodisalari tranzaksiya yoki blok tarmoq bo‘ylab qanday harakatlanayotganini xabar qiladi. Holat har safar o‘zgarganda tugun hodisa yuboradi:

| Obyekt | Holat | Ma’nosi |
| ----------- | ----------- | ------------------------------------------------------------ |
| Tranzaksiya | `Queued` | Tugun tranzaksiyani qabul qildi va u blokni kutmoqda |
| Tranzaksiya | `Expired` | Tranzaksiya juda uzoq kutdi va endi bajarilmaydi |
| Tranzaksiya | `Approved` | Tranzaksiya blokda muvaffaqiyatli bajarildi |
| Tranzaksiya | `Rejected` | Tranzaksiya bajarildi va muvaffaqiyatsiz tugadi; hodisada sababi bor |
| Blok | `Created` | Shu tugun yetakchi sifatida blokni tuzdi |
| Blok | `Approved` | Tugun blokni tekshirdi va uni yaroqli deb topdi |
| Blok | `Rejected` | Tugun blokni yaroqsiz deb topdi; hodisada sababi bor |
| Blok | `Committed` | Kvorum blok bo‘yicha kelishdi; u yakuniy |
| Blok | `Applied` | Tugun global holatini yangiladi; so‘rovlar natijani ko‘radi |

Tranzaksiya hodisasida tranzaksiya xeshi, paydo bo‘lgandan keyin blok balandligi hamda yo‘lak va ma’lumotlar makoni identifikatorlari ham bo‘ladi. To‘lov yakuniy ekanini va so‘rovlarda ko‘rinishini bilish uchun uning blokiga tegishli `Applied` hodisasini kuting.

Vositalar uchun yana ikki tur bor: `Warning` blok bajarilishida aniqlangan muammoni xabar qiladi, `Witness` esa blok bajarilishining isbot uchun maxfiy kirish ma’lumotlarini yetkazadi.

### Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Ochiq konveyer hodisalari oqimi ulanganini tekshiring:

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

Oqimni ochiq ushlab turmasdan ko‘rish mumkin bo‘lgan holat nusxasi uchun eksplorerdagi so‘nggi tranzaksiyalarni o‘qing:

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Jonli hodisalar kerak bo‘lganda SSE marshrutini terminalda oching:

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

Oqim ochiq turganda tranzaksiyalar yuborilmasa, marshrut soz ishlayotgan bo‘lsa ham, buyruq hech narsa chiqarmasligi mumkin.

### Obuna bo‘lish usullari {#ways-to-subscribe}

| Interfeys | Nima uchun ishlatiladi |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse` | Brauzerlar va skriptlar uchun server yuboradigan hodisalar. `filter` parametri ularni toraytiradi |
| `/v1/events/ws` | Istalgan [hodisa filtri](./filters.md) bilan tiplangan hodisalarning WebSocket oqimi |
| `/v1/blocks/stream` | Siz tanlagan balandlikdan boshlab to‘liq bloklarning WebSocket oqimi |
| `GET /v1/contracts/events/sse` | Aqlli shartnomalar chiqaradigan hodisalar |
| `GET /v1/accounts/{account_id}/history/sse` | Bitta hisobga tegishli o‘zgarishlar |
| `iroha ledger events <kind>` | CLI, masalan `transaction`, `block` yoki `state` |

SSE uchun `filter` — `tx_status`, `tx_hash`, `tx_lane_id`, `block_status` va `block_height` kabi maydonlar ustidagi JSON ifodasi. Bu misol faqat tasdiqlangan tranzaksiyalarni ko‘rsatadi:

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

Hodisalar oqimida tarix yo‘q. Ulanish uzilgandan keyin davom etishdan oldin joriy holatni so‘rov bilan o‘qing. Bloklar oqimi oldingi balandlikdan boshlanishi mumkin, shuning uchun hech narsani o‘tkazib yubormaslik kerak bo‘lganda undan foydalaning. Ikkala qadam ham [hodisalar oqimini o‘qish misolida](/uz/cookbook/stream-events.md) ko‘rsatilgan.

## Ma’lumot hodisalari {#data-events}

Ma’lumot hodisalari tugunlar, domenlar, hisoblar, aktivlar, aktiv ta’riflari, NFT, RWA, triggerlar, rollar, zanjirdagi konfiguratsiya, ijrochi holati, isbotlar, eskroular, ko‘priklar yoki SORA Nexus tizimiga xos obyektlar kabi reyestr ma’lumotlarida o‘zgarish bo‘lganda chiqariladi. Bu turdagi hodisalar [ma’lumot hodisalari filtrlarida](./filters.md#data-event-filters) ishlatiladi.

Rad etilgan tranzaksiya hech bir ko‘rsatmasini qo‘llamaydi, shuning uchun ularning birorta ham ma’lumot hodisasini chiqarmaydi. Ma’lumot hodisasi [ma’lumotlar triggerini](./triggers.md) ishga tushirishi mumkin, uning o‘zgarishlari esa o‘sha blokda yana ma’lumot hodisalarini chiqaradi.

## Vaqt hodisalari {#time-events}

Har bir blok bitta vaqt hodisasini hosil qiladi. U oldingi blok vaqtidan shu blok vaqtigacha bo‘lgan oraliqni qamraydi va shu oraliqda vaqti kelgan [vaqt triggerlarini](./triggers.md#time-triggers) ishga tushiradi.

Vaqt triggeri yo har bir blokda (`PreCommit`), yo boshlanish vaqti va ixtiyoriy davri bor jadval bo‘yicha ishlaydi. Vaqtlar tugunning soatidan emas, bloklardan olinadi.

::: info Bo‘sh turgan tarmoqdagi jadvallar

Iroha bo‘sh bloklar yaratmaydi, shuning uchun jadval bo‘yicha ishlaydigan trigger keyingi blokni kutadi. Trigger bo‘sh turgan tarmoqda ham o‘z vaqtida ishlashi kerak bo‘lsa, uni `native_progress_attempts` metama’lumot kaliti bilan ro‘yxatdan o‘tkazing; qiymati 1 dan 1,024 gacha son. Shunda tarmoq vaqti kelganda uning uchun blok yaratadi va buni ko‘pi bilan shuncha marta takrorlaydi.

:::

## Trigger bajarilishi hodisalari {#trigger-execution-events}

Trigger bajarilishi hodisalari [`ExecuteTrigger`](./instructions.md#executetrigger) ko‘rsatmasi bajarilganda chiqariladi. Ularda trigger identifikatori, chaqiruvchi hisob va argumentlar bo‘ladi. Trigger tugallanishi hodisalari trigger amali tugagandan keyin chiqariladi. Ularda natija bo‘ladi: muvaffaqiyat yoki nosozlik xabari.
