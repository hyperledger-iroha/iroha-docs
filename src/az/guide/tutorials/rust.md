---
translation_locale: az
translation_source: /guide/tutorials/rust.md
translation_source_hash: 0e9585d13512b957064a1d15f6160d1d238194e3c29782a071eace7c4039760b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Rust {#rust}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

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
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Sonra [lokal şəbəkə hazırlayın](/az/guide/tutorials/index.md#prepare-a-local-network) və yaradılmış müştəri konfiqurasiyası ilə onun domenlərini sadalayın:

```bash
cargo run --release -p iroha_cli --bin iroha -- \
  --config ./localnet/client.toml ledger domain list
```

## Taira-nı yalnız oxuma rejimində sınayın {#try-taira-read-only}

İş sahəsinin eyni işçi nüsxəsindən ictimai Taira diaqnostika köməkçisini sınayın:

```bash
cargo run --bin iroha -- taira doctor \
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

`taira.client.toml` faylını yaratdıqdan sonra eyni icra faylı Taira-da imzalanmış sınaq (canary) əmrlərini icra edə bilər. Onları adi modul testlərindən ayrı saxlayın, çünki onlar faucet xidmətinin maliyyələşdirdiyi hesab və əlçatan canlı test şəbəkəsi tələb edir.

## Rust müştəri crate-indən istifadə {#using-the-rust-client-crate}

Şəbəkənizin istifadə etdiyi Iroha Git reviziyasını bərkidin:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "a75648058b70af6a961af0570ed8142520aeca8b", package = "iroha" }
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

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Bu crate məxfi hesablaşmanı, davamlı ödəniş əməliyyatlarını, ödəniş QR kodlarını, Musubi paket sorğularını və [Kaigi zənglərini](/az/guide/tutorials/kaigi.md) də əhatə edir.

Reyestrin idarə etdiyi eskrou iş axınları üçün [Daxili aktiv eskrousu](/az/blockchain/escrow.md#rust-sdk) səhifəsinə baxın. Ticarət meydançası eskrousu, ümumi aktiv kilidləri, anonim eskrou, sorğular və hadisələr üçün ən tam tipləşdirilmiş dəstək hazırda Rust məlumat modelindədir.

Tam CLI istinadını fayla yazmaq üçün bu əmri icra edin:

```bash
cargo run --release -p iroha_cli --bin iroha -- tools markdown-help > iroha-cli.md
```
