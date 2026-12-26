---
translation_locale: mn
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Домэйн {#domains}

Домэйн бол `World`-д бүртгэгдсэн нэртэй нэрийн орон зай юм. Домэйныг эх өгөгдлийн орон зайгаар нь тодотгодог тул каноник танигч нь:

```text
domain.dataspace
```

Жишээ нь, `payments.universal` нь `universal` өгөгдлийн орон зай доторх `payments` домэйныг нэрлэнэ.

## Бүтэц {#structure}

Бүртгэгдсэн `Domain` дараахыг агуулна:

- `id`: өгөгдлийн орон зайгаар тодотгосон `DomainId`
- `logo`: домэйны логоны заавал биш `SoraFS` URI
- `metadata`: дурын түлхүүр-утга метадата
- `owned_by`: домэйныг эзэмшдэг данс, ихэвчлэн түүнийг бүртгэсэн данс

Домэйныг анх бий болгоход ашигладаг агуулга нь `NewDomain` юм. Энэ нь `id`, заавал биш `logo`, анхны `metadata`-г агуулна. Рантайм `owned_by`-ыг эрх бүхий данснаас бөглөнө. Энгийн клиентүүд энэ агуулгыг шууд илгээдэггүй.

## Бүртгэл {#registration}

Энгийн домэйн үүсгэхэд декларатив алиас тохируулах урсгалыг ашигладаг. Энэ нь SNS түрээс, эзэмшигчийн эрхүүд, урьдчилсан тооцооллын хамгаалалт, домэйны бичлэгийг нэг атомар `EnsureAlias` гүйлгээнд байлгана. `Register::Domain` зөвхөн генезис блокт ажилладаг бөгөөд `ledger domain` командад `register` дэд команд байхгүй.

SDK эсвэл анхны бүртгэлийн үйлчилгээгээр нууц утгагүй `AliasSetupPlanRequestV1` зорилгын тодорхойлолт үүсгээд, CLI-аар түүнийг одоогийн төлөв дээр төлөвлүүлж, яг тэр төлөвлөгөөг илгээлгэнэ үү:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

Зорилгын тодорхойлолт `payments.universal`, түүний тоон өгөгдлийн орон зай, каноник I105 эзэмшигч, түрээс авах хугацаа, одоогийн бодлого/төлбөрийн урьдчилсан тооцооллын хамгаалалтыг заана. Төлөвлөгчийн төгсгөлийн цэг нь `POST /v1/aliases/setup/plan`; буцаасан төлөвлөгөө сүлжээ, эрх бүхий данс, төлөв, эцсийн хугацаатай холбогдсон байна. Домэйн хасахад [`Unregister`](/mn/blockchain/instructions.md#un-register)-ийг ашигласан хэвээр.

Домэйны эзэмшигч домэйныг хасах, өөр дансанд шилжүүлэх, дотор нь хөрөнгийн тодорхойлолт болон NFT бүртгэх боломжтой. Бусад дансанд `CanUnregisterDomain` зэрэг [зөвшөөрлийн токен](/mn/reference/permissions.md) шаардлагатай. Домэйны метадатаг эзэмшигч эсвэл `CanModifyDomainMetadata`-тай данс [`SetKeyValue` ба `RemoveKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue)-ээр шинэчилж болно.

## Taira дээр туршиж үзэх {#try-it-on-taira}

Taira-ийн нийтийн туршилтын сүлжээнд одоо харагдаж буй домэйнуудыг жагсаах:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Нийтийн эгнээний каталогийг өгөгдлийн орон зайн алиастай буцаан харгалзуулах:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Аппликейшн домэйн байгаа эсэхийг шалгах шаардлагатай үед эхний командыг ашиглана уу. Өгөгдлийн орон зай нийтэд нээлттэй, хязгаарлалттай, эсвэл үндсэн эгнээнээс хоцорч байгаа эсэхийг нягтлах бол эгнээний каталогийг ашиглана уу.

Домэйн тохируулах нь хураамж төлдөг бичих үйлдэл юм. Taira дээр туршихаас өмнө [Taira дээр туршилтын XOR авах](/mn/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) хэсэгт тайлбарласны дагуу гарын үсэг зурагчийг токен түгээгчээр санхүүжүүлнэ үү:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Туршилтын сүлжээнд давтан ажиллуулах бүрд давтагдашгүй домэйны нэрд зориулж зорилгын тодорхойлолт бүтээж, Taira-ийн одоогийн бодлого болон хураамжийн хөрөнгийн урьдчилсан тооцооллын хамгаалалтын нөхцөлийг ашиглана уу. Дотоод сүлжээ эсвэл Minamoto-д зориулж гаргасан төлөвлөгөөг дахин бүү ашигла.

## Бусад объекттой хамаарах нь {#relationship-to-other-entities}

Домэйнууд бүртгэлийн объектуудыг бүлэглэж, домэйны хүрээний өгөгдөлд нэрийн орон зай өгдөг. Хөрөнгийн тодорхойлолт домэйнд хамаарч болно, NFT болон RWA танигчид домэйн агуулагддаг, лавлах хүсэлтүүд домэйнуудыг жагсаах эсвэл домэйны хүрээний объектуудыг олж чадна. Дансны танигчид домэйн агуулагддаггүй ч данснууд домэйн эзэмшиж, тодорхойлолт нь домэйнд байрладаг хөрөнгө эзэмшиж чадна.

Мөн үзнэ үү:

- [Дэлхий](/mn/blockchain/world.md)
- [Хөрөнгө](/mn/blockchain/assets.md)
- [Метадата](/mn/blockchain/metadata.md)
- [Нэрлэх дүрэм](/mn/reference/naming.md)
