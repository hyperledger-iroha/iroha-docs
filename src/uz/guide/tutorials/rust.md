---
translation_locale: uz
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

Rust SDK — bu `iroha` kreyti. U tugunning o‘zi ishlatadigan ma’lumot turlaridan foydalanadi. Undan Rust ilovasida reyestr holatini o‘qish, tranzaksiyalarni tuzish va imzolash, yakuniylikni kutish hamda hodisalar oqimini o‘qish uchun foydalaning.

## Tarkibi {#what-you-get}

Asosiy repozitoriy hozirda quyidagilarni taqdim etadi:

- `iroha` Rust mijoz kreyti: asinxron va bloklovchi mijozlar bilan
- `iroha` CLI — shu kreyt asosida qurilgan to‘liq ilova
- SDK qatlami ishlatadigan umumiy ma’lumotlar modeli, kriptografiya va Norito kreytlari

## Tavsiya etilgan boshlang‘ich nuqta {#recommended-starting-point}

Ish maydonini klonlang, tarmog‘ingiz ishlayotgan kommitga o‘ting va CLI vositasini yig‘ing. Repozitoriy Rust vositalar to‘plami versiyasini `rust-toolchain.toml` faylida qat’iy belgilaydi:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

So‘ngra [mahalliy tarmoqni tayyorlang](/uz/guide/tutorials/index.md#prepare-a-local-network) va yaratilgan mijoz konfiguratsiyasi bilan uning domenlari ro‘yxatini oling:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira tarmog‘ini faqat o‘qish rejimida sinab ko‘rish {#try-taira-read-only}

Ish maydonining o‘sha ishchi nusxasida ommaviy Taira diagnostika yordamchisini sinab ko‘ring:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Marshrut darajasidagi tekshiruvlar uchun Torii xizmatining JSON API interfeysidan bevosita foydalaning:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

`taira.client.toml` yaratganingizdan so‘ng, xuddi shu ikkilik fayl `iroha taira account` yordamida hisobni ro‘yxatdan o‘tkazib, unga mablag‘ o‘tkazishi va Taira ga qarshi oddiy imzolangan reyestr buyruqlarini yuborishi mumkin. Ularni odatiy birlik testlaridan alohida saqlang, chunki ular faucet orqali mablag‘ bilan ta’minlangan hisob va jonli sinov tarmog‘i mavjudligini talab qiladi.

## Rust mijoz kreytidan foydalanish {#using-the-rust-client-crate}

Tarmog‘ingiz ishlatadigan Iroha Git reviziyasini qat’iy belgilang:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Mahalliy ishchi nusxa uchun `iroha = { path = "/path/to/iroha/crates/iroha" }` dan foydalaning.

Quyidagi misollarda `iroha::blocking` ichidagi bloklovchi mijoz ishlatiladi. Asinxron ilovada `iroha::client::Client::builder(config).build()?` dan foydalaning va tarmoq chaqiruvlariga `.await` qo‘shing. Bloklovchi mijoz asinxron bajarish muhiti ichida chaqirilsa, xato qaytaradi.

### Ulanish {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

Konfiguratsiya faylida Torii URL manzili, tarmoq identifikatori hamda hisob va uning maxfiy kaliti ko‘rsatiladi. Mijoz har bir tranzaksiyani shu kalit bilan imzolaydi.

Yangi kalit uchun hisob identifikatorini yaratish:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` ML-DSA-65 kalitini yaratadi.

### O‘qish {#read}

```rust
use iroha::{
    collections::{Collection, ListQuery, field},
    data_model::prelude::AssetDefinitionId,
};

let me = client.client().account().clone();
let xor: AssetDefinitionId = "6TEAJqbb8oEPmLncoNiMRbLEK6tw".parse()?;

let query = ListQuery::new()
    .filter(field("asset").eq(xor.to_string()))
    .limit(10);
for balance in client.list(Collection::AccountAssets(me.clone()), query) {
    println!("{:?}", balance?.get("quantity"));
}
```

`list` sikl keyingi sahifaga yetganda uni so‘raydi. `list_page` bitta sahifani o‘qiydi. `Collection` turida `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` va `Transactions` kabi barcha ro‘yxatlar nomlangan.

### Yuborish va tasdiqlash {#submit-and-confirm}

```rust
use iroha::data_model::{
    prelude::{AccountId, AssetId, Transfer},
    transaction::FeePaymentIntent,
};

let recipient = AccountId::parse_encoded(&std::env::var("IROHA_RECIPIENT")?)?;
let transfer = Transfer::asset_quantity(AssetId::new(xor, me), 1_u32, recipient);

let hash = client.submit(transfer, FeePaymentIntent::authority(Vec::new(), None))?;
println!("Applied: {hash}");
```

Komissiya argumenti imzolovchi hisob to‘lashini bildiradi. `submit` tranzaksiyani tuzadi, Torii xizmatidan uning aniq komissiyasini so‘raydi, qaytgan cheklovlarni qo‘shadi, imzolaydi, yuboradi va tranzaksiya `Applied` holatiga o‘tguncha kutadi. `submit_all` bir nechta ko‘rsatmani bitta tranzaksiyaga joylaydi.

Yuborishdan oldin xeshni saqlash uchun xuddi shu qadamlarni o‘zingiz bajaring:

```rust
use iroha::{
    client::{AccountTransactionDraft, FeeQuoteRequest},
    data_model::prelude::InstructionBox,
};

let account = client.account_client();
let instructions: Vec<InstructionBox> = vec![transfer.into()];
let mut payload = account.prepare_transaction(AccountTransactionDraft::new(
    instructions,
    FeePaymentIntent::authority(Vec::new(), None),
    Default::default(),
))?;
let quote = client.quote_fees(FeeQuoteRequest::AccountSignature { payload: &payload })?;
payload.fee_payment = quote.intent;

let transaction = account.sign_transaction(payload)?;
println!("Submitting {}", transaction.hash());
client.submit_transaction_and_wait(&transaction)?;
```

### Hodisalar oqimini o‘qish {#stream-events}

::: warning
Oqimni tranzaksiyani yuborishdan oldin oching. U faqat jonli uzatiladi: qayta ulanmaydi va o‘tgan hodisalarni qayta yubormaydi. Uzilishdan keyin tranzaksiya holatini o‘qing.
:::

```rust
use iroha::{
    blocking::AccountClient,
    data_model::events::{
        EventBox,
        pipeline::{PipelineEventBox, TransactionEventFilter},
    },
};
use std::time::Duration;

let events = AccountClient::from_client(client.account_client().clone())?;
let mut stream = events
    .events()
    .subscribe([TransactionEventFilter::default().for_hash(transaction.hash())])?;

while let Some(event) = stream.recv(Some(Duration::from_secs(60)))? {
    if let EventBox::Pipeline(PipelineEventBox::Transaction(event)) = event {
        println!("{:?}", event.status());
    }
}
```

`account.blocks().subscribe(height)` to‘liq bloklarni oqim bilan uzatadi. Hisobga `CanReadAllLedgerData` ruxsati kerak.

### Xatolarni qayta ishlash {#handle-errors}

O‘qishlar va oqimlar `iroha::Error` qaytaradi:

| Variant | Ma’nosi |
| --- | --- |
| `Api` | Torii so‘rovni rad etdi. `code()` xato kodini qaytaradi. |
| `InvalidListQuery` | So‘rov yaroqsiz. SDK uni yubormadi. |
| `Http` | Javob holati xatoni bildiradi, lekin tuzilmali xato yo‘q. |
| `Transport`, `Timeout` | So‘rov muvaffaqiyatsiz tugadi yoki juda uzoq davom etdi. |
| `StreamClosed`, `StreamProtocol` | Hodisalar oqimi xato bilan tugadi. |

`submit` `eyre::Report` qaytaradi. Sababni topish uchun uni aniq turga keltiring. `TransactionRejectionReason` rad etish sababini o‘z ichiga oladi. `TransactionDispatchOutcomeUnknownError` tranzaksiya hali ham muvaffaqiyatli o‘tishi mumkinligini bildiradi: uning xeshini tekshiring va yangi tranzaksiya yubormang.

## Boshqa misollarni topish {#find-more-examples}

Rust interfeyslari amalda qanday ishlatilishini ko‘rish uchun quyidagilarni ko‘rib chiqing:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Kreyt maxfiy hisob-kitob, uzilishga chidamli to‘lov amallari, to‘lov QR kodlari, Musubi paketlari so‘rovlari va [Kaigi qo‘ng‘iroqlarini](/uz/guide/tutorials/kaigi.md) ham qamrab oladi.

Reyestr boshqaradigan eskrou jarayonlari uchun [Mahalliy aktiv eskrousi](/uz/blockchain/escrow.md#rust-sdk) bo‘limiga qarang. Hozirda Rust ma’lumotlar modeli bozor eskrousi, umumiy aktiv qulflari, shartli eskrou, so‘rovlar va hodisalar uchun eng to‘liq tiplashtirilgan qamrovga ega.

To‘liq CLI ma’lumotnomasini faylga yozish uchun quyidagini bajaring:

```bash
iroha tools markdown-help > iroha-cli.md
```
