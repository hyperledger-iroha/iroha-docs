---
translation_locale: uz
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Filtrlar {#filters}

Filtrlar hodisalar oqimini va trigger shartlarini toraytiradi. Obunachi filtrdan faqat o‘ziga kerakli hodisalarni olish uchun foydalanadi. Trigger esa uni nima ishga tushirishini ko‘rsatish uchun foydalanadi. Yuqori darajadagi hodisa filtri `EventFilterBox` bo‘lib, u quyidagi hodisalar oilalariga mos kelishi mumkin:

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

Ish jarayoniga mos keladigan eng tor filtrdan foydalaning. `DataEventFilter::Any` kabi keng filtrlar diagnostika uchun foydali, lekin ular tufayli har bir hodisa trigger yoki obunachi bilan solishtirish xarajatini keltirib chiqaradi.

## Ma’lumot hodisalari filtrlari {#data-event-filters}

`DataEventFilter` reyestr ma’lumotlari hodisalariga mos keladi. Uning quyidagi variantlari bor:

| Variant | Hodisalar oilasi |
| --- | --- |
| `Any` | Istalgan ma’lumot hodisasi |
| `Peer` | Tugun hayot sikli hodisalari |
| `Domain` | Domen hayot sikli va metama’lumotlari hodisalari |
| `Account` | Hisob hayot sikli, metama’lumotlari, taxallusi va identifikatsiyasi hodisalari |
| `Asset` | Aktiv balansi va metama’lumotlari hodisalari |
| `AssetDefinition` | Aktiv ta’rifining hayot sikli, siyosati va metama’lumotlari hodisalari |
| `Nft` | NFT hayot sikli va metama’lumotlari hodisalari |
| `Rwa` | Real dunyo aktivining hayot sikli hodisalari |
| `Trigger` | Trigger hayot sikli va metama’lumotlari hodisalari |
| `Role` | Rol hayot sikli hodisalari |
| `Configuration` | Zanjirdagi konfiguratsiya hodisalari |
| `Executor` | Bajarish muhiti ijrochisi hodisalari |
| `Proof` | Isbotni tekshirish hayot sikli hodisalari |
| `VerifyingKey` | Tekshirish kalitlari registri hodisalari |
| `RuntimeUpgrade` | Bajarish muhitini yangilash hodisalari |
| `Soradns` | Nom aniqlovchilar katalogini boshqarish hodisalari |
| `Sorafs` | SoraFS shlyuzining muvofiqlik hodisalari |
| `Musubi` | Shartnoma paketlari registri hodisalari |
| `SpaceDirectory` | Makonlar katalogi manifestining hayot sikli hodisalari |
| `Escrow` | Ochiq aktivlar uchun o‘rnatilgan eskrouning hayot sikli hodisalari |
| `Oracle` | Orakul ma’lumot oqimi hodisalari |
| `Social` | Viral rag‘batlantirish hodisalari |
| `Bridge` | Ko‘prik hodisalari |
| `Governance` | Boshqaruv hodisalari |
| `GameSession` | Bitta yoki barcha seanslar uchun o‘yin seansi hodisalari |
| `Sccp` | Zanjirlararo xabar hodisalari |
| `KagemushaLoadCommitted` | Bitta yoki barcha kvitansiyalar uchun yakunlangan oflayn naqd pul yuklashlari |
| `Bond` | Bitta yoki barcha obligatsiyalar uchun obligatsiya hayot sikli hodisalari |

Aqlli shartnoma hayot sikli hodisalarining o‘z filtri yo‘q. Ularga faqat `Any` mos keladi.

Ko‘pchilik aniq filtrlar ixtiyoriy identifikator moslagichi va hodisalar to‘plami niqobidan ham foydalanishga imkon beradi. Masalan, aktiv filtri bitta aktivga yoki aktiv hodisalarining bitta sinfiga mos kelishi mumkin, trigger filtri esa trigger identifikatori va trigger hodisalari to‘plamiga mos kelishi mumkin.

Bu filtr bitta aktiv bo‘yicha bitta hisobga tushadigan har bir to‘lovga mos keladi:

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## Konveyer filtrlari {#pipeline-filters}

Konveyer filtrlari qayta ishlash hodisalariga mos keladi: tranzaksiya, blok va isbot kirish ma’lumotlari hodisalari. Ulardan operatsion obunalar, bloklarni qayta ishlash panellari va reyestr ma’lumot obyektlariga emas, konveyer holatiga javob beradigan triggerlar uchun foydalaning.

| Filtr | Ixtiyoriy shartlar |
| ------------- | ------------------------------------------------------ |
| `Transaction` | Xesh, blok balandligi, yo‘lak identifikatori, ma’lumotlar makoni identifikatori va holat |
| `Block` | Balandlik va holat |
| `Witness` | Blok xeshi, balandlik va ko‘rinish |

Bu filtr bitta tranzaksiyani kuzatadi:

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## Trigger filtrlari {#trigger-filters}

Triggerlar o‘z shartini `EventFilterBox` sifatida saqlaydi. Trigger amali quyidagilarni ham saqlaydi:

- bajariladigan dastur
- takrorlash siyosati
- vakolatli hisob
- vaqt triggeri uchun ixtiyoriy qayta urinish siyosati
- metama’lumotlar

Har bir validator bir xil trigger shartlarini ko‘rishi shart, shuning uchun trigger faqat har bir tugunda bir xil bo‘lgan hodisalardan foydalanishi mumkin. Triggerdagi konveyer filtri `Approved` yoki `Rejected` tranzaksiya holatini yoxud `Approved` blok holatini tanlashi shart. Trigger `TriggerCompleted` filtridan foydalana olmaydi. Obunalarda bunday cheklovlar yo‘q.

Triggerning vakolatli hisobida bajariladigan dastur talab qiladigan ruxsatlar bo‘lishi shart. Uzoq vaqt ishlaydigan triggerlar uchun alohida texnik hisoblarni afzal ko‘ring.

## So‘rov filtrlari {#query-filters}

So‘rov filtrlari hodisa filtrlaridan alohida. Iteratsiyalanadigan so‘rovlar predikat va selektorlarni qo‘llab-quvvatlashi mumkin. Filtr kirishi so‘rov natijasining turiga mos kelishi uchun SDK tarkibidagi muayyan so‘rovga mo‘ljallangan tiplangan filtrlardan foydalaning.

Shuningdek qarang:

- [Hodisalar](/uz/blockchain/events.md)
- [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md#queries-and-events)
- [Triggerlar](/uz/blockchain/triggers.md)
- [So‘rovlar](/uz/blockchain/queries.md)
- [So‘rovlar ma’lumotnomasi](/uz/reference/queries.md)
