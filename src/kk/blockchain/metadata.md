---
translation_locale: kk
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Метадеректер {#metadata}

Метадеректер – блокчейн тізбелік объектілеріне тіркелген тексерілген кілт-мағына картасы. Кілттер – `Name` мәндер, ал мәндер – JSON (`Json`) жүктемелер.

Келесі объектілер метадеректерді тасымалдауы мүмкін:

- домендер
- есептер
- активтер
- активтер анықтамалары
- NFTs
- RWAs
- қоздырғыштар
- транзакциялар

Блокчейн регистрінің күйінде болу керек шағын сипаттамалық немесе индекстік өрістер үшін метадеректерді пайдаланыңыз. Үлкен жүктемелер WSV сыртында сақталуы керек және криптографиялық хеш мәні, URI немесе SoraFS жолы арқылы көрсетілуі тиіс.

Метадеректерді, активтерді, NFTs, RWAs немесе офф-чейн сақтау орнын таңдауға арналған нұсқаулар үшін [Метадеректер және блокчейн тіркелімін сақтау таңдау](/kk/guide/configure/metadata-and-store-assets.md) қараңыз.

## Осы жұмыс ағынын Taira бойынша іске қосыңыз {#try-it-on-taira}

Метадеректер әдеттегі ресурс оқу арқылы көрінеді. Бұл команда қазіргі уақытта метадеректері бар Taira активтер анықтамаларын көрсетеді:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Домендер мен есептік жазбалар үшін сол үлгіні пайдаланыңыз:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Бос нәтижені заңды нәтиже ретінде қарастырыңыз. Бұл Taira объектілерінің ағымдағы бетінде метадеректер жоқ екенін білдіреді, API ұшар нүктесінің сәтсіз болғанын емес.

## Мета деректерді жаңарту {#updating-metadata}

Метадеректер Iroha нұсқаулық операциялары арқылы өзгереді:

- [`SetKeyValue`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) кілтті қояды немесе ауыстырады
- [`RemoveKeyValue`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue) перненi алып тастайды

Транзакцияны жіберетін авторизациялау бастығы активті бағдарламалық қамтамасыз ету орындалу ортасын тексеруші талап ететін рұқсаты болуы керек. Әдепкі рұқсат беті үшін қараңыз [Рұқсат белгішелері](/kk/reference/permissions.md).

Қаражаты жеткілікті сынақ есептік жазбасын және метадеректердің жаңа кілтін пайдаланыңыз. Жазу кезінде ескі мән жаңасымен ауыстырылады. Оқу құқығын метадеректерді өзгерту рұқсатынан бөлек тексеріңіз. Әр мысалды жеке іске қосып, қол қою кілттерін тек орындалу кезінде беріңіз.

```bash
printf '%s\n' '{"tier":2}' |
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

Rust тіліндегі бұл мысал екі өрісті бір транзакцияда бір есептік жазбадан екіншісіне тасымалдайды. Алдын ала оқу бөлек орындалады. Қабылдаушы есептік жазбадағы мәндер қайта жазылуы мүмкін. Бір уақытта бірнеше жазу әрекеті орындалуы мүмкін болса, транзакцияны орындау кезінде мәндерді күтілетін мәндермен салыстырыңыз. Бұл мысалда [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453) қолданылады.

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

## Оқиғалар {#events}

Метадеректер өзгергенде деректер оқиғалары туындайды. Жалпы оқиға жүктемесі `MetadataChanged<Id>` болып табылады:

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

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
```

Интеграцияға маңызды болатын объектінің түрі немесе объектінің идентификаторы үшін тек метадеректер оқиғаларына жазылу үшін [деректер оқиғасы сүзгілері](/kk/blockchain/filters.md#data-event-filters) пайдаланыңыз.

## Сұраулар {#queries}

Метадеректер сұралған объектінің бөлігі ретінде қайтарылады. Мысалы, пайдаланыңыз [`FindAccountById`](/kk/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/kk/reference/queries.md#domains-and-peers), немесе [`FindAssetDefinitionById`](/kk/reference/queries.md#assets-nfts-and-rwas). Пайдалану [`FindNfts`](/kk/reference/queries.md#assets-nfts-and-rwas) немесе [`FindNftsByAccountId`](/kk/reference/queries.md#assets-nfts-and-rwas) үшін NFTs, және [`FindRwas`](/kk/reference/queries.md#assets-nfts-and-rwas) үшін RWA көп. Содан кейін объектінің метадеректер өрісін оқыңыз. NFT сұрау жауаптары көрсетеді NFT `content` жазбаның метадеректері ретінде карта.

Метадеректер кілттері блокчейн тізілім күйінің бөлігі болып табылады, сондықтан оларды тұрақты ұстаңыз және JSON мәні сол нұсқаны айқын түрде жеткізе алатын кезде қосымшалық нұсқа өзгерістерін кілт атына енгізуден аулақ болыңыз.
