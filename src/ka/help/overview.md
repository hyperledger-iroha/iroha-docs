---
translation_locale: ka
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# პრობლემების აღმოფხვრა {#troubleshooting}

გამოიყენეთ ერთი და იმავე ქსელის URL და კლიენტის კონფიგურაცია. შეცვალეთ `<…>`-ში ჩასმული მნიშვნელობები.

[მოვიდა ჩემი გადახდა?](/ka/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3-ის გაშვება](/ka/get-started/launch-iroha.md) · [ოპერაციული სახელმძღვანელოები](/ka/guide/best-practices/operations.md#runbooks) · [მხარდაჭერის მიღება](./index.md#community)

<DiagnosticGuide />

## ჩემი ტრანზაქცია გაჩერდა {#transaction-stuck}

თუ გაგზავნისას ჰეშის დაბრუნების შემდეგ ტაიმაუტი მოხდა, სხვა ტრანზაქციის აგებამდე ეს ჰეში მოითხოვეთ. ბრმად ხელახლა გაგზავნა ახალ შეფასებულ და ხელმოწერილ შიგთავსს ქმნის.

::: details სწრაფი შემოწმებები · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

ბოლო ბრძანება წარმატებით მხოლოდ მას შემდეგ სრულდება, რაც ტრანზაქცია საბოლოო მდგომარეობას `Applied` მიაღწევს. ჰეში ტესტის დამადასტურებელ მასალებში შეინახეთ; მასთან ერთად არასოდეს შეინახოთ პირადი გასაღები ან კლიენტის სრული კონფიგურაცია.

:::

HTTP `202` ან რიგში ჩაყენების სტატუსი მხოლოდ დაშვებას ადასტურებს. ტიპიზებული სტატუსის შემოწმება განაგრძეთ, სანამ არ მიიღებთ Applied, Rejected ან Expired სტატუსს ან დადგენილი ტაიმაუტი არ ამოიწურება.

[ტრანზაქციების გაგზავნა და შემოწმება](/ka/cookbook/submit-and-verify-transactions.md#verify)

## ტრანზაქციები უარყოფილია {#transaction-rejected}

`Rejected` ნიშნავს, რომ შესრულება ვერ მოხერხდა. წაიკითხეთ უარის მიზეზი, სანამ შეცვლით ინსტრუქციას, ნებართვებს, საკომისიოს გადახდის წესს ან მდგომარეობას, რომელზეც ინსტრუქციაა დამოკიდებული.

::: details სწრაფი შემოწმებები · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

საკომისიოს შეფასება შეიძლება ხელმოწერამდე იყოს უარყოფილი. შეამოწმეთ `--fee-payer authority`, უფლებამოსილი ანგარიშის XOR ბალანსი და ქსელის ID.

:::

**შემოწმება**

აღმოფხვერით მითითებული მიზეზი. თუ ხელახლა ცდა ნებადართულია, ახალი ჰეშით შეამოწმეთ სტატუსი `Applied`.

[ტრანზაქციები უარყოფილია](./integration-issues.md#transactions-are-rejected)

## ჩემი ბალანსი არ შეცვლილა {#balance-unchanged}

შეამოწმეთ ქსელი, მიმღები და აქტივი. `Applied` სტატუსის შემდეგ შეადარეთ ბალანსი მოსალოდნელ თანხას. მაგალითი კითხულობს XOR-ის ბალანსს.

::: details სწრაფი შემოწმებები · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

თუ ექსპლორერი Applied სტატუსის შემდეგ მაშინვე `404`-ს აბრუნებს, კვანძი, რომელსაც დაუკავშირდით, შეიძლება ერთი ბლოკით ჩამორჩებოდეს. წაკითხვა გაიმეორეთ; ტრანზაქცია ხელახლა არ გაგზავნოთ.

[მოთხოვნები ცარიელ შედეგს აბრუნებს](./integration-issues.md#queries-return-empty-results)

## SDK ვერ უკავშირდება ქსელს {#sdk-connection}

შეამოწმეთ აპლიკაციის ჰოსტიდან. შეასწორეთ URL, დაელოდეთ `Ready` პასუხს და კვლავ წაიკითხეთ მონაცემები SDK-ით.

::: details სწრაფი შემოწმებები · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` მხოლოდ იმის დასადგენად გამოიყენეთ, პასუხობს თუ არა პროცესი. ტრაფიკის მისაღებად გამოიყენეთ `/readyz`. ის პასუხობს `Ready`-ით ან `503`-ით და `service_unavailable` შეცდომით, რომელიც მიზეზს არ ასახელებს. თუ `503` მიიღეთ, ნახეთ `/status` და კვანძის ჟურნალი.

:::

თუ კვანძი Docker-ში ან Kubernetes-ში მუშაობს, გამოიყენეთ ჰოსტის ან სერვისის მისამართი, რომელიც კლიენტის პროცესიდან ხელმისაწვდომია. კონტეინერის შიგნით `127.0.0.1` ჰოსტ კომპიუტერი არ არის.

[კლიენტი ვერ უკავშირდება](./integration-issues.md#client-cannot-connect)

## Taira-ს ონკანიდან თანხის მიღება ვერ მოხერხდა {#faucet-failed}

სატესტო მონეტების გამცემის `503` კოდით `account_faucet_disabled` ნიშნავს, რომ ამ განთავსებას გამცემი არ აქვს. `502`-ის ან ტაიმაუტის შემთხვევაში დაელოდეთ სერვისის აღდგენას. თუ `submit` შეწყდა, ახალი განაცხადის მომზადებამდე არსებული განაცხადი გააგრძელეთ ბრძანებით `taira account faucet resume --journal ./taira-faucet-journal`.

::: details სწრაფი შემოწმებები · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

წესებში მითითებულია გამომშვები, აქტივი და რაოდენობა. `prepare` და `submit` ბრძანებების შესრულების შემდეგ დარწმუნდით, რომ მოთხოვნილი რაოდენობა ბალანსზე აისახა.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[სატესტო XOR-ის მიღება](/ka/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## მოვლენების ან ბლოკების ნაკადი ნაადრევად წყდება {#event-stream}

მოვლენა `stream_error` ნიშნავს, რომ სერვერმა ჩამორჩენა ან ნაკადის დამასრულებელი სხვა მდგომარეობა აღმოაჩინა. Torii ამ მოვლენას ერთხელ აგზავნის და ნაკადს ხურავს.

::: details სწრაფი შემოწმებები · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

მოითხოვეთ მოვლენების ნაკადი, შეცდომის პასუხებისთვის კი სათადარიგოდ მიუთითეთ JSON. curl-ის ბუფერიზაცია გამორთეთ. ბრძანება 15 წამის შემდეგ სრულდება; წყნარ პერიოდში მხოლოდ კავშირის შემანარჩუნებელი კომენტარების მიღება ნორმალურია.

:::

`Last-Event-ID` არ გაგზავნოთ. Torii-ს SSE ენდპოინტი მოვლენებს მიმდინარე რეჟიმში ყველა მიმღებს უგზავნის; ის არ არის ჟურნალი, საიდანაც წარსული მოვლენების ხელახლა მიღება შეიძლება, და ასეთ მოთხოვნებს უარყოფს.

გახსენით ახალი ნაკადი და გამოტოვებული მონაკვეთის შესავსებად მოითხოვეთ რეესტრის მიმდინარე მდგომარეობა. შემდეგი მოვლენა იმავე ობიექტის პირდაპირი წაკითხვის შედეგს შეადარეთ.

[მოვლენების ნაკადის მიღება](/ka/cookbook/stream-events.md#verify)

## ჩემი კვანძი ბლოკებს არ ქმნის {#no-blocks}

`blocks` რეესტრის სიმაღლეა, `peers` დაკავშირებულ კვანძებს ითვლის, `queue_size` კი — მომლოდინე ტრანზაქციებს. ვალიდატორები ცარიელ ბლოკებს არ ქმნიან, ამიტომ უმოქმედო ქსელში უცვლელი სიმაღლე ნორმალურია.

::: details სწრაფი შემოწმებები · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

თუ რიგში სამუშაოა და სიმაღლე ყველგან უცვლელია, შეამოწმეთ კვორუმი და აღადგინეთ კავშირი. თუ ბლოკების დაფიქსირება არ განახლდა, აცნობეთ მორიგე ჯგუფს.

[შეჩერებული კონსენსუსი](/ka/guide/best-practices/operations.md#stalled-consensus) · [რიგის შევსება](/ka/guide/best-practices/operations.md#queue-saturation) · [ახალი ქსელი ბლოკებს არ ქმნის](./deployment-issues.md#new-network-creates-no-blocks)

## გასაღებების შემოწმება {#check-the-keys}

`iroha3d --config <file> --check-config` იტყობინება, თუ პირადი გასაღები `public_key`-ს არ შეესაბამება.

::: details სწრაფი შემოწმებები · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

ამოწმებს საბოლოო კონფიგურაციასა და გენეზისის ხელმისაწვდომ მასალას, შემდეგ კი ქსელის სოკეტების გახსნის გარეშე სრულდება. დემონი ბეჭდავს `Ready`-ს, როცა კონფიგურაცია და გენეზისი სწორია, ან `Pending`-ს, როცა კონფიგურაცია სწორია, მაგრამ გენეზისის ბლოკი ლოკალურად ხელმისაწვდომი არ არის. როგორც ნამდვილი გაშვებისას, SoraNet-ის ტრანსპორტის ან ნაკადური გადაცემის იდენტობა, თუ ის აკლია, ჯერ იქმნება.

:::

- [`public_key`](/ka/reference/peer-config/params.md#param-public-key) და გასაღები კვანძის ფაილში `secrets/validator.key`
- [`trusted_peers`](/ka/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ka/reference/peer-config/params.md#param-trusted-peers-pop), რომელიც ყველა ვალიდატორისთვის გასაღების ფლობის მტკიცებულებას უნდა შეიცავდეს

[კონფიგურაციის პრობლემების აღმოფხვრა](./configuration-issues.md)
