---
translation_locale: ar
translation_source: /guide/tutorials/rust.md
translation_source_hash: 0e9585d13512b957064a1d15f6160d1d238194e3c29782a071eace7c4039760b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Rust {#rust}

[تنفيذ التحويل](/ar/guide/tutorials/index.md#run-the-transfer)

حزمة Rust SDK هي الحزمة البرمجية `iroha`. وهي تستخدم أنواع البيانات نفسها التي تستخدمها العقدة. استخدمها لقراءة حالة دفتر الأستاذ، وبناء المعاملات وتوقيعها، وانتظار النهائية، وبث الأحداث من تطبيق Rust.

## ما ستحصل عليه {#what-you-get}

يعرض المستودع الأصلي حاليًا ما يلي:

- الحزمة البرمجية `iroha` لعميل Rust، بعميل غير متزامن وعميل متزامن
- `iroha` CLI، وهي تطبيق كامل مبني على تلك الحزمة
- حزم برمجية مشتركة لنموذج البيانات والتشفير وNorito تستخدمها طبقة SDK

## نقطة البداية الموصى بها {#recommended-starting-point}

استنسخ مساحة العمل، وانتقل إلى إيداع Git الذي تشغّله شبكتك، وابنِ CLI. ويثبّت المستودع إصدار سلسلة أدوات Rust في `rust-toolchain.toml`:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

ثم [أعدّ شبكة محلية](/ar/guide/tutorials/index.md#prepare-a-local-network) واعرض قائمة نطاقاتها باستخدام إعدادات العميل المولّدة:

```bash
cargo run --release -p iroha_cli --bin iroha -- \
  --config ./localnet/client.toml ledger domain list
```

## تجربة Taira للقراءة فقط {#try-taira-read-only}

من نسخة مساحة العمل المحلية نفسها، جرّب أداة التشخيص المساعدة لشبكة Taira العامة:

```bash
cargo run --bin iroha -- taira doctor \
  --public-root https://taira.sora.org \
  --json
```

لإجراء فحوص على مستوى المسارات، استخدم JSON API في Torii مباشرةً:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

بعد أن تنشئ `taira.client.toml`، يستطيع الملف التنفيذي نفسه تشغيل أوامر اختبار أولية موقّعة على Taira. أبقِها منفصلة عن اختبارات الوحدة العادية لأنها تتطلب حسابًا ممولًا من الصنبور وأن تكون شبكة الاختبار متاحة.

## استخدام الحزمة البرمجية لعميل Rust {#using-the-rust-client-crate}

ثبّت نسخة Iroha في Git التي تستخدمها شبكتك:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "a75648058b70af6a961af0570ed8142520aeca8b", package = "iroha" }
eyre = "0.6"
```

للنسخة المحلية من المستودع، استخدم `iroha = { path = "/path/to/iroha/crates/iroha" }`.

تستخدم الأمثلة أدناه العميل المتزامن في `iroha::blocking`. وفي تطبيق غير متزامن، استخدم `iroha::client::Client::builder(config).build()?` وأضف `.await` إلى استدعاءات الشبكة. ويعيد العميل المتزامن خطأ عندما تستدعيه داخل بيئة تشغيل غير متزامنة.

### الاتصال {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

يحدد ملف الإعدادات عنوان URL لـ Torii ومعرّف الشبكة والحساب مع مفتاحه الخاص. ويوقّع العميل كل معاملة بذلك المفتاح.

لإنشاء معرّف حساب لمفتاح جديد:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

تنشئ `KeyPair::try_random()` مفتاح ML-DSA-65.

### القراءة {#read}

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

تطلب `list` الصفحة التالية عندما تصل الحلقة إليها. وتقرأ `list_page` صفحة واحدة. ويسمّي `Collection` كل قائمة، مثل `Domains` و`Accounts` و`AssetDefinitions` و`Nfts` و`Transactions`.

### الإرسال والتأكيد {#submit-and-confirm}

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

يبيّن وسيط الرسوم أن حساب التوقيع هو الدافع. وتبني `submit` المعاملة، وتطلب من Torii رسومها الدقيقة، وتضيف الحدود المعادة، وتوقّع، وترسل، وتنتظر إلى أن تصبح المعاملة `Applied`. وتضع `submit_all` عدة تعليمات في معاملة واحدة.

لتخزين قيمة التجزئة قبل الإرسال، نفّذ الخطوات نفسها بنفسك:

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

### بث الأحداث {#stream-events}

::: warning
افتح البث قبل الإرسال. فهو مباشر فقط: لا يعيد الاتصال ولا يعيد الأحداث الماضية. وبعد أي انقطاع، اقرأ حالة المعاملة.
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

تبث `account.blocks().subscribe(height)` الكتل كاملة. ويحتاج الحساب إلى الإذن `CanReadAllLedgerData`.

### معالجة الأخطاء {#handle-errors}

تعيد عمليات القراءة والبث `iroha::Error`:

| النوع | المعنى |
| --- | --- |
| `Api` | رفض Torii الطلب. تعيد `code()` رمز الخطأ. |
| `InvalidListQuery` | الاستعلام غير صالح. لم ترسله حزمة SDK. |
| `Http` | تحمل الاستجابة حالة خطأ من دون خطأ منظّم البنية. |
| `Transport`، `Timeout` | فشل الطلب أو استغرق وقتًا طويلًا. |
| `StreamClosed`، `StreamProtocol` | انتهى بث الأحداث بخطأ. |

تعيد `submit` كائن `eyre::Report`. حوّله إلى نوعه المحدد للعثور على السبب. ويحمل `TransactionRejectionReason` سبب الرفض. ويعني `TransactionDispatchOutcomeUnknownError` أن المعاملة قد تنجح مع ذلك: تحقق من قيمة تجزئتها، ولا ترسل معاملة جديدة.

## العثور على مزيد من الأمثلة {#find-more-examples}

للاطلاع على الاستخدام العملي لواجهات Rust، افحص ما يلي:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

تغطي الحزمة البرمجية أيضًا التسوية الخاصة، وعمليات الدفع الدائمة، ورموز QR للدفع، واستعلامات حزم Musubi، و[مكالمات Kaigi](/ar/guide/tutorials/kaigi.md).

لسير عمل الضمان الذي يديره دفتر الأستاذ، راجع [الضمان المدمج للأصول](/ar/blockchain/escrow.md#rust-sdk). ويوفر نموذج بيانات Rust حاليًا أكمل تغطية محددة الأنواع لضمان السوق وأقفال الأصول العامة والضمان المجهول الهوية والاستعلامات والأحداث.

لكتابة مرجع CLI الكامل في ملف، شغّل:

```bash
cargo run --release -p iroha_cli --bin iroha -- tools markdown-help > iroha-cli.md
```
