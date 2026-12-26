---
translation_locale: am
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+codex
---

# Iroha 3 ማስጀመር {#launch-iroha-3}

በዚህ ገጽ የተገለጸውን ሂደት በመከተል በኮምፒውተርዎ ላይ ከተጠቀሙበት በኋላ ሊያስወግዱት የሚችሉትን ባለአራት አረጋጋጭ የIroha 3 አውታረ መረብ ያስነሳሉ። ሲጨርሱ በሥራ ላይ ያለ መዝገብ፣ ገንዘብ የገባበት የደንበኛ መለያና በዚህ ጣቢያ ላይ ባሉት ሌሎች ትምህርቶች ሁሉ ሊጠቀሙበት የሚችሉት የደንበኛ ውቅር ይኖርዎታል።

በ[Iroha 3 መጫን](/am/get-started/install-iroha.md) ያገኟቸው ሁለትዮሽ ፋይሎች በ`PATH` ላይ መኖር አለባቸው። ትእዛዞቹን ከIroha የሥራ ቅጂ ሥር ማውጫ ያስኪዱ።

አውታረ መረቡን ለማስኬድ ሁለት መንገዶች አሉ፦

| መንገድ | የሚመርጡበት ሁኔታ |
| --- | --- |
| [የመነጨ ጥቅል](#_1-generate-a-local-multi-peer-network) | ቋሚ ወደቦች፣ ሊያነቧቸው የሚችሉ ውቅሮችና በራስዎ የሚቆጣጠሯቸው ስክሪፕቶች ሲፈልጉ |
| [በራስ-ሰር የሚተዳደር አውታረ መረብ](#managed-network) | አውታረ መረቡን በአንድ ትእዛዝ ማስነሳት ሲፈልጉና ፋይሎቹ የት እንደሚቀመጡ ግድ ካልሰጥዎት |

የመነጨው ጥቅል ዱካዎችና ወደቦች አስቀድመው ስለሚታወቁ ሌሎቹ ገጾች ይህን ጥቅል ይጠቀማሉ።

## 1. በርካታ አቻዎች ያሉት የአካባቢ አውታረ መረብ ይፍጠሩ {#_1-generate-a-local-multi-peer-network}

ለአራት አረጋጋጮች ውቅሮቹንና ጀነሲስን ያመንጩ፦

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

የአቻዎች ብዛት 4፣ 7፣ 10 ወይም ከ31 የማይበልጥ ሌላ የ`3f + 1` እሴት መሆን አለበት። የውጤት ማውጫው አዲስ ወይም ባዶ መሆን አለበት። የሚከተሉትን ይይዛል፦

| ዱካ | ይዘት |
| --- | --- |
| `client.toml` | ገንዘብ የገባበት የደንበኛ መለያ። የአገልግሎት ክፍያዎችን በXOR (`xor#universal`) ይከፍላል፣ መለያዎችን መመዝገብና ውሎችን ማሰማራት ይችላል |
| ከ`peer0.toml` እስከ `peer3.toml` | የአረጋጋጮች ውቅሮች |
| `nodes/peerN/secrets/`፣ `nodes/peerN/state/` | የእያንዳንዱ አረጋጋጭ የግል ቁልፎችና የተከማቸ መዝገብ |
| `genesis.json`፣ `genesis.signed.nrt` | የጀነሲስ ገላጭ ፋይልና የተፈረመው የጀነሲስ ብሎክ |
| `genesis.expected_hash` | በደንበኞችና በአቻዎች ዘንድ አንድ መሆን ያለበት የአውታረ መረብ ID |
| `runtime/operator-signer.key` | ለኦፕሬተር ብቻ የተፈቀዱ የችግር መለያ ፍተሻዎች ቁልፍ |
| `start.sh`፣ `stop.sh` | አረጋጋጮቹን የሚያስነሱና የሚያቆሙ ስክሪፕቶች |

::: warning
ማውጫው የግል ቁልፎችን ይዟል። በስሪት መቆጣጠሪያ ውስጥ አያካትቱት፣ እነዚህንም ቁልፎች በሌላ አውታረ መረብ ላይ መልሰው አይጠቀሙ።
:::

በራስዎ ኮምፒውተር ላይ መሠረታዊ ተግባራቱ መሥራታቸውን በፍጥነት ለመፈተሽ የተፈጠሩትን አቻዎች በቀጥታ ያስጀምሩ፦

```bash
bash ./localnet/start.sh
```

ስክሪፕቱ ከKagami ጋር የተገነባውን `iroha3d` ይጠቀማል። ሌላ ሁለትዮሽ ፋይል ለመጠቀም የ`IROHAD_BIN` እሴት ይወስኑ። እያንዳንዱ አረጋጋጭ የክንውን መዝገቡን በ`./localnet/peerN.log` ይጽፋል።

በነባሪ የሚፈጠረው የአገልግሎቶች ስብስብ የሚከተሉትን ያቀርባል፦

- የአቻዎች P2P ወደቦች ከ`1337` እስከ `1340`
- የTorii HTTP ወደቦች ከ`8080` እስከ `8083`
- በ`./localnet/client.toml` የሚገኝ ዝግጁ የደንበኛ ውቅር

## 2. አውታረ መረቡ እየሠራ መሆኑን ያረጋግጡ {#_2-verify-that-the-network-is-up}

በመጀመሪያው አቻ ላይ የሁኔታ መረጃ የሚሰጠውን የግንኙነት ነጥብ ይፈትሹ፦

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` የመዝገቡን ከፍታ ያሳያል፣ `peers` የተገናኙትን አቻዎች ይቆጥራል፣ `queue_size` ደግሞ በተጠባባቂነት ላይ ያሉትን ግብይቶች ይቆጥራል። አረጋጋጮች ባዶ ብሎኮችን ስለማይፈጥሩ እንቅስቃሴ በሌለበት አውታረ መረብ ላይ ከፍታው አለመለወጡ የተለመደ ነው።

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

ግብይት ከመላክዎ በፊት `Ready` የሚል ምላሽ ይጠብቁ። [ችግሮችን መፍታት →](/am/help/overview.md)

የመዝገቡን ከፍታ ብቻ ለማንበብ ይህን ይጠቀሙ፦

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

ከጥቅሉ ጋር የመጣውን የደንበኛ ውቅር CLI ወዲያውኑ እንዲጠቀም ማድረግ ይችላሉ፦

```bash
iroha --config ./localnet/client.toml ledger domain list
```

አዲስ አውታረ መረብ ከጅምሩ የ`universal.universal` ጎራን ይይዛል። አረጋጋጮቹ በአዲስ ብሎክ ላይ መስማማታቸውን ለማረጋገጥ ግብይት ይላኩ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

ትእዛዙ ግብይቱ እስኪተገበር ይጠብቃል፣ ከዚያም ደረሰኙን ያሳያል።

::: tip
የCLI ትምህርቱን እስኪጨርሱ ድረስ አውታረ መረቡ እንዲሠራ ይተዉት። ሲጨርሱ ያቁሙት።

[Iroha 3 በCLI ማስኬድ](/am/get-started/operate-iroha-via-cli.md)
:::

## Iroha ን ለማስኬድ ሌሎች መንገዶች {#other-options}

### በራስ-ሰር የሚተዳደር አውታረ መረብ {#managed-network}

`kagami localnet up` ቁልፎቹንና ጀነሲስን ይፈጥራል፣ አራት አረጋጋጮችን ያስነሳል፣ አራቱም የሙከራ ግብይት ሲያጸድቁ ሥራውን ይጨርሳል፦

```bash
kagami localnet up
kagami localnet status
```

ውጤቱ የአውታረ መረቡን `account` እና `client config` ያካትታል። ያንን ዱካ ለ`iroha` ደንበኛ ያስተላልፉ፦

```bash
iroha --config '<client config path>' ledger domain list
```

በኋላ ያንኑ ዱካ እንደገና ለማየት `kagami context show` ያስኪዱ። ፋይሎቹ ከፕሮጀክትዎ ውጭ በግል ማውጫ ይቀመጣሉ። ለእያንዳንዱ የGit ኮድ ማከማቻ ወይም የMusubi የጥቅሎች ስብስብ የተለየ ማከማቻ ይኖራል። `down` አረጋጋጮቹን ያቆማል፣ መዝገቡን ግን ያቆያል። ስለዚህ በሚቀጥለው ጊዜ `up` ሲያስኪዱ ካቆሙበት ይቀጥላሉ። `kagami localnet reset local` ያንን መዝገብ ከአገልግሎት ያወጣል፣ `kagami localnet logs --peer 0 --follow` ደግሞ የአንድን አረጋጋጭ የክንውን መዝገብ ያሳያል።

የአካባቢ ማከማቻና የጥቅል መዝገብም የሚያስፈልጉትን አውታረ መረብ ሲፈጥሩ `--with-storage` ያክሉ። ለምሳሌ `kagami localnet up registry --with-storage` ያስኪዱ።

### Docker Compose {#docker-compose}

Compose v2 ባለበት Linux ላይ አጋዥ ስክሪፕት የታተመውን የኮንቴይነር ምስል ተጠቅሞ የተለየ ባለአራት አረጋጋጭ ፕሮጀክት ያዘጋጃል፦

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

የደንበኛው ውቅር በ`$HOME/iroha-compose/localnet/client.toml` ይገኛል። ወደቦቹም ከላይ የተጠቀሱት ናቸው። በቀጥታ በኮምፒውተሩ ላይ የሚሠራው አውታረ መረብ ተነስቶ ከሆነ መጀመሪያ ያቁሙት።

ቀደም ብለው ላመነጩት ጥቅል የCompose ፋይል ለመጻፍ `kagami docker`ን ከዚያው የIroha ክለሳ ከተገነባ ምስል ጋር ይጠቀሙ፦

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

ኮንቴይነሮቹ `localnet/nodes/`ን ከፋይል ሥርዓታቸው ጋር ስለሚያገናኙ የእነዚያ ፋይሎች ባለቤት የኮንቴይነሩ ተጠቃሚ መሆን አለበት። አጋዥ ስክሪፕቱ ይህን ያዘጋጅልዎታል። ትእዛዙን በእጅ ካስኬዱ ግን ራስዎ ማዘጋጀት አለብዎት።

### የNexus መገለጫ {#_3-nexus-profile}

በ`kagami localnet` የተፈጠረ የአካባቢ አውታረ መረብ መደበኛ የገንቢዎች አውታረ መረብ ነው። የSORA Nexus አሠራርን፣ ለምሳሌ መስመሮቹንና በዋስትና በተያዘ ንብረት ማስረጃ ላይ የሚመሠረቱ አረጋጋጮቹን ለመፈተሽ፣ በምትኩ የNexus ጥቅል ያመንጩ፦

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

የፋይሎቹ ስሞች ከላይ ካለው ጥቅል ጋር አንድ ስለሆኑ የደንበኛው ውቅር በ`./nexus/client.toml` ይገኛል። ነባሪ ወደቦቹም አንድ ናቸው። መጀመሪያ ሌላውን አውታረ መረብ ያቁሙ ወይም በ`--base-api-port` እና በ`--base-p2p-port` ሌሎች ወደቦችን ይምረጡ።

በምንጭ ኮዱ ማውጫዎች ውስጥ ያለው `defaults/nexus/config.toml` ለኦፕሬተሮች የተዘጋጀ ምሳሌ ነው። ራስዎ ማቅረብ ያለብዎትን የቁልፍ ፋይሎችና የጀነሲስ ሃሽ ስለሚጠቅስ በራሱ አይነሳም። አስቀድሞ ላለ የNexus አውታረ መረብ አቻ ለማዘጋጀት `kagami wizard` ይጠቀሙ። [ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md) የሚለውን ይመልከቱ።

## የአካባቢውን አውታረ መረብ ያቁሙ {#_4-stop-the-local-network}

በኮምፒውተርዎ ላይ በቀጥታ እንዲሠራ ለተፈጠረ የአካባቢ አውታረ መረብ፦

```bash
bash ./localnet/stop.sh
```

ለCompose ፕሮጀክቱ፦

```bash
cd "$HOME/iroha-compose"
docker compose down
```

ሁለቱም መዝገቡን ያቆያሉ። አውታረ መረቡን ከዚህ በፊት በተጠቀሙበት ትእዛዝ እንደገና ያስነሱ። በባዶ መዝገብ ለመጀመር ማውጫውን ይሰርዙና አዲስ ያመንጩ።

**በራስ-ሰር የሚተዳደር አውታረ መረብ**

```bash
kagami localnet down
```
