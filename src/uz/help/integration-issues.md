---
translation_locale: uz
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Integratsiya muammolarini bartaraf etish {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

[Tranzaksiyam to‘xtab qoldi](./overview.md#transaction-stuck) · [Balansim o‘zgarmadi](./overview.md#balance-unchanged) · [Taira kranidan mablag‘ olib bo‘lmadi](./overview.md#faucet-failed)

## Mijoz ulana olmayapti {#client-cannot-connect}

Mijoz konfiguratsiyasi tugunning Torii manziliga ishora qilishini tekshiring:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI tekshiruvlari uchun o‘sha faylni aniq ko‘rsating:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Tugun Docker yoki Kubernetes ichida ishlasa, mijoz jarayoni yetib bora oladigan xost yoki xizmat manzilidan foydalaning. Konteyner ichidagi `127.0.0.1` — xost mashinasi emas.

::: details Tezkor tekshiruvlar · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` dan faqat jarayon javob berayotganini aniqlash uchun foydalaning. Trafikni qabul qilish uchun `/readyz` dan foydalaning. U `Ready` yoki sababini ko‘rsatmaydigan `service_unavailable` xatosi bilan `503` javobini beradi. `503` olsangiz, `/status` ni va tugun jurnalini o‘qing.

:::

Ommaviy Taira sinovlarini imzosiz so‘nggi nuqta tekshiruvidan boshlang:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Agar bu buyruqlar `502`, TLS, DNS yoki taym-aut xatolari bilan tugasa, hisob kalitlari yoki tranzaksiya foydali yuklaridagi nosozlikni izlashdan oldin tarmoqqa ulanishni tuzating yoki ommaviy sinov tarmog‘ining so‘nggi nuqtasi ishga tushishini kuting.

**Tekshirish**

Tekshiruvlarni ilova ishlayotgan hostdan bajaring. URL manzilini tuzating, `Ready` javobini kuting va SDK orqali qayta o‘qing.

## Tranzaksiyalar rad etilmoqda {#transactions-are-rejected}

Tranzaksiya xatolarining ko‘pi identifikator yoki avtorizatsiya mos kelmasligidan kelib chiqadi:

- mijoz boshqa tarmoqning `chain` yoki `network_id` qiymatidan foydalanmoqda, masalan, siz yangi mahalliy tarmoq yaratganingizdan keyin
- hisob genezisda yoki oldingi tranzaksiya orqali ro‘yxatdan o‘tkazilmagan
- hisobda ijrochi talab qiladigan ruxsat tokeni yoki rol yo‘q
- hisob tranzaksiya komissiyasini to‘lay olmaydi
- domen ID sida `domain.dataspace` kabi ma’lumotlar makoni aniqlashtirishi yetishmaydi

[Tranzaksiyalar rad etilmoqda](./overview.md#transaction-rejected)

## So‘rovlar bo‘sh natija qaytarmoqda {#queries-return-empty-results}

So‘rov natijasining bo‘shligi har doim ham so‘rov muvaffaqiyatsiz bo‘lganini anglatmaydi. Quyidagilarni tekshiring:

- obyektni yaratishi kerak bo‘lgan tranzaksiya yakunlangan
- so‘ralgan domen, aktiv ta’rifi yoki hisob identifikatori kanonik
- sahifalash yoki filtrlar kutilgan qatorni chiqarib tashlamayapti
- mijoz boshqa mahalliy tarmoqqa emas, mo‘ljallangan tarmoqqa ulangan

Domenlarni tekshirishda eng keng so‘rovdan boshlang:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[Balansim o‘zgarmadi](./overview.md#balance-unchanged)

## Hodisa yoki blok oqimlari muddatidan oldin to‘xtamoqda {#event-or-block-streams-stop-early}

Blok va hodisa oqimi misollari Torii oqim so‘nggi nuqtalariga tayanadi. Tugun hali ham ishlayotganini tekshiring, so‘ng taym-aut bilan sinab ko‘ring:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` hodisalar hali kelayotgan bo‘lsa ham, shu vaqtdan keyin butun obunani tugatadi. `ledger blocks` uchun `CanReadAllLedgerData` ruxsatiga ega hisob kerak. Yaratilgan mahalliy tarmoq mijozida bu ruxsat bor.

[Hodisa yoki blok oqimlari muddatidan oldin to‘xtamoqda](./overview.md#event-stream)

HTTP integratsiyalarida so‘nggi nuqta yo‘llaringizni joriy [Torii so‘nggi nuqtalari ma’lumotnomasi](/uz/reference/torii-endpoints.md) bilan solishtiring.
