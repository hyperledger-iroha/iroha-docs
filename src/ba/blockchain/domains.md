---
translation_locale: ba
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Домендар {#domains}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

Домендар — `World` объектында теркәлгән һәм үҙ исеме булған исемдәр киңлектәре. Домендың тулы исеменә ул ҡараған мәғлүмәт киңлеге инә, шуға күрә каноник идентификатор түбәндәгесә яҙыла:

```text
domain.dataspace
```

Мәҫәлән, `payments.universal` — `universal` мәғлүмәт киңлегендәге `payments` доменының исеме.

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

## Төҙөлөшө {#structure}

Теркәлгән `Domain` түбәндәгеләрҙе үҙ эсенә ала:

- `id`: мәғлүмәт киңлеге менән аныҡланған `DomainId`
- `logo`: домен логотибы өсөн мотлаҡ булмаған `SoraFS` URI-һы
- `metadata`: асҡыс һәм ҡиммәт парҙарынан торған ирекле метамәғлүмәттәр
- `owned_by`: доменға эйә булған аккаунт, ғәҙәттә, уны теркәгән аккаунт

Доменды булдырыу өсөн башланғыс файҙалы мәғлүмәттәр `NewDomain` объектында бирелә. Уға `id`, мотлаҡ булмаған `logo` һәм башланғыс `metadata` инә. Башҡарыу мөхите `owned_by` ҡырын вәкәләтле аккаунт мәғлүмәттәре буйынса тултыра. Ғәҙәти клиенттар был файҙалы мәғлүмәттәрҙе туранан-тура ебәрмәй.

## Теркәү {#registration}

Ғәҙәти домен булдырыу өсөн псевдонимды декларатив ысул менән көйләү тәртибе ҡулланыла. Был осраҡта SNS ҡуртымы, эйәһенең вәкәләттәре, алдан иҫәпләнгән хаҡты һаҡлаусы шарт һәм домен яҙмаһы бер атомар `EnsureAlias` транзакцияһына инә. `Register::Domain` генезис блогында ғына эшләй, ә `ledger domain` командаһының `register` тигән ярҙамсы командаһы юҡ.

SDK йәки теркәү хеҙмәте ярҙамында серле мәғлүмәттәрһеҙ `AliasSetupPlanRequestV1` ниәтен булдырығыҙ. Шунан CLI ярҙамында реестрҙың ағымдағы торошона ярашлы план төҙөгөҙ һәм тап шул планды ебәрегеҙ:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

Ниәт тасуирламаһында `payments.universal`, ул ҡараған мәғлүмәт киңлегенең һанлы идентификаторы, эйәһенең каноник I105 адресы, ҡуртымға алыу мөҙҙәте һәм ғәмәлдәге сәйәсәтте һәм алдан иҫәпләнгән түләүҙе һаҡлаусы шарт күрһәтелә. Планлаштырғысҡа мөрәжәғәт нөктәһе — `POST /v1/aliases/setup/plan`. Ул ҡайтарған план селтәргә, вәкәләтле аккаунтҡа, торошҡа һәм һуңғы мөҙҙәткә бәйле. Доменды юйыу өсөн элеккесә [`Unregister`](/ba/blockchain/instructions.md#un-register) ҡулланыла.

Домен эйәһе доменды юя, башҡа аккаунтҡа тапшыра һәм унда актив билдәләмәләрен һәм NFT теркәй ала. Башҡа аккаунттарға [рөхсәт токены](/ba/reference/permissions.md), мәҫәлән, `CanUnregisterDomain` кәрәк. Домендың метамәғлүмәттәрен эйәһе йәки `CanModifyDomainMetadata` рөхсәте булған аккаунт [`SetKeyValue` һәм `RemoveKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) ярҙамында яңырта ала.

## Taira-ла һынап ҡарау {#try-it-on-taira}

Әлеге мәлдә асыҡ Taira һынау селтәрендә күренгән домендар исемлеген сығарығыҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

Асыҡ һыҙаттар каталогын мәғлүмәт киңлектәре псевдонимдары менән сағыштырығыҙ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Ҡушымтаға домендың барлығын тикшерергә кәрәк булғанда беренсе команданы ҡулланығыҙ. Мәғлүмәт киңлеге менән бәйләнгән һыҙаттарҙы, шул иҫәптән һәр һыҙаттың асыҡ йә сикләнгән күренеүен һәм төп һыҙатҡа ҡарата синхронлаштырыу торошон ҡарау өсөн һыҙаттар каталогын ҡулланығыҙ.

Доменды көйләү — комиссия түләнгән яҙыу ғәмәле. Уны Taira селтәрендә һынап ҡарар алдынан [Taira селтәрендә һынау өсөн XOR алыу](/ba/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бүлегендә тасуирланғанса таратыу хеҙмәте аша ҡул ҡуйыусы аккаунтҡа аҡса һалығыҙ:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

Һынау селтәрендә ҡабат эшләткән һайын ниәтте ҡабатланмаҫ домен исеме өсөн төҙөгөҙ һәм Taira селтәренең ғәмәлдәге сәйәсәтен һәм комиссия түләү активы буйынса алдан иҫәпләнгән хаҡты тикшереү шартын ҡулланығыҙ. Локаль селтәр йәки Minamoto өсөн төҙөлгән планды ҡабат ҡулланмағыҙ.

## Башҡа объекттар менән бәйләнеше {#relationship-to-other-entities}

Домендар реестр объекттарын төркөмләй һәм доменға ҡараған мәғлүмәттәр өсөн исемдәр киңлеге бирә. Актив билдәләмәһе доменға ҡарай ала, NFT һәм RWA идентификаторҙарына домен инә, ә уҡыу һорауҙары ярҙамында домендар исемлеген алырға йәки билдәле бер доменға ҡараған объекттарҙы табырға була. Аккаунт идентификаторҙарында домен юҡ, ләкин аккаунттар домендарға эйә була һәм билдәләмәләре домендарға ҡараған активтарҙы һаҡлай ала.

Шулай уҡ ҡарағыҙ:

- [World объекты](/ba/blockchain/world.md)
- [Активтар](/ba/blockchain/assets.md)
- [Метамәғлүмәттәр](/ba/blockchain/metadata.md)
- [Исем биреү ҡағиҙәләре](/ba/reference/naming.md)
