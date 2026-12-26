---
translation_locale: uz
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Integratsiya muammolarini bartaraf etish {#troubleshooting-integration-issues}

Bu bo‘limda Iroha 3 integratsiyasidagi muammolarni bartaraf etish bo‘yicha maslahatlar berilgan. Siz duch kelgan muammo bu yerda tavsiflanmagan bo‘lsa, biz bilan [Telegram](https://t.me/hyperledgeriroha) orqali bog‘laning.

## Mijoz ulana olmayapti {#client-cannot-connect}

Mijoz konfiguratsiyasi tugunning Torii manziliga ishora qilishini tekshiring:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI tekshiruvlari uchun o‘sha faylni aniq ko‘rsating:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

Tugun Docker yoki Kubernetes ichida ishlasa, mijoz jarayoni yetib bora oladigan xost yoki xizmat manzilidan foydalaning. Konteyner ichidagi `127.0.0.1` — xost mashinasi emas.

Ommaviy Taira sinovlarini imzosiz so‘nggi nuqta tekshiruvidan boshlang:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Agar bu buyruqlar `502`, TLS, DNS yoki taym-aut xatolari bilan tugasa, hisob kalitlari yoki tranzaksiya foydali yuklaridagi nosozlikni izlashdan oldin tarmoqqa ulanishni tuzating yoki ommaviy sinov tarmog‘ining so‘nggi nuqtasi ishga tushishini kuting.

## Tranzaksiyalar rad etilmoqda {#transactions-are-rejected}

Tranzaksiya xatolarining ko‘pi identifikator yoki avtorizatsiya mos kelmasligidan kelib chiqadi:

- mijoz boshqa tarmoqning `chain` yoki `network_id` qiymatidan foydalanmoqda, masalan, siz yangi mahalliy tarmoq yaratganingizdan keyin
- hisob genezisda yoki oldingi tranzaksiya orqali ro‘yxatdan o‘tkazilmagan
- hisobda ijrochi talab qiladigan ruxsat tokeni yoki rol yo‘q
- hisob tranzaksiya komissiyasini to‘lay olmaydi
- domen identifikatorida ma’lumotlar makoni ko‘rsatilmagan; to‘g‘ri shakli `domain.dataspace` kabi bo‘ladi

Sinov tranzaksiyasini yuboring. Tranzaksiya yuboradigan har bir CLI buyrug‘iga `--fee-payer` kerak. Nosozlikni izlashda xatolarni o‘qish osonroq bo‘lishi uchun `--output-format text` dan foydalaning:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## So‘rovlar bo‘sh natija qaytarmoqda {#queries-return-empty-results}

So‘rov natijasining bo‘shligi har doim ham so‘rov muvaffaqiyatsiz bo‘lganini anglatmaydi. Quyidagilarni tekshiring:

- obyektni yaratishi kerak bo‘lgan tranzaksiya yakunlangan
- so‘ralgan domen, aktiv ta’rifi yoki hisob identifikatori kanonik
- sahifalash yoki filtrlar kutilgan qatorni chiqarib tashlamayapti
- mijoz boshqa mahalliy tarmoqqa emas, mo‘ljallangan tarmoqqa ulangan

Domenlarni tekshirishda eng keng so‘rovdan boshlang:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## Hodisa yoki blok oqimlari muddatidan oldin to‘xtamoqda {#event-or-block-streams-stop-early}

Blok va hodisa oqimi misollari Torii oqim so‘nggi nuqtalariga tayanadi. Tugun hali ham ishlayotganini tekshiring, so‘ng taym-aut bilan sinab ko‘ring:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` hodisalar hali kelayotgan bo‘lsa ham, shu vaqtdan keyin butun obunani tugatadi. `ledger blocks` uchun `CanReadAllLedgerData` ruxsatiga ega hisob kerak. Yaratilgan mahalliy tarmoq mijozida bu ruxsat bor.

HTTP integratsiyalarida so‘nggi nuqta yo‘llaringizni joriy [Torii so‘nggi nuqtalari ma’lumotnomasi](/uz/reference/torii-endpoints.md) bilan solishtiring.
