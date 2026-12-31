---
translation_locale: am
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# Iroha በDocker ኮንቴይነር ውስጥ ሳያቋርጡ ማዘመን {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

ሳያቋርጡ ማዘመንን በአካባቢዎ ስህተት ለመፈለግ ብቻ ይጠቀሙ። ለመደበኛ የአካባቢ ልማት የኮንቴይነሩን ምስል መልሶ መገንባት ወይም ከአዲስ የKagami ጥቅል የተፈጠረውን የDocker Compose አገልግሎቶች ስብስብ እንደገና ማስጀመር ይመረጣል።

ከአንድ የምንጭ ኮድ ስሪት በተገነቡ ሁለትዮሽ ፋይሎች አራት አረጋጋጭ አንጓዎችን በDocker ለማስኬድ የ[አስጀምር Iroha 3](/am/get-started/launch-iroha.md#docker-kit) መመሪያን ይከተሉ።

## የአቻውን ሁለትዮሽ ፋይል መተካት {#replace-the-peer-binary}

ከዋናው የኮድ ማከማቻ የLinux የጀርባ ፕሮግራም ሁለትዮሽ ፋይል ይገንቡ። የግንባታው ዒላማ ከምስሉ የCPU ዓይነትና የC ላይብረሪ ጋር መዛመድ አለበት። ለምሳሌ፦

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

በሥራ ላይ ወዳለ የአቻ ኮንቴይነር ይቅዱት፣ ከዚያም ያንኑ ኮንቴይነር እንደገና ያስጀምሩ፦

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

ሁሉም አቻዎች ተመሳሳይ የIroha ክለሳ ማስኬድ አለባቸው። ፕሮቶኮላቸው ወይም የአፈጻጸም ፖሊሲያቸው የሚለያይ አቻዎች እርስ በርሳቸው አይገናኙም።

የኮንቴይነሩን ስም በ`docker ps` ያረጋግጡ። በተፈጠረው ስብስብ ውስጥ የአቻ ኮንቴይነሮችን የሚገልጸው `./docker-compose.yml` ነው።

## በጊዜያዊ አውታረ መረብ ውስጥ የጀነሲስ ብሎክን እንደገና ማጽደቅ {#recommit-genesis-in-a-disposable-network}

አቻ የጀነሲስ ብሎክን የሚያጸድቀው ማከማቻው ባዶ ሲሆን ብቻ ነው። ከሙከራ በኋላ ለሚወገድ የDocker አውታረ መረብ የአገልግሎቶቹን ስብስብ ያቁሙ፣ የቀድሞውን ጥቅል ከነሁኔታ ውሂቡ ይሰርዙ፣ አዲስ ጥቅል ይፍጠሩና እንደገና ያስነሱ፦

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

ይህ የቀድሞውን አውታረ መረብ መዝገብ ይሰርዛል። እንደሚታየው የCompose ፋይልን ከጥቅሉ ማውጫ ውጭ ያስቀምጡ። `kagami docker` የሚደግፈው የBLS-normal አረጋጋጮችን ብቻ ነው። ይህም የ`localnet generate` ነባሪ ምርጫ ነው።

ሁኔታው ተጠብቆ መቆየት ባለበት አውታረ መረብ ላይ የጀነሲስ ብሎኩን አይተኩ።

## ብጁ ውቅር መጠቀም {#use-custom-configuration}

የአቻ ውቅር በTOML ይጻፋል። የተፈጠረው ጥቅል ከ`peer0.toml` እስከ `peer3.toml` ለእያንዳንዱ አቻ አንድ ፋይል ይይዛል። የCompose ፋይል እያንዳንዱን ፋይል ከነሃሹ በውስጡ ያካትታል፣ የአቻውን ቁልፎችና የሁኔታ ውሂብ ከ`./localnet/nodes/` ያገናኛል።

ቅንብር ለመቀየር በ`./localnet` ውስጥ የአቻውን ፋይል ያስተካክሉ፣ `kagami docker` ከ`--force` ጋር እንደገና ያስኪዱና የአገልግሎቶቹን ስብስብ ዳግም ያስነሱ። በኮንቴይነር ውስጥ ያለውን ቅጂ አያስተካክሉ። የተፈጠሩትን ፋይሎች በአንድ ላይ ያስቀምጡ። ኖድ ከተፈረመው የጀነሲስ ብሎኩ ጋር የማይዛመድ ውቅር አይቀበልም።
