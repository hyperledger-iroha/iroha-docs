---
translation_locale: ka
translation_source: /help/integration-issues.md
translation_source_hash: b3ecb5b9ce1023ac098f32f26548c34f1be91a36316dd9680f7f9633f4f3be65
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# ინტეგრაციის პრობლემების აღმოფხვრა {#troubleshooting-integration-issues}

[ჩემი ტრანზაქცია გაჩერდა](./overview.md#transaction-stuck) · [ჩემი ბალანსი არ შეცვლილა](./overview.md#balance-unchanged) · [Taira-ს ონკანიდან თანხის მიღება ვერ მოხერხდა](./overview.md#faucet-failed)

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

::: details სწრაფი შემოწმებები · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` მხოლოდ იმის დასადგენად გამოიყენეთ, პასუხობს თუ არა პროცესი. ტრაფიკის მისაღებად გამოიყენეთ `/readyz`. ის პასუხობს `Ready`-ით ან `503`-ით და ერთი წინადადებით, რომელიც მიზეზს ასახელებს.

:::

Taira-ს საჯარო ტესტებისთვის ენდპოინტის ხელმოუწერელი შემოწმებით დაიწყეთ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

თუ ეს ბრძანებები `502`, TLS, DNS ან ტაიმაუტის შეცდომით სრულდება, ანგარიშის გასაღებების ან ტრანზაქციების შიგთავსის გამართვამდე მოაგვარეთ ქსელის ხელმისაწვდომობა ან დაელოდეთ საჯარო სატესტო ქსელის ენდპოინტს.

**შემოწმება**

შეამოწმეთ აპლიკაციის ჰოსტიდან. შეასწორეთ URL, დაელოდეთ `Ready` პასუხს და კვლავ წაიკითხეთ მონაცემები SDK-ით.

## ტრანზაქციები უარყოფილია {#transactions-are-rejected}

ტრანზაქციების შეცდომების უმეტესობას იდენტობის ან ავტორიზაციის შეუსაბამობა იწვევს:

- კლიენტი სხვა ქსელის `chain`-ს ან `network_id`-ს იყენებს, მაგალითად მას შემდეგ, რაც ახალი ლოკალური ქსელი შექმენით
- ანგარიში არც გენეზისშია რეგისტრირებული და არც წინა ტრანზაქციით
- ანგარიშს არ აქვს უფლების ტოკენი ან როლი, რომელსაც შემსრულებელი მოითხოვს
- ანგარიშს ტრანზაქციის საკომისიოს გადახდა არ შეუძლია
- დომენის ID-ში მონაცემთა სივრცე არ არის მითითებული, მაგალითად `domain.dataspace`

[ტრანზაქციები უარყოფილია](./overview.md#transaction-rejected)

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

[ჩემი ბალანსი არ შეცვლილა](./overview.md#balance-unchanged)

## მოვლენების ან ბლოკების ნაკადი ნაადრევად წყდება {#event-or-block-streams-stop-early}

ბლოკებისა და მოვლენების ნაკადების მაგალითები Torii-ს ნაკადურ ენდპოინტებს ეყრდნობა. დარწმუნდით, რომ კვანძი კვლავ მუშაობს, შემდეგ კი ტაიმაუტით გამოსცადეთ:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` ამ დროის გასვლის შემდეგ მთელ გამოწერას ასრულებს, მაშინაც კი, თუ მოვლენები ჯერ კიდევ მოდის. `ledger blocks`-ს სჭირდება ანგარიში, რომელსაც `CanReadAllLedgerData` უფლება აქვს. ლოკალური ქსელის გენერირებულ კლიენტს ეს უფლება აქვს.

[მოვლენების ან ბლოკების ნაკადი ნაადრევად წყდება](./overview.md#event-stream)

HTTP ინტეგრაციებისთვის შეადარეთ თქვენი ენდპოინტების გზები [Torii-ს ენდპოინტების](/ka/reference/torii-endpoints.md) მიმდინარე ცნობარს.
