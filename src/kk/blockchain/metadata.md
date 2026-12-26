---
translation_locale: kk
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Метадеректер {#metadata}

Метадеректер — тізілім нысандарына бекітілген, тексерілетін «кілт — мән» картасы. Кілттер — `Name` мәндері, ал мәндер — JSON (`Json`) мазмұндары.

Мына нысандардың метадеректері болуы мүмкін:

- домендер
- аккаунттар
- актив баланстары
- актив анықтамалары
- NFT
- RWA
- триггерлер
- транзакциялар

Метадеректерді тізілім күйінде болуы керек шағын сипаттамалық немесе индекстеу өрістері үшін пайдаланыңыз. Үлкен мазмұнды WSV құрылымынан тыс сақтап, оған дайджест, URI немесе SoraFS жолы арқылы сілтеме жасау керек.

Метадеректерді, активтерді, NFT, RWA немесе блокчейннен тыс сақтауды таңдау бойынша нұсқауларды [Метадеректер және тізілімде сақтау нұсқалары](/kk/guide/configure/metadata-and-store-assets.md) бетінен қараңыз.

## Taira желісінде сынап көру {#try-it-on-taira}

Метадеректер ресурстарды кәдімгі оқу арқылы көрінеді. Бұл пәрмен қазір метадеректері бар Taira актив анықтамаларының тізімін шығарады:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Дәл осы үлгіні домендер мен аккаунттар үшін пайдаланыңыз:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Бос нәтижені жарамды нәтиже деп есептеңіз. Ол соңғы нүктенің істен шыққанын емес, Taira нысандарының ағымдағы бетінде метадеректер жоқ екенін білдіреді.

## Метадеректерді жаңарту {#updating-metadata}

Метадеректер Iroha арнайы нұсқаулары арқылы өзгертіледі:

- [`SetKeyValue`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) кілтті енгізеді немесе алмастырады
- [`RemoveKeyValue`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) кілтті алып тастайды

Екеуі де домендерге, аккаунттарға, актив анықтамаларына, NFT, RWA және триггерлерге қолданылады. Актив балансының өз жұбы бар: `SetAssetKeyValue` және `RemoveAssetKeyValue`. Транзакция метадеректері қол қойылған транзакцияның бөлігі болғандықтан, оларды кейін өзгертуге болмайды.

Әдепкі бойынша транзакцияда метадеректер мәндері 8 деңгейге дейін кірістірілуі мүмкін. Шектеуді тізбектегі `max_metadata_depth` параметрі белгілейді. Аккаунттың кейбір кілттері тізілімнің өзіне резервтелген, мысалы, актив аударымдарын бақылау параметрлерін сақтайтын кілт; оларға жазу әрекеті қабылданбайды.

Транзакция жіберетін уәкілетті аккаунтта орындау ортасының белсенді тексерушісі талап ететін рұқсат болуы тиіс. Әдепкі рұқсаттар жиынын [Рұқсат токендері](/kk/reference/permissions.md) бетінен қараңыз.

## CLI үшін JSON кірісі {#json-input-for-the-cli}

`meta set` мәнді стандартты кірістен оқиды және оны тек канондық JSON түрінде қабылдайды:

- нысан кілттері әліпби ретімен орналасады
- бөліктердің арасында бос орын немесе жол үзілімі болмайды
- мәннен кейін жол үзілімі болмайды

Әйтпесе пәрмен `Json payload is valid but not in canonical lexical form` хабарымен тоқтайды. `echo` орнына `printf` пайдаланыңыз, себебі `echo` жол үзілімін қосады. `jq -cSj .` бар JSON файлдарының көпшілігін түрлендіреді:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Бұл ереже рұқсаттың `payload` өрісіне де қолданылады. Оны қоршап тұрған JSON ішінде бос орындар мен жол үзілімдері болуы мүмкін.

## Оқиғалар {#events}

Метадеректер өзгергенде деректер оқиғалары шығарылады. Жалпы оқиға мазмұны — `MetadataChanged<Id>`:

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

Кілт қосылғанда немесе алмастырылғанда `MetadataInserted`, ал өшірілгенде `MetadataRemoved` оқиғасы шығады.

Интеграцияңызға маңызды нысан түрінің немесе нысан ID-інің метадерек оқиғаларына ғана жазылу үшін [деректер оқиғаларының сүзгілерін](/kk/blockchain/filters.md#data-event-filters) пайдаланыңыз.

## Сұраулар {#queries}

Метадеректер сұралған нысанның бөлігі ретінде қайтарылады. Мысалы, [`FindAccountById`](/kk/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/kk/reference/queries.md#domains-and-peers) немесе [`FindAssetDefinitionById`](/kk/reference/queries.md#assets-nfts-and-rwas) пайдаланыңыз. NFT үшін [`FindNfts`](/kk/reference/queries.md#assets-nfts-and-rwas) немесе [`FindNftsByAccountId`](/kk/reference/queries.md#assets-nfts-and-rwas), ал RWA лоттары үшін [`FindRwas`](/kk/reference/queries.md#assets-nfts-and-rwas) пайдаланыңыз. Содан кейін нысанның метадерек өрісін оқыңыз. NFT сұрауларының жауаптары NFT `content` картасын жазба метадеректері ретінде көрсетеді.

Метадерек кілттері тізілім күйінің бөлігі болып табылады, сондықтан оларды тұрақты ұстаңыз; JSON мәні нұсқаны айқын көрсете алатын болса, қолданбаға тән нұсқа өзгерістерін кілт атауына жазбаңыз.
