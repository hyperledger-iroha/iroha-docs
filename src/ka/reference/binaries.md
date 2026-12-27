---
translation_locale: ka
translation_source: /reference/binaries.md
translation_source_hash: ecd674127aaf7142b74649daf0ad9d487604512c3fa9e4b14fdbcf30078dd6ab
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# მუშაობა Iroha ბინარებით {#working-with-iroha-binaries}

Iroha 3 ოპერატორის სამუშაო მიმდინარეობა ოთხი ძირითადი ბინარის ირგვლივ ბრუნავს:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/irohad) ქსელის კვანძის დემონის გასაშვებად
- `iroha3d_taira` ერთპიროვნული პროტოკოლური სტანდარტის Taira ვალიდატორის გამშვებ აპარატისთვის
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_cli) სამედიცინო CLI და ოპერატორის ბრძანებები
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_kagami) საკვანძოების, ბლოკჩეინის წარმოქმნის, ლოკალურ ქსელებისა და პროფილებისთვის

## შენება წყაროდან {#build-from-source}

სამუშაო სივრცის ფესვიდან:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

შემდეგ გათავისუფლების ბინარიები ხელმისაწვდომია `target/release/`.

საბრძოლო ზედაპირის ინსპექტირებისათვის:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## გაშვება პირდაპირ საცავიდან {#run-directly-from-the-repository}

თუ გლობალურად არ გსურთ რაიმე დამონტაჟება, გამოიყენეთ `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker ფოტო {#docker-image}

აღმავალი სამუშაო სივრცე იყენებს `kagami localnet` და `kagami docker` წარმოქმნის Docker Compose ფაილები, რომლებიც შეესაბამება ამოწმებულ კოდს. `hyperledger/iroha:dev` გამოსახულება შეიძლება გამოყენებულ იქნას იმ გენერირებული ფაილებთან ერთად.

გაუშვით CLI კონტეინერში:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

გაშვება Kagami კონტეინერში:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

ქსელის კვანძის სტარტაპისთვის, შეიქმნას localnet და შეადგინეთ ფაილი ჯერ:

```bash
kagami localnet --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

## რომელი ბინარი უნდა გამოვიყენო? {#which-binary-should-i-use}

- გამოიყენეთ `iroha3d` როდესაც აწყობთ ან ოპერირებთ ქსელის კვანძებს საჯარო Taira ვალიდატორის გამოშვების გარეთ.
- გამოიყენეთ `iroha3d_taira --sora` მხოლოდ ერთი პროტოკოლური სტანდარტის Taira ვალიდატორის განთავსებისათვის; იგი აამოქმედებს Taira ჯაჭვის, შენახვის და გამშვები დროის ხელმომწერის პროფილს.
- გამოიყენეთ `iroha` როდესაც თქვენ უნდა გამოკითხოთ ბლოკჩეინის რეესტრი, წარადგინოთ ტრანზაქციები ან შეამოწმოთ ოპერატორის API საბოლოო წერტილები.
- გამოიყენეთ `kagami`, როდესაც გასაღებები, გენეზისის მანიფესტები, პროფილების პაკეტები ან ლოკალური ქსელის აქტივები გჭირდებათ.
