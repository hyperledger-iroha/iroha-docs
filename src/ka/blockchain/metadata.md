---
translation_locale: ka
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# მეტამონაცემები {#metadata}

მეტამონაცემები რეესტრის ობიექტებზე მიმაგრებული შემოწმებული ასახვაა გასაღებიდან მნიშვნელობაზე. გასაღებები `Name` მნიშვნელობებია, მნიშვნელობები კი JSON (`Json`) შიგთავსი.

მეტამონაცემები შეიძლება ჰქონდეს ამ ობიექტებს:

- დომენებს
- ანგარიშებს
- აქტივების ბალანსები
- აქტივების განსაზღვრებებს
- NFT
- RWA
- ტრიგერებს
- ტრანზაქციებს

მეტამონაცემები გამოიყენეთ მცირე აღწერითი ან საინდექსო ველებისთვის, რომელთა ადგილი რეესტრის მდგომარეობაშია. დიდი შიგთავსი WSV-ის გარეთ უნდა ინახებოდეს და მასზე დაიჯესტით, URI-ით ან SoraFS-ის გზით უნდა მიუთითებდეთ.

მეტამონაცემებს, აქტივებს, NFT-ს, RWA-სა და ჯაჭვის გარეთ საცავს შორის არჩევანის შესახებ რჩევები იხილეთ გვერდზე [მეტამონაცემებისა და რეესტრის მონაცემების შენახვის ვარიანტები](/ka/guide/configure/metadata-and-store-assets.md).

## მოსინჯვა Taira-ზე {#try-it-on-taira}

მეტამონაცემები რესურსების ჩვეულებრივი წაკითხვისას ჩანს. ეს ბრძანება Taira-ს აქტივების იმ განსაზღვრებებს ჩამოთვლის, რომლებსაც ამჟამად მეტამონაცემები აქვს:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

დომენებისა და ანგარიშებისთვის იგივე სქემა გამოიყენეთ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ცარიელი შედეგი სწორ შედეგად მიიჩნიეთ. ის ნიშნავს, რომ Taira-ს ობიექტების მიმდინარე გვერდს მეტამონაცემები არ ახლავს და არა იმას, რომ ენდპოინტმა ვერ იმუშავა.

## მეტამონაცემების განახლება {#updating-metadata}

მეტამონაცემები Iroha-ს სპეციალური ინსტრუქციებით იცვლება:

- [`SetKeyValue`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) გასაღებს ამატებს ან ანაცვლებს
- [`RemoveKeyValue`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) გასაღებს შლის

ორივე მუშაობს დომენებზე, ანგარიშებზე, აქტივის განსაზღვრებებზე, NFT-ზე, RWA-სა და ტრიგერებზე. აქტივის ბალანსს საკუთარი წყვილი აქვს: `SetAssetKeyValue` და `RemoveAssetKeyValue`. ტრანზაქციის მეტამონაცემები ხელმოწერილი ტრანზაქციის ნაწილია და მათი შემდგომი შეცვლა შეუძლებელია.

მეტამონაცემების მნიშვნელობები ტრანზაქციაში ნაგულისხმევად არაუმეტეს 8 დონეზე შეიძლება იყოს ჩადგმული. ლიმიტს ჯაჭვზე შენახული პარამეტრი `max_metadata_depth` ადგენს. ანგარიშის ზოგი გასაღები თავად რეესტრისთვისაა დაცული, მაგალითად ის, რომელიც აქტივის გადარიცხვის კონტროლს ინახავს, და მათში ჩაწერა უარყოფილია.

ტრანზაქციის გამგზავნ უფლებამოსილ ანგარიშს უნდა ჰქონდეს უფლება, რომელსაც შესრულების გარემოს აქტიური ვალიდატორი მოითხოვს. ნაგულისხმევი უფლებები იხილეთ გვერდზე [უფლებების ტოკენები](/ka/reference/permissions.md).

გამოიყენეთ საკმარისი ნაშთის მქონე სატესტო ანგარიში და მეტამონაცემების ახალი გასაღები. ჩაწერისას ახალი მნიშვნელობა ძველს ჩაანაცვლებს. წაკითხვის უფლება მეტამონაცემების შეცვლის ნებართვისგან დამოუკიდებლად შეამოწმეთ. თითოეული მაგალითი ცალ-ცალკე გაუშვით და ხელმოწერის გასაღებები მხოლოდ გაშვებისას გადაეცით.

```bash
printf '{"tier":2}' |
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

Rust-ის ამ მაგალითში ერთი ტრანზაქციით ორი ველი ერთი ანგარიშიდან მეორე, განსხვავებულ ანგარიშზე გადადის. წინასწარი წაკითხვა ცალკე ოპერაციაა. მიმღებ ანგარიშზე არსებული მნიშვნელობები შეიძლება შეიცვალოს. თუ ერთდროულად რამდენიმე ჩაწერაა შესაძლებელი, შესრულებისას შეამოწმეთ, ემთხვევა თუ არა მნიშვნელობები მოსალოდნელს. ამ მაგალითში გამოიყენება [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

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

## რომელ ობიექტს ეკუთვნის ველი {#which-object-owns-a-field}

მეტამონაცემების ველი ერთ ობიექტს ეკუთვნის. ობიექტი განსაზღვრავს, ვის შეუძლია ველის შეცვლა, ვის შეუძლია მისი წაკითხვა და რა მოხდება მასთან მოგვიანებით:

| სად მოათავსოთ ველი | რას აღწერს ის | ვის შეუძლია მისი შეცვლა |
| --- | --- | --- |
| ანგარიში | ერთ კლიენტს ან ერთ სისტემას | თავად ამ ანგარიშს ან ანგარიშს, რომელსაც მასზე `CanModifyAccountMetadata` აქვს |
| აქტივის განსაზღვრება | ვალუტას ან ტოკენს მთლიანად, ყველა ანგარიშისთვის, რომელსაც ის აქვს | განსაზღვრების მფლობელს ან ანგარიშს, რომელსაც `CanModifyAssetDefinitionMetadata` აქვს |
| აქტივის ბალანსი | ერთი აქტივის ბალანსს ერთ ანგარიშზე | ანგარიშს, რომელზეც ეს ბალანსია, განსაზღვრების მფლობელს ან ანგარიშს, რომელსაც `CanModifyAssetMetadata` ან `CanModifyAssetMetadataWithDefinition` აქვს |
| დომენი | ორგანიზაციას ან სახელთა სივრცეს | დომენის მფლობელს ან ანგარიშს, რომელსაც `CanModifyDomainMetadata` აქვს |
| NFT | ერთ უნიკალურ ნივთს. როცა ნივთს ახალი მფლობელი უჩნდება, ველები მას მიჰყვება | NFT-ის დომენის მფლობელს ან ანგარიშს, რომელსაც `CanModifyNftMetadata` აქვს. მხოლოდ NFT-ის ფლობა მის შესაცვლელად საკმარისი არ არის |
| ტრანზაქცია | ერთ მოთხოვნას. მოგვიანებით მის შეცვლას ვერავინ შეძლებს | ხელმომწერს, ხელმოწერამდე |

მაგალითად, კლიენტის ლოიალობის დონის ადგილი კლიენტის ანგარიშშია. საათის გარანტიის ადგილი კი ამ საათის NFT-შია, რადგან ის შემდეგ მფლობელს დასჭირდება.

აქტივის ტიპი, რომელიც გასაღებ-მნიშვნელობის მონაცემებს ინახავს, არ არსებობს. თუ ეძებთ „საცავს“, რომელსაც რამდენიმე ანგარიში იზიარებს, გამოიყენეთ დომენის ან NFT-ის მეტამონაცემები ან [კონტრაქტის](/ka/blockchain/smart-contracts.md) მდგომარეობა. იხილეთ [მეტამონაცემებისა და რეესტრის მონაცემების შენახვის ვარიანტები](/ka/guide/configure/metadata-and-store-assets.md).

## მეტამონაცემების შეცვლა კონტრაქტიდან {#change-metadata-from-a-contract}

კონტრაქტი მეტამონაცემებს `ledger::account::set_metadata`-ითა და `ledger::nft::set_metadata`-ით ცვლის. ეს კონტრაქტი კლიენტების ლოიალობის დონეს ინახავს:

<<< @/public/examples/contracts/labels.ko{kotodama}

საჭიროა ორი უფლება. თუ რომელიმე მათგანი აკლია, გამოძახება წარუმატებელია და არაფერი იცვლება:

- **გამომძახებლისთვის.** კონტრაქტის მფლობელი `Editor`-ს ანიჭებს ყველა ანგარიშს, რომელსაც დონის შეცვლა უნდა შეეძლოს. ეს უფლება თავად მფლობელის ანგარიშსაც სჭირდება.
- **კონტრაქტისთვის.** კონტრაქტი საკუთარი ანგარიშით მოქმედებს და არა გამომძახებლის სახელით. ამიტომ თითოეული კლიენტი კონტრაქტის ანგარიშს საკუთარ ანგარიშზე `CanModifyAccountMetadata`-ს ანიჭებს.

აირჩიეთ ერთ ცვლილებასა და მრავალ ცვლილებას შორის:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| ანგარიშები ერთ გამოძახებაში | 1 | არაუმეტეს 16 |
| თუ ერთი ანგარიშის შეცვლა ვერ მოხერხდა | სხვა გამოძახებებზე ეს არ მოქმედებს | არც ერთი ანგარიში არ იცვლება |
| ტრანზაქციები და საკომისიოები | თითო ყოველი ანგარიშისთვის | ერთი მთელი სიისთვის, მეტი გაზით |
| რისთვის გამოიყენოთ | დამოუკიდებელი ცვლილებებისთვის | ერთმანეთთან დაკავშირებული ცვლილებებისთვის |

Kotodama-ს სიას ფიქსირებული მაქსიმალური სიგრძე აქვს, რომელიც 64-ს ვერ გადააჭარბებს. მეტი ანგარიშისთვის რამდენიმე გამოძახება გაგზავნეთ და ჩაინიშნეთ, რომლებია შესრულებული.

`json { level: level }` მთელ რიცხვს ათობითი სტრიქონის სახით ინახავს, მაგალითად `{"level":"2"}`. `get_int` მხოლოდ ამ ფორმას კითხულობს. თუ კლიენტური პროგრამა JSON რიცხვს `2` ჩაწერს, კონტრაქტი დეკოდირების შეცდომით ჩერდება. ყველა კლიენტურ პროგრამაში მთელი რიცხვები სტრიქონებად ჩაწერეთ.

## JSON შეყვანა CLI-ისთვის {#json-input-for-the-cli}

`meta set` მნიშვნელობას სტანდარტული შეყვანიდან კითხულობს და მას მხოლოდ კანონიკური JSON-ის სახით იღებს:

- ობიექტის გასაღებები ანბანური თანმიმდევრობითაა დალაგებული
- ნაწილებს შორის არ არის ჰარები ან სტრიქონის გადატანები
- მნიშვნელობის შემდეგ სტრიქონის გადატანა არ არის

სხვა შემთხვევაში ბრძანება ჩერდება შეტყობინებით `Json payload is valid but not in canonical lexical form`. `echo`-ს ნაცვლად გამოიყენეთ `printf`, რადგან `echo` სტრიქონის გადატანას ამატებს. არსებული JSON ფაილების უმეტესობას `jq -cSj .` გარდაქმნის:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

იგივე წესი უფლების `payload`-ზეც მოქმედებს. მის გარშემო არსებულ JSON-ში ჰარები და სტრიქონის გადატანები შეიძლება იყოს.

## მოვლენები {#events}

მეტამონაცემების შეცვლისას მონაცემთა მოვლენები წარმოიქმნება. მოვლენის ზოგადი შიგთავსია `MetadataChanged<Id>`:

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

როცა გასაღები ემატება ან იცვლება, მოვლენაა `MetadataInserted`, ხოლო როცა იშლება — `MetadataRemoved`.

გამოიყენეთ [მონაცემთა მოვლენების ფილტრები](/ka/blockchain/filters.md#data-event-filters), რომ მეტამონაცემების მხოლოდ იმ მოვლენები გამოიწეროთ, რომლებიც ინტეგრაციისთვის მნიშვნელოვან ობიექტის ტიპს ან ობიექტის ID-ს ეხება.

## მოთხოვნები {#queries}

მეტამონაცემები მოთხოვნილი ობიექტის ნაწილად ბრუნდება. მაგალითად, გამოიყენეთ [`FindAccountById`](/ka/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ka/reference/queries.md#domains-and-peers) ან [`FindAssetDefinitionById`](/ka/reference/queries.md#assets-nfts-and-rwas). NFT-ისთვის გამოიყენეთ [`FindNfts`](/ka/reference/queries.md#assets-nfts-and-rwas) ან [`FindNftsByAccountId`](/ka/reference/queries.md#assets-nfts-and-rwas), RWA ლოტებისთვის კი — [`FindRwas`](/ka/reference/queries.md#assets-nfts-and-rwas). შემდეგ წაიკითხეთ ობიექტის მეტამონაცემების ველი. NFT მოთხოვნების პასუხები NFT-ის `content` ასახვას ჩანაწერის მეტამონაცემებად აბრუნებს.

მეტამონაცემების გასაღებები რეესტრის მდგომარეობის ნაწილია, ამიტომ ისინი უცვლელად შეინარჩუნეთ და აპლიკაციის ცვალებადი ვერსია გასაღების სახელში ნუ ჩაწერთ, თუ ეს ვერსია JSON მნიშვნელობას ცხადად შეუძლია შეიცავდეს.
