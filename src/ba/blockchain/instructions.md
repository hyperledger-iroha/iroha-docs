---
translation_locale: ba
translation_source: /blockchain/instructions.md
translation_source_hash: 44b94b9bc18250406873ff94c86d5f69036c0dc08efa65bf3137a5b0b8c2cde5
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+codex-semantic-review+claude-opus-5-6
---

# Махсус Iroha инструкциялары {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

[Iroha нисек эшләй](/ba/blockchain/iroha-explained) тигән теманы ҡарағанда, Iroha-ның махсус инструкциялары (ISI) глобаль торошто үҙгәртә тип әйткәйнек. Смарт-контракттар ҙа уны шул уҡ инструкциялар аша үҙгәртә. Был аҙымлап өйрәнеү ҡулланмаһының айырым программалау телдәренә арналған бүлектәрен уҡыһағыҙ, ике инструкцияны күргәнһегеҙ инде — `Register<Account>` һәм `Mint<Quantity, Asset>`.

Был биттә ҡушымталарҙың күпселеге ҡулланған инструкциялар аңлатыла. [Инструкциялар белешмәһендә](/ba/reference/instructions.md) бөтә инструкциялар ҙа һанап үтелә һәм айырым күрһәтелмәһә, селтәр уларҙың ҡайһыларын ҡабул итеүе әйтелә.

| Инструкция | Тасуирлама |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Теркәү һәм теркәүҙән алыу](#un-register) | Блокчейнда яңы объектҡа ID биреү. |
| [Mint/Burn](#mint-burn) | Һан менән күрһәтелгән актив берәмектәрен сығарыу йәки юҡ итеү, триггерҙың ҡабатланыу һанын арттырыу йәки кәметеү. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Блокчейн объектының метамәғлүмәттәрен яңыртыу. |
| [SetParameter](#setparameter) | Бөтә сылбыр өсөн уртаҡ параметрҙы билдәләү. |
| [Grant/Revoke](#grant-revoke) | Рөхсәттәр һәм ролдәр биреү йәки уларҙы кире алыу. |
| [Transfer](#transfer) | Милек хоҡуғын тапшырыу йәки активтың билдәле бер күләмен күсереү. |
| [Реестрҙағы эскроу һәм активтарҙы бикләү](#native-escrow-and-asset-locks) | Һан менән күрһәтелгән активтарҙы протоколдың яуаплы һаҡлау аккаунтында бикләү. |
| [Финанс инструкциялары](#financial-instructions) | Алыш-бирештәр буйынса иҫәпләшеү, облигациялар һәм репо менән эшләү, сикләүҙәр ҡуйыу. |
| [Атомар йәшерен иҫәпләшеү](#atomic-private-settlement) | Конфиденциаль пулдар һәм атомар тупланмалар менән идара итеү. |
| [ExecuteTrigger](#executetrigger) | Триггерҙарҙы башҡарыу. |
| [Log/Custom/Upgrade](#other-instructions) | Журналға яҙыу, башҡарыу мөхитенең мөмкинлектәрен киңәйтеү йәки эш тәртибен яңыртыу. |

Тәүҙә махсус Iroha инструкцияларын ҡыҫҡаса ҡарап сығайыҡ. Һәр инструкцияны ниндәй объекттар өсөн саҡырып була һәм һәр объект өсөн ниндәй инструкцияларға мөрәжәғәт итеп була?

## Ҡыҫҡаса күҙәтеү {#summary}

Һәр инструкция өсөн уны ҡулланып булған объекттар исемлеге бар. Мәҫәлән, күсереү варианттары эйәһе була алған реестр объекттарын һәм һан менән күрһәтелгән активтарҙы үҙ эсенә ала, ә сығарыу инструкцияһы һан менән күрһәтелгән активтарға һәм триггерҙың ҡабатланыу һанына ҡағыла.

Ҡайһы бер инструкцияларда алыусыны күрһәтергә кәрәк. Мәҫәлән, активтарҙы күсергәндә уларҙы ҡайһы аккаунтҡа күсергәнегеҙҙе һәр саҡ күрһәтергә тейешһегеҙ. Ә теркәгәндә теркәргә теләгән объекттың үҙе генә етә.

| Инструкция | Объекттар | Алыусы |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | доменды, мәғлүмәт киңлеге псевдонимын һәм аккаунт псевдонимын ғәҙәти тәртиптә көйләү | |
| [Теркәү һәм теркәүҙән алыу](#un-register) | аккаунттар, актив билдәләмәләре, NFT, ролдәр, триггерҙар, селтәр төйөндәре, шулай уҡ доменды юйыу | |
| [Mint/Burn](#mint-burn) | һан менән күрһәтелгән активтар, триггерҙың ҡабатланыу һаны | аккаунттар йәки триггерҙар |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [метамәғлүмәттәре](./metadata.md) булған объекттар: домендар, аккаунттар, актив билдәләмәләре, NFT, RWA, триггерҙар | |
| [SetParameter](#setparameter) | сылбыр параметрҙары | |
| [Grant/Revoke](#grant-revoke) | [ролдәр, рөхсәт токендары](/ba/blockchain/permissions.md) | аккаунттар йәки ролдәр |
| [Transfer](#transfer) | домендар, актив билдәләмәләре, һан менән күрһәтелгән активтар, NFT | аккаунттар |
| [Реестрҙағы эскроу һәм активтарҙы бикләү](#native-escrow-and-asset-locks) | һан менән күрһәтелгән активтар өсөн эскроу, активтарҙы бикләү, шартлы эскроу | һатып алыусылар, тәғәйенләнгән адрестар йәки бәхәсте хәл иткәндә өлөштәргә бүлеү |
| [Финанс инструкциялары](#financial-instructions) | иҫәпләшеү өлөштәре, облигациялар, репо килешеүҙәре, актив күсереүҙе көйләү | аккаунттар |
| [Атомар йәшерен иҫәпләшеү](#atomic-private-settlement) | билдәле бер маршрут менән сикләнгән конфиденциаль пулдар, сәйәсәттәрҙе алмаштырыу, тулыһынса раҫланған тупланмалар һәм эшкәртеүҙе өҙөү билдәләре | |
| [ExecuteTrigger](#executetrigger) | триггерҙар | |
| [Log/Custom/Upgrade](#other-instructions) | журналдар, айырым башҡарыусыға хас файҙалы мәғлүмәттәр, башҡарыусыны яңыртыу | |

ISI инструкцияларын улар ҡағылған реестр объекттары буйынса ла ҡарарға мөмкин:

| Объект | Инструкциялар |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Аккаунт | аккаунттарҙы теркәү йәки теркәүҙән төшөрөү, активтар алыу, аккаунт метамәғлүмәттәрен яңыртыу, рөхсәттәр һәм ролдәр биреү йәки уларҙы кире алыу |
| Домен | доменды көйләүҙе тәьмин итеү, домендарҙы теркәүҙән төшөрөү, доменға милек хоҡуғын тапшырыу, домен метамәғлүмәттәрен яңыртыу |
| Актив билдәләмәһе | билдәләмәләрҙе теркәү йәки теркәүҙән төшөрөү, милек хоҡуғын тапшырыу, метамәғлүмәттәрҙе яңыртыу |
| Актив | билдәле һанда берәмектәр сығарыу йәки юҡ итеү, билдәле һанда берәмектәр күсереү |
| Эскроу | Реестрҙағы яуаплы һаҡлау яҙмаларын асыу, ҡабул итеү, түләү ебәрелгәнен билдәләү, аҡсаны бушатыу, ғәмәлдән сығарыу, бәхәс асыу, уны хәл итеү, таныҡлау, аҡсаның бер өлөшөн алыу йәки мөҙҙәтте тамамлау |
| NFT | NFT теркәү йәки теркәүҙән төшөрөү, милек хоҡуғын тапшырыу, метамәғлүмәттәрҙе яңыртыу |
| RWA | лоттарҙы теркәү, билдәле күләмде күсереү, тотоп ҡалыу йәки азат итеү, туңдырыу йәки туңдырыуҙы бөтөрөү, ҡаплау, берләштереү, метамәғлүмәттәрҙе һәм идара итеү сараларын яңыртыу |
| Триггер | теркәү йәки теркәүҙән төшөрөү, триггерҙың ҡабатланыу һанын арттырыу йәки кәметеү, триггерҙы башҡарыу, триггер метамәғлүмәттәрен яңыртыу |
| World объекты | селтәр төйөндәрен һәм ролдәрҙе теркәү йәки теркәүҙән төшөрөү, параметрҙарҙы билдәләү, башҡарыусыны яңыртыу |

## CLI миҫалдары {#cli-examples}

Был биттәге миҫалдарҙа `iroha` бинар файлы һәм [локаль селтәр](/ba/get-started/launch-iroha.md) клиентының конфигурацияһы ҡулланыла:

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Транзакция ебәргән һәр командаға `--fee-payer` параметры кәрәк. `authority` ҡиммәте комиссияны ҡул ҡуйыусы аккаунт түләүен аңлата. Түбәндәге урын тултырғыстарҙы үҙ селтәрегеҙҙәге ҡиммәттәр менән алмаштырығыҙ:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Миҫалдарҙы Taira асыҡ һынау селтәрендә эшләтеү өсөн Taira клиентының конфигурацияһын ҡулланығыҙ һәм тәүҙә һынау селтәре өсөн XOR алығыҙ. [Taira селтәрендә һынау өсөн XOR алыу](/ba/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бүлеген ҡарағыҙ.

## EnsureAlias {#ensurealias}

`EnsureAlias` домендар һәм улар өсөн Sora Name Service (SNS) ҡуртым яҙмаларын булдыра. Ул аныҡ мәғлүмәт киңлеген, хужаны, ҡуртым мөҙҙәтен һәм алдан иҫәпләнгән хаҡты тикшереү шартын декларатив рәүештә бәйләй, шунан кәрәкле торошто тулыһынса бер атомар ғәмәл менән булдыра йәки төҙәтә. Аутентификация талап иткән `POST /v1/aliases/setup/plan` мөрәжәғәт нөктәһен йәки уға тап килгән CLI процедураһын ҡулланығыҙ:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

Ниәттә лә, планда ла йәшерен мәғлүмәттәр юҡ. Әммә планды ҡулланыу этабында конфигурацияла күрһәтелгән аккаунт исеменән ғәҙәти транзакцияға ҡул ҡуйыла һәм ул ебәрелә. План үҙ селтәренә, вәкәләтле аккаунтына, ағымдағы тороштоң терәк нөктәһенә һәм һуңғы мөҙҙәтенә бәйле. Уны башҡа селтәрҙә бер ҡасан да ҡабат ҡулланмағыҙ.

## Теркәү һәм теркәүҙән алыу {#un-register}

Теркәү һәм теркәүҙән төшөрөү — блокчейнда яңы объектҡа ID биреү өсөн ҡулланылған инструкциялар.

Теркәп булған һәр объект бер үк ваҡытта `Registrable` да, `Identifiable` да була, әммә `Identifiable` объекттарының бөтәһе лә `Registrable` түгел. Күпселек объекттар туранан-тура теркәлә, ләкин ҡайһы бер осраҡтарҙа уларҙың блокчейндағы сағылышында мәғлүмәт байтаҡҡа күберәк. Хәүефһеҙлекте һәм етештереүсәнлекте тәьмин итеү өсөн бындай мәғлүмәт структураларына конструкторҙар (мәҫәлән, `NewAccount`) ҡулланабыҙ, ә селтәр төйөнөн теркәү өсөн асҡысҡа эйә булыуҙы иҫбатлаған махсус инструкция бар. Ғәҙәттә, теркәп булған һәр объектты теркәүҙән төшөрөп тә була, әммә был ҡағиҙәнән тайпылыштар ҙа бар.

Аккаунттарҙы, актив билдәләмәләрен, NFT, селтәр төйөндәрен, ролдәрҙе һәм триггерҙарҙы теркәргә мөмкин. Доменды көйләү өсөн `EnsureAlias` ҡулланыла, ә `Register::Domain` файҙалы мәғлүмәттәрен туранан-тура ебәреү генезис блогы һәм башланғыс көйләү өсөн генә ҡаралған. Селтәр төйөнөн теркәү өсөн уның асҡысына эйә булыу иҫбатлауын үҙ эсенә алған `RegisterPeerWithPop` ҡулланыла. Объект исемдәренә ниндәй сикләүҙәр ҡуйылғанын белеү өсөн [Исем биреү ҡағиҙәләре](/ba/reference/naming.md) бүлеген ҡарағыҙ.

RWA лоттарын булдырыу өсөн махсус `RegisterRwa` инструкцияһы бар. `UnregisterRwa` инструкцияһы юҡ. Лотта күрһәтелгән күләмде әйләнештән сығарыу өсөн `RedeemRwa` ҡулланығыҙ. Ғәҙәттәге башҡарыусы RWA инструкцияларын кире ҡаға, шуға күрә селтәрҙә уларҙы ҡабул иткән башҡарыусы урынлаштырырға кәрәк. [Реаль донъялағы активтар](/ba/blockchain/rwas.md) бүлеген ҡарағыҙ.

::: info

Теркәү үткән теләһә ҡайһы аккаунт икенсе аккаунтты теркәй ала. Iroha шулай уҡ аккаунтҡа тәүге тапҡыр актив килгәндә уны булдыра ала. Был мөмкинлектең ҡулланылыуын, бер транзакцияла нисә аккаунт булдырырға мөмкинлеген һәм күпме комиссия алыныуын селтәрҙең аккаунттарҙы ҡабул итеү сәйәсәте билдәләй. [Аккаунттар](/ba/blockchain/accounts.md) бүлеген ҡарағыҙ.

:::

::: info

Баштағы ышаныслы төйөндәр йыйылмаһына инмәгән селтәр төйөнөн өҫтәү өсөн уны теркәгеҙ.

:::

Блокчейн объекттарын теркәү өсөн үҙегеҙ ҡулланған тел буйынса ҡулланманы һайлағыҙ:

| Тел | Ҡулланма |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Домендарҙы көйләү, аккаунттарҙы һәм активтарҙы теркәү өсөн [Iroha CLI](/ba/get-started/operate-iroha-via-cli.md) ҡулланығыҙ. |
| Rust | [Rust буйынса аҙымлап өйрәнеү ҡулланмаһын](/ba/guide/tutorials/rust.md) ҡулланығыҙ. |
| Kotlin/Java | [Kotlin/Java буйынса аҙымлап өйрәнеү ҡулланмаһын](/ba/guide/tutorials/kotlin-java.md) ҡулланығыҙ. |
| Python | [Python буйынса аҙымлап өйрәнеү ҡулланмаһын](/ba/guide/tutorials/python.md) ҡулланығыҙ. |
| JavaScript/TypeScript | [JavaScript/TypeScript буйынса аҙымлап өйрәнеү ҡулланмаһын](/ba/guide/tutorials/javascript.md) ҡулланығыҙ. |

Доменды ғәҙәти тәртиптә көйләү планын төҙөгөҙ һәм ғәмәлгә ашырығыҙ, ә домен кәрәкмәй башлағас, уны теркәүҙән төшөрөгөҙ:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Аккаунттарҙы теркәгеҙ һәм теркәүҙән төшөрөгөҙ. `BOB` аккаунтын теркәүҙән төшөрөү өсөн ҡул ҡуйыусыға ошо аккаунтҡа ҡарата `CanUnregisterAccount` рөхсәте кәрәк. Уны `BOB` бирә ала. [Теркәү һәм рөхсәттәр](/ba/blockchain/accounts.md#registration-and-permissions) бүлеген ҡарағыҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Актив билдәләмәләрен теркәгеҙ һәм теркәүҙән төшөрөгөҙ. Доменда билдәләмәне домен хужаһы ғына теркәй ала:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT теркәгеҙ һәм теркәүҙән төшөрөгөҙ. NFT теркәгәндә уның эстәлеге JSON форматында стандарт инеү ағымынан уҡыла:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Ролдәрҙе теркәгеҙ һәм теркәүҙән төшөрөгөҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Триггерҙарҙы теркәгеҙ һәм теркәүҙән төшөрөгөҙ. Триггерҙы теркәү өсөн компиляцияланған IVM байт-коды йә сериализацияланған инструкциялар исемлеге кәрәк. Был миҫалда CLI ярҙамында `Log` инструкцияһы төҙөлә һәм конвейер аша триггерҙы теркәү командаһына тапшырыла. Триггер сәғәт һайын, бөтәһе 24 тапҡыр эшләй:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Селтәр төйөндәрен теркәгеҙ һәм теркәүҙән төшөрөгөҙ. Ҡул ҡуйыусыға `CanManagePeers` рөхсәте кәрәк. Уны генезис блогында ғына бирергә мөмкин, автоматик рәүештә булдырылған локаль селтәрҙә ул юҡ. BLS асҡысы һәм PoP әле булмаһа, уларҙы `kagami` ярҙамында булдырығыҙ:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Сығарыу һәм юҡ итеү {#mint-burn}

Сығарыу һәм юҡ итеү һан менән күрһәтелгән активтарға ла, ҡабатлауҙар һаны сикләнгән триггерҙарға ла ҡағыла ала. Актив билдәләмәһе уның берәмектәрен нисә тапҡыр сығарырға мөмкинлеген билдәләй — сикләүһеҙ, бер тапҡыр, билдәләнгән һанда йәки бөтөнләй ярамай.

Актив билдәләмәһенең хужаһы ла, [берәмектәр сығарыуға рөхсәте](/ba/reference/permissions.md) булған аккаунт та теләһә ҡайһы аккаунтҡа яңы берәмектәр сығара ала. Баланс һаҡланған аккаунт, билдәләмә хужаһы йәки юҡ итеүгә рөхсәте булған аккаунт был берәмектәрҙе юҡ итә ала. Актив күләме кире һан була алмай, шуға күрә һеҙҙең активығыҙ `$-1.0` була алмай. Кире күләмде юҡ итеп, яңы берәмектәр сығарып та булмай.

Блокчейнда актив берәмектәрен сығарыу өсөн үҙегеҙ ҡулланған тел буйынса ҡулланманы һайлағыҙ:

- [CLI](/ba/get-started/operate-iroha-via-cli.md)
- [Rust](/ba/guide/tutorials/rust.md)
- [Kotlin/Java](/ba/guide/tutorials/kotlin-java.md)
- [Python](/ba/guide/tutorials/python.md)
- [JavaScript/TypeScript](/ba/guide/tutorials/javascript.md)

Актив берәмектәрен юҡ итеү миҫалдары:

- [CLI](/ba/get-started/operate-iroha-via-cli.md)
- [Rust](/ba/guide/tutorials/rust.md)

Һан менән күрһәтелгән активтарҙың берәмектәрен сығарығыҙ һәм юҡ итегеҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Триггерҙың ҡабатланыу һанын арттырығыҙ һәм кәметегеҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Күсереү {#transfer}

Күсереү ярҙамында бер аккаунттан икенсеһенә милек хоҡуғы йәки ҡиммәт тапшырыла. Дөйөм күсереү варианттары домендарға, актив билдәләмәләренә, һан менән күрһәтелгән активтарға һәм NFT объекттарына ҡағыла. RWA лотының билдәле бер күләмен күсереү өсөн [Реаль донъялағы активтар](/ba/blockchain/rwas.md) бүлегендә тасуирланған махсус `TransferRwa` һәм `ForceTransferRwa` инструкциялары ҡулланыла.

Аккаунт үҙ баланстарын күсерә ала. Башҡа аккаунттағы балансты күсереү өсөн уға [күсереүгә рөхсәт](/ba/reference/permissions.md) кәрәк. Активтарҙы [CLI](/ba/get-started/operate-iroha-via-cli.md) йәки [Rust](/ba/guide/tutorials/rust.md) ярҙамында күсереү миҫалын ҡарағыҙ.

Һан менән күрһәтелгән активтарҙы күсерегеҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Доменға, актив билдәләмәһенә һәм NFT-ға милек хоҡуғын тапшырығыҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Реестрҙағы эскроу һәм активтарҙы бикләү {#native-escrow-and-asset-locks}

Реестрҙағы эскроу инструкциялары һан менән күрһәтелгән активтарҙы реестр идара иткән протоколға яуаплы һаҡлауға тапшырып бикләй. Улар сауҙа майҙансыҡтарындағы кеүек иҫәпләшеү, активтарҙы дөйөм тәртиптә бикләү һәм шартлы түләүҙәр өсөн ҡулланыла.

Сауҙа майҙансығы эскроуында `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` һәм `ResolveEscrowDispute` ҡулланыла. Активтарҙы дөйөм тәртиптә бикләү өсөн `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` һәм `ExpireAssetLock` ҡулланыла. Шартлы эскроуҙа `OpenConditionalEscrow`, `AttestEscrowCondition` һәм `ExpireConditionalEscrow` ҡулланыла.

CLI-ҙа был ISI өсөн типтары билдәләнгән командалар юҡ. Типтары билдәләнгән SDK конструкторҙарын йәки инструкцияларҙың сериализацияланған файҙалы мәғлүмәттәрен ҡулланығыҙ. Йәшәү циклы, рөхсәттәр, уҡыу һорауҙары, ваҡиғалар һәм Rust миҫалдары менән [Активтар өсөн реестрҙағы эскроу](/ba/blockchain/escrow.md) бүлегендә танышығыҙ.

## Финанс инструкциялары {#financial-instructions}

Iroha-ның үҙендә киң таралған финанс операциялары өсөн инструкциялар бар:

- `DvpIsi`, `PvpIsi` һәм `SettleAtomic` бер аҙымда бер нисә балансты алмаштыра. Иҫәпләшеүҙең йә бөтә өлөштәре лә күсерелә, йә береһе лә күсерелмәй.
- `RepoIsi` һәм уға бәйле инструкциялар кире һатып алыу килешеүҙәрен аса, тикшерә һәм яба.
- `RegisterBond` һәм уға бәйле инструкциялар облигация сығара, уның буйынса купондарҙы һәм ҡаплау суммаһын түләй.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` һәм `SetAssetHoldingLimit` ярҙамында актив эмитенты аккаунттың күсереүҙәрен туҡтатып тора, унан көнөнә, аҙнаһына йәки айына күсерелгән сумманы йә аккаунт балансын сикләй ала.

Һәр береһенең йәшәү циклы һәм вәкәләттәрҙе тикшереү тәртибе [Финанс инструменттары](/ba/blockchain/financial-instruments.md) бүлегендә тасуирлана.

## Атомар йәшерен иҫәпләшеү {#atomic-private-settlement}

Идара итеү аша көйләнгән атомар йәшерен иҫәпләшеү инструкциялары төркөмө асыҡ Native AMX-тан айырым эшләй. `ActivatePrivateSettlementPoolV1` идара итеү мәғлүмәттәренең йәшерен өлөштәре алып ташланған проекцияһы һәм сығышты раҫлаусы каноник криптографик бәйләү ҡиммәттәре нигеҙендә бер маршрутҡа ғына ҡараған бер конфиденциаль пул булдыра. `RegisterAtomicPrivateSettlementPrepareV1` комитеттар әҙерләнгән тупланманы реестрҙа раҫлау өсөн тауыш биргәнгә тиклем ул ҡулланған торошто бикләй. `FinalizeAtomicPrivateSettlementV1` комитеттар таныҡлаған бер тулы тупланманы бер атомар ғәмәл менән ҡуллана, ә `AbortAtomicPrivateSettlementV1` спонсор рөхсәт иткән асыҡ тамамлау билдәһен генә баҫтырып сығара.

`RotatePrivateSettlementPoolPolicyV1` инструкцияһын конфиденциаллек менән идара итеү өсөн генә ҡулланырға мөмкин. Ул ғәмәлдәге идара итеү хеш-ҡиммәтенең теүәл тап килеүен талап итә, маршрутты, пулды, активҡа бәйләү өсөн криптографик бәйләү ҡиммәтен, торош сиген, ҡабат ебәреүҙән һаҡлау исемлектәрен һәм тулыһынса раҫланған квитанцияларҙы һаҡлай, асыҡ версия номерын бергә арттыра һәм аудитор асҡысының яңыраҡ эпохаһын ҡуллана. Алмаштырыу үҙе индерелгән бейеклектә көсөнә инә. Шул уҡ бейеклектә шул уҡ маршрут һәм пул өсөн квитанция була алмай. Асыҡ версияларҙың эҙмә-эҙлелеге һаҡланғанға күрә, алмаштырыуға тиклем тулыһынса раҫланған квитанциялар яңынан эшләтеп ебәргәндән һуң да ғәмәлдә ҡала, ә бындай квитанцияны теүәл ҡабатлау торошто үҙгәртмәйенсә кире ҡағыла. Пулда әҙерләнгән тупланма теркәлгән саҡта алмаштырыу кире ҡағыла. Операторҙар һаҡланған капсулаларҙы дешифрлау өсөн иҫке асҡыстарҙы һаҡларға йәки уларҙы юҡ итер алдынан идара итеү аша капсулаларҙың асҡыстарын ҡабат шифрлау тәртибен раҫларға һәм һынап ҡарарға тейеш.

Идара итеү тәртибендә һәр мәғлүмәт киңлегендә иҫәпләшеү пулы әүҙемләштерелгәнсе, был юл эшләмәй. Ул реаль шарттарҙа ҡулланыуға яраҡлы тип танылмаған. Конфигурацияға, вәкәләтле аккаунтҡа, аудитҡа, тергеҙеүгә һәм сығарылышҡа талаптарҙы [Мәғлүмәт киңлектәре араһында атомар йәшерен иҫәпләшеүҙе башҡарыу](/ba/get-started/atomic-private-settlement) бүлегендә ҡарағыҙ.

## Биреү һәм кире алыу {#grant-revoke}

Рөхсәт биреү һәм кире алыу күрһәтмәләре иҫәп яҙмаһының [рөхсәттәре һәм ролдәре](permissions.md) өсөн ҡулланыла.

`Grant` аккаунтҡа бер рөхсәт йәки рөхсәттәр төркөмө («роль») бирә. Бирелгән рөхсәт `Revoke` инструкцияһы менән кире алынғанға йәки унда күрһәтелгән объект теркәүҙән төшөрөлгәнгә тиклем ғәмәлдә ҡала. Рөхсәттәрҙе һаҡлыҡ менән бирегеҙ.

Аккаунтҡа роль бирегеҙ һәм уны кире алығыҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Рөхсәт токендарын бирегеҙ һәм кире алығыҙ. Рөхсәттәр менән эшләү командалары рөхсәт объектын стандарт инеү ағымынан уҡый:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Ролгә рөхсәттәр бирегеҙ һәм уларҙы кире алығыҙ:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Был инструкциялар объекттың [метамәғлүмәттәрен](/ba/blockchain/metadata.md) яңырта. Метамәғлүмәт яҙмаһын өҫтәү йәки алмаштырыу өсөн `SetKeyValue`, ә уны юйыу өсөн `RemoveKeyValue` ҡулланығыҙ.

Метамәғлүмәттәр менән эшләүсе `set` командалары JSON ҡиммәтен стандарт инеү ағымынан уҡый:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Шул уҡ ысулды аккаунттар, актив билдәләмәләре, NFT, RWA һәм триггерҙар өсөн ҡулланырға мөмкин:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` ғәмәлдәге мәғлүмәттәр моделе һәм башҡарыусы аша бирелгән, бөтә сылбыр өсөн уртаҡ параметрҙарҙы үҙгәртә.

Параметрҙы билдәләү өсөн стандарт инеү ағымы аша бер параметрҙы тасуирлаған бер JSON объекты тапшырығыҙ. Объектта параметрҙар төркөмө һәм уның бер параметры күрһәтелә. Был миҫал блоктағы транзакциялар һанын 512 менән сикләй:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Был инструкция [триггерҙарҙы](./triggers.md) башҡарыу өсөн ҡулланыла.

Был ысул менән саҡырыу буйынса ғына эшләгән, `ExecuteTrigger` фильтры булған триггерҙы ғына башҡарып була. Аргументтарҙы JSON объекты итеп тапшырырға мөмкин:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Башҡа инструкциялар {#other-instructions}

Iroha шулай уҡ башҡарыу мөхите һәм башҡарыусы менән интеграция өсөн түбәнерәк кимәлдәге инструкциялар тәҡдим итә:

- `Log`: башҡарыу барышында журналға яҙма өҫтәү
- `CustomInstruction` — айырым башҡарыусыға хас файҙалы мәғлүмәттәрҙе JSON форматында ташый. Ғәҙәттәге башҡарыусы күп ҡултамға өсөн үҙенең файҙалы мәғлүмәттәрен генә ҡабул итә.
- `Upgrade` — IVM байт-кодына компиляцияланған [башҡарыусыны](/ba/blockchain/executor.md#replace-the-executor) урынлаштыра. Аккаунтҡа `CanUpgradeExecutor` рөхсәте кәрәк.

Пинг өсөн ярҙамсы команда менән `Log` инструкцияһын ебәрегеҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Үҙегеҙ урынлаштырған башҡарыусы өсөн махсус инструкцияны сериализацияланған `InstructionBox` рәүешендә ебәрегеҙ. Файҙалы мәғлүмәттәрҙең төҙөлөшө башҡарыусыға бәйле, шуға күрә инструкцияны уға тап килгән SDK йәки башҡарыусының үҙ ҡоралдары менән булдырығыҙ:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Компиляцияланған IVM байт-коды файлынан башҡарыусыны яңыртығыҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
