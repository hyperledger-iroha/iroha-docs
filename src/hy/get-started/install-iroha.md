---
translation_locale: hy
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha 3-ի տեղադրում {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Այս էջը ներկայացնում է Iroha 3-ի գործիքաշարի և երկուական ֆայլերի տեղադրման ներկայիս ընթացքը՝ հիմնական `hyperledger-iroha/iroha` աշխատանքային տարածքի օգտագործմամբ։

Անմիջապես հոսթի վրա տեղադրելու համար հետևեք ստորև բերված Rust-ի հրահանգներին։ Docker-ի միջոցով չորս վավերացնող հանգույց գործարկելու համար սկսեք [Iroha 3-ի գործարկում](/hy/get-started/launch-iroha.md#docker-kit) ուղեցույցից։

## 1. Նախապայմաններ {#_1-prerequisites}

Նախ տեղադրեք հետևյալը՝

- [rustup](https://www.rust-lang.org/tools/install), որպեսզի `rust-toolchain.toml`-ում ամրակայված գործիքաշարը (`1.99.1`) տեղադրվի ավտոմատ կերպով
- `git`
- ըստ ցանկության՝ Docker և Compose v2 Linux-ում՝ կոնտեյներացված տեղային ցանցի համար
- ըստ ցանկության՝ Python 3.11 կամ ավելի նոր տարբերակ և [ripgrep](https://github.com/BurntSushi/ripgrep)՝ նախագծի մշակմանը մասնակցողների ստուգումների համար

## 2. Աշխատանքային տարածքի կլոնավորում {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

Սկզբնական կոդի տեղային պատճենում գործարկեք `make doctor`-ը՝ բացակայող բաղադրիչների ցանկը և յուրաքանչյուրը տեղադրող հրամանը տեսնելու համար։

### Nix-ի լրացուցիչ մշակման միջավայր {#optional-nix-development-shell}

Եթե օգտագործում եք Nix, բացեք միջավայրը պահոցի արմատային պանակից։ Fenix-ը տրամադրում է Rust-ի կայուն տարբերակը, որը կարող է տարբերվել `rust-toolchain.toml`-ում նշվածից։ Այս հրամանը չի փոխում `flake.lock` ֆայլը, ուստի չամրագրված կախվածությունները կարող են փոխվել գործարկումների միջև։

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Ծրագիր ավելացնելու համար [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) ֆայլում գտեք `devShells.default` բաժինը։ `nativeBuildInputs` ցանկում `pkg-config`-ից հետո առանձին տողում ավելացրեք `jq`։ Կատարեք `exit` հրամանը, նորից բացեք միջավայրը և ստուգեք տարբերակը `jq --version` հրամանով։

## 3. Աշխատանքային տարածքի կառուցում {#_3-build-the-workspace}

Միասին կառուցեք դեմոնը, հրամանի տողի կլիենտը և ցանցի գործիքը, ապա ավելացրեք դրանք ձեր `PATH`-ին՝

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami`-ն գործարկում և ստուգում է իր կողքին գտնվող `iroha3d`-ն, ուստի երկուսն էլ կառուցեք սկզբնական կոդի նույն տեղային պատճենից։

Պայմանագրերի փաթեթների համար կառուցեք նաև Kotodama-ի գործիքները՝

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Օպտիմացված երկուական ֆայլերի համար ավելացրեք `--release` և դրա փոխարեն օգտագործեք `target/release`-ը՝

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Ստացված երկուական ֆայլերը գրվում են `target/debug/` կամ `target/release/` գրացուցակում։

`cargo build --workspace`-ը կոմպիլացնում է բոլոր crate-ները և տևում է մոտ 20 րոպե։ Այն անհրաժեշտ է միայն այն դեպքում, երբ աշխատում եք հենց Iroha-ի կոդի վրա։

## 4. Տեղադրված գործիքների ստուգում {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

Սովորաբար կօգտագործեք հետևյալ երկուական ֆայլերը՝

| Երկուական ֆայլ | Ինչի համար է |
| --- | --- |
| `iroha3d` | գործարկել հանգույց |
| `iroha3d_taira` | գործարկել Taira վալիդատոր՝ իր ֆիքսված ցանցային կառուցվածքով |
| `iroha` | կարդալ մատյանը, ուղարկել գործարքներ և հարցումներ կատարել օպերատորի վերջնակետերին |
| `kagami` | գործարկել տեղային ցանցեր, տեղակայել պայմանագրեր, ստեղծել բանալիներ և գենեզիս |
| `musubi` | կառուցել, թեստավորել, տեղակայել և կանչել Kotodama պայմանագրերի փաթեթներ |
| `koto` | ստուգել, կոմպիլացնել, թեստավորել և ձևաչափել Kotodama-ի առանձին սկզբնական ֆայլեր |

## 5. Ընտրովի տարբերակ՝ տեղային ցանց և Docker {#_5-optional-localnet-and-docker-path}

Kagami-ն ստեղծում է տեղային ցանցեր, որոնք համապատասխանում են սկզբնական կոդի տեղային պատճենին՝

- `kagami localnet up`-ը ձեզ համար գործարկում և կառավարում է չորս վալիդատորից բաղկացած ցանց
- `kagami localnet generate`-ը ձեր ընտրած գրացուցակում գրում է հանգույցների կազմաձևման ֆայլերը, ստորագրված գենեզիսը, կլիենտի կազմաձևման ֆայլը և գործարկման ու կանգնեցման սկրիպտները
- `kagami docker`-ը գեներացված գրացուցակի համար գրում է Docker Compose ֆայլ

Շարունակեք [Iroha 3-ի գործարկում](/hy/get-started/launch-iroha.md) էջով։
