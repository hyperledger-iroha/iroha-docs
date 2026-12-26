---
translation_locale: ka
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# დომენები {#domains}

დომენები `World`-ში რეგისტრირებული სახელდებული სახელთა სივრცეებია. დომენს თავისი მშობელი მონაცემთა სივრცე აზუსტებს, ამიტომ კანონიკური იდენტიფიკატორია:

```text
domain.dataspace
```

მაგალითად, `payments.universal` აღნიშნავს დომენს `payments` მონაცემთა სივრცეში `universal`.

## სტრუქტურა {#structure}

რეგისტრირებული `Domain` შეიცავს:

- `id`: მონაცემთა სივრცით დაზუსტებული `DomainId`
- `logo`: დომენის ლოგოს არასავალდებულო `SoraFS` URI
- `metadata`: ნებისმიერი მეტამონაცემები გასაღებისა და მნიშვნელობის წყვილებად
- `owned_by`: ანგარიში, რომელიც დომენს ფლობს; ჩვეულებრივ, ის ანგარიში, რომელმაც დომენი დაარეგისტრირა

საწყისი შიგთავსი, რომლითაც დომენი იქმნება, არის `NewDomain`. ის შეიცავს `id`-ს, არასავალდებულო `logo`-სა და საწყის `metadata`-ს. შესრულების გარემო `owned_by`-ს უფლებამოსილი ანგარიშით ავსებს. ჩვეულებრივი კლიენტები ამ შიგთავსს პირდაპირ არ აგზავნიან.

## რეგისტრაცია {#registration}

დომენი ჩვეულებრივ ფსევდონიმის დაყენების დეკლარაციული პროცესით იქმნება. ეს SNS იჯარას, მფლობელის უფლებამოსილებებს, შეფასების დამცავ მნიშვნელობასა და დომენის ჩანაწერს ერთ ატომურ `EnsureAlias` ტრანზაქციაში აერთიანებს. `Register::Domain` მხოლოდ გენეზისის ბლოკში მუშაობს, ბრძანებას `ledger domain` კი `register` ქვებრძანება არ აქვს.

SDK-ით ან ჩართვის სერვისით შექმენით `AliasSetupPlanRequestV1` განზრახვა საიდუმლო მონაცემების გარეშე, შემდეგ კი CLI-ით შეადგინეთ გეგმა მიმდინარე მდგომარეობის მიხედვით და ზუსტად ეს გეგმა გააგზავნეთ:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

განზრახვაში მითითებულია `payments.universal`, მისი მონაცემთა სივრცის რიცხვითი ID, მფლობელის კანონიკური I105 ანგარიში, იჯარის აღების ვადა და პოლიტიკისა და გადახდის შეფასების მიმდინარე დამცავი მნიშვნელობა. დამგეგმავის ენდპოინტია `POST /v1/aliases/setup/plan`; მის მიერ დაბრუნებული გეგმა ქსელზე, უფლებამოსილ ანგარიშზე, მდგომარეობასა და ბოლო ვადაზეა მიბმული. დომენის წაშლა კვლავ [`Unregister`](/ka/blockchain/instructions.md#un-register)-ს იყენებს.

დომენის მფლობელს შეუძლია დომენის წაშლა, სხვა ანგარიშისთვის გადაცემა და მასში აქტივების განსაზღვრებებისა და NFT-ის რეგისტრაცია. სხვა ანგარიშებს [უფლების ტოკენი](/ka/reference/permissions.md) სჭირდება, მაგალითად `CanUnregisterDomain`. დომენის მეტამონაცემების განახლება [`SetKeyValue` და `RemoveKeyValue`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) ინსტრუქციებით შეუძლია მფლობელს ან ანგარიშს, რომელსაც `CanModifyDomainMetadata` აქვს.

## მოსინჯვა Taira-ზე {#try-it-on-taira}

ჩამოთვალეთ დომენები, რომლებიც Taira საჯარო სატესტო ქსელში ამჟამად ჩანს:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

დაუკავშირეთ ზოლების საჯარო კატალოგი მონაცემთა სივრცეების ფსევდონიმებს:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

პირველი ბრძანება გამოიყენეთ, როცა აპლიკაციამ უნდა შეამოწმოს, არსებობს თუ არა დომენი. ზოლების კატალოგი გამოიყენეთ, როცა უნდა გაარკვიოთ, საჯაროა მონაცემთა სივრცე, შეზღუდული, თუ ძირითად ზოლს ჩამორჩება.

დომენის დაყენება ფასიანი ჩაწერაა. სანამ მას Taira-ზე სცდით, ხელმომწერი სატესტო მონეტების გამცემით დააფინანსეთ, როგორც აღწერილია გვერდზე [სატესტო XOR-ის მიღება Taira-ზე](/ka/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira):

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

სატესტო ქსელში ყოველი განმეორებითი გაშვებისას განზრახვა დომენის უნიკალური სახელისთვის ააგეთ და გამოიყენეთ Taira-ს მიმდინარე პოლიტიკა და საკომისიოს აქტივის შეფასების დამცავი მნიშვნელობა. ლოკალური ქსელისთვის ან Minamoto-სთვის შედგენილი გეგმა ხელახლა არ გამოიყენოთ.

## კავშირი სხვა ობიექტებთან {#relationship-to-other-entities}

დომენები რეესტრის ობიექტებს აჯგუფებს და დომენის დონის მონაცემებს სახელთა სივრცეს აძლევს. აქტივის განსაზღვრება შეიძლება დომენს ეკუთვნოდეს, NFT და RWA იდენტიფიკატორები დომენს შეიცავს, მოთხოვნებით კი შესაძლებელია დომენების ჩამოთვლა ან დომენის ფარგლებში არსებული ობიექტების პოვნა. ანგარიშის იდენტიფიკატორები დომენს არ შეიცავს, მაგრამ ანგარიშებს შეუძლია დომენების ფლობა და ისეთი აქტივების ქონა, რომელთა განსაზღვრებებიც დომენებს ეკუთვნის.

იხილეთ აგრეთვე:

- [გლობალური მდგომარეობა (World)](/ka/blockchain/world.md)
- [აქტივები](/ka/blockchain/assets.md)
- [მეტამონაცემები](/ka/blockchain/metadata.md)
- [სახელდების წესები](/ka/reference/naming.md)
