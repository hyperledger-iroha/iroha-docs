---
translation_locale: ka
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## შედეგი {#outcome}

დაათვალიერეთ NFT მდგომარეობა Taira-ზე, შემდეგ გენერირებულ ლოკალურ ქსელში დაარეგისტრირეთ, განაახლეთ, გადაეცით და მოითხოვეთ უნიკალური NFT. პროცესი სრულად დაზუსტებულ `name$domain.dataspace` ფორმის NFT ID-სა და მფლობელების კანონიკურ I105 ID-ებს იყენებს.

## წინაპირობები {#prerequisites}

- `curl`, `jq` და ბინარული ფაილების `iroha`, `kagami` და `musubi` მიმდინარე ვერსიები.
- Taira-ზე მხოლოდ წაკითხვის წვდომა.
- ჩაწერებისთვის — გენერირებული ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md), ფაილით `./localnet/client.toml` და Torii-ით მისამართზე `http://127.0.0.1:8080`.

## ნაბიჯები {#steps}

### 1. Taira-ს საჯარო კოლექციის დათვალიერება {#_1-inspect-the-public-taira-collection}

ცარიელი გვერდი წარმატებული წაკითხვაა: ის ნიშნავს, რომ მოთხოვნილ გვერდზე ხილული NFT არ არის.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT უნიკალური ჩანაწერებია და არა რიცხვითი ბალანსები. თითოეულს აქვს ID, ერთი მფლობელი და JSON მნიშვნელობების კომპაქტური ასახვა. კოლექცია ამ ასახვას `metadata`-ს უწოდებს; NFT ჩანაწერი და `iroha` CLI კი — `content`-ს.

### 2. ლოკალური მფლობელების ID-ების მომზადება {#_2-prepare-local-owner-ids}

NFT დომენს ეკუთვნის და ამ დომენის მფლობელს მასში NFT-ის რეგისტრაცია შეუძლია. შეიძინეთ დომენი ლოკალური კლიენტის ანგარიშისთვის:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

კლიენტის ანგარიშის ID ისე გამოიყვანეთ, რომ მისი პირადი გასაღები არ გაამჟღავნოთ, შემდეგ კი შექმენით მეორე ანგარიში, რომელიც მიიღებს NFT-ს:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

თუ ამ ქსელში სხვა მაგალითი უკვე შეასრულეთ, გამოტოვეთ ბრძანებები `musubi`, `kagami` და `account register` და მხოლოდ ცვლადები დააყენეთ.

გამყოფი `$` NFT-ის ტექსტურ ფორმას ეკუთვნის. შეინარჩუნეთ დომენისა და მონაცემთა სივრცის სრული სუფიქსი `docs.universal`.

### 3. NFT-ის რეგისტრაცია საწყისი შიგთავსით {#_3-register-the-nft-with-initial-content}

CLI საწყის JSON ობიექტს სტანდარტული შესავლიდან კითხულობს. მფლობელი მიმდინარე უფლებამოსილი ანგარიში ხდება.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. შიგთავსის ასახვის განახლება {#_4-update-the-content-map}

მეტამონაცემების მნიშვნელობები JSON-ია. გასაღების ჩაწერა მხოლოდ ამ ერთ ელემენტს ამატებს ან ცვლის; ის მთლიან NFT ჩანაწერს არ ცვლის.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. მფლობელობის გადაცემა {#_5-transfer-ownership}

მიუთითეთ ანგარიშების ორივე კანონიკური I105 ID. ფსევდონიმის ID `--from`-ში ან `--to`-ში გამოყენებამდე უნდა დაადგინოთ.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning უფლებების საზღვარი

იგივე ბრძანებები მუშაობს Taira-ზე, თუ გამოიყენებთ `taira.client.toml`-სა და დომენს, რომელიც თქვენს ანგარიშს იქ იჯარით აქვს აღებული. ანგარიშს, რომელიც არ ფლობს დომენს ან NFT-ს, ზუსტი უფლება სჭირდება: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` ან `CanModifyNftMetadata`.

:::

### 6. NFT-ის გამოყენება კონტრაქტში {#_6-use-nfts-in-a-contract}

იმ პროცესებისთვის, რომლებსაც კონტრაქტი მართავს, Kotodama ჰოსტის ტიპიზებულ NFT გამოძახებებს იძლევა. ეს მაგალითი NFT-ს არეგისტრირებს, გადასცემს, მის შიგთავსს აახლებს და შლის:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

ანგარიშების ორი ფიქსირებული ID სატესტო მნიშვნელობებია. ეს არ არის CLI-ს ნაბიჯებიდან ცნობილი `CURRENT_OWNER` და `NEW_OWNER`. აპლიკაციის კონტრაქტში ანგარიშები არგუმენტებად მიიღეთ, შემდეგ კონტრაქტის კომპილაცია, ტესტირება, განთავსება და გამოძახება შეასრულეთ გვერდის [სმარტ-კონტრაქტები](./smart-contracts.md) მიხედვით. კონტრაქტი რეესტრში საკუთარი ანგარიშით მოქმედებს, ამიტომ ამ ანგარიშს დომენსა და NFT-ზე უფლებამოსილება სჭირდება.

## შემოწმება {#verify}

წაიკითხეთ NFT პირდაპირ და დარწმუნდით, რომ მისი მფლობელი შეიცვალა, შიგთავსი კი მასთან დარჩა:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

ანგარიშის კუთვნილი ყველა NFT-ის საპოვნელად გაფილტრეთ კოლექცია:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## პრობლემების აღმოფხვრა {#troubleshooting}

- NFT ID ყოველთვის სრული ფორმით დაწერეთ: `name$domain.dataspace`. გარსში (shell) ის ერთმაგ ბრჭყალებში ჩასვით, რომ `$` არ გაიშალოს.
- ერთი და იმავე NFT ID-ის განმეორებითი რეგისტრაცია უარიყოფა. გამოიყენეთ ახალი ლოკალური ქსელი ან სხვა ჩანაწერისთვის ახალი მუდმივი ID აირჩიეთ.
- მეტამონაცემები სტანდარტულ შესავალზე სწორი JSON უნდა იყოს. ბრძანების გარსის (shell) სტრიქონი JSON-ის ბრჭყალების გარეშე მეტამონაცემების მნიშვნელობა არ არის.
- გადაცემას, რომელსაც ხელს აწერს მიმდინარე მფლობელისგან განსხვავებული ანგარიში, სჭირდება NFT-ის დომენის ფლობა ან ზუსტი `CanTransferNft` ნებართვის მინიჭება; `--from`-ის შეცვლა ხელმომწერს არ ცვლის.
- გადაცემა მხოლოდ `owned_by`-ს ცვლის. მეტამონაცემების განახლება და რეგისტრაციის გაუქმება რჩება დომენის მფლობელთან ან ანგარიშთან, რომელსაც ამ NFT-ისთვის აქვს `CanModifyNftMetadata` ან `CanUnregisterNft`; ახალ მფლობელს შეუძლია მისი შემდგომი გადაცემა.
- Taira-მ შეიძლება NFT-ის ცარიელი კოლექცია დააბრუნოს. `items: []` ნუ მიგაჩნიათ იმის მტკიცებულებად, რომ NFT ინსტრუქციები მიუწვდომელია.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [NFT-ის ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Kotodama-დან NFT ჰოსტის გამოძახებების ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Kotodama-ს NFT სასიცოცხლო ციკლის ზუსტი სატესტო მონაცემები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Kotodama-ს დოკუმენტაციის მაგალითების ტესტები დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/ka/blockchain/nfts.md)
- [მეტამონაცემები](/ka/blockchain/metadata.md)
- [ინსტრუქციები](/ka/blockchain/instructions.md)
- [უფლებების ტოკენები](/ka/reference/permissions.md)
