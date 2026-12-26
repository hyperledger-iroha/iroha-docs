---
translation_locale: uz
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ma’lumotlar modeli sxemasi {#data-model-schema}

Ma’lumotlar modeli sxemasida Iroha tranzaksiyalar, so‘rovlar, hodisalar va saqlangan holatda ishlatadigan har bir tur sanab o‘tiladi. Undan mijoz uchun turlarni yaratish yoki ikki yig‘mani solishtirishda foydalaning.

## To‘liq sxemani olish {#get-the-full-schema}

Kagami o‘z yig‘masining sxemasini JSON ko‘rinishida yozadi:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami` ni integratsiyangiz mo‘ljallangan tugun bilan bir xil manba kodi reviziyasidan yig‘ing va faylni u tavsiflaydigan yig‘ma yonida saqlang. Repozitoriyda shu reviziya uchun fayl ham bor: [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json).

Fayl bitta JSON obyektidan iborat. Har bir kalit — tur nomi, har bir qiymat esa shu tur boshqa turlardan qanday tuzilganini tavsiflaydi. Masalan, `Transfer` so‘zi bor nomlarni toping, so‘ngra bitta ta’rifni ekranga chiqaring:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Genezis manifesti sxemasini ham yozish uchun `--genesis-out <FILE>` ni qo‘shing.

## Ishlayotgan tugunni tekshirish {#check-a-running-node}

Torii `GET /v1/schema` manzilida qisqacha ma’lumot beradi. Unda har bir xildagi turlar soni va alifbo tartibidagi dastlabki 64 ta tur nomi bor. Tur ta’riflari unda yo‘q.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Sonlarning farqi ikki tugun turli ma’lumotlar modellarida ishlayotganini ko‘rsatadi. Sonlarning tengligi modellar bir xil ekanini isbotlamaydi, buning uchun manba kodi reviziyalari bir xil bo‘lishini ta’minlang.

Bu marshrut standart `iroha3d` yig‘masining bir qismidir. `schema-endpoint` Cargo funksiyasisiz yig‘ilgan dastur `404` qaytaradi.

## Tegishli ma’lumotnomalar {#related-references}

Sxema HTTP marshrutlarini emas, turlarni tavsiflaydi. So‘rovlar va javoblar uchun [Torii API konsoli](./torii-api-console.md) sahifasidan foydalaning. Bu turlarning ikkilik shakli uchun [Norito](./norito.md) sahifasiga qarang.
