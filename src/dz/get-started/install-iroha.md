---
translation_locale: dz
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: human-reviewed+reviewed-delta
---
# གཞི་བཙུགས་འབད་ Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/dz/reference/binaries.md)

ཤོག་ལེབ་འདི་གིས་ ཡར་འཕར་ `hyperledger-iroha/iroha` ལཱ་གི་ས་སྒོ་ལག་ལེན་འཐབ་སྟེ་ Iroha 3 ལག་ཆས་རིམ་སྒྲིག་དང་གཉིས་ལྡན་ཚུ་གི་དོན་ལུ་ ད་ལྟོའི་གཞི་བཙུགས་ལཱ་གི་རྒྱུན་རིམ་འདི་ཁྱབ་ཚུགསཔ་ཨིན།

ཧོསཊི་གུ་ཐད་ཀར་གཞི་བཙུགས་འབད་ནི་ལུ་ འོག་གི་ Rust ལམ་སྟོན་ལུ་གནས། Docker གིས་བདེན་དཔྱད་འབད་མི་བཞི་གཡོག་བཀོལ་ནི་ལུ་ [Iroha 3 འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་འགོ་བཙུགས།

## ༡ སྔོན་འགོག་གི་གནས་སྟངས་ཚུ་ {#_1-prerequisites}

དང་པོ་འདི་དག་བཙུགས།

- [rustup](https://www.rust-lang.org/tools/install) འདི་འབདཝ་ལས་ མཐུད་སྦྲེལ་འབད་ཡོད་པའི་ `rust-toolchain.toml` ལག་ཆས་སྤོག་ (`1.99.1`) འདི་ རང་བཞིན་གྱིས་བཙུགས་འབདཝ་ཨིན།
- `git`
- གདམ་ཁ་རྐྱབ་པ་ཅིན་ Docker དང་ Docker Compose གི་དོན་ལུ་ ས་གནས་ཀྱི་ སྣ་མང་ཆ་མཉམ་པ མགྱོགས་འགོ

## 2. ལས་ཁང་གི་བར་སྟོང་ངོ་བཤུས་རྐྱབས་ {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### གདམ་ཁ་ཅན་གྱི་ Nix གོང་འཕེལ་མཐའ་འཁོར། {#optional-nix-development-shell}

Nix ལག་ལེན་འཐབ་པ་ཅིན་ མཛོད་ཁང་གི་རྩ་བའི་སྣོད་འཛིན་ནང་ལས་མཐའ་འཁོར་ཁ་ཕྱེ། Fenix གིས་བྱིན་མི་ Rust གི་བརྟན་ཏོག་ཏོ་ཐོན་རིམ་འདི་ `rust-toolchain.toml` ནང་བཀོད་མི་ལས་སོ་སོ་འོང་སྲིད། བརྡ་བཀོད་འདི་གིས་ `flake.lock` མི་བསྒྱུརཝ་ལས་ཐོན་རིམ་མ་གཏན་འཁེལ་བའི་བརྟེན་ཆ་ཚུ་གཡོག་བཀོལ་རེ་རེ་ལུ་སོར་སྲིད།

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

ལག་ཆས་ཁ་སྐོང་རྐྱབ་ནི་ལུ་ [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) ནང་ `devShells.default` འཚོལ། `nativeBuildInputs` ཀྱི་ཐོ་ནང་ `pkg-config` གི་ཤུལ་ལས་གྲལ་ཐིག་སོ་སོ་ཅིག་ནང་ `jq` བཙུགས། `exit` གཡོག་བཀོལ་ཏེ་མཐའ་འཁོར་ལོག་ཁ་ཕྱེ་ཞིནམ་ལས་ `jq --version` གིས་ཐོན་རིམ་བལྟ།

## ལཱ་གི་ས་སྒོ་དེ་ བཟོ་དགོ {#_3-build-the-workspace}

ག་ར་བཟོ་བསྐྲུན་འབད།

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

བཀོལ་སྤྱོད་པ་ལུ་དམིགས་གཏད་བསྐྱེད་མི་བཟོ་བསྐྲུན་ཆུང་བ་ཅིག་གི་དོན་ལུ་ གཉིས་ལྡན་ངོ་མ་ཚུ་རྐྱངམ་ཅིག་བསྡུ་སྒྲིག་འབད།

[གཞི་རྟེན་ནང་ལས་ བཟོ་སྐྲུན་འབད་](/dz/reference/binaries.md#build-from-source)

གྲུབ་འབྲས་གཉིས་ལྡན་ཚུ་ `target/debug/` ཡང་ན་ `target/release/` ལུ་བྲིས་ཡོདཔ་ཨིན།

## 4. གཞི་བཙུགས་འབད་མི་ ལག་ཆས་ཚུ་ བརྟག་ཞིབ་འབད་ {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

ཁྱོད་ཀྱིས་སྤྱིར་བཏང་ལག་ལེན་འཐབ་ནི་ཨིན་པའི་གཉིས་ལྡན་བཞི་ནི།

- ཚད་ལྡན་མཉམ་རོགས་ཌེ་མཱོན་གྱི་དོན་ལུ་ `iroha3d`
- `iroha3d_taira` ཚད་ལྡན་ Taira བདེན་ཁུངས་སྐྱེལ་འཕྲུལ་ཆས་གཏང་ཐངས་ཀྱི་དོན་ལུ་
- `iroha`གི་དོན་ལུ་ CLI རྒྱུན་འགྲུལ་འཐབ་མི་ཐོ་བཀོད་འབད་ནིའི་དོན་ལས་ Torii དང་ ལས་འཛིན་གྱི་མཐའན་མཇུག་གི་སྒོ་ཚུ་
- ལྡེ་མིག་དང་ རིགས་མཚན་གསལ་སྟོན་ དེ་ལས་ ལོ་ཀཱལ་ནེཊི་གསལ་སྡུད་ཚུ་གི་དོན་ལུ་ `kagami`

## 5. གདམ་ཁ་ཅན་གྱི་ ས་གནས་བརྟག་དཔྱད་དྲ་རྒྱ དང་ Docker འགྲུལ་ལམ་ {#_5-optional-localnet-and-docker-path}

ད་ལྟོའི་འབྱུང་ཁུངས་རྒྱབ་སྐྱོར་འབད་མི་ ལོ་ཀཱལ་ནེཊི་རྒྱུན་རིམ་འདི་ Kagami གིས་བཟོ་བཏོན་འབད་ཡོདཔ་ཨིན། འདི་གིས་ ཡོངས་འབྲེལ་གྱི་མཉམ་རོགས་རིམ་སྒྲིག་དང་ བཀག་ཆ་རིགས་མཚན་གྱི་ཅ་ཆས་ མཁོ་སྤྲོད་འབད་མི་རིམ་སྒྲིག་ གྲོགས་རམ་ཡིག་ཚུགས་ཚུ་ དེ་ལས་ བརྟག་ཞིབ་འབད་ཡོད་པའི་ཨང་རྟགས་དང་མཐུན་སྒྲིག་འབད་མི་ གདམ་ཁ་ཅན་གྱི་རྩོམ་སྒྲིག་ཡིག་སྣོད་ཚུ་བྲིསཝ་ཨིན།

- Kagami གིས་འགོ་བཙུགས་ཏེ་ལྟ་རྟོག་འབད་པའི་ འཛིན་སྐྱོང་ཅན་གྱི་ཉེ་གནས་དྲ་ལམ་དོན་ལུ་ `kagami localnet up`།
- རང་བྱུང་ཉེ་གནས་མཐུད་གྲོགས་ཀྱི་བཀོད་ཡིག་ཚུའི་དོན་ལུ་ `kagami localnet generate`།
- `kagami docker` གི་དོན་ལུ་ Docker Compose འདི་ ས་གནས་བརྟག་དཔྱད་དྲ་རྒྱ ཐོ་བཀོད་ནང་ལས་ ཐོན་ཡོདཔ་ཨིན།

[འགོ་བཙུགསཔ་ད་ Iroha 3](/dz/get-started/launch-iroha.md).
