---
translation_locale: ka
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# დომენები {#domains}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

დომენები `World`-ში რეგისტრირებული სახელდებული სახელთა სივრცეებია. დომენს თავისი მშობელი მონაცემთა სივრცე აზუსტებს, ამიტომ კანონიკური იდენტიფიკატორია:

```text
domain.dataspace
```

მაგალითად, `payments.universal` აღნიშნავს `payments` დომენს `universal` მონაცემთა სივრცეში.

მონაცემთა ერთ სივრცეში ორ ბანკს შეუძლია ცალ-ცალკე დომენების ფლობა. ასევე შეუძლიათ ფილიალებსაც. ერთობლივი წახალისების პროგრამის დომენის მართვა შეიძლება ერთ ანგარიშს დაევალოს. თითოეული ფსევდონიმისთვის ცალ-ცალკე დაადგინეთ შესაბამისი ანგარიში. მხოლოდ ადგილობრივი სახელების დამთხვევა არ ადასტურებს, რომ ანგარიშები იდენტურია.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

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

შეუსაბამეთ საჯარო არხების კატალოგი მონაცემთა სივრცეების ფსევდონიმებს:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

პირველი ბრძანება გამოიყენეთ, როცა აპლიკაციას დომენის არსებობის შემოწმება სჭირდება. არხების კატალოგით შეამოწმეთ მონაცემთა სივრცესთან დაკავშირებული არხები, მათ შორის თითოეულის საჯარო ან შეზღუდული ხილვადობა და ძირითად არხთან მიმართებით სინქრონიზაციის მდგომარეობა.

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
