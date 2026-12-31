---
translation_locale: ka
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex+claude-opus-5-5
---

# Taira-სთან დაკავშირება {#connect-to-taira}

## შედეგი {#outcome}

შეამოწმეთ, რომ Taira ხელმისაწვდომია, კლიენტის ლოკალური კონფიგურაციიდან გამოიყვანეთ ანგარიშის კანონიკური I105 ID, ხელმომწერი სატესტო XOR-ით დააფინანსეთ და გაგზავნეთ ერთი სატესტო ტრანზაქცია, რომლის საკომისიოც წინასწარაა შეფასებული. ეს მაგალითი Minamoto-ზე ჩაწერას არასოდეს აგზავნის.

## წინაპირობები {#prerequisites}

- `curl`, `jq` და ბინარული ფაილები `iroha` და `kagami` გვერდიდან [Iroha 3-ის ინსტალაცია](/ka/get-started/install-iroha.md).
- `taira.client.toml`, შექმნილი Taira-ს ჯაჭვით, ქსელის ID-ით, ენდპოინტით, ანგარიშის პროფილითა და ცალკე სატესტო გასაღებით. მიჰყევით გვერდს [Taira-ს კლიენტის კონფიგურაციის შექმნა](/ka/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) და ეს ფაილი და მისი გასაღები ვერსიების კონტროლის სისტემაში არ შეიტანოთ.

## ნაბიჯები {#steps}

### 1. პროცესის მუშაობისა და მზადყოფნის გამიჯვნა {#_1-separate-liveness-from-readiness}

`/livez` და `/readyz` შემოწმების ენდპოინტებია და ჩვეულებრივ ტექსტს აბრუნებს, `/status` კი JSON-ს. მომუშავე კვანძმა `/readyz`-ზე შეიძლება სავსებით კანონზომიერად დააბრუნოს `503`, თუ კონსენსუსში მონაწილეობა ჯერ არ შეუძლია.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez` გამოიყენეთ მხოლოდ იმის დასადგენად, პასუხობს თუ არა პროცესი. ტრაფიკის დასაშვებად გამოიყენეთ `/readyz`. მისი `503` არის `service_unavailable` შეცდომის კონვერტი ბლოკერის დეტალების გარეშე, ამიტომ, სანამ მას გათიშვად მიიჩნევთ, გაუშვით ქვემოთ მოცემული დიაგნოსტიკა.

### 2. საჯარო დიაგნოსტიკის გაშვება {#_2-run-the-public-diagnostics}

ეს შემოწმება მხოლოდ კითხულობს და ხელმომწერის კონფიგურაციას არ ტვირთავს:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

ჩაწერაზე ნუ გადახვალთ, თუ დიაგნოსტიკა DNS-ის, TLS-ის, ჯაჭვის ან ენდპოინტის კრიტიკულ შეცდომას აჩვენებს. საჯარო რიგის გადავსება დროებითია; დაელოდეთ და შეზღუდული რაოდენობით სცადეთ ხელახლა.

### 3. Taira ანგარიშის ID-ის გამოყვანა საიდუმლოს დაბეჭდვის გარეშე {#_3-derive-the-taira-account-id-without-printing-a-secret}

კონფიგურაციიდან მხოლოდ საჯარო გასაღები წაიკითხეთ და შემდეგ Taira-ს I105 პროფილით დააკოდირეთ. ანგარიშის ID დომენს არ შეიცავს.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

შედეგი კანონიკური I105 მისამართია დომენის გარეშე. ისეთი სახელები, როგორიცაა `wallet@payments.universal`, ფსევდონიმებია და ანგარიშის მკაცრ ველებში გამოყენებამდე შესაბამისი ID უნდა დაადგინოთ.

### 4. სატესტო XOR-ის მიღება {#_4-claim-testnet-xor}

Taira საკომისიოს XOR-ით (`xor#universal`) იღებს. წაიკითხეთ სატესტო მონეტების გამცემის პოლიტიკა, მოამზადეთ ხელმოწერილი განაცხადი და გაგზავნეთ. თუ თქვენი ანგარიში არ არსებობს, გამცემი მას შექმნის; განაცხადის საკომისიოსაც თავად იხდის.

გამცემის პოლიტიკა ასახელებს საფასურის აქტივის მიმდინარე განსაზღვრებას. შეინარჩუნეთ მისი Base58 ID, ნაცვლად იმისა, რომ ID სხვა ქსელიდან ან ძველი გაშვებიდან დააკოპიროთ. პოლიტიკა ხელმოუწერელი აღმოჩენის მონაცემებია, ამიტომ ავტომატიზაციამ ყოველ პასუხს კი არ უნდა ენდოს, არამედ წინასწარ დააფიქსიროს მოსალოდნელი გამომცემი, აქტივის განსაზღვრება და თანხა.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` ხსნის გამცემის proof-of-work ამოცანას და ხელმოწერილ განაცხადს ახალ დირექტორიაში ინახავს. `submit` მას აგზავნის და შედეგს ელოდება. შემდეგ წაიკითხეთ ბალანსი:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` და მის შემდეგ `musubi wallet fund` იმავე სამუშაოს ორი ბრძანებით ასრულებს, გასაღებით, რომელსაც Musubi მართავს.

## შემოწმება {#verify}

გაგზავნეთ ჟურნალის ინსტრუქცია, შეინახეთ JSON ქვითარი და დაელოდეთ Applied ფინალურობას. ცხადად მითითებული არჩევანი `--fee-payer authority` ხელმოწერილი შიგთავსის ნაწილია, CLI კი ხელმოწერამდე საკომისიოს ზუსტ შეფასებას იღებს. რადგან `--no-wait` გამოტოვებულია, გაგზავნა დადასტურებას ელოდება; სტატუსის ცალკე წაკითხვა კონვეიერის საბოლოო მდგომარეობას ადასტურებს.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

ბოლო ბრძანება წარმატებით მხოლოდ მას შემდეგ სრულდება, რაც ტრანზაქცია საბოლოო მდგომარეობას `Applied` მიაღწევს. ჰეში ტესტის დამადასტურებელ მასალებში შეინახეთ; მასთან ერთად არასოდეს შეინახოთ პირადი გასაღები ან კლიენტის სრული კონფიგურაცია.

## პრობლემების აღმოფხვრა {#troubleshooting}

- `/livez`, `/health` და `/readyz` აბრუნებს `406`-ს, როდესაც მხოლოდ JSON-ს ითხოვთ, რადგან ისინი `text/plain`-ით პასუხობენ. გაგზავნეთ ზემოთ ნაჩვენები `Accept` სათაურები.
- `/readyz`-მა შეიძლება `503` დააბრუნოს მაშინაც, როცა `/livez` და `/status` მუშაობს. დაელოდეთ კვანძს; გასაღებების თავიდან გენერაცია მის მზადყოფნას არ შეცვლის.
- გამცემის `502` ან დროის ამოწურვა `submit`-ის დროს განაცხადის შედეგს უცნობს ტოვებს: ახალი განაცხადის მომზადების ნაცვლად გაუშვით `taira account faucet resume` იმავე კონფიგურაციითა და ჟურნალით. სამუშაოს მტკიცებულების მოძველებული საყრდენი `prepare`-ს ჩაშლის; თავიდან მოამზადეთ ახალ ჟურნალის დირექტორიაში.
- ქსელის ID-ის შეცდომა ნიშნავს, რომ Taira თავიდან გაუშვეს ან კონფიგურაცია სხვა ქსელისთვისაა. `network_id` შეადარეთ ოპერატორის გამოქვეყნებულ მნიშვნელობას.
- I105 პრეფიქსის შეცდომა ნიშნავს, რომ საჯარო გასაღები არასწორი პროფილით კოდირდა. ხელახლა გაუშვით `iroha tools address convert --profile taira`.
- საფასურის შეფასების უარყოფა, როგორც წესი, ნიშნავს, რომ უფლებამოსილი ანგარიში არ არის დაფინანსებული ან კონფიგურირებული `network_id` Taira-ს არ ეკუთვნის. გამოტოვებული `--fee-payer` ან `--metadata`-ში საფასურის გასაღები, მაგალითად `gas_asset_id`, შეფასებამდე ლოკალურად იწვევს შეცდომას.
- რეგისტრაცია, გამოშვება ან სახელთა სივრცის მართვა ქსელმა ამ ტესტის წარმატებით გავლის შემდეგაც შეიძლება უარყოს. ამ ოპერაციებს შესრულების გარემოს ცალკე უფლებები სჭირდება; თუ Taira-ზე წვდომა მონიჭებული არ გაქვთ, ისინი გენერირებულ ლოკალურ ქსელში გაიარეთ.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [Taira CLI-ის დიაგნოსტიკისა და კანარის შემოწმებების წყარო კოდი](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) და [გამცემის ბრძანებები](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs) დამაგრებული წყარო კოდის რევიზიისას
- [საკომისიოს აშკარა არჩევისა და CLI-დან გაგზავნის საწყისი კოდი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira-ს ანგარიშისა და სატესტო მონეტების გამცემის სახელმძღვანელო](/ka/get-started/sora-nexus-dataspaces.md)
- [კლიენტის კონფიგურაცია](/ka/guide/configure/client-configuration.md)
- [ტრანზაქციები](/ka/blockchain/transactions.md)
