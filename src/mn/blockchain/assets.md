---
translation_locale: mn
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Хөрөнгө {#assets}

Iroha-ийн хөрөнгө бол дансны эзэмшиж буй тоон үлдэгдэл юм. Тодорхой үлдэгдэл бүр `AssetDefinition`-ийг заадаг ба тодорхойлолт нь тухайн хөрөнгийг хэрхэн нэрлэх, шинээр гаргах, харуулах, хуваахыг тайлбарладаг.

## Хөрөнгийн тодорхойлолт {#asset-definition}

`AssetDefinition` дараахыг агуулна:

- `id`: хөрөнгийн тодорхойлолтын каноник хаяг
- `name`: хүн уншихад ойлгомжтой, харуулах нэр
- `description`: заавал биш, хүн уншихад ойлгомжтой тайлбар
- `alias`: `<name>#<domain>.<dataspace>` эсвэл `<name>#<dataspace>` хэлбэртэй, заавал биш алиас
- `spec`: үлдэгдлийн тоон нарийвчлал ба хязгаарлалт
- `mintable`: шинээр гаргах боломжийн бодлого
- `logo`: заавал биш `SoraFS` URI
- `metadata`: дурын түлхүүр-утга метадата
- `balance_scope_policy`: үлдэгдэл глобал эсвэл өгөгдлийн орон зайгаар хязгаарлагдсан эсэх
- `owning_domain`: тодорхойлолтын харьяалагдах домэйн, хэрэв байгаа бол
- `owned_by`: тодорхойлолтыг бүртгэсэн эсвэл эзэмшдэг данс
- `total_quantity`: нийт гаргасан хэмжээ
- `confidential_policy`: нууцалсан хөрөнгийн үйлдлийн бодлого

Хөрөнгийн тодорхойлолтын ID нь каноник битүү хаяг юм. Тодорхойлолтыг домэйн ба нэрээс бүтээсэн бол Iroha тэр домэйн/нэрийн проекцыг UX болон лавлах хүсэлтэд зориулж хадгалж чадах боловч каноник текст хэлбэр нь үүсгэсэн хаяг байна.

## Хөрөнгийн үлдэгдэл {#asset-balance}

`Asset` дараахыг агуулна:

- `id`: хөрөнгийн тодорхойлолт, эзэмшигч данс, заавал биш үлдэгдлийн хүрээг нэгтгэсэн `AssetId`
- `value`: сөрөг байж болохгүй `Quantity` үлдэгдэл

Эзэмшигч данс нь каноник бөгөөд домэйн агуулахгүй. Хөрөнгийн тодорхойлолтыг өгөгдлийн орон зайгаар бүрэн тодорхойлсон домэйн дор тусгаж болно, жишээлбэл `payments.universal`.

Хөрөнгийн тодорхойлолтыг анх бүртгэсэн данс нь түүнийг эзэмшинэ. Эхний блокт уг тодорхойлолтыг сан хөмрөгийн дансанд, домэйныг хадгаламжийн үйлчилгээ үзүүлэгчид шилжүүлнэ. Сүлжээг эхлүүлсний дараа хөрөнгө гаргах эрх сан хөмрөгт хэвээр үлдэнэ. Домэйн шилжүүлэхэд хөрөнгө гаргах эрх олгогдохгүй, харилцагчдын дансны үлдэгдэл ч шилжихгүй.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Шинээр гаргах боломж {#mintability}

Хөрөнгийн тодорхойлолт шинээр гаргах боломжийн дараах горимуудыг дэмжинэ:

| Горим | Утга учир |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Уян хатан нийлүүлэлт. Хөрөнгийг олон удаа шинээр гаргаж, эргэлтээс устгаж болно. |
| `Once` | Тогтмол нийлүүлэлттэй токен. Нэг удаа шинээр гаргаж, дараа нь эргэлтээс устгаж болно. |
| `Not` | Эргэлтээс устгаж болох боловч дахин шинээр гаргаж болохгүй, тогтмол нийлүүлэлттэй токен. |
| `Limited(n)` | Бодлого хөрөнгийн шинэ нэгжийг хязгаарлагдмал тооны нэмэлт үйлдлээр гаргахыг зөвшөөрнө. |

Уян хатан нийлүүлэлттэй энгийн хөрөнгөд `Infinitely`-г, тогтмол эсвэл хязгаартай нийлүүлэлттэй хөрөнгөд `Once` эсвэл `Limited(n)`-ийг ашиглана уу. Хөрөнгийн нийлүүлэлт аль хэдийн тогтоогдоогүй бол `Not`-ыг анхны бодлого болгож бүү ашигла.

## Үлдэгдлийн хүрээ {#balance-scope}

`balance_scope_policy` үлдэгдлийг хэрхэн ангилж хадгалахыг удирдана:

- `Global`: данс болон хөрөнгийн тодорхойлолт бүрд үлдэгдлийн нэг сав
- `DataspaceRestricted`: үлдэгдлийг өгөгдлийн орон зайн нөхцөлөөр тусгаарлана

Нэг хөрөнгийн тодорхойлолтыг хэд хэдэн SORA Nexus өгөгдлийн орон зайд ашиглах боловч үлдэгдлийг нь тусад нь хадгалах шаардлагатай үед өгөгдлийн орон зайгаар хязгаарласан үлдэгдэл хэрэгтэй.

## Taira дээр туршиж үзэх {#try-it-on-taira}

Эдгээр зөвхөн унших дуудлага нийтийн Taira туршилтын сүлжээний бодит хөрөнгийн тодорхойлолтуудыг харуулна:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Taira-ийн XOR хураамжийн хөрөнгийн одоогийн тодорхойлолтыг олох:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Метадататай тодорхойлолтуудыг хайх:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Гурван жишээ бүгд унших үйлдэл юм. Taira дээр хөрөнгө шинээр гаргах, шатаах эсвэл шилжүүлэхдээ туршилтын хөрөнгө олгох үйлчилгээгээр санхүүжүүлсэн данс болон [Taira болон Minamoto ашиглан SORA Nexus дээр хөгжүүлэх](/mn/get-started/sora-nexus-dataspaces.md) хэсгийн хамгаалалтын шалгалттай урсгалыг ашиглана уу.

Taira дээр шимтгэлтэй хөрөнгийн жишээ ажиллуулахын өмнө [Taira дээр туршилтын XOR авах](/mn/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) хэсгийн урьдчилан бэлтгэдэг хөрөнгө авах урсгалаар гарын үсэг зурах дансыг санхүүжүүлнэ. Дараа нь `ledger asset mint`, `ledger asset burn`, `ledger asset transfer` командуудад `--fee-payer authority` дамжуулна; CLI гарын үсэг зурахаас өмнө яг шимтгэлийг Taira-гийн шимтгэлийн хөрөнгөөр тооцож харуулна:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Заавар {#instructions}

Хөрөнгийг Iroha-ийн тусгай заавраар бүртгэх, шинээр гаргах, эргэлтээс устгах, шилжүүлэх боломжтой:

- [`Register` ба `Unregister`](/mn/blockchain/instructions.md#un-register)
- [`Mint` ба `Burn`](/mn/blockchain/instructions.md#mint-burn)
- [`Transfer`](/mn/blockchain/instructions.md#transfer)
- [`SetKeyValue` ба `RemoveKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Анхдагчаар дараах дүрмүүд үйлчилнэ:

| Үйлдэл | Хэн хийж чадах | Бусад дансанд зориулсан токен |
| --- | --- | --- |
| Домэйнд тодорхойлолт бүртгэх | Домэйны эзэмшигч | Байхгүй |
| Шинээр гаргах | Тодорхойлолтын эзэмшигч | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Устгах | Үлдэгдлийн эзэмшигч эсвэл тодорхойлолтын эзэмшигч | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Үлдэгдэл шилжүүлэх | Үлдэгдлийн эзэмшигч | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Тодорхойлолтын эзэмшигч дансыг хязгаарлаж мөн болно: шилжүүлгийг хаах, тодорхой хугацааны зарлагын дүнд эсвэл үлдэгдэлд дээд хязгаар тогтоох. [Хөрөнгийн шилжүүлгийн хяналт](/mn/blockchain/financial-instruments.md#asset-transfer-controls) хэсгийг үзнэ үү.

Мөн үзнэ үү:

- [CLI гарын авлага](/mn/get-started/operate-iroha-via-cli.md)
- [Rust хичээл](/mn/guide/tutorials/rust.md)
- [Python хичээл](/mn/guide/tutorials/python.md)
- [JavaScript/TypeScript хичээл](/mn/guide/tutorials/javascript.md)
- [Өгөгдлийн загвар](/mn/blockchain/data-model.md)
- [NFT](/mn/blockchain/nfts.md)
- [Хөрөнгийн нэйтив эскроу](/mn/blockchain/escrow.md)
- [Санхүүгийн хэрэгсэл](/mn/blockchain/financial-instruments.md)
