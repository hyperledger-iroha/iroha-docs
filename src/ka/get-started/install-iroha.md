---
translation_locale: ka
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# დამონტაჟება Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ka/reference/binaries.md)

აღნიშნული გვერდი მოიცავს Iroha 3 ინსტრუმენტების ჯაჭვისა და ბინარების ამჟამინდელი დამონტაჟების სამუშაო პროცესს, რომლებიც იყენებენ `hyperledger-iroha/iroha` სამუშაო სივრცეს ზემოთ.

პირდაპირ ჰოსტზე დასაყენებლად მიჰყევით ქვემოთ მოცემულ Rust-ის ინსტრუქციას. Docker-ის საშუალებით ოთხი ვალიდატორის გასაშვებად დაიწყეთ სახელმძღვანელოთი [Iroha 3-ის გაშვება](/ka/get-started/launch-iroha.md).

## 1. წინასწარი პირობები {#_1-prerequisites}

ჯერ დააინსტალირეთ ეს:

- [rustup](https://www.rust-lang.org/tools/install), ასე რომ ჩაკეტილი `rust-toolchain.toml` ინსტრუმენტის ჯაჭვი (`1.99.1`) დამონტაჟებულია ავტომატურად.
- `git`
- სასურველია Docker და Docker Compose ადგილობრივი მრავალმხრივი სწრაფი გაშვებისათვის.

## 2. კლონირება სამუშაო სივრცეში {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### დამატებითი სამუშაო გარემო Nix-ით {#optional-nix-development-shell}

თუ Nix-ს იყენებთ, სამუშაო გარემო საცავის ძირეული საქაღალდიდან გახსენით. Fenix გთავაზობთ Rust-ის სტაბილურ ვერსიას, რომელიც შეიძლება განსხვავდებოდეს `rust-toolchain.toml`-ში მითითებული ვერსიისგან. ეს ბრძანება არ ცვლის `flake.lock`-ს, ამიტომ დაუფიქსირებელი დამოკიდებულებები შეიძლება ყოველ გაშვებაზე შეიცვალოს.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

ხელსაწყოს დასამატებლად ფაილში [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) მოძებნეთ `devShells.default`. სიაში `nativeBuildInputs` ჩაწერეთ `jq` ცალკე ხაზზე `pkg-config`-ის შემდეგ. გაუშვით `exit`, ხელახლა გახსენით გარემო და ვერსია შეამოწმეთ ბრძანებით `jq --version`.

## 3. შექმენით სამუშაო ადგილი {#_3-build-the-workspace}

აშენეთ ყველაფერი:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

უფრო მცირე ოპერატორზე ორიენტირებული ნაგებობისთვის, შეადგინეთ მხოლოდ ძირითადი ბინარული:

[შენება წყაროდან](/ka/reference/binaries.md#build-from-source)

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

- `kagami localnet up` — მართვადი ლოკალური ქსელისთვის, რომელსაც Kagami უშვებს და ზედამხედველობს
- `kagami localnet generate` — ნატიური ლოკალური კვანძების სკრიპტებისთვის
- `kagami docker` Docker Compose-ისთვის, რომელიც წარმოიქმნა ლოკალურ ქსელის დირექტორიდან

გაგრძელება [გაშვება Iroha 3](/ka/get-started/launch-iroha.md).
