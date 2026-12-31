---
translation_locale: ka
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha-ს ცხელი გადატვირთვა Docker კონტეინერში {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

ცხელი გადატვირთვა მხოლოდ ლოკალური გამართვისთვის გამოიყენეთ. ჩვეულებრივი ლოკალური შემუშავებისას უმჯობესია იმიჯის ხელახლა აწყობა ან გენერირებული Docker Compose სტეკის ხელახლა გაშვება Kagami-ს ახალი ნაკრებიდან.

Docker-ში ერთი და იმავე რევიზიის ბინარული ფაილებით ოთხი ვალიდატორის ასაწყობად და გასაშვებად მიჰყევით სახელმძღვანელოს [გაშვება Iroha 3](/ka/get-started/launch-iroha.md#docker-kit).

## კვანძის ბინარული ფაილის შეცვლა {#replace-the-peer-binary}

საწყისი სამუშაო სივრციდან Linux-ისთვის დემონის ბინარული ფაილი ააწყვეთ. სამიზნე პლატფორმა იმიჯის CPU-ის ტიპსა და C ბიბლიოთეკას უნდა ემთხვეოდეს, მაგალითად:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

დააკოპირეთ ის კვანძის მომუშავე კონტეინერში, შემდეგ კი ეს კონტეინერი გადატვირთეთ:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

ყველა კვანძმა Iroha-ს ერთი და იგივე რევიზია უნდა გაუშვას. კვანძები, რომელთა პროტოკოლი ან შესრულების პოლიტიკა განსხვავდება, ერთმანეთთან დაკავშირებაზე უარს ამბობს.

კონტეინერის სახელის დასაზუსტებლად გამოიყენეთ `docker ps`. გენერირებულ სტეკში კვანძების კონტეინერები `./docker-compose.yml`-ში განისაზღვრება.

## გენეზისის ხელახლა დაფიქსირება ერთჯერად ქსელში {#recommit-genesis-in-a-disposable-network}

კვანძი გენეზისს მხოლოდ მაშინ აფიქსირებს, როცა მისი საცავი ცარიელია. ერთჯერადი Docker ქსელისთვის გააჩერეთ სტეკი, წაშალეთ ძველი ნაკრები მისი მდგომარეობითურთ, შექმენით ახალი ნაკრები და თავიდან გაუშვით:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

ეს ძველი ქსელის რეესტრს შლის. Compose ფაილი ნაკრების დირექტორიის გარეთ შეინახეთ, როგორც ნაჩვენებია. `kagami docker` მხოლოდ BLS-normal ვალიდატორებს უჭერს მხარს; `localnet generate` ნაგულისხმევად სწორედ მათ იყენებს.

ნუ ჩაანაცვლებთ გენეზისს ქსელში, რომლის მდგომარეობაც უნდა შენარჩუნდეს.

## საკუთარი კონფიგურაციის გამოყენება {#use-custom-configuration}

კვანძის კონფიგურაცია TOML-ია. გენერირებულ ნაკრებში თითოეულ კვანძს ერთი ფაილი აქვს, `peer0.toml`-დან `peer3.toml`-მდე. Compose ფაილი თითოეულს მისი ჰეშით შეიცავს და კვანძის გასაღებებსა და მდგომარეობას `./localnet/nodes/`-დან ამაგრებს.

პარამეტრის შესაცვლელად შეცვალეთ კვანძის ფაილი `./localnet`-ში, ხელახლა გაუშვით `kagami docker` `--force`-ით და სტეკი ხელახლა გაუშვით. ნუ შეცვლით ასლს კონტეინერის შიგნით. გენერირებული ფაილები ერთად შეინახეთ: კვანძი უარს ამბობს კონფიგურაციაზე, რომელიც მის ხელმოწერილ გენეზისს არ ემთხვევა.
