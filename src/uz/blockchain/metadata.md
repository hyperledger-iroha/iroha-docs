---
translation_locale: uz
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# Metama’lumotlar {#metadata}

Metama’lumot — reyestr obyektiga biriktiriladigan tekshirilgan kalit-qiymat xaritasi. Kalitlar `Name` qiymatlari, qiymatlar esa JSON (`Json`) foydali yuklaridir.

Quyidagi obyektlar metama’lumot olib yurishi mumkin:

- domenlar
- hisoblar
- aktivlar
- aktiv ta’riflari
- NFTs
- RWAs
- triggerlar
- tranzaksiyalar

Reyestr holatida saqlanishi lozim bo‘lgan kichik tavsifiy yoki indekslash maydonlari uchun metama’lumotdan foydalaning. Katta foydali yuklarni WSV tashqarisida saqlang va ularga dayjest, URI yoki SoraFS yo‘li orqali murojaat qiling.

Metama’lumotlar, aktivlar, NFTs, RWAs yoki zanjirdan tashqari saqlash usulini tanlash bo‘yicha [Metama’lumotlar va reyestrda saqlash variantlari](/uz/guide/configure/metadata-and-store-assets.md) bo‘limiga qarang.

## Taira da sinab ko‘rish {#try-it-on-taira}

Metama’lumotlar odatiy resurs o‘qishlarida ko‘rinadi. Bu buyruq hozir metama’lumotga ega Taira aktiv ta’riflarini sanaydi:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Domenlar va hisoblar uchun ayni usuldan foydalaning:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Bo‘sh natijani yaroqli deb hisoblang. Bu Taira obyektlarining joriy sahifasida metama’lumot yo‘qligini bildiradi, so‘nggi nuqta ishlamaganini emas.

## Metama’lumotlarni yangilash {#updating-metadata}

Metama’lumotlar Iroha maxsus ko‘rsatmalari bilan o‘zgartiriladi:

- [`SetKeyValue`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) kalitni kiritadi yoki almashtiradi
- [`RemoveKeyValue`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) kalitni olib tashlaydi

Tranzaksiyani yuborayotgan vakolat faol bajarish muhiti tekshiruvchisi talab qiladigan ruxsatga ega bo‘lishi shart. Standart ruxsatlar interfeysi uchun [Ruxsat tokenlari](/uz/reference/permissions.md) bo‘limiga qarang.

Yetarli mablag‘i bor sinov hisobi va yangi metama’lumot kalitidan foydalaning. Yozish amali eski qiymatni almashtiradi. O‘qish huquqini metama’lumotlarni o‘zgartirish ruxsatidan alohida tekshiring. Har bir misolni mustaqil ishga tushiring va imzolash kalitlarini faqat dastur ishlayotgan paytda uzating.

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

Ro‘yxatdan o‘tgan imzolovchilar `FindAccountById` orqali o‘z metama’lumotlarini o‘qiy oladi. `CanReadAccountData` muayyan hisob metama’lumotlarining barcha kalitlari va qiymatlarini o‘qishga ruxsat beradi. `CanReadAllLedgerData` barcha hisoblarni qamrab oladi. Maxsus ijrochi o‘qishni qo‘shimcha ravishda cheklashi mumkin. Standart ijrochida maydonlarni o‘z hisobingizdan boshqa hisobga ko‘chirish uchun qabul qiluvchi hisobga tegishli `CanModifyAccountMetadata` ruxsati kerak.

Rust tilidagi bu misolda ikkita maydon bir tranzaksiyada bir hisobdan boshqasiga ko‘chiriladi. Dastlabki o‘qish alohida bajariladi va qabul qiluvchi hisobdagi qiymatlar ustiga yozilishi mumkin. Agar bir vaqtning o‘zida boshqa yozish amallari ham bajarilishi mumkin bo‘lsa, tranzaksiya bajarilayotganda qiymatlarni kutilgan qiymatlar bilan solishtiring. Bu misolda [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453) ishlatiladi.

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

## Hodisalar {#events}

Metama’lumot o‘zgarganda ma’lumotlar hodisasi chiqariladi. Umumiy hodisa foydali yuki — `MetadataChanged<Id>`:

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

Integratsiya uchun muhim obyekt turi yoki identifikatoriga oid metama’lumot hodisalarigagina obuna bo‘lish uchun [ma’lumotlar hodisasi filtrlaridan](/uz/blockchain/filters.md#data-event-filters) foydalaning.

## So'rovlar {#queries}

Metama’lumotlar so‘ralgan obyektning bir qismi sifatida qaytariladi. Masalan, [`FindAccountById`](/uz/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/uz/reference/queries.md#domains-and-peers) yoki [`FindAssetDefinitionById`](/uz/reference/queries.md#assets-nfts-and-rwas) dan foydalaning. NFTs uchun [`FindNfts`](/uz/reference/queries.md#assets-nfts-and-rwas) yoki [`FindNftsByAccountId`](/uz/reference/queries.md#assets-nfts-and-rwas), RWA partiyalari uchun esa [`FindRwas`](/uz/reference/queries.md#assets-nfts-and-rwas) dan foydalaning. Keyin obyektning metama’lumot maydonini o‘qing. NFT so‘rovi javoblari NFT `content` xaritasini yozuv metama’lumoti sifatida ko‘rsatadi.

Metama’lumot kalitlari reyestr holatining bir qismidir. Ularni barqaror saqlang; versiyani JSON qiymatining o‘zida aniq ko‘rsatish mumkin bo‘lsa, ilovaga xos versiya almashishini kalit nomiga kodlamang.
