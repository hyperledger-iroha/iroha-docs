---
translation_locale: ba
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Метамәғлүмәттәр {#metadata}

Метамәғлүмәттәр — реестр объекттарына беркетелгән, асҡыс һәм ҡиммәт парҙарынан торған, тикшереү үткән һүҙлек. Асҡыстар — `Name` ҡиммәттәре, ә ҡиммәттәр — JSON (`Json`) форматындағы файҙалы мәғлүмәттәр.

Түбәндәге объекттарҙың метамәғлүмәттәре булырға мөмкин:

- домендар
- аккаунттар
- актив баланстары
- актив билдәләмәләре
- NFT
- RWA
- триггерҙар
- транзакциялар

Метамәғлүмәттәрҙә реестр торошонда һаҡланырға тейешле бәләкәй тасуирлау йәки индексация ҡырҙарын урынлаштырығыҙ. Ҙур күләмле файҙалы мәғлүмәттәрҙе WSV-нан тыш һаҡлағыҙ һәм уларға хеш-ҡиммәт, URI йәки SoraFS юлы аша һылтанығыҙ.

Метамәғлүмәттәр, активтар, NFT, RWA йәки блокчейндан тыш һаҡлау араһынан һайлау буйынса кәңәштәрҙе [Метамәғлүмәттәр һәм реестрҙа һаҡлау ысулдары](/ba/guide/configure/metadata-and-store-assets.md) бүлегендә ҡарағыҙ.

## Taira-ла һынап ҡарау {#try-it-on-taira}

Ресурстарҙы ғәҙәти тәртиптә уҡығанда метамәғлүмәттәр күренә. Был команда Taira селтәрендә әлеге ваҡытта метамәғлүмәттәре булған актив билдәләмәләренең исемлеген сығара:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Домендар һәм аккаунттар өсөн дә шул уҡ ысулды ҡулланығыҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Буш яуап та дөрөҫ һөҙөмтә булып һанала. Ул Taira объекттарының ағымдағы битендә метамәғлүмәттәр юҡлығын аңлата. Был мөрәжәғәт нөктәһендә хата килеп сыҡҡан тигән һүҙ түгел.

## Метамәғлүмәттәрҙе яңыртыу {#updating-metadata}

Метамәғлүмәттәр махсус Iroha инструкциялары ярҙамында үҙгәртелә:

- [`SetKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) асҡысты өҫтәй йәки алмаштыра
- [`RemoveKeyValue`](/ba/blockchain/instructions.md#setkeyvalue-removekeyvalue) асҡысты юя

Икеһе лә домендар, аккаунттар, актив билдәләмәләре, NFT, RWA һәм триггерҙар менән эшләй. Актив балансы өсөн айырым пар бар — `SetAssetKeyValue` һәм `RemoveAssetKeyValue`. Транзакцияның метамәғлүмәттәре ҡул ҡуйылған транзакцияға инә һәм уларҙы һуңынан үҙгәртеп булмай.

Айырым күрһәтелмәһә, транзакцияла метамәғлүмәттәрҙең ҡиммәттәрен бер-береһенең эсенә 8 кимәлгә тиклем урынлаштырырға мөмкин. Был сикте блокчейнда һаҡланған `max_metadata_depth` параметры билдәләй. Аккаунттың ҡайһы бер асҡыстары, мәҫәлән, актив күсереү көйләүҙәрен һаҡлаған асҡыс, реестрҙың үҙе өсөн бүленгән. Улар буйынса яҙыу кире ҡағыла.

Транзакцияны ебәргән вәкәләтле аккаунттың башҡарыу мөхитендәге әүҙем валидатор талап иткән рөхсәте булырға тейеш. Ғәҙәттәге рөхсәттәр исемлеген [Рөхсәт токендары](/ba/reference/permissions.md) бүлегендә ҡарағыҙ.

## CLI өсөн JSON форматында мәғлүмәт индереү {#json-input-for-the-cli}

`meta set` ҡиммәтте стандарт инеү ағымынан уҡый һәм уны каноник JSON форматында ғына ҡабул итә:

- объект асҡыстары алфавит тәртибендә урынлашҡан
- өлөштәр араһында буш урындар ҙа, яңы юлға күсеү билдәләре лә юҡ
- ҡиммәттән һуң яңы юлға күсеү билдәһе юҡ

Юғиһә команда `Json payload is valid but not in canonical lexical form` тигән хәбәр менән туҡтай. `echo` урынына `printf` ҡулланығыҙ, сөнки `echo` яңы юлға күсеү билдәһен өҫтәй. Ғәмәлдәге JSON файлдарының күбеһен `jq -cSj .` ярҙамында үҙгәртергә мөмкин:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Шул уҡ ҡағиҙә рөхсәттең `payload` ҡырына ла ҡағыла. Уны уратып алған JSON тексында буш урындар һәм яңы юлға күсеү билдәләре булыуы мөмкин.

## Ваҡиғалар {#events}

Метамәғлүмәттәр үҙгәргәндә мәғлүмәт ваҡиғалары барлыҡҡа килә. Ваҡиғаның файҙалы мәғлүмәттәре өсөн дөйөм тип — `MetadataChanged<Id>`:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

Асҡыс өҫтәлгәндә йәки алмаштырылғанда `MetadataInserted`, ә юйылғанда `MetadataRemoved` ваҡиғаһы барлыҡҡа килә.

Интеграция өсөн мөһим булған объект тибына йәки объект ID-һына ҡағылған метамәғлүмәт ваҡиғаларына ғына яҙылыу өсөн [мәғлүмәт ваҡиғалары фильтрҙарын](/ba/blockchain/filters.md#data-event-filters) ҡулланығыҙ.

## Уҡыу һорауҙары {#queries}

Метамәғлүмәттәр һоратып алынған объект составында ҡайтарыла. Мәҫәлән, [`FindAccountById`](/ba/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ba/reference/queries.md#domains-and-peers) йәки [`FindAssetDefinitionById`](/ba/reference/queries.md#assets-nfts-and-rwas) ҡулланығыҙ. NFT өсөн [`FindNfts`](/ba/reference/queries.md#assets-nfts-and-rwas) йәки [`FindNftsByAccountId`](/ba/reference/queries.md#assets-nfts-and-rwas), ә RWA лоттары өсөн [`FindRwas`](/ba/reference/queries.md#assets-nfts-and-rwas) ҡулланығыҙ. Шунан объекттың метамәғлүмәттәр ҡырын уҡығыҙ. NFT буйынса уҡыу һорауҙарына яуаптарҙа NFT объектының `content` һүҙлеге яҙманың метамәғлүмәттәре итеп бирелә.

Метамәғлүмәт асҡыстары реестр торошона инә, шуға күрә уларҙы тотороҡло итеп һайлағыҙ. Ҡушымта версияһын JSON ҡиммәтендә асыҡ итеп күрһәтеп булһа, версия алмашынған һайын уны асҡыс исеменә индермәгеҙ.
