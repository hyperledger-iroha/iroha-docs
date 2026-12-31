---
translation_locale: az
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Triggerlər {#triggers}

## Nəticə {#outcome}

Kiçik proqramı reyestrdə saxlayın və sonra işə salın. Siz üç dəfə işləyə bilən triggeri qeydiyyatdan keçirəcək, onu bir dəfə icra edəcək, Applied yekunluğunu gözləyəcək və uğurla tamamlandığını təsdiqlənmiş blokların tarixçəsindən yoxlayacaqsınız.

## İlkin şərtlər {#prerequisites}

- [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki yaradılmış lokal şəbəkə və onun `./localnet/client.toml` faylı, həmçinin cari `iroha` CLI.
- Tamamlanma tarixçəsi üçün şəbəkənin operator açarı. Yaradılmış şəbəkə onu `./localnet/runtime/operator-signer.key` faylında saxlayır.

Hesab öz triggerlərini xüsusi icazə olmadan qeydiyyatdan keçirə, işə sala və silə bilər. Nümunəni Taira-da icra etmək üçün `taira.client.toml` faylından istifadə edin və tamamlanmanı 3-cü addımda təsvir edildiyi kimi oxuyun.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Addımlar {#steps}

### 1. Təlimata əsaslanan triggeri qeydiyyatdan keçirin {#_1-register-an-instruction-backed-trigger}

Triggerin əməliyyatı, nə vaxt işlədiyini bildirən filtri, təkrar sayı və səlahiyyətli hesabı var. `--emit-instructions` əmrin təlimatlarını göndərmək əvəzinə ekrana çıxarır, ona görə də CLI-nin istənilən yazma əmrindən əməliyyat kimi istifadə edə bilərsiniz. Loq mesajı bu nümunəni kiçik saxlayır:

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

`--filter execute` yalnız kimsə onu çağıranda işləyən trigger yaradır. Digər filtrlər başlanğıc vaxtı və istəyə bağlı dövr üçün `time`, hesabın və ya aktivin dəyişməsi kimi reyestr hadisələri üçün isə `data` filtridir.

Triggerin səlahiyyətli hesabı əməliyyatın içindəki təlimatlara səlahiyyət verir. `--authority` ötürməsəniz, bu, imzalayan hesabdır.

### 2. İcradan əvvəl triggerin təsvirini yoxlayın {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Başqa ödəniş haqqı xərcləməzdən əvvəl I105 səlahiyyətli hesabını, icra filtrini, qalan təkrarları və `executable` daxilindəki yeganə kodlaşdırılmış təlimatı təsdiqləyin.

### 3. İcra edin və hər iki nəticəni gözləyin {#_3-execute-and-wait-for-both-layers}

Tranzaksiyanın və trigger əməliyyatının nəticələri ayrıdır. `--wait` tranzaksiya Applied olana qədər gözləyir. `--trace` triggerin tamamlanmasını da blok tarixçəsindən oxuyur və bunun üçün operator açarı lazımdır:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Operatoru olmadığınız şəbəkədə açarı və `--trace` seçimini yazmayın. Triggeri icra etməzdən əvvəl bu əmri ikinci terminalda işə salın:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust müştəriləri eyni iki tipləşdirilmiş təlimatı qurur. Burada `client` obyekti `authority` dəyişənindəki `AccountId` adından imzalayan `iroha::blocking::Client` nüsxəsidir:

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

## Yoxlama {#verify}

Tamamlanmanı təsdiqlənmiş blokların tarixçəsindən oxuyun və azalmış təkrar sayını yoxlayın:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Ən azı bir tamamlanma uğur bildirməlidir. Trigger qalan iki icra ilə aktiv qalmalıdır. Triggerin uğurlu tamamlanması olmadan uğurlu göndərmə kifayət qədər yoxlama deyil.

İşi bitirəndə triggeri silin:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Problemlərin həlli {#troubleshooting}

- `Can't register trigger owned by another account` xətası `--authority` seçimində imzalayandan fərqli hesabın göstərildiyini bildirir. Bunun üçün göstərilən hesab üzrə `CanRegisterTrigger` lazımdır. Başqa hesaba triggerinizi işə salmaq üçün `CanExecuteTrigger`, onu silmək üçün isə `CanUnregisterTrigger` lazımdır.
- Trigger əməliyyatı uğursuzluq bildirdiyi halda tranzaksiya Applied vəziyyətinə çata bilər. Tamamlanmanın nəticəsini və xətasını oxuyun; sonra triggerin səlahiyyətli hesabının daxil edilmiş hər təlimat üçün icazələrini yoxlayın.
- Triggerin tapılmaması qeydiyyatın rədd edildiyini və ya başqa şəbəkədən istifadə etdiyinizi bildirir.
- Operator səlahiyyəti haqqında xəta açar faylının olmadığını, onun yolunun mütləq olmadığını və ya qovşağın açarı qəbul etmədiyini bildirir.
- Təkrar sayı sıfıra çatanda şəbəkə triggeri silir. Bundan əvvəl `trigger mint --id "$TRIGGER_ID" --repetitions 3` ilə təkrar əlavə edin və ya triggeri yenidən qeydiyyatdan keçirin.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə çağırışla işləyən triggerlərin inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Bərkidilmiş kommitdə hadisələrin və triggerlərin inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Bərkidilmiş kommitdə trigger təlimatlarının icrası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Triggerlər](/az/blockchain/triggers.md)
- [Trigger nümunələri](/az/blockchain/trigger-examples.md)
- [Hadisələr](./stream-events.md)
