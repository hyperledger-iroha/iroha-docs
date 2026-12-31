---
translation_locale: dz
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# Iroha 3 གཞི་བཙུགས་འབད་ནི {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/dz/reference/binaries.md)

ཤོག་ལེབ་འདི་ནང་ འབྱུང་ཁུངས་ངོ་མའི་ལཱ་གི་ས་སྒོ་ `hyperledger-iroha/iroha` ལག་ལེན་འཐབ་སྟེ་ Iroha 3 གི་ལག་ཆས་རིམ་ཐག་དང་བཱའི་ན་རི་ཚུ་གཞི་བཙུགས་འབད་ནིའི་ད་ལྟོའི་ལཱ་གི་རྒྱུན་རིམ་བཤདཔ་ཨིན།

ཧོསཊི་གུ་ཐད་ཀར་གཞི་བཙུགས་འབད་ནི་ལུ་ འོག་གི་ Rust ལམ་སྟོན་ལུ་གནས། Docker གིས་བདེན་དཔྱད་འབད་མི་བཞི་གཡོག་བཀོལ་ནི་ལུ་ [Iroha 3 འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md#docker-kit) ལས་འགོ་བཙུགས།

## 1. སྔོན་དགོས {#_1-prerequisites}

དང་པ་འདི་ཚུ་གཞི་བཙུགས་འབད:

- [rustup](https://www.rust-lang.org/tools/install) བཙུགས་བཞག་པ་ཅིན་ `rust-toolchain.toml` ནང་གཏན་འཁེལ་བཟོ་མི་ལག་ཆས་ཀྱི་ཚོགས་ (`1.99.1`) རང་བཞིན་གྱིས་གཞི་བཙུགས་འབདཝ་ཨིན།
- `git`
- ཀོན་ཊེ་ནར་ནང་ས་གནས་ཡོངས་འབྲེལ་གཡོག་བཀོལ་ནི་ཨིན་པ་ཅིན་ Linux གུ་ Compose v2 དང་བཅས་པའི་ Docker གདམ་ཁ་སྦེ་བཙུགས་ཆོག
- ཕན་འདེབས་འབད་མིའི་ཞིབ་དཔྱད་ཚུ་གི་དོན་ལུ་ Python 3.11 ཡང་ན་དེ་ལས་གསརཔ་དང་ [ripgrep](https://github.com/BurntSushi/ripgrep) གདམ་ཁ་སྦེ་བཙུགས་ཆོག

## 2. ལཱ་གི་ས་སྒོའི་འདྲ་བཤུས་ལེན་ནི {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

མ་ཚང་མི་ཚུ་དང་དེ་ཚུ་གཞི་བཙུགས་འབད་ནིའི་བརྡ་བཀོད་ཀྱི་ཐོ་བཏོན་ནི་ལུ་ འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་ནང་ `make doctor` གཡོག་བཀོལ།

### གདམ་ཁ་ཅན་གྱི་ Nix གོང་འཕེལ་མཐའ་འཁོར། {#optional-nix-development-shell}

Nix ལག་ལེན་འཐབ་པ་ཅིན་ མཛོད་ཁང་གི་རྩ་བའི་སྣོད་འཛིན་ནང་ལས་མཐའ་འཁོར་ཁ་ཕྱེ། Fenix གིས་བྱིན་མི་ Rust གི་བརྟན་ཏོག་ཏོ་ཐོན་རིམ་འདི་ `rust-toolchain.toml` ནང་བཀོད་མི་ལས་སོ་སོ་འོང་སྲིད། བརྡ་བཀོད་འདི་གིས་ `flake.lock` མི་བསྒྱུརཝ་ལས་ཐོན་རིམ་མ་གཏན་འཁེལ་བའི་བརྟེན་ཆ་ཚུ་གཡོག་བཀོལ་རེ་རེ་ལུ་སོར་སྲིད།

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

ལག་ཆས་ཁ་སྐོང་རྐྱབ་ནི་ལུ་ [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) ནང་ `devShells.default` འཚོལ། `nativeBuildInputs` ཀྱི་ཐོ་ནང་ `pkg-config` གི་ཤུལ་ལས་གྲལ་ཐིག་སོ་སོ་ཅིག་ནང་ `jq` བཙུགས། `exit` གཡོག་བཀོལ་ཏེ་མཐའ་འཁོར་ལོག་ཁ་ཕྱེ་ཞིནམ་ལས་ `jq --version` གིས་ཐོན་རིམ་བལྟ།

## 3. ལཱ་གི་ས་སྒོ་བཟོ་སྐྲུན་འབད་ནི {#_3-build-the-workspace}

རྒྱབ་ཁར་ལཱ་འབད་མི་ལས་རིམ་དང་ བརྡ་བཀོད་གྲལ་ཐིག་གི་ཞབས་ཏོག་ལེན་མི་ ཡོངས་འབྲེལ་ལག་ཆས་ཚུ་གཅིག་ཁར་བཟོ་སྐྲུན་འབད་དེ་ ཁྱོད་ཀྱི་ `PATH` ནང་བཙུགས།

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` གིས་ རང་དང་སྣོད་ཐོ་གཅིག་ནང་ཡོད་མི་ `iroha3d` འགོ་བཙུགས་ཏེ་ཞིབ་དཔྱད་འབདཝ་ལས་ གཉིས་ཆ་ར་འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་གཅིག་ལས་བཟོ་སྐྲུན་འབད།

གན་རྒྱའི་ཐུམ་སྒྲིལ་ཚུ་གི་དོན་ལུ་ Kotodama ལག་ཆས་ཚུ་ཡང་བཟོ་སྐྲུན་འབད།

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

ལཱ་གི་འཇོན་ཚད་ལེགས་བཅོས་འབད་མི་ལས་རིམ་ཡིག་སྣོད་ཚུ་དགོ་པ་ཅིན་ `--release` ཁ་སྐོང་རྐྱབ་སྟེ་ ཧེ་མའི་ཚབ་ལུ་ `target/release` ལག་ལེན་འཐབ།

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

དེ་ལས་ཐོན་མི་བཱའི་ན་རི་ཚུ་ `target/debug/` ཡང་ན་ `target/release/` ནང་འབྲིཝ་ཨིན།

`cargo build --workspace` གིས་ཀྲེཊི་ཆ་མཉམ་ཕྱོགས་སྒྲིག་འབདཝ་ཨིནམ་ད་ སྐར་མ་ 20 དེ་ཅིག་འགོརཝ་ཨིན། འདི་ Iroha རང་གི་གུ་ལཱ་འབདཝ་ད་རྐྱངམ་ཅིག་དགོ།

## 4. གཞི་བཙུགས་འབད་མི་ལག་ཆས་ཚུ་ཞིབ་དཔྱད་འབད་ནི {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

ནམ་རྒྱུན་ལག་ལེན་འཐབ་ནི་ཨིན་མི་ལས་རིམ་ཡིག་སྣོད་ཚུ་གཤམ་གསལ་ལྟར་ཨིན།

| ལས་རིམ་ཡིག་སྣོད | ལག་ལེན |
| --- | --- |
| `iroha3d` | མཉམ་རོགས་གཡོག་བཀོལ་ནི |
| `iroha3d_taira` | Taira བདེན་དཔྱད་པ་ཅིག་དེའི་ཡོངས་འབྲེལ་བཀོད་རིས་གཏན་འཇགས་ཐོག་གཡོག་བཀོལ་ནི |
| `iroha` | རྩིས་དེབ་ལྷག་ནི་ ཚོང་འབྲེལ་གཏང་ནི་དང་བཀོལ་སྤྱོད་པའི་མཐུད་ས་ཚུ་ལུ་འདྲི་དཔྱད་འབད་ནི |
| `kagami` | ས་གནས་ཡོངས་འབྲེལ་འགོ་བཙུགས་ནི་ གན་རྒྱ་བཀྲམ་སྤེལ་འབད་ནི་དང་ལྡེ་མིག་དང་འགོ་ཐོག་སྡེབ་ཚན་བཟོ་ནི |
| `musubi` | Kotodama གན་རྒྱའི་ཐུམ་སྒྲིལ་བཟོ་སྐྲུན་དང་བརྟག་དཔྱད་ བཀྲམ་སྤེལ་འབད་ནི་དང་འབོད་ནི |
| `koto` | རང་རྐྱ་འཕེར་བའི་ Kotodama འབྱུང་ཁུངས་ཡིག་སྣོད་ཚུ་ཞིབ་དཔྱད་དང་ཕྱོགས་སྒྲིག་ བརྟག་དཔྱད་དང་རྩ་སྒྲིག་འབད་ནི |

## 5. གདམ་ཁ་ཅན་གྱི་ས་གནས་ཡོངས་འབྲེལ་དང་ Docker གི་ཐབས་ལམ {#_5-optional-localnet-and-docker-path}

Kagami གིས་ འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་དང་མཐུན་མི་ས་གནས་ཡོངས་འབྲེལ་ཚུ་བཟོཝ་ཨིན།

- `kagami localnet up` གིས་ ཁྱོད་ཀྱི་དོན་ལུ་བདེན་དཔྱད་པ་བཞི་ཡོད་མི་ཡོངས་འབྲེལ་ཅིག་འགོ་བཙུགས་ཏེ་འཛིན་སྐྱོང་འཐབ་ཨིན།
- `kagami localnet generate` གིས་ མཉམ་རོགས་ཚུ་གི་རིམ་སྒྲིག་དང་ མིང་རྟགས་ཅན་གྱི་འགོ་ཐོག་སྡེབ་ཚན་ ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ འགོ་བཙུགས་ནི་དང་བཀག་ནིའི་ཡིག་ཚུགས་ཚུ་ ཁྱོད་ཀྱིས་གདམ་མི་སྣོད་ཐོ་ནང་འབྲིཝ་ཨིན།
- `kagami docker` གིས་ བཟོ་ཡོད་པའི་སྣོད་ཐོ་ཅིག་གི་དོན་ལུ་ Docker Compose ཡིག་སྣོད་ཅིག་འབྲིཝ་ཨིན།

[Iroha 3 འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལུ་འཕྲོ་མཐུད།
