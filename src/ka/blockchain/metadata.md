---
translation_locale: ka
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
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
