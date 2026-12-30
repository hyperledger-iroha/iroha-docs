---
translation_locale: ba
translation_source: /blockchain/domains.md
translation_source_hash: 8605a98701c7741baca2853dcf8c60075fa66e8d97cbd3c9a3e49bfc055f169f
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Домендар {#domains}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

Домендар `World` мәғлүмәттәрендә теркәлгән исемдәр киңлектәре тип атала. Хәҙерге Iroha 3 мәғлүмәт моделендә домен үҙенең атамаһы мәғлүмәт киңлеге менән квалификациялана, шуға күрә канон идентификаторы:

```text
domain.dataspace
```

Мәҫәлән, `payments.universal` `payments` доменды `universal` мәғлүмәт киңлеге эсендә атаған.

Бер мәғлүмәт киңлегендә ике банк айырым домендарға эйә була ала. Филиалдар ҙа үҙ домендарына эйә була ала. Уртаҡ бүләкләү программаһының доменын идара итеүҙе бер иҫәп яҙмаһына тапшырырға мөмкин. Һәр ҡушаматтың ҡайһы иҫәп яҙмаһына ҡарағанын айырым асыҡлағыҙ. Урындағы исемдәрҙең тап килеүе генә иҫәп яҙмаларының бер үк булыуын иҫбатламай.

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## Структураһы {#structure}

`Domain` теркәлгән исемлектә:

- `id`: мәғлүмәт киңлеге буйынса квалификациялы `DomainId`
- `logo`: домен логотибы өсөн факультатив `SoraFS` URI
- `metadata`: үҙаллы төп мәғәнәле метамәғлүмәт
- `owned_by`: доменға хужа булған иҫәп, ғәҙәттә уны теркәгән иҫәп

Бутстрап файҙалы йөкләмәһе ҡулланылған материализация домен `NewDomain`. Ул ташый `id`, факультатив `logo`, һәм башланғыс `metadata`. Йүгереү ваҡыты тулы `owned_by` ябай клиенттар был файҙалы йөкләмәне туранан-тура тапшыра алмай.

## Регистрация {#registration}

Ғәҙәти домен булдырыу декларатив ҡушамат ҡоролошо ағымын ҡуллана. Был SNS лизинг килешеүен, хужа мөмкинлектәрен, комиссия иҫәбе һаҡсыһын һәм домен рәтен бер атом `EnsureAlias` транзакцияһында тота. `Register::Domain` генез/bootstrap өҫкө йөҙө булып ҡала, ә `ledger domain` командаһының `register` аҫты командаһы юҡ.

SDK йәки инеү сервисы менән йәшерен булмаған `AliasSetupPlanRequestV1` ниәтен булдырығыҙ, һуңынан CLI уны тере торошҡа ҡаршы планлаштырығыҙ һәм шул уҡ планын тапшырығыҙ:

```bash
iroha --config ./defaults/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml ledger domain list all
```

Ниәттә `payments.universal`, уның мәғлүмәт киңлегенең һанлы идентификаторы, хужаның каноник I105 адресы, ҡуртым ваҡыты һәм ағымдағы ҡағиҙәләр менән түләү хаҡын тикшереү шарты күрһәтелә. План төҙөү өсөн `POST /v1/aliases/setup/plan` ҡулланыла; ҡайтҡан план билдәле сылбырға, вәкәләтле иҫәпкә, реестрҙың хәленә һәм ғәмәлдә булыу ваҡытына бәйләнгән. Доменды алып ташлау өсөн һаман [`Unregister`](/ba/blockchain/instructions.md#un-register) ҡулланыла.

Доменды булдырыу йәки алып ташлау өсөн домен менән идара итеүгә тейешле рөхсәт кәрәк. Домен метамәғлүмәттәре [`SetKeyValue` һәм `RemoveKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) менән яңыртыла ала, әгәр хакимиәт был доменды үҙгәртергә рөхсәткә эйә булһа.

## Taira менән һынап ҡарағыҙ. {#try-it-on-taira}

Хәҙерге ваҡытта асыҡ Taira тест селтәрендә күренә торған домендар исемлеген яҙығыҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Йәмәғәт юлдары каталогын мәғлүмәттәр киңлеге исемдәренә ҡайтарыу картаһы:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Домендың бармы-юҡмы икәнен тикшереү өсөн беренсе команданы ҡулланығыҙ. Мәғлүмәт киңлеге асыҡ, сикләнгән йәки төп юл артында ҡалғанын раҫларға кәрәк булғанда трасса каталогын ҡулланығыҙ.

Domain setup — fee-paying write. Taira-ла уны һынағанға тиклем [Taira-ла Testnet XOR алыу](/ba/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бүлегендәге faucet helper-ҙы `taira_faucet_claim.py` итеп һаҡлағыҙ, signer-ҙы public faucet аша финанслағыҙ һәм fee metadata ҡушығыҙ:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"
printf '{"gas_asset_id":"%s"}\n' "$TAIRA_FEE_ASSET" > taira.tx-metadata.json

iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml \
  --metadata ./taira.tx-metadata.json \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Ҡабатланған testnet эшләтеүҙәрендә уникаль домен исеме өсөн intent төҙөгөҙ һәм Taira-ның ғәмәлдәге policy һәм fee-asset quote guard-ын ҡулланығыҙ. localnet йәки Minamoto өсөн төҙөлгән plan-ды ҡабат ҡулланмағыҙ.

## Башҡа субъекттар менән мөнәсәбәттәр {#relationship-to-other-entities}

Домендар төркөмө башлыҡ объекттары һәм домен масштабланған мәғлүмәттәр өсөн исемдәр киңлек бирә. активтар билдәләмәләре домен-ҡвалификациялы идентификаторҙарҙы ҡуллана, ә һорауҙар домендарҙы исемлеккә индерә йәки таба ала. Доменға сикләнгән объекттар. Хәҙерге мәғлүмәттәр моделендә иҫәптәрҙең үҙендә домен юҡ, әммә иҫәптәр домендарға эйә була һәм уларҙың билдәләмәләре домендар аҫтында йәшәй торған активтарҙы һаҡлай ала.

Шулай уҡ ҡарағыҙ:

- [Донъя](/ba/blockchain/world.md)
- [Активтар](/ba/blockchain/assets.md)
- [Метамәғлүмәттәре](/ba/blockchain/metadata.md)
- [Исем йөрөтөү ҡағиҙәләре](/ba/reference/naming.md)
