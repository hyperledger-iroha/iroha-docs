---
translation_locale: az
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Rust SDK-sı `iroha` crate-idir. O, qovşağın özü ilə eyni məlumat tiplərindən istifadə edir. Ondan Rust tətbiqindən reyestrin vəziyyətini oxumaq, tranzaksiyaları qurmaq və imzalamaq, yekunluğu gözləmək və hadisələri axınla oxumaq üçün istifadə edin.

## Nə əldə edirsiniz {#what-you-get}

İlkin mənbə repozitoriyası hazırda bunları təqdim edir:

- asinxron və bloklayan müştəriləri olan `iroha` Rust müştəri crate-i
- həmin crate üzərində qurulmuş tam tətbiq olan `iroha` CLI
- SDK səviyyəsinin istifadə etdiyi ortaq məlumat modeli, kriptoqrafiya və Norito crate-ləri

## Tövsiyə olunan başlanğıc nöqtəsi {#recommended-starting-point}

İş sahəsini klonlayın, şəbəkənizin işlətdiyi kommitə keçin və CLI-ni yığın. Repozitoriya öz Rust alətlər dəstini `rust-toolchain.toml` faylında bərkidir:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Sonra [lokal şəbəkə hazırlayın](/az/guide/tutorials/index.md#prepare-a-local-network) və yaradılmış müştəri konfiqurasiyası ilə onun domenlərini sadalayın:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Taira-nı yalnız oxuma rejimində sınayın {#try-taira-read-only}

İş sahəsinin eyni işçi nüsxəsindən ictimai Taira diaqnostika köməkçisini sınayın:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Marşrut səviyyəsində yoxlamalar üçün Torii-nin JSON API-sindən birbaşa istifadə edin:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

Siz `taira.client.toml` yaratdıqdan sonra, eyni ikilik fayl `iroha taira account` ilə hesabı qoşa və maliyyələşdirə, həmçinin Taira-ya qarşı adi imzalanmış reyestr əmrlərini göndərə bilər. Bunları adi vahid testlərdən ayırın, çünki onlar testnet-də maliyyələşən hesab və canlı testnet mövcudluğu tələb edir.

## Rust müştəri crate-indən istifadə {#using-the-rust-client-crate}

Şəbəkənizin istifadə etdiyi Iroha Git reviziyasını bərkidin:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Lokal işçi nüsxə üçün `iroha = { path = "/path/to/iroha/crates/iroha" }` sətrindən istifadə edin.

Aşağıdakı nümunələr `iroha::blocking` modulundakı bloklayan müştəridən istifadə edir. Asinxron tətbiqdə `iroha::client::Client::builder(config).build()?` ifadəsindən istifadə edin və şəbəkə çağırışlarına `.await` əlavə edin. Bloklayan müştərini asinxron icra mühitinin daxilində çağırsanız, o, xəta qaytarır.

### Qoşulma {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

Konfiqurasiya faylı Torii URL ünvanını, şəbəkə ID-sini və hesabı şəxsi açarı ilə birlikdə göstərir. Müştəri hər tranzaksiyanı bu açarla imzalayır.

Yeni açar üçün hesab ID-si yaratmaq üçün:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` ML-DSA-65 açarı yaradır.

### Oxuma {#read}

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

`list` dövr növbəti səhifəyə çatanda onu istəyir. `list_page` bir səhifə oxuyur. `Collection` bütün siyahıların adlarını verir, məsələn, `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` və `Transactions`.

### Göndərmə və nəticənin yoxlanması {#submit-and-confirm}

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

Komissiya arqumenti imzalayan hesabın ödədiyini bildirir. `submit` tranzaksiyanı qurur, Torii-dən onun dəqiq komissiyasını soruşur, qaytarılan limitləri əlavə edir, imzalayır, göndərir və tranzaksiya `Applied` olana qədər gözləyir. `submit_all` bir neçə təlimatı bir tranzaksiyaya yerləşdirir.

Göndərməzdən əvvəl heşi saxlamaq üçün eyni addımları özünüz yerinə yetirin:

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

### Hadisələrin axınla oxunması {#stream-events}

::: warning
Axını tranzaksiyanı göndərməzdən əvvəl açın. O, yalnız canlıdır: yenidən qoşulmur və keçmiş hadisələri təkrar göndərmir. Kəsilmədən sonra tranzaksiyanın statusunu oxuyun.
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

`account.blocks().subscribe(height)` tam blokları axınla göndərir. Hesaba `CanReadAllLedgerData` icazəsi lazımdır.

### Xətaların emalı {#handle-errors}

Oxunuşlar və axınlar `iroha::Error` qaytarır:

| Variant | Mənası |
| --- | --- |
| `Api` | Torii sorğunu rədd edib. `code()` xəta kodunu qaytarır. |
| `InvalidListQuery` | Sorğu yanlışdır. SDK onu göndərməyib. |
| `Http` | Cavabın xəta statusu var, lakin strukturlaşdırılmış xəta yoxdur. |
| `Transport`, `Timeout` | Sorğu uğursuz olub və ya çox uzun çəkib. |
| `StreamClosed`, `StreamProtocol` | Hadisə axını xəta ilə bitib. |

`submit` metodu `eyre::Report` qaytarır. Səbəbi tapmaq üçün onu konkret xəta tipinə çevirin. `TransactionRejectionReason` rədd edilmənin səbəbini saxlayır. `TransactionDispatchOutcomeUnknownError` tranzaksiyanın hələ uğurlu ola biləcəyini bildirir: onun heşini yoxlayın və yeni tranzaksiya göndərməyin.

## Başqa nümunələr {#find-more-examples}

Rust interfeyslərinin praktikada necə istifadə olunduğunu görmək üçün bunlara baxın:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Bu crate məxfi hesablaşmanı, davamlı ödəniş əməliyyatlarını, ödəniş QR kodlarını, Musubi paket sorğularını və [Kaigi zənglərini](/az/guide/tutorials/kaigi.md) də əhatə edir.

Reyestr tərəfindən idarə olunan eskrou iş axınları üçün [Yerli Aktiv Depoziti](/az/blockchain/escrow.md#rust-sdk) bölməsinə baxın. Rust məlumat modeli hal-hazırda bazar eskrousu, ümumi aktiv kilidləri, şərti eskrou, sorğular və hadisələr üçün ən tam tipli əhatəni təmin edir.

Tam CLI istinadını fayla yazmaq üçün bu əmri icra edin:

```bash
iroha tools markdown-help > iroha-cli.md
```
