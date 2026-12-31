---
translation_locale: ba
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Үҙ-ара алмаштырыла торған активтар {#fungible-assets}

## Һөҙөмтә {#outcome}

Үҙ токенығыҙҙы булдырығыҙ. Taira-лағы ғәмәлдәге актив билдәләмәләрен ҡарап сығығыҙ, шунан үҙегеҙ булдырған локаль селтәрҙә активты теркәгеҙ, уның берәмектәрен сығарығыҙ, күсерегеҙ һәм юҡ итегеҙ, баланстарҙы тикшерегеҙ. Был практик миҫалда актив билдәләмәләренең префиксһыҙ Base58 форматындағы каноник ID ҡиммәттәре, домен күрһәтелгән псевдонимдар һәм аккаунттарҙың доменһыҙ I105 ID ҡиммәттәре ҡулланыла, комиссияны түләү ысулы асыҡтан-асыҡ күрһәтелә.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- `curl`, `jq`, Node.js 24 һәм `iroha`, `kagami`, `musubi` башҡарылма файлдарының ағымдағы версиялары.
- Taira-ла уҡыу хоҡуғы ғына.
- Яҙыу аҙымдары өсөн — [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлеге буйынса булдырылған локаль селтәр, уның `./localnet/client.toml` файлы һәм `http://127.0.0.1:8080` адресында эшләгән Torii.

## Аҙымдар {#steps}

### 1. Taira-лағы билдәләмәләрҙе ҡул ҡуйыусыһыҙ ҡарау {#_1-inspect-taira-definitions-without-a-signer}

Актив билдәләмәләрендә үтә күренмәҫ Base58 ID, күрһәтелә торған исем, сығарыу мөмкинлеге сәйәсәте, һанлы масштаб, ирекле ҡушамат, хужа, ирекле хужа домен йәки мәғлүмәттәр киңлеге, баланс сәйәсәте һәм дөйөм күләм була. Конкрет баланс шулай уҡ уның тотоусы иҫәбен һәм ирекле мәғлүмәттәр киңлеге даирәһен үҙ эсенә ала.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript вариантын `node taira-assets.mjs` командаһы менән эшләтеп ебәрегеҙ. Активтарҙың асыҡ ID ҡиммәттәре — префиксһыҙ Base58 яҙмалары. `cookbook_credit#docs.universal` кеүек уҡырға уңайлы ҡиммәт — ошо ID араһынан береһен табыу өсөн ҡулланылған псевдоним.

### 2. Локаль вәкәләтле аккаунтты һәм алыусыны әҙерләү {#_2-prepare-the-local-authority-and-destination}

Һәр актив билдәләмәһе уны булдырыусының доменына ҡарай. Локаль клиент аккаунты өсөн домен алығыҙ:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Клиенттың асыҡ асҡысынан уның аккаунт ID-һын иҫәпләп сығарығыҙ, шунан активты ҡабул итәсәк икенсе аккаунт булдырығыҙ. Йәшерен асҡыстар экранға сығарылмай.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Был селтәрҙә башҡа практик миҫалды үтәгән булһағыҙ, `musubi`, `kagami` һәм `account register` командаларын төшөрөп ҡалдырығыҙ, үҙгәреүселәргә генә ҡиммәт бирегеҙ.

### 3. Һанлы актив билдәләмәһен теркәү {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` кеүек псевдоним Base58 форматындағы ID урынына уҡырға уңайлы исем ҡулланырға мөмкинлек бирә. Домен хужаһы ошо доменда актив псевдонимдары менән идара итеү рөхсәтен үҙенә үҙе бирә ала:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI `payload` ҡиммәтен буш араларһыҙ [каноник JSON](/ba/blockchain/metadata.md#json-input-for-the-cli) форматында ғына ҡабул итә.

Билдәләмәне теркәгеҙ. Аныҡлыҡ өсөн `2` ҡиммәте өтөрҙән һуң ике цифр яҙырға мөмкинлек бирә. `--mint-once` параметрын төшөрөп ҡалдырһағыҙ, ғәҙәттәге `Infinitely` сәйәсәте һаҡлана.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Был ID ябыҡ селтәр өсөн миҫал итеп бирелгән. Taira-ла билдәләмәгә үҙ ID-һы һәм аккаунтығыҙ шул селтәрҙә ҡуртымға алған домен кәрәк. Rust телендә `AssetDefinitionId::derive_from_components(domain, name)` доменығыҙ һәм актив исеме буйынса дөрөҫ ID иҫәпләп сығара.

### 4. Сығарыу, күсереү һәм юҡ итеү {#_4-mint-transfer-and-burn}

Бөтә яҙыу командаларында ла комиссияны түләүсе итеп вәкәләтле аккаунт аныҡ күрһәтелә. CLI ҡул ҡуйыр алдынан тап ошо транзакция өсөн комиссияны алдан иҫәпләтә һәм, айырым күрһәтелмәһә, һөҙөмтәне көтә.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Берәмектәрҙе юҡ иткәндән һуң сығанаҡ баланс `64.50`, алыусының балансы `25.50`, ә берәмектәрҙең дөйөм һаны `90.00` булырға тейеш.

::: warning Рөхсәт сиктәре

Taira-ла һәр яҙыу өсөн `--fee-payer authority` ҡулланығыҙ; CLI ҡул ҡуйыр алдынан теүәл комиссияны Taira-ның түләү активында иҫәпләп күрһәтә. Теркәү өсөн билдәләмәнең `--domain` доменына хужа булыу кәрәк, ә ҡушамат өсөн шулай уҡ `CanManageAssetDefinitionAlias` кәрәк. Сығарыу өсөн билдәләмәгә хужа булыу йәки `CanMintAssetWithDefinition` йә `CanMintAssetToAccount` рөхсәтенә эйә булыу кәрәк; күсереү һәм яндырыу өсөн сығанаҡ баланс өҫтөндә вәкәләт кәрәк. Faucet аша финансланған иҫәп автоматик рәүештә эмитент булып китмәй.

:::

## Тикшереү {#verify}

Ике аккаунттағы активтың да ғәмәлдәге балансын, шунан билдәләмәне уҡығыҙ. Уңышты ғәмәлдән һуңғы торошто уҡыу һорауҙарының һөҙөмтәләре буйынса билдәләйҙәр. Ебәреү квитанцияһы ғына етмәй. Һуңғы команда активҡа эйә булғандарҙың барыһын да исемлеккә сығара:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Ҡушымтала тикшереүҙәр башҡарғанда һан ҡиммәттәрен күсемле өтөрлө икеле һандар итеп түгел, ә даими өтөрлө унарлы һандар итеп сағыштырығыҙ. Аккаунтты ла, билдәләмәнең ID-һын да тикшерегеҙ.

## Проблемаларҙы хәл итеү {#troubleshooting}

- Составында `#` булған ID — актив билдәләмәһенең каноник ID-һы түгел, ә псевдоним йәки аныҡ баланстың литералы. `--definition` менән префиксһыҙ Base58 ҡиммәтен ҡулланығыҙ йәки `--definition-alias` менән бәйләнгән псевдонимды тапшырығыҙ.
- `Scale` хатаһы һандың кәсер өлөшөндәге цифрҙар һаны билдәләмәлә рөхсәт ителгәндән күберәк булыуын аңлата.
- Һорау `Mintability` сәбәбе менән кире ҡағылһа, `Once`, `Not` йәки `Limited(n)` сәйәсәте буйынса берәмектәр сығарыу сигенә етелгән йәки уларҙы сығарыу тыйылған. Тарихты яңынан яҙмағыҙ. Билдәләмәне уҡыу һорауына яуапта ҡайтарылған сәйәсәтте ҡулланығыҙ.
- Айырым күрһәтелмәһә, теркәлмәгән аккаунт ID-һына актив күсергәндә шул аккаунт булдырыла. Селтәрҙә был мөмкинлек һүндерелгән булыуы ихтимал, шуға күрә 2-се аҙымда тәүҙә алыусының аккаунты теркәлә.
- `Can't register asset definition` хатаһы ҡул ҡуйыусының `--domain` параметрында күрһәтелгән доменға эйә булмауын аңлата. `CanManageAssetDefinitionAlias` хаҡындағы хата псевдоним менән идара итеү рөхсәте бирелмәгәнен күрһәтә.
- Комиссияға бәйле кире ҡағыу инструкция үтәлә башлағансы була. Түләүсене һайлағыҙ һәм уның XOR балансын тикшерегеҙ.
- Алдан билдәләнгән локаль билдәләмә алдағы эшләтеп ебәреүҙән һаҡланып ҡалһа, яңы локаль селтәр булдырып эшләтеп ебәрегеҙ йәки булған торош менән эште дауам итегеҙ. Base58 форматындағы ID урынына бер ҡасан да форматҡа тап килмәгән осраҡлы символдар теҙмәһен ҡуймағыҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта активтың йәшәү циклы өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Беркетелгән коммитта Rust телендә актив булдырыу миҫалдары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Активтар](/ba/blockchain/assets.md)
- [Инструкциялар](/ba/blockchain/instructions.md)
- [Рөхсәт токендары](/ba/reference/permissions.md)
- [JavaScript һәм TypeScript](/ba/guide/tutorials/javascript.md)
