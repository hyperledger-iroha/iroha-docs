---
translation_locale: am
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# Iroha 3 መጫን {#install-iroha-3}

ይህ ገጽ ዋናውን የ`hyperledger-iroha/iroha` የኮድ ማከማቻ በመጠቀም የIroha 3 መሣሪያዎች ስብስብና ሁለትዮሽ ፋይሎች በአሁኑ ጊዜ እንዴት እንደሚጫኑ ያብራራል።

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
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

የጎደለውን ሁሉ ከሚጭነው ትእዛዝ ጋር ለማየት በምንጭ ኮዱ የሥራ ቅጂ ውስጥ `make doctor` ያስኪዱ።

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
