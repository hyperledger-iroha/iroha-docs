---
translation_locale: hy
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha 3-ի տեղադրում {#install-iroha-3}

Այս էջը ներկայացնում է Iroha 3-ի գործիքաշարի և երկուական ֆայլերի տեղադրման ներկայիս ընթացքը՝ հիմնական `hyperledger-iroha/iroha` աշխատանքային տարածքի օգտագործմամբ։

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
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

Սկզբնական կոդի տեղային պատճենում գործարկեք `make doctor`-ը՝ բացակայող բաղադրիչների ցանկը և յուրաքանչյուրը տեղադրող հրամանը տեսնելու համար։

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
