---
translation_locale: ka
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 3-ის ინსტალაცია {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

ეს გვერდი აღწერს Iroha 3-ის ინსტრუმენტებისა და ბინარული ფაილების ინსტალაციის მიმდინარე პროცესს საწყისი სამუშაო სივრციდან `hyperledger-iroha/iroha`.

პირდაპირ ჰოსტზე დასაყენებლად მიჰყევით ქვემოთ მოცემულ Rust-ის ინსტრუქციას. Docker-ის საშუალებით ოთხი ვალიდატორის გასაშვებად დაიწყეთ სახელმძღვანელოთი [Iroha 3-ის გაშვება](/ka/get-started/launch-iroha.md#docker-kit).

## 1. წინაპირობები {#_1-prerequisites}

ჯერ დააინსტალირეთ:

- [rustup](https://www.rust-lang.org/tools/install), რომ `rust-toolchain.toml`-ში დაფიქსირებული ინსტრუმენტების ნაკრები (`1.99.1`) ავტომატურად დაინსტალირდეს
- `git`
- სურვილისამებრ, Docker და Compose v2 Linux-ზე, კონტეინერებში გაშვებული ლოკალური ქსელისთვის
- სურვილისამებრ, Python 3.11 ან უფრო ახალი და [ripgrep](https://github.com/BurntSushi/ripgrep) კონტრიბუტორის შემოწმებებისთვის

## 2. სამუშაო სივრცის კლონირება {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

სამუშაო ასლში გაუშვით `make doctor`: ის ჩამოთვლის ყველაფერს, რაც აკლია, და ინსტალაციის ბრძანებასაც მიუთითებს.

### დამატებითი სამუშაო გარემო Nix-ით {#optional-nix-development-shell}

თუ Nix-ს იყენებთ, სამუშაო გარემო საცავის ძირეული საქაღალდიდან გახსენით. Fenix გთავაზობთ Rust-ის სტაბილურ ვერსიას, რომელიც შეიძლება განსხვავდებოდეს `rust-toolchain.toml`-ში მითითებული ვერსიისგან. ეს ბრძანება არ ცვლის `flake.lock`-ს, ამიტომ დაუფიქსირებელი დამოკიდებულებები შეიძლება ყოველ გაშვებაზე შეიცვალოს.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

ხელსაწყოს დასამატებლად ფაილში [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) მოძებნეთ `devShells.default`. სიაში `nativeBuildInputs` ჩაწერეთ `jq` ცალკე ხაზზე `pkg-config`-ის შემდეგ. გაუშვით `exit`, ხელახლა გახსენით გარემო და ვერსია შეამოწმეთ ბრძანებით `jq --version`.

## 3. სამუშაო სივრცის აწყობა {#_3-build-the-workspace}

ერთად ააწყვეთ დემონი, ბრძანების სტრიქონის კლიენტი და ქსელის ინსტრუმენტი, შემდეგ კი დაამატეთ ისინი `PATH`-ში:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` უშვებს და ამოწმებს იმ `iroha3d`-ს, რომელიც მის გვერდით დევს, ამიტომ ორივე ერთი და იმავე სამუშაო ასლიდან ააწყვეთ.

კონტრაქტების პაკეტებისთვის Kotodama-ს ინსტრუმენტებიც ააწყვეთ:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

ოპტიმიზებული ბინარული ფაილებისთვის დაამატეთ `--release` და `target/release` გამოიყენეთ:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

მიღებული ბინარული ფაილები იწერება დირექტორიაში `target/debug/` ან `target/release/`.

`cargo build --workspace` ყველა კრეიტს აკომპილირებს და დაახლოებით 20 წუთს გრძელდება. ის მხოლოდ მაშინ გჭირდებათ, როცა თავად Iroha-ზე მუშაობთ.

## 4. დაყენებული ინსტრუმენტების შემოწმება {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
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
