---
translation_locale: ka
translation_source: /guide/tutorials/rust.md
translation_source_hash: 4995a45ab8562c7edc4ae28152c5cbc44be30c66cdc7a0c122f0fcd62af80512
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Rust {#rust}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

Rust დანერგვა ცხოვრობს ძირითად სამუშაო სივრცეში და რჩება ყველაზე პირდაპირი გზა Iroha 3 კოდის ბაზასთან მუშაობისთვის.

## რა მიიღებთ {#what-you-get}

ამჟამად, ზემოაღნიშნული რეპოზიტორიის მონაცემებით:

- `iroha` Rust კლიენტის პროგრამული უზრუნველყოფის პაკეტი
- `iroha` CLI როგორც ყველაზე სრულყოფილი რეფერენციური კლიენტი
- საერთო მონაცემთა მოდელი, კრიპტო და Norito პროგრამული უზრუნველყოფის პაკეტები, რომლებიც გამოიყენება SDK ფენის მიერ

## რეკომენდებული საწყისი წერტილი {#recommended-starting-point}

პროექტის ამჟამინდელი მდგომარეობისთვის, დაიწყეთ რეფერენციით CLI და თვით სამუშაო სივრცე:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

განახორციელეთ რეფერენციური კლიენტი ჩანთებული შეტყობინებით კლიენტის კონფიგურაციით:

```bash
iroha --config ./defaults/client.toml ledger domain list --all
```

## შეეცადეთ Taira მხოლოდ წაკითხვა {#try-taira-read-only}

ამავე სამუშაო სივრცედან, სცადეთ საჯარო დიაგნოსტიკის დამხმარე Taira:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

მარშრუტის დონეზე შემოწმებისას გამოიყენეთ Torii JSON API პირდაპირ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

`taira.client.toml`-ის შექმნის შემდეგ იმავე ბინარს შეუძლია `iroha taira account`-ით ანგარიშის რეგისტრაცია და დაფინანსება, ასევე Taira-ზე ჩვეულებრივი ხელმოწერილი რეესტრის ბრძანებების გაგზავნა. ისინი ჩვეულებრივი ერთეულის ტესტებისგან ცალკე შეინახეთ, რადგან მათ სატესტო ტოკენების გამცემით დაფინანსებული ანგარიში და ცოცხალი სატესტო ქსელის ხელმისაწვდომობა სჭირდება.

## Rust კლიენტის პროგრამული უზრუნველყოფის პაკეტის გამოყენებით {#using-the-rust-client-crate}

დააჭირეთ Iroha Git რევიზია, რომელიც გამოიყენება თქვენს ქსელში:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "<IROHA_COMMIT>", package = "iroha" }
```

თუ თქვენ გჭირდებათ ყველაზე სრულყოფილი მაგალითები, თუ როგორ გამოიყენება Rust ზედაპირები პრაქტიკაში, შეამოწმეთ:

- `crates/iroha_cli`
- `crates/iroha/README.md`
- `crates/iroha_cli/README.md`

რეესტრის მიერ მართული ესქროს სამუშაო ნაკადებისთვის იხილეთ [ადგილობრივი აქტივების ესქრო](/ka/blockchain/escrow.md#rust-sdk). Rust-ის მონაცემთა მოდელს ამჟამად ყველაზე სრული ტიპიზებული დაფარვა აქვს მარკეტპლეისის ესქროს, აქტივების ზოგადი საკეტების, პირობითი ესქროს, მოთხოვნებისა და მოვლენებისთვის.

თქვენ შეგიძლიათ რეგენერაცია ადგილობრივი CLI დახმარება წერტილის დროში მონაცემების ნახვა ერთად:

```bash
iroha tools markdown-help > crates/iroha_cli/CommandLineHelp.md
```

## შენიშვნები {#notes}

- CLI ამჟამად უკეთეს დაფარვას იძლევა, ვიდრე დამოუკიდებელი პროგრამული უზრუნველყოფის პაკეტების დოკუმენტები.
- ოპერატორის სტილის ნაკადებისათვის, CLI დოკუმენტაცია ყველაზე აქტუალური წყაროა.
