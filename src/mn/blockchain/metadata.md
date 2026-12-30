---
translation_locale: mn
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Метадата {#metadata}

Метадата бол блокчейн хослол бичгийн объектуудад холбоотой шалгагдсан түлхүүр-үнэлгээний газрын зураг юм. Түлхүүрүүд нь `Name` утгууд бөгөөд утгууд нь JSON (`Json`) агуулга юм.

Дараах объектууд нь мета өгөгдөл авч явж чадна:

- доменууд
- дансууд
- эзэмшил
- мөнгөн хөрөнгийн тодорхойлолт
- NFTs
- RWAs
- түлхүүрүүд
- үйлдлүүд

Блокчэйн сангийн төлөвийн жижиг тайлбарлах эсвэл индекс хийх талбаруудад мета өгөгдөл ашиглана. Том хэмжээний өгөгдлийг WSV-аас гадна хадгалаад криптографийн дайджест утга, URI эсвэл SoraFS замаар лавлана.

Мета өгөгдөл, хөрөнгө, NFTs, RWAs эсвэл офф-чейн хадгалалтыг сонгох талаар заавар авахыг хүсвэл [Мета өгөгдөл ба блокчэйн бүртгэл хадгалах сонголтууд](/mn/guide/configure/metadata-and-store-assets.md)-г үзнэ үү.

## Энэ урсгалыг Taira-д ажиллуулна уу {#try-it-on-taira}

Метадата нь энгийн нөөц уншлагуудаар харагдана. Энэ тушаал нь одоогоор метадататай байгаа Taira хөрөнгийн тодорхойлолтуудыг жагсаадаг:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Домэйн болон аккаунтуудын хувьд ижил загварыг ашигла:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Хоосон гарцыг хүчинтэй үр дүн гэж үз. Энэ нь Taira объектуудын одоогийн хуудсанд метадата агуулаагүй байгаа бөгөөд API төгсгөлийн цэг алдаа гаргасан гэсэн үг биш юм.

## Мета өгөгдлийг шинэчилж байна {#updating-metadata}

Метаг өгөгдлийг Iroha зааврын үйлдлүүдээр өөрчилдөг:

- [`SetKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) түлхүүрийг оруулж эсвэл солих
- [`RemoveKeyValue`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) түлхүүрийг авдаг

Лавлагаа илгээж буй эрхийг баталгаажуулах үндсэн этгээд нь идэвхитэй програм хангамжийн гүйцэтгэх орчны баталгаажуулагчийн шаарддаг зөвшөөрлийг эзэмшиж байх ёстой. Анхдагч зөвшөөрлийн давхаргыг харах бол [Өөрт нь зөвшөөрөл өгөх тэмдэг](/mn/reference/permissions.md)-г үзнэ үү.

Хүрэлцэхүйц үлдэгдэлтэй туршилтын данс болон метадатагийн шинэ түлхүүр ашиглана. Бичих үед өмнөх утга солигдоно. Унших эрхийг метадата өөрчлөх эрхээс тусад нь шалгаарай. Жишээ бүрийг тусад нь ажиллуулж, гарын үсгийн түлхүүрүүдийг зөвхөн ажиллах үед нь дамжуулаарай.

```bash
printf '%s\n' '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

Бүртгэлтэй гарын үсэг зурагчид `FindAccountById` ашиглан өөрийн мета өгөгдлийг уншиж болно. `CanReadAccountData` нь тодорхой нэг дансны мета өгөгдлийн бүх түлхүүр болон утгыг унших эрх олгоно. `CanReadAllLedgerData` нь бүх дансыг хамарна. Тусгайлан тохируулсан гүйцэтгэгч унших эрхийг нэмж хязгаарлаж болно. Үндсэн гүйцэтгэгчээр өөрийн данснаас өөр данс руу талбар шилжүүлэхэд хүлээн авагч дансанд хамаарах `CanModifyAccountMetadata` эрх хэрэгтэй.

Энэ Rust жишээнд хоёр талбарыг нэг гүйлгээгээр нэг данснаас нөгөө данс руу зөөнө. Урьдчилан унших үйлдэл тусдаа хийгддэг бөгөөд хүлээн авах дансан дахь утгууд дарагдаж болно. Зэрэгцээ бичих боломжтой бол гүйлгээг гүйцэтгэх үед утгуудыг хүлээгдэж буй утгуудтай тулгаж шалгаарай. Энэ жишээнд [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453) ашиглана.

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## Арга хэмжээ {#events}

Мэдээллийн үйл явдлууд метадата өөрчлөгдөхөд үүсдэг. Ерөнхий үйл явдлын агуулга нь `MetadataChanged<Id>` байна:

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

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
```

Интеграцад чухал тустай ороомог эсвэл объектын ID-д зориулсан зөвхөн метадатын үйл явдлуудад захиалахдаа [өгөгдлийн үйл явдлын шүүлтүүр](/mn/blockchain/filters.md#data-event-filters)-г ашигла.

## Асуултууд {#queries}

Мета өгөгдлийг асуусан объектийн нэг хэсэг болгон буцаадаг. Жишээлбэл, ашиглах [`FindAccountById`](/mn/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/mn/reference/queries.md#domains-and-peers), эсвэл [`FindAssetDefinitionById`](/mn/reference/queries.md#assets-nfts-and-rwas). Хэрэглэх [`FindNfts`](/mn/reference/queries.md#assets-nfts-and-rwas) эсвэл [`FindNftsByAccountId`](/mn/reference/queries.md#assets-nfts-and-rwas) тиймээс NFTs, болон [`FindRwas`](/mn/reference/queries.md#assets-nfts-and-rwas) ийн тулд RWA олон зүйл. Дараа нь объектын мета өгөгдлийн талбарыг уншина. NFT асуултын хариултуудыг илчилдэг NFT `content` мета өгөгдөл маягаар газрын зураг.

Мета өгөгдлийн түлхүүрүүд нь блокчэйн бүртгэлийн төлөвийн нэг хэсэг тул тэдгээрийг тогтвортой байлгаж, тодорхой нэг програмын хувилбарын өөрчлөлтийг түлхүүрийн нэрэнд шифрлэхээс зайлсхий, учир нь JSON утга нь тухайн хувилбарыг илэрхий харуулах боломжтой.
