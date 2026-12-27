---
translation_locale: az
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Metaməlumat {#metadata}

Metaməlumat, blok zənciri dəftər obyektlərinə əlavə edilmiş yoxlanılmış açar-dəyər xəritəsidir. Açarlar `Name` dəyərlər və dəyərlər JSON (`Json`) yük məlumatlarıdır.

Aşağıdakı obyektlər metadatanı daşıya bilər:

- domenlər
- hesablar
- aktivlər
- aktivlərin tərifləri
- NFTs
- RWAs
- tetikləyicilər
- əməliyyatlar

Zəncir blok dəftəri vəziyyətinə aid olan kiçik təsviri və ya indeksləmə sahələri üçün metadata-dan istifadə edin. Böyük yük məlumatları WSV xaricində saxlanmalı və kriptoqrafik xülasə dəyəri, URI və ya SoraFS yolu ilə istinad edilməlidir.

Metadataların, aktivlərin, NFTs, RWAs və ya off-chain yaddaşın seçilməsi ilə bağlı təlimat üçün [Meta məlumatlar və blokçeyn dəftərxanası Saxlama Seçimləri](/az/guide/configure/metadata-and-store-assets.md)-a baxın.

## Bu iş axınını Taira üzərində işə sal {#try-it-on-taira}

Metaməlumat normal resurs oxumaları vasitəsilə görünür. Bu əmrlə hazırda metaməlumatı olan Taira aktiv təyinatları siyahıya alınır:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Domenlər və hesablar üçün eyni nümunədən istifadə edin:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Boş çıxışı etibarlı nəticə kimi qəbul edin. Bu, mövcud Taira obyekt səhifəsinin metadatalara malik olmamasını nəzərdə tutur, API son nöqtəsinin uğursuz olduğunu yox.

## Metadatanı Yeniləmək {#updating-metadata}

Metaməlumat Iroha Təlimat əməliyyatları ilə dəyişdirilir:

- [`SetKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) açarı əlavə edir və ya əvəz edir
- [`RemoveKeyValue`](/az/blockchain/instructions.md#setkeyvalue-removekeyvalue) açarı çıxarır

Əməliyyatı təqdim edən səlahiyyət prinsipi aktiv proqram icra mühitinin yoxlayıcısı tərəfindən tələb olunan icazəyə malik olmalıdır. Defolt icazə səthinə baxmaq üçün [İcazə Jetonları](/az/reference/permissions.md) səhifəsinə baxın.

Kifayət qədər vəsaiti olan sınaq hesabından və yeni metaməlumat açarından istifadə edin. Yazma əməliyyatı əvvəlki dəyəri əvəz edir. Oxuma hüququnu metaməlumatı dəyişmək icazəsindən ayrıca yoxlayın. Hər bir nümunəni müstəqil işə salın və imzalama açarlarını yalnız icra zamanı ötürün.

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

Qeydiyyatdan keçmiş imzaçılar `FindAccountById` ilə öz metadatalarını oxuya bilərlər. `CanReadAccountData` konkret bir hesabın metadatalarındakı bütün açarları və dəyərləri oxumağa icazə verir. `CanReadAllLedgerData` bütün hesabları əhatə edir. Xüsusi icraçı oxuma hüququnu daha da məhdudlaşdıra bilər. Standart icraçı ilə sahələri öz hesabınızdan digər hesaba köçürmək üçün təyinat hesabı üzrə `CanModifyAccountMetadata` icazəsi lazımdır.

Rust dilindəki bu nümunə iki sahəni bir əməliyyatda bir hesabdan digərinə köçürür. Əvvəlki oxuma əməliyyatı ayrıca aparılır və təyinat hesabındakı dəyərlərin üzərinə yazıla bilər. Eyni vaxtda başqa yazma əməliyyatları mümkündürsə, icra zamanı dəyərləri gözlənilən dəyərlərlə tutuşdurun. Bu nümunədə [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453) istifadə olunur.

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

## Tədbirlər {#events}

Məlumat hadisələri metadata dəyişdikdə yayılır. Ümumi hadisə yükü `MetadataChanged<Id>` şəklindədir:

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

Yalnız bir inteqrasiya üçün vacib olan obyekt növü və ya obyekt ID-si üçün metadatanın hadisələrinə abunə olmaq üçün [məlumat hadisəsi filtrləri](/az/blockchain/filters.md#data-event-filters)-dən istifadə edin.

## Sorğular {#queries}

Metadatan sorğulanan obyektin bir hissəsi olaraq qaytarılır. Məsələn, istifadə edin [`FindAccountById`](/az/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/az/reference/queries.md#domains-and-peers), və ya [`FindAssetDefinitionById`](/az/reference/queries.md#assets-nfts-and-rwas). İstifadə et [`FindNfts`](/az/reference/queries.md#assets-nfts-and-rwas) və ya [`FindNftsByAccountId`](/az/reference/queries.md#assets-nfts-and-rwas) üçün NFTs, və [`FindRwas`](/az/reference/queries.md#assets-nfts-and-rwas) üçün RWA çox. Sonra obyektin metadatası sahəsini oxuyun. NFT sorgu cavabları ortaya çıxarır NFT `content` xəritəni qeydin metadata kimi.

Metaməlumat açarları blokçeyn dəftərxana vəziyyətinin bir hissəsidir, buna görə də onları stabilliyini qoruyun və tətbiqə xas versiya dəyişikliklərini açar adına kodlaşdırmaqdan çəkinin, JSON dəyəri bu versiyanı açıq şəkildə daşıya bildiyi zaman.
