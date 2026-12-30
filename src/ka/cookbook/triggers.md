---
translation_locale: ka
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# ტრიგერები {#triggers}

## შედეგი {#outcome}

შეინახეთ რეესტრში პატარა პროგრამა და მოგვიანებით გაუშვით. დაარეგისტრირებთ ტრიგერს, რომელსაც სამჯერ შესრულება შეუძლია, ერთხელ შეასრულებთ მას, დაელოდებით Applied ფინალურობას და წარმატებით დასრულებას დაფიქსირებული ბლოკების ისტორიიდან დაადასტურებთ.

## წინაპირობები {#prerequisites}

- გენერირებული ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md) ფაილით `./localnet/client.toml` და მიმდინარე `iroha` CLI.
- ქსელის ოპერატორის გასაღები დასრულების ისტორიისთვის. გენერირებული ქსელი მას ფაილში `./localnet/runtime/operator-signer.key` ინახავს.

ანგარიშს საკუთარი ტრიგერების რეგისტრაცია, გაშვება და წაშლა განსაკუთრებული უფლების გარეშე შეუძლია. მაგალითის Taira-ზე გასაშვებად გამოიყენეთ `taira.client.toml`, დასრულება კი მე-3 ნაბიჯში აღწერილი წესით წაიკითხეთ.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## ნაბიჯები {#steps}

### 1. ინსტრუქციებზე დაფუძნებული ტრიგერის რეგისტრაცია {#_1-register-an-instruction-backed-trigger}

ტრიგერს აქვს მოქმედება, ფილტრი, რომელიც გაშვების დროს განსაზღვრავს, გამეორებების რაოდენობა და უფლებამოსილი ანგარიში. `--emit-instructions` ბრძანების ინსტრუქციებს გაგზავნის ნაცვლად ბეჭდავს, ამიტომ მოქმედებად CLI-ს ჩაწერის ნებისმიერი ბრძანება გამოგადგებათ. ამ მაგალითს ჟურნალის შეტყობინება ამარტივებს:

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

`--filter execute` ქმნის ტრიგერს, რომელიც მხოლოდ მაშინ სრულდება, როცა მას ვინმე გამოიძახებს. სხვა ფილტრებია `time` — დაწყების დროისა და არასავალდებულო პერიოდისთვის — და `data` — რეესტრის მოვლენებისთვის, მაგალითად ანგარიშის ან აქტივის ცვლილებისთვის.

მოქმედების შიგნით მყოფ ინსტრუქციებს ტრიგერის უფლებამოსილი ანგარიში ავტორიზებს. ეს ხელმომწერია, თუ `--authority`-ს არ მიუთითებთ.

### 2. განაცხადის შემოწმება შესრულებამდე {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

კიდევ ერთი საფასურის დახარჯვამდე დაადასტურეთ I105 უფლებამოსილი ანგარიში, შესრულების ფილტრი, დარჩენილი გამეორებები და ერთადერთი დაკოდირებული ინსტრუქცია `executable`-ში.

### 3. შესრულება და ორივე ფენის მოლოდინი {#_3-execute-and-wait-for-both-layers}

ტრანზაქციასა და ტრიგერის მოქმედებას ცალ-ცალკე შედეგი აქვს. `--wait` ელოდება, სანამ ტრანზაქცია Applied გახდება. `--trace` ტრიგერის დასრულებასაც კითხულობს ბლოკების ისტორიიდან, რასაც ოპერატორის გასაღები სჭირდება:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

ქსელში, რომლის ოპერატორიც არ ხართ, გასაღები და `--trace` გამოტოვეთ. ტრიგერის შესრულებამდე ეს ბრძანება მეორე ტერმინალში გაუშვით:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust კლიენტები იმავე ორ ტიპიზებულ ინსტრუქციას აგებს. აქ `client` არის `iroha::blocking::Client`, რომელიც ხელს აწერს `authority`-ში მითითებული `AccountId`-ით:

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

## შემოწმება {#verify}

დასრულება დაფიქსირებული ბლოკების ისტორიიდან წაიკითხეთ და ნახეთ გამეორებების შემცირებული რაოდენობა:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

ერთი დასრულება მაინც წარმატებული უნდა იყოს. ტრიგერი აქტიური უნდა დარჩეს და მას ორი შესრულება უნდა ჰქონდეს დარჩენილი. წარმატებული გაგზავნა ტრიგერის წარმატებული დასრულების გარეშე საკმარისი შემოწმება არ არის.

დასრულების შემდეგ ტრიგერი წაშალეთ:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## პრობლემების აღმოფხვრა {#troubleshooting}

- `Can't register trigger owned by another account` ნიშნავს, რომ `--authority` ხელმომწერისგან განსხვავებულ ანგარიშს ასახელებს. ამას დასახელებული ანგარიშისთვის `CanRegisterTrigger` სჭირდება. სხვა ანგარიშს თქვენი ტრიგერის გასაშვებად `CanExecuteTrigger` სჭირდება, წასაშლელად კი — `CanUnregisterTrigger`.
- ტრანზაქციამ შეიძლება Applied სტატუსს მიაღწიოს, ტრიგერის მოქმედებამ კი შეცდომა დააბრუნოს. წაიკითხეთ დასრულების შედეგი და შეცდომა; შემდეგ შეამოწმეთ, აქვს თუ არა ტრიგერის უფლებამოსილ ანგარიშს უფლებები ყოველი ჩადგმული ინსტრუქციისთვის.
- თუ ტრიგერი ვერ მოიძებნა, რეგისტრაცია უარყოფილია ან სხვა ქსელს იყენებთ.
- ოპერატორის უფლებამოსილების შეცდომა ნიშნავს, რომ გასაღების ფაილი არ არსებობს, მისი გზა აბსოლუტური არ არის ან კვანძი ამ გასაღებს არ იღებს.
- როცა გამეორებები ნულამდე ჩამოდის, ქსელი ტრიგერს შლის. მანამდე დაამატეთ ახალი გამეორებები ბრძანებით `trigger mint --id "$TRIGGER_ID" --repetitions 3` ან ტრიგერი თავიდან დაარეგისტრირეთ.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [გამოძახებით გასაშვები ტრიგერის ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [მოვლენებისა და ტრიგერების ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [ტრიგერის ინსტრუქციის შესრულება დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [ტრიგერები](/ka/blockchain/triggers.md)
- [ტრიგერების მაგალითები](/ka/blockchain/trigger-examples.md)
- [მოვლენები](./stream-events.md)
