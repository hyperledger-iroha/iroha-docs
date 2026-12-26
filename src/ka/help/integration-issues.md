---
translation_locale: ka
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# ინტეგრაციის პრობლემების აღმოფხვრა {#troubleshooting-integration-issues}

ეს სექცია გთავაზობთ რჩევებს Iroha 3-ის ინტეგრაციის პრობლემების აღმოსაფხვრელად. თუ თქვენი პრობლემა აქ აღწერილი არ არის, დაგვიკავშირდით [Telegram](https://t.me/hyperledgeriroha)-ით.

## კლიენტი ვერ უკავშირდება {#client-cannot-connect}

შეამოწმეთ, რომ კლიენტის კონფიგურაცია კვანძის Torii მისამართზე მიუთითებს:

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI-ით შემოწმებისას იგივე ფაილი აშკარად გადაეცით:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

თუ კვანძი Docker-ში ან Kubernetes-ში მუშაობს, გამოიყენეთ ჰოსტის ან სერვისის მისამართი, რომელიც კლიენტის პროცესიდან ხელმისაწვდომია. კონტეინერის შიგნით `127.0.0.1` ჰოსტ კომპიუტერი არ არის.

Taira-ს საჯარო ტესტებისთვის ენდპოინტის ხელმოუწერელი შემოწმებით დაიწყეთ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

თუ ეს ბრძანებები `502`, TLS, DNS ან ტაიმაუტის შეცდომით სრულდება, ანგარიშის გასაღებების ან ტრანზაქციების შიგთავსის გამართვამდე მოაგვარეთ ქსელის ხელმისაწვდომობა ან დაელოდეთ საჯარო სატესტო ქსელის ენდპოინტს.

## ტრანზაქციები უარყოფილია {#transactions-are-rejected}

ტრანზაქციების შეცდომების უმეტესობას იდენტობის ან ავტორიზაციის შეუსაბამობა იწვევს:

- კლიენტი სხვა ქსელის `chain`-ს ან `network_id`-ს იყენებს, მაგალითად მას შემდეგ, რაც ახალი ლოკალური ქსელი შექმენით
- ანგარიში არც გენეზისშია რეგისტრირებული და არც წინა ტრანზაქციით
- ანგარიშს არ აქვს უფლების ტოკენი ან როლი, რომელსაც შემსრულებელი მოითხოვს
- ანგარიშს ტრანზაქციის საკომისიოს გადახდა არ შეუძლია
- დომენის ID-ში მონაცემთა სივრცე არ არის მითითებული, მაგალითად `domain.dataspace`

გაგზავნეთ სატესტო ტრანზაქცია. CLI-ს ყოველ ბრძანებას, რომელიც ტრანზაქციას აგზავნის, `--fee-payer` სჭირდება. გამართვისას გამოიყენეთ `--output-format text`, რათა შეცდომები უფრო ადვილად იკითხებოდეს:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## მოთხოვნები ცარიელ შედეგს აბრუნებს {#queries-return-empty-results}

მოთხოვნის ცარიელი შედეგი ყოველთვის არ ნიშნავს, რომ მოთხოვნა წარუმატებელი იყო. შეამოწმეთ:

- ტრანზაქცია, რომელსაც ობიექტი უნდა შეექმნა, დაფიქსირდა
- დომენის, აქტივის განსაზღვრების ან ანგარიშის მოთხოვნილი ID კანონიკურია
- გვერდებად დაყოფა ან ფილტრები მოსალოდნელ ჩანაწერს არ გამორიცხავს
- კლიენტი საჭირო ქსელთან არის დაკავშირებული და არა სხვა ლოკალურ ქსელთან

დომენების შესამოწმებლად ყველაზე ფართო მოთხოვნით დაიწყეთ:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## მოვლენების ან ბლოკების ნაკადი ნაადრევად წყდება {#event-or-block-streams-stop-early}

ბლოკებისა და მოვლენების ნაკადების მაგალითები Torii-ს ნაკადურ ენდპოინტებს ეყრდნობა. დარწმუნდით, რომ კვანძი კვლავ მუშაობს, შემდეგ კი ტაიმაუტით გამოსცადეთ:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` ამ დროის გასვლის შემდეგ მთელ გამოწერას ასრულებს, მაშინაც კი, თუ მოვლენები ჯერ კიდევ მოდის. `ledger blocks`-ს სჭირდება ანგარიში, რომელსაც `CanReadAllLedgerData` უფლება აქვს. ლოკალური ქსელის გენერირებულ კლიენტს ეს უფლება აქვს.

HTTP ინტეგრაციებისთვის შეადარეთ თქვენი ენდპოინტების გზები [Torii-ს ენდპოინტების](/ka/reference/torii-endpoints.md) მიმდინარე ცნობარს.
