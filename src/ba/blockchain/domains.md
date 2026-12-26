---
translation_locale: ba
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Домендар {#domains}

Домендар — `World` объектында теркәлгән һәм үҙ исеме булған исемдәр киңлектәре. Домендың тулы исеменә ул ҡараған мәғлүмәт киңлеге инә, шуға күрә каноник идентификатор түбәндәгесә яҙыла:

```text
domain.dataspace
```

Мәҫәлән, `payments.universal` — `universal` мәғлүмәт киңлегендәге `payments` доменының исеме.

## Төҙөлөшө {#structure}

Теркәлгән `Domain` түбәндәгеләрҙе үҙ эсенә ала:

- `id`: мәғлүмәт киңлеге күрһәтелгән `DomainId`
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

Асыҡ һыҙаттар каталогындағы яҙмаларға ниндәй мәғлүмәт киңлеге псевдонимдары тура килгәнен билдәләгеҙ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

Ҡушымтаға домендың барлығын тикшерергә кәрәк булғанда беренсе команданы ҡулланығыҙ. Мәғлүмәт киңлеге асыҡмы, унда инеү сикләнгәнме йәки ул төп һыҙаттан артта ҡаламы икәнен белеү өсөн һыҙаттар каталогын ҡулланығыҙ.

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
