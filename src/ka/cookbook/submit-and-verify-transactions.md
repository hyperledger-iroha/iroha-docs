---
translation_locale: ka
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# ტრანზაქციების გაგზავნა და შემოწმება {#submit-and-verify-transactions}

## შედეგი {#outcome}

წინასწარ შეამოწმეთ Taira-ს ტრანზაქცია, მიიღეთ საკომისიოს ზუსტი შეფასება, მოაწერეთ ხელი და გააგზავნეთ, დაელოდეთ Applied ფინალურობას და დაფიქსირებული ტრანზაქცია ჰეშით შეამოწმეთ.

<FlowScene name="feeQuote">

1. კლიენტი Torii-ს ხელმოუწერელ ტრანზაქციას უგზავნის და საკომისიოს შეფასებას სთხოვს.
2. Torii ზუსტ საკომისიოს აბრუნებს.
3. კლიენტი შეფასებას ტრანზაქციას უმატებს და ხელს აწერს.
4. კლიენტი ხელმოწერილ ტრანზაქციას ერთხელ აგზავნის.
5. ვალიდატორები მას ბლოკში აფიქსირებენ.
6. კლიენტი სტატუსს ითხოვს, სანამ პასუხად `Applied`-ს არ მიიღებს.

</FlowScene>

## წინაპირობები {#prerequisites}

- დაფინანსებული `taira.client.toml` და `TAIRA_ACCOUNT_ID`, რომლებიც გვერდზე [Taira-სთან დაკავშირება](./connect-to-taira.md) მიიღეთ.
- `iroha` CLI-ს მიმდინარე ვერსია და `jq`.
- Taira-ს დროებითი ხელმომწერი. მისი გასაღები და ჩაწერის ეს ბრძანებები Minamoto-ზე ხელახლა არ გამოიყენოთ.

## ნაბიჯები {#steps}

### 1. ენდპოინტის, უფლებამოსილი ანგარიშისა და საკომისიოს ბალანსის წინასწარი შემოწმება {#_1-preflight-the-endpoint-authority-and-fee-balance}

ჯერ რიგის სნეპშოტი წაიკითხეთ, შემდეგ კი დარწმუნდით, რომ უფლებამოსილი ანგარიშის საკომისიოს ბალანსი ჩანს.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

თუ ანგარიში ან საკომისიოს ბალანსი არ არსებობს, შეჩერდით. სწორი ინსტრუქცია საკომისიოს შემოწმებას ვერ გაივლის, თუ მის უფლებამოსილ ანგარიშს გადახდა არ შეუძლია.

### 2. საკომისიოს შეფასება, ხელმოწერა და ერთხელ გაგზავნა {#_2-quote-sign-and-submit-once}

CLI საკომისიოს შესაფასებლად ზუსტ ხელმოუწერელ შიგთავსს აგზავნის, მიღებულ გადახდის განზრახვას ტრანზაქციასთან აკავშირებს, ხელს აწერს და აგზავნის. JSON რეჟიმი ტრანზაქციის ჰეშს, ხელმოწერილ ტრანზაქციასა და მიღებულ შეფასებას ერთად აბრუნებს.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

ამ მაგალითში `--no-wait` არ გამოიყენოთ. ბრძანება წარმატების ქვითარს მხოლოდ დადასტურების შემდეგ წერს.

### 3. კონვეიერის საბოლოო მდგომარეობის მოლოდინი {#_3-wait-for-terminal-pipeline-state}

გამოიყენეთ სტატუსის ტიპიზებული დამხმარე ბრძანება და წარმატება HTTP მოთხოვნის მიღებით ან რიგში ჩადგომით ნუ დაასკვნით. `--wait`-ით ბრძანება მთელ ქსელს ეკითხება და წარმატებით მხოლოდ მაშინ სრულდება, როცა ტრანზაქცია Applied არის.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` და `Expired` საბოლოო წარუმატებლობაა და არა წარმატების მდგომარეობა, რომელსაც ხელახალი ცდა სჭირდება. სანამ ტრანზაქციას შეცვლით ან ხელახლა ააგებთ, მათი მიზეზი ჩაიწერეთ.

### 4. შენახული ტრანზაქციის წაკითხვა {#_4-read-the-stored-transaction}

კონვეიერის სტატუსი პასუხობს კითხვას, დასრულდა თუ არა დამუშავება. ტრანზაქციის მოთხოვნა ამოწმებს, რომ დაშვებული ტრანზაქცია იმავე ჰეშით არის შენახული.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

ექსპლორერი იმავე ტრანზაქციის მეორე ხედია, რომელიც მხოლოდ წაკითხვისთვისაა. ის ჰეშს დიდი ასოებით და საკონტროლო ჯამით წერს: `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

საკუთარი ინსტრუქციების გასაგზავნად მათი JSON მასივი `tx stdin`-ს მილით (pipe) გადაეცით. CLI-ს ჩაწერის ნებისმიერი ბრძანება თავის ინსტრუქციებს გაგზავნის ნაცვლად ბეჭდავს, თუ `--emit-instructions`-ს დაუმატებთ, `--stdin-instructions` კი მილით გადაცემულ ინსტრუქციებს ბრძანების საკუთარი ინსტრუქციების წინ ათავსებს. ეს მაგალითი ორ ინსტრუქციას ერთ ატომურ ტრანზაქციაში აგზავნის:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

თუ ინსტრუქცია მდგომარეობას ცვლის, ბოლოს შეცვლილი ობიექტი მოითხოვეთ. მიღებული მდგომარეობის ასეთი წაკითხვები მოცემულია მაგალითებში [მეტამონაცემები](./metadata.md), [ურთიერთჩანაცვლებადი აქტივები](./fungible-assets.md) და [NFT](./nfts.md).

## შემოწმება {#verify}

შეამოწმეთ, რომ სამივე ჩანაწერი ერთსა და იმავე ჰეშზე თანხმდება და რომ ბლოკების მიმომხილველი აჩვენებს `Committed`-ს და არა `Rejected`-ს:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

გაგზავნის ქვითარი და საბოლოო სტატუსი ტესტის დასადასტურებლად შეინახეთ. ისინი ტრანზაქციის საჯარო მონაცემებს შეიცავს და არა ხელმოწერის გასაღებს.

## პრობლემების აღმოფხვრა {#troubleshooting}

- HTTP `202` ან რიგში ჩაყენების სტატუსი მხოლოდ დაშვებას ადასტურებს. ტიპიზებული სტატუსის შემოწმება განაგრძეთ, სანამ არ მიიღებთ Applied, Rejected ან Expired სტატუსს ან დადგენილი ტაიმაუტი არ ამოიწურება.
- თუ გაგზავნისას ჰეშის დაბრუნების შემდეგ ტაიმაუტი მოხდა, სხვა ტრანზაქციის აგებამდე ეს ჰეში მოითხოვეთ. ბრმად ხელახლა გაგზავნა ახალ შეფასებულ და ხელმოწერილ შიგთავსს ქმნის.
- გადახდას, რომელიც ორჯერ არ უნდა გაიგზავნოს, ხელი მოაწერეთ ბრძანებით `tx prepare --journal <DIR> < instructions.json`, შემდეგ კი გაგზავნეთ ბრძანებით `tx submit --journal <DIR>`. შეწყვეტის შემდეგ `tx resume` იმავე ხელმოწერილ ტრანზაქციას მიჰყვება და ახალს არასოდეს აგზავნის.
- საკომისიოს შეფასება შეიძლება ხელმოწერამდე იყოს უარყოფილი. შეამოწმეთ `--fee-payer authority`, უფლებამოსილი ანგარიშის XOR ბალანსი და ქსელის ID.
- `Rejected` ჩვეულებრივ მიუთითებს ინსტრუქციის შემოწმებაზე, უფლებებზე, საკომისიოებზე ან მოძველებულ მდგომარეობაზე. ეს წარუმატებელი შესრულების დაფიქსირებული დასტურია და ტრანსპორტის ხელახალ ცდად არ უნდა ჩაითვალოს.
- თუ ექსპლორერი Applied სტატუსის შემდეგ მაშინვე `404`-ს აბრუნებს, კვანძი, რომელსაც დაუკავშირდით, შეიძლება ერთი ბლოკით ჩამორჩებოდეს. წაკითხვა გაიმეორეთ; ტრანზაქცია ხელახლა არ გაგზავნოთ.
- თუ პრივილეგირებული ინსტრუქცია გენერირებულ ლოკალურ ქსელში მუშაობს, Taira კი მას უარყოფს, მიიღეთ Taira-ს ზუსტი უფლება ან სახელთა სივრცე, რომელსაც მმართველობა გამოყოფს. ლოკალური შედეგი საჯარო ქსელში უფლებამოსილებას არ იძლევა.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [ტრანზაქციის გაგზავნისა და საკომისიოს შეფასების იმპლემენტაცია დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [ტრანზაქციის დადასტურების იმპლემენტაცია და ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [ტრანზაქციები](/ka/blockchain/transactions.md)
- [CLI სახელმძღვანელო](/ka/get-started/operate-iroha-via-cli.md)
- [Torii-ს ენდპოინტები](/ka/reference/torii-endpoints.md)
