---
translation_locale: mn
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Орлуулагдах хөрөнгө {#fungible-assets}

## Үр дүн {#outcome}

Өөрийн токеныг үүсгэнэ үү. Taira-ийн бодит хөрөнгийн тодорхойлолтуудыг харж, дараа нь үүсгэсэн дотоод сүлжээнд хөрөнгө бүртгэж, шинээр гаргаж, шилжүүлж, эргэлтээс устгаад, үлдэгдлийг шалгана уу. Жор хөрөнгийн тодорхойлолтын каноник, угтваргүй Base58 ID, домэйноор тодотгосон алиас, домэйнгүй I105 дансны ID, хураамжийн тодорхой төлбөрийг ашиглана.

## Урьдчилсан шаардлага {#prerequisites}

- `curl`, `jq`, Node.js 24, мөн одоогийн `iroha`, `kagami`, `musubi` программууд.
- Taira-г зөвхөн унших хандалт.
- Бичих алхмуудад [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн, `./localnet/client.toml`-той, Torii нь `http://127.0.0.1:8080` дээр ажилладаг дотоод сүлжээ.

## Алхмууд {#steps}

### 1. Taira дээрх тодорхойлолтыг гарын үсэг зурагчгүйгээр шалгах {#_1-inspect-taira-definitions-without-a-signer}

Хөрөнгийн тодорхойлолтод тунгалаг бус Base58 ID, дэлгэцийн нэр, гаргалтын бодлого, тоон хуваарь, сонголттой alias, эзэмшигч, сонголттой харьяалах домэйн эсвэл өгөгдлийн орон зай, үлдэгдлийн бодлого болон нийт тоо хэмжээ орно. Бодит үлдэгдэлд мөн түүний эзэмшигч данс болон сонголттой өгөгдлийн орон зайн хамрах хүрээ багтана.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript хувилбарыг `node taira-assets.mjs`-ээр ажиллуулна уу. Нийтийн хөрөнгийн ID нь угтваргүй Base58 утга юм; `cookbook_credit#docs.universal` зэрэг унших боломжтой утга нь тэдгээр ID-ийн нэгийг заадаг алиас юм.

### 2. Дотоод эрх бүхий данс ба хүлээн авагчийг бэлтгэх {#_2-prepare-the-local-authority-and-destination}

Хөрөнгийн тодорхойлолт бүр үүсгэгчийнхээ эзэмшдэг домэйнд хамаарна. Дотоод клиентийн дансанд домэйн авна уу:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Клиентийн дансны ID-г нийтийн түлхүүрээс нь гаргаж, дараа нь хөрөнгө хүлээн авах хоёр дахь данс үүсгэнэ үү. Хувийн түлхүүр хэвлэгдэхгүй.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Энэ сүлжээнд өөр жорыг аль хэдийн ажиллуулсан бол `musubi`, `kagami`, `account register` командуудыг алгасаж, зөвхөн хувьсагчдыг тохируулна уу.

### 3. Тоон тодорхойлолт бүртгэх {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` зэрэг алиас нь Base58 ID-ийн оронд уншихад хялбар нэр ашиглах боломж өгдөг. Домэйны эзэмшигч тэр домэйн дахь хөрөнгийн алиасуудыг удирдах зөвшөөрлийг өөртөө олгож болно:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI `payload`-ыг зөвхөн зайгүй [каноник JSON](/mn/blockchain/metadata.md#json-input-for-the-cli) хэлбэрээр хүлээн авна.

Тодорхойлолтыг бүртгэнэ үү. `2` гэсэн scale нь бутархай хоёр орон зөвшөөрнө; `--mint-once`-ийг орхивол анхдагч `Infinitely` бодлого хэвээр үлдэнэ.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Энэ ID нь хувийн сүлжээнд зориулсан жишээ юм. Taira дээрх тодорхойлолтод өөрийн гэсэн ID болон тэнд данс нь түрээсэлсэн домэйн хэрэгтэй. Rust дээр `AssetDefinitionId::derive_from_components(domain, name)` нь домэйн, хөрөнгийн нэрээс хүчинтэй ID гаргана.

### 4. Шинээр гаргах, шилжүүлэх, эргэлтээс устгах {#_4-mint-transfer-and-burn}

Бичих бүх команд эрх бүхий дансыг хураамж төлөгчөөр тодорхой сонгодог. CLI гарын үсэг зурахаас өмнө яг тухайн гүйлгээний хураамжийг урьдчилан тооцоолж, анхдагчаар хүлээдэг.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Эргэлтээс устгасны дараа эх үлдэгдэл `64.50`, хүлээн авагчийн үлдэгдэл `25.50`, нийт тоо хэмжээ `90.00` байх ёстой.

::: warning Зөвшөөрлийн хил хязгаар

Taira дээр бичих үйлдэл бүрт `--fee-payer authority`-г ашигла; CLI нь гарын үсэг зурахаас өмнө яг төлбөрийг Taira-ийн төлбөрийн хөрөнгөөр тооцоолж, үнийн санал гаргадаг. Бүртгэхэд тодорхойлолтын `--domain` домэйныг эзэмшсэн байх шаардлагатай бөгөөд alias-д мөн `CanManageAssetDefinitionAlias` хэрэгтэй. Гаргалт хийхэд тодорхойлолтыг эзэмшсэн, эсвэл `CanMintAssetWithDefinition` эсвэл `CanMintAssetToAccount` эрхтэй байх шаардлагатай; шилжүүлэх болон устгахад эх үүсвэрийн үлдэгдэл дээрх эрх мэдэл шаардлагатай. Faucet-ээр санхүүжүүлсэн данс автоматаар гаргагч болдоггүй.

:::

## Шалгах {#verify}

Хоёр тодорхой үлдэгдлийг, дараа нь тодорхойлолтыг уншина уу. Амжилтын шалгуур нь үйлдлийн дараах төлөвийн эдгээр лавлах хүсэлт юм; илгээлтийн баримт дангаараа шалгуур биш. Сүүлийн команд бүх эзэмшигчийг жагсаана:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Аппликейшний шалгалт тоон утгыг хоёртын хөвөгч таслалтай утгаар биш, тогтмол таслалтай аравтын тоогоор харьцуулж, данснаас гадна тодорхойлолтын ID-г мөн шалгах хэрэгтэй.

## Асуудал шийдвэрлэх {#troubleshooting}

- `#` агуулсан ID нь каноник хөрөнгийн тодорхойлолтын ID биш, алиас эсвэл тодорхой үлдэгдлийн бичлэг юм. Нэмэлтгүй Base58 утгыг `--definition`-тэй ашиглах, эсвэл холбогдсон алиасыг `--definition-alias`-аар дамжуулна уу.
- `Scale` алдаа нь тоо хэмжээ тодорхойлолтод зөвшөөрснөөс олон бутархай оронтой гэсэн үг.
- `Mintability` татгалзалт нь `Once`, `Not` эсвэл `Limited(n)` бодлогоор шинээр гаргах боломж дууссан, эсвэл хориотой гэсэн үг. Түүхийг бүү дахин бич; тодорхойлолтыг лавлахад буцаж ирсэн бодлогыг ашиглана уу.
- Анхдагчаар бүртгэгдээгүй дансны ID руу хийсэн шилжүүлэг дансыг үүсгэнэ. Сүлжээ үүнийг унтрааж болох тул 2-р алхам хүлээн авагчийг эхлээд бүртгэдэг.
- `Can't register asset definition` нь гарын үсэг зурагч `--domain`-д заасан домэйныг эзэмшдэггүйг илтгэнэ. `CanManageAssetDefinitionAlias`-ийн тухай алдаа нь алиасын зөвшөөрөл олгогдоогүйг илтгэнэ.
- Хураамжаас болсон татгалзал заавар ажиллахаас өмнө гарна. Төлөгчийг сонгож, XOR үлдэгдлийг нь шалгана уу.
- Тогтмол дотоод тодорхойлолт өмнөх ажиллуулалтаас аль хэдийн байвал шинэ дотоод сүлжээ үүсгэж эхлүүлэх, эсвэл одоо байгаа төлөвөөс нь үргэлжлүүлнэ үү. Base58 ID-г буруу бүтэцтэй санамсаргүй мөрөөр хэзээ ч бүү орлуул.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь хөрөнгийн амьдралын мөчлөгийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Бэхэлсэн коммит дахь Rust-аар хөрөнгө бүрдүүлэх жишээнүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Хөрөнгө](/mn/blockchain/assets.md)
- [Заавар](/mn/blockchain/instructions.md)
- [Зөвшөөрлийн токен](/mn/reference/permissions.md)
- [JavaScript ба TypeScript](/mn/guide/tutorials/javascript.md)
