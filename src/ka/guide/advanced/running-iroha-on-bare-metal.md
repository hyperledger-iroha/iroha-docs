---
translation_locale: ka
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 5c96f40aaf3eb4c9213165c4c00c339a3ec2159da95ffb15774bb4826b5c4194
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# გაშვება Iroha ფიზიკურ სერვერზე- ზე {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

გამოიყენეთ ეს სამუშაო ნაკადი, როდესაც გსურთ ქსელის პარების მართვა უშუალოდ მასპინძლებზე და არა Docker Compose. ამჟამინდელი წყარო ხე უზრუნველყოფს Kagami გენერატორებს, რომლებიც წერენ შესაბამის ბლოკჩეინის წარმოქმნას, ქსელის პარის კონფიგურაციას, კლიენტის კონფიგირებას და სტარტ / შეწყვეტის სკრიპტებს.

## 1. შექმენით ბინარები {#_1-build-the-binaries}

Iroha სამუშაო სივრცედან:

```bash
cargo build --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

ამან გამოიწვია:

- `target/release/iroha3d` ქსელის კვანძული დეიმონისათვის
- `target/release/iroha` CLI-ისათვის
- `target/release/kagami` საკვანძოების, ბლოკჩეინის გენეზის და ლოკალური ქსელის წარმოებისთვის

## 2. შექმენით ადგილობრივი ქსელი {#_2-generate-a-local-network}

შექმენით Iroha 3-ის ოთხკვანძიანი ლოკალური ქსელი:

```bash
kagami localnet --peers 4 --out-dir ./localnet
```

გამოსასვლელი დირექტორი შეიცავს გენერირებულ `genesis.json`, `genesis.signed.nrt`, ქსელის კვანძური ფაილები `config.toml`, `client.toml`, დამხმარე სკრიპტები და გენერაციული `README.md` ზუსტი ბრძანებების ამ ბუნდისთვის.

## 3. დაიწყეთ ქსელის კვანძები {#_3-start-peers}

გენერირებული ერთჯერადი ადგილობრივი ქსელისათვის, გამოიყენეთ გენერაციული სკრიპტი:

```bash
./localnet/start.sh
```

თუ თქვენ გჭირდებათ თითოეული ქსელის პარის გადამყვანა პროცესების მენეჯერში, როგორიცაა systemd , გამოიყენეთ საწყისი ბრძანება, რომელიც დაფიქსირებულია `./localnet/README.md` თითოეული ქსელური პარისთვის. შეინახეთ თითოეული ქსელი პარის `config.toml`, პირადი გასაღები, შენახვის დირექტორი და პორტები ცალკე.

## 4. ქსელის მართვა {#_4-operate-the-network}

გამოიყენეთ შექმნილი კლიენტის კონფიგურაცია:

```bash
iroha --config ./localnet/client.toml ledger domain list all
iroha --config ./localnet/client.toml --output-format text ops sumeragi status
```

შეაჩერეთ გენერირებული ადგილობრივი ქსელი:

```bash
./localnet/stop.sh
```

## 5. წარმოების შენიშვნები {#_5-production-notes}

- წარმოებისათვის ახალი კერძო გასაღები შექმნან და საცავის გარეთ შეინახონ.
- ყველა ქსელის კვანძე შეთანხმდეს იმავე ხელმოწერილი ბლოკჩეინის გენეზისის ტრანზაქციაზე, ტოპოლოგიაზე, საიმედო ქსელის კვანძებლებზე და დამტკიცებელზე PoPs.
- დააკავშიროთ მოსმენის მისამართები ჰოსტი-ლოკალური ინტერფეისებზე მხოლოდ მაშინ, როდესაც ქსელის კვანძი სხვა აპარატებიდან არ უნდა იყოს ხელმისაწვდომი.
- გამოიყენეთ Torii ექსპოზიციის, ძირითადი auth-ის, TLS და სიჩქარის შეზღუდვის საწინააღმდეგო პროქსია ან ფაირვუარი.
- ბლოკჩეინის წარმოშობის ან კონსენსუსის ტოპოლოგიის ცვლილებებს შეხედეთ კოორდინირებულ მიგრაციებად და არა ერთპიროვნული ფაილების რედაქტირებით.

კონტეინერული ადგილობრივი განვითარებისათვის გამოიყენეთ [გაშვება Iroha 3](../../get-started/launch-iroha.md) Docker Compose სამუშაო ნაკადი.
