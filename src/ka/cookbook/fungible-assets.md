---
translation_locale: ka
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# ურთიერთჩანაცვლებადი აქტივები {#fungible-assets}

## შედეგი {#outcome}

შექმენით საკუთარი ტოკენი. დაათვალიერეთ Taira-ზე არსებული აქტივების განსაზღვრებები, შემდეგ გენერირებულ ლოკალურ ქსელში დაარეგისტრირეთ, გამოუშვით, გადარიცხეთ და გაანადგურეთ აქტივი და შეამოწმეთ ბალანსები. მაგალითი იყენებს აქტივის განსაზღვრებების კანონიკურ, უპრეფიქსო Base58 ID-ებს, დომენით დაზუსტებულ ფსევდონიმებს, ანგარიშების უდომენო I105 ID-ებს და საკომისიოს გადახდის ცხად მითითებას.

## წინაპირობები {#prerequisites}

- `curl`, `jq`, Node.js 24 და ბინარული ფაილების `iroha`, `kagami` და `musubi` მიმდინარე ვერსიები.
- Taira-ზე მხოლოდ წაკითხვის წვდომა.
- ჩაწერის ეტაპებისთვის — გენერირებული ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md), ფაილით `./localnet/client.toml` და Torii-ით მისამართზე `http://127.0.0.1:8080`.

## ნაბიჯები {#steps}

### 1. Taira-ს განსაზღვრებების დათვალიერება ხელმომწერის გარეშე {#_1-inspect-taira-definitions-without-a-signer}

აქტივების განსაზღვრებები შეიცავს გაუმჭვირვალე Base58 ID-ს, საჩვენებელ სახელს, გამოშვების პოლიტიკას, რიცხვით მასშტაბს, არასავალდებულო ალიასს, მფლობელს, არასავალდებულო მფლობელ დომენს ან მონაცემთა სივრცეს, ბალანსის პოლიტიკას და ჯამურ რაოდენობას. კონკრეტული ბალანსი ასევე მოიცავს ანგარიშს, რომელზეც ის ირიცხება, და მონაცემთა სივრცის არასავალდებულო არეალს.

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

JavaScript ვარიანტი გაუშვით ბრძანებით `node taira-assets.mjs`. აქტივების საჯარო ID-ები უპრეფიქსო Base58 მნიშვნელობებია; ადვილად წასაკითხი მნიშვნელობა, მაგალითად `cookbook_credit#docs.universal`, ფსევდონიმია, რომელიც ერთ-ერთ ასეთ ID-ს შეესაბამება.

### 2. ლოკალური უფლებამოსილი ანგარიშისა და მიმღების მომზადება {#_2-prepare-the-local-authority-and-destination}

აქტივის ყოველი განსაზღვრება ეკუთვნის დომენს, რომლის მფლობელიც მისი შემქმნელია. შეიძინეთ დომენი ლოკალური კლიენტის ანგარიშისთვის:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

საჯარო გასაღებიდან გამოიყვანეთ კლიენტის ანგარიშის ID, შემდეგ შექმენით მეორე ანგარიში, რომელიც აქტივს მიიღებს. პირადი გასაღები არ იბეჭდება.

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

თუ ამ ქსელში სხვა მაგალითი უკვე შეასრულეთ, გამოტოვეთ ბრძანებები `musubi`, `kagami` და `account register` და მხოლოდ ცვლადები დააყენეთ.

### 3. რიცხვითი განსაზღვრების რეგისტრაცია {#_3-register-a-numeric-definition}

ფსევდონიმი, მაგალითად `cookbook_credit#docs.universal`, საშუალებას იძლევა Base58 ID-ის ნაცვლად ადვილად წასაკითხი სახელი გამოიყენოთ. დომენის მფლობელს შეუძლია საკუთარ თავს მიანიჭოს ამ დომენში აქტივების ფსევდონიმების მართვის უფლება:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI `payload`-ს მხოლოდ [კანონიკური JSON](/ka/blockchain/metadata.md#json-input-for-the-cli)-ის სახით იღებს, ჰარების გარეშე.

დაარეგისტრირეთ განსაზღვრება. მასშტაბი `2` ორ ათწილად ნიშანს უშვებს; თუ `--mint-once`-ს გამოტოვებთ, ნაგულისხმევი პოლიტიკა `Infinitely` დარჩება.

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

ეს ID კერძო ქსელისთვის განკუთვნილი მაგალითია. Taira-ზე განსაზღვრებას სჭირდება საკუთარი ID და დომენი, რომელიც თქვენს ანგარიშს იქ იჯარით აქვს აღებული. Rust-ში `AssetDefinitionId::derive_from_components(domain, name)` სწორ ID-ს თქვენი დომენისა და აქტივის სახელიდან გამოიყვანს.

### 4. გამოშვება, გადარიცხვა და განადგურება {#_4-mint-transfer-and-burn}

ჩაწერის ყველა ბრძანება საკომისიოს გადამხდელად უფლებამოსილ ანგარიშს აშკარად ირჩევს. CLI ხელმოწერამდე ზუსტად ამ ტრანზაქციის საკომისიოს აფასებს და ნაგულისხმევად შედეგს ელოდება.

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

განადგურების შემდეგ წყაროს ბალანსი `64.50` უნდა იყოს, მიმღების ბალანსი — `25.50`, სრული რაოდენობა კი — `90.00`.

::: warning უფლებების საზღვარი

Taira-ზე ყოველი ჩაწერისთვის გამოიყენეთ `--fee-payer authority`; CLI ხელმოწერამდე იღებს ზუსტი საფასურის შეფასებას Taira-ს საფასურის აქტივში. რეგისტრაციისთვის საჭიროა განსაზღვრების `--domain`-ის ფლობა, ალიასს კი დამატებით სჭირდება `CanManageAssetDefinitionAlias`. გამოშვებისთვის საჭიროა განსაზღვრების ფლობა ან `CanMintAssetWithDefinition` ან `CanMintAssetToAccount` ნებართვის ქონა; გადაცემასა და განადგურებას სჭირდება უფლებამოსილება წყაროს ბალანსზე. გამცემის მიერ დაფინანსებული ანგარიში ავტომატურად არ არის გამომცემი.

:::

## შემოწმება {#verify}

წაიკითხეთ ორივე კონკრეტული ბალანსი, შემდეგ კი განსაზღვრება. წარმატების კრიტერიუმი სწორედ შედეგად მიღებული მდგომარეობის ეს მოთხოვნებია; გაგზავნის ქვითარი თავისთავად საკმარისი არ არის. ბოლო ბრძანება ყველა მფლობელის სიას აბრუნებს:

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

აპლიკაციის შემოწმებებმა რიცხვითი მნიშვნელობები ფიქსირებულმძიმიან ათწილადებად უნდა შეადაროს და არა ორობით მცურავმძიმიან მნიშვნელობებად, ანგარიშთან ერთად კი განსაზღვრების ID-იც უნდა შეამოწმოს.

## პრობლემების აღმოფხვრა {#troubleshooting}

- ID, რომელიც `#`-ს შეიცავს, ფსევდონიმი ან კონკრეტული ბალანსის ჩანაწერია და არა აქტივის განსაზღვრების კანონიკური ID. გამოიყენეთ Base58 მნიშვნელობა დანამატების გარეშე `--definition`-ით ან გადაეცით მიბმული ფსევდონიმი `--definition-alias`-ით.
- `Scale` შეცდომა ნიშნავს, რომ რაოდენობას უფრო მეტი ათწილადი ციფრი აქვს, ვიდრე განსაზღვრება უშვებს.
- `Mintability` უარყოფა ნიშნავს, რომ `Once`, `Not` ან `Limited(n)` პოლიტიკამ გამოშვება ამოწურა ან აკრძალა. ისტორიას ნუ გადააკეთებთ; გამოიყენეთ პოლიტიკა, რომელსაც განსაზღვრების მოთხოვნა აბრუნებს.
- ნაგულისხმევად, დაურეგისტრირებელ ანგარიშის ID-ზე გადარიცხვა ამ ანგარიშს ქმნის. ქსელს ამის გამორთვა შეუძლია, ამიტომ მე-2 ნაბიჯი მიმღებს ჯერ არეგისტრირებს.
- `Can't register asset definition` ნიშნავს, რომ ხელმომწერი `--domain`-ში მითითებულ დომენს არ ფლობს. შეცდომა, რომელიც `CanManageAssetDefinitionAlias`-ს ახსენებს, ნიშნავს, რომ ფსევდონიმის უფლება მინიჭებული არ არის.
- საკომისიოს გამო უარყოფა ინსტრუქციის შესრულებამდე ხდება. აირჩიეთ გადამხდელი და შეამოწმეთ მისი XOR ბალანსი.
- თუ ფიქსირებული ლოკალური განსაზღვრება წინა გაშვებიდან უკვე არსებობს, ახალი გენერირებული ლოკალური ქსელი გაუშვით ან არსებულ მდგომარეობასთან გააგრძელეთ. Base58 ID-ის ნაცვლად არასოდეს ჩასვათ არასწორი ფორმატის შემთხვევითი სტრიქონი.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [აქტივის სასიცოცხლო ციკლის ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Rust-ით აქტივების აგების მაგალითები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [აქტივები](/ka/blockchain/assets.md)
- [ინსტრუქციები](/ka/blockchain/instructions.md)
- [უფლებების ტოკენები](/ka/reference/permissions.md)
- [JavaScript და TypeScript](/ka/guide/tutorials/javascript.md)
