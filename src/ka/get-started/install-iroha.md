---
translation_locale: ka
translation_source: /get-started/install-iroha.md
translation_source_hash: 68ac4b20f6422b0ba86ceb26f3277e0641640c6414c5e0ef4b9ec5713e41a0d1
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha 3-ის ინსტალაცია {#install-iroha-3}

ეს გვერდი აღწერს Iroha 3-ის ინსტრუმენტებისა და ბინარული ფაილების ინსტალაციის მიმდინარე პროცესს საწყისი სამუშაო სივრციდან `hyperledger-iroha/iroha`.

## 1. წინაპირობები {#_1-prerequisites}

ჯერ დააინსტალირეთ:

- [rustup](https://www.rust-lang.org/tools/install), რომ `rust-toolchain.toml`-ში დაფიქსირებული ინსტრუმენტების ნაკრები (`1.99.1`) ავტომატურად დაინსტალირდეს
- `git`
- სურვილისამებრ, Docker და Compose v2 Linux-ზე, კონტეინერებში გაშვებული ლოკალური ქსელისთვის
- სურვილისამებრ, Python 3.11 ან უფრო ახალი და [ripgrep](https://github.com/BurntSushi/ripgrep) კონტრიბუტორის შემოწმებებისთვის

სამუშაო ასლში გაუშვით `make doctor`: ის ჩამოთვლის ყველაფერს, რაც აკლია, და ინსტალაციის ბრძანებასაც მიუთითებს.

## 2. სამუშაო სივრცის კლონირება {#_2-clone-the-workspace}

```bash
git clone https://github.com/hyperledger-iroha/iroha.git
cd iroha
```

## 3. სამუშაო სივრცის აწყობა {#_3-build-the-workspace}

ერთად ააწყვეთ დემონი, ბრძანების სტრიქონის კლიენტი და ქსელის ინსტრუმენტი, შემდეგ კი დაამატეთ ისინი `PATH`-ში:

```bash
cargo build -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` უშვებს და ამოწმებს იმ `iroha3d`-ს, რომელიც მის გვერდით დევს, ამიტომ ორივე ერთი და იმავე სამუშაო ასლიდან ააწყვეთ.

კონტრაქტების პაკეტებისთვის Kotodama-ს ინსტრუმენტებიც ააწყვეთ:

```bash
cargo build -p musubi -p kotodama_toolchain
```

ოპტიმიზებული ბინარული ფაილებისთვის დაამატეთ `--release` და `target/release` გამოიყენეთ:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

მიღებული ბინარული ფაილები იწერება დირექტორიაში `target/debug/` ან `target/release/`.

`cargo build --workspace` ყველა კრეიტს აკომპილირებს და დაახლოებით 20 წუთს გრძელდება. ის მხოლოდ მაშინ გჭირდებათ, როცა თავად Iroha-ზე მუშაობთ.

## 4. დაყენებული ინსტრუმენტების შემოწმება {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

ყველაზე ხშირად ეს ბინარული ფაილები დაგჭირდებათ:

| ბინარული ფაილი | დანიშნულება |
| --- | --- |
| `iroha3d` | კვანძის გაშვება |
| `iroha3d_taira` | Taira ვალიდატორის გაშვება ქსელის ფიქსირებული სტრუქტურით |
| `iroha` | რეესტრის წაკითხვა, ტრანზაქციების გაგზავნა და ოპერატორის ენდპოინტებზე მოთხოვნა |
| `kagami` | ლოკალური ქსელების გაშვება, კონტრაქტების განთავსება, გასაღებებისა და გენეზისის შექმნა |
| `musubi` | Kotodama კონტრაქტების პაკეტების აწყობა, ტესტირება, განთავსება და გამოძახება |
| `koto` | Kotodama-ს ცალკეული საწყისი ფაილების შემოწმება, კომპილაცია, ტესტირება და ფორმატირება |

## 5. არასავალდებულო ვარიანტი: ლოკალური ქსელი და Docker {#_5-optional-localnet-and-docker-path}

Kagami ქმნის ლოკალურ ქსელებს, რომლებიც სამუშაო ასლის კოდს შეესაბამება:

- `kagami localnet up` უშვებს და მართავს ოთხი ვალიდატორისგან შემდგარ ქსელს
- `kagami localnet generate` კვანძების კონფიგურაციებს, ხელმოწერილ გენეზისს, კლიენტის კონფიგურაციასა და გაშვება-გაჩერების სკრიპტებს თქვენ მიერ არჩეულ დირექტორიაში წერს
- `kagami docker` გენერირებული დირექტორიისთვის Docker Compose ფაილს ქმნის

განაგრძეთ გვერდით [Iroha 3-ის გაშვება](/ka/get-started/launch-iroha.md).
