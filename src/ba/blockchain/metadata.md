---
translation_locale: ba
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-6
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

Аҡсаһы етерлек булған һынау иҫәп яҙмаһын һәм метамәғлүмәттәр өсөн яңы асҡыс ҡулланығыҙ. Яҙғанда элекке ҡиммәт яңыһына алмаштырыла. Уҡыу хоҡуғын метамәғлүмәттәрҙе үҙгәртеү рөхсәтенән айырым тикшерегеҙ. Һәр миҫалды айырым эшләтеп ебәрегеҙ һәм ҡул ҡуйыу асҡыстарын программа эшләгәндә генә тапшырығыҙ.

```bash
printf '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

Теркәлгән ҡул ҡуйыусылар `FindAccountById` ярҙамында үҙ метамағлүмәттәрен уҡый ала. `CanReadAccountData` билдәле бер иҫәп яҙмаһының метамағлүмәттәрендәге бөтә асҡыстарҙы һәм ҡиммәттәрҙе уҡырға рөхсәт итә. `CanReadAllLedgerData` бөтә иҫәп яҙмаларын үҙ эсенә ала. Махсус башҡарыусы уҡыуҙы өҫтәмә рәүештә сикләй ала. Ғәҙәти башҡарыусы менән үҙ иҫәп яҙмағыҙҙан икенсеһенә яландарҙы күсереү өсөн ҡабул итеүсе иҫәп яҙмаһына `CanModifyAccountMetadata` рөхсәте кәрәк.

Rust телендәге был миҫалда ике ялан бер транзакцияла бер иҫәп яҙмаһынан икенсеһенә күсерелә. Алдан уҡыу айырым башҡарыла. Ҡабул итеүсе иҫәп яҙмаһындағы ҡиммәттәр үҙгәртелергә мөмкин. Бер үк ваҡытта бер нисә яҙыу башҡарылыуы мөмкин булһа, транзакция үтәлгәндә ҡиммәттәрҙе көтөлгән ҡиммәттәр менән сағыштырығыҙ. Был миҫалда [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) ҡулланыла.

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## Ҡыр ҡайһы объектҡа ҡарай {#which-object-owns-a-field}

Метамәғлүмәттәр ҡыры бер объектҡа ҡарай. Ҡырҙы кем үҙгәртә алыуы, кем уҡый алыуы һәм һуңынан уның менән нимә булыуы ошо объектҡа бәйле:

| Ҡырҙы ҡайҙа урынлаштырырға | Ул нимәне тасуирлай | Уны кем үҙгәртә ала |
| --- | --- | --- |
| Аккаунт | Бер клиентты йәки бер системаны | Аккаунт үҙе йәки ошо аккаунтҡа ҡағылған `CanModifyAccountMetadata` рөхсәтенә эйә булыусы |
| Актив билдәләмәһе | Бөтә эйәләр өсөн уртаҡ валютаны йәки токенды тулыһынса | Билдәләмәнең хужаһы йәки `CanModifyAssetDefinitionMetadata` рөхсәтенә эйә булыусы |
| Актив балансы | Бер аккаунттағы бер активтың балансын | Баланс эйәһе булған аккаунт, билдәләмәнең хужаһы йәки `CanModifyAssetMetadata` йә `CanModifyAssetMetadataWithDefinition` рөхсәтенә эйә булыусы |
| Домен | Ойошманы йәки исемдәр киңлеген | Домендың хужаһы йәки `CanModifyDomainMetadata` рөхсәтенә эйә булыусы |
| NFT | Бер уникаль әйберҙе. Әйбер яңы эйәгә күскәндә ҡырҙар ҙа уның менән бергә күсә | NFT доменының хужаһы йәки `CanModifyNftMetadata` рөхсәтенә эйә булыусы. NFT эйәһе булыу ҡырҙы үҙгәртеү өсөн етмәй |
| Транзакция | Бер мөрәжәғәтте. Һуңынан уны бер кем дә үҙгәртә алмай | Ҡул ҡуйыусы, ҡул ҡуйғанға тиклем |

Мәҫәлән, клиенттың тоғролоҡ кимәлен шул клиенттың аккаунтында һаҡларға кәрәк. Сәғәттең гарантияһын шул сәғәттең NFT-һында һаҡларға кәрәк, сөнки ул киләһе эйәһенә кәрәк буласаҡ.

Асҡыс-ҡиммәт парҙарын һаҡлаған актив төрө юҡ. Бер нисә аккаунт өсөн уртаҡ «һаҡлағыс» кәрәк булһа, домендың йәки NFT-ның метамәғлүмәттәрен йә [контракттың](/ba/blockchain/smart-contracts.md) торошон ҡулланығыҙ. [Метамәғлүмәттәр һәм реестрҙа һаҡлау ысулдары](/ba/guide/configure/metadata-and-store-assets.md) бүлеген ҡарағыҙ.

## Метамәғлүмәттәрҙе контракттан үҙгәртеү {#change-metadata-from-a-contract}

Контракт метамәғлүмәттәрҙе `ledger::account::set_metadata` һәм `ledger::nft::set_metadata` ярҙамында үҙгәртә. Был контракт клиенттарҙың тоғролоҡ кимәлен һаҡлай:

<<< @/public/examples/contracts/labels.ko{kotodama}

Ике рөхсәт кәрәк. Уларҙың береһе генә булмаһа ла, саҡырыу хата менән тамамлана, һәм бер нәмә лә үҙгәрмәй:

- **Саҡырыусыға.** Контракт хужаһы кимәлде үҙгәртә алған һәр аккаунтҡа `Editor` рөхсәтен бирә. Был рөхсәт хужаның үҙ аккаунтына ла бирелергә тейеш.
- **Контрактҡа.** Контракт саҡырыусы исеменән түгел, ә үҙ аккаунты исеменән эш итә. Шуға күрә һәр клиент үҙ аккаунтына ҡағылған `CanModifyAccountMetadata` рөхсәтен контракттың аккаунтына бирә.

Бер үҙгәреш менән күп үҙгәреш араһында һайлағыҙ:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Бер саҡырыуҙағы аккаунттар һаны | 1 | 16-ға тиклем |
| Бер аккаунтта хата булһа | Башҡа саҡырыуҙарға йоғонто яһамай | Бер аккаунт та үҙгәрмәй |
| Транзакциялар һәм комиссиялар | Һәр аккаунтҡа берәр | Бөтә исемлеккә берәү, әммә газ күберәк тотонола |
| Нимә өсөн ҡулланырға | Бер-береһенә бәйле булмаған үҙгәрештәр | Бергә башҡарылырға тейешле үҙгәрештәр |

Kotodama исемлегенең иң ҙур оҙонлоғо алдан билдәләнә һәм 64-тән артмай. Аккаунттар күберәк булһа, бер нисә саҡырыу ебәрегеҙ һәм ҡайһылары башҡарылғанын яҙып барығыҙ.

`json { level: level }` бөтөн һанды `{"level":"2"}` кеүек унарлы юл рәүешендә һаҡлай. `get_int` ошо форманы ғына уҡый. Клиент программаһы `2` ҡиммәтен JSON һаны итеп яҙһа, контракт декодлау хатаһы менән туҡтай. Бөтә клиент программаларында ла бөтөн һандарҙы юл рәүешендә яҙығыҙ.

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
