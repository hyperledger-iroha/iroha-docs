---
translation_locale: hy
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Տվյալների մոդելի սխեմա {#data-model-schema}

Տվյալների մոդելի սխեման թվարկում է բոլոր տիպերը, որոնք Iroha-ն օգտագործում է գործարքներում, հարցումներում, իրադարձություններում և պահվող վիճակում։ Օգտագործեք այն՝ կլիենտի համար տիպեր գեներացնելու կամ երկու կառուցվածք համեմատելու համար։

## Ամբողջական սխեմայի ստացում {#get-the-full-schema}

Kagami-ն իր սեփական կառուցվածքի սխեման գրում է որպես JSON՝

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami`-ն կառուցեք սկզբնական կոդի նույն վերանայումից, ինչ այն հանգույցը, որի համար նախատեսված է ձեր ինտեգրացիան, և ֆայլը պահեք իր նկարագրած կառուցվածքի կողքին։ Պահոցը պարունակում է նաև այս վերանայման ֆայլը՝ [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json)։

Ֆայլը մեկ JSON օբյեկտ է։ Յուրաքանչյուր բանալի տիպի անուն է, իսկ յուրաքանչյուր արժեք նկարագրում է, թե ինչպես է տիպը կազմված այլ տիպերից։ Օրինակ՝ գտեք `Transfer` պարունակող անունները, ապա տպեք մեկ սահմանում՝

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Գենեզիսի մանիֆեստի սխեման նույնպես գրելու համար ավելացրեք `--genesis-out <FILE>`։

## Աշխատող հանգույցի ստուգում {#check-a-running-node}

Torii-ն ամփոփումը տրամադրում է `GET /v1/schema`-ով։ Այն պարունակում է յուրաքանչյուր տեսակի տիպերի քանակը և այբբենական կարգով առաջին 64 տիպերի անունները։ Տիպերի սահմանումներ այն չի պարունակում։

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Տարբեր քանակները ցույց են տալիս, որ երկու հանգույց աշխատում են տվյալների տարբեր մոդելներով։ Հավասար քանակները չեն ապացուցում, որ մոդելները նույնն են, ուստի դրա համար օգտագործեք սկզբնական կոդի համընկնող վերանայումներ։

Երթուղին `iroha3d`-ի լռելյայն կառուցվածքի մաս է։ Առանց Cargo-ի `schema-endpoint` հնարավորության կառուցվածքը վերադարձնում է `404`։

## Հարակից տեղեկատու նյութեր {#related-references}

Սխեման նկարագրում է տիպերը, ոչ թե HTTP երթուղիները։ Հարցումների և պատասխանների համար օգտագործեք [Torii API-ի վահանակը](./torii-api-console.md)։ Այս տիպերի երկուական ձևի մասին տե՛ս [Norito](./norito.md)։
