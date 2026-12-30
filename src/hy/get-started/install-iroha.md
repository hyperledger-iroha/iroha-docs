---
translation_locale: hy
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# տեղադրել Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Այս էջը ներառում է Iroha 3 գործիքների շղթայի եւ բինարների ներկա տեղադրման աշխատանքային հոսքը ՝ օգտագործելով վերեւում գտնվող `hyperledger-iroha/iroha` աշխատատեղը:

Անմիջապես հոսթի վրա տեղադրելու համար հետևեք ստորև բերված Rust-ի հրահանգներին։ Docker-ի միջոցով չորս վավերացնող հանգույց գործարկելու համար սկսեք [Iroha 3-ի գործարկում](/hy/get-started/launch-iroha.md) ուղեցույցից։

## 1. Նախապայմաններ {#_1-prerequisites}

Նախ տեղադրեք հետեւյալը.

- [rustup](https://www.rust-lang.org/tools/install), այնպես որ փակված `rust-toolchain.toml` գործիքային շղթան (`1.99.1`) տեղադրվում է ավտոմատ կերպով:
- `git`
- optionally, Docker եւ Docker Compose տեղական բազմակողմանի արագ մեկնարկի համար:

## 2. Կլոնիր աշխատանքային տարածքը {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### Nix-ի լրացուցիչ մշակման միջավայր {#optional-nix-development-shell}

Եթե օգտագործում եք Nix, բացեք միջավայրը պահոցի արմատային պանակից։ Fenix-ը տրամադրում է Rust-ի կայուն տարբերակը, որը կարող է տարբերվել `rust-toolchain.toml`-ում նշվածից։ Այս հրամանը չի փոխում `flake.lock` ֆայլը, ուստի չամրագրված կախվածությունները կարող են փոխվել գործարկումների միջև։

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Ծրագիր ավելացնելու համար [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) ֆայլում գտեք `devShells.default` բաժինը։ `nativeBuildInputs` ցանկում `pkg-config`-ից հետո առանձին տողում ավելացրեք `jq`։ Կատարեք `exit` հրամանը, նորից բացեք միջավայրը և ստուգեք տարբերակը `jq --version` հրամանով։

## 3. Կառուցեք աշխատանքային տարածքը {#_3-build-the-workspace}

Կառուցեք ամեն ինչ.

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Ավելի փոքր օպերատորների վրա կենտրոնացած կառուցվածքի համար կազմեք միայն հիմնական բինարները.

[Կառուցեք աղբյուրից](/hy/reference/binaries.md#build-from-source)

Բինարները գրվում են `target/debug/` կամ `target/release/` հասցեով:

## 4. Ստուգեք տեղադրված գործիքները {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Այն չորս բինարները, որոնք դուք սովորաբար օգտագործում եք հետեւյալն են.

- `iroha3d` ստանդարտ հանգույցային դեյմոնի համար
- `iroha3d_taira` քանոնիկ Taira վավերացնող գործարկիչի համար
- `iroha` ՝ CLI մուտքի համար Torii եւ օպերատորի վերջային կետերի:
- `kagami` բանալիների, գեներիզային գրքերի եւ տեղական ցանցի պրոֆիլների համար:

## 5. Ընտրովի տեղային ցանցի և Docker-ի ուղին {#_5-optional-localnet-and-docker-path}

Ներկայիս աղբյուրի աջակցությամբ տեղական ցանցային հոսքը ստեղծվում է Kagami: Այն գրում է հանգույցների կոնֆիգներ, գենեզիզ արվեստախաղեր, հաճախորդների կոնֆիդ, օգնական սցենարներ եւ ընտրանքային Compose ֆայլ, որը համապատասխանում է ստուգված կոդին.

- `kagami localnet up`՝ Kagami-ի մեկնարկած և վերահսկած կառավարվող տեղային ցանցի համար
- `kagami localnet generate`՝ տեղային հանգույցները անմիջապես աշխատեցնող սկրիպտների համար
- `kagami docker` Docker Compose համար, որը ստեղծվել է տեղական ցանցի ցուցակից

Շարունակեք [Բեռնելը Iroha 3](/hy/get-started/launch-iroha.md):
