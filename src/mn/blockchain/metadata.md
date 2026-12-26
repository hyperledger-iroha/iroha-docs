---
translation_locale: mn
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Метадата {#metadata}

Метадата бол бүртгэлийн объектод хавсаргасан, шалгагддаг түлхүүр-утгын харгалзаа юм. Түлхүүр нь `Name` утга, утга нь JSON (`Json`) агуулга байна.

Дараах объектууд метадататай байж болно:

- домэйн
- данс
- хөрөнгийн үлдэгдэл
- хөрөнгийн тодорхойлолт
- NFT
- RWA
- триггер
- гүйлгээ

Метадатаг бүртгэлийн төлөвт байх ёстой, жижиг тайлбар эсвэл индексжүүлэх талбарт ашиглана уу. Том агуулгыг WSV-ээс гадна хадгалж, дайжест, URI эсвэл SoraFS замаар нь заах хэрэгтэй.

Метадата, хөрөнгө, NFT, RWA, гинжээс гадуурх хадгалалтын алийг сонгох талаарх зөвлөмжийг [Метадата ба бүртгэлийн хадгалалтын сонголт](/mn/guide/configure/metadata-and-store-assets.md) хуудаснаас үзнэ үү.

## Taira дээр туршиж үзэх {#try-it-on-taira}

Метадата нь нөөцийн ердийн уншилтаар харагдана. Энэ команд одоо метадататай байгаа Taira хөрөнгийн тодорхойлолтуудыг жагсаана:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Домэйн болон дансанд мөн энэ загварыг ашиглана уу:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Хоосон гаралтыг хүчинтэй үр дүн гэж үзнэ үү. Энэ нь Taira объектуудын одоогийн хуудсанд метадата байхгүй гэсэн үг бөгөөд төгсгөлийн цэг амжилтгүй болсон гэсэн үг биш.

## Метадатаг шинэчлэх {#updating-metadata}

Метадатаг Iroha-ийн тусгай заавраар өөрчилнө:

- [`SetKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) түлхүүр оруулах эсвэл солино
- [`RemoveKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) түлхүүрийг хасна

Хоёулаа домэйн, данс, хөрөнгийн тодорхойлолт, NFT, RWA, триггер дээр ажиллана. Хөрөнгийн үлдэгдэлд `SetAssetKeyValue` ба `RemoveAssetKeyValue` гэсэн өөрийн хос заавар бий. Гүйлгээний метадата нь гарын үсэгтэй гүйлгээний хэсэг тул дараа нь өөрчлөх боломжгүй.

Гүйлгээнд метадатагийн утга анхдагчаар 8 хүртэл түвшин давхарлаж болно. Хязгаарыг гинжин дэх `max_metadata_depth` параметр тогтооно. Хөрөнгийн шилжүүлгийн хяналтыг хадгалдаг түлхүүр зэрэг дансны зарим түлхүүр бүртгэлд өөрт нь зориулагдсан бөгөөд тэдгээрт бичихээс татгалзана.

Гүйлгээ илгээж буй эрх бүхий данс рантаймын идэвхтэй шалгагчийн шаардсан зөвшөөрөлтэй байх ёстой. Анхдагч зөвшөөрлүүдийг [Зөвшөөрлийн токен](/mn/reference/permissions.md) хуудаснаас үзнэ үү.

## CLI-д өгөх JSON оролт {#json-input-for-the-cli}

`meta set` утгыг стандарт оролтоос уншиж, зөвхөн каноник JSON хэлбэрээр хүлээн авна:

- объектын түлхүүрүүд цагаан толгойн дарааллаар байна
- хэсгүүдийн хооронд зай, мөр таслалт байхгүй
- утгын дараа мөр таслалт байхгүй

Үгүй бол команд `Json payload is valid but not in canonical lexical form` гэж зогсоно. `echo`-ийн оронд `printf` ашиглана уу, учир нь `echo` мөр таслалт нэмдэг. `jq -cSj .` ихэнх бэлэн JSON файлыг хөрвүүлнэ:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Ижил дүрэм зөвшөөрлийн `payload`-д үйлчилнэ. Түүнийг хүрээлсэн JSON-д зай, мөр таслалт байж болно.

## Үйл явдал {#events}

Метадата өөрчлөгдөхөд өгөгдлийн үйл явдал гарна. Үйл явдлын ерөнхий агуулга нь `MetadataChanged<Id>`:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

Түлхүүр нэмэх эсвэл солиход `MetadataInserted`, устгахад `MetadataRemoved` үйл явдал гарна.

Интеграцид хамаатай объектын төрөл эсвэл объектын ID-ийн метадатагийн үйл явдалд л бүртгүүлэхийн тулд [өгөгдлийн үйл явдлын шүүлтүүрүүдийг](/mn/blockchain/filters.md#data-event-filters) ашиглана уу.

## Лавлах хүсэлт {#queries}

Метадата нь лавласан объектын нэг хэсэг болж буцна. Жишээ нь, [`FindAccountById`](/mn/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/mn/reference/queries.md#domains-and-peers) эсвэл [`FindAssetDefinitionById`](/mn/reference/queries.md#assets-nfts-and-rwas)-ийг ашиглана уу. NFT-д [`FindNfts`](/mn/reference/queries.md#assets-nfts-and-rwas) эсвэл [`FindNftsByAccountId`](/mn/reference/queries.md#assets-nfts-and-rwas)-ийг, RWA лотод [`FindRwas`](/mn/reference/queries.md#assets-nfts-and-rwas)-ийг ашиглана уу. Дараа нь объектын метадата талбарыг уншина уу. NFT-ийн лавлах хүсэлтийн хариу NFT-ийн `content` харгалзааг бичлэгийн метадата болгон харуулдаг.

Метадатагийн түлхүүр бүртгэлийн төлөвийн нэг хэсэг тул түүнийг тогтвортой байлгана уу. JSON утга хувилбарыг тодорхой агуулж чадах үед аппликейшний хувилбарын байнгын өөрчлөлтийг түлхүүрийн нэрэнд бүү оруул.
