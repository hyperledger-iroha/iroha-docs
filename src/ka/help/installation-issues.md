---
translation_locale: ka
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# ინსტალაციის პრობლემების აღმოფხვრა {#troubleshooting-installation-issues}

ეს სექცია გთავაზობთ რჩევებს Iroha 3-ის ინსტალაციის პრობლემების აღმოსაფხვრელად. თუ თქვენი პრობლემა აქ აღწერილი არ არის, დაგვიკავშირდით [Telegram](https://t.me/hyperledgeriroha)-ით.

## სწრაფი შემოწმებები {#quick-checks}

ინსტალაციის შეცდომების უმეტესობას ოთხი მიზეზიდან ერთ-ერთი აქვს:

- Rust-ის ინსტრუმენტების ნაკრები უფრო ძველია, ვიდრე საწყის სამუშაო სივრცეში დაფიქსირებული ვერსია
- `cargo` ან `rustc` `rustup`-ისგან განსხვავებულ ინსტალაციას იძახებს
- აკლია სისტემის აწყობის ინსტრუმენტები, მაგალითად C კომპილატორი, `pkg-config` ან CMake
- საწყისი კოდის რევიზიის შეცვლის შემდეგ გენერირებული ფრაგმენტები ან ლოკალური აწყობის არტეფაქტები მოძველდა

Iroha-ს საწყისი კოდის სამუშაო ასლში დაიწყეთ ასე:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

თუ `cargo metadata` შეცდომას აბრუნებს, `pnpm refresh:iroha --source /path/to/iroha`-ის გაშვებამდე ლოკალური ინსტრუმენტების ნაკრები გამართეთ, რადგან განახლებამ მონაცემთა მოდელის მიმდინარე სქემის გენერირებისთვის შეიძლება Kagami გამოიძახოს.

## Rust-ის ინსტრუმენტების ნაკრების პრობლემების აღმოფხვრა {#troubleshooting-rust-toolchain}

ზოგჯერ ყველაფერი გეგმის მიხედვით არ მიდის. განსაკუთრებით მაშინ, თუ `rust` სისტემაში დიდი ხნის წინ დააინსტალირეთ და მას შემდეგ არ განაახლეთ. მსგავსი პრობლემა Python-შიც შეიძლება გაჩნდეს: XKCD-ს ამის ცნობილი მაგალითი აქვს:

<div class="flex justify-center">

![კომიქსი Python-ის გარემოს პრობლემების აღმოფხვრაზე](/img/install-troubles.png)

</div>

### Rust-ის ვერსიის შემოწმება {#check-rust-version}

სამუშაო სივრცეში Rust 1.99.1 ვერსია `rust-toolchain.toml` ფაილშია დაფიქსირებული. ამ ვერსიის დასაყენებლად და შესამოწმებლად Iroha-ს საწყისი კოდის დირექტორიაში გაუშვით შემდეგი ბრძანებები.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

თუ სხვა ვერსიაა აქტიური, შეამოწმეთ `RUSTUP_TOOLCHAIN` ცვლადის მნიშვნელობა და `rustup override list` ბრძანების გამონატანი.

## Python-ის ინსტრუმენტების ნაკრების პრობლემების აღმოფხვრა {#troubleshooting-python-toolchain}

როცა [Python კლიენტის მომზადებისას](/ka/guide/tutorials/python.md) Python Wheel პაკეტს pip-ით აინსტალირებთ, შეიძლება მსგავსი შეცდომა მიიღოთ: `iroha_python-*.whl is not a supported wheel on this platform`.

ეს შეცდომა ნიშნავს, რომ wheel პაკეტი თქვენს სისტემას არ შეესაბამება ან pip მის ამოსაცნობად ზედმეტად ძველია. შეამოწმეთ, რომ Python 3.10 ან უფრო ახალი ვერსია გაქვთ და რომ wheel თქვენი ოპერაციული სისტემისა და CPU-ს ტიპისთვის არის აწყობილი. თუ wheel სხვა მანქანიდან დააკოპირეთ, ამ მანქანაზე ხელახლა ააწყვეთ.

თუ ორივე შეესაბამება, განაახლეთ `pip` აქტიურ ვირტუალურ გარემოში.

```bash
python -m pip install --upgrade pip
```

თუ პრობლემა რჩება, გთხოვთ, [დაგვიკავშირდეთ](/ka/help/) და გამონატანი გამოგვიგზავნოთ.

```bash
python --version
python -m pip --version
```
