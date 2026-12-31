---
translation_locale: uz
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Muammolarni bartaraf etish {#troubleshooting}

Bitta tarmoqning URL manzili va mijoz konfiguratsiyasidan foydalaning. `<…>` ichidagi qiymatlarni almashtiring.

[Mening to'lovim keldimi?](/uz/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3 ni ishga tushirish](/uz/get-started/launch-iroha.md) · [Amaliy yo‘riqnomalar](/uz/guide/best-practices/operations.md#runbooks) · [Yordam olish](./index.md#community)

<DiagnosticGuide />

## Tranzaksiyam to‘xtab qoldi {#transaction-stuck}

Xesh qaytarilgandan keyin yuborish taym-aut bilan tugasa, boshqa tranzaksiya tuzishdan oldin shu xeshni so‘rang. Tekshirmasdan qayta yuborish yangi smetasi olingan va yangi imzolangan foydali yuk yaratadi.

::: details Tezkor tekshiruvlar · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

Oxirgi buyruq faqat tranzaksiya yakuniy `Applied` holatiga yetgandan keyin muvaffaqiyatli tugaydi. Xeshni sinov dalillari bilan birga saqlang; maxfiy kalitni yoki to‘liq mijoz konfiguratsiyasini hech qachon u bilan birga saqlamang.

:::

HTTP `202` yoki navbatga qo‘yilganlik holati faqat tranzaksiya qabul qilinganini isbotlaydi. Applied, Rejected, Expired yoki belgilangan taym-autgacha tiplangan holatni so‘rab turing.

[Tranzaksiyalarni yuborish va tekshirish](/uz/cookbook/submit-and-verify-transactions.md#verify)

## Tranzaksiyalar rad etilmoqda {#transaction-rejected}

`Rejected` amal bajarilmaganini bildiradi. Ko‘rsatmani, ruxsatlarni, komissiya to‘lash usulini yoki ko‘rsatma bog‘liq bo‘lgan holatni o‘zgartirishdan oldin rad etish sababini o‘qing.

::: details Tezkor tekshiruvlar · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Komissiya smetasi imzolashdan oldin rad etilishi mumkin. `--fee-payer authority` parametrini, vakolatli hisobning XOR balansini va tarmoq identifikatorini tekshiring.

:::

**Tekshirish**

Ko‘rsatilgan sababni bartaraf eting. Yangi urinishga ruxsat berilsa, yangi xesh orqali `Applied` holatini tekshiring.

[Tranzaksiyalar rad etilmoqda](./integration-issues.md#transactions-are-rejected)

## Balansim o‘zgarmadi {#balance-unchanged}

Tarmoq, oluvchi va aktivni tekshiring. `Applied` holatidan keyin balansni kutilgan miqdor bilan solishtiring. Misolda XOR balansi o‘qiladi.

::: details Tezkor tekshiruvlar · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied holatidan so‘ng darhol eksplorerdan `404` kelsa, siz murojaat qilgan tugun bir blok orqada bo‘lishi mumkin. O‘qishni takrorlang; tranzaksiyani qayta yubormang.

[So‘rovlar bo‘sh natija qaytarmoqda](./integration-issues.md#queries-return-empty-results)

## SDK ulana olmayapti {#sdk-connection}

Tekshiruvlarni ilova ishlayotgan hostdan bajaring. URL manzilini tuzating, `Ready` javobini kuting va SDK orqali qayta o‘qing.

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

Tugun Docker yoki Kubernetes ichida ishlasa, mijoz jarayoni yetib bora oladigan xost yoki xizmat manzilidan foydalaning. Konteyner ichidagi `127.0.0.1` — xost mashinasi emas.

[Mijoz ulana olmayapti](./integration-issues.md#client-cannot-connect)

## Taira kranidan mablag‘ olib bo‘lmadi {#faucet-failed}

Krandan qaytgan `account_faucet_disabled` kodli `503` bu joylashtirishda kran yo‘qligini bildiradi. `502` yoki taym-aut bo‘lsa, xizmat tiklanishini kuting. `submit` uzilib qolgan bo‘lsa, yangi so‘rov tayyorlashdan oldin mavjud so‘rovni `taira account faucet resume --journal ./taira-faucet-journal` buyrug‘i bilan davom ettiring.

::: details Tezkor tekshiruvlar · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

Qoidalarda emitent, aktiv va miqdor ko‘rsatiladi. `prepare` va `submit` buyruqlarini bajargach, so‘ralgan miqdor balansda aks etganini tekshiring.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Sinov tarmog‘i XOR mablag‘ini olish](/uz/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Hodisa yoki blok oqimlari muddatidan oldin to‘xtamoqda {#event-stream}

`stream_error` hodisasi server kechikishni yoki oqimni tugatadigan boshqa holatni aniqlaganini bildiradi. Torii bu hodisani bir marta yuboradi va oqimni yopadi.

::: details Tezkor tekshiruvlar · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Hodisalar oqimini so‘rang, xato javoblari uchun zaxira variant sifatida JSON ko‘rsating. Bunda curl buferlashini o‘chiring. Buyruq 15 soniyadan keyin tugaydi; sokin paytda faqat faollik izohlari kelishi normal holat.

:::

`Last-Event-ID` yubormang. Torii xizmatining SSE so‘nggi nuqtasi — qayta o‘qish jurnali emas, balki obunachilarga jonli tarqatiladigan oqim; u qayta o‘qish so‘rovlarini rad etadi.

Yangi oqim oching va bo‘shliqni to‘ldirish uchun reyestrning joriy holatini so‘rang. Keyingi hodisani o‘sha obyektni bevosita o‘qish natijasi bilan solishtiring.

[Hodisalar oqimini o‘qish](/uz/cookbook/stream-events.md#verify)

## Tugunim blok yaratmayapti {#no-blocks}

`blocks` — reyestr balandligi, `peers` ulangan tugunlar sonini, `queue_size` esa kutayotgan tranzaksiyalar sonini ko‘rsatadi. Validatorlar bo‘sh blok yaratmaydi, shuning uchun bo‘sh turgan tarmoqda balandlikning o‘zgarmasligi normal holat.

::: details Tezkor tekshiruvlar · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Navbatda ish bo‘lsa-yu, balandlik hamma joyda o‘sishdan to‘xtasa, kvorumni tekshiring va aloqani tiklang. Bloklar tasdiqlanishi qayta boshlanmasa, navbatchi guruhga xabar bering.

[To‘xtagan konsensus](/uz/guide/best-practices/operations.md#stalled-consensus) · [Navbatning to‘lib qolishi](/uz/guide/best-practices/operations.md#queue-saturation) · [Yangi tarmoq bloklar yaratmayapti](./deployment-issues.md#new-network-creates-no-blocks)

## Kalitlarni tekshirish {#check-the-keys}

`iroha3d --config <file> --check-config` `public_key` ga mos kelmaydigan maxfiy kalit haqida xabar beradi.

::: details Tezkor tekshiruvlar · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Aniqlangan konfiguratsiya va mavjud genezis materialini tekshiradi, so‘ngra tarmoq soketlarini ochmasdan ishni tugatadi. Konfiguratsiya va genezis yaroqli bo‘lsa, fon xizmati `Ready` yozuvini chiqaradi; konfiguratsiya yaroqli bo‘lib, genezis bloki mahalliy ravishda mavjud bo‘lmasa, `Pending` yozuvini chiqaradi. Haqiqiy ishga tushirishdagi kabi, yetishmayotgan SoraNet transport yoki oqim identifikatsiyasi avval yaratiladi.

:::

- [`public_key`](/uz/reference/peer-config/params.md#param-public-key) va tugunning `secrets/validator.key` faylidagi kalit
- [`trusted_peers`](/uz/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/uz/reference/peer-config/params.md#param-trusted-peers-pop); unda har bir validator uchun kalitga egalik isboti bo‘lishi shart

[Konfiguratsiya muammolarini bartaraf etish](./configuration-issues.md)
