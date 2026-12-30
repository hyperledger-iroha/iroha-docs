---
translation_locale: kk
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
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

Қаражаты жеткілікті сынақ есептік жазбасын және метадеректердің жаңа кілтін пайдаланыңыз. Жазу кезінде ескі мән жаңасымен ауыстырылады. Оқу құқығын метадеректерді өзгерту рұқсатынан бөлек тексеріңіз. Әр мысалды жеке іске қосып, қол қою кілттерін тек орындалу кезінде беріңіз.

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

Тіркелген қол қоюшылар `FindAccountById` арқылы өз метадеректерін оқи алады. `CanReadAccountData` белгілі бір есептік жазбаның метадеректеріндегі барлық кілттер мен мәндерді оқуға рұқсат береді. `CanReadAllLedgerData` барлық есептік жазбаларды қамтиды. Арнайы орындаушы оқуды қосымша шектей алады. Әдепкі орындаушыда өрістерді өз есептік жазбаңыздан басқасына көшіру үшін қабылдаушы есептік жазбаға қатысты `CanModifyAccountMetadata` рұқсаты қажет.

Rust тіліндегі бұл мысал екі өрісті бір транзакцияда бір есептік жазбадан екіншісіне тасымалдайды. Алдын ала оқу бөлек орындалады. Қабылдаушы есептік жазбадағы мәндер қайта жазылуы мүмкін. Бір уақытта бірнеше жазу әрекеті орындалуы мүмкін болса, транзакцияны орындау кезінде мәндерді күтілетін мәндермен салыстырыңыз. Бұл мысалда [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) қолданылады.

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

## Өріс қай нысанға тиесілі {#which-object-owns-a-field}

Метадеректер өрісі бір нысанға тиесілі. Өрісті кім өзгерте алатыны, кім оқи алатыны және кейін онымен не болатыны сол нысанға байланысты:

| Өрісті қайда орналастыру керек | Ол нені сипаттайды | Оны кім өзгерте алады |
| --- | --- | --- |
| Аккаунт | Бір клиентті немесе бір жүйені | Аккаунттың өзі немесе осы аккаунтқа қатысты `CanModifyAccountMetadata` рұқсатын ұстаушы |
| Актив анықтамасы | Барлық ұстаушыға ортақ валютаны немесе токенді тұтастай | Анықтаманың иесі немесе `CanModifyAssetDefinitionMetadata` рұқсатын ұстаушы |
| Актив балансы | Бір аккаунттағы бір активтің балансын | Баланс тиесілі аккаунт, анықтаманың иесі немесе `CanModifyAssetMetadata` не `CanModifyAssetMetadataWithDefinition` рұқсатын ұстаушы |
| Домен | Ұйымды немесе атаулар кеңістігін | Доменнің иесі немесе `CanModifyDomainMetadata` рұқсатын ұстаушы |
| NFT | Бір бірегей затты. Заттың иесі ауысқанда, өрістер онымен бірге өтеді | NFT доменінің иесі немесе `CanModifyNftMetadata` рұқсатын ұстаушы. NFT иесі болу өрісті өзгертуге жеткіліксіз |
| Транзакция | Бір өтінімді. Оны кейін ешкім өзгерте алмайды | Қол қоюшы, қол қойғанға дейін |

Мысалы, клиенттің адалдық деңгейі сол клиенттің аккаунтында сақталуы керек. Сағаттың кепілдігі сол сағаттың NFT токенінде сақталуы керек, өйткені ол келесі иесіне қажет болады.

«Кілт — мән» деректерін сақтайтын актив түрі жоқ. Бірнеше аккаунтқа ортақ «қойма» қажет болса, доменнің немесе NFT токенінің метадеректерін не [келісімшарттың](/kk/blockchain/smart-contracts.md) күйін пайдаланыңыз. [Метадеректер және тізілімде сақтау нұсқалары](/kk/guide/configure/metadata-and-store-assets.md) бетін қараңыз.

## Метадеректерді келісімшарттан өзгерту {#change-metadata-from-a-contract}

Келісімшарт метадеректерді `ledger::account::set_metadata` және `ledger::nft::set_metadata` арқылы өзгертеді. Мына келісімшарт клиенттердің адалдық деңгейін сақтайды:

<<< @/public/examples/contracts/labels.ko{kotodama}

Екі рұқсат қажет. Олардың біреуі ғана жоқ болса да, шақыру қатемен аяқталады және ештеңе өзгермейді:

- **Шақырушыға.** Келісімшарт иесі деңгейді өзгерте алатын әр аккаунтқа `Editor` рұқсатын береді. Бұл рұқсат иесінің өз аккаунтына да берілуі керек.
- **Келісімшартқа.** Келісімшарт шақырушының атынан емес, өз аккаунтының атынан әрекет етеді. Сондықтан әр клиент өз аккаунтына қатысты `CanModifyAccountMetadata` рұқсатын келісімшарттың аккаунтына береді.

Бір өзгерісті немесе бірден көп өзгерісті таңдаңыз:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Бір шақырудағы аккаунттар саны | 1 | 16-ға дейін |
| Бір аккаунтта қате болса | Басқа шақыруларға әсер етпейді | Ешбір аккаунт өзгермейді |
| Транзакциялар мен комиссиялар | Әр аккаунтқа бір-бірден | Бүкіл тізімге біреу, бірақ газ көбірек жұмсалады |
| Не үшін пайдалану керек | Бір-біріне тәуелсіз өзгерістер | Бірге орындалуы тиіс өзгерістер |

Kotodama тізімінің ең үлкен ұзындығы алдын ала бекітіледі және 64-тен аспайды. Аккаунттар одан көп болса, бірнеше шақыру жіберіп, қайсысы орындалғанын жазып отырыңыз.

`json { level: level }` бүтін санды `{"level":"2"}` сияқты ондық жол түрінде сақтайды. `get_int` тек осы пішінді оқиды. Клиент бағдарламасы `2` мәнін JSON саны ретінде жазса, келісімшарт декодтау қатесімен тоқтайды. Барлық клиент бағдарламасында бүтін сандарды жол түрінде жазыңыз.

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
