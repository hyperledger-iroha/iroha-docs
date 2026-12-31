---
translation_locale: ka
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 3-ის მართვა CLI-ით {#operate-iroha-3-via-cli}

`iroha` არის Iroha 3-ის ბრძანების სტრიქონის კლიენტი. გამოიყენეთ ის რეესტრის მდგომარეობის მოსათხოვნად, ტრანზაქციების გასაგზავნად და ოპერატორის ენდპოინტების შესამოწმებლად.

## 1. წინაპირობები {#_1-prerequisites}

ჯერ ლოკალური ქსელი გაუშვით:

- [Iroha 3-ის გაშვება](./launch-iroha.md)

ქვემოთ მოცემულ მაგალითებში ნაგულისხმევია, რომ `iroha` თქვენს `PATH`-შია; ისინი იყენებს კლიენტის კონფიგურაციას, რომელიც გვერდზე [Iroha 3-ის გაშვება](./launch-iroha.md) აღწერილი ლოკალური ქსელისთვის დაგენერირდა:

```bash
./localnet/client.toml
```

## 2. CLI-ს საბაზისო კონფიგურაცია {#_2-basic-cli-setup}

აჩვენეთ ზედა დონის დახმარება:

```bash
iroha --help
```

ყოველ ჯგუფსა და ბრძანებას საკუთარი დახმარება აქვს, მაგალითად `iroha ledger asset --help`. CLI ზედა დონის ბრძანებების ამ ჯგუფებადაა დაყოფილი:

| ჯგუფი | დანიშნულება |
| --- | --- |
| `account` | ანგარიშები, მათი მეტამონაცემები, როლები, უფლებები და ისტორია |
| `ledger` | დომენები, აქტივები, NFT, როლები, პარამეტრები, მრავალხელმოწერიანი ანგარიშები, ბლოკები და მოვლენები |
| `tx` | ტრანზაქციის სტატუსი, ტრანზაქციების ჯგუფები და დამხმარე ბრძანებები |
| `explorer` | ექსპლორერის არხები ფილტრებითა და გვერდებად დაყოფით |
| `trigger` | ტრიგერების რეგისტრაცია, შემოწმება და გაშვება |
| `contract` | კონტრაქტის კოდი, ფსევდონიმები, გამოძახებები, წაკითხვის ფუნქციები და ლოკალური გამართვა |
| `app` | აპლიკაციის API-ის დამხმარე ბრძანებები, მაგალითად ფსევდონიმების დაყენება და მმართველობა |
| `dataspace` | მონაცემთა სივრცის განსაზღვრების დაგეგმვა, გამოყენება და შემოწმება |
| `ops` | ოპერატორის დიაგნოსტიკა |
| `taira` | Taira სატესტო ქსელი: დიაგნოსტიკა, სატესტო მონეტების გამცემი და მომხმარებლის ჩართვა |
| `tools` | მისამართების გარდაქმნა, გასაღებების დამხმარე ბრძანებები და დეველოპერის სხვა ინსტრუმენტები |
| `offline`, `soracloud`, `sccp` | ოფლაინ კოდირება და ანგარიშგება, SoraCloud-ის აპლიკაციების სერვისები და SORA-ს ჯაჭვთაშორისი გადარიცხვები და მტკიცებულებები |

გლობალური პარამეტრები ჯგუფის სახელის წინ იწერება:

| პარამეტრი | მოქმედება |
| --- | --- |
| `--config <PATH>` | ირჩევს კლიენტის კონფიგურაციას |
| `--fee-payer authority` | ტრანზაქციის საკომისიოს ხელმომწერი ანგარიში იხდის; ყოველ გაგზავნილ ტრანზაქციას საკომისიოს გადამხდელის ცალსახა მითითება სჭირდება |
| `--output-format text` ან `json` | ირჩევს გამოტანის ფორმატს; ნაგულისხმევად ტერმინალში ტექსტია, კონვეიერში კი JSON |
| `--machine` | ავტომატიზაციის მკაცრი რეჟიმი: გამოტანა JSON-ით და კონფიგურაციის სათადარიგო ვარიანტის გარეშე |

თუ გსურთ, რომ საკომისიო სპონსორმა გადაიხადოს, გამოიყენეთ `--fee-payer sponsor` სპონსორის `--fee-program`-თან და `--fee-program-revision`-თან ერთად.

## 3. საჯარო Taira სატესტო ქსელის მოსინჯვა {#_3-try-the-public-taira-testnet}

Taira-ს შემოწმებები, რომლებიც მხოლოდ კითხულობს, ლოკალური კვანძის გაშვებამდე ან ხელმომწერის შექმნამდეც შეგიძლიათ სცადოთ. ეს ბრძანებები Torii-ს საჯარო JSON მარშრუტებს იყენებს და სატესტო ქსელის XOR-ს არ ხარჯავს.

შეამოწმეთ Taira-ს სტატუსი:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

ჩამოთვალეთ დომენები, რომლებიც ხილულია არაავთენტიფიცირებული მკითხველისთვის:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

ჩამოთვალეთ აქტივის რამდენიმე განსაზღვრება და მათი მიმდინარე მარაგი:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

თუ `iroha`-ს მიმდინარე ბინარული ფაილი გაქვთ, გაუშვით Taira-ს დიაგნოსტიკის დამხმარე ბრძანება:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml` მხოლოდ მაშინ შექმენით, როცა ხელმოწერილი ბრძანებების გამოსაცდელად მზად იქნებით. კონფიგურაციისთვის იხილეთ [SORA Nexus-ის მონაცემთა სივრცეებთან დაკავშირება](/ka/get-started/sora-nexus-dataspaces.md), სატესტო მონეტების გამცემისთვის კი — [სატესტო XOR-ის მიღება Taira-ზე](/ka/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira). ნუ გაუშვებთ ჩაწერის ბრძანებებს Taira-ზე, სანამ გამცემი ანგარიშს არ დააფინანსებს.

როცა ბალანსი გამოჩნდება, გააგზავნეთ მცირე ტრანზაქცია:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. რეესტრის ძირითადი ბრძანებები {#_4-basic-ledger-commands}

ჩამოთვალეთ ყველა დომენი:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

სიის ბრძანებებს საერთო პარამეტრები აქვს: `--filter`, `--sort`, `--select`, `--limit` და `--cursor`. მაგალითად, აჩვენეთ აქტივების განსაზღვრებები მხოლოდ ორი ველით:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

წაიკითხეთ კლიენტის ანგარიშის XOR ბალანსი:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

გააგზავნეთ მარტივი სატესტო ping ტრანზაქცია:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

ბრძანება, რომელიც ტრანზაქციას აგზავნის, აფასებს საკომისიოს, აწერს ხელს, აგზავნის და ტრანზაქციის შესრულებას ელოდება. ქვითარი მის `hash`-ს შეიცავს. გამოიყენეთ ის ტრანზაქციის ხელახლა მოსაძებნად:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

წაიკითხეთ ბოლოდროინდელი ბლოკი ან გამოიწერეთ ბლოკის მოვლენები:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` თითოეულ მოვლენას Base64-ით კოდირებულ Norito-ს სახით ბეჭდავს. მოვლენების JSON-ით წასაკითხად გამოიყენეთ [მოვლენების ნაკადის მარშრუტი](/ka/cookbook/stream-events.md).

### დომენის შექმნა {#create-a-domain}

დომენი იჯარით აღებული სახელია, ამიტომ `ledger domain`-ს `register` ბრძანება არ აქვს. Musubi-ს საფულე ერთი წლის იჯარის საფასურს აფასებს, იხდის მას და დომენს თქვენს ანგარიშზე არეგისტრირებს:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` ხელმომწერის ასლს Musubi-ს საფულეების დახურულ საცავში ათავსებს სახელით `local`. `--wallet`-ის გარეშე ორივე ბრძანება იყენებს საფულეს სახელად `default`.

`iroha` კლიენტს იმავეს გაკეთება შეუძლია JSON განზრახვიდან, რომელსაც წინასწარ თავად ამოწმებთ. განზრახვას აღწერს [SNS რეგისტრატორის API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md). გეგმა ერთი წუთის განმავლობაში გამოიყენეთ ან ხელახლა შექმენით:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

განზრახვა აფიქსირებს მონაცემთა სივრცის ID-ს, მფლობელის კანონიკურ ანგარიშს, იჯარის ვადასა და შეფასების მიმდინარე დამცავ მნიშვნელობას. დამცავი მნიშვნელობები სხვა ქსელიდან ხელით ნუ გადმოგაქვთ.

## 5. ოპერატორის ბრძანებები {#_5-operator-commands}

კონსენსუსის ოპერატორის ბრძანებებს სჭირდება გასაღები, რომელსაც ვალიდატორები იღებენ. ნუ ჩაწერთ მას `client.toml`-ში და ცალსახად მიუთითეთ ფაილი, რომელზეც წვდომა მხოლოდ მფლობელს აქვს. გზა აბსოლუტური უნდა იყოს. გენერირებული ლოკალური ქსელი ასეთ გასაღებს შეიცავს:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

რიგის, დამუშავების კონვეიერის, არჩევნებისა და ზოლების დიაგნოსტიკა, რომელიც სანდო წყაროდ არ უნდა მიიჩნიოთ:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

კონსენსუსის ზოლები და ამ კვანძის მდგომარეობა თითოეულში:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

ვალიდატორების დარღვევების ჩაწერილი მტკიცებულებები:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

ოპერატორის ზოგიერთ ბრძანებას, მაგალითად `ops sumeragi params`-ს, ასევე სჭირდება კვანძი [ტელემეტრიის პროფილით](/ka/reference/torii-endpoints.md#telemetry-profiles) `developer` ან `full`. გენერირებული ლოკალური ქსელი `extended`-ს იყენებს. ჯაჭვზე შენახული პარამეტრების ოპერატორის გასაღების გარეშე წასაკითხად გამოიყენეთ:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. შემდეგი ნაბიჯები {#_6-where-to-go-next}

- [მაგალითების კრებული](/ka/cookbook/)
- [SDK-ის პრაქტიკული გაკვეთილები](/ka/guide/tutorials/)
- [Torii-ს ენდპოინტები](/ka/reference/torii-endpoints.md)
- [Iroha-ს ბინარულ ფაილებთან მუშაობა](/ka/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

ბრძანებების სრული ცნობარის Markdown ფაილში ჩასაწერად გაუშვით:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
