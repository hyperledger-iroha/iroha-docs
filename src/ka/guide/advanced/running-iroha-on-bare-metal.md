---
translation_locale: ka
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha-ს გაშვება ფიზიკურ სერვერებზე {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

ეს პროცესი გამოიყენეთ, როცა კვანძების გაშვება Docker Compose-ის ნაცვლად პირდაპირ ჰოსტებზე გსურთ. Kagami ერთმანეთთან შეთანხმებულ გენეზისს, კვანძების კონფიგურაციებს, კლიენტის კონფიგურაციასა და გაშვება-გაჩერების სკრიპტებს წერს.

## 1. ბინარული ფაილების აწყობა {#_1-build-the-binaries}

Iroha-ს საწყისი სამუშაო სივრციდან:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

შედეგად მიიღება:

- `target/release/iroha3d` კვანძის დემონისთვის
- `target/release/iroha` CLI-ისთვის
- `target/release/kagami` გასაღებების, გენეზისის, ლოკალური ქსელისა და ქსელის გენერირებისთვის

## 2. ლოკალური ქსელის გენერირება {#_2-generate-a-local-network}

შექმენით Iroha 3-ის ოთხკვანძიანი ლოკალური ქსელი:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

გამოსავალი დირექტორია ახალი ან ცარიელი უნდა იყოს. შემდეგ ის შეიცავს გენერირებულ `genesis.json`-ს, `genesis.signed.nrt`-ს, თითო `peerN.toml` ფაილს ყოველი კვანძისთვის, `client.toml`-ს, დამხმარე სკრიპტებსა და გენერირებულ `README.md`-ს ამ ნაკრების ზუსტი ბრძანებებით. თითოეული კვანძის გასაღებები და მდგომარეობა `nodes/peerN/`-შია.

კვანძი `0` Torii-ს 8080 პორტზე ემსახურება, P2P-ს კი — 1337 პორტზე. ყოველი მომდევნო კვანძი მომდევნო პორტს იყენებს. მათ შესაცვლელად გამოიყენეთ `--base-api-port` და `--base-p2p-port`.

::: tip

`kagami localnet up` ქმნის და უშვებს ოთხვალიდატორიან ქსელს, რომელსაც Kagami თქვენ მაგივრად მართავს. გაშვებებს შორის რეესტრი ინახება. სამართავად გამოიყენეთ `kagami localnet status`, `logs` და `down`, გასაუქმებლად კი — `kagami localnet reset <NAME>`.

:::

## 3. კვანძების გაშვება {#_3-start-peers}

გენერირებული ერთჯერადი ლოკალური ქსელისთვის გენერირებული სკრიპტი გამოიყენეთ:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

დააყენეთ `IROHAD_BIN`, რომ აირჩიოთ `iroha3d` ბინარული ფაილი, რომელსაც სკრიპტი უშვებს. თითოეული კვანძი თავის ჟურნალს `peerN.log`-ში წერს.

თუ კვანძები პროცესების მართველში, მაგალითად, systemd-ში უნდა ჩართოთ, თითოეული `iroha3d --config <file>`-ით გაუშვით. თითოეული კვანძის კონფიგურაციის ფაილი, პირადი გასაღებები, საცავის დირექტორია და პორტები ცალ-ცალკე შეინახეთ.

## 4. ქსელის მართვა {#_4-operate-the-network}

გამოიყენეთ კლიენტის გენერირებული კონფიგურაცია:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

გენერირებული ლოკალური ქსელი ამ ბრძანებით გააჩერეთ:

```bash
bash ./localnet/stop.sh
```

## 5. კვანძების გაშვება ცალკეულ ჰოსტებზე {#_5-run-peers-on-separate-hosts}

ლოკალური ქსელი ყველა გასაღებს ერთ მანქანაზე ინახავს, ამიტომ ის მხოლოდ შემუშავებისთვის გამოიყენეთ. ცალკეული ჰოსტებისთვის `kagami node init` თითოეულზე გაუშვით, `kagami network create` კი — ერთხელ. პირადი გასაღები თავის ჰოსტს არ ტოვებს. მიჰყევით სექციას [პირველი ვალიდატორების შექმნა](/ka/guide/configure/peer-management.md#create-the-first-validators).

ახალი ქსელის პირველ გაშვებას ერთი დამატებითი ალამი სჭირდება:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

systemd unit-ში ეს ალამი არ ჩაწეროთ. ყოველი შემდგომი გაშვება მხოლოდ ამას იყენებს:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. შენიშვნები საწარმოო გარემოსთვის {#_6-production-notes}

- საწარმოო გარემოსთვის ახალი პირადი გასაღებები შექმენით და ისინი რეპოზიტორიის გარეთ შეინახეთ.
- ყოველ კვანძს ერთი და იგივე `network.toml` და გენეზისის ხელმოწერილი ფაილი მიეცით, რომ ისინი ვალიდატორებსა და მათ ფლობის მტკიცებულებებზე შეთანხმდნენ.
- შეცვლილი ფაილით ყოველი გაშვების წინ გაუშვით `iroha3d --config <file> --check-config`.
- სარეზერვო ასლებიდან კონსენსუსის უსაფრთხოების ჩანაწერები (`kura-sumeragi-records` მდგომარეობის დირექტორიაში) გამორიცხეთ. აღდგენილმა ძველმა ჩანაწერმა შეიძლება ვალიდატორს ორჯერ მისცეს ხმის მიცემის საშუალება.
- მოსასმენი მისამართები ჰოსტის ლოკალურ ინტერფეისებს მხოლოდ მაშინ მიაბით, როცა კვანძი სხვა მანქანებიდან ხელმისაწვდომი არ უნდა იყოს.
- Torii-ს გარეთ გასახსნელად, საბაზისო ავთენტიფიკაციისთვის, TLS-ისა და მოთხოვნების სიხშირის შეზღუდვისთვის შებრუნებული პროქსი ან ფაიერვოლი გამოიყენეთ.
- ნუ შეცვლით გენეზისს ან ვალიდატორების სიას ერთ კვანძზე. ისინი ქსელის არსებობის განმავლობაში უცვლელია.

კონტეინერებში ლოკალური შემუშავებისთვის გამოიყენეთ Docker Compose-ის პროცესი გვერდიდან [Iroha 3-ის გაშვება](../../get-started/launch-iroha.md).
