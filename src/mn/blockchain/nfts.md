---
translation_locale: mn
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex-semantic-review
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/mn/reference/binaries.md)

Iroha-ийн NFT бол нэг эзэмшигчтэй, давтагдашгүй бүртгэлийн объект юм. Бичлэгт өөрийн таних тэмдэг, метадата, амьдралын мөчлөгийн үйл явдал, эзэмшил шилжүүлэх боломж хэрэгтэй ч тоон үлдэгдэл хэрэггүй үед NFT ашиглана уу.

Тоон [хөрөнгөөс](/mn/blockchain/assets.md) ялгаатай нь NFT-д нарийвчлал, шинээр гаргах боломж, данс бүрийн тоо хэмжээ гэж байхгүй. NFT нь бүртгэгдсэн нэг объект болж оршдог ба эзэмшлийг шууд тэр объект дээр хөтөлдөг.

## Бүтэц {#structure}

Бүртгэгдсэн `Nft` дараахыг агуулна:

- `id`: `NftId`
- `content`: NFT-г тайлбарласан метадата
- `owned_by`: NFT-г эзэмшдэг данс

`content` талбар нь `Metadata` харгалзаа юм. Түүнийг авсаархан байлгана уу: тайлбарлах талбар, тогтвортой лавлагаа, хэш, URI эсвэл SoraFS замыг тэнд хадгална уу. Том баримт бичиг, медиа, байнга өөрчлөгддөг аппликейшний төлөвийг гинжээс гадуур хадгалж, NFT дээр зөвхөн шалгаж болох лавлагаа үлдээнэ үү.

## Taira дээр туршиж үзэх {#try-it-on-taira}

Taira-ийн нийтийн туршилтын сүлжээнд одоо NFT бичлэг байгаа эсэхийг шалгах:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Зангилааны нээсэн NFT маршрутуудыг ажиллаж буй OpenAPI баримт бичгээс шалгах:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Нийтийн туршилтын сүлжээнд хоосон `items` массив нь зөв хариу юм. Энэ нь одоогийн хуудсанд NFT байхгүй гэсэн үг бөгөөд NFT зааврууд боломжгүй гэсэн үг биш.

## NFT ID {#nft-ids}

`NftId` дараах текст хэлбэрийг ашиглана:

```text
name$domain
name$domain.dataspace
```

Жишээ нь, `badge$docs.universal` нь `docs.universal` домэйн дэх `badge` NFT-г заана. Өгөгдлийн орон зайг орхивол задлагч `universal` өгөгдлийн орон зайг ашигладаг тул `badge$docs` нь `badge$docs.universal` болж тодорхойлогдоно.

NFT ID-д тогтвортой нэр ашиглана уу. ID нь заавар, лавлах хүсэлт, зөвшөөрөл, үйл явдлын шүүлтүүр, аппликейшний лавлагаанд ашиглагддаг объектын таних тэмдэг юм.

## Амьдралын мөчлөг {#lifecycle}

NFT-ийн амьдралын мөчлөгийн үйлдлүүд Iroha-ийн тусгай зааврыг ашиглана:

- [`Register`](/mn/blockchain/instructions.md#un-register) анхны `content`-той NFT үүсгэнэ. Гарын үсэг зурсан данс эзэмшигч болно.
- [`Unregister`](/mn/blockchain/instructions.md#un-register) NFT-г хасна.
- [`Transfer`](/mn/blockchain/instructions.md#transfer) `owned_by`-ыг өөрчилнө.
- [`SetKeyValue` ба `RemoveKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) NFT-ийн метадатаг шинэчилнэ.

## Дотооддоо туршиж үзэх {#try-it-locally}

Эдгээр жишээ нь та дотоод сүлжээ ажиллуулж, [CLI гарын авлага](/mn/get-started/operate-iroha-via-cli.md)-ын дагуу үүсгэсэн клиентийн тохиргоотой гэж үзнэ. Гүйлгээ илгээдэг командууд хураамж төлөгчийг `--fee-payer authority`-оор нэрлэнэ:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Үүсгэсэн дотоод сүлжээ үйлчлүүлэгчдээ хэрэглээний домэйн бүртгэдэггүй. `NFT_DOMAIN`-г гарын үсэг зурах дансны эзэмшдэг эсвэл тухайн данс `CanRegisterNft` эрхтэй домэйнд тохируулна. Домэйн үүсгэхийн тулд [Домэйн](/mn/blockchain/domains.md#registration) хэсгийн мэдэгдлийн `app alias setup plan` болон `app alias setup apply` урсгалыг ашиглана.

NFT бүртгэх. Бүртгэл анхны агуулгын JSON-ыг стандарт оролтоос уншина:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT-г шууд шалгаж, дараа нь бүх NFT-ийг жагсаана уу:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Метадатагийн түлхүүр нэмж, NFT-г дахин унших:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Метадатагийн түлхүүрийг хасах:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Хүсвэл NFT-г шилжүүлнэ. Одоогийн эзэмшигчийг `owned_by`-оос уншихдаа `ledger nft get`, хүлээн авах дансны ID-г олохдоо `account list --all` ашиглана.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Дасгалын дараа жишээ NFT-г устгана уу. NFT-ийн домэйны эзэмшигч түүнийг өөр данс руу шилжүүлсний дараа ч устгаж чадна:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Лавлах хүсэлт ба үйл явдал {#queries-and-events}

NFT жагсаахад [`FindNfts`](/mn/reference/queries.md#assets-nfts-and-rwas), нэгийг уншихад [`FindNftById`](/mn/reference/queries.md#assets-nfts-and-rwas), нэг дансны эзэмшиж буй NFT-ийг жагсаахад [`FindNftsByAccountId`](/mn/reference/queries.md#assets-nfts-and-rwas) ашиглана уу.

NFT-ийн бүртгэл, устгал, шилжүүлэг, метадатагийн шинэчлэл бүр NFT-ийн өгөгдлийн үйл явдал гаргана. Бүртгэлийн өөрчлөлтөд бүртгүүлэх эсвэл NFT-ийн амьдралын мөчлөгийн үйл явдалд хариу үйлдэл хийх триггер бүтээхдээ `Nft` өгөгдлийн үйл явдлын шүүлтүүрийг ашиглана уу.

## Зөвшөөрөл {#permissions}

Домэйны эзэмшигч доторх NFT-ийг нь хянана. NFT-ийн эзэмшигч түүнийг шилжүүлж болох ч токенгүйгээр агуулгыг нь өөрчлөх, устгах боломжгүй:

| Үйлдэл | Анхдагчаар хэн хийж чадах | Өөр дансанд өгөх токен |
| --- | --- | --- |
| NFT бүртгэх | Домэйны эзэмшигч | `CanRegisterNft` |
| NFT бүртгэлээс хасах | Домэйны эзэмшигч | `CanUnregisterNft` |
| NFT шилжүүлэх | NFT-ийн эзэмшигч эсвэл домэйны эзэмшигч | `CanTransferNft` |
| NFT-ийн агуулгыг өөрчлөх | Домэйны эзэмшигч | `CanModifyNftMetadata` |

Эдгээр дүрмийг сүлжээний [гүйцэтгэгч](/mn/blockchain/permissions.md#runtime-validators) мөрдүүлдэг тул сүлжээ түүнийг шинэчилж, эрх олголтыг өөртөө тохируулж болно. Анхдагч токенуудын жагсаалтыг [Зөвшөөрлийн токен](/mn/reference/permissions.md) хуудаснаас үзнэ үү.

## NFT худалдах {#selling-nfts}

Энгийн шилжүүлэг төлбөр авдаггүй. Өгөгдлийн загварт тогтмол үнэтэй худалдаа мөн бий: худалдагч NFT-г үнэтэйгээр санал болгож, худалдан авагч нэг алхмаар төлж, хүлээн авна. Анхдагч гүйцэтгэгч эдгээр заавраас татгалздаг. [NFT борлуулах санал](/mn/blockchain/financial-instruments.md#nft-offers) хэсгийг үзнэ үү.

## NFT-ийг хэзээ сонгох вэ {#choosing-nfts}

Давтагдашгүй байдал, эзэмшил чухал бичлэгт NFT ашиглана уу:

- гэрчилгээ, тэмдэг, лиценз, гэрчлэл
- гишүүнчлэл эсвэл хандалтын бичлэг
- таних мэдээлэлтэй холбосон эсвэл дансны эзэмшдэг аппликейшний бичлэг
- гинжээс гадуурх медиа, баримт бичиг эсвэл манифестын лавлагаа

Орлуулагдах үлдэгдэлд тоон хөрөнгө ашиглана уу. Өгөгдөл нь одоо байгаа бүртгэлийн объектын авсаархан шинж төдий бол энгийн [метадата](/mn/blockchain/metadata.md) ашиглана уу.

Мөн үзнэ үү:

- [Хөрөнгө](/mn/blockchain/assets.md)
- [Метадата](/mn/blockchain/metadata.md)
- [Заавар](/mn/blockchain/instructions.md)
- [Лавлах хүсэлт](/mn/blockchain/queries.md)
