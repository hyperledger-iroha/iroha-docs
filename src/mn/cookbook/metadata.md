---
translation_locale: mn
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Метадата {#metadata}

## Үр дүн {#outcome}

Taira дээрх метадатаг уншиж, хураамжийг тодорхой төлөх гүйлгээгээр дансны метадатагийн нэг утгыг тогтоож, шалгаад, дараа нь утгыг буцааж устгана уу. Метадата нь данс, домэйн, хөрөнгийн тодорхойлолт, NFT эсвэл триггер дээр хадгалагддаг JSON утгуудын жижиг толь юм.

## Урьдчилсан шаардлага {#prerequisites}

- `curl`, `jq`, Python 3.11 ба түүнээс хойших хувилбар, одоогийн `iroha` CLI.
- [Taira-д холбогдох](./connect-to-taira.md) хэсгээс авсан, санхүүжүүлсэн `taira.client.toml`.
- Зорилтот дансны метадатаг өөрчлөх эрх. Жишээ тохируулсан эрх бүхий дансанд өөрт нь үйлчилнэ; өөр дансанд яг тохирох зөвшөөрөл хэрэгтэй.

## Алхмууд {#steps}

### 1. Метадатаг гарын үсэг зурагчгүйгээр унших {#_1-read-metadata-without-a-signer}

Метадата нь шалгагдсан `Name`-ийг JSON-тэй харгалзуулсан толь юм. Хоосон толь болон шүүсэн хоосон гаралт нь хүчинтэй үр дүн.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Метадатаг тайлбар эсвэл индексийн жижиг талбарт ашиглана уу. Том агуулгыг бүртгэлээс гадуур байршуулж, оронд нь дайжест, URI эсвэл SoraFS лавлагаа хадгална уу.

### 2. Зорилтот дансыг гаргах {#_2-derive-the-target-account}

Taira тохиргооноос зөвхөн нийтийн түлхүүрийг уншиж, домэйнгүй каноник I105 хэлбэрт хөрвүүлнэ үү.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Нэг JSON утга тохируулах {#_3-set-one-json-value}

Стандарт оролтоос уншсан JSON нь дансны `cookbook_profile` утга болно. Энэ нь [каноник JSON](/mn/blockchain/metadata.md#json-input-for-the-cli) байх ёстой: эрэмбэлсэн түлхүүртэй, зайгүй, төгсгөлдөө мөр шилжилтгүй. Глобал `--metadata <PATH>` сонголт өөр: энэ нь толийг дансанд биш, гүйлгээнд өөрт нь хавсаргадаг.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI нь гарын үсэг зурахаас өмнө яг төлбөрийг Taira-ийн төлбөрийн хөрөнгөөр тооцоолж, үнийн санал гаргаад, дараа нь гүйлгээг илгээж, буцахаасаа өмнө Applied эцсийн байдлыг хүлээдэг.

::: warning Зөвшөөрлийн хил хязгаар

Объект бүрийг хэн өөрчилж болохыг сүлжээний гүйцэтгэгч шийднэ. Өөр дансыг шинэчлэхэд ихэвчлэн `CanModifyAccountMetadata` шаардлагатай; домэйн, хөрөнгийн тодорхойлолт, NFT, триггер тус бүр өөрийн объектод зориулсан метадатагийн зөвшөөрөлтэй. Дотооддоо урьдчилан турших бол ижил командуудыг `./localnet/client.toml` болон тэр дансны каноник I105 ID-аар ажиллуулна уу.

:::

### 4. Түлхүүрийг устгах {#_4-remove-the-key}

Эхлээд эцэслэн баталсан утгыг уншиж, дараа нь хасах тусдаа гүйлгээ илгээнэ үү.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python аппликейшнд харгалзах төрөлжүүлсэн бүтээгчид нь `Instruction.set_account_key_value` ба `Instruction.remove_account_key_value`; тэдгээрийг [Python хичээл](/mn/guide/tutorials/python.md#shared-setup)-ийн хүлээдэг туслах функцээр илгээнэ үү.

## Шалгах {#verify}

Утга тогтоосон гүйлгээний дараа `meta get` нь `version: 1`-тэй объектыг буцаах ёстой. Хассаны дараа шууд хайлт утга буцаах ёсгүй:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

Дансыг тусад нь унших нь метадатагийн түлхүүр байхгүйг сүлжээ эсвэл дансны алдаанаас ялгана. Бодит ашиглалтын код утгыг тогтоосны дараа JSON утгыг бүхэлд нь мөн шалгах хэрэгтэй.

## Асуудал шийдвэрлэх {#troubleshooting}

- Стандарт оролт хүчинтэй нэг JSON утга агуулах ёстой. Мөрд JSON хашилт хэрэгтэй; объект, массив зөв бүтэцтэй байх ёстой.
- Метадатагийн түлхүүр нь `Name` утга бөгөөд задалсны дараа том, жижиг үсгийг ялгана. Схем өөрчлөгдөх бүрд хувилбартай түлхүүр үүсгэхийн оронд түлхүүрийн тогтвортой нэршил баримтална уу.
- `--metadata` нь гүйлгээний метадата; бүртгэлийн объектын метадатаг тогтоодоггүй. Сүүлийнхэд тухайн объектын `meta set` дэд командыг ашиглана уу.
- Бичилтийн дараахан хуучин утга гарах нь уншилт нэг блокоор хоцорсон зангилаанд хүрснийг илтгэж болно. Дахин илгээхээс өмнө лавлах хүсэлтийг давтана уу.
- Зөвшөөрлийн татгалзалт нь зорилтот объект болон эрхийн хил хязгаарыг заана. Дотооддоо туршиж бэлтгэх эсвэл яг тэр токеныг хүснэ үү; хандалтын хяналтаас зайлсхийхийн тулд аппликейшний нууц өгөгдлийг метадатагийн нийтэд ил талбарт бүү шилжүүл.
- Хувийн түлхүүр, хүний түүхий таних мэдээлэл, хандалтын токен, том баримт бичгийг метадатад хэзээ ч бүү хадгал.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь метадатагийн лавлах хүсэлтийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Бэхэлсэн коммит дахь Python SDK-ийн гүйлгээ бүтээгчид](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Метадата](/mn/blockchain/metadata.md)
- [Метадата ба бүртгэлийн хадгалалтын сонголт](/mn/guide/configure/metadata-and-store-assets.md)
- [Зааврын лавлагаа](/mn/reference/instructions.md)
- [Зөвшөөрлийн токен](/mn/reference/permissions.md)
