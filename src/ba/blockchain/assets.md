---
translation_locale: ba
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Активтар {#assets}

Iroha-ла актив — аккаунттағы һан менән күрһәтелгән баланс. Һәр аныҡ баланс `AssetDefinition` объектына һылтана, ә был билдәләмә активҡа нисек исем бирергә, уның берәмектәрен нисек сығарырға, активты нисек күрһәтергә һәм өлөштәргә бүлергә мөмкин икәнен тасуирлай.

## Актив билдәләмәһе {#asset-definition}

`AssetDefinition` түбәндәгеләрҙе үҙ эсенә ала:

- `id`: актив билдәләмәһенең каноник адресы
- `name`: экранда күрһәтеү өсөн уҡырға уңайлы исем
- `description`: мотлаҡ булмаған, уҡырға уңайлы тасуирлама
- `alias`: `<name>#<domain>.<dataspace>` йәки `<name>#<dataspace>` рәүешендәге мотлаҡ булмаған псевдоним
- `spec`: баланс ҡиммәттәренең һанлы теүәллеге һәм уларға ҡуйылған сикләүҙәр
- `mintable`: яңы берәмектәр сығарыу мөмкинлеген билдәләгән сәйәсәт
- `logo`: мотлаҡ булмаған `SoraFS` URI-һы
- `metadata`: асҡыс һәм ҡиммәт парҙарынан торған ирекле метамәғлүмәттәр
- `balance_scope_policy`: баланстарҙың глобаль йә мәғлүмәт киңлеге менән сикләнгән булыуын билдәләй
- `owning_domain` — билдәләмә ҡараған домен, әгәр ундай домен булһа
- `owned_by`: билдәләмәне теркәгән йәки уға эйә булған аккаунт
- `total_quantity`: сығарылған берәмектәрҙең дөйөм һаны
- `confidential_policy`: актив менән йәшерелгән ғәмәлдәр башҡарыу сәйәсәте

Актив билдәләмәләренең ID ҡиммәттәре — эстәлеге асылмаған каноник адрестар. Билдәләмә домен һәм исем нигеҙендә төҙөлһә, Iroha уны UX һәм уҡыу һорауҙары өсөн домен һәм исем рәүешендә лә һаҡлай ала, әммә каноник текст формаһы — булдырылған адрес.

## Актив балансы {#asset-balance}

`Asset` түбәндәгеләрҙе үҙ эсенә ала:

- `id`: актив билдәләмәһен, актив эйәһенең аккаунтын һәм, күрһәтелһә, баланстың ҡулланыу өлкәһен берләштергән `AssetId`
- `value` — `Quantity` тибындағы баланс. Ул тиҫкәре була алмай

Эйә иҫәбе каноник һәм доменһыҙ. Актив билдәләмәһе мәғлүмәт киңлеге менән аныҡланған домен аҫтында күрһәтелә ала, мәҫәлән, `payments.universal`.

Тәүҙә активтың билдәләмәһе уны теркәгән иҫәп яҙмаһына ҡарай. Башланғыс блокта билдәләмәне ҡаҙнасылыҡҡа, ә доменды һаҡлаусыға тапшырығыҙ. Селтәр эш башлағас, актив сығарыу хоҡуғы ҡаҙнасылыҡта ҡала. Доменды тапшырыу актив сығарыу хоҡуғын бирмәй һәм клиенттарҙың иҫәптәрендәге ҡалдыҡтарҙы күсермәй.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Актив берәмектәрен сығарыу мөмкинлеге {#mintability}

Актив билдәләмәләрендә берәмектәр сығарыуҙың түбәндәге режимдары ҡаралған:

| Режим | Мәғәнәһе |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Әйләнештәге берәмектәр һаны үҙгәреп тора. Актив берәмектәрен күп тапҡыр сығарырға һәм юҡ итергә мөмкин. |
| `Once` | Сығарылыш күләме үҙгәрмәҫ токен. Берәмектәрен бер тапҡыр сығарырға, унан һуң юҡ итергә була. |
| `Not` | Сығарылыш күләме үҙгәрмәҫ токен. Берәмектәрен юҡ итергә була, әммә яңынан сығарып булмай. |
| `Limited(n)` | Сәйәсәт активтың яңы берәмектәрен сығарыу өсөн өҫтәмә ғәмәлдәр һанын сикләй. |

Әйләнештәге берәмектәре һаны үҙгәреп торған ғәҙәти активтар өсөн `Infinitely`, ә сығарылыш күләме үҙгәрмәҫ йәки сикләнгән активтар өсөн `Once` йәки `Limited(n)` ҡулланығыҙ. Активтың әйләнештәге берәмектәре һаны әлегә билдәләнмәгән булһа, башланғыс сәйәсәт итеп `Not` һайламағыҙ.

## Баланстың ғәмәлдә булыу даирәһе {#balance-scope}

`balance_scope_policy` баланстарҙы нисек төркөмләргә икәнен билдәләй:

- `Global`: һәр аккаунт һәм актив билдәләмәһе пары өсөн бер баланс
- `DataspaceRestricted`: баланстар мәғлүмәт киңлеге контексы буйынса бүленә

Бер үк актив билдәләмәһе бер нисә SORA Nexus мәғлүмәт киңлегендә ҡулланылып, баланстар айырым ҡалырға тейеш булғанда, мәғлүмәт киңлеге менән сикләнгән баланстар файҙалы.

## Taira-ла һынап ҡарау {#try-it-on-taira}

Уҡыу өсөн генә тәғәйенләнгән был саҡырыуҙар асыҡ Taira һынау селтәрендәге ысын актив билдәләмәләрен күрһәтә:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Taira селтәрендә әлеге ваҡытта комиссия түләү өсөн ҡулланылған XOR активының билдәләмәһен табығыҙ:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Метамәғлүмәттәре булған билдәләмәләрҙе эҙләгеҙ:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Өс миҫал да уҡыу ғәмәлдәре булып тора. Taira-ла активтар сығарыу, яндырыу йәки күсереү өсөн һынау аҡсаһы биреү хеҙмәте аша аҡсаландырылған иҫәпте һәм [Taira һәм Minamoto ярҙамында SORA Nexus өсөн ҡушымта эшләү](/ba/get-started/sora-nexus-dataspaces.md) бүлегендәге һаҡланған эш ағымын ҡулланығыҙ.

Taira-ла комиссия түләнә торған актив миҫалы өсөн башта [Taira-ла һынау селтәре өсөн XOR алыу](/ba/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бүлегендәге әҙер һынау аҡсаһы биреү хеҙмәте ағымы аша ҡул ҡуйыусының иҫәбен аҡсаландырығыҙ. Һуңынан `ledger asset mint`, `ledger asset burn` һәм `ledger asset transfer` командаларына `--fee-payer authority` параметрын бирегеҙ; CLI ҡул ҡуйыр алдынан Taira комиссия активында теүәл комиссияны күрһәтә:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Инструкциялар {#instructions}

Махсус Iroha инструкциялары ярҙамында активтарҙы теркәргә, уларҙың берәмектәрен сығарырға, юҡ итергә һәм күсерергә мөмкин:

- [`Register` һәм `Unregister`](/ba/blockchain/instructions.md#un-register)
- [`Mint` һәм `Burn`](/ba/blockchain/instructions.md#mint-burn)
- [`Transfer`](/ba/blockchain/instructions.md#transfer)
- [`SetKeyValue` һәм `RemoveKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Айырым күрһәтелмәһә, түбәндәге ҡағиҙәләр ғәмәлдә була:

| Ғәмәл | Кем башҡара ала | Башҡа аккаунттар өсөн рөхсәт токендары |
| --- | --- | --- |
| Доменда билдәләмә теркәү | Домен эйәһе | Юҡ |
| Сығарыу | Билдәләмә эйәһе | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Юҡ итеү | Баланс йәки билдәләмә эйәһе | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Балансты күсереү | Баланс эйәһе | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Билдәләмә эйәһе аккаунттарға сикләүҙәр ҙә ҡуя ала. Ул күсереүҙәрҙе тыя, билдәле бер осорҙа аккаунттан күсерелгән сумманы йәки балансты сикләй ала. [Актив күсереүҙе көйләү](/ba/blockchain/financial-instruments.md#asset-transfer-controls) бүлеген ҡарағыҙ.

Шулай уҡ ҡарағыҙ:

- [CLI буйынса ҡулланма](/ba/get-started/operate-iroha-via-cli.md)
- [Rust буйынса аҙымлап өйрәнеү ҡулланмаһы](/ba/guide/tutorials/rust.md)
- [Python буйынса аҙымлап өйрәнеү ҡулланмаһы](/ba/guide/tutorials/python.md)
- [JavaScript/TypeScript буйынса аҙымлап өйрәнеү ҡулланмаһы](/ba/guide/tutorials/javascript.md)
- [Мәғлүмәттәр моделе](/ba/blockchain/data-model.md)
- [NFT](/ba/blockchain/nfts.md)
- [Активтар өсөн реестрҙағы эскроу](/ba/blockchain/escrow.md)
- [Финанс инструменттары](/ba/blockchain/financial-instruments.md)
