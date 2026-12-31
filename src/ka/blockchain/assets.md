---
translation_locale: ka
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# აქტივები {#assets}

Iroha-ს აქტივი რიცხვითი ბალანსია, რომელიც ანგარიშს აქვს. ყოველი კონკრეტული ბალანსი მიუთითებს `AssetDefinition`-ზე, განსაზღვრება კი აღწერს, როგორ შეიძლება ამ აქტივის დასახელება, გამოშვება, ჩვენება და დაყოფა.

## აქტივის განსაზღვრება {#asset-definition}

`AssetDefinition` შეიცავს:

- `id`: აქტივის განსაზღვრების კანონიკური მისამართი
- `name`: ადამიანისთვის გასაგები საჩვენებელი სახელი
- `description`: ადამიანისთვის გასაგები არასავალდებულო აღწერა
- `alias`: არასავალდებულო ფსევდონიმი ფორმით `<name>#<domain>.<dataspace>` ან `<name>#<dataspace>`
- `spec`: ბალანსების რიცხვითი სიზუსტე და შეზღუდვები
- `mintable`: გამოშვების პოლიტიკა
- `logo`: არასავალდებულო `SoraFS` URI
- `metadata`: ნებისმიერი მეტამონაცემები გასაღებისა და მნიშვნელობის წყვილებად
- `balance_scope_policy`: ბალანსები გლობალურია თუ მონაცემთა სივრცით შეზღუდული
- `owning_domain`: დომენი, რომელსაც განსაზღვრება ეკუთვნის, თუ ასეთი არსებობს
- `owned_by`: ანგარიში, რომელმაც განსაზღვრება დაარეგისტრირა ან რომელიც მას ფლობს
- `total_quantity`: გამოშვებული მთლიანი რაოდენობა
- `confidential_policy`: პოლიტიკა აქტივის დაფარული ოპერაციებისთვის

აქტივების განსაზღვრებების ID-ები კანონიკური გაუმჭვირვალე მისამართებია. როცა განსაზღვრება დომენისა და სახელისგან აიგება, Iroha-ს ამ დომენისა და სახელის პროექციის შენარჩუნება შეუძლია UX-ისა და მოთხოვნებისთვის, მაგრამ კანონიკური ტექსტური ფორმა გენერირებული მისამართია.

## აქტივის ბალანსი {#asset-balance}

`Asset` შეიცავს:

- `id`: `AssetId`, რომელიც აერთიანებს აქტივის განსაზღვრებას, მფლობელ ანგარიშსა და ბალანსის მოქმედების არასავალდებულო არეს
- `value`: `Quantity` ტიპის ბალანსი, რომელიც უარყოფითი ვერ იქნება

მფლობელის ანგარიში კანონიკურია და დომენს არ შეიცავს. აქტივის განსაზღვრება შეიძლება წარმოდგენილი იყოს მონაცემთა სივრცით დაზუსტებულ დომენში, მაგალითად `payments.universal`.

თავდაპირველად აქტივის განსაზღვრება ეკუთვნის იმ ანგარიშს, რომელმაც ის დაარეგისტრირა. საწყის ბლოკში ეს განსაზღვრება ხაზინას მიაკუთვნეთ, დომენი კი მეურვეს. საწყისი ბლოკის შემდეგ გამოშვების უფლებას ხაზინა ინარჩუნებს. დომენის გადაცემით მიმღები ვერ იძენს აქტივის გამოშვების უფლებას და კლიენტების ნაშთებიც ადგილზე რჩება.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## გამოშვებადობა {#mintability}

აქტივების განსაზღვრებები გამოშვების ამ რეჟიმებს უჭერს მხარს:

| რეჟიმი | მნიშვნელობა |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | ელასტიკური მარაგი. აქტივის გამოშვება და განადგურება მრავალჯერ შეიძლება. |
| `Once` | ფიქსირებული მარაგის ტოკენი. მისი გამოშვება ერთხელ შეიძლება, შემდეგ კი — განადგურება. |
| `Not` | ფიქსირებული მარაგის ტოკენი, რომლის განადგურება შეიძლება, ხელახლა გამოშვება კი — არა. |
| `Limited(n)` | პოლიტიკა აქტივის ახალი ერთეულების გამოშვებას დამატებითი ოპერაციების შეზღუდული რაოდენობით უშვებს. |

`Infinitely` ჩვეულებრივი ელასტიკური აქტივებისთვის გამოიყენეთ, `Once` ან `Limited(n)` კი — ფიქსირებული ან შეზღუდული მარაგის აქტივებისთვის. `Not` საწყის პოლიტიკად ნუ გამოიყენებთ, თუ აქტივის მარაგი უკვე არ არსებობს.

## ბალანსის მოქმედების არე {#balance-scope}

`balance_scope_policy` განსაზღვრავს, როგორ ჯგუფდება ბალანსები:

- `Global`: ერთი ბალანსი თითოეული ანგარიშისა და აქტივის განსაზღვრებისთვის
- `DataspaceRestricted`: ბალანსები მონაცემთა სივრცის კონტექსტის მიხედვით იყოფა

მონაცემთა სივრცით შეზღუდული ბალანსები გამოსადეგია, როცა აქტივის ერთი განსაზღვრება SORA Nexus-ის რამდენიმე მონაცემთა სივრცეში გამოიყენება, მაგრამ ბალანსები იზოლირებული უნდა დარჩეს.

## მოსინჯვა Taira-ზე {#try-it-on-taira}

მხოლოდ წაკითხვის ეს გამოძახებები Taira საჯარო სატესტო ქსელში აქტივების რეალურ განსაზღვრებებს აჩვენებს:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

იპოვეთ Taira-ზე XOR საკომისიოს აქტივის მიმდინარე განსაზღვრება:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

მოძებნეთ განსაზღვრებები, რომლებსაც მეტამონაცემები აქვს:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

სამივე მაგალითი წაკითხვაა. Taira-ზე აქტივების გამოსაშვებად, დასაწვავად ან გადასარიცხად გამოიყენეთ სატესტო ტოკენების გამცემი სერვისით დაფინანსებული ანგარიში და გვერდზე [SORA Nexus-ზე შემუშავება Taira-სა და Minamoto-ს გამოყენებით](/ka/get-started/sora-nexus-dataspaces.md) აღწერილი შემოწმებადი პროცესი.

Taira-ზე საკომისიოს მქონე აქტივის მაგალითისთვის ჯერ დააფინანსეთ ხელმომწერი გვერდზე [სატესტო XOR-ის მიღება Taira-ზე](/ka/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) აღწერილი მომზადების ეტაპიანი ტოკენების მიღების პროცესით. შემდეგ `ledger asset mint`, `ledger asset burn` და `ledger asset transfer` ბრძანებებს გადასცით `--fee-payer authority`; CLI ხელმოწერამდე ითვლის ზუსტ საკომისიოს Taira-ს საკომისიო აქტივში:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## ინსტრუქციები {#instructions}

აქტივების რეგისტრაცია, გამოშვება, განადგურება და გადარიცხვა Iroha-ს სპეციალური ინსტრუქციებით შეიძლება:

- [`Register` და `Unregister`](/ka/blockchain/instructions.md#un-register)
- [`Mint` და `Burn`](/ka/blockchain/instructions.md#mint-burn)
- [`Transfer`](/ka/blockchain/instructions.md#transfer)
- [`SetKeyValue` და `RemoveKeyValue`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue)

ნაგულისხმევად ეს წესები მოქმედებს:

| მოქმედება | ვის შეუძლია | უფლებები სხვა ანგარიშებისთვის |
| --- | --- | --- |
| განსაზღვრების რეგისტრაცია დომენში | დომენის მფლობელი | არ არის |
| გამოშვება | განსაზღვრების მფლობელი | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| განადგურება | ბალანსის ან განსაზღვრების მფლობელი | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| ბალანსის გადარიცხვა | ბალანსის მფლობელი | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

განსაზღვრების მფლობელს ანგარიშების შეზღუდვაც შეუძლია: გადარიცხვების დაბლოკვა, გარკვეულ პერიოდში გასული ოდენობის ან ბალანსის ლიმიტის დაწესება. იხილეთ [აქტივების გადარიცხვის კონტროლი](/ka/blockchain/financial-instruments.md#asset-transfer-controls).

იხილეთ აგრეთვე:

- [CLI სახელმძღვანელო](/ka/get-started/operate-iroha-via-cli.md)
- [Rust-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/rust.md)
- [Python-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/python.md)
- [JavaScript/TypeScript-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/javascript.md)
- [მონაცემთა მოდელი](/ka/blockchain/data-model.md)
- [NFT](/ka/blockchain/nfts.md)
- [აქტივების ჩაშენებული ესქროუ](/ka/blockchain/escrow.md)
- [ფინანსური ინსტრუმენტები](/ka/blockchain/financial-instruments.md)
