---
translation_locale: am
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# የIroha ሁለትዮሽ ፋይሎችን መጠቀም {#working-with-iroha-binaries}

ይህ ገጽ እያንዳንዱ የIroha ፕሮግራም ምን እንደሚሠራ፣ እንዴት እንደሚገነቡትና እንደሚያስኬዱት ያብራራል።

የIroha 3 ኦፕሬተር የሥራ ሂደት በአራት ዋና ዋና ሁለትዮሽ ፋይሎች ላይ ይመሠረታል፦

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) የአቻ የጀርባ አገልግሎትን ለማስኬድ
- `iroha3d_taira` ለመደበኛው የTaira አረጋጋጭ ማስጀመሪያ
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) ለCLI እና ለኦፕሬተር ትእዛዞች
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) ለቁልፎች፣ ለጀነሲስ ብሎክ፣ ለአካባቢ አውታረ መረቦችና ለመገለጫዎች

የኮድ ማከማቻው ለተወሰኑ ሥራዎች የሚያገለግሉ መሣሪያዎችም ይዟል፦

| ሁለትዮሽ ፋይል | ዓላማ |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | [የKotodama ጥቅሎችን](/am/guide/tutorials/musubi.md) ማስተዳደር |
| `koto` | የKotodama ውሎችን በኮምፓይለር ማዘጋጀትና መሞከር፣ ለኮድ አርታዒው የቋንቋ ድጋፍ መስጠት |
| `iroha_monitor` | ብዙ አቻዎችን ከተርሚናል መከታተል |
| `izanami` | በሙከራ አቻዎች መረብ ላይ [ሆን ብሎ ብልሽት በመፍጠር የሚካሄዱ ሙከራዎችን](/am/guide/advanced/chaos-testing.md) ማስኬድ |

## ከምንጭ ኮድ መገንባት {#build-from-source}

ከዋናው የኮድ ማከማቻ ሥር ማውጫ፦

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

ከዚያ የልቀቱን ሁለትዮሽ ፋይሎች በ`target/release/` ውስጥ ያገኛሉ።

`kagami` እና `iroha3d` ከአንድ የምንጭ ኮድ የሥራ ቅጂ ይገንቡ። `kagami localnet up` ከጎኑ ያለውን የ`iroha3d` ሁለትዮሽ ፋይል ያስኬዳል፣ ከሌላ ምንጭ የተገኘውን ግን ውድቅ ያደርጋል።

የሚገኙትን ትእዛዞች ለመመርመር፦

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## በቀጥታ ከኮድ ማከማቻው ማስኬድ {#run-directly-from-the-repository}

ለመላው ሥርዓት ምንም ነገር መጫን ካልፈለጉ `cargo run` ይጠቀሙ፦

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## የDocker ምስል {#docker-image}

ዋናው የኮድ ማከማቻ ከተመረጠው የኮድ ቅጂ ጋር የሚዛመዱ የDocker Compose ፋይሎችን ለማመንጨት `kagami localnet generate` እና `kagami docker` ይጠቀማል። ኢሜጁ ከKagami ጋር ከአንድ የGit ክለሳ መገንባት አለበት። የአካባቢ መለያ ስም ሰጥተው አንድ ይገንቡ፦

```bash
docker build -t hyperledger/iroha:dev .
```

CLI-ን በኮንቴይነር ውስጥ ያስኪዱ፦

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Kagami በኮንቴይነር ውስጥ ያስኪዱ፦

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

አቻ ለማስጀመር መጀመሪያ የአካባቢ አውታረ መረብና የCompose ፋይል ያመንጩ፦

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

በ`./localnet` ውስጥ ያሉት ፋይሎች የግል ቁልፎችን ይዘዋል። በኮንቴይነሩ ውስጥ የጀርባ አገልግሎቱን የሚያስኬደው የተጠቃሚ ID የኖዱ ማውጫዎች ባለቤት መሆን አለበት። በLinux ላይ `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` ፕሮጀክቱን ትክክለኛውን ባለቤትነት መድቦ ያዘጋጃል።

ከአንድ የምንጭ ኮድ ስሪት በተገነቡ ሁለትዮሽ ፋይሎች አራት አረጋጋጭ አንጓዎችን በDocker ለማስኬድ የ[አስጀምር Iroha 3](/am/get-started/launch-iroha.md#docker-kit) መመሪያን ይከተሉ።

ኮንቴይነሮች ካላስፈለጉዎት `kagami localnet up` አራት አረጋጋጮች ያሉትን መረብ በቀጥታ ያስጀምርና ያስተዳድራል።

## የትኛውን ሁለትዮሽ ፋይል ልጠቀም? {#which-binary-should-i-use}

- ይፋዊውን የTaira አረጋጋጭ ልቀት ሳይጠቀሙ አቻዎችን ሲያስጀምሩ ወይም ሲያስኬዱ `iroha3d` ይጠቀሙ።
- `iroha3d_taira --sora`ን ለመደበኛ የTaira አረጋጋጭ ማሰማሪያ ብቻ ይጠቀሙ። የTaira ሰንሰለት፣ ማከማቻና የራንታይም ፈራሚ መገለጫ እንዲከበር ያስገድዳል። የሚሠራው በUnix ሥርዓቶች ላይ ብቻ ነው።
- ለመዝገቡ የንባብ ጥያቄ ለማቅረብ፣ ግብይቶችን ለማስገባት ወይም የኦፕሬተር የግንኙነት ነጥቦችን ለመመርመር `iroha` ይጠቀሙ።
- ቁልፎች፣ የጀነሲስ ማኒፌስቶች፣ የመገለጫ ጥቅሎች ወይም የ localnet ንብረቶች ሲያስፈልጉ `kagami`ን ይጠቀሙ።
