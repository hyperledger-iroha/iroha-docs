---
translation_locale: ka
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

Iroha-ს NFT არის რეესტრის უნიკალური ობიექტი, რომელსაც ერთი მფლობელი ჰყავს. NFT გამოიყენეთ, როცა ჩანაწერს საკუთარი იდენტობა, მეტამონაცემები, სასიცოცხლო ციკლის მოვლენები და მფლობელობის გადაცემის წესები სჭირდება, რიცხვითი ბალანსი კი — არა.

რიცხვითი [აქტივისგან](/ka/blockchain/assets.md) განსხვავებით, NFT-ს არ აქვს სიზუსტე, გამოშვების პოლიტიკა ან ცალკეული ანგარიშების რაოდენობები. NFT ერთ რეგისტრირებულ ობიექტად არსებობს და მფლობელობა უშუალოდ ამ ობიექტში აღირიცხება.

## სტრუქტურა {#structure}

რეგისტრირებული `Nft` შეიცავს:

- `id`: `NftId`
- `content`: მეტამონაცემები, რომლებიც NFT-ს აღწერს
- `owned_by`: ანგარიში, რომელიც NFT-ს ფლობს

ველი `content` არის `Metadata` ასახვა. ის კომპაქტური უნდა იყოს: შეინახეთ მასში აღწერითი ველები, სტაბილური მითითებები, ჰეშები, URI ან SoraFS-ის გზები. დიდი დოკუმენტები, მედია ან აპლიკაციის ხშირად ცვალებადი მდგომარეობა ჯაჭვის გარეთ შეინახეთ, NFT-ში კი მხოლოდ შემოწმებადი მითითება დატოვეთ.

## მოსინჯვა Taira-ზე {#try-it-on-taira}

შეამოწმეთ, არის თუ არა ამჟამად NFT ჩანაწერები Taira საჯარო სატესტო ქსელში:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

კვანძის მიმდინარე OpenAPI დოკუმენტში ნახეთ NFT მარშრუტები, რომლებსაც ის იძლევა:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

საჯარო სატესტო ქსელში ცარიელი `items` მასივი სწორი პასუხია. ის ნიშნავს, რომ მიმდინარე გვერდზე NFT არ არის, და არა იმას, რომ NFT ინსტრუქციები მიუწვდომელია.

## NFT იდენტიფიკაციები {#nft-ids}

`NftId` ამ ტექსტურ ფორმას იყენებს:

```text
name$domain
name$domain.dataspace
```

მაგალითად, `badge$docs.universal` აღნიშნავს `badge` NFT-ს `docs.universal` დომენში. თუ მონაცემთა სივრცე გამოტოვებულია, პარსერი `universal` მონაცემთა სივრცეს იყენებს, ამიტომ `badge$docs` ნიშნავს `badge$docs.universal`-ს.

NFT-ის ID-ებისთვის სტაბილური სახელები გამოიყენეთ. ID არის ობიექტის იდენტობა, რომელსაც ინსტრუქციები, მოთხოვნები, უფლებები, მოვლენების ფილტრები და აპლიკაციის მითითებები იყენებს.

## სასიცოცხლო ციკლი {#lifecycle}

NFT-ის სასიცოცხლო ციკლის ოპერაციები Iroha-ს სპეციალურ ინსტრუქციებს იყენებს:

- [`Register`](/ka/blockchain/instructions.md#un-register) ქმნის NFT-ს საწყისი `content`-ით. მფლობელი ხდება ანგარიში, რომელიც ხელს აწერს.
- [`Unregister`](/ka/blockchain/instructions.md#un-register) NFT-ს შლის.
- [`Transfer`](/ka/blockchain/instructions.md#transfer) `owned_by`-ს ცვლის.
- [`SetKeyValue` და `RemoveKeyValue`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) NFT-ის მეტამონაცემებს აახლებს.

## ლოკალურად მოსინჯვა {#try-it-locally}

ეს მაგალითები გულისხმობს, რომ ლოკალური ქსელი უკვე გაშვებულია და [CLI სახელმძღვანელოს](/ka/get-started/operate-iroha-via-cli.md) მიხედვით გენერირებული კლიენტის კონფიგურაცია გაქვთ. ტრანზაქციის გამგზავნი ბრძანებები საკომისიოს გადამხდელს `--fee-payer authority`-ით უთითებს:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

გენერირებული ლოკალური ქსელი თავისი კლიენტისთვის აპლიკაციის დომენს არ არეგისტრირებს. `NFT_DOMAIN` მიუთითეთ დომენზე, რომელსაც ხელმომწერი ანგარიში ფლობს ან რომლისთვისაც აქვს `CanRegisterNft` ნებართვა. ახლის შესაქმნელად გამოიყენეთ გვერდზე [დომენები](/ka/blockchain/domains.md#registration) აღწერილი დეკლარაციული `app alias setup plan` და `app alias setup apply` პროცესი.

დაარეგისტრირეთ NFT. რეგისტრაცია საწყისი შიგთავსის JSON-ს სტანდარტული შემავალი ნაკადიდან კითხულობს:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

ჯერ პირდაპირ ეს NFT ნახეთ, შემდეგ კი ყველა NFT ჩამოთვალეთ:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

დაამატეთ მეტამონაცემების გასაღები და NFT ხელახლა წაიკითხეთ:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

წაშალეთ მეტამონაცემების გასაღები:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

სურვილისამებრ გადარიცხეთ NFT. `ledger nft get`-ით წაიკითხეთ მიმდინარე მფლობელი `owned_by`-დან, ხოლო `account list --all`-ით იპოვეთ მიმღები ანგარიშის ID.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

მაგალითის დასრულების შემდეგ საცდელი NFT წაშალეთ. მისი წაშლა NFT-ის დომენის მფლობელს შეუძლია, სხვა ანგარიშისთვის გადაცემის შემდეგაც კი:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## მოთხოვნები და მოვლენები {#queries-and-events}

გამოიყენეთ [`FindNfts`](/ka/reference/queries.md#assets-nfts-and-rwas) NFT-ის ჩამოსათვლელად, [`FindNftById`](/ka/reference/queries.md#assets-nfts-and-rwas) ერთის წასაკითხად და [`FindNftsByAccountId`](/ka/reference/queries.md#assets-nfts-and-rwas) ანგარიშის კუთვნილი NFT-ის ჩამოსათვლელად.

NFT-ის რეგისტრაცია, წაშლა, გადაცემა და მეტამონაცემების განახლება NFT-ის მონაცემთა მოვლენებს წარმოქმნის. მონაცემთა მოვლენების `Nft` ფილტრი გამოიყენეთ, როცა რეესტრის ცვლილებებს გამოიწერთ ან აგებთ ტრიგერებს, რომლებიც NFT-ის სასიცოცხლო ციკლის მოვლენებზე რეაგირებს.

## უფლებები {#permissions}

დომენის მფლობელი მასში არსებულ NFT-ს აკონტროლებს. NFT-ის მფლობელს მისი გადაცემა შეუძლია, მაგრამ უფლების ტოკენის გარეშე ვერც წაშლის მას და ვერც მის შიგთავსს შეცვლის:

| მოქმედება | ვის შეუძლია ნაგულისხმევად | უფლების ტოკენი სხვა ანგარიშისთვის |
| --- | --- | --- |
| NFT-ის რეგისტრაცია | დომენის მფლობელს | `CanRegisterNft` |
| NFT-ის რეგისტრაციის გაუქმება | დომენის მფლობელს | `CanUnregisterNft` |
| NFT-ის გადაცემა | NFT-ის ან დომენის მფლობელს | `CanTransferNft` |
| NFT-ის შიგთავსის შეცვლა | დომენის მფლობელს | `CanModifyNftMetadata` |

ამ წესებს ქსელის [შემსრულებელი](/ka/blockchain/permissions.md#runtime-validators) იცავს, ამიტომ ქსელს ავტორიზაციის მორგება მისი განახლებით შეუძლია. ტოკენების ნაგულისხმევი სია იხილეთ გვერდზე [უფლებების ტოკენები](/ka/reference/permissions.md).

## NFT-ის გაყიდვა {#selling-nfts}

ჩვეულებრივი გადაცემისას გადახდა არ სრულდება. მონაცემთა მოდელში ფიქსირებულ ფასად გაყიდვაც არის: გამყიდველი NFT-ს გარკვეულ ფასად სთავაზობს, მყიდველი კი ერთ ნაბიჯში იხდის და იღებს მას. ნაგულისხმევი შემსრულებელი ამ ინსტრუქციებს უარყოფს. იხილეთ [NFT შეთავაზებები](/ka/blockchain/financial-instruments.md#nft-offers).

## როდის აირჩიოთ NFT {#choosing-nfts}

NFT გამოიყენეთ ჩანაწერებისთვის, რომლებშიც უნიკალურობა და მფლობელობა მნიშვნელოვანია:

- სერტიფიკატები, ნიშნები, ლიცენზიები და დამოწმებები
- წევრობის ან წვდომის ჩანაწერები
- აპლიკაციის ჩანაწერები, რომლებიც იდენტობაზეა მიბმული ან ანგარიშს ეკუთვნის
- მითითებები ჯაჭვის გარეთ არსებულ მედიაზე, დოკუმენტებსა და მანიფესტებზე

ურთიერთჩანაცვლებადი ბალანსებისთვის რიცხვითი აქტივი გამოიყენეთ, ჩვეულებრივი [მეტამონაცემები](/ka/blockchain/metadata.md) კი — როცა მონაცემები რეესტრის არსებული ობიექტის მხოლოდ კომპაქტური ატრიბუტია.

იხილეთ აგრეთვე:

- [აქტივები](/ka/blockchain/assets.md)
- [მეტამონაცემები](/ka/blockchain/metadata.md)
- [ინსტრუქციები](/ka/blockchain/instructions.md)
- [მოთხოვნები](/ka/blockchain/queries.md)
