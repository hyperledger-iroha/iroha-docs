---
translation_locale: ka
translation_source: /get-started/install-iroha.md
translation_source_hash: 514c984c88f577ed953c6a6402423cf2d006ff097c01bfbacdcc3bdaf74b321c
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# დამონტაჟება Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

აღნიშნული გვერდი მოიცავს Iroha 3 ინსტრუმენტების ჯაჭვისა და ბინარების ამჟამინდელი დამონტაჟების სამუშაო პროცესს, რომლებიც იყენებენ `hyperledger-iroha/iroha` სამუშაო სივრცეს ზემოთ.

## 1. წინასწარი პირობები {#_1-prerequisites}

ჯერ დააინსტალირეთ ეს:

- [rustup](https://www.rust-lang.org/tools/install), ასე რომ ჩაკეტილი `rust-toolchain.toml` ინსტრუმენტის ჯაჭვი (`1.93.1`) დამონტაჟებულია ავტომატურად.
- `git`
- სასურველია Docker და Docker Compose ადგილობრივი მრავალმხრივი სწრაფი გაშვებისათვის.

## 2. კლონირება სამუშაო სივრცეში {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

## 3. შექმენით სამუშაო ადგილი {#_3-build-the-workspace}

აშენეთ ყველაფერი:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

უფრო მცირე ოპერატორზე ორიენტირებული ნაგებობისთვის, შეადგინეთ მხოლოდ ძირითადი ბინარული:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

მოპოვებული ბინარიები იწერება `target/debug/` ან `target/release/`-ზე.

## 4. შემოწმეთ დამონტაჟებული ინსტრუმენტები. {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

ოთხი ბინარი, რომელიც ჩვეულებრივ გამოიყენებთ:

- `iroha3d` ქსელის კვანძის სტანდარტული დემონისთვის
- `iroha3d_taira` ერთპიროვნული პროტოკოლური სტანდარტის Taira ვალიდატორის გამშვებ აპარატისთვის
- `iroha` სამედიცინო CLI ხელმისაწვდომობა Torii და ოპერატორი API საბოლოო წერტილები
- `kagami` გასაღების, ბლოკჩეინის წარმოშობის ტექნიკური მანიფესტებისა და ლოკალური ქსელის პროფილისთვის

## 5. ვარიანტული Localnet და Docker გზა {#_5-optional-localnet-and-docker-path}

მიმდინარე წყაროზე მხარდაჭერილი ადგილობრივი ქსელის ნაკადი გენერირებულია Kagami. იგი წერს ქსელის კვანძების კონფიგურაციას, ბლოკჩეინის წარმოქმნის არტეფაქტებს, კლიენტის კონფიგურს, დამხმარე სკრიპტებს და ვარიანტულ ფაილს Compose, რომელიც შეესაბამება ამოწმებულ კოდს:

- `kagami localnet` ადგილობრივი ლოკალური ქსელის კვანძული სკრიპტებისათვის
- `kagami docker` Docker Compose-ისთვის, რომელიც წარმოიქმნა ლოკალურ ქსელის დირექტორიდან

გაგრძელება [გაშვება Iroha 3](/ka/get-started/launch-iroha.md).
