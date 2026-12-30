---
translation_locale: ka
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha-ს სპეციალური ინსტრუქციები {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

როცა განვიხილავდით, [როგორ მუშაობს Iroha](/ka/blockchain/iroha-explained), აღვნიშნეთ, რომ Iroha Special Instructions (ISI) გლობალურ მდგომარეობას ცვლის. სმარტ-კონტრაქტები მას იმავე ინსტრუქციებით ცვლის. თუ ამ გაკვეთილის ცალკეული ენების სახელმძღვანელოები წაკითხული გაქვთ, რამდენიმე ინსტრუქცია უკვე ნახეთ: `Register<Account>` და `Mint<Quantity, Asset>`.

ეს გვერდი განმარტავს ინსტრუქციებს, რომლებსაც აპლიკაციების უმეტესობა იყენებს. [ინსტრუქციების ცნობარი](/ka/reference/instructions.md) ჩამოთვლის ყველა ინსტრუქციას და უთითებს, რომელს იღებს ქსელი ნაგულისხმევად.

| ინსტრუქცია | აღწერა |
| --------------------------------------------------------- | ------------------------------------------------ |
| [რეგისტრაცია და რეგისტრაციის გაუქმება](#un-register) | ბლოკჩეინში ახალი ობიექტისთვის ID-ის მინიჭება. |
| [Mint/Burn](#mint-burn) | რიცხვითი აქტივების ან ტრიგერის გამეორებების გამოშვება/განადგურება. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | ბლოკჩეინის ობიექტის მეტამონაცემების განახლება. |
| [SetParameter](#setparameter) | მთელი ჯაჭვისთვის მოქმედი პარამეტრის დაყენება. |
| [Grant/Revoke](#grant-revoke) | უფლებებისა და როლების მინიჭება ან ჩამორთმევა. |
| [Transfer](#transfer) | მფლობელობის გადაცემა ან აქტივის ღირებულების გადარიცხვა. |
| [ჩაშენებული ესქროუ და აქტივების ჩაკეტვა](#native-escrow-and-asset-locks) | რიცხვითი აქტივების ჩაკეტვა პროტოკოლის შენახვაში. |
| [ფინანსური ინსტრუქციები](#financial-instructions) | გარიგებების ანგარიშსწორება, ობლიგაციებისა და რეპოს მართვა, ლიმიტების დაყენება. |
| [ატომური კონფიდენციალური ანგარიშსწორება](#atomic-private-settlement) | კონფიდენციალური პულებისა და ატომური ნაკრებების მართვა. |
| [ExecuteTrigger](#executetrigger) | ტრიგერების შესრულება. |
| [Log/Custom/Upgrade](#other-instructions) | შესრულების გარემოს ქცევის ჟურნალში აღრიცხვა, გაფართოება ან განახლება. |

დავიწყოთ Iroha-ს სპეციალური ინსტრუქციების მოკლე მიმოხილვით: რომელი ობიექტებისთვის შეიძლება თითოეული ინსტრუქციის გამოძახება და რომელი ინსტრუქციებია ხელმისაწვდომი თითოეული ობიექტისთვის.

## შეჯამება {#summary}

თითოეულ ინსტრუქციას აქვს იმ ობიექტების სია, რომლებზეც მისი შესრულება შეიძლება. მაგალითად, გადარიცხვის ვარიანტები მოიცავს რეესტრის იმ ობიექტებს, რომლებსაც მფლობელი ჰყავს, და რიცხვით აქტივებს, გამოშვება კი — რიცხვით აქტივებსა და ტრიგერების გამეორებებს.

ზოგიერთ ინსტრუქციას მიმღების მითითება სჭირდება. მაგალითად, აქტივების გადარიცხვისას ყოველთვის უნდა მიუთითოთ, რომელ ანგარიშზე გადარიცხავთ მათ. ხოლო როცა რაიმეს არეგისტრირებთ, მხოლოდ ის ობიექტი გჭირდებათ, რომლის რეგისტრაციაც გსურთ.

| ინსტრუქცია | ობიექტები | მიმღები |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | ჩვეულებრივი დომენის, მონაცემთა სივრცის ფსევდონიმისა და ანგარიშის ფსევდონიმის დაყენება | |
| [რეგისტრაცია და რეგისტრაციის გაუქმება](#un-register) | ანგარიშები, აქტივების განსაზღვრებები, NFT, როლები, ტრიგერები, კვანძები; დომენის წაშლა | |
| [Mint/Burn](#mint-burn) | რიცხვითი აქტივები, ტრიგერის გამეორებები | ანგარიშები ან ტრიგერები |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | ობიექტები, რომლებსაც [მეტამონაცემები](./metadata.md) აქვს: დომენები, ანგარიშები, აქტივების განსაზღვრებები, NFT, RWA, ტრიგერები | |
| [SetParameter](#setparameter) | ჯაჭვის პარამეტრები | |
| [Grant/Revoke](#grant-revoke) | [როლები, უფლებების ტოკენები](/ka/blockchain/permissions.md) | ანგარიშები ან როლები |
| [Transfer](#transfer) | დომენები, აქტივების განსაზღვრებები, რიცხვითი აქტივები, NFT | ანგარიშები |
| [ჩაშენებული ესქროუ და აქტივის ჩაკეტვა](#native-escrow-and-asset-locks) | რიცხვითი აქტივების ესქროუ, აქტივის ჩაკეტვა, პირობითი ესქროუ | მყიდველები, დანიშნულების ანგარიშები ან თანხის განაწილება დავისას |
| [ფინანსური ინსტრუქციები](#financial-instructions) | ანგარიშსწორების ნაწილები, ობლიგაციები, რეპო შეთანხმებები, აქტივის გადარიცხვის კონტროლი | ანგარიშები |
| [ატომური კონფიდენციალური ანგარიშსწორება](#atomic-private-settlement) | მარშრუტით განსაზღვრული კონფიდენციალური პულები, პოლიტიკის როტაციები, ფინალიზებული ნაკრებები და შეწყვეტის ნიშნულები | |
| [ExecuteTrigger](#executetrigger) | ტრიგერები | |
| [Log/Custom/Upgrade](#other-instructions) | ჟურნალები, კონკრეტული შემსრულებლის შიგთავსი, შემსრულებლის განახლებები | |

ISI-ს სხვა კუთხითაც შეიძლება შევხედოთ — რეესტრის იმ ობიექტების მიხედვით, რომლებსაც ის ეხება:

| ობიექტი | ინსტრუქციები |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| ანგარიში | ანგარიშების რეგისტრაცია/რეგისტრაციის გაუქმება, აქტივების მიღება, ანგარიშის მეტამონაცემების განახლება, უფლებებისა და როლების მინიჭება/ჩამორთმევა |
| დომენი | დომენის დაყენების უზრუნველყოფა, დომენების რეგისტრაციის გაუქმება, დომენის მფლობელობის გადაცემა, დომენის მეტამონაცემების განახლება |
| აქტივის განსაზღვრება | განსაზღვრებების რეგისტრაცია/რეგისტრაციის გაუქმება, მფლობელობის გადაცემა, მეტამონაცემების განახლება |
| აქტივი | რიცხვითი რაოდენობის გამოშვება/განადგურება, რიცხვითი რაოდენობის გადარიცხვა |
| ესქროუ | პროტოკოლის ჩაშენებული შენახვის ჩანაწერების გახსნა, მიღება, გადახდის გაგზავნილად მონიშვნა, გაცემა, გაუქმება, დავის დაწყება და გადაწყვეტა, დამოწმება, თანხის ნაწილობრივი გაცემა ან ვადის ამოწურვა |
| NFT | NFT-ის რეგისტრაცია/რეგისტრაციის გაუქმება, მფლობელობის გადაცემა, მეტამონაცემების განახლება |
| RWA | ლოტების რეგისტრაცია, რაოდენობის გადარიცხვა, დაკავება/გათავისუფლება, გაყინვა/გაყინვის მოხსნა, გამოსყიდვა, გაერთიანება, მეტამონაცემებისა და კონტროლის განახლება |
| ტრიგერი | რეგისტრაცია/რეგისტრაციის გაუქმება, ტრიგერის გამეორებების გამოშვება/განადგურება, ტრიგერის შესრულება, ტრიგერის მეტამონაცემების განახლება |
| გლობალური მდგომარეობა | კვანძებისა და როლების რეგისტრაცია/რეგისტრაციის გაუქმება, პარამეტრების დაყენება, შემსრულებლის განახლება |

## CLI მაგალითები {#cli-examples}

ამ გვერდის მაგალითები `iroha` ბინარულ ფაილსა და [ლოკალური ქსელის](/ka/get-started/launch-iroha.md) კლიენტის კონფიგურაციას იყენებს:

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

ტრანზაქციის გამგზავნ ყოველ ბრძანებას `--fee-payer` სჭირდება. მნიშვნელობა `authority` ნიშნავს, რომ საკომისიოს ხელმომწერი ანგარიში იხდის. ქვემოთ მოცემული ჩასანაცვლებელი მნიშვნელობები თქვენი ქსელის მნიშვნელობებით შეცვალეთ:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

მაგალითების საჯარო Taira სატესტო ქსელში გასაშვებად გამოიყენეთ კლიენტის Taira კონფიგურაცია და ჯერ სატესტო XOR მიიღეთ. იხილეთ [სატესტო XOR-ის მიღება Taira-ზე](/ka/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

`EnsureAlias` ქმნის დომენებსა და მათ იჯარებს Sora Name Service-ში (SNS). ის დეკლარაციულად აფიქსირებს ზუსტ მონაცემთა სივრცეს, მფლობელს, იჯარის ვადასა და შეფასების დამცავ მნიშვნელობას, შემდეგ კი მთელ საჭირო მდგომარეობას ატომურად ქმნის ან აღადგენს. გამოიყენეთ ავთენტიფიცირებული ენდპოინტი `POST /v1/aliases/setup/plan` ან CLI-ის შესაბამისი პროცესი:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

განზრახვა და გეგმა საიდუმლო მონაცემებს არ შეიცავს, მაგრამ შესრულების ნაბიჯი კონფიგურირებული ანგარიშით ხელს აწერს და აგზავნის ჩვეულებრივ ტრანზაქციას. გეგმა მიბმულია თავის ქსელზე, უფლებამოსილ ანგარიშზე, მიმდინარე მდგომარეობის საყრდენ წერტილსა და ბოლო ვადაზე; არასდროს გამოიყენოთ ის სხვა ქსელში.

## რეგისტრაცია და რეგისტრაციის გაუქმება {#un-register}

რეგისტრაციისა და მისი გაუქმების ინსტრუქციები ბლოკჩეინში ახალი ობიექტისთვის ID-ის მისანიჭებლად გამოიყენება.

ყველაფერი, რისი რეგისტრაციაც შეიძლება, ერთდროულად `Registrable` და `Identifiable` არის, მაგრამ ყველაფერი, რაც `Identifiable`-ია, `Registrable` არ არის. ობიექტების უმეტესობა პირდაპირ რეგისტრირდება, მაგრამ ზოგ შემთხვევაში მათი წარმოდგენა ბლოკჩეინში გაცილებით მეტ მონაცემს შეიცავს. უსაფრთხოებისა და წარმადობის გამო ასეთი სტრუქტურებისთვის ამგებ ტიპებს ვიყენებთ (მაგალითად, `NewAccount`), კვანძის რეგისტრაციას კი ფლობის მტკიცებულების შემცველი ცალკე ინსტრუქცია აქვს. როგორც წესი, ყველაფრის რეგისტრაცია, რისი დარეგისტრირებაც შეიძლება, უქმდება კიდეც, მაგრამ ეს მკაცრი წესი არ არის.

შეგიძლიათ დაარეგისტრიროთ ანგარიშები, აქტივების განსაზღვრებები, NFT, კვანძები, როლები და ტრიგერები. დომენის დაყენება `EnsureAlias`-ს იყენებს; დაუმუშავებელი `Register::Domain` შიგთავსი გენეზისისა და საწყისი გაშვებისთვისაა განკუთვნილი. კვანძის რეგისტრაცია იყენებს `RegisterPeerWithPop`-ს, რომელიც კვანძის გასაღების ფლობის მტკიცებულებას შეიცავს. ობიექტების სახელების შეზღუდვების გასაცნობად იხილეთ [სახელდების წესები](/ka/reference/naming.md).

RWA ლოტები სპეციალური ინსტრუქციით `RegisterRwa` იქმნება. ინსტრუქცია `UnregisterRwa` არ არსებობს; წარმოდგენილი რაოდენობის ხმარებიდან ამოსაღებად გამოიყენეთ `RedeemRwa`. ნაგულისხმევი შემსრულებელი RWA ინსტრუქციებს უარყოფს, ამიტომ ქსელმა უნდა დააყენოს შემსრულებელი, რომელიც მათ უშვებს. იხილეთ [რეალური აქტივები](/ka/blockchain/rwas.md).

::: info

ნებისმიერ რეგისტრირებულ ანგარიშს სხვა ანგარიშის რეგისტრაცია შეუძლია. Iroha-ს ანგარიშის შექმნა მაშინაც შეუძლია, როცა ის აქტივს პირველად იღებს. ქსელის ანგარიშების დაშვების პოლიტიკა წყვეტს, ხდება თუ არა ეს, რამდენი ანგარიშის შექმნა შეუძლია ერთ ტრანზაქციას და რა საკომისიო მოქმედებს. იხილეთ [ანგარიშები](/ka/blockchain/accounts.md).

:::

::: info

კვანძის დასამატებლად, რომელიც სანდო კვანძების თავდაპირველ სიაში არ შედიოდა, დაარეგისტრირეთ ის.

:::

ბლოკჩეინის ობიექტების დასარეგისტრირებლად გამოიყენეთ თქვენი ენის სახელმძღვანელო:

| ენა | სახელმძღვანელო |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | დომენების დასაყენებლად და ანგარიშებისა და აქტივების დასარეგისტრირებლად გამოიყენეთ [Iroha CLI](/ka/get-started/operate-iroha-via-cli.md). |
| Rust | გამოიყენეთ [Rust-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/rust.md). |
| Kotlin/Java | გამოიყენეთ [Kotlin/Java-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/kotlin-java.md). |
| Python | გამოიყენეთ [Python-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/python.md). |
| JavaScript/TypeScript | გამოიყენეთ [JavaScript/TypeScript-ის პრაქტიკული გაკვეთილი](/ka/guide/tutorials/javascript.md). |

დაგეგმეთ და შეასრულეთ ჩვეულებრივი დომენის დაყენება, შემდეგ კი, როცა დომენი აღარ დაგჭირდებათ, გააუქმეთ მისი რეგისტრაცია:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

დაარეგისტრირეთ ანგარიშები და გააუქმეთ მათი რეგისტრაცია. `BOB`-ის რეგისტრაციის გასაუქმებლად ხელმომწერს ამ ანგარიშზე `CanUnregisterAccount` სჭირდება, რომლის მინიჭებაც `BOB`-ს შეუძლია; იხილეთ [რეგისტრაცია და უფლებები](/ka/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

დაარეგისტრირეთ აქტივის განსაზღვრებები და გააუქმეთ მათი რეგისტრაცია. დომენში განსაზღვრების რეგისტრაცია მხოლოდ ამ დომენის მფლობელს შეუძლია:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

დაარეგისტრირეთ NFT და გააუქმეთ მათი რეგისტრაცია. NFT-ის რეგისტრაცია შიგთავსის JSON-ს სტანდარტული შემავალი ნაკადიდან კითხულობს:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

დაარეგისტრირეთ როლები და გააუქმეთ მათი რეგისტრაცია:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

დაარეგისტრირეთ ტრიგერები და გააუქმეთ მათი რეგისტრაცია. ტრიგერის რეგისტრაციას სჭირდება კომპილირებული IVM ბაიტკოდი ან ინსტრუქციების სერიალიზებული სია. ეს მაგალითი CLI-ით აგებს `Log` ინსტრუქციას და გადასცემს მას ტრიგერის რეგისტრაციის ბრძანებას. ტრიგერი ყოველ საათში ამოქმედდება, სულ 24-ჯერ:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

დაარეგისტრირეთ კვანძები და გააუქმეთ მათი რეგისტრაცია. ხელმომწერს `CanManagePeers` სჭირდება, რომლის მინიჭებაც მხოლოდ გენეზისს შეუძლია; გენერირებულ ლოკალურ ქსელში ის არ შედის. თუ BLS გასაღები და PoP ჯერ არ გაქვთ, შექმენით ისინი `kagami`-ით:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## გამოშვება და განადგურება {#mint-burn}

გამოშვება და განადგურება შეიძლება ეხებოდეს რიცხვით აქტივებსა და გამეორებების შეზღუდული რაოდენობის მქონე ტრიგერებს. აქტივის განსაზღვრება ადგენს, რამდენჯერ შეიძლება მისი აქტივის გამოშვება: შეუზღუდავად, ერთხელ, ფიქსირებული რაოდენობით თუ საერთოდ არა.

აქტივის განსაზღვრების მფლობელს ნებისმიერ ანგარიშზე გამოშვება შეუძლია, ისევე როგორც ანგარიშს, რომელსაც [გამოშვების უფლება](/ka/reference/permissions.md) აქვს. განადგურება შეუძლია ბალანსის მქონე ანგარიშს, განსაზღვრების მფლობელს ან განადგურების უფლების მქონე ანგარიშს. აქტივის რაოდენობა უარყოფითი არ არის, ამიტომ ვერასდროს გექნებათ აქტივის `$-1.0` და ვერც უარყოფითი რაოდენობის განადგურებით მიიღებთ გამოშვებას.

ბლოკჩეინის აქტივების გამოსაშვებად გამოიყენეთ თქვენი ენის სახელმძღვანელო:

- [CLI](/ka/get-started/operate-iroha-via-cli.md)
- [Rust](/ka/guide/tutorials/rust.md)
- [Kotlin/Java](/ka/guide/tutorials/kotlin-java.md)
- [Python](/ka/guide/tutorials/python.md)
- [JavaScript/TypeScript](/ka/guide/tutorials/javascript.md)

აქტივების განადგურების მაგალითებია:

- [CLI](/ka/get-started/operate-iroha-via-cli.md)
- [Rust](/ka/guide/tutorials/rust.md)

გამოუშვით და გაანადგურეთ რიცხვითი აქტივები:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

გამოუშვით და გაანადგურეთ ტრიგერის გამეორებები:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## გადარიცხვა და გადაცემა {#transfer}

გადარიცხვას ღირებულება, გადაცემას კი მფლობელობა ერთი ანგარიშიდან მეორეზე გადააქვს. ზოგადი ვარიანტები მოიცავს დომენებს, აქტივების განსაზღვრებებს, რიცხვით აქტივებსა და NFT-ს. RWA-ის რაოდენობის გადატანა იყენებს ცალკე ინსტრუქციებს `TransferRwa` და `ForceTransferRwa`, რომლებიც აღწერილია გვერდზე [რეალური აქტივები](/ka/blockchain/rwas.md).

ანგარიშს საკუთარი ბალანსების გადარიცხვა შეუძლია. სხვა ანგარიშის ბალანსის გადასატანად მას [გადარიცხვის უფლება](/ka/reference/permissions.md) სჭირდება. აქტივების გადარიცხვის მაგალითი იხილეთ [CLI](/ka/get-started/operate-iroha-via-cli.md)-ისთვის ან [Rust](/ka/guide/tutorials/rust.md)-ისთვის.

გადარიცხეთ რიცხვითი აქტივები:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

გადაეცით დომენის, აქტივის განსაზღვრებისა და NFT-ის მფლობელობა:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## ჩაშენებული ესქროუ და აქტივის ჩაკეტვა {#native-escrow-and-asset-locks}

ჩაშენებული ესქროუს ინსტრუქციები რიცხვით აქტივებს პროტოკოლის შენახვაში კეტავს, რომელსაც რეესტრი მართავს. ისინი გამოიყენება მარკეტპლეისის ტიპის ანგარიშსწორებისთვის, აქტივების ზოგადი ჩაკეტვისა და პირობითი გადახდებისთვის.

მარკეტპლეისის ესქროუ იყენებს `OpenAssetEscrow`-ს, `AcceptAssetEscrow`-ს, `MarkEscrowPaymentSent`-ს, `ReleaseAssetEscrow`-ს, `CancelAssetEscrow`-ს, `OpenEscrowDispute`-სა და `ResolveEscrowDispute`-ს. აქტივების ზოგადი ჩაკეტვა იყენებს `OpenAssetLock`-ს, `DrawdownAssetLock`-ს, `CancelAssetLock`-სა და `ExpireAssetLock`-ს. პირობითი ესქროუ იყენებს `OpenConditionalEscrow`-ს, `AttestEscrowCondition`-სა და `ExpireConditionalEscrow`-ს.

CLI-ს ამ ISI-ისთვის ტიპიზებული ბრძანებები არ აქვს. გამოიყენეთ SDK-ის ტიპიზებული კონსტრუქტორები ან ინსტრუქციების სერიალიზებული შიგთავსი, ხოლო სასიცოცხლო ციკლის დეტალები, უფლებები, მოთხოვნები, მოვლენები და Rust მაგალითები იხილეთ გვერდზე [აქტივების ჩაშენებული ესქროუ](/ka/blockchain/escrow.md).

## ფინანსური ინსტრუქციები {#financial-instructions}

Iroha-ს ხშირად გამოყენებული ფინანსური პროცესებისთვის ჩაშენებული ინსტრუქციები აქვს:

- `DvpIsi`, `PvpIsi` და `SettleAtomic` რამდენიმე ბალანსს ერთ ნაბიჯში ცვლის: ან ყველა ნაწილი სრულდება, ან არცერთი.
- `RepoIsi` და მასთან დაკავშირებული ინსტრუქციები ხსნის, ამოწმებს და ხურავს რეპო შეთანხმებებს.
- `RegisterBond` და მასთან დაკავშირებული ინსტრუქციები უშვებს ობლიგაციას და იხდის მის კუპონებსა და დაფარვის თანხას.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` და `SetAssetHoldingLimit` აქტივის ემიტენტს აძლევს საშუალებას, შეაჩეროს ანგარიშის გადარიცხვები, შეზღუდოს მისი დღიური, კვირეული ან თვიური გამავალი თანხა ან მისი ბალანსი.

თითოეულის სასიცოცხლო ციკლი და ავტორიზაცია იხილეთ გვერდზე [ფინანსური ინსტრუმენტები](/ka/blockchain/financial-instruments.md).

## ატომური კონფიდენციალური ანგარიშსწორება {#atomic-private-settlement}

მმართველობის კონტროლქვეშ მყოფი ატომური კონფიდენციალური ანგარიშსწორების ინსტრუქციების ოჯახი გამჭვირვალე, ჩაშენებული AMX-ისგან დამოუკიდებელია. `ActivatePrivateSettlementPoolV1` ქმნის ერთი მარშრუტით შემოსაზღვრულ კონფიდენციალურ პულს მმართველობის ჩანაწერის პროექციიდან, რომელშიც კონფიდენციალური ველები დაფარულია, და საწყისი მდგომარეობის კანონიკური კომიტმენტებიდან. `RegisterAtomicPrivateSettlementPrepareV1` კეტავს მდგომარეობას, რომელსაც მომზადებული ნაკრები იყენებს, სანამ კომიტეტები მის დაფიქსირებას ხმას მისცემენ. `FinalizeAtomicPrivateSettlementV1` კომიტეტების მიერ სერტიფიცირებულ ერთ სრულ ნაკრებს ატომურად ასრულებს, `AbortAtomicPrivateSettlementV1` კი აქვეყნებს მხოლოდ დასრულების საჯარო ნიშნულს, რომლის ავტორიზაციაც სპონსორმა მოახდინა.

`RotatePrivateSettlementPoolPolicyV1` მხოლოდ კონფიდენციალურობის მმართველობას შეუძლია. ის ითხოვს მმართველობის ზუსტ მიმდინარე დაიჯესტს, ინარჩუნებს მარშრუტს, პულს, აქტივის მიბმის კომიტმენტს, მდგომარეობის ხის საზღვარს, გამეორებისგან დამცავ სიმრავლეებსა და ფინალიზებულ ქვითრებს, საჯარო რევიზიას ერთით ზრდის და აუდიტორის გასაღების უფრო ახალ ეპოქას იყენებს. როტაცია ბლოკში ჩართვის სიმაღლეზე აქტიურდება და იმავე სიმაღლეზე იმავე მარშრუტისა და პულის ქვითარი არ შეიძლება იყოს. საჯარო რევიზიების თანმიმდევრობის წყალობით, როტაციამდე ფინალიზებული ქვითრები კვანძის ხელახლა გაშვების შემდეგაც ძალაშია, ხოლო ასეთი ქვითრის ზუსტი განმეორებითი გაგზავნა მდგომარეობის შეუცვლელად უარიყოფა. როტაცია უარყოფილია, სანამ პულზე მომზადებული ნაკრებია რეგისტრირებული. ოპერატორებმა შენახული კაფსულებისთვის გაშიფვრის ძველი გასაღებები უნდა შეინარჩუნონ ან, მათ განადგურებამდე, მმართველობის გზით დაამტკიცონ და გამოსცადონ კაფსულების გასაღებების გადაშიფვრა.

ეს გზა არაფერს აკეთებს, სანამ მმართველობა თითოეულ მონაცემთა სივრცეში ანგარიშსწორების პულს არ გაააქტიურებს, და საწარმოო გარემოსთვის მზად არ არის. კონფიგურაციის, უფლებამოსილების, აუდიტის, აღდგენისა და გამოშვების მოთხოვნები იხილეთ გვერდზე [ატომური კონფიდენციალური ანგარიშსწორება მონაცემთა სივრცეებს შორის](/ka/get-started/atomic-private-settlement).

## მინიჭება და ჩამორთმევა {#grant-revoke}

მინიჭებისა და ჩამორთმევის ინსტრუქციები ანგარიშის [უფლებებისა და როლებისთვის](permissions.md) გამოიყენება.

`Grant` ანგარიშს ანიჭებს ერთ უფლებას ან უფლებების ჯგუფს („როლს“). მინიჭებული უფლება ძალაშია, სანამ მას `Revoke` ინსტრუქცია არ ჩამოართმევს ან სანამ უფლებაში დასახელებული ობიექტის რეგისტრაცია არ გაუქმდება. უფლებები ფრთხილად მიანიჭეთ.

მიანიჭეთ ანგარიშს როლი და ჩამოართვით ის:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

მიანიჭეთ და ჩამოართვით უფლებების ტოკენები. უფლებების ბრძანებები უფლების ობიექტს სტანდარტული შემავალი ნაკადიდან კითხულობს:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

მიანიჭეთ როლს უფლებები და ჩამოართვით ისინი:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

ეს ინსტრუქციები ობიექტის [მეტამონაცემებს](/ka/blockchain/metadata.md) აახლებს. `SetKeyValue` მეტამონაცემების ჩანაწერის ჩასამატებლად ან ჩასანაცვლებლად გამოიყენეთ, `RemoveKeyValue` კი — წასაშლელად.

მეტამონაცემების `set` ბრძანებები JSON მნიშვნელობას სტანდარტული შემავალი ნაკადიდან კითხულობს:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

იგივე სქემა ხელმისაწვდომია ანგარიშებისთვის, აქტივების განსაზღვრებებისთვის, NFT-ისთვის, RWA-ისა და ტრიგერებისთვის:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` ცვლის მთელი ჯაჭვის პარამეტრებს, რომლებსაც მონაცემთა აქტიური მოდელი და შემსრულებელი იძლევა.

პარამეტრის დასაყენებლად პარამეტრის ერთი JSON ობიექტი სტანდარტულ შეყვანას გადაეცით. ობიექტი ასახელებს პარამეტრების ჯგუფსა და მასში ერთ პარამეტრს. ეს მაგალითი ბლოკს 512 ტრანზაქციით ზღუდავს:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

ეს ინსტრუქცია [ტრიგერების](./triggers.md) შესასრულებლად გამოიყენება.

ასე მხოლოდ გამოძახებით მართული ტრიგერის გაშვება შეიძლება, რომელსაც `ExecuteTrigger` ფილტრი აქვს. არგუმენტებად შეგიძლიათ JSON ობიექტი გადასცეთ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## სხვა ინსტრუქციები {#other-instructions}

Iroha ასევე იძლევა უფრო დაბალი დონის ინსტრუქციებს შესრულების გარემოსა და შემსრულებელთან ინტეგრაციისთვის:

- `Log`: შესრულებისას ჟურნალში ჩანაწერს აკეთებს
- `CustomInstruction`: გადააქვს კონკრეტული შემსრულებლისთვის განკუთვნილი JSON შიგთავსი. ნაგულისხმევი შემსრულებელი მხოლოდ საკუთარ მრავალხელმოწერიან შიგთავსს იღებს.
- `Upgrade`: აყენებს IVM ბაიტკოდად კომპილირებულ [შემსრულებელს](/ka/blockchain/permissions.md#runtime-validators). ანგარიშს `CanUpgradeExecutor` სჭირდება.

გააგზავნეთ `Log` ინსტრუქცია დამხმარე ბრძანებით ping:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

თქვენ მიერ დაყენებული შემსრულებლისთვის მორგებული ინსტრუქცია სერიალიზებული `InstructionBox`-ის სახით გაგზავნეთ. შიგთავსის ფორმა შემსრულებელზეა დამოკიდებული, ამიტომ ინსტრუქცია შესაბამისი SDK-ით ან შემსრულებლის ინსტრუმენტებით შექმენით:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

განაახლეთ შემსრულებელი IVM-ის კომპილირებული ბაიტკოდის ფაილიდან:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
