---
translation_locale: uz
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Tranzaksiyalarni yuborish va tekshirish {#submit-and-verify-transactions}

## Natija {#outcome}

Taira tranzaksiyasini oldindan tekshiring, aniq komissiya smetasini qabul qiling, uni imzolab yuboring, Applied yakuniyligini kuting va yakunlangan tranzaksiyani xesh bo‘yicha tekshiring.

<FlowScene name="feeQuote">

1. Mijoz imzolanmagan tranzaksiyani Torii xizmatiga yuboradi va komissiya smetasini so‘raydi.
2. Torii aniq komissiyani qaytaradi.
3. Mijoz smetani tranzaksiyaga qo‘shadi va uni imzolaydi.
4. Mijoz imzolangan tranzaksiyani bir marta yuboradi.
5. Validatorlar uni blokda yakunlaydi.
6. Mijoz `Applied` ni o‘qiguncha holatni so‘rab turadi.

</FlowScene>

## Dastlabki talablar {#prerequisites}

- [Taira tarmog‘iga ulanish](./connect-to-taira.md) sahifasida olingan, hisobiga mablag‘ kiritilgan `taira.client.toml` va `TAIRA_ACCOUNT_ID`.
- Joriy `iroha` CLI vositasi va `jq`.
- Vaqtinchalik Taira imzolovchisi. Uning kalitini yoki bu yozish buyruqlarini Minamoto tarmog‘ida qayta ishlatmang.

## Qadamlar {#steps}

### 1. So‘nggi nuqta, vakolatli hisob va komissiya balansini oldindan tekshirish {#_1-preflight-the-endpoint-authority-and-fee-balance}

Avval navbatning holat nusxasini o‘qing, so‘ngra vakolatli hisobning komissiya balansi ko‘rinishini isbotlang.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Hisob yoki komissiya balansi bo‘lmasa, to‘xtang. Vakolatli hisob to‘lay olmasa, to‘g‘ri ko‘rsatma ham komissiya bo‘yicha qabul bosqichidan o‘ta olmaydi.

### 2. Smetani olish, imzolash va bir marta yuborish {#_2-quote-sign-and-submit-once}

CLI komissiya smetasini olish uchun imzolanmagan aniq foydali yukni yuboradi, qabul qilingan to‘lov niyatini tranzaksiyaga bog‘laydi, imzolaydi va yuboradi. JSON rejimi tranzaksiya xeshi, imzolangan tranzaksiya va qabul qilingan smetani birga qaytaradi.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

Bu amaliy misolda `--no-wait` dan foydalanmang. Buyruq muvaffaqiyatli kvitansiyani yozishdan oldin tasdiqni kutadi.

### 3. Konveyerning yakuniy holatini kutish {#_3-wait-for-terminal-pipeline-state}

Muvaffaqiyatni HTTP so‘rovi qabul qilinganidan yoki navbatga olinganidan xulosa qilmang, tiplangan holat yordamchi vositasidan foydalaning. `--wait` bilan buyruq butun tarmoqdan so‘raydi va faqat tranzaksiya Applied holatida bo‘lganda muvaffaqiyatli tugaydi.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` va `Expired` — qayta urinib muvaffaqiyatga aylantirsa bo‘ladigan holatlar emas, balki yakuniy xatolar. Tranzaksiyani o‘zgartirish yoki qayta tuzishdan oldin ularning sababini qayd eting.

### 4. Saqlangan tranzaksiyani o‘qish {#_4-read-the-stored-transaction}

Konveyer holati qayta ishlash tugagan-tugamaganini bildiradi. Tranzaksiya so‘rovi esa qabul qilingan tranzaksiya xuddi shu xesh ostida saqlanganini tekshiradi.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

Eksplorer xuddi shu tranzaksiyaning faqat o‘qiladigan ikkinchi ko‘rinishini beradi. U xeshni tekshiruv summasi bilan birga, bosh harflarda yozadi: `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

O‘z ko‘rsatmalaringizni yuborish uchun ularning JSON massivini `tx stdin` buyrug‘iga uzating. CLI vositasining har qanday yozish buyrug‘iga `--emit-instructions` qo‘shilsa, u ko‘rsatmalarni yubormasdan ekranga chiqaradi, `--stdin-instructions` esa uzatilgan ko‘rsatmalarni buyruqning o‘z ko‘rsatmalari oldiga qo‘yadi. Quyidagi misol ikkita ko‘rsatmani bitta atomik tranzaksiyada yuboradi:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Holatni o‘zgartiradigan ko‘rsatmani o‘zgargan obyektga so‘rov bilan yakunlang. [Metama’lumotlar](./metadata.md), [O‘zaro almashtiriladigan aktivlar](./fungible-assets.md) va [NFT](./nfts.md) amaliy misollarida amaldan keyingi holatni o‘qish ko‘rsatilgan.

## Tekshirish {#verify}

Uchala yozuvning ham bir xil kriptografik xeshga mos kelishini va explorer `Rejected` emas, `Committed` holatini ko‘rsatishini tekshiring:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Yuborish kvitansiyasi va yakuniy holatni sinov dalili sifatida saqlang. Ularda imzolash kaliti emas, ochiq tranzaksiya ma’lumotlari bo‘ladi.

## Muammolarni bartaraf etish {#troubleshooting}

- HTTP `202` yoki navbatga qo‘yilganlik holati faqat tranzaksiya qabul qilinganini isbotlaydi. Applied, Rejected, Expired yoki belgilangan taym-autgacha tiplangan holatni so‘rab turing.
- Xesh qaytarilgandan keyin yuborish taym-aut bilan tugasa, boshqa tranzaksiya tuzishdan oldin shu xeshni so‘rang. Tekshirmasdan qayta yuborish yangi smetasi olingan va yangi imzolangan foydali yuk yaratadi.
- Ikki marta yuborilmasligi shart bo‘lgan to‘lovni `tx prepare --journal <DIR> < instructions.json` bilan imzolang, so‘ngra `tx submit --journal <DIR>` bilan yuboring. Uzilishdan keyin `tx resume` o‘sha imzolangan tranzaksiyani kuzatadi va hech qachon yangisini yubormaydi.
- Komissiya smetasi imzolashdan oldin rad etilishi mumkin. `--fee-payer authority` parametrini, vakolatli hisobning XOR balansini va tarmoq identifikatorini tekshiring.
- `Rejected` odatda ko‘rsatma tekshiruvi, ruxsatlar, komissiyalar yoki eskirgan holat bilan bog‘liq muammoni bildiradi. Bu muvaffaqiyatsiz bajarilishning yakunlangan dalili bo‘lib, uni aloqa darajasidagi qayta urinish deb talqin qilish mumkin emas.
- Applied holatidan so‘ng darhol eksplorerdan `404` kelsa, siz murojaat qilgan tugun bir blok orqada bo‘lishi mumkin. O‘qishni takrorlang; tranzaksiyani qayta yubormang.
- Imtiyozli ko‘rsatma yaratilgan mahalliy tarmoqda ishlab, Taira uni rad etsa, Taira tarmog‘ida aynan kerakli ruxsatni yoki boshqaruv tomonidan nomlar fazosi biriktirilishini so‘rang. Mahalliy natija ommaviy tarmoqda vakolat bermaydi.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi tranzaksiya yuborish va komissiya smetasi implementatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Qat’iy belgilangan kommitdagi tranzaksiyani tasdiqlash implementatsiyasi va testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Tranzaksiyalar](/uz/blockchain/transactions.md)
- [CLI qo‘llanmasi](/uz/get-started/operate-iroha-via-cli.md)
- [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md)
