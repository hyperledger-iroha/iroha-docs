---
translation_locale: ka
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# მეტამონაცემები {#metadata}

მეტამონაცემები რეესტრის ობიექტებზე მიმაგრებული, შემოწმებული გასაღები-მნიშვნელობის ასახვაა. გასაღებები `Name` მნიშვნელობებია, ხოლო მნიშვნელობები — JSON (`Json`) დატვირთვები.

შემდეგ ობიექტებს შეუძლიათ მიიტანონ მეტამონაცემები:

- დომენები
- ანგარიშები
- აქტივები
- აქტივების განმარტებები
- NFTs
- RWAs
- ტრიგერი
- ოპერაციები

გამოიყენეთ მეტამონაცემები პატარა აღწერილობის ან ინდექსირების ველებისთვის, რომლებიც ეკუთვნის ბლოკჩეინის რეესტრის მდგომარეობას. დიდი დატვირთვები უნდა იყოს შენახული WSV -ის გარეთ და მითითებული კრიპტოგრაფიული დიჯესტით, URI, ან SoraFS გზა.

მეტამონაცემებს, აქტივებს, NFTs ობიექტებს, RWAs აქტივებსა და ქსელის გარეთ შენახვას შორის არჩევის შესახებ იხილეთ [მეტამონაცემებისა და რეესტრში შენახვის ვარიანტები](/ka/guide/configure/metadata-and-store-assets.md).

## განახორციელეთ ეს სამუშაო პროცესი Taira {#try-it-on-taira}

მეტამონაცემები ჩანს ნორმალური რესურსის წაკითხვის მეშვეობით. ეს ბრძანება ჩამოთვლის Taira აქტივების განმარტებები, რომლებსაც ამჟამად აქვთ მეტამონაცემები:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

გამოიყენეთ იგივე ნიმუში დომენებისა და ანგარიშებისათვის:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ცარიელი გამოშვების შეფასება როგორც მოქმედი შედეგი. ეს ნიშნავს, რომ Taira ობიექტების მიმდინარე გვერდზე არ არის მეტამონაცემები, არა ის, რომ API საბოლოო წერტილი წარუმატებელი იყო.

## მეტამონაცემები- ს განახლება {#updating-metadata}

მეტამონაცემები შეიცვლება Iroha ინსტრუქციის ოპერაციების დროს:

- [`SetKeyValue`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) ჩადება ან შეცვლა გასაღები
- [`RemoveKeyValue`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) ამოიღებს გასაღებას

ტრანზაქციის წარდგენილ ავტორიზაციის ხელმძღვანელს უნდა ჰქონდეს აქტიური შესრულების გარემოს ვალიდატორის მიერ მოთხოვნილი ნებართვა. გათვალისწინებული ნებართვის ზედაპირისთვის იხილეთ [ნებართვის ტოკენები](/ka/reference/permissions.md).

გამოიყენეთ საკმარისი ნაშთის მქონე სატესტო ანგარიში და მეტამონაცემების ახალი გასაღები. ჩაწერისას ახალი მნიშვნელობა ძველს ჩაანაცვლებს. წაკითხვის უფლება მეტამონაცემების შეცვლის ნებართვისგან დამოუკიდებლად შეამოწმეთ. თითოეული მაგალითი ცალ-ცალკე გაუშვით და ხელმოწერის გასაღებები მხოლოდ გაშვებისას გადაეცით.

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

რეგისტრირებულ ხელმომწერებს საკუთარი მეტამონაცემების წაკითხვა `FindAccountById` მოთხოვნით შეუძლიათ. `CanReadAccountData` კონკრეტული ანგარიშის მეტამონაცემების ყველა გასაღებისა და მნიშვნელობის წაკითხვის უფლებას იძლევა. `CanReadAllLedgerData` ყველა ანგარიშზე ვრცელდება. მორგებულ შემსრულებელს წაკითხვის დამატებით შეზღუდვა შეუძლია. ნაგულისხმევი შემსრულებლის გამოყენებისას საკუთარი ანგარიშიდან სხვა ანგარიშზე ველების გადასატანად საჭიროა `CanModifyAccountMetadata` ნებართვა მიმღები ანგარიშისთვის.

Rust-ის ამ მაგალითში ერთი ტრანზაქციით ორი ველი ერთი ანგარიშიდან მეორე, განსხვავებულ ანგარიშზე გადადის. წინასწარი წაკითხვა ცალკე ოპერაციაა. მიმღებ ანგარიშზე არსებული მნიშვნელობები შეიძლება შეიცვალოს. თუ ერთდროულად რამდენიმე ჩაწერაა შესაძლებელი, შესრულებისას შეამოწმეთ, ემთხვევა თუ არა მნიშვნელობები მოსალოდნელს. ამ მაგალითში გამოიყენება [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453).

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

## მოვლენები {#events}

მონაცემთა მოვლენების გამონაბეჭდილება ხდება, როდესაც მეტამონაცემები იცვლება. ზოგადი მოვლენის დატვირთვა არის `MetadataChanged<Id>`:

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

გამოყენება [მონაცემთა მოვლენების ფილტრები](/ka/blockchain/filters.md#data-event-filters) მხოლოდ ინტეგრაციისათვის მნიშვნელოვანი სუბიექტის ტიპის ან ობიექტის ID-ის მეტამონაცემთა მოვლენების გამოწერისთვის.

## კითხვები {#queries}

მეტამონაცემები ბრუნდება როგორც ნაწილი გამოკითხული ობიექტის. მაგალითად, გამოყენება [`FindAccountById`](/ka/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ka/reference/queries.md#domains-and-peers), ან [`FindAssetDefinitionById`](/ka/reference/queries.md#assets-nfts-and-rwas). გამოყენება [`FindNfts`](/ka/reference/queries.md#assets-nfts-and-rwas) ან [`FindNftsByAccountId`](/ka/reference/queries.md#assets-nfts-and-rwas) სამედიცინო NFTs, და [`FindRwas`](/ka/reference/queries.md#assets-nfts-and-rwas) სამედიცინო RWA მაშინ წაიკითხეთ ობიექტის მეტამონაცემთა ველი. NFT შეკითხვის პასუხები გამოხატავს: NFT `content` რუკა, როგორც ჩანაწერის მეტამონაცემები.

მეტამონაცემები გასაღები არის ნაწილი ბლოკჩეინის რეესტრი მდგომარეობა, ასე რომ შეინარჩუნოს ისინი სტაბილური და თავიდან აიცილოთ კოდირება პროგრამის სპეციფიკური ვერსია ხშირი ცვლილება საკვანძო სახელი, როდესაც JSON ღირებულება შეიძლება შეიცავდეს ეს ვერსია მკაფიოდ.
