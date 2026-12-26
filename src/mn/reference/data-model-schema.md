---
translation_locale: mn
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Өгөгдлийн загварын схем {#data-model-schema}

Өгөгдлийн загварын схем нь Iroha-ийн гүйлгээ, лавлах хүсэлт, үйл явдал, хадгалсан төлөвт ашигладаг төрөл бүрийг жагсаана. Клиентэд төрөл үүсгэх эсвэл хоёр билдийг харьцуулахад ашиглана уу.

## Бүрэн схемийг авах {#get-the-full-schema}

Kagami өөрийн билдийн схемийг JSON хэлбэрээр бичнэ:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

`kagami`-г интеграцын зорилтот зангилаатай ижил эх кодын хувилбараас бүтээж, файлыг тайлбарлаж буй билдийнх нь хажууд хадгална уу. Репозиторт энэ хувилбарын файл [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json) нэрээр мөн бий.

Файл нь нэг JSON объект юм. Түлхүүр бүр төрлийн нэр бөгөөд утга бүр тухайн төрөл бусад төрлөөс хэрхэн бүтсэнийг тайлбарлана. Жишээ нь `Transfer` агуулсан нэрсийг олоод, нэг тодорхойлолтыг хэвлэнэ үү:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Генезис манифестын схемийг мөн бичихийн тулд `--genesis-out <FILE>`-ийг нэмнэ үү.

## Ажиллаж буй зангилааг шалгах {#check-a-running-node}

Torii хураангуйг `GET /v1/schema` дээр өгдөг. Түүнд ангилал бүрийн төрлийн тоо болон цагаан толгойн дарааллаар эхний 64 төрлийн нэр бий. Төрлийн тодорхойлолт агуулдаггүй.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Өөр тоо нь хоёр зангилаа өөр өгөгдлийн загвар ажиллуулж байгааг харуулна. Ижил тоо нь загварууд ижил гэдгийг нотлохгүй тул үүнд таарах эх кодын хувилбаруудыг ашиглана уу.

Энэ маршрут `iroha3d`-ийн анхдагч билдэд багтдаг. `schema-endpoint` Cargo боломжгүй билд `404` буцаана.

## Холбоотой лавлагаа {#related-references}

Схем нь HTTP маршрутыг биш, төрлүүдийг тайлбарладаг. Хүсэлт, хариуг [Torii API консолоос](./torii-api-console.md) үзнэ үү. Эдгээр төрлийн хоёртын хэлбэрийг [Norito](./norito.md)-оос үзнэ үү.
