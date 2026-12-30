---
translation_locale: dz
translation_source: /reference/binaries.md
translation_source_hash: c2ff6d525d800bb1629c709f2272a374e0a5fc79222479c0cf7c89c2a8fc5d72
translation_status: machine-validated
translation_engine: human-reviewed+reviewed-delta
---
# Iroha ཌའི་ལོག་ཚུ་དང་གཅིག་ཁར་ལཱ་འབད་ {#working-with-iroha-binaries}

Iroha 3 ཨོ་པེ་རེ་ཊར་གྱི་ལཱ་རྒྱུན་ལམ་འདི་ གཞི་རྟེན་གཉིསཔ་༤ གི་མཐའ་འཁོར་ལུ་འགྱོ་དོ་ཡོདཔ་ཨིན།

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad) ཡོངས་འབྲེལ་གྱི་མཉམ་རོགས་ཌེ་མཱོན་གཡོག་བཀོལ་ནིའི་དོན་ལུ་ཨིན།
- `iroha3d_taira` ཚད་ལྡན་ Taira བདེན་ཁུངས་སྐྱེལ་འཕྲུལ་ཆས་གཏང་ཐངས་ཀྱི་དོན་ལུ་
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli)གི་དོན་ལུ་ CLI དང་ ལས་འཛིན་གྱི་བཀའ་རྒྱ་ཚུ་
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami) གི་ལྡེ་མིག་ཚུ་དང་ གཞི་རྟེན་འབྱུང་ཁུངས། ས་གནས་ཀྱི་དྲ་ཚིགས་དང་ ཡིག་གཟུགས་ཚུ་གི་དོན་ལུ་

## གཞི་རྟེན་ནང་ལས་ བཟོ་སྐྲུན་འབད་ {#build-from-source}

ཡར་ཐུག་ལུ་ལཱ་འབད་སའི་ ས་ཁོངས་ཀྱི་རྩ་ལས་:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

དེ་ལས་ བཏོན་གཏང་གཉིས་ལྡན་ཚུ་ `target/release/` ནང་ལུ་འཐོབ་ཚུགས།

བརྡ་བཀོད་ཁ་ཐོག་བརྟག་དཔྱད་འབད་ནི་ལུ་:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## ཟུར་བཞག་ཁང་ནང་ལས་ ཐད་ཀར་དུ་འཐུ་འབད། {#run-directly-from-the-repository}

ཁྱོད་ཀྱིས་ འཛམ་གླིང་ནང་ ག་ཅི་ཡང་ གཞི་བཙུགས་འབད་མ་དགོ་པ་ཅིན་ `cargo run` ལག་ལེན་འཐབ།

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker པར་འདི་ {#docker-image}

Docker ནང་གཞི་རྟེན་ཨང་རྟགས་ཀྱི་ཐོན་རིམ་གཅིག་ལས་བཟོ་ཡོད་པའི་ཡིག་སྣོད་ཚུ་ལག་ལེན་འཐབ་སྟེ་ ངེས་དཔྱད་འབད་མི་བཞི་འགོ་བཙུགས་ནིའི་དོན་ལུ་ [འགོ་བཙུགས Iroha 3](/dz/get-started/launch-iroha.md) ལམ་སྟོན་ལུ་གཟིགས།

## ང་གིས་ ལག་ལེན་འཐབ་དགོ་པའི་ སྦིན་རི་གང་ཡོདཔ་ཨིན་ན? {#which-binary-should-i-use}

- ཁྱོད་ཀྱིས་ `iroha3d` ལག་ལེན་འཐབ་ད་ ཡང་ན་ མི་མང་གི་ Taira བདེན་དཔྱད་པ གསར་བཏོན་ གྱི་ཕྱི་ཁར་ དངོས་པོ་ཚུ་འགོ་བཙུགས་ནི་དང་ལག་ལེན་འཐབ་ནི་ཨིན།
- Taira སྒྲིང་སྒྲི་ལག་ལེན་གྱི་དོན་ལུ་རྐྱངམ་ཅིག་ `iroha3d_taira --sora` ལག་ལེན་འཐབ་ཨིན། འདི་གིས་ Taira གི་ཐིག་ཁྲམ་, གསོག་འཇོག་དང་ ལག་བསྟར་མཉེན་ཆས-མིང་རྟགས་འགོད་མི གསལ་སྡུད འདི་བཙུག་འོང་།
- ཁྱོད་ཀྱིས་ རྩིས་ཐོ་འདྲི་དཔྱད་འབད་དགོཔ་དང་ ཚོང་འབྲེལ་ཚུ་བཙུགས་དགོཔ་ ཡང་ན་ བཀོལ་སྤྱོད་པའི་མཇུག་སྣོད་ཚུ་བརྟག་ཞིབ་འབད་དགོཔ་ད་ `iroha` ལག་ལེན་འཐབ།
- ཁྱོད་ལུ་ལྡེ་མིག་དང་ རིགས་མཚན་གསལ་སྟོན་ གསལ་སྡུད་བང་སྒྲིག་ ཡང་ན་ ལོ་ཀཱལ་ནེཊི་རྒྱུ་དངོས་ཚུ་དགོ་པའི་སྐབས་ `kagami` ལག་ལེན་འཐབ།
