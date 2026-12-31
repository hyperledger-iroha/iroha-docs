---
translation_locale: az
translation_source: /reference/data-model-schema.md
translation_source_hash: 7e6cebdb3dd69b2b5f62ef847fdbd75931da02241cc8a971f816c430086d69f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Məlumat modelinin sxemi {#data-model-schema}

Məlumat modelinin sxemi Iroha-nın tranzaksiyalarda, sorğularda, hadisələrdə və saxlanılan vəziyyətdə istifadə etdiyi bütün tipləri sadalayır. Ondan müştəri üçün tiplər yaratmaq və ya iki yığmanı müqayisə etmək üçün istifadə edin.

## Tam sxemin alınması {#get-the-full-schema}

Kagami öz yığmasının sxemini JSON kimi yazır:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami` alətini inteqrasiyanızın hədəflədiyi qovşaqla eyni mənbə reviziyasından yığın və faylı təsvir etdiyi yığmanın yanında saxlayın. Repozitoriyada bu reviziya üçün həmin fayl [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/references/schema.json) kimi də var.

Fayl bir JSON obyektidir. Hər açar tipin adıdır, hər dəyər isə tipin digər tiplərdən necə qurulduğunu təsvir edir. Məsələn, `Transfer` olan adları tapın, sonra bir tərifi ekrana çıxarın:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Genezis manifestinin sxemini də yazmaq üçün `--genesis-out <FILE>` əlavə edin.

## İşləyən qovşağın yoxlanması {#check-a-running-node}

Torii `GET /v1/schema` marşrutunda xülasə təqdim edir. Orada hər növ üzrə tiplərin sayı və əlifba sırası ilə ilk 64 tip adı var. Tip tərifləri orada yoxdur.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Fərqli saylar iki qovşağın fərqli məlumat modelləri işlətdiyini göstərir. Bərabər saylar modellərin eyni olduğunu sübut etmir, ona görə də bunun üçün eyni mənbə reviziyalarından istifadə edin.

Bu marşrut standart `iroha3d` yığmasına daxildir. `schema-endpoint` Cargo xüsusiyyəti olmayan yığma `404` qaytarır.

## Əlaqəli istinadlar {#related-references}

Sxem HTTP marşrutlarını deyil, tipləri təsvir edir. Sorğular və cavablar üçün [Torii API konsolundan](./torii-api-console.md) istifadə edin. Bu tiplərin ikili forması üçün [Norito](./norito.md) səhifəsinə baxın.
