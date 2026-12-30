---
translation_locale: uz
translation_source: /blockchain/ram-lfe.md
translation_source_hash: bd60a7643aef0f29ab77b909feca12c3235c7e255ea6cc7581492b3f69a03ce5
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# RAM-LFE {#ram-lfe}

RAM-LFE — Iroha tarkibidagi, yashirin funksiyalarni hisoblash uchun siyosat va kvitansiyalar qatlami. Siyosat egasi dasturni reyestrda ro‘yxatdan o‘tkazadi, dastur sirini saqlaydigan tugun kirish qiymatini hisoblaydi, chaqiruvchi esa natijani imzolangan kvitansiya bilan oladi. Asosiy qo‘llanishi — identifikatorni biriktirish: telefon raqami yoki elektron pochta manzilini uning asl qiymatini reyestrga yozmasdan hisobga bog‘lash.

Hozir ishlaydigan yo‘l kirish qiymatini yashirmaydi. Siyosat egasi ham, xizmat ko‘rsatuvchi tugun ham asl kirish qiymatini ko‘radi. Shifrlangan kirish ustida bajarish ishlab chiqarish muhitida mavjud emas, chunki BFV shifrlash profili xavfsiz emas va yashirin dasturning to‘liq isbot munosabati implementatsiya qilinmagan.

## Hozirgi mavjudlik {#current-availability}

| Backend | Joriy ishlash tartibi |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | `signed` kvitansiyalari bilan mavjud. Tugun olgan kirish qiymatining kalitli xeshini hisoblaydi. Bu shifrlangan kirish maxfiyligini ta’minlamaydi. |
| `bfv-affine-v1` | Ishlab chiqarish muhitida ro‘yxatdan o‘tkazish, faollashtirish, tiklash, bajarish va kvitansiyani qabul qilish bu profilni rad etadi. |
| `bfv-programmed-v1` | Ishlab chiqarish muhitida ro‘yxatdan o‘tkazish, faollashtirish, tiklash, bajarish va kvitansiyani qabul qilish bu profilni rad etadi. |

Backend nomlari protokolning aniq qiymatlaridir. Siyosat metama’lumotlari mavjud bo‘lmagan backendni tavsiflashi mumkin. Uni dekodlash bajarishni yoqmaydi. Taira faqat `signed` BFV bajarilishiga ruxsat beradi. `proof` rejimi hali mavjud emas.

## Identifikatorni biriktirish {#claim-an-identifier}

Identifikator siyosati `phone#retail` yoki `email#retail` kabi nomlar fazosini, normallashtirish qoidasini va normallashtirilgan qiymatni mazmuni yashirin identifikatorga aylantiradigan RAM-LFE dasturini ko‘rsatadi. Normallashtirish qoidalari: `Exact`, `LowercaseTrimmed`, `PhoneE164`, `EmailAddress` va `AccountNumber`.

1. Ega dasturni `RegisterRamLfeProgramPolicy` bilan, identifikator siyosatini esa `RegisterIdentifierPolicy` bilan ro‘yxatdan o‘tkazadi, so‘ng ularni mos ravishda `ActivateRamLfeProgramPolicy` va `ActivateIdentifierPolicy` bilan faollashtiradi.
2. Ega identifikatorni oladigan hisob uchun `POST /v1/accounts/{account_id}/identifiers/claim-receipt` so‘rovini imzolaydi. So‘rov tanasida normallashtirilgan qiymat va yangi maxfiy nonce bo‘ladi. Birinchi chaqiruv natija kommitmentining ochilishini tayyorlaydi; shu ochilish bilan qilingan ikkinchi chaqiruv biriktirish kvitansiyasini qaytaradi.
3. Ega yoki hisob kvitansiyaning muddati tugashidan oldin u bilan `ClaimIdentifier` ni yuboradi. Hisobda universal hisob identifikatori (UAID) bo‘lishi kerak.
4. Keyinroq ega qiymatga mos hisobni topish uchun `POST /v1/identifiers/resolve` ni chaqiradi. `RevokeIdentifier` biriktirishni olib tashlaydi.

Kvitansiya ko‘pi bilan 120 soniya amal qiladi. `phone#retail` dagi telefon raqamlarini biriktirish uchun raqam kanonik E.164 shaklida ekani haqida alohida tasdiqlovchi hisobning qo‘shimcha imzolangan bayonoti kerak.

Python tilida `ToriiClient` ning `prepare_identifier_claim`, `issue_identifier_claim_receipt` va `resolve_identifier` metodlaridan hamda `TransactionDraft.claim_identifier` dan foydalaning. JavaScript tilida `issueIdentifierClaimReceipt` va `resolveIdentifier` dan foydalaning.

### Kim nimani ko‘radi {#who-sees-what}

| O‘quvchi | Nimani ko‘radi |
| --- | --- |
| Reyestrni o‘qiy oladigan har kim | Siyosat, mazmuni yashirin identifikator, hisob va uning UAID identifikatori, kvitansiya xeshi hamda tekshirish va muddat tugash vaqtlari. Telefon raqami yoki elektron pochta manzili emas. |
| Siyosat egasi | O‘zi yuboradigan asl qiymat |
| Dasturni bajaradigan tugun | Asl qiymat va dastur siri |
| Dastur sirini qo‘lga kiritgan har kim | Taxminlarni tekshirish uchun yetarli ma’lumot. Telefon raqamlari va elektron pochta manzillarini birma-bir sanab chiqish oson, shuning uchun sirga ro‘yxatning o‘zi kabi munosabatda bo‘ling. |

### Xizmatni ishga tushirish {#run-the-service}

Tugun dasturga faqat u `[torii.ram_lfe]` ro‘yxatida bo‘lganda xizmat ko‘rsatadi. `programs` dagi har bir yozuvda `program_id`, hosil qilish siri `secret_hex`, `hidden_program_hex`, kvitansiyalarni imzolaydigan ML-DSA-87 kaliti `signer_private_key` va `receipt_ttl_ms` bo‘ladi. Bu faylni maxfiy saqlang.

Siyosat egasi dasturni bevosita ham ishga tushirishi mumkin. `POST /v1/ram-lfe/programs/{program_id}/execute` ega imzolagan so‘rovda `normalized_input` (ko‘pi bilan 512 belgi) va `input_nonce` (64 ta kichik harfli o‘n oltilik belgi) ni qabul qiladi. `GET /v1/ram-lfe/program-policies` va `GET /v1/identifier-policies` siyosatlar ro‘yxatini beradi, `POST /v1/ram-lfe/receipts/verify` esa kvitansiyani tekshiradi.

## Torii marshrutlari {#torii-routes}

Taira tarmog‘ida ro‘yxatdan o‘tgan faol BFV dasturining egasi Rust tilida, mustaqil tekshirilgan siyosat bilan `Client::execute_taira_bfv_program(policy, input)` ni chaqirishi mumkin. Mijoz kirish ma’lumotlarini shifrlaydi, `POST /v1/ram-lfe/programs/{program_id}/execute` so‘rovini imzolaydi va aniqlovchi kvitansiyasini tekshiradi.

Faqat ochiq sintetik ma’lumotlardan foydalaning. Taira tarmog‘idagi SoraCloud FHE vazifalari uchun ruxsat va har kim ma’lumotlarning shifrini ochishda ishlatishi mumkin bo‘lgan qat’iy belgilangan sinov kaliti kerak. Bu testlar xavfsizlik bo‘yicha yaroqlilikni tasdiqlamaydi.

**Alohida imzolangan RNS-BGV sinov topshirig‘i**

Taira tarmog‘ida ro‘yxatdan o‘tgan hisob RNS-BGV ko‘paytirish amalini va affin RAM-LFE hisoblashini `POST /v1/ram-lfe/taira/affine` orqali sinashi mumkin. Faqat ochiq sinov ma’lumotlaridan foydalaning. Tugun kirishning barcha 32 baytini ko‘radi va kvitansiya bermaydi. CLI natijani mahalliy tekshiradi.

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**Ishlab chiqarish muhitidagi cheklovlar**

Torii HKDF dasturi uchun shifrlangan kirishni qabul qilmaydi. Xavfsiz emasligi ma’lum profil bo‘yicha rad etishlar `ram_lfe_encryption_unavailable` bilan HTTP 503 qaytaradi. SDK tarkibidagi ochiq matnni mahalliy shifrlash yordamchilari ham kirish qiymatini qayta ishlashdan oldin rad etadi. Boshlang‘ich qiymatlar, shovqin parametrlari, kvitansiya rejimlari va tugun konfiguratsiyasi bu profilni yoqa olmaydi.

Siyosat, shifrmatn so‘rovi va kvitansiyaning tiplangan modellari mavjudligicha qoladi. Dekoderlar noma’lum backend nomlari va rejimlarini rad etadi. Shifrmatn so‘rovini tuzish uning xavfsizligini ham, qabul qilinishini ham isbotlamaydi. Imkoniyat mavjudligini JSON muvaffaqiyatli dekodlanganidan alohida ko‘ring.

Hisob, taxallus va komissiya homiyligini sozlash identifikator biriktirishlarisiz ham davom etishi mumkin. Ularning o‘rniga maxfiy aloqa ma’lumotlarini hech qachon ochiq taxalluslarga, tranzaksiya metama’lumotlariga yoki global holatga joylamang.

## Shifrmatn, ochilishlar va kvitansiyalar {#ciphertext-openings-and-receipts}

Bajarish javobida natija va bajarish kvitansiyasi bo‘ladi. HKDF dasturi uchun natija — mazmuni yashirin kalitli xesh materiali. BFV dasturi uchun esa u ochiq matnni ochib berish imkonisiz shifrmatndir. Shifrmatn xeshi ochiq matn xeshi emas. Aniqlovchining imzosi uning da’vosi haqiqiyligini tasdiqlaydi; u shifrlangan bajarish yoki ochiq matn natijasi to‘g‘riligini isbotlamaydi.

Identifikatorni tekshirish alohida berilgan ochilishni mustaqil mahkamlangan vakolatli hisob, imzo, dastur identifikatori, shifrmatnlar, parametr va hisoblash kaliti dayjestlari hamda amal qilish muddati bilan solishtiradi. Tarmoq, siyosat egasi, dastur va vakolatli hisob uchun ishonch tayanchlarini ishonchsiz siyosat javoblaridan mustaqil ravishda oling.

Telefon raqami da’volari uchun mahkamlangan kanoniklik vakolatining kirish kanonik E.164 shaklida ekani haqidagi tasdiqnomasi va tarmoq doirasidagi kalitli nullifikator ham kerak. Ochilishning o‘zi normallashtirishni ham, tasodifiylashtirilgan shifrmatnlar bo‘ylab noyoblikni ham isbotlamaydi. Bu tekshiruvlar xavfsiz bo‘lmagan shifrlashni tuzata olmaydi.

## Nega ishlab chiqarish muhitida shifrlash mavjud emas {#why-encryption-is-unavailable}

Diagnostika konstruksiyasida shifrmatn moduli ham, ochiq kalit xatolari ham ochiq matn moduliga bo‘linadi. Ochiq matn halqasiga keltirish ochiq kalit tenglamasidan xatoni yo‘qotadi. Imzolar va bajarilish isbotlari maxfiylikni tiklay olmaydi. Deterministik arifmetik sinov ma’lumotlari xavfsizlik dalili emas va ular bilan ilova ma’lumotlarini shifrlash mumkin emas.

## Faollashtirish talablari {#requirements-for-activation}

O‘rnini bosadigan yechimga kirish maxfiyligi va funksiya maxfiyligining aniq kafolatlari, kalit va shifrmatnni qabul qilish, shifr ochish xatti-harakati, to‘g‘rilik va shovqin chegaralari hamda dastur cheklovlari bo‘yicha ekspertizadan o‘tgan qoidalar kerak. Uning isboti interpretatorni to‘liq cheklashi hamda kirish, chiqish, dastur va ishonchli siyosat kontekstini bir-biriga bog‘lashi shart.

Faollashtirish uchun o‘zgarmagan resurs cheklovlari doirasida haqiqiy ijobiy va hujumni taqlid qiluvchi isbotlar, mustaqil kriptografik ekspertiza hamda yetkazib berilgan SDK va tugunning yaroqlilik tasdig‘i kerak. Ishlab chiquvchi API tasdiqlangan profil, xavfsiz tasodifiylik va sirlarga egalikni avtomatik tanlashi shart; ilovalar transkriptning ichki qismlari yoki shifrlashning boshlang‘ich qiymatlarini emas, balki o‘z dasturi va kirishini beradi.
