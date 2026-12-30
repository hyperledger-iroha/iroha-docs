---
translation_locale: mn
translation_source: /blockchain/domains.md
translation_source_hash: 8605a98701c7741baca2853dcf8c60075fa66e8d97cbd3c9a3e49bfc055f169f
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Домэйнууд {#domains}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Доменууд нь `World`-д бүртгэгдсэн нэрлэсэн нэрийн сангууд юм. Одоогийн Iroha 3 өгөгдлийн загварт домен нь түүний эцэг өгөгдлийн сангаар тодорхойлогддог тул ганц протоколын стандарт танигч нь:

```text
domain.dataspace
```

Жишээлбэл, `payments.universal` нь `universal` өгөгдлийн сангийн доторх `payments` домэйныг нэрлэдэг.

Нэг өгөгдлийн орон зайд хоёр банк тус тусдаа домэйн эзэмшиж болно. Салбарууд ч мөн адил өөрийн домэйнтэй байж болно. Хамтарсан урамшууллын хөтөлбөрийн домэйныг нэг дансанд хариуцуулж болно. Хоч нэр бүр аль дансыг зааж байгааг тусад нь тодорхойлоорой. Зөвхөн дотоод нэр нь таарч байгаагаар нэг данс мөн гэж үзэх боломжгүй.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Бүтэц {#structure}

Бүртгэлтэй `Domain` нь дараах зүйлийг агуулна:

- `id`: өгөгдлийн сангийн шаардлагатай `DomainId`
- `logo`: домайн логоны хувьд сонголтоор `SoraFS` URI
- `metadata`: дурын түлхүүр-утга metadata
- `owned_by`: домэйнийг эзэмшдэг данс, ихэвчлэн үүнийг бүртгэсэн данс

Салбар үүсгэхэд ашигласан bootstrap ачаа нь `NewDomain` юм. Үүнд `id`, сонголтын `logo`, ба анхны `metadata` агуулагдана. Програмын гүйцэтгэх орчин `owned_by`-г эрх олгогчийн үндсэнээс бөглөж өгдөг. Энгийн хэрэглэгчид энэ ачааг шууд илгээдэггүй.

## Бүртгэл {#registration}

Энгийн домайн үүсгэх нь тунхагласан alias тохиргооны урсгалыг ашигладаг. Энэ нь SNS түрээс, эзэмшигчийн чадварууд, төлбөр-үнэ баталгаажуулах хамгаалалт, домайн мөрийг нэг атомын `EnsureAlias` гүйлгээнд хадгална. `Register::Domain` нь үүсгэн байгуулах/эхлэх нүүр тал хэвээр байна, мөн `ledger domain` тушаал нь `register` дэд тушаалгүй байна.

Нууцгүй `AliasSetupPlanRequestV1` зорилгыг SDK эсвэл нэвтрэх үйлчилгээтэй үүсгэж, дараа нь CLI-д үүнийг амьд төлөвт төлөвлүүлж, яг тэр төлөвлөгөөг илгээ:

```bash
iroha --config ./defaults/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml ledger domain list all
```

Зорилго нь `payments.universal`, түүний тоон датаспейс, каноник I105 эзэмшигч, түрээс авах хугацаа болон одоогийн бодлого/төлбөрийн үнийн хамгаалалтыг тодорхойлно. Төлөвлөгчийн төгсгөлийн цэг нь `POST /v1/aliases/setup/plan`; буцаасан төлөвлөгөө нь тухайн сүлжээ, эрх бүхий этгээд, төлөв болон эцсийн хугацаатай холбогдоно. Домэйн устгахад [`Unregister`](/mn/blockchain/instructions.md#un-register)-ийг хэвээр ашиглана.

Домэйнийг үүсгэх эсвэл устгах нь холбогдох домэйн удирдлагын зөвшөөрлийг шаардана. идэвхтэй програм хангамжийн гүйцэтгэлийн орчны баталгаажуулагч. Домэйн мета өгөгдлийг шинэчилж болно [`SetKeyValue` болон `RemoveKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) зөвшөөрлийн үндэслэл нь тухайн домайныг өөрчлөх эрхтэй байх үед.

## Энэ урсгалыг Taira-д ажиллуулна уу {#try-it-on-taira}

Одоогоор олон нийтэд үзэгдэх Taira тест сүлжээнд байгаа домэйнуудыг жагсаана уу:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Нийтийн цаазын гүйцэтгэлийн замын каталогыг мэдээллийн сангийн тодоор буцааж зурагла:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Апп нь домэйн байгаа эсэхийг шалгах шаардлагатай үед эхний командыг ашиглана. Датaспэйс нь олон нийтийнх, хязгаарлагдсан эсвэл гол гүйцэтгэлийн зурваснаас хоцорч буй эсэхийг баталгаажуулах шаардлагатай үед гүйцэтгэлийн зурвасны каталогийг ашиглана.

Домэйн тохируулах нь төлбөртэй бичих үйлдэл. Taira дээр туршихаасаа өмнө [Taira-аас testnet XOR авах](/mn/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) хэсгийн faucet туслахыг `taira_faucet_claim.py` нэрээр хадгалж, нийтийн faucet-аар гарын үсэг зурагчийг санхүүжүүлээд төлбөрийн мета өгөгдлийг хавсаргана:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"
printf '{"gas_asset_id":"%s"}\n' "$TAIRA_FEE_ASSET" > taira.tx-metadata.json

iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml \
  --metadata ./taira.tx-metadata.json \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Давтагдсан тестнетийн гүйлтэнд зориулж өвөрмөц домэйн нэрийн төлөвлөгөөг бий болгож, Taira-ын одоогийн бодлого болон төлбөрийн активын төлбөрийн үнэлгээний баталгааг ашигла. Орон нутгийн сүлжээ эсвэл Minamoto-д зориулан гаргасан төлөвлөгөөг дахин ашиглаж болохгүй.

## Бусад нэгжүүдтэй харилцаа {#relationship-to-other-entities}

Домэйнүүд блокчэйн бүртгэлийн объектуудыг группчилж, домэйнд хамаарах өгөгдлийн нэрийн орон зайг өгдөг. Хөрөнгийн тодорхойлолтууд домэйн-эрүүл баталгаатай танигчуудыг ашигладаг бөгөөд асуулгууд домэйнүүдийг жагсааж болно эсвэл доменд хамаарах объектуудыг олно. Бүртгэлүүд өөрөө өнөөдрийн өгөгдлийн загвар дээр доментай биш боловч бүртгэлүүд домен эзэмшиж, доменд тодорхойлолттой активуудыг хадгалах боломжтой.

Мөн үзэх:

- [Дэлхий](/mn/blockchain/world.md)
- [Хөрөнгө](/mn/blockchain/assets.md)
- [Метадата](/mn/blockchain/metadata.md)
- [Нэрлэх дүрэм](/mn/reference/naming.md)
