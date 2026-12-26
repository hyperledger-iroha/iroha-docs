---
translation_locale: hy
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Տեղադրման խնդիրների լուծում {#troubleshooting-installation-issues}

Այս բաժինը խորհուրդներ է տալիս Iroha 3-ի տեղադրման խնդիրները լուծելու համար։ Եթե ձեր հանդիպած խնդիրն այստեղ նկարագրված չէ, կապվեք մեզ հետ [Telegram](https://t.me/hyperledgeriroha)-ով։

## Արագ ստուգումներ {#quick-checks}

Տեղադրման ձախողումների մեծ մասն ունի հետևյալ չորս պատճառներից մեկը՝

- Rust-ի գործիքաշար, որն ավելի հին է, քան հիմնական աշխատանքային տարածքում ամրակայված տարբերակը
- `cargo`-ն կամ `rustc`-ն մատնանշում է այլ տեղադրում, քան `rustup`-ը
- բացակայող համակարգային կառուցման գործիքներ, օրինակ՝ C կոմպիլյատոր, `pkg-config` կամ CMake
- սկզբնական կոդի վերանայումը փոխելուց հետո հնացած գեներացված հատվածներ կամ կառուցման տեղային արտեֆակտներ

Iroha-ի սկզբնական կոդի տեղային պատճենում սկսեք հետևյալից՝

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

Եթե `cargo metadata`-ն ձախողվում է, շտկեք տեղային գործիքաշարը, նախքան `pnpm refresh:iroha --source /path/to/iroha` գործարկելը, քանի որ թարմացումը կարող է կանչել Kagami-ն՝ տվյալների մոդելի ընթացիկ սխեման գեներացնելու համար։

## Rust գործիքաշարի խնդիրների լուծում {#troubleshooting-rust-toolchain}

Երբեմն ամեն ինչ չէ, որ ընթանում է ըստ պլանի։ Հատկապես եթե ձեր համակարգում վաղուց ունեիք `rust`, բայց չէիք թարմացրել այն։ Նման խնդիր կարող է առաջանալ Python-ում. XKCD-ն հայտնի օրինակ ունի այն մասին, թե ինչ տեսք կարող է դա ունենալ՝

<div class="flex justify-center">

![Կոմիքս Python-ի միջավայրի խնդիրների լուծման մասին](/img/install-troubles.png)

</div>

### Rust-ի տարբերակի ստուգում {#check-rust-version}

Աշխատանքային տարածքի `rust-toolchain.toml` ֆայլում ամրագրված է Rust-ի 1.99.1 տարբերակը։ Այդ տարբերակը տեղադրելու և ստուգելու համար Iroha-ի սկզբնական կոդի գրացուցակում գործարկեք հետևյալ հրամանները։

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Եթե ակտիվ է մեկ այլ տարբերակ, ստուգեք `RUSTUP_TOOLCHAIN` փոփոխականի արժեքը և `rustup override list` հրամանի ելքը։

## Python գործիքաշարի խնդիրների լուծում {#troubleshooting-python-toolchain}

Երբ [Python կլիենտի կարգավորման](/hy/guide/tutorials/python.md) ընթացքում pip-ով տեղադրում եք Python Wheel փաթեթը, կարող եք հանդիպել այսպիսի սխալի՝ `iroha_python-*.whl is not a supported wheel on this platform`։

Այս սխալը նշանակում է, որ wheel ֆայլը չի համապատասխանում ձեր համակարգին, կամ որ pip-ը չափազանց հին է այն ճանաչելու համար։ Ստուգեք, որ ունեք Python 3.10 կամ ավելի նոր տարբերակ, և որ wheel ֆայլը կառուցվել է ձեր օպերացիոն համակարգի և CPU-ի տիպի համար։ Եթե wheel ֆայլը պատճենել եք այլ մեքենայից, այն նորից կառուցեք այս մեքենայում։

Եթե երկուսն էլ համապատասխանում են, թարմացրեք `pip`-ը ակտիվ վիրտուալ միջավայրում։

```bash
python -m pip install --upgrade pip
```

Եթե խնդիրը շարունակվում է, [կապվեք մեզ հետ](/hy/help/) և հաղորդեք հրամանների ելքը։

```bash
python --version
python -m pip --version
```
