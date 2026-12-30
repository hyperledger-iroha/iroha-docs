---
translation_locale: dz
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: gpt-6.3-astra+human-reviewed+claude-opus-5-5
---

# སྐུལ་རྟེན་ཚུ {#triggers}

## གྲུབ་འབྲས {#outcome}

རྩིས་དེབ་ནང་ལས་རིམ་ཆུང་ཀུ་ཅིག་གསོག་འཇོག་འབད་དེ་ ཤུལ་ལས་གཡོག་བཀོལ། ཁྱོད་ཀྱིས་ཐེངས་གསུམ་གཡོག་བཀོལ་བཏུབ་པའི་སྐུལ་རྟེན་ཅིག་ཐོ་བཀོད་འབད་དེ་ ཐེངས་གཅིག་ལག་བསྟར་འབད་ཞིནམ་ལས་ Applied གི་མཐའ་བཅད་ཚུན་བསྒུག་ནི་ཨིན། དེ་ལས་ གཏན་འཁེལ་བཟོ་ཡོད་པའི་སྡེབ་ཚན་གྱི་ལོ་རྒྱུས་ལས་ སྐུལ་རྟེན་མཐར་འཁྱོལ་ཏེ་མཇུག་བསྡུས་ཡོདཔ་ངེས་གཏན་བཟོ་ནི་ཨིན།

## སྔོན་དགོས {#prerequisites}

- [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་བཟོ་བཏོན་འབད་མི་ `./localnet/client.toml` དང་བཅས་པའི་ས་གནས་ཡོངས་འབྲེལ་ཅིག་དང་ ད་ལྟོའི་ `iroha` CLI།
- མཇུག་བསྡུས་པའི་ལོ་རྒྱུས་ལྷག་ནི་ལུ་ ཡོངས་འབྲེལ་གྱི་བཀོལ་སྤྱོད་པའི་ལྡེ་མིག། བཟོ་བཏོན་འབད་མི་ཡོངས་འབྲེལ་ནང་དེ་ `./localnet/runtime/operator-signer.key` ནང་གསོག་འཇོག་འབདཝ་ཨིན།

རྩིས་ཐོ་ཅིག་གིས་གནང་བ་དམིགས་བསལ་མེད་རུང་ རང་གི་སྐུལ་རྟེན་ཚུ་ཐོ་བཀོད་འབད་ནི་དང་གཡོག་བཀོལ་ནི་ དེ་ལས་རྩ་བསྐྲད་གཏང་ནི་ཚུ་འབད་ཆོག། ལག་ལེན་དཔེ་མཚོན་འདི་ Taira གུ་གཡོག་བཀོལ་ནི་ལུ་ `taira.client.toml` ལག་ལེན་འཐབ་སྟེ་ རིམ་པ་ 3 པ་ནང་བཤད་དོ་བཟུམ་སྦེ་མཇུག་བསྡུས་པའི་ཐོ་ལྷག།

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## རིམ་པ་ཚུ {#steps}

### 1. བཀོད་རྒྱ་གུ་གཞི་བཞག་པའི་སྐུལ་རྟེན་ཅིག་ཐོ་བཀོད་འབད། {#_1-register-an-instruction-backed-trigger}

སྐུལ་རྟེན་ཅིག་ལུ་བྱ་བ་ཅིག་དང་ དེ་ནམ་གཡོག་བཀོལ་ནི་ཨིན་ན་བཀོད་མི་ཚགས་མ་ཅིག་ བསྐྱར་ཟློས་ཀྱི་གྱངས་ཁ་ དེ་ལས་འགན་འཁུར་མི་རྩིས་ཐོ་ཅིག་ཡོད། `--emit-instructions` གིས་བརྡ་བཀོད་ཅིག་གི་བཀོད་རྒྱ་ཚུ་མ་ཕུལ་བར་བཏོནམ་ལས་ CLI གི་འབྲི་ནིའི་བརྡ་བཀོད་ག་ཅི་ར་ཨིན་རུང་བྱ་བ་སྦེ་ལག་ལེན་འཐབ་ཚུགས། དཔེ་འདི་ཐུང་ཀུ་སྦེ་བཞག་ནི་ལུ་དྲན་ཐོའི་འཕྲིན་དོན་ཅིག་ལག་ལེན་འཐབ་ཨིན།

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

`--filter execute` གིས་ག་གིས་འབད་རུང་འབོདཔ་ད་རྐྱངམ་ཅིག་གཡོག་བཀོལ་མི་སྐུལ་རྟེན་ཅིག་བཟོཝ་ཨིན། ཚགས་མ་གཞན་ཚུ་ཡང་ འགོ་བཙུགས་དུས་དང་གདམ་ཁ་ཅན་གྱི་དུས་མཚམས་བཀོད་ནི་ལུ་ `time` དང་ རྩིས་ཐོ་ཡང་ན་རྒྱུ་དངོས་ཅིག་ལུ་བསྒྱུར་བཅོས་འགྱོ་མི་བཟུམ་མའི་རྩིས་དེབ་ཀྱི་འབྱུང་རྐྱེན་ཚུ་ལུ་ `data` ཨིན།

བྱ་བའི་ནང་གི་བཀོད་རྒྱ་ཚུ་ལུ་སྐུལ་རྟེན་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་གིས་དབང་ཆ་སྤྲོདཔ་ཨིན། `--authority` མ་བྱིན་པ་ཅིན་ མིང་རྟགས་བཀོད་མི་དེ་ར་འགན་འཁུར་མི་རྩིས་ཐོ་ཨིན།

### 2. ལག་བསྟར་མ་འབད་བའི་ཧེ་མ་གསལ་བསྒྲགས་ཞིབ་དཔྱད་འབད། {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

འཐུས་གཞན་ཅིག་ ཟད་འགྲོ་མ་གཏང་པའི་ཧེ་མ་ I105 དབང་འཛིན་དང་ ལག་བསྟར་ཚགས་མ་ ལྷག་ལུས་བསྐྱར་ཟློས་ཚུ་ དེ་ལས་ `executable` ནང་གི་ ཨིན་ཀོཌ་འབད་ཡོད་པའི་ བཀོད་རྒྱ་རྐྱང་པ་འདི་ ངེས་གཏན་བཟོ།

### 3. ལག་བསྟར་འབད་དེ་རིམ་པ་གཉིས་ཆ་རང་ལུ་བསྒུག། {#_3-execute-and-wait-for-both-layers}

ཚོང་འབྲེལ་དང་སྐུལ་རྟེན་གྱི་བྱ་བ་གཉིས་ཀྱི་གྲུབ་འབྲས་སོ་སོ་ཡོད། `--wait` གིས་ཚོང་འབྲེལ་ Applied མ་འགྱོ་ཚུན་བསྒུགཔ་ཨིན། `--trace` གིས་སྡེབ་ཚན་གྱི་ལོ་རྒྱུས་ལས་སྐུལ་རྟེན་མཇུག་བསྡུས་པའི་ཐོ་ཡང་ལྷགཔ་ཨིན། དེ་ལུ་བཀོལ་སྤྱོད་པའི་ལྡེ་མིག་དགོ།

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

ཁྱོད་བཀོལ་སྤྱོད་པ་མེན་པའི་ཡོངས་འབྲེལ་གུ་ ལྡེ་མིག་དང་ `--trace` མ་བཙུགས། སྐུལ་རྟེན་ལག་བསྟར་མ་འབད་བའི་ཧེ་མ་ ཊར་མི་ནཱལ་གཉིས་པ་ཅིག་ནང་བརྡ་བཀོད་འདི་འགོ་བཙུགས།

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust ཞབས་ཏོག་ལེན་མི་ཚུ་གིས་ཡང་རིགས་ངེས་ཅན་གྱི་བཀོད་རྒྱ་གཉིསཔོ་དེ་ར་བཟོ་སྐྲུན་འབདཝ་ཨིན། ནཱ་ལུ་ `client` འདི་ `authority` ནང་གི་ `AccountId` སྦེ་མིང་རྟགས་བཀོད་མི་ `iroha::blocking::Client` ཅིག་ཨིན།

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

## བདེན་དཔྱད་འབད་ནི {#verify}

གཏན་འཁེལ་བཟོ་ཡོད་པའི་སྡེབ་ཚན་གྱི་ལོ་རྒྱུས་ལས་མཇུག་བསྡུས་པའི་ཐོ་ལྷག་སྟེ་ བསྐྱར་ཟློས་ཀྱི་གྱངས་ཁ་མར་ཕབ་འབད་མི་དེ་ཞིབ་དཔྱད་འབད།

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

མཇུག་བསྡུ་མི་ལས་ཉུང་མཐའ་གཅིག་གིས་མཐར་འཁྱོལ་ཡོདཔ་སྟོན་དགོ། སྐུལ་རྟེན་དེ་ལག་བསྟར་ཐེངས་གཉིས་ལུས་ཏེ་ཤུགས་ལྡན་སྦེ་རང་སྡོད་དགོ། ཕུལ་ནི་མཐར་འཁྱོལ་རུང་སྐུལ་རྟེན་མཐར་འཁྱོལ་ཏེ་མཇུག་མ་བསྡུ་བ་ཅིན་ཞིབ་དཔྱད་ལངམ་མེན།

ལཱ་མཇུག་བསྡུཝ་ད་སྐུལ་རྟེན་རྩ་བསྐྲད་གཏང་།

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- `Can't register trigger owned by another account` ཟེར་མི་འདི་ `--authority` ནང་མིང་རྟགས་བཀོད་མི་ལས་སོ་སོའི་རྩིས་ཐོ་ཅིག་བཀོད་ཡོད་པའི་དོན་ཨིན། དེ་ལུ་མིང་བཀོད་མི་རྩིས་ཐོ་དེའི་དོན་ལས་ `CanRegisterTrigger` དགོ། རྩིས་ཐོ་གཞན་ཅིག་གིས་ཁྱོད་ཀྱི་སྐུལ་རྟེན་གཡོག་བཀོལ་ནི་ལུ་ `CanExecuteTrigger` དང་ རྩ་བསྐྲད་གཏང་ནི་ལུ་ `CanUnregisterTrigger` དགོ།
- སྐུལ་རྟེན་གྱི་བྱ་བ་མཐར་མ་འཁྱོལཝ་སྟོན་རུང་ཚོང་འབྲེལ་ Applied ལུ་ལྷོད་སྲིད། མཇུག་བསྡུའི་གྲུབ་འབྲས་དང་འཛོལ་བ་ལྷག། དེ་ལས་ནང་ན་བཙུགས་མི་བཀོད་རྒྱ་རེ་རེ་ལུ་སྐུལ་རྟེན་གྱི་འགན་འཁུར་མི་རྩིས་ཐོའི་གནང་བ་ཞིབ་དཔྱད་འབད།
- སྐུལ་རྟེན་འཚོལ་མ་ཐོབ་པ་ཅིན་ ཐོ་བཀོད་ངོས་ལེན་མ་འབདཝ་ཡང་ན་ཁྱོད་ཀྱིས་ཡོངས་འབྲེལ་སོ་སོ་ཅིག་ལག་ལེན་འཐབ་དོ་ཡོད་པའི་དོན་ཨིན།
- བཀོལ་སྤྱོད་པའི་དབང་ཆ་གི་སྐོར་ལས་འཛོལ་བ་འཐོན་པ་ཅིན་ ལྡེ་མིག་གི་ཡིག་སྣོད་མེདཔ་ དེའི་འགྲུལ་ལམ་ཆ་ཚང་མེནམ་ ཡང་ན་མཐུད་མཚམས་ཀྱིས་ལྡེ་མིག་ངོས་ལེན་མ་འབད་བའི་དོན་ཨིན།
- བསྐྱར་ཟློས་ཀྱི་གྱངས་ཁ་ཀླད་ཀོར་ལུ་ལྷོདཔ་ད་ ཡོངས་འབྲེལ་གྱིས་སྐུལ་རྟེན་རྩ་བསྐྲད་གཏངམ་ཨིན། དེ་གི་ཧེ་མ་ `trigger mint --id "$TRIGGER_ID" --repetitions 3` གིས་བསྐྱར་ཟློས་ཁ་སྐོང་རྐྱབས་ ཡང་ན་སྐུལ་རྟེན་ལོག་ཐོ་བཀོད་འབད།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་འབོད་པའི་སྐབས་ལཱ་འབད་མི་སྐུལ་རྟེན་གྱི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་འབྱུང་རྐྱེན་དང་སྐུལ་རྟེན་གྱི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་སྐུལ་རྟེན་བཀོད་རྒྱའི་ལག་བསྟར](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [སྐུལ་རྟེན་ཚུ](/dz/blockchain/triggers.md)
- [སྐུལ་རྟེན་གྱི་དཔེ་ཚུ](/dz/blockchain/trigger-examples.md)
- [འབྱུང་རྐྱེན་ཚུ](./stream-events.md)
