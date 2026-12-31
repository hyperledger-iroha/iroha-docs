---
translation_locale: am
translation_source: /get-started/launch-iroha.md
translation_source_hash: 291db8aa03054f2f8c991a2fd686800884a95e9f8449e832742c8e564c29f696
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+codex+reviewed-supplemental-naming-link
---

# Iroha 3 ማስጀመር {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

በዚህ ገጽ የተገለጸውን ሂደት በመከተል በኮምፒውተርዎ ላይ ከተጠቀሙበት በኋላ ሊያስወግዱት የሚችሉትን ባለአራት አረጋጋጭ የIroha 3 አውታረ መረብ ያስነሳሉ። ሲጨርሱ በሥራ ላይ ያለ መዝገብ፣ ገንዘብ የገባበት የደንበኛ መለያና በዚህ ጣቢያ ላይ ባሉት ሌሎች ትምህርቶች ሁሉ ሊጠቀሙበት የሚችሉት የደንበኛ ውቅር ይኖርዎታል።

በ[Iroha 3 መጫን](/am/get-started/install-iroha.md) ያገኟቸው ሁለትዮሽ ፋይሎች በ`PATH` ላይ መኖር አለባቸው። ትእዛዞቹን ከIroha የሥራ ቅጂ ሥር ማውጫ ያስኪዱ።

አውታረ መረቡን ለማስኬድ ሦስት መንገዶች አሉ፦

| መንገድ | የሚመርጡበት ሁኔታ |
| --- | --- |
| [የመነጨ ጥቅል](#_1-generate-a-local-multi-peer-network) | ቋሚ ወደቦች፣ ሊያነቧቸው የሚችሉ ውቅሮችና በራስዎ የሚቆጣጠሯቸው ስክሪፕቶች ሲፈልጉ |
| [በራስ-ሰር የሚተዳደር አውታረ መረብ](#managed-network) | አውታረ መረቡን በአንድ ትእዛዝ ማስነሳት ሲፈልጉና ፋይሎቹ የት እንደሚቀመጡ ግድ ካልሰጥዎት |
| [የDocker ኪት](#docker-kit) | ለLinux ምናባዊ ማሽን (VM) የተዘጋጀ፣ የተሞከረና አንድ አረጋጋጭ ከቆመ በኋላ ሥርዓቱ ማገገሙንም የሚፈትሽ የሚወርድ ጥቅል ሲፈልጉ |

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

### ባለአራት አረጋጋጭ የDocker ኪት {#docker-kit}

የስርዓቶችን ውህደት በግል አካባቢ ለመፈተሽ አራት የIroha 3 አረጋጋጮችን በአንድ የLinux ምናባዊ ማሽን (VM) ላይ ያስኪዱ። የተፈረመ ግብይት ይላኩ፣ አንድ አረጋጋጭ ያቁሙና የቀሩት ሦስቱ ሁለተኛውን ግብይት ማረጋገጣቸውን ይፈትሹ። በዚህ መንገድ ፈቃድ ላላቸው ብቻ የሚከፈት ራሱን የቻለ መዝገብ ይፈጠራል። ይህን መዝገብ እንደ የሚተዳደር የውሂብ ቦታ ከ SORA Nexus ጋር ለማገናኘት የተለየ ዝግጅት ያስፈልጋል።

#### አዘጋጁ VM {#prepare-the-vm}

Linux x86_64 ን ከDocker Engine፣ Buildx፣ Compose v2፣ Python 3.8 ወይም ከዚያ የበለጠ አዲስ ስሪት፣ እና `unzip` ጋር ይጠቀሙ። መለያዎ Docker ን የመጠቀም ፈቃድ ይፈልጋል። ለመጀመሪያው ግንባታ ወደ GitHub፣ Docker Hub፣ የDebian ጥቅል መስታወት አገልጋዮች እና crates.io በHTTPS የመገናኘት አቅም ያስፈልጋል።

ጥቂት ሰው ሠራሽ ግብይቶችን በመጠቀም ኪቱን በ VM በስድስት ቪሲፒዩዎች እና 32 GiB RAM ገንብተን ሞክረናል። ለራስዎ የስራ ጫና እና የማቆያ ጊዜ የመጠን ማከማቻ። በ Docker ሞተር አንድ የኪት ቅጂ ይጠቀሙ እና የ loopback ወደቦች 18080-18083 እንዲገኙ ያድርጉ።

[ባለአራት-አረጋጋጭ ኪት ያውርዱ](/downloads/iroha-trade-poc.zip)። አስጀማሪውን፣ የተቆለፈ የጥገኝነት ዝርዝርን እና ሁለት ጥገናዎችን ያካትታል። ኪቱ አረጋጋጩን እና ደንበኛውን ከIroha ኮሚት `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` ይገነባል፤ እያንዳንዱ አረጋጋጭም የዚያን ኮሚት `irohad` ዴሞን ያሂዳል። ይህ ግንባታ [የ`iroha3d` ማጣቀሻ](/am/reference/iroha3d-cli.md) እና የቀረው የዚህ ድረ-ገጽ ክፍል ከሚገልጹት ኮሚት `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` የተለየ ነው። ማውረዱን ከያዘው ማውጫ ውስጥ ያረጋግጡ እና ይንቀሉት።

```sh
echo 'b12d450f9f15c0126dfe5eca83cdfad8bc420c779a78f916d374f433a2b3da0e  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### አራቱንም አረጋጋጮች ይጀምሩ እና ያረጋግጡ {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

ለመጀመሪያ ጊዜ ሲነሳ የኮንቴይነር ምስሉ ይገነባል። የሰንሰለቱ መታወቂያ፣ ቁልፎቹ እና የተፈረመው የመጀመሪያ ብሎክ በ VM ላይ ይፈጠራሉ። እያንዳንዱ አረጋጋጭ የራሱ ቋሚ ማከማቻ አለው። የሙከራ ፕሮግራሙ የሙከራ ግብይት ይፈርማል፤ አራቱም አረጋጋጮች እያንዳንዳቸው ከሦስት አቻዎች ጋር መገናኘታቸውንና የአዲሱ ብሎክ ሃሽ አንድ መሆኑን እስኪያሳውቁ ይጠብቃል። የመጀመሪያው ብሎክ የናሙና መለያዎችን ይዟል። ለሙከራ የተሠራ ውሂብ ይጠቀሙ፣ APIs በአካባቢያዊ loopback ብቻ እንዲደረስበት ያድርጉ።

የመጀመሪያውን አረጋጋጭ ሁኔታ ከ VM ለማንበብ JSON ን በግልፅ ይጠይቁ።

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### የማረጋገጫ ውድቀትን ይሞክሩ {#test-a-validator-failure}

```sh
python3 poc.py failover
```

ሙከራው አንድ አረጋጋጭ ያቆማል፣ አዲስ ግብይት ይልካል፣ የተረጋገጠውን ብሎክ ሃሽ በቀሩት ሦስት አረጋጋጮች ላይ ይፈትሻል። ከዚያም አራተኛውን አረጋጋጭ እንደገና አስነስቶ ያውን ብሎክ እስኪደርስ ይጠብቃል። VM ከተቋረጠ አራቱም ይቆማሉ። የማንኛውም አንድ አካላዊ አገልጋይ መቋረጥን ለመፈተሽ እያንዳንዱን አረጋጋጭ ከአራት ነጻ አገልጋዮች በአንዱ ላይ ያኑሩ።

#### አቁም እና ከቆመበት ቀጥል {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

ሁለቱንም ትዕዛዞች ከተመሳሳይ የወጣ ማውጫ ያሂዱ። እንደገና የተጀመሩት አረጋጋጮች ተመሳሳይ የብሎክቼይን መዝገብ መክፈት እንዲችሉ የ`state/` ማውጫውን እና አራቱን Docker ጥራዞች አንድ ላይ ያቆዩት። ጅምር ከቆመ `python3 poc.py logs`ን እዚያ ያሂዱ።

### የSORA Nexus መገለጫ {#_3-nexus-profile}

በ`kagami localnet` የተፈጠረ የአካባቢ አውታረ መረብ መደበኛ የገንቢዎች አውታረ መረብ ነው። የSORA Nexus አሠራርን፣ ለምሳሌ መስመሮቹንና በዋስትና በተያዘ ንብረት ማስረጃ ላይ የሚመሠረቱ አረጋጋጮቹን ለመፈተሽ፣ በምትኩ የSORA Nexus ጥቅል ያመንጩ፦

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

የፋይሎቹ ስሞች ከላይ ካለው ጥቅል ጋር አንድ ስለሆኑ የደንበኛው ውቅር በ`./nexus/client.toml` ይገኛል። ነባሪ ወደቦቹም አንድ ናቸው። መጀመሪያ ሌላውን አውታረ መረብ ያቁሙ ወይም በ`--base-api-port` እና በ`--base-p2p-port` ሌሎች ወደቦችን ይምረጡ።

በምንጭ ኮዱ ማውጫዎች ውስጥ ያለው `defaults/nexus/config.toml` ለኦፕሬተሮች የተዘጋጀ ምሳሌ ነው። ራስዎ ማቅረብ ያለብዎትን የቁልፍ ፋይሎችና የጀነሲስ ሃሽ ስለሚጠቅስ በራሱ አይነሳም። አስቀድሞ ላለ የSORA Nexus አውታረ መረብ አቻ ለማዘጋጀት `kagami wizard` ይጠቀሙ። [ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md) የሚለውን ይመልከቱ።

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

## ይፋዊውን API የመጨረሻ ነጥብ ይሞክሩ {#try-the-public-endpoint}

መተግበሪያ ለመዝገቡ ምናባዊ ማሽን (VM) ሳያስኬድ በTaira ላይ ያለውን የ SORA Nexus ሁለንተናዊ የውሂብ ቦታ ማንበብ ይችላል። `curl` እና `jq` ከተጫነበት የሥራ ጣቢያ ይህን የንባብ ጥያቄ ወደ የሙከራ አውታረ መረብ ይላኩ።

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

ምላሹ የተጠየቀውን ኖድ የተገናኙ የአውታረ መረብ እኩዮችን፣ የተጠናቀቁ ብሎኮችን፣ የጸደቁ ግብይቶችን እና ወረፋ ግብይቶችን ሪፖርት አድርጓል። ለማሰማራት እቅድ፣ [የአውታረ መረብ ማሰማራት](/am/guide/best-practices/network-deployment.md) ይመልከቱ።
