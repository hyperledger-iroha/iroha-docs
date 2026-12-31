---
translation_locale: uz
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Metama’lumotlar {#metadata}

Metama’lumotlar — reyestr obyektlariga biriktirilgan, tekshiriladigan kalit-qiymat xaritasi. Kalitlar `Name` qiymatlari, qiymatlar esa JSON (`Json`) foydali yuklaridir.

Quyidagi obyektlarda metama’lumotlar bo‘lishi mumkin:

- domenlar
- hisoblar
- aktiv balanslari
- aktiv ta’riflari
- NFT
- RWA
- triggerlar
- tranzaksiyalar

Metama’lumotlardan reyestr holatida turishi kerak bo‘lgan kichik tavsif yoki indekslash maydonlari uchun foydalaning. Katta foydali yuklarni WSV tashqarisida saqlash va ularga dayjest, URI yoki SoraFS yo‘li orqali havola qilish kerak.

Metama’lumotlar, aktivlar, NFTs, RWAs yoki zanjirdan tashqari saqlash usulini tanlash bo‘yicha [Metama’lumotlar va reyestrda saqlash variantlari](/uz/guide/configure/metadata-and-store-assets.md) bo‘limiga qarang.

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Metama’lumotlar resurslarni odatdagi o‘qishda ko‘rinadi. Quyidagi buyruq hozir metama’lumotlari bor Taira aktiv ta’riflarini chiqaradi:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Domenlar va hisoblar uchun ham shu usuldan foydalaning:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Bo‘sh natijani to‘g‘ri natija deb qabul qiling. U Taira obyektlarining joriy sahifasida metama’lumotlar yo‘qligini bildiradi, so‘nggi nuqta ishlamaganini emas.

## Metama’lumotlarni yangilash {#updating-metadata}

Metama’lumotlar Iroha maxsus ko‘rsatmalari bilan o‘zgartiriladi:

- [`SetKeyValue`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) kalitni qo‘shadi yoki almashtiradi
- [`RemoveKeyValue`](/uz/blockchain/instructions.md#setkeyvalue-removekeyvalue) kalitni olib tashlaydi

Ikkalasi ham domenlar, hisoblar, aktiv ta’riflari, NFT, RWA va triggerlar bilan ishlaydi. Aktiv balansining o‘z juftligi bor: `SetAssetKeyValue` va `RemoveAssetKeyValue`. Tranzaksiya metama’lumotlari imzolangan tranzaksiyaning bir qismidir va ularni keyin o‘zgartirib bo‘lmaydi.

Standart holatda tranzaksiyadagi metama’lumot qiymatlari 8 darajagacha ichma-ich joylashishi mumkin. Cheklovni zanjirdagi `max_metadata_depth` parametri belgilaydi. Ba’zi hisob kalitlari, masalan, aktiv o‘tkazmalarini nazorat qilish sozlamalari saqlanadigan kalit, reyestrning o‘zi uchun zaxiralangan va ularga yozish rad etiladi.

Tranzaksiyani yuboradigan vakolatli hisobda bajarish muhitining faol tekshiruvchisi talab qiladigan ruxsat bo‘lishi shart. Standart ruxsatlar to‘plami uchun [Ruxsat tokenlari](/uz/reference/permissions.md) sahifasiga qarang.

Yetarli mablag‘i bor sinov hisobi va yangi metama’lumot kalitidan foydalaning. Yozish amali eski qiymatni almashtiradi. O‘qish huquqini metama’lumotlarni o‘zgartirish ruxsatidan alohida tekshiring. Har bir misolni mustaqil ishga tushiring va imzolash kalitlarini faqat dastur ishlayotgan paytda uzating.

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

Ro‘yxatdan o‘tgan imzolovchilar `FindAccountById` orqali o‘z metama’lumotlarini o‘qiy oladi. `CanReadAccountData` muayyan hisob metama’lumotlarining barcha kalitlari va qiymatlarini o‘qishga ruxsat beradi. `CanReadAllLedgerData` barcha hisoblarni qamrab oladi. Maxsus ijrochi o‘qishni qo‘shimcha ravishda cheklashi mumkin. Standart ijrochida maydonlarni o‘z hisobingizdan boshqa hisobga ko‘chirish uchun qabul qiluvchi hisobga tegishli `CanModifyAccountMetadata` ruxsati kerak.

Rust tilidagi bu misolda ikkita maydon bir tranzaksiyada bir hisobdan boshqasiga ko‘chiriladi. Dastlabki o‘qish alohida bajariladi va qabul qiluvchi hisobdagi qiymatlar ustiga yozilishi mumkin. Agar bir vaqtning o‘zida boshqa yozish amallari ham bajarilishi mumkin bo‘lsa, tranzaksiya bajarilayotganda qiymatlarni kutilgan qiymatlar bilan solishtiring. Bu misolda [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) ishlatiladi.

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

## Maydon qaysi obyektga tegishli {#which-object-owns-a-field}

Metama’lumot maydoni bitta obyektga tegishli. Maydonni kim o‘zgartirishi va kim o‘qishi mumkinligini hamda keyin u bilan nima bo‘lishini shu obyekt belgilaydi:

| Maydonni qayerga joylash kerak | U nimani tavsiflaydi | Uni kim o‘zgartira oladi |
| --- | --- | --- |
| Hisob | Bitta mijoz yoki bitta tizim | Hisobning o‘zi yoki shu hisob uchun `CanModifyAccountMetadata` ruxsatiga ega hisob |
| Aktiv ta’rifi | Butun valyuta yoki token, unga ega barcha hisoblar uchun | Ta’rif egasi yoki `CanModifyAssetDefinitionMetadata` ruxsatiga ega hisob |
| Aktiv balansi | Bitta hisobdagi bitta aktivning balansi | Balans turgan hisob, ta’rif egasi yoxud `CanModifyAssetMetadata` yoki `CanModifyAssetMetadataWithDefinition` ruxsatiga ega hisob |
| Domen | Tashkilot yoki nomlar fazosi | Domen egasi yoki `CanModifyDomainMetadata` ruxsatiga ega hisob |
| NFT | Bitta noyob buyum. Buyum yangi egaga o‘tganda maydonlar ham u bilan birga o‘tadi | NFT domenining egasi yoki `CanModifyNftMetadata` ruxsatiga ega hisob. Faqat NFT egasi bo‘lish uni o‘zgartirish uchun yetarli emas |
| Tranzaksiya | Bitta so‘rov. Keyin uni hech kim o‘zgartira olmaydi | Imzolovchi, imzolashdan oldin |

Masalan, mijozning sodiqlik darajasi mijoz hisobida turishi kerak. Soat kafolati esa soatning NFT obyektida turishi kerak, chunki u keyingi egaga kerak bo‘ladi.

Kalit-qiymat ma’lumotlarini saqlaydigan aktiv turi yo‘q. Bir nechta hisob birga foydalanadigan “ombor” kerak bo‘lsa, domen yoki NFT metama’lumotlaridan yoxud [shartnoma](/uz/blockchain/smart-contracts.md) holatidan foydalaning. [Metama’lumotlar va reyestr omborini tanlash](/uz/guide/configure/metadata-and-store-assets.md) sahifasiga qarang.

## Metama’lumotlarni shartnomadan o‘zgartirish {#change-metadata-from-a-contract}

Shartnoma metama’lumotlarni `ledger::account::set_metadata` va `ledger::nft::set_metadata` bilan o‘zgartiradi. Bu shartnoma mijozlarning sodiqlik darajasini saqlaydi:

<<< @/public/examples/contracts/labels.ko{kotodama}

Ikkita ruxsat kerak. Ulardan birortasi bo‘lmasa, chaqiruv muvaffaqiyatsiz tugaydi va hech narsa o‘zgarmaydi:

- **Chaqiruvchi uchun.** Shartnoma egasi darajani o‘zgartira olishi kerak bo‘lgan har bir hisobga `Editor` ruxsatini beradi. Bu ruxsat egasining o‘z hisobiga ham kerak.
- **Shartnoma uchun.** Shartnoma chaqiruvchi nomidan emas, balki o‘z hisobi bilan harakat qiladi. Shuning uchun har bir mijoz o‘z hisobi uchun `CanModifyAccountMetadata` ruxsatini shartnoma hisobiga beradi.

Bitta o‘zgarish va ko‘p o‘zgarishlar orasidan tanlang:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Bitta chaqiruvdagi hisoblar | 1 | Ko‘pi bilan 16 |
| Bitta hisobda xato yuz bersa | Boshqa chaqiruvlarga ta’sir qilmaydi | Hech bir hisob o‘zgarmaydi |
| Tranzaksiyalar va komissiyalar | Har bir hisob uchun bittadan | Butun ro‘yxat uchun bitta, ko‘proq gaz bilan |
| Nima uchun ishlatish kerak | Bir-biriga bog‘liq bo‘lmagan o‘zgarishlar | Birga bajarilishi kerak bo‘lgan o‘zgarishlar |

Kotodama ro‘yxatining belgilangan maksimal uzunligi bor va u ko‘pi bilan 64 bo‘lishi mumkin. Hisoblar ko‘proq bo‘lsa, bir nechta chaqiruv yuboring va qaysilari bajarilganini qayd eting.

`json { level: level }` butun sonni o‘nlik satr sifatida saqlaydi, masalan, `{"level":"2"}`. `get_int` faqat shu shaklni o‘qiydi. Agar mijoz dasturi JSON soni sifatida `2` yozsa, shartnoma dekodlash xatosi bilan to‘xtaydi. Barcha mijoz dasturlarida butun sonlarni satr sifatida yozing.

## CLI uchun JSON kiritish {#json-input-for-the-cli}

`meta set` qiymatni standart kirishdan o‘qiydi va uni faqat kanonik JSON ko‘rinishida qabul qiladi:

- obyekt kalitlari alifbo tartibida turadi
- qismlar orasida bo‘shliq yoki yangi qator belgilari bo‘lmaydi
- qiymatdan keyin yangi qator belgisi bo‘lmaydi

Aks holda buyruq `Json payload is valid but not in canonical lexical form` xabari bilan to‘xtaydi. `echo` o‘rniga `printf` dan foydalaning, chunki `echo` yangi qator belgisini qo‘shadi. `jq -cSj .` mavjud JSON fayllarining ko‘pini kerakli ko‘rinishga o‘tkazadi:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Xuddi shu qoida ruxsatning `payload` qiymatiga ham taalluqli. Uni o‘rab turgan JSON ichida bo‘shliqlar va yangi qator belgilari bo‘lishi mumkin.

## Hodisalar {#events}

Metama’lumotlar o‘zgarganda ma’lumot hodisalari chiqariladi. Hodisaning umumiy foydali yuki `MetadataChanged<Id>`:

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

Kalit qo‘shilganda yoki almashtirilganda `MetadataInserted` hodisasi, o‘chirilganda esa `MetadataRemoved` hodisasi yuz beradi.

Faqat integratsiyangiz uchun ahamiyatli obyekt turi yoki obyekt identifikatoriga oid metama’lumot hodisalariga obuna bo‘lish uchun [ma’lumot hodisalari filtrlaridan](/uz/blockchain/filters.md#data-event-filters) foydalaning.

## So‘rovlar {#queries}

Metama’lumotlar so‘ralgan obyektning bir qismi sifatida qaytariladi. Masalan, [`FindAccountById`](/uz/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/uz/reference/queries.md#domains-and-peers) yoki [`FindAssetDefinitionById`](/uz/reference/queries.md#assets-nfts-and-rwas) dan foydalaning. NFT uchun [`FindNfts`](/uz/reference/queries.md#assets-nfts-and-rwas) yoki [`FindNftsByAccountId`](/uz/reference/queries.md#assets-nfts-and-rwas), RWA lotlari uchun [`FindRwas`](/uz/reference/queries.md#assets-nfts-and-rwas) ni ishlating. So‘ngra obyektning metama’lumotlar maydonini o‘qing. NFT so‘rovlarining javoblari NFT tarkibidagi `content` xaritasini yozuv metama’lumotlari sifatida ko‘rsatadi.

Metama’lumot kalitlari reyestr holatining bir qismidir, shuning uchun ularni barqaror saqlang. Versiyani JSON qiymatining o‘zida aniq ko‘rsatish mumkin bo‘lsa, ilovaning tez-tez o‘zgaradigan versiyasini kalit nomiga kiritmang.
