---
translation_locale: ba
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

Iroha селтәрендә NFT — бер эйәһе булған уникаль реестр объекты. Яҙмаға айырым идентификатор, метамәғлүмәттәр, йәшәү циклы ваҡиғалары һәм милек хоҡуғын тапшырыу ҡағиҙәләре кәрәк булып, һан менән күрһәтелгән баланс кәрәкмәгәндә NFT ҡулланығыҙ.

Һан менән күрһәтелгән [активтан](/ba/blockchain/assets.md) айырмалы рәүештә, NFT өсөн һандың теүәллеге, берәмектәр сығарыу мөмкинлеге йәки һәр аккаунттағы берәмектәр һаны билдәләнмәй. NFT теркәлгән бер объект рәүешендә йәшәй һәм милек хоҡуғы туранан-тура шул объектта күҙәтелә.

## Төҙөлөшө {#structure}

Теркәлгән `Nft` түбәндәгеләрҙе үҙ эсенә ала:

- `id`: `NftId` идентификаторы
- `content`: NFT-ны тасуирлаған метамәғлүмәттәр
- `owned_by`: NFT-ға эйә булған аккаунт

`content` ҡыры — `Metadata` һүҙлеге. Уны йыйнаҡ тотоғоҙ. Унда тасуирлау ҡырҙарын, тотороҡло һылтанмаларҙы, хештарҙы, URI йәки SoraFS юлдарын һаҡлағыҙ. Ҙур документтарҙы, медиафайлдарҙы йәки ҡушымтаның йыш үҙгәргән торошон блокчейндан тыш һаҡлағыҙ, ә NFT-ла тикшереп булған һылтанманы ғына ҡалдырығыҙ.

## Taira-ла һынап ҡарау {#try-it-on-taira}

Әлеге ваҡытта асыҡ Taira һынау селтәрендә NFT яҙмалары бармы икәнен тикшерегеҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Төйөн ниндәй NFT маршруттарын асҡанын белеү өсөн ғәмәлдәге OpenAPI документын тикшерегеҙ:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Буш `items` массивы асыҡ тест селтәрендә дөрөҫ яуап булып тора. Был NFT күрһәтмәләре мөмкин түгеллеген түгел, ә хәҙерге биттә NFTs юҡлығын аңлата.

## NFT ID {#nft-ids}

`NftId` текст рәүешендә былай яҙыла:

```text
name$domain
name$domain.dataspace
```

Мәҫәлән, `badge$docs.universal` идентификаторы `docs.universal` доменындағы `badge` NFT-һын билдәләй. Мәғлүмәт киңлеге күрһәтелмәһә, синтаксик анализатор `universal` мәғлүмәт киңлеген ҡуллана, шуға күрә `badge$docs` идентификаторы `badge$docs.universal` тип аңлатыла.

NFT өсөн ID ҡиммәттәре итеп тотороҡло исемдәр ҡулланығыҙ. Инструкцияларҙа, уҡыу һорауҙарында, рөхсәттәрҙә, ваҡиға фильтрҙарында һәм ҡушымта һылтанмаларында объект ID буйынса билдәләнә.

## Йәшәү циклы {#lifecycle}

NFT йәшәү циклы ғәмәлдәре өсөн махсус Iroha инструкциялары ҡулланыла:

- [`Register`](/ba/blockchain/instructions.md#un-register) башланғыс `content` ҡиммәте менән NFT булдыра. Ҡул ҡуйған аккаунт уның хужаһы була.
- [`Unregister`](/ba/blockchain/instructions.md#un-register) NFT-ны юя.
- [`Transfer`](/ba/blockchain/instructions.md#transfer) `owned_by` ҡиммәтен үҙгәртә.
- [`SetKeyValue` һәм `RemoveKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) NFT метамәғлүмәттәрен яңырта.

## Локаль селтәрҙә һынап ҡарау {#try-it-locally}

Был миҫалдарҙа һеҙ локаль селтәрҙе эшләтеп ебәргәнһегеҙ һәм [CLI ҡулланмаһы](/ba/get-started/operate-iroha-via-cli.md) буйынса булдырылған клиент конфигурацияһы һеҙҙә бар тип иҫәпләнә. Транзакция ебәргән командаларҙа комиссия түләүсе `--fee-payer authority` аша күрһәтелә:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Булдырылған урындағы селтәр үҙ клиенты өсөн ҡушымта доменын теркәмәй. `NFT_DOMAIN` ҡиммәтен ҡул ҡуйыусы иҫәпкә ҡараған йәки шул иҫәп `CanRegisterNft` рөхсәтенә эйә булған доменға ҡуйығыҙ. Домен булдырыу өсөн [Домендар](/ba/blockchain/domains.md#registration) бүлегендә тасуирланған декларатив `app alias setup plan` һәм `app alias setup apply` эш ағымын ҡулланығыҙ.

NFT теркәгеҙ. Теркәгәндә башланғыс эстәлек JSON форматында стандарт инеү ағымынан уҡыла:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT-ны туранан-тура тикшерегеҙ, шунан бөтә NFT исемлеген сығарығыҙ:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Метамәғлүмәт асҡысын өҫтәгеҙ һәм NFT-ны яңынан уҡығыҙ:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Метамәғлүмәт асҡысын юйығыҙ:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Теләк буйынса NFT-ны күсерегеҙ. Ағымдағы хужаны `owned_by` яланынан уҡыу өсөн `ledger nft get`, ә алыусы иҫәп идентификаторын табыу өсөн `account list --all` ҡулланығыҙ.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Миҫалды үтеп бөткәс, ундағы NFT-ны юйығыҙ. NFT ҡараған домендың хужаһы уны хатта башҡа аккаунтҡа күсергәндән һуң да юя ала:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Уҡыу һорауҙары һәм ваҡиғалар {#queries-and-events}

NFT исемлеген сығарыу өсөн [`FindNfts`](/ba/reference/queries.md#assets-nfts-and-rwas), береһен уҡыу өсөн [`FindNftById`](/ba/reference/queries.md#assets-nfts-and-rwas), ә аккаунтҡа ҡараған NFT исемлеген сығарыу өсөн [`FindNftsByAccountId`](/ba/reference/queries.md#assets-nfts-and-rwas) ҡулланығыҙ.

NFT теркәгәндә, юйғанда, күсергәндә һәм метамәғлүмәттәрен яңыртҡанда NFT мәғлүмәт ваҡиғалары барлыҡҡа килә. Реестрҙағы үҙгәрештәргә яҙылғанда йәки NFT йәшәү циклы ваҡиғаларына яуап биргән триггерҙар төҙөгәндә `Nft` мәғлүмәт ваҡиғалары фильтрын ҡулланығыҙ.

## Рөхсәттәр {#permissions}

Домендағы NFT менән домен хужаһы идара итә. NFT хужаһы уны күсерә ала, әммә токенһыҙ уның эстәлеген үҙгәртә лә, уны юя ла алмай:

| Ғәмәл | Айырым күрһәтелмәһә, кем башҡара ала | Башҡа аккаунт өсөн токен |
| --- | --- | --- |
| NFT теркәү | Домен хужаһы | `CanRegisterNft` |
| NFT-ны теркәүҙән төшөрөү | Домен хужаһы | `CanUnregisterNft` |
| NFT күсереү | NFT хужаһы йәки домен хужаһы | `CanTransferNft` |
| NFT эстәлеген үҙгәртеү | Домен хужаһы | `CanModifyNftMetadata` |

Был ҡағиҙәләрҙең үтәлеүен селтәрҙең [башҡарыусыһы](/ba/blockchain/permissions.md#runtime-validators) тәьмин итә, шуға күрә селтәр уны яңыртып вәкәләттәрҙе тикшереү тәртибен үҙгәртә ала. Токендарҙың ғәҙәттәге исемлеген [Рөхсәт токендары](/ba/reference/permissions.md) бүлегендә ҡарағыҙ.

## NFT һатыу {#selling-nfts}

Ғәҙәти күсереүҙә түләү алынмай. Мәғлүмәттәр моделендә билдәләнгән хаҡҡа һатыу ҙа ҡаралған. Һатыусы NFT-ны билдәле бер хаҡҡа тәҡдим итә, ә һатып алыусы бер аҙымда хаҡын түләй һәм уны ала. Ғәҙәттәге башҡарыусы был инструкцияларҙы кире ҡаға. [NFT һатыу тәҡдимдәре](/ba/blockchain/financial-instruments.md#nft-offers) бүлеген ҡарағыҙ.

## NFT ҡасан һайларға {#choosing-nfts}

Уникаллек һәм милек хоҡуғы мөһим булған яҙмалар өсөн NFT ҡулланығыҙ:

- сертификаттар, билдәләр, лицензиялар һәм таныҡлыҡтар
- ағзалыҡ йәки инеү хоҡуғы яҙмалары
- шәхескә бәйләнгән йәки аккаунтҡа ҡараған ҡушымта яҙмалары
- блокчейндан тыш һаҡланған медиафайлдарға, документтарға йәки манифестарға һылтанмалар

Үҙ-ара алмаштырыла торған берәмектәр балансын күрһәтеү өсөн һан менән күрһәтелгән актив ҡулланығыҙ. Мәғлүмәт реестрҙа булған объекттың бәләкәй бер атрибутынан ғына торһа, ябай [метамәғлүмәттәр](/ba/blockchain/metadata.md) ҡулланығыҙ.

Шулай уҡ ҡарағыҙ:

- [Активтар](/ba/blockchain/assets.md)
- [Метамәғлүмәттәр](/ba/blockchain/metadata.md)
- [Инструкциялар](/ba/blockchain/instructions.md)
- [Уҡыу һорауҙары](/ba/blockchain/queries.md)
