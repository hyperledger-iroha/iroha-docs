---
translation_locale: ka
translation_source: /reference/binaries.md
translation_source_hash: b27960bfc83d7cfc8bfb834979ff35da9bbcb6a99b883613fa71bb60eaa3aac9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-ს ბინარულ ფაილებთან მუშაობა {#working-with-iroha-binaries}

ეს გვერდი ხსნის, რას აკეთებს Iroha-ს თითოეული პროგრამა და როგორ ააწყოთ და გაუშვათ ის.

Iroha 3-ის ოპერატორის მუშაობა ოთხ ძირითად ბინარულ ფაილს ეყრდნობა:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/irohad) კვანძის დემონის გასაშვებად
- `iroha3d_taira` — Taira-ს ვალიდატორის კანონიკური გამშვები პროგრამა
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli) CLI-ისა და ოპერატორის ბრძანებებისთვის
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami) გასაღებებისთვის, გენეზისისთვის, ლოკალური ქსელებისა და პროფილებისთვის

რეპოზიტორია კონკრეტული ამოცანების ინსტრუმენტებსაც შეიცავს:

| ბინარული ფაილი | დანიშნულება |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama პაკეტების](/ka/guide/tutorials/musubi.md) მართვა |
| `koto` | Kotodama კონტრაქტების კომპილაცია და ტესტირება, ასევე ენის მხარდაჭერა რედაქტორებისთვის |
| `iroha_monitor` | რამდენიმე კვანძზე თვალყურის დევნება ტერმინალიდან |
| `izanami` | [ქაოსური ტესტების](/ka/guide/advanced/chaos-testing.md) გაშვება სატესტო კვანძების ქსელში |

## საწყისი კოდიდან აწყობა {#build-from-source}

საწყისი სამუშაო სივრცის ძირეული დირექტორიიდან:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

ამის შემდეგ release ბინარული ფაილები დირექტორიაში `target/release/` იქნება.

`kagami` და `iroha3d` ერთი და იმავე სამუშაო ასლიდან ააწყვეთ. `kagami localnet up` უშვებს მის გვერდით მდებარე ბინარულ ფაილს `iroha3d` და სხვა საწყისი კოდიდან აწყობილს უარყოფს.

ხელმისაწვდომი ბრძანებების სანახავად:

```bash
./target/release/iroha3d --help
./target/release/iroha3d_taira --help
./target/release/iroha --help
./target/release/kagami --help
```

## პირდაპირ რეპოზიტორიიდან გაშვება {#run-directly-from-the-repository}

თუ სისტემაში არაფრის გლობალურად ინსტალაცია არ გსურთ, გამოიყენეთ `cargo run`:

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run -p iroha_cli --bin iroha -- --help
cargo run -p iroha_kagami --bin kagami -- --help
```

## Docker იმიჯი {#docker-image}

საწყისი პროექტის სამუშაო სივრცე `kagami localnet generate`-სა და `kagami docker`-ს იყენებს სამუშაო ასლის კოდის შესაბამისი Docker Compose ფაილების გენერაციისთვის. იმიჯი იმავე Git რევიზიიდან უნდა იყოს აწყობილი, საიდანაც Kagami. ააწყვეთ იმიჯი ლოკალური ტეგით:

```bash
docker build -t hyperledger/iroha:dev .
```

გაუშვით CLI კონტეინერში:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

გაუშვით Kagami კონტეინერში:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

კვანძის გასაშვებად ჯერ ლოკალური ქსელი და Compose ფაილი შექმენით:

```bash
cargo run -p iroha_kagami --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run -p iroha_kagami --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet`-ში მდებარე ფაილები პირად გასაღებებს შეიცავს. კვანძების დირექტორიები უნდა ეკუთვნოდეს იმ მომხმარებლის ID-ს, რომლითაც კონტეინერში დემონი მუშაობს. Linux-ზე `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` პროექტს სწორი მფლობელობით ამზადებს.

თუ კონტეინერები არ გჭირდებათ, `kagami localnet up` ოთხი ვალიდატორის ქსელს პირდაპირ უშვებს და მართავს.

## რომელი ბინარული ფაილი გამოვიყენო? {#which-binary-should-i-use}

- `iroha3d` გამოიყენეთ, როცა კვანძებს უშვებთ ან მართავთ Taira-ს საჯარო ვალიდატორის ვერსიის გარეთ.
- `iroha3d_taira --sora` მხოლოდ Taira-ს ვალიდატორის კანონიკური განთავსებისთვის გამოიყენეთ; ის Taira-ს ჯაჭვის, საცავისა და შესრულების გარემოს ხელმომწერის პროფილს სავალდებულოდ აწესებს. ის მხოლოდ Unix სისტემებზე მუშაობს.
- `iroha` გამოიყენეთ რეესტრის მონაცემების მოსათხოვად, ტრანზაქციების გასაგზავნად ან ოპერატორის ენდპოინტების შესამოწმებლად.
- `kagami` გამოიყენეთ, როცა გასაღებები, გენეზისის მანიფესტები, პროფილების ნაკრებები ან ლოკალური ქსელის ფაილები გჭირდებათ.
