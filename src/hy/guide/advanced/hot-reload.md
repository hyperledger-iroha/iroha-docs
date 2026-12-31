---
translation_locale: hy
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Iroha-ի տաք վերաբեռնում Docker կոնտեյներում {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Տաք վերաբեռնումն օգտագործեք միայն տեղային վրիպազերծման համար։ Սովորական տեղային մշակման համար նախընտրեք վերակառուցել պատկերը կամ գեներացված Docker Compose ծառայությունները վերագործարկել Kagami-ի նոր հավաքածուից։

Docker-ում նույն վերանայման գործարկվող ֆայլերով չորս վավերացնող հանգույց կառուցելու և գործարկելու համար հետևեք [Լանչում Iroha 3](/hy/get-started/launch-iroha.md#docker-kit) ուղեցույցին։

## Հանգույցի երկուական ֆայլի փոխարինում {#replace-the-peer-binary}

Հիմնական պահոցի աշխատանքային տարածքից կառուցեք Linux-ի դեմոնի երկուական ֆայլ։ Թիրախային հարթակը պետք է համապատասխանի պատկերի CPU-ի տեսակին և C գրադարանին, օրինակ՝

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Պատճենեք այն հանգույցի աշխատող կոնտեյներ, ապա վերագործարկեք այդ կոնտեյները՝

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Բոլոր հանգույցները պետք է աշխատեցնեն Iroha-ի նույն վերանայումը։ Տարբեր արձանագրություն կամ կատարման քաղաքականություն ունեցող հանգույցները հրաժարվում են միանալ իրար։

Կոնտեյների անունը ստուգելու համար օգտագործեք `docker ps`։ Գեներացված ծառայությունների հավաքածուում հանգույցների կոնտեյները սահմանված են `./docker-compose.yml`-ում։

## Գենեզիսի կրկնակի ամրագրում ժամանակավոր ցանցում {#recommit-genesis-in-a-disposable-network}

Հանգույցը գենեզիսն ամրագրում է միայն այն դեպքում, երբ դրա պահոցը դատարկ է։ Docker-ի ժամանակավոր ցանցի դեպքում կանգնեցրեք ծառայությունները, ջնջեք հին հավաքածուն՝ վիճակի հետ միասին, գեներացրեք նորը և կրկին գործարկեք՝

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Սա ջնջում է հին ցանցի մատյանը։ Compose ֆայլը պահեք հավաքածուի գրացուցակից դուրս, ինչպես ցույց է տրված։ `kagami docker`-ն աջակցում է միայն BLS-normal վալիդատորների, որոնք `localnet generate`-ի լռելյայն տարբերակն են։

Մի փոխարինեք գենեզիսը այն ցանցում, որի վիճակը պետք է պահպանվի։

## Սեփական կազմաձևման օգտագործում {#use-custom-configuration}

Հանգույցի կազմաձևումը TOML է։ Գեներացված հավաքածուն յուրաքանչյուր հանգույցի համար ունի մեկ ֆայլ՝ `peer0.toml`-ից մինչև `peer3.toml`։ Compose ֆայլը ներառում է դրանցից յուրաքանչյուրը՝ իր հեշի հետ միասին, և միացնում է հանգույցի բանալիներն ու վիճակը `./localnet/nodes/`-ից։

Կարգավորումը փոխելու համար խմբագրեք հանգույցի ֆայլը `./localnet`-ում, `kagami docker`-ը կրկին գործարկեք `--force`-ով և նորից գործարկեք ծառայությունները։ Մի խմբագրեք կոնտեյների ներսի պատճենը։ Գեներացված ֆայլերը պահեք միասին. հանգույցը մերժում է այն կազմաձևումը, որը չի համապատասխանում իր ստորագրված գենեզիսին։
