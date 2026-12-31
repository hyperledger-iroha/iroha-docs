---
translation_locale: am
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+codex
---

# የማሰማራት ችግሮችን መፍታት {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

[ኖዴ ብሎኮችን አይፈጥርም](./overview.md#no-blocks) · [የአሠራር መመሪያዎች](/am/guide/best-practices/operations.md#runbooks)

## በመነጩ ፋይሎች ይጀምሩ {#start-with-generated-artifacts}

በአካባቢዎ ወይም ለሙከራ ሲያሰማሩ በእጅ ከተጻፉ የአቻ ፋይሎች ይልቅ Kagami ያመነጫቸውን ፋይሎች መጠቀም ይመረጣል፦

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

የተመነጨው ማውጫ የአቻዎች ውቅሮችን፣ የጀነሲስ ፋይሎችን፣ የማስነሻ ስክሪፕቶችንና ለIroha 3 ተከታታይ ግንባታዎች የተዘጋጀ README ይይዛል። በተለያዩ ኮምፒውተሮች ላይ ላሉ አረጋጋጮች `kagami node init` እና `kagami network create` ይጠቀሙ። [አውታረ መረብ ለማሰማራት የሚያስፈልጉ ቁልፎችን](/am/guide/configure/keys-for-network-deployment.md) ይመልከቱ።

## አቻ አይነሳም {#peer-does-not-start}

መጀመሪያ በስተጀርባ የሚሠራው ፕሮግራም ውቅሩን እንዲፈትሽ ያድርጉ። ያገኘውን የመጀመሪያ ችግር ያሳውቃል፣ ኖዱንም አያስነሳም፦

```bash
iroha3d --config ./config.toml --check-config
```

በሥራ ላይ የሚውለውን ውቅርና የሚገኘውን የጀነሲስ ውሂብ ትክክለኛነት ያረጋግጡ። ከዚያም የአውታረ መረብ ሶኬቶችን ከአድራሻ ጋር ሳያያይዙ ይውጡ። ውቅሩና ጀነሲሱ ትክክል ከሆኑ የጀርባ አገልግሎቱ `Ready` ያሳያል። ውቅሩ ትክክል ሆኖ የጀነሲስ ብሎክ በአካባቢው ካልተገኘ ደግሞ `Pending` ያሳያል። ልክ ኖዱ ለሥራ ሲነሳ እንደሚደረገው፣ የSoraNet ማጓጓዣ ወይም የዥረት ስርጭት ማንነት ከጎደለ በቅድሚያ ይፈጠራል።

ከዚያ የሚከተሉትን ይፈትሹ፦

- `iroha3d --config <path>` ወደ አቻው የራሱ TOML ፋይል እንደሚጠቁም።
- በአቻው ውቅር የተገለጸው `public_key` በ`<data_dir>/secrets/validator.key` ውስጥ ካለው የግል ቁልፍ ጋር ጥንድ መሆኑን።
- በ`<data_dir>/secrets/` ውስጥ ያሉትን ፋይሎች ማንበብ የሚችለው `iroha3d` የሚያስኬደው ተጠቃሚ ብቻ መሆኑን።
- `genesis.public_key` በጀነሲስ ግብይት ላይ ለመፈረም ጥቅም ላይ ከዋለው ቁልፍ ጋር መዛመዱንና `genesis.expected_hash_file` አብሮት የተፈጠረውን የሃሽ ፋይል በስም መጥቀሱን።
- አረጋጋጭ አቻዎች ማንነታቸውን ለመለየት የBLS-Normal ወይም የML-DSA-65 ቁልፎችን እንደሚጠቀሙና በ`trusted_peers_pop` ውስጥ ለእያንዳንዱ አረጋጋጭ ቁልፉን መያዙን የሚያሳይ የማስረጃ ግቤት እንዳለ። ለታዛቢ ግቤት የለም።
- ውቅሩ ምንም የማይታወቅ ቁልፍ እንዳልያዘ።
- የTorii እና የP2P ወደቦችን ሌላ ሂደት አስቀድሞ እንዳልያዛቸው።
- የKura ማከማቻ ማውጫ የዚያው ሰንሰለት መሆኑንና ከሌላ የአውታረ መረብ መገለጫ እንዳልተቀዳ።

በስተጀርባ የሚሠራው ፕሮግራም ከአንድ በላይ የTOML ንብርብሮችን ሲያነብ የውቅር እሴቶቹን ምንጭ ለመከታተል የሚያስችለውን ባህሪ ይጠቀሙ፦

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## አዲሱ አውታረ መረብ ብሎኮችን አይፈጥርም {#new-network-creates-no-blocks}

`blocks` የመዝገቡን ከፍታ ያሳያል፣ `peers` የተገናኙትን አቻዎች ይቆጥራል፣ `queue_size` ደግሞ በተጠባባቂነት ላይ ያሉትን ግብይቶች ይቆጥራል። አረጋጋጮች ባዶ ብሎኮችን ስለማይፈጥሩ እንቅስቃሴ በሌለበት አውታረ መረብ ላይ ከፍታው አለመለወጡ የተለመደ ነው።

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

አቻዎቹ ቢገናኙም የብሎክ ከፍታው በ1 ላይ ከቀረ በክንውን መዝገቦቹ ውስጥ `this validator key has no safety record for this chain` የሚለውን መልእክት ይፈልጉ። አዲስ አውታረ መረብ ለመጀመሪያ ጊዜ ሲነሳ እያንዳንዱን አረጋጋጭ በ`--sumeragi-assert-fresh-key` አንድ ጊዜ ማስነሳት አለብዎት፦

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Kagami የሚያመነጫቸው የማስነሻ ስክሪፕትና የCompose ፋይል ይህን አማራጭ በእርስዎ ፈንታ ያስተላልፋሉ።

ውሂቡ ለጠፋበት አረጋጋጭ ይህን አማራጭ ፈጽሞ አይጠቀሙ። እንዲህ ያለው አረጋጋጭ በሥራ ላይ ያሉት አቻዎች ቁልፉን እንደገና እስኪመዘግቡ ድረስ በምንም ነገር ላይ አይፈርምም። በ`kagami localnet generate` በተመነጨ ጥቅል ውስጥ አረጋጋጩን በዚህ መንገድ አንድ ጊዜ ለማስነሳት `nodes/peerN/state/sumeragi-reanchor` የተባለ ባዶ ፋይል ይፍጠሩ።

**ማረጋገጥ**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` ሂደቱ ምላሽ ይሰጥ እንደሆነ ለማወቅ ብቻ ይጠቀሙበት። የመረብ ትራፊክ ይቀበል እንደሆነ ለመወሰን `/readyz` ይጠቀሙ። ምላሹ `Ready` ወይም `503` ምክንያቱን ከማይገልጽ የ`service_unavailable` ስህተት ጋር ይሆናል። `503` ከተመለሰ `/status`ን እና የአቻውን የክንውን መዝገብ ይመልከቱ።

[አረጋጋጭን መመለስ](/am/guide/best-practices/operations.md#validator-recovery)

## Docker እና Compose {#docker-and-compose}

የትእዛዝ መስመሩ ነጋሪ እሴቶችና የውቅር ፋይሎቹ ከምንጭ ኮዱ የሥራ ቅጂ ጋር እንዲዛመዱ Kagami ለአካባቢ አውታረ መረቡ ካዘጋጀው ወቅታዊ ውጤት Compose ያመንጩ፦

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

ከአንድ የምንጭ ኮድ ስሪት በተገነቡ ሁለትዮሽ ፋይሎች አራት አረጋጋጭ አንጓዎችን በDocker ለማስኬድ የ[አስጀምር Iroha 3](/am/get-started/launch-iroha.md#docker-kit) መመሪያን ይከተሉ።

የአረጋጋጮቹን መዝገቦች ለማየት ከመሣሪያው ማውጫ `python3 poc.py logs` ያሂዱ።

በCompose ያሰማሩት ሥርዓት ከተነሳ በኋላ ከተገታ፣ በስተጀርባ በሚሠራው ፕሮግራም የክንውን መዝገቦች ውስጥ የሚከተሉት ችግሮች እንዳሉ ይፈትሹ፦

- የ`chain` እሴቶች አለመዛመድ
- አንድ አቻ የተለየ የጀነሲስ ግብይት ወይም ገላጭ ፋይል መጠቀሙ
- ለአቻዎች የተገለጹት የP2P አድራሻዎች በኮንቴይነሮቹ አውታረ መረብ ውስጥ ብቻ መሥራታቸው
- የጀነሲስ ብሎኩን እንደገና ካመነጩ በኋላ የአቻውን የቀድሞ ሁኔታ ዳግም መጠቀም

የተመነጨው የCompose ፋይል ከአካባቢ አውታረ መረቡ ጥቅል ውስጥ የእያንዳንዱን አቻ `nodes/peerN` ማውጫ ከየመያዣው ጋር ያያይዛል። አዲስ የጀነሲስ ብሎክ ሲሞክሩ በአንድነት የሚሠሩትን አገልግሎቶች ያቁሙ፣ ጥቅሉን በሙሉ ይሰርዙና ጥቅሉንም ሆነ የCompose ፋይሉን እንደገና ያመንጩ። አቻው የቀድሞውን የብሎክ ማከማቻ ከአዲስ የጀነሲስ ብሎክ ጋር መጠቀም አይችልም።

## Kubernetes {#kubernetes}

[Irohaን በKubernetes ላይ ማስኬድ](/am/guide/advanced/kubernetes.md) የተሟሉ ማኒፌስቶችንና መመሪያዎችን ይዟል። እያንዳንዱን አረጋጋጭ የሁኔታ ውሂቡን እንደሚያቆይ መሠረተ ልማት ያስተዳድሩት፦

- ለእያንዳንዱ አቻ የማንነት ቁልፍና ቋሚ የማከማቻ ክፍል ይመድቡ። ሁለቱም ሳይለወጡ መቆየት አለባቸው። ሁለት ፖዶችን በአንድ የአረጋጋጭ ቁልፍ ፈጽሞ አያስኪዱ።
- የP2P አድራሻዎችን ሲያሳውቁ ሌሎች አቻዎች ከክላስተሩ ውስጥ ለእነዚያ ስሞች የሚዛመዱትን ቁጥራዊ አድራሻዎች ማግኘት እንዲችሉ ያድርጉ
- የውቅር፣ የጀነሲስና የቁልፍ ፋይሎችን ወደ ማከማቻ ክፍሉ ይቅዱ። `iroha3d` ምሳሌያዊ አገናኝ የሆነ የኖድ ፋይል ወይም የግል ቁልፍ አይቀበልም። Kubernetes ከፋይል ሥርዓቱ ጋር የሚያገናኛቸው ፋይሎች ደግሞ ምሳሌያዊ አገናኞች ናቸው
- ሁሉንም የጀነሲስ ወይም የአውታረ መረብ አወቃቀር ለውጦች አቅደው ያሰማሩ። የውቅር ካርታው በራስ ሰር ሲታደስ አብረው እንዲተገበሩ አያድርጉ

አንድ ፖድ በተደጋጋሚ እንደገና የሚነሳ ከሆነ በፖዱ ውስጥ የተዘጋጀውን ውቅር ከሚጠበቀው [`peer.template.toml`](/am/reference/peer-config/index.md#template) ጋር ያነጻጽሩ። አቻው የቀድሞ የKura ውሂብን እንደገና እያስኬደ መሆኑንም ይፈትሹ።

## የSORA Nexus መገለጫ {#sora-profile}

Iroha 3 በግል ወይም በአካባቢ አውታረ መረብ ሲያሰማሩ SoraFS፣ ለፍላጎትዎ የተበጁ መስመሮችን ወይም በበርካታ መስመሮች መካከል የማስተላለፊያ መንገድ የመምረጥ ተግባርን ካነቁ፣ የSora መገለጫንም አንቅተው በስተጀርባ የሚሠራውን መደበኛ ፕሮግራም ማስነሳት አለብዎት። እንዲህ ዓይነት ውቅር ሲኖር ፕሮግራሙ ያለ `--sora` አይነሳም፦

```bash
iroha3d --config ./config.toml --sora
```

በአንድ አውታረ መረብ ውስጥ ላሉ አረጋጋጮች በሙሉ ሁልጊዜ ተመሳሳይ መገለጫ ይጠቀሙ። የኖዱ ፋይል `profile` የሚል ቁልፍ ከያዘ `--sora` አብረው አይጠቀሙ። ይህ ቁልፍ በራሱ አብሮ የተሠራ ሙሉ መገለጫ ይመርጣል።

የይፋዊው Taira አረጋጋጮች ለእነሱ ብቻ የተዘጋጀውን ማስጀመሪያ ይጠቀማሉ። ማስጀመሪያው አረጋጋጩን የሚያስነሳው ሰንሰለቱ፣ የአባላት ዝርዝሩና የራንታይም ፈራሚ መገለጫው ለTaira ከተወሰኑት ጋር በትክክል ሲዛመዱና አብሮገነቡ የSoraFS ማከማቻ ሲሰናከል ብቻ ነው። አረጋጋጩን ከማስነሳትዎ በፊት የተዘጋጀው የTaira ውቅር ትክክለኛ መሆኑን ያረጋግጡ፦

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

የይፋዊው Taira አረጋጋጭን ለአጠቃላይ አገልግሎት በተዘጋጀው `iroha3d` አያስነሱ። በግዴታ ጥቅም ላይ ስለሚውለው መገለጫ የ[`iroha3d` CLI](/am/reference/iroha3d-cli.md) ማጣቀሻን ይመልከቱ።
