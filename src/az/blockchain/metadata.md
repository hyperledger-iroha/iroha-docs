---
translation_locale: az
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Metaməlumat {#metadata}

Metaməlumat reyestr obyektlərinə əlavə edilən, yoxlanılan açar-dəyər xəritəsidir. Açarlar `Name` dəyərləridir, dəyərlər isə JSON (`Json`) məzmunudur.

Bu obyektlər metaməlumat daşıya bilər:

- domenlər
- hesablar
- aktiv balansları
- aktiv tərifləri
- NFT
- RWA
- triggerlər
- tranzaksiyalar

Reyestr vəziyyətinə aid olan kiçik təsviri və ya indeksləmə sahələri üçün metaməlumatdan istifadə edin. Böyük məzmunlar WSV-dən kənarda saxlanmalı və onlara daycest, URI və ya SoraFS yolu ilə istinad edilməlidir.

Metaməlumat, aktivlər, NFT, RWA və zəncirdənkənar saxlama arasında seçim üçün [Metaməlumat və reyestrdə saxlama seçimləri](/az/guide/configure/metadata-and-store-assets.md) səhifəsinə baxın.

## Taira-da sınayın {#try-it-on-taira}

Metaməlumat resursların adi oxunuşunda görünür. Bu əmr hazırda metaməlumatı olan Taira aktiv təriflərinin siyahısını verir:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Domenlər və hesablar üçün eyni üsuldan istifadə edin:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Boş çıxışı düzgün nəticə sayın. Bu, Taira obyektlərinin cari səhifəsində metaməlumat olmadığını bildirir, son nöqtənin nasaz olduğunu yox.

## Metaməlumatın yenilənməsi {#updating-metadata}

Metaməlumat Iroha xüsusi təlimatları ilə dəyişdirilir:

- [`SetKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) açarı əlavə edir və ya əvəz edir
- [`RemoveKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) açarı silir

Hər ikisi domenlər, hesablar, aktiv tərifləri, NFT, RWA və triggerlər üzərində işləyir. Aktiv balansının öz cütü var: `SetAssetKeyValue` və `RemoveAssetKeyValue`. Tranzaksiya metaməlumatı imzalanmış tranzaksiyanın bir hissəsidir və sonradan dəyişdirilə bilməz.

Standart olaraq tranzaksiyada metaməlumat dəyərləri 8 səviyyəyə qədər iç-içə ola bilər. Limiti zəncirdaxili `max_metadata_depth` parametri təyin edir. Bəzi hesab açarları reyestrin özü üçün ayrılıb, məsələn, aktiv köçürmələrinə nəzarət ayarlarını saxlayan açar; onlara yazma rədd edilir.

Tranzaksiyanı göndərən səlahiyyətli hesabda icra mühitinin aktiv yoxlayıcısının tələb etdiyi icazə olmalıdır. Standart icazələr üçün [İcazə tokenləri](/az/reference/permissions.md) səhifəsinə baxın.

Kifayət qədər vəsaiti olan sınaq hesabından və yeni metaməlumat açarından istifadə edin. Yazma əməliyyatı əvvəlki dəyəri əvəz edir. Oxuma hüququnu metaməlumatı dəyişmək icazəsindən ayrıca yoxlayın. Hər bir nümunəni müstəqil işə salın və imzalama açarlarını yalnız icra zamanı ötürün.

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

Qeydiyyatdan keçmiş imzaçılar `FindAccountById` ilə öz metadatalarını oxuya bilərlər. `CanReadAccountData` konkret bir hesabın metadatalarındakı bütün açarları və dəyərləri oxumağa icazə verir. `CanReadAllLedgerData` bütün hesabları əhatə edir. Xüsusi icraçı oxuma hüququnu daha da məhdudlaşdıra bilər. Standart icraçı ilə sahələri öz hesabınızdan digər hesaba köçürmək üçün təyinat hesabı üzrə `CanModifyAccountMetadata` icazəsi lazımdır.

Rust dilindəki bu nümunə iki sahəni bir əməliyyatda bir hesabdan digərinə köçürür. Əvvəlki oxuma əməliyyatı ayrıca aparılır və təyinat hesabındakı dəyərlərin üzərinə yazıla bilər. Eyni vaxtda başqa yazma əməliyyatları mümkündürsə, icra zamanı dəyərləri gözlənilən dəyərlərlə tutuşdurun. Bu nümunədə [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) istifadə olunur.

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

## Sahə hansı obyektə aiddir {#which-object-owns-a-field}

Metaməlumat sahəsi bir obyektə aiddir. Sahəni kimin dəyişə, kimin oxuya biləcəyini və sonradan onunla nə baş verəcəyini həmin obyekt müəyyən edir:

| Sahəni hara qoymalı | Nəyi təsvir edir | Onu kim dəyişə bilər |
| --- | --- | --- |
| Hesab | Bir müştərini və ya bir sistemi | Hesabın özü və ya bu hesab üçün `CanModifyAccountMetadata` icazəsi olan hesab |
| Aktiv tərifi | Bütövlükdə valyutanı və ya tokeni, ona malik olan bütün hesablar üçün | Tərifin sahibi və ya `CanModifyAssetDefinitionMetadata` icazəsi olan hesab |
| Aktiv balansı | Bir hesabdakı bir aktivin balansını | Balansın olduğu hesab, tərifin sahibi, yaxud `CanModifyAssetMetadata` və ya `CanModifyAssetMetadataWithDefinition` icazəsi olan hesab |
| Domen | Təşkilatı və ya ad məkanını | Domenin sahibi və ya `CanModifyDomainMetadata` icazəsi olan hesab |
| NFT | Bir unikal əşyanı. Əşyanın yeni sahibi olduqda sahələr onunla birlikdə keçir | NFT domeninin sahibi və ya `CanModifyNftMetadata` icazəsi olan hesab. Təkcə NFT sahibi olmaq onu dəyişmək üçün kifayət deyil |
| Tranzaksiya | Bir sorğunu. Sonradan onu heç kim dəyişə bilməz | İmzalayan, imzadan əvvəl |

Məsələn, müştərinin loyallıq səviyyəsinin yeri müştərinin hesabıdır. Saatın zəmanətinin yeri isə saatın NFT obyektidir, çünki o, növbəti sahibə lazım olacaq.

Açar-dəyər məlumatlarını saxlayan aktiv tipi yoxdur. Bir neçə hesabın paylaşdığı “anbar” axtarırsınızsa, domenin və ya NFT obyektinin metaməlumatından, yaxud [müqavilənin](/az/blockchain/smart-contracts.md) vəziyyətindən istifadə edin. [Metaməlumat və reyestrdə saxlama seçimləri](/az/guide/configure/metadata-and-store-assets.md) səhifəsinə baxın.

## Metaməlumatın müqavilədən dəyişdirilməsi {#change-metadata-from-a-contract}

Müqavilə metaməlumatı `ledger::account::set_metadata` və `ledger::nft::set_metadata` ilə dəyişir. Bu müqavilə müştərilərin loyallıq səviyyəsini saxlayır:

<<< @/public/examples/contracts/labels.ko{kotodama}

İki icazə lazımdır. Onlardan hər hansı biri olmadıqda çağırış uğursuz olur və heç nə dəyişmir:

- **Çağıran üçün.** Müqavilənin sahibi səviyyəni dəyişə bilməli olan hər hesaba `Editor` icazəsini verir. Bu icazə sahibin öz hesabına da lazımdır.
- **Müqavilə üçün.** Müqavilə çağıranın adından yox, öz hesabı ilə hərəkət edir. Buna görə hər müştəri öz hesabı üçün `CanModifyAccountMetadata` icazəsini müqavilənin hesabına verir.

Bir dəyişiklik ilə çoxlu dəyişiklik arasında seçim edin:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Bir çağırışdakı hesablar | 1 | Ən çoxu 16 |
| Bir hesabda uğursuzluq olarsa | Digər çağırışlara təsir etmir | Heç bir hesab dəyişmir |
| Tranzaksiyalar və komissiyalar | Hər hesab üçün bir | Bütün siyahı üçün bir, daha çox gas ilə |
| Nə üçün istifadə etməli | Bir-birindən asılı olmayan dəyişikliklər | Bir-birinə bağlı dəyişikliklər |

Kotodama siyahısının sabit maksimum uzunluğu var və bu uzunluq ən çoxu 64 ola bilər. Daha çox hesab üçün bir neçə çağırış göndərin və hansılarının yerinə yetirildiyini qeyd edin.

`json { level: level }` tam ədədi onluq sətir kimi saxlayır, məsələn, `{"level":"2"}`. `get_int` yalnız bu formanı oxuyur. Müştəri proqramı JSON ədədi olaraq `2` yazarsa, müqavilə dekodlaşdırma xətası ilə dayanır. Bütün müştəri proqramlarında tam ədədləri sətir kimi yazın.

## CLI üçün JSON girişi {#json-input-for-the-cli}

`meta set` dəyəri standart girişdən oxuyur və onu yalnız kanonik JSON kimi qəbul edir:

- obyekt açarları əlifba sırası ilədir
- hissələr arasında boşluq və ya sətir keçidi yoxdur
- dəyərdən sonra sətir keçidi yoxdur

Əks halda əmr `Json payload is valid but not in canonical lexical form` mesajı ilə dayanır. `echo` əvəzinə `printf` istifadə edin, çünki `echo` sətir keçidi əlavə edir. `jq -cSj .` mövcud JSON fayllarının çoxunu çevirir:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Eyni qayda icazənin `payload` sahəsinə də aiddir. Onun ətrafındakı JSON-da boşluqlar və sətir keçidləri ola bilər.

## Hadisələr {#events}

Metaməlumat dəyişdikdə məlumat hadisələri yaranır. Hadisənin ümumi məzmunu `MetadataChanged<Id>` tipidir:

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

Açar əlavə və ya əvəz edildikdə `MetadataInserted`, silindikdə isə `MetadataRemoved` hadisəsi yaranır.

Yalnız inteqrasiyanız üçün vacib olan obyekt tipinin və ya obyekt ID-sinin metaməlumat hadisələrinə abunə olmaq üçün [məlumat hadisəsi filtrlərindən](/az/blockchain/filters.md#data-event-filters) istifadə edin.

## Sorğular {#queries}

Metaməlumat sorğulanan obyektin tərkibində qaytarılır. Məsələn, [`FindAccountById`](/az/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/az/reference/queries.md#domains-and-peers) və ya [`FindAssetDefinitionById`](/az/reference/queries.md#assets-nfts-and-rwas) istifadə edin. NFT üçün [`FindNfts`](/az/reference/queries.md#assets-nfts-and-rwas) və ya [`FindNftsByAccountId`](/az/reference/queries.md#assets-nfts-and-rwas), RWA lotları üçün isə [`FindRwas`](/az/reference/queries.md#assets-nfts-and-rwas) istifadə edin. Sonra obyektin metaməlumat sahəsini oxuyun. NFT sorğularının cavabları NFT-nin `content` xəritəsini qeydin metaməlumatı kimi göstərir.

Metaməlumat açarları reyestr vəziyyətinin bir hissəsidir, ona görə də onları sabit saxlayın və JSON dəyəri versiyanı açıq daşıya bildikdə tətbiqin tez-tez dəyişən versiyalarını açarın adına yazmayın.
