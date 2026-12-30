---
translation_locale: am
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Iroha 3 ን ጫን {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

ይህ ገጽ የአሁኑን የመጫኛ የስራ ሂደት ለ Iroha 3 የመሳሪያ ሰንሰለት እና ሁለትዮሽ የላይኛውን `hyperledger-iroha/iroha` የስራ ቦታ ይሸፍናል።

በአገልጋዩ ላይ በቀጥታ ለመጫን ከዚህ በታች ያሉትን የRust መመሪያዎች ይከተሉ። አራት አረጋጋጮችን በDocker ለማስኬድ ከ[Iroha 3 ን ማስኬድ](/am/get-started/launch-iroha.md) መመሪያ ይጀምሩ።

## 1. ቅድመ ሁኔታዎች {#_1-prerequisites}

መጀመሪያ እነዚህን ይጫኑ

- [rustup](https://www.rust-lang.org/tools/install)፣ ስለዚህ የተሰካው `rust-toolchain.toml` የመሳሪያ ሰንሰለት (`1.99.1`) በራስ-ሰር ይጫናል
- `git`
- እንደ አማራጭ፣ Docker እና Docker Compose ለአካባቢያዊ ባለብዙ አቻ ፈጣን ጅምር

## 2. የስራ ቦታውን መዝጋት {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### አማራጭ የNix ልማት አካባቢ {#optional-nix-development-shell}

Nix የሚጠቀሙ ከሆነ የልማት አካባቢውን ከኮድ ማከማቻው ዋና አቃፊ ይክፈቱ። Fenix የሚያቀርበው የRust የተረጋጋ ስሪት በ`rust-toolchain.toml` ውስጥ ከተገለጸው ስሪት ሊለይ ይችላል። ይህ ትዕዛዝ `flake.lock`ን ሳይቀይር ስለሚተው ስሪታቸው ያልተወሰነ ጥገኝነቶች በየጊዜው ሊለወጡ ይችላሉ።

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

መሣሪያ ለመጨመር በ[`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) ውስጥ `devShells.default`ን ያግኙ። በ`nativeBuildInputs` ዝርዝር ውስጥ ከ`pkg-config` በኋላ `jq`ን በተለየ መስመር ይጨምሩ። `exit`ን ያስኪዱ፣ አካባቢውን እንደገና ይክፈቱና ስሪቱን በ`jq --version` ያረጋግጡ።

## 3. የስራ ቦታን ይገንቡ {#_3-build-the-workspace}

ሁሉንም ነገር ይገንቡ

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

ለአነስተኛ ኦፕሬተር ላይ ያተኮረ ግንባታ፣ ዋናዎቹን ሁለትዮሽ ብቻ ያጠናቅሩ -

[ከምንጩ ይገንቡ](/am/reference/binaries.md#build-from-source)

የተገኙት ሁለትዮሽ ወደ `target/debug/` ወይም `target/release/` ተጽፏል።

## 4. የተጫኑትን መሳሪያዎች ያረጋግጡ {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

ብዙውን ጊዜ የሚጠቀሙባቸው አራት ሁለትዮሽ -

- `iroha3d` ለመደበኛ አውታረ መረብ አቻ ዴሞን
- `iroha3d_taira` ለነጠላ ፕሮቶኮል-ስታንዳርድ Taira አረጋጋጭ አስጀማሪ
- `iroha` ለ CLI መዳረሻ ወደ Torii እና ኦፕሬተር የመጨረሻ ነጥቦች
- `kagami` ለቁልፎች፣ የብሎክቼይን ጀነሲስ ቴክኒካል ማኒፌስት እና የሎካልኔት መገለጫዎች

## 5. አማራጭ Localnet እና Docker መንገድ {#_5-optional-localnet-and-docker-path}

የአሁኑ ምንጭ የተደገፈ የሎካልኔት ፍሰት የሚመነጨው በ Kagami ነው። የአውታረ መረብ አቻ ውቅሮችን፣ የብሎክቼይን ጀነሲስ አርቲፋክቶችን፣ የደንበኛ ውቅረትን፣ አጋዥ ስክሪፕቶችን እና ከተፈተሸው ኮድ ጋር የሚዛመድ አማራጭ የጽሁፍ ፋይል ይጽፋል -

- Kagami የሚያስነሳውና የሚቆጣጠረው የሚተዳደር አካባቢያዊ አውታረ መረብ ለማግኘት `kagami localnet up`
- ለናቲቭ አካባቢያዊ አቻ ስክሪፕቶች `kagami localnet generate`
- `kagami docker` Docker Compose ከ Localnet ማውጫ የመነጨ

በ [አስጀምር Iroha 3](/am/get-started/launch-iroha.md) ይቀጥሉ።
