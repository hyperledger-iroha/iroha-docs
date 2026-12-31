---
translation_locale: uz
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex+claude-opus-5-5
---

# Taira tarmog‘iga ulanish {#connect-to-taira}

## Natija {#outcome}

Taira tarmog‘iga ulanish mumkinligini tasdiqlang, mahalliy mijoz konfiguratsiyasidan kanonik I105 hisob identifikatorini hosil qiling, imzolovchiga sinov tarmog‘i XOR mablag‘ini kiriting va komissiya smetasi olingan bitta sinov tranzaksiyasini yuboring. Bu amaliy misol Minamoto tarmog‘iga hech qachon yozish so‘rovini yubormaydi.

## Dastlabki talablar {#prerequisites}

- `curl`, `jq` hamda [Iroha 3 ni o‘rnatish](/uz/get-started/install-iroha.md) sahifasidagi `iroha` va `kagami` bajariladigan fayllari.
- Taira zanjiri, tarmoq identifikatori, so‘nggi nuqtasi, hisob profili va alohida sinov tarmog‘i kaliti bilan yaratilgan `taira.client.toml`. [Taira mijoz konfiguratsiyasini yaratish](/uz/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) bo‘limiga amal qiling hamda fayl va uning kalitini versiyalarni boshqarish tizimidan tashqarida saqlang.

## Qadamlar {#steps}

### 1. Jarayon ishlashini tayyorlikdan ajratish {#_1-separate-liveness-from-readiness}

`/livez` va `/readyz` — oddiy matnli tekshiruvlar, `/status` esa JSON qaytaradi. Ishlayotgan tugun hali konsensusda qatnasha olmasa, `/readyz` uchun qonuniy ravishda `503` qaytarishi mumkin.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez` dan faqat jarayon javob berayotganini aniqlash uchun foydalaning. Trafikni qabul qilish uchun `/readyz` dan foydalaning. Uning `503` javobi to‘siq tafsilotlarisiz `service_unavailable` xato konvertidir, shuning uchun uni uzilish deb baholashdan oldin quyidagi diagnostikani ishga tushiring.

### 2. Ommaviy diagnostikani ishga tushirish {#_2-run-the-public-diagnostics}

Bu tekshiruv faqat o‘qiydi va imzolovchi konfiguratsiyasini yuklamaydi:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Diagnostika jiddiy DNS, TLS, zanjir yoki so‘nggi nuqta xatosini ko‘rsatsa, yozish amaliga o‘tmang. Ommaviy navbatning to‘lib qolishi vaqtinchalik holat; kuting va cheklangan siyosat bilan qayta urining.

### 3. Maxfiy kalitni ekranga chiqarmasdan Taira hisob identifikatorini hosil qilish {#_3-derive-the-taira-account-id-without-printing-a-secret}

Konfiguratsiyadan faqat ochiq kalitni o‘qing, so‘ngra uni Taira I105 profili bilan kodlang. Hisob identifikatorida domen bo‘lmaydi.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

Natija — domensiz kanonik I105 manzili. `wallet@payments.universal` kabi nomlar taxallus bo‘lib, qat’iy hisob maydonlarida ishlatishdan oldin ularning kanonik identifikatorini aniqlash shart.

### 4. Sinov tarmog‘i XOR mablag‘ini olish {#_4-claim-testnet-xor}

Taira komissiyalarni XOR (`xor#universal`) bilan oladi. Kran siyosatini o‘qing, imzolangan so‘rovni tayyorlang va uni yuboring. Hisobingiz mavjud bo‘lmasa, kran uni yaratadi va so‘rov komissiyalarini to‘laydi.

Kran siyosati joriy to‘lov aktivi ta’rifini ko‘rsatadi. Boshqa tarmoq yoki eski ishga tushirishdan ID ko‘chirish o‘rniga, uning Base58 ID-sini saqlang. Siyosat imzolanmagan, faqat parametrlarni aniqlash uchun beriladigan ma’lumotdir, shuning uchun avtomatlashtirish har bir javobga ishonish o‘rniga o‘zi kutgan emitent, aktiv ta’rifi va miqdorni qat’iy belgilab qo‘yishi kerak.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` kranning ish isboti (proof-of-work) masalasini yechadi va imzolangan so‘rovni yangi katalogga saqlaydi. `submit` uni yuboradi va natijani kutadi. Keyin balansni o‘qing:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create`, undan keyin esa `musubi wallet fund` xuddi shu ishni ikki buyruqda, Musubi boshqaradigan kalit bilan bajaradi.

## Tekshirish {#verify}

Jurnalga yozish ko‘rsatmasini yuboring, JSON kvitansiyasini saqlang va Applied yakuniyligini kuting. Aniq ko‘rsatilgan `--fee-payer authority` tanlovi siz imzolaydigan ma’lumotning bir qismidir, CLI esa imzolashdan oldin aniq komissiya smetasini oladi. `--no-wait` ko‘rsatilmasa, yuborish tasdiqni kutadi; holatni alohida o‘qish konveyerning yakuniy holatini isbotlaydi.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

Oxirgi buyruq faqat tranzaksiya yakuniy `Applied` holatiga yetgandan keyin muvaffaqiyatli tugaydi. Xeshni sinov dalillari bilan birga saqlang; maxfiy kalitni yoki to‘liq mijoz konfiguratsiyasini hech qachon u bilan birga saqlamang.

## Muammolarni bartaraf etish {#troubleshooting}

- Faqat JSON so‘ralganda `/livez`, `/health` va `/readyz` `406` qaytaradi, chunki ular `text/plain` formatida javob beradi. Yuqorida ko‘rsatilgan `Accept` sarlavhalarini yuboring.
- `/livez` va `/status` ishlayotgan bo‘lsa ham, `/readyz` `503` qaytarishi mumkin. Tugunni kuting; kalitlarni qayta yaratish uning tayyorligini o‘zgartirmaydi.
- `submit` paytidagi kranning `502` javobi yoki vaqt tugashi da’vo natijasini noma’lum qoldiradi: yangi da’vo tayyorlash o‘rniga ayni sozlama va jurnal bilan `taira account faucet resume` ni ishga tushiring. Eskirgan ish isboti tayanchi `prepare` ni muvaffaqiyatsiz qiladi; yangi jurnal katalogida qaytadan tayyorlang.
- Tarmoq identifikatori xatosi Taira qayta boshlanganini yoki konfiguratsiya boshqa tarmoqqa tegishli ekanini bildiradi. `network_id` ni operator e’lon qilgan qiymat bilan solishtiring.
- I105 prefiksi xatosi ochiq kalit noto‘g‘ri profil bilan kodlanganini anglatadi. `iroha tools address convert --profile taira` buyrug‘ini qayta ishga tushiring.
- To‘lov narxining rad etilishi odatda vakolat hisobi moliyalashtirilmaganini yoki sozlangan `network_id` Taira-niki emasligini anglatadi. `--fee-payer` ning yo‘qligi yoki `--metadata` dagi `gas_asset_id` kabi to‘lov kaliti narx olinishidan oldin mahalliy darajada xato beradi.
- Bu sinov muvaffaqiyatli o‘tgandan keyin ham ro‘yxatdan o‘tkazish, zarb qilish yoki nomlar fazosini boshqarish rad etilishi mumkin. Bu amallar alohida ruxsatlarni talab qiladi; Taira tarmog‘ida ruxsat berilmagan bo‘lsa, ularni yaratilgan mahalliy tarmoqda mashq qiling.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- Mahkamlangan commitdagi [Taira CLI diagnostikasi va nazorat tranzaksiyasi manbasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) hamda [kran buyruqlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs)
- [Qat’iy belgilangan kommitdagi komissiyani aniq tanlash va CLI orqali yuborish manba kodi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira hisobi va kran qo‘llanmasi](/uz/get-started/sora-nexus-dataspaces.md)
- [Mijoz konfiguratsiyasi](/uz/guide/configure/client-configuration.md)
- [Tranzaksiyalar](/uz/blockchain/transactions.md)
