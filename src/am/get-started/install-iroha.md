---
translation_locale: am
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# Iroha 3 መጫን {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

ይህ ገጽ ዋናውን የ`hyperledger-iroha/iroha` የኮድ ማከማቻ በመጠቀም የIroha 3 መሣሪያዎች ስብስብና ሁለትዮሽ ፋይሎች በአሁኑ ጊዜ እንዴት እንደሚጫኑ ያብራራል።

በአገልጋዩ ላይ በቀጥታ ለመጫን ከዚህ በታች ያሉትን የRust መመሪያዎች ይከተሉ። አራት አረጋጋጮችን በDocker ለማስኬድ ከ[Iroha 3 ን ማስኬድ](/am/get-started/launch-iroha.md#docker-kit) መመሪያ ይጀምሩ።

## 1. ቅድመ ሁኔታዎች {#_1-prerequisites}

መጀመሪያ እነዚህን ይጫኑ፦

- በ`rust-toolchain.toml` የተወሰነው የመሣሪያዎች ስብስብ (`1.99.1`) በራስ-ሰር እንዲጫን [rustup](https://www.rust-lang.org/tools/install)
- `git`
- ከፈለጉ፣ በኮንቴይነሮች ውስጥ ለሚሠራው የአካባቢ አውታረ መረብ በLinux ላይ Docker ከCompose v2 ጋር
- ከፈለጉ፣ አበርካቾች ለሚያካሂዷቸው ፍተሻዎች Python 3.11 ወይም ከዚያ በኋላ የወጣ ስሪት እና [ripgrep](https://github.com/BurntSushi/ripgrep)

## 2. የሥራ ቦታውን ቅጂ ያውርዱ {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

የጎደለውን ሁሉ ከሚጭነው ትእዛዝ ጋር ለማየት በምንጭ ኮዱ የሥራ ቅጂ ውስጥ `make doctor` ያስኪዱ።

### አማራጭ የNix ልማት አካባቢ {#optional-nix-development-shell}

Nix የሚጠቀሙ ከሆነ የልማት አካባቢውን ከኮድ ማከማቻው ዋና አቃፊ ይክፈቱ። Fenix የሚያቀርበው የRust የተረጋጋ ስሪት በ`rust-toolchain.toml` ውስጥ ከተገለጸው ስሪት ሊለይ ይችላል። ይህ ትዕዛዝ `flake.lock`ን ሳይቀይር ስለሚተው ስሪታቸው ያልተወሰነ ጥገኝነቶች በየጊዜው ሊለወጡ ይችላሉ።

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

መሣሪያ ለመጨመር በ[`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) ውስጥ `devShells.default`ን ያግኙ። በ`nativeBuildInputs` ዝርዝር ውስጥ ከ`pkg-config` በኋላ `jq`ን በተለየ መስመር ይጨምሩ። `exit`ን ያስኪዱ፣ አካባቢውን እንደገና ይክፈቱና ስሪቱን በ`jq --version` ያረጋግጡ።

## 3. የሥራ ቦታውን ይገንቡ {#_3-build-the-workspace}

በስተጀርባ የሚሠራውን ፕሮግራም፣ የትእዛዝ መስመር ደንበኛውንና የአውታረ መረብ መሣሪያውን አብረው ይገንቡ። ከዚያም ወደ `PATH` ያክሏቸው፦

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` የሚያስነሳውና የሚፈትሸው ከራሱ ጋር በአንድ ማውጫ ያለውን `iroha3d` ስለሆነ ሁለቱንም ከአንድ የሥራ ቅጂ ይገንቡ።

ለውል ጥቅሎች የKotodama መሣሪያዎችንም ይገንቡ፦

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

አፈጻጸማቸው የተሻሻለ ሁለትዮሽ ፋይሎችን ለማግኘት `--release` ያክሉና በምትኩ `target/release` ይጠቀሙ፦

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

የሚገኙት ሁለትዮሽ ፋይሎች በ`target/debug/` ወይም በ`target/release/` ውስጥ ይቀመጣሉ።

`cargo build --workspace` ሁሉንም ክሬቶች ኮምፓይል ያደርጋል። ይህም 20 ደቂቃ ያህል ይፈጃል። የሚያስፈልግዎ በIroha ራሱ ላይ ሲሠሩ ብቻ ነው።

## 4. የተጫኑትን መሣሪያዎች ያረጋግጡ {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

አብዛኛውን ጊዜ የሚጠቀሙባቸው ሁለትዮሽ ፋይሎች እነዚህ ናቸው፦

| ሁለትዮሽ ፋይል | አገልግሎት |
| --- | --- |
| `iroha3d` | አቻ ማስኬድ |
| `iroha3d_taira` | የTaira አረጋጋጭን በቋሚው የአውታረ መረብ አወቃቀር ማስኬድ |
| `iroha` | መዝገቡን ማንበብ፣ ግብይቶችን ማስገባትና ለኦፕሬተር የግንኙነት ነጥቦች የንባብ ጥያቄ ማቅረብ |
| `kagami` | የአካባቢ አውታረ መረቦችን ማስነሳት፣ ውሎችን ማሰማራት፣ ቁልፎችንና ጀነሲስን መፍጠር |
| `musubi` | የKotodama ውል ጥቅሎችን መገንባት፣ መሞከር፣ ማሰማራትና መጥራት |
| `koto` | ራሳቸውን የቻሉ የKotodama ምንጭ ፋይሎችን መፈተሽ፣ ኮምፓይል ማድረግ፣ መሞከርና ቅርጸታቸውን ማስተካከል |

## 5. አማራጭ መንገድ፦ የአካባቢ አውታረ መረብና Docker {#_5-optional-localnet-and-docker-path}

Kagami ከምንጭ ኮዱ የሥራ ቅጂ ጋር የሚዛመዱ የአካባቢ አውታረ መረቦችን ይፈጥራል፦

- `kagami localnet up` አራት አረጋጋጮች ያሉትን አውታረ መረብ ያስነሳልዎታል፣ ያስተዳድርልዎታልም
- `kagami localnet generate` የአቻዎችን ውቅሮች፣ የተፈረመውን ጀነሲስ፣ የደንበኛውን ውቅርና የማስነሻና የማቆሚያ ስክሪፕቶችን በመረጡት ማውጫ ውስጥ ይጽፋል
- `kagami docker` ለተፈጠረው ማውጫ የDocker Compose ፋይል ይጽፋል

በ[Iroha 3 ማስጀመር](/am/get-started/launch-iroha.md) ይቀጥሉ።
