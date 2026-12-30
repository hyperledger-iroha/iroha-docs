---
translation_locale: ka
translation_source: /get-started/launch-iroha.md
translation_source_hash: db0f6f898e6da00ed80dc4c628403b0087c8f94b6ba144661828a082882f4ea9
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# გაშვება Iroha 3 {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

ეს გვერდი გადის მიმდინარე ადგილობრივი ქსელის ნაკადში Iroha 3 გამოყენებით სამუშაო სივრცის დეფოლტური აქტივები ზემოთ განლაგებული რეპროდუქციისგან.

## 1. შექმნას ადგილობრივი მრავალმხრივი ქსელი {#_1-generate-a-local-multi-peer-network}

მიმდინარე Kagami კოდიდან შექმენით ოთხკვანძიანი ლოკალური ქსელი:

```bash
kagami localnet --peers 4 --out-dir ./localnet
```

გამომავალი დირექტორი შეიცავს შედარებულ ქსელის კვანძთა კონფიგურაციებს, `genesis.json`, `genesis.signed.nrt`, `client.toml` და დამხმარე სcripts.

ადგილობრივი სიგარეტის ტესტისთვის, დაიწყეთ წარმოქმნილი ქსელის კვანძები პირდაპირ:

```bash
./localnet/start.sh
```

კონტეინერიზებული განხორციელებისათვის, შეიქმნას Compose იმავე localnet დირექტორიდან:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml \
  --force

docker compose -f ./docker-compose.yml up
```

გათვალისწინებით გენერირებული სტეიკი აჩვენებს:

- კვანძების P2P პორტები `1337`-დან `1340`-მდე
- Torii HTTP პორტები `8080` - `8083`
- მზა კლიენტის კონფიგურაცია `./localnet/client.toml`

## 2. შეამოწმეთ, არის თუ არა ქსელი მოქმედი {#_2-verify-that-the-network-is-up}

შეამოწმეთ სტატუსის API საბოლოო წერტილი პირველი ქსელის თანასწორზე:

```bash
curl http://127.0.0.1:8080/status
```

სტატისტიკური ჯანმრთელობის შემოწმებისას ასევე გამოიყენება:

```bash
curl http://127.0.0.1:8080/status/blocks
```

თქვენ შეგიძლიათ დაუყოვნებლივ მიუთითოთ CLI შეკრული კლიენტის კონფიგურაციის:

```bash
iroha --config ./localnet/client.toml ledger domain list all
```

## 3. Nexus პროფილი {#_3-nexus-profile}

რეპოზიტორი ასევე გზავნის SORA Nexus ორიენტირებულ კონფიგურაციის პროფილი `defaults/nexus/` ქვეშ.

Nexus პროფილის მქონე მშობლიური ქსელის პერის ჩასატარებლად:

```bash
iroha3d --sora --config ./defaults/nexus/config.toml
```

გამოიყენეთ `defaults/nexus/client.toml` ამ პროფილისთვის CLI წვდომისათვის.

## 4. შეაჩერეთ ადგილობრივი ქსელი {#_4-stop-the-local-network}

ადგილობრივი გენერირებული ლოკალური ქსელისათვის:

```bash
./localnet/stop.sh
```

წარმოქმნილი კომპოსის სტაკისთვის:

```bash
docker compose -f ./docker-compose.yml down
```

შემდეგ, რაც ქსელი ამოქმედდება, განაგრძეთ [ოპერირება Iroha 3 მეშვეობით CLI](/ka/get-started/operate-iroha-via-cli.md).
