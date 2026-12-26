---
translation_locale: hy
translation_source: /reference/binaries.md
translation_source_hash: b27960bfc83d7cfc8bfb834979ff35da9bbcb6a99b883613fa71bb60eaa3aac9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Աշխատանք Iroha-ի երկուական ֆայլերի հետ {#working-with-iroha-binaries}

Այս էջը բացատրում է, թե ինչ է անում Iroha-ի յուրաքանչյուր ծրագիր և ինչպես այն կառուցել ու գործարկել։

Iroha 3-ի օպերատորի աշխատանքը հիմնված է չորս հիմնական երկուական ֆայլերի վրա՝

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/irohad)՝ հանգույցի դեմոնն աշխատեցնելու համար
- `iroha3d_taira`՝ Taira-ի վալիդատորի կանոնիկ գործարկիչը
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli)՝ CLI-ի և օպերատորի հրամանների համար
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami)՝ բանալիների, գենեզիսի, տեղային ցանցերի և պրոֆիլների համար

Պահոցը պարունակում է նաև հատուկ խնդիրների համար նախատեսված գործիքներ՝

| Երկուական ֆայլ | Նպատակ |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama փաթեթների](/hy/guide/tutorials/musubi.md) կառավարում |
| `koto` | Kotodama պայմանագրերի կոմպիլացում և փորձարկում, ինչպես նաև լեզվի աջակցություն խմբագրիչներում |
| `iroha_monitor` | Մի քանի հանգույցի հետևում տերմինալից |
| `izanami` | [Քաոսային թեստերի](/hy/guide/advanced/chaos-testing.md) գործարկում փորձնական հանգույցների ցանցում |

## Կառուցում սկզբնական կոդից {#build-from-source}

Հիմնական աշխատանքային տարածքի արմատից՝

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Դրանից հետո թողարկման երկուական ֆայլերը հասանելի են `target/release/`-ում։

`kagami`-ն և `iroha3d`-ն կառուցեք նույն տեղային պատճենից։ `kagami localnet up`-ը գործարկում է իր կողքին գտնվող `iroha3d` երկուական ֆայլը և մերժում այլ սկզբնական կոդից կառուցվածը։

Հրամանների կազմը զննելու համար՝

```bash
./target/release/iroha3d --help
./target/release/iroha3d_taira --help
./target/release/iroha --help
./target/release/kagami --help
```

## Անմիջական գործարկում պահոցից {#run-directly-from-the-repository}

Եթե չեք ցանկանում որևէ բան գլոբալ տեղադրել, օգտագործեք `cargo run`՝

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run -p iroha_cli --bin iroha -- --help
cargo run -p iroha_kagami --bin kagami -- --help
```

## Docker պատկեր {#docker-image}

Հիմնական աշխատանքային տարածքը `kagami localnet generate`-ի և `kagami docker`-ի միջոցով գեներացնում է տեղային պատճենի կոդին համապատասխանող Docker Compose ֆայլեր։ Պատկերը պետք է կառուցված լինի Git-ի նույն վերանայումից, ինչ Kagami-ն։ Կառուցեք այն տեղային պիտակով՝

```bash
docker build -t hyperledger/iroha:dev .
```

CLI-ն գործարկեք կոնտեյներում՝

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami-ն գործարկեք կոնտեյներում՝

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Հանգույցները գործարկելու համար նախ գեներացրեք տեղային ցանց և Compose ֆայլ՝

```bash
cargo run -p iroha_kagami --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run -p iroha_kagami --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet`-ի ֆայլերը պարունակում են գաղտնի բանալիներ։ Հանգույցների գրացուցակների սեփականատերը պետք է լինի այն օգտատիրոջ ID-ն, որով դեմոնն աշխատում է կոնտեյներում։ Linux-ում `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>`-ը պատրաստում է նախագիծ՝ ճիշտ սեփականատերերով։

Եթե կոնտեյներներ պետք չեն, `kagami localnet up`-ն ուղղակիորեն գործարկում և կառավարում է չորս վալիդատորից բաղկացած ցանց։

## Ո՞ր երկուական ֆայլն օգտագործել {#which-binary-should-i-use}

- Օգտագործեք `iroha3d`-ն, երբ հանգույցներ եք գործարկում կամ շահագործում հանրային Taira-ի վալիդատորի թողարկումից դուրս։
- `iroha3d_taira --sora`-ն օգտագործեք միայն Taira վալիդատորի կանոնիկ տեղակայման համար. այն պարտադիր է դարձնում Taira-ի շղթայի, պահոցի և կատարման միջավայրի ստորագրողի պրոֆիլը։ Այն աշխատում է միայն Unix համակարգերում։
- Օգտագործեք `iroha`-ն, երբ պետք է հարցումներ կատարել մատյանում, ուղարկել գործարքներ կամ զննել օպերատորի վերջնակետերը։
- Օգտագործեք `kagami`-ն, երբ ձեզ անհրաժեշտ են բանալիներ, գենեզիսի մանիֆեստներ, պրոֆիլների հավաքածուներ կամ տեղային ցանցի ֆայլեր։
