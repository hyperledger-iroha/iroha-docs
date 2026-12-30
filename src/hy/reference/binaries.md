---
translation_locale: hy
translation_source: /reference/binaries.md
translation_source_hash: c2ff6d525d800bb1629c709f2272a374e0a5fc79222479c0cf7c89c2a8fc5d72
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Iroha բինարների հետ աշխատելը {#working-with-iroha-binaries}

Iroha 3 օպերատորի աշխատանքային հոսքը պտտվում է չորս հիմնական բինարների շուրջ.

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad) հանգույցային դեյմոնի գործարկման համար
- `iroha3d_taira` քանոնիկ Taira վավերացնող արձակիչի համար
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli)՝ CLI եւ օպերատորի հրամանների համար
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami) բանալիների, գենեզիզի, տեղական ցանցերի եւ պրոֆիլների համար:

## Կառուցեք աղբյուրից {#build-from-source}

Upstream աշխատատեղի արմատից.

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Դրանից հետո բինարների թողարկումը հասանելի է `target/release/`.

Հրամանատարի մակերեսը ստուգելու համար.

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Գործարկել ուղղակիորեն պահեստից {#run-directly-from-the-repository}

Եթե դուք չեք ցանկանում տեղադրել որեւէ բան գլոբալ մակարդակով, օգտագործեք `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Պատկերը {#docker-image}

Docker-ում նույն վերանայման գործարկվող ֆայլերով չորս վավերացնող հանգույց կառուցելու և գործարկելու համար հետևեք [Լանչում Iroha 3](/hy/get-started/launch-iroha.md) ուղեցույցին։

## Ո՞ր երկկողմը պետք է օգտագործեմ: {#which-binary-should-i-use}

- Օգտագործեք `iroha3d`, երբ սկսում եք գործարկել կամ գործում եք հանգույցները հանրային Taira վավերացողի թողարկմանից դուրս:
- Օգտագործեք `iroha3d_taira --sora` միայն քանոնիկ Taira հավաստիացնողի տեղակայման համար: Այն պարտադրում է Taira շղթայի, պահեստավորման եւ վազքի ժամանակի ստորագրող պրոֆիլը.
- Օգտագործեք `iroha` այն ժամանակ, երբ պետք է կատարեք հարցում գլխավոր գրասենյակը, ներկայացնեք գործարքներ կամ ստուգեք օպերատորի վերջային կետերը:
- Օգտագործեք `kagami` այն ժամանակ, երբ ձեզ անհրաժեշտ է բանալիներ, գենեզիզային մանիֆեսներ, պրոֆիլների փաթեթներ կամ տեղական ցանցի ակտիվներ:
