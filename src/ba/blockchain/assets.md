---
translation_locale: ba
translation_source: /blockchain/assets.md
translation_source_hash: 3f0d3821a752f8819f1fc86db8ae0711ff393f0cd517b26c3eab1846bcd26437
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Активтар {#assets}

Iroha актив - иҫәптә тотолған һанлы баланс. Һәр конкрет баланс `AssetDefinition` иҫәбенә йүнәлтелә, һәм билдәләмә был активтың нисек аталыуы, һуғылыуы, күрһәтелеүе һәм бүленеүе мөмкинлеген һүрәтләй.

## Активтар билдәләмәһе {#asset-definition}

`AssetDefinition` түбәндәгеләрҙе үҙ эсенә ала:

- `id`: конфиденциаль активтарҙы билдәләү адресы
- `name`: кеше уҡый торған дисплей исеме
- `description`: кеше уҡырға мөмкин булған факультатив һүрәтләмә
- `alias`: `<name>#<domain>.<dataspace>` йәки `<name>#<dataspace>` формаһындағы факультатив исемдәр.
- `spec`: баланстар өсөн һанлы аныҡлыҡ һәм сикләүҙәр
- `mintable`: минтабильлек сәйәсәте
- `logo`: факультатив `SoraFS` URI
- `metadata`: үҙаллы төп мәғәнәле метамәғлүмәт
- `balance_scope_policy`: баланстар глобаль йәки мәғлүмәт киңлеге менән сикләнгәнме?
- `owned_by`: билдәләмәне теркәгән йәки уға эйә булған иҫәп
- `total_quantity`: дөйөм сығарылған күләм
- `confidential_policy`: һаҡланған активтар операциялары өсөн сәйәсәт

Ассит билдәләмәһе IDs - каноник үтә күренмәле адрестар. Ҡасан билдәләмә домендан һәм исемдән төҙөлә, Iroha шул домен/исем проекцияһын UX һәм һорауҙар өсөн һаҡлай ала, әммә каноник текст формаһы барлыҡҡа килгән адрес булып тора.

## Активтар балансы {#asset-balance}

`Asset` түбәндәгеләрҙе үҙ эсенә ала:

- `id`: `AssetId`, ул активтарҙы билдәләүҙе, хужаның иҫәбен һәм факультатив баланс күләмен берләштерә.
- `value`: `Numeric` балансы

Хәүеф тотоусы иҫәбенең каноник һәм доменһыҙ булыуы мөмкин. Аҡса билдәләмәһе, мәҫәлән, `payments.universal` мәғлүмәт киңлеге буйынса квалификациялы домен аҫтында күҙаллана ала.

Тәүҙә активтың билдәләмәһе уны теркәгән иҫәп яҙмаһына ҡарай. Башланғыс блокта билдәләмәне ҡаҙнасылыҡҡа, ә доменды һаҡлаусыға тапшырығыҙ. Селтәр эш башлағас, актив сығарыу хоҡуғы ҡаҙнасылыҡта ҡала. Доменды тапшырыу актив сығарыу хоҡуғын бирмәй һәм клиенттарҙың иҫәптәрендәге ҡалдыҡтарҙы күсермәй.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Ҡулланырлыҡ {#mintability}

Активтар билдәләмәләре был mintability режимдарын хуплай:

|Режим |Мәғәнәһе |
| ------------ | ----------------------------------------------------------------- |
|`Infinitely` |Эластик тәьминәт. Активты ҡат-ҡат һуғып яндырырға мөмкин. |
|`Once` |Уны бер тапҡыр һуғып, һуңынан яндырырға мөмкин.|
|`Not` |Төп тәьминәт символы яндырылырға мөмкин, әммә ҡабаттан һуғылмай. |
|`Limited(n)` |Был сәйәсәт яңы активтар берәмектәрен сикләнгән һанда өҫтәмә операцияларҙа сығарырға мөмкинлек бирә. |

Ғәҙәти elastic assets өсөн `Infinitely`, ә fixed-supply йәки bounded-supply assets өсөн `Once` йәки `Limited(n)` ҡулланығыҙ. Asset supply алдан булдырылмаған булһа, `Not`-ты initial policy итеп ҡулланмағыҙ.

## Баланс күләме {#balance-scope}

`balance_scope_policy` баланстарҙың нисек һалыныуын контролдә тота:

- `Global`: бер иҫәп һәм активтар билдәләмәһе буйынса баланс һауыты
- `DataspaceRestricted`: баланстар мәғлүмәт майҙансығы контексты буйынса бүленә

Мәғлүмәт киңлеге менән сикләнгән баланстар бер үк актив билдәләмәһе Nexus мәғлүмәт киңлектәрендә ҡулланылған осраҡта файҙалы була, әммә баланстар айырым һаҡланырға тейеш.

## Taira менән һынап ҡарағыҙ. {#try-it-on-taira}

Был уҡырға ғына саҡырыуҙар асыҡ Taira тест селтәрендә реаль активтар билдәләмәләрен күрһәтә:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Хәҙерге Taira XOR түләү активтары билдәләмәһен табығыҙ:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Метамәғлүмәттәрҙе йөрөткән билдәләмәләрҙе эҙләгеҙ:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Өс миҫал да уҡыла. Taira буйынса активтарҙы минтлау, яндырыу йәки күсереү өсөн faucet менән тәьмин ителгән иҫәп һәм һаҡланған ағымды ҡулланығыҙ [SORA Nexus Мәғлүмәт биттәренә тоташтырыу ](/ba/get-started/sora-nexus-dataspaces.md).

Түләүле Taira актив миҫалы өсөн, faucet ярҙамсыһын һаҡлағыҙ [Taira-ла тест селтәре XOR-ын алыу](/ba/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) as `taira_faucet_claim.py`, һуңынан башта faucet активын талап итегеҙ һәм уны транзакция газ активы итеп ҡулланығыҙ:

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"
printf '{"gas_asset_id":"%s"}\n' "$TAIRA_FEE_ASSET" > taira.tx-metadata.json
```

Һуңынан `ledger asset mint`, `ledger asset burn` һәм `ledger asset transfer` командаларында `--metadata ./taira.tx-metadata.json` индерергә.

## Инструкциялар {#instructions}

Активтарҙы Iroha махсус күрһәтмәләре буйынса теркәп була, һуғырға, яндырырға һәм күсерергә мөмкин:

- [`Register` һәм `Unregister`](/ba/blockchain/instructions.md#un-register)
- [`Mint` һәм `Burn`](/ba/blockchain/instructions.md#mint-burn)
- [`Transfer`](/ba/blockchain/instructions.md#transfer)
- [`SetKeyValue` һәм `RemoveKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Шулай уҡ ҡарағыҙ:

- [CLI күрһәтмәһе](/ba/get-started/operate-iroha-via-cli.md)
- [Rust дәреслеге](/ba/guide/tutorials/rust.md)
- [Python дәреслеге](/ba/guide/tutorials/python.md)
- [JavaScript/TypeScript дәреслек](/ba/guide/tutorials/javascript.md)
- [Мәғлүмәт моделе](/ba/blockchain/data-model.md)
- [NFTs](/ba/blockchain/nfts.md)
