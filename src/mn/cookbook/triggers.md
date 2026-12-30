---
translation_locale: mn
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Триггер {#triggers}

## Үр дүн {#outcome}

Жижиг программыг бүртгэлд хадгалж, дараа нь ажиллуулна уу. Гурван удаа ажиллаж болох триггер бүртгэж, нэг удаа ажиллуулж, Applied эцэслэлтийг хүлээгээд, амжилттай дууссаныг эцэслэн баталсан блокийн түүхээс батална.

## Урьдчилсан шаардлага {#prerequisites}

- [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн, `./localnet/client.toml`-той дотоод сүлжээ, мөн одоогийн `iroha` CLI.
- Дуусгалтын түүхийг уншихад сүлжээний операторын түлхүүр. Үүсгэсэн сүлжээ түүнийг `./localnet/runtime/operator-signer.key`-д хадгалдаг.

Данс өөрийн триггерийг тусгай зөвшөөрөлгүйгээр бүртгэж, ажиллуулж, устгаж болно. Жорыг Taira дээр ажиллуулахдаа `taira.client.toml`-г ашиглаж, дуусгалтыг 3-р алхамд тайлбарласны дагуу уншина уу.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Алхмууд {#steps}

### 1. Зааварт тулгуурласан триггер бүртгэх {#_1-register-an-instruction-backed-trigger}

Триггер нь үйлдэл, хэзээ ажиллахыг заадаг шүүлтүүр, давталтын тоо, эрх бүхий данстай. `--emit-instructions` командын зааврыг илгээхийн оронд хэвлэдэг тул CLI-ийн бичих аливаа командыг үйлдэл болгож болно. Логийн мессеж энэ жишээг жижиг байлгана:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` нь зөвхөн хэн нэгэн дуудахад ажилладаг триггер үүсгэнэ. Бусад шүүлтүүр: эхлэх цаг болон заавал биш давтамжид зориулсан `time`, мөн данс, хөрөнгийн өөрчлөлт зэрэг бүртгэлийн үйл явдалд зориулсан `data`.

Үйлдэл доторх зааврыг триггерийн эрх бүхий данс зөвшөөрдөг. `--authority` дамжуулаагүй бол энэ нь гарын үсэг зурагч байна.

### 2. Гүйцэтгэхээс өмнө тодорхойлолтыг шалгах {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Дахин төлбөр зарцуулахаасаа өмнө I105 эрх бүхий данс, гүйцэтгэх шүүлтүүр, үлдсэн давталтууд болон `executable` дахь ганц кодчилсон зааврыг баталгаажуул.

### 3. Гүйцэтгэж, хоёр түвшнийг хоёуланг нь хүлээх {#_3-execute-and-wait-for-both-layers}

Гүйлгээ болон триггерийн үйлдэл тус тусдаа үр дүнтэй. `--wait` гүйлгээ Applied болтол хүлээнэ. `--trace` нь триггерийн дуусгалтыг блокийн түүхээс мөн уншдаг бөгөөд үүнд операторын түлхүүр хэрэгтэй:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Операторын эрхгүй сүлжээнд түлхүүр болон `--trace`-ийг орхино уу. Триггерийг ажиллуулахаас өмнө энэ командыг хоёр дахь терминалд эхлүүлнэ үү:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust клиентүүд ижил төрөлжүүлсэн хоёр зааврыг бүтээнэ. Энд `client` нь `authority` дахь `AccountId`-аар гарын үсэг зурдаг `iroha::blocking::Client` юм:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Шалгах {#verify}

Дуусгалтыг эцэслэн баталсан блокийн түүхээс уншиж, хорогдсон давталтын тоог шалгана уу:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Дор хаяж нэг дуусгалт амжилтыг мэдээлэх ёстой. Триггер үлдсэн хоёр гүйцэтгэлтэй, идэвхтэй хэвээр байх ёстой. Триггерийн амжилттай дуусгалтгүйгээр амжилттай илгээлт дангаараа хангалттай шалгалт биш.

Дууссаны дараа триггерийг устгана уу:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Асуудал шийдвэрлэх {#troubleshooting}

- `Can't register trigger owned by another account` нь `--authority` гарын үсэг зурагчаас өөр данс нэрлэснийг илтгэнэ. Үүнд нэрлэсэн дансны `CanRegisterTrigger` хэрэгтэй. Өөр дансанд триггерийг тань ажиллуулахад `CanExecuteTrigger`, устгахад `CanUnregisterTrigger` хэрэгтэй.
- Триггерийн үйлдэл амжилтгүй гэж мэдээлсэн ч гүйлгээ Applied болж болно. Дуусгалтын үр дүн ба алдааг уншаад, дараа нь триггерийн эрх бүхий данс багтаасан заавар бүрд шаардлагатай зөвшөөрөлтэй эсэхийг шалгана уу.
- Триггер олдохгүй байгаа нь бүртгэлээс татгалзсан эсвэл өөр сүлжээ ашиглаж байгааг илтгэнэ.
- Операторын эрхийн тухай алдаа нь түлхүүрийн файл байхгүй, зам нь үнэмлэхүй биш, эсвэл зангилаа түлхүүрийг хүлээн зөвшөөрөхгүй байгааг илтгэнэ.
- Давталт тэгд хүрэхэд сүлжээ триггерийг устгана. Үүнээс өмнө `trigger mint --id "$TRIGGER_ID" --repetitions 3`-аар давталт нэмэх, эсвэл триггерийг дахин бүртгэнэ үү.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь дуудлагаар ажилладаг триггерийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Бэхэлсэн коммит дахь үйл явдал ба триггерийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Бэхэлсэн коммит дахь триггерийн зааврын гүйцэтгэл](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Триггер](/mn/blockchain/triggers.md)
- [Триггерийн жишээнүүд](/mn/blockchain/trigger-examples.md)
- [Үйл явдал](./stream-events.md)
