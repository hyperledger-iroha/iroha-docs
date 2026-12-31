---
translation_locale: dz
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# Iroha གི་བཱའི་ན་རི་ཚུ་ལག་ལེན་འཐབ་ཐངས {#working-with-iroha-binaries}

ཤོག་ལེབ་འདི་ནང་ Iroha ལས་རིམ་རེ་རེ་གིས་ལཱ་ག་ཅི་འབདཝ་ཨིན་ན་དང་ དེ་ག་དེ་སྦེ་བཟོ་སྐྲུན་འབད་དེ་གཡོག་བཀོལ་ནི་ཨིན་ན་བཤད་ཡོད།

Iroha 3 བཀོལ་སྤྱོད་པའི་ལཱ་གི་རྒྱུན་རིམ་འདི་བཱའི་ན་རི་གཙོ་བོ་བཞི་ལུ་གཞི་བཞགཔ་ཨིན:

- མཉམ་རོགས་ཀྱི་རྒྱབ་ཁའི་ལས་རིམ་ལུ་ [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad)
- Taira བདེན་དཔྱད་པ་འགོ་བཙུགས་ཆས་ཚད་ལྡན་ལུ་ `iroha3d_taira`
- CLI དང་བཀོལ་སྤྱོད་པའི་བརྡ་བཀོད་ལུ་ [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli)
- ལྡེ་མིག་ འགོ་ཐོག་སྡེབ་ཚན་ ས་གནས་ཡོངས་འབྲེལ་དང་གསལ་སྡུད་ལུ་ [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami)

ཀོཌི་མཛོད་ནང་ལཱ་བྱེ་བྲག་པ་ཚུ་གི་དོན་ལས་ལག་ཆས་ཚུ་ཡང་ཡོད།

| བཱའི་ན་རི | དམིགས་དོན |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [Kotodama ཐུམ་སྒྲིལ་ཚུ](/dz/guide/tutorials/musubi.md) འཛིན་སྐྱོང་འཐབ་ནི |
| `koto` | Kotodama གན་རྒྱ་ཚུ་ཕྱོགས་སྒྲིག་དང་བརྟག་དཔྱད་འབད་ནི་ ཞུན་དག་འཕྲུལ་ཆས་ལུ་སྐད་ཡིག་གི་རྒྱབ་སྐྱོར་བྱིན་ནི |
| `iroha_monitor` | ཊར་མི་ནཱལ་ཅིག་ལས་མཉམ་རོགས་ལེ་ཤ་ལུ་ལྟ་རྟོག་འབད་ནི |
| `izanami` | བརྟག་དཔྱད་མཉམ་རོགས་ཚུ་གི་ཡོངས་འབྲེལ་ཅིག་གུ་ [རྐྱེན་ངན་བཟོ་སྟེ་བརྟག་དཔྱད](/dz/guide/advanced/chaos-testing.md) འབད་ནི |

## འབྱུང་ཁུངས་ལས་བཟོ་སྐྲུན་འབད་ནི {#build-from-source}

འབྱུང་ཁུངས་ངོ་མའི་ལཱ་གི་ས་སྒོའི་རྩ་བ་ལས:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

དེ་ལས་གསར་བཏོན་གྱི་བཱའི་ན་རི་ཚུ་ `target/release/` ནང་ཐོབ།

`kagami` དང་ `iroha3d` གཉིས་འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་གཅིག་ལས་བཟོ་སྐྲུན་འབད། `kagami localnet up` གིས་རང་དང་གཅིག་ཁར་ཡོད་མི་ `iroha3d` བཱའི་ན་རི་དེ་གཡོག་བཀོལཝ་དང་ འབྱུང་ཁུངས་སོ་སོ་ཅིག་ལས་བཟོ་མི་ངོས་ལེན་མི་འབད།

བརྡ་བཀོད་ག་ཅི་རང་ཡོད་ག་བལྟ་ནི་ལུ:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## ཀོཌི་མཛོད་ལས་ཐད་ཀར་གཡོག་བཀོལ་ནི {#run-directly-from-the-repository}

མ་ལག་ཡོངས་ལུ་ག་ནི་ཡང་གཞི་བཙུགས་འབད་ནི་མེད་པ་ཅིན་ `cargo run` ལག་ལེན་འཐབ:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker གཟུགས་བརྙན {#docker-image}

ལཱ་གི་ས་སྒོ་ངོ་མ་ནང་ `kagami localnet generate` དང་ `kagami docker` ལག་ལེན་འཐབ་སྟེ་ འདྲ་བཤུས་ལེན་མི་ཀོཌི་དང་མཐུན་པའི་ Docker Compose ཡིག་སྣོད་ཚུ་བཟོ་བཏོན་འབདཝ་ཨིན། ཨི་མེཇ་དེ་ Kagami དང་གཅིག་པའི་ Git བསྐྱར་བཅོས་ལས་བཟོ་སྐྲུན་འབད་དགོ། ས་གནས་ཀྱི་ངོ་བྱང་ཅིག་བཏགས་ཏེ་གཅིག་བཟོ་སྐྲུན་འབད།

```bash
docker build -t hyperledger/iroha:dev .
```

ཀོན་ཊེ་ནར་ནང་ CLI གཡོག་བཀོལ:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

ཀོན་ཊེ་ནར་ནང་ Kagami གཡོག་བཀོལ:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

མཉམ་རོགས་འགོ་བཙུགས་ནི་ལུ་དང་པ་ས་གནས་ཡོངས་འབྲེལ་དང་ Compose ཡིག་སྣོད་བཟོ:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` ནང་གི་ཡིག་སྣོད་ཚུ་ནང་སྒེར་གྱི་ལྡེ་མིག་ཚུ་ཡོད། ཀོན་ཊེ་ནར་ནང་རྒྱབ་ཁའི་ལས་རིམ་གཡོག་བཀོལ་མི་ལག་ལེན་པའི་ ID དེ་མཐུད་མཚམས་ཀྱི་སྣོད་ཐོ་ཚུ་གི་ཇོ་བདག་འོང་དགོ། Linux གུ་ `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` གིས་བདག་དབང་ངེས་བདེན་སྦེ་བཀོད་མི་ལས་འགུལ་ཅིག་གྲ་སྒྲིག་འབདཝ་ཨིན།

Docker ནང་གཞི་རྟེན་ཨང་རྟགས་ཀྱི་ཐོན་རིམ་གཅིག་ལས་བཟོ་ཡོད་པའི་ཡིག་སྣོད་ཚུ་ལག་ལེན་འཐབ་སྟེ་ ངེས་དཔྱད་འབད་མི་བཞི་འགོ་བཙུགས་ནིའི་དོན་ལུ་ [འགོ་བཙུགས Iroha 3](/dz/get-started/launch-iroha.md#docker-kit) ལམ་སྟོན་ལུ་གཟིགས།

ཀོན་ཊེ་ནར་ཚུ་མ་དགོ་པ་ཅིན་ `kagami localnet up` གིས་བདེན་དཔྱད་པ་བཞི་ཡོད་པའི་ཡོངས་འབྲེལ་ཅིག་ཐད་ཀར་དུ་འགོ་བཙུགས་ཏེ་འཛིན་སྐྱོང་འཐབ་ཨིན།

## བཱའི་ན་རི་ག་འདི་ལག་ལེན་འཐབ་དགོ་ག? {#which-binary-should-i-use}

- མི་མང་གི་ Taira བདེན་དཔྱད་པའི་གསར་བཏོན་གྱི་ཕྱི་ཁར་ མཉམ་རོགས་ཚུ་འགོ་བཙུགསཔ་ད་ཡང་ན་བཀོལ་སྤྱོད་འབདཝ་ད་ `iroha3d` ལག་ལེན་འཐབ།
- `iroha3d_taira --sora` འདི་ Taira བདེན་དཔྱད་པའི་བཀྲམ་སྤེལ་ཚད་ལྡན་ལུ་རྐྱངམ་ཅིག་ལག་ལེན་འཐབ། དེ་གིས་ Taira གི་སྡེབ་ཐག་དང་གསོག་འཇོག་ དེ་ལས་གཡོག་བཀོལ་མ་ལག་གི་མིང་རྟགས་བཀོད་མིའི་གསལ་སྡུད་ལུ་ངེས་པར་གནས་བཅུགཔ་ཨིན། འདི་ Unix རིམ་ལུགས་ཚུ་གུ་རྐྱངམ་ཅིག་གཡོག་བཀོལ་བཏུབ།
- རྩིས་དེབ་ལུ་འདྲི་དཔྱད་འབད་ནི་ ཚོང་འབྲེལ་ཕུལ་ནི་ཡང་ན་བཀོལ་སྤྱོད་པའི་མཐུད་ས་ཚུ་ཞིབ་དཔྱད་འབད་ནི་ལུ་ `iroha` ལག་ལེན་འཐབ།
- ལྡེ་མིག་ འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཁ་གསལ་ཡིག་སྣོད་ གསལ་སྡུད་ཀྱི་ཆག་པ་ཡང་ན་ས་གནས་ཡོངས་འབྲེལ་གྱི་ཡིག་སྣོད་དགོཔ་ད་ `kagami` ལག་ལེན་འཐབ།
