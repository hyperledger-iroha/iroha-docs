---
translation_locale: am
translation_source: /guide/tutorials/musubi.md
translation_source_hash: f707ebae6f79dcffd092d676f830ccd07cb4793a4ccfb2f2e2be2d923213f4f4
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የMusubi Kotodama ጥቅሎች {#musubi-kotodama-packages}

Musubi የIroha ስማርት ውል መጻፊያ ቋንቋ ለሆነው Kotodama የሚያገለግል የጥቅል አስተዳዳሪና የውል መሣሪያ ነው። በኮምፒውተርዎ ላይ ውል ይፈጥራል፣ በኮምፓይለር ያቀናብራል፣ ይፈትሻል። ከዚያም ውሉን በአውታረ መረብ ላይ ያሰማራል፣ ይጠራዋል።

Musubi የጋራ ላይብረሪዎችንም ያስተዳድራል። በሰንሰለቱ ላይ ስሪቶቹ በትክክል የተወሰኑበትን የጥገኝነት ግራፍ ያዘጋጃል፣ የSoraFS ምንጭ ኮድ ማህደሮችን ትክክለኛነት ያረጋግጣል፣ መደበኛ የCAR ማህደሮችን ይገነባል፣ በIroha አማካይነትም ሊለወጡ የማይችሉ ልቀቶችን ያትማል።

የሚከተሉትን ማድረግ ሲያስፈልግዎት Musubi ይጠቀሙ፦

- የKotodama ውል መፍጠር፣ መፈተሽ፣ ማሰማራትና መጥራት
- ደጋግመው ሊጠቀሙባቸው የሚችሉ የKotodama ተግባራት ላይብረሪዎችን ማተም
- ቀጥተኛና ተዘዋዋሪ ጥገኝነቶችን የሚያካትተውን ግራፍ በ`Musubi.lock` ውስጥ በትክክል ወስኖ ማስቀመጥ
- ጥቅሉ የሚመሠረትባቸውን ጥቅሎች ምንጭ ኮድ የመጨረሻ ውሳኔ ካገኙ የSoraFS ማህደር የምስጠራ ማሰሪያ እሴቶች መልሶ መገንባት
- አንድ ጥቅል ወይም በርካታ ጥቅሎችን የያዘ ስብስብ መገንባትና መፈተሽ
- በሰንሰለቱ ላይ ባለው የጥቅል መዝገብ በኩል ጥቅሎችን መመርመር፣ ማተም፣ ማግለል፣ መንከባከብ ወይም ተለዋጭ ስም መስጠት

## Musubi መጫን {#install-musubi}

ከIroha ኮድ ማከማቻ ሥር ማውጫ ሆነው ትእዛዙን ይገንቡ፦

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## ውል መፍጠርና መፈተሽ {#create-and-test-a-contract}

`musubi new` ወዲያውኑ የሚሠራ ጥቅል ይፈጥራል። ጥቅሉ የቆጣሪ ውል፣ አራት ሙከራዎች፣ README እና `.gitignore` ይዟል።

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` ስህተቶችን ያገኛል፣ `test` በኮምፒውተርዎ ላይ በሚገኘው Iroha Virtual Machine ውስጥ ሙከራዎቹን ያስኪዳል፣ `build` ደግሞ ባይትኮዱን በ`target/kotodama/local/counter/dev/counter.to` ውስጥ ይጽፋል። ከእነዚህ ትእዛዞች አንዳቸውም አውታረ መረብ ወይም የኪስ ቦርሳ አይፈልጉም።

አንድ ሙከራ ለማስኬድ `musubi test --filter owner_raises_the_count --exact` ይጠቀሙ። ቀድሞ በነበረ ማውጫ ውስጥ ጥቅል ለመፍጠር `musubi init` ይጠቀሙ።

## ውል ማሰማራትና መጥራት {#deploy-and-call-a-contract}

በእነዚህ ደረጃዎች ውስጥ በ`../localnet` የሚገኘውን [የአካባቢ አውታረ መረብ](/am/guide/tutorials/index.md#prepare-a-local-network) እንጠቀማለን። መጀመሪያ ለMusubi የኪስ ቦርሳ ይስጡና ለውሉ ስም የሚያገለግል ጎራ ያግኙ፦

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi የኪስ ቦርሳዎችን ከፕሮጀክትዎ ውጭ ባለ የግል ማውጫ ውስጥ ያስቀምጣል። ለይፋዊው የሙከራ መረብ ግን `musubi wallet create` እና `musubi wallet fund` ይጠቀሙ። እነዚህ ትእዛዞች በTaira ላይ መለያ ይፈጥራሉ፣ ከቶከን ማከፋፈያውም ቶከኖችን ወደ መለያው ያስገባሉ።

ጥቅሉን ከአውታረ መረቡ ጋር ያስተሳስሩና ለውሉ በሰንሰለቱ ላይ የሚያገለግል ስም ይስጡት። ከዚያ ውሉን ያሰማሩ፦

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` የ`Musubi.networks.toml` ፋይልን ይጽፋል። የአውታረ መረቡን ID እና የኪስ ቦርሳውን ውቅር ዱካ ያስቀምጣል። ቁልፍ ፈጽሞ አያስቀምጥም።

`deploy` ውሉን በ`production` መገለጫ እንደገና ይገነባል፣ የአገልግሎት ክፍያዎቹን ያሳያል፣ ግብይቶቹን ይልካል፣ ሁኔታቸውም `Applied` እስኪሆን ይጠብቃል። ቆጣሪው የመጀመሪያ ሁኔታውን የሚወስን `hajimari` የተባለ የማስጀመሪያ ተግባር ይገልጻል። ያ ተግባር እስኪፈጸም ድረስ ውሉ ሌሎች ጥሪዎችን በሙሉ ውድቅ ያደርጋል። `--activate` ውሉ ከተሰማራ በኋላ ተግባሩን ያስኪዳል።

`--max-fee` ለማስጀመሪያ ተግባሩ ለመክፈል የተስማሙበት ከፍተኛው መጠን ሲሆን የሚገለጸው `--max-fee-asset` በሚጠቅሰው ንብረት ነው። ከላይ ያለው ID በተፈጠረ የአካባቢ አውታረ መረብ ላይ XORን ይወክላል። የውል ጥሪ መጀመሪያ ለጠቅላላው የጋዝ ገደብ የሚበቃ የአገልግሎት ክፍያ ይይዛል። በዚያ አውታረ መረብ ላይ ይህ ወደ 75 XOR ይሆናል። በመጨረሻ የሚከፍለው ግን ለተጠቀመበት ጋዝ ብቻ ሲሆን ለዚህ ውል ከ1 XOR ያንሳል።

ቆጣሪው እንዲቀይሩት የሚፈቅደው የ`Increment` ፈቃዱ ላላቸው ብቻ ነው። `deploy` ያተመውን የውል አድራሻ ተጠቅመው ይህን ፋይል በ`increment.json` ስም ያስቀምጡ፦

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload` ያለ ክፍተት በአንድ መስመር ላይ ይቆይ። CLI የሚቀበለው በ[መደበኛ JSON](/am/blockchain/metadata.md#json-input-for-the-cli) ቅርጽ ብቻ ነው።

ፈቃዱን ለመለያዎ ይስጡ፣ ውሉን ይጥሩና ውጤቱን ያንብቡ፦

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

የ`int` ነጋሪ እሴቶችን እንደ `"1"` ባሉ የአስርዮሽ ሕብረቁምፊዎች ይጻፉ። `call` ከመፈረሙ በፊት ጥሪውን በማስመሰል ይሞክራል፣ ሙከራው ካልተሳካም ይቆማል። `view` ሁኔታውን ያነባል፣ ምንም አያስከፍልም።

### የተቋረጠ የማሰማራት ሂደትን መቀጠል {#recover-an-interrupted-deployment}

`deploy` እና `call` የተፈረሙትን ግብይቶች ከመላካቸው በፊት በ`target/` ሥር ባለ የሂደት መዝገብ ውስጥ ያስቀምጣሉ። ትእዛዙ ከቆመ የዚያን መዝገብ ዱካ ተጠቅመው ይቀጥሉ፦

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi ከዚያ እነዚያኑ ግብይቶች ይከታተላል። አዲስ ግብይቶችን አይፈርምም። `--prepare` ግብይቶቹን ሳይልክ የሂደት መዝገቡን ይፈጥራል፣ `--cancel <JOURNAL>` ደግሞ ፈጽሞ ያልተላከን ዕቅድ ይሰርዛል።

## የጥቅል ስሞች {#package-names}

መደበኛ የጥቅል መምረጫዎች ይህን ቅርጽ ይጠቀማሉ፦

```text
namespace/package
```

የተወሰነ ልቀትን የሚለዩ መታወቂያዎች ስሪቱንም ይጨምራሉ፦

```text
namespace/package@version
```

ከስም ክልሉ በፊት `@` አይጻፍም። የስም ክልል እንደ `universal` ያለ የውሂብ ቦታ ሥር ወይም እንደ `dex.universal` ያለ በጎራ ስም የተለየ የውሂብ ቦታ ነው። የጥቅል ባለቤትነት ከመጠየቁ በፊት መዝገቡ በዚህ መልክ የተዋቀረውን የስም ክልል ከአንድ ቋሚ መነሻ የውሂብ ቦታ ጋር ያስተሳስራል።

## ገላጭ ፋይልና ስሪቶችን የሚወስነው ፋይል {#manifest-and-lockfile}

ጥቅሉ በመጀመሪያው ልቀት የተወሰነውንና ተጨማሪ መስኮች የማይቀበለውን የ`Musubi.toml` የውሂብ መዋቅር መግለጫ ይጠቀማል። ገላጭ ፋይሉ `manifest-version = 1`፣ የKotodama እትም `"1"` እና የIVM ABI ስሪት `1` መግለጽ አለበት። ለገላጭ ፋይሉም ሆነ ለABI ሌላ የአሠራር ሁነታ የለም።

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

ይህ ምሳሌ ላይብረሪ ነው። አንድ ጥቅል ውሎችንና ሙከራዎችንም ሊገልጽ ይችላል፦

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

የ`[lints]` ሰንጠረዥ ለእያንዳንዱ የኮምፓይለር ኮድ ፍተሻ ደንብ ደረጃ ይወስናል። ለምሳሌ `unused-local = "deny"`። `koto explain --list` የፍተሻ ደንቦቹን ይዘረዝራል። በርካታ ጥቅሎችን በአንድነት ለመገንባት በአንድ ማውጫ ሥር ያስቀምጧቸው። በዚያ ማውጫ የሚገኘው `Musubi.toml` ፋይል `members` የያዘ የ`[workspace]` ሰንጠረዥ ሊኖረው ይገባል።

ለጥገኝነቶች የተወሰኑ ስሪቶችን፣ በካሬት ወይም በቲልዳ ምልክት የሚገለጹ መስፈርቶችን፣ እንደ `1.*` ያሉ ተተኪ ምልክቶችንና እንደ `>=1.0.0,<2.0.0` ያሉ በኮማ የተለዩ የንጽጽር ሁኔታዎች ስብስቦችን መጠቀም ይቻላል። የጥገኝነት ሰንጠረዡ ቁልፍ ጥገኝነቱን የሚያስመጣው ጥቅል ብቻ የሚጠቀምበት ተለዋጭ ስም ነው። `package` ሁልጊዜ የጥቅል መዝገቡ መደበኛ መምረጫ ነው።

`Musubi.lock` ግራፉን ከጀነሲስ ብሎኩ ከተገኘው ትክክለኛ `NetworkId` እና የመጨረሻ ውሳኔ ካገኘው የጥቅል መዝገቡ የአንድ ጊዜ ሁኔታ ቅጂ ጋር ያስተሳስራል። የተመረጡትን የጥቅሎች ስብስብ ሥሮችና ሊለወጡ የማይችሉትን የልቀት ኖዶች ይመዘግባል። እነዚህም የልቀቱን፣ የምንጭ ኮዱን፣ የበይነገጹን፣ የማህደሩን፣ የABI እና የእያንዳንዱን የተወሰነ የጥገኝነት ትስስር የምስጠራ ማሰሪያ እሴቶች ያካትታሉ። የጥገኝነት ግራፉ ሲዘጋጅ አስፈላጊ ሆኖ ከተገኘ በርካታ ስሪቶችን በትይዩ መጠቀም ይፈቀዳል።

## ከTaira SoraFS ማምጣትን ማዋቀር {#configure-taira-sorafs-fetching}

ይህ ክፍል የሚያስፈልግዎ ጥቅሉ ከጥቅል መዝገቡ በሚገኝ ላይብረሪ ላይ የተመሠረተ ከሆነ ብቻ ነው።

ለዚህ የሥራ ሂደት የሚያገለግለው ይፋዊ የሙከራ መረብ Taira ነው። በኮድ ማከማቻው የተካተተውን ሰንሰለትና ከጀነሲስ ብሎኩ ተገኝቶ አሁን ለአገልግሎት የተወሰነውን የመረብ ማንነት በያዘ የTaira ደንበኛ ውቅር ይጀምሩ። ከዚያም ከታች የተዘረዘሩትን ለየአቅራቢው የተለዩ ትስስሮች ያክሉ። እነዚህ ትስስሮች ማንነትን በማረጋገጥ ውሂብ ለማምጣት ያገለግላሉ። Taira ከመነሻው እንደገና ሲዘጋጅ `NetworkId` ሊለወጥ ይችላል። ከማይለወጠው የሰንሰለት UUID ከመገመት ይልቅ ከተፈረመው የማሰማሪያ መገለጫ ያድሱት። የመለያ ፊርማ ውሂብና የአቅራቢዎች ኦፕሬተር ቁልፎች ባለቤቱ ብቻ ሊደርስባቸው በሚችልባቸውና በአፈጻጸም ጊዜ በሚነበቡ ፋይሎች ውስጥ መቆየት አለባቸው።

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"

[musubi.fetch]
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

ይህን `network_id` ከመጠቀምዎ በፊት ኖዱ ከሚያሳየው እሴትና ኦፕሬተሩ ካስታወቀው እሴት ጋር ያነጻጽሩት፦

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

በTaira ላይ የተፈቀደላቸውን አቅራቢዎች ከይፋዊው የሙከራ መረብ መነሻ አድራሻ ያግኙ፦

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

የአቅራቢዎች ካታሎግ የአቅራቢዎቹን ማንነቶችና ይፋ ያደረጓቸውን የግንኙነት ነጥቦች ያቀርባል። ከመረጡት አቅራቢ ተዛማጁን የኦፕሬተር ፈቃድ ያግኙ። ራንታይሙ ያንን ቁልፍ ተጠቅሞ የአጠቃቀም ገደብ ያላቸውን የዥረት ቶከኖች ይጠይቃል። ቶከኖቹ የCLI ነጋሪ እሴቶች አይደሉም፣ ስሪቶችን በሚወስነው ፋይል ውስጥም አይካተቱም።

ውሂብ እንዳይወገድ ለማስያዝ የሚያገለግለውን የTaira አረጋጋጭ URL ለ`url` አይመድቡ። በኮድ ማከማቻው ውስጥ በተካተቱት አረጋጋጮች ላይ አብሮ የተገነባው የSoraFS ማከማቻ እንዳይሠራ ተደርጓል። የ`https://taira-validator-{1,2,3,4}.sora.org` ግንኙነት ነጥቦቻቸው ውሂብን እንዳይወገድ የማስያዣ ምዝገባ ይቀበላሉ። ማህደሮችን ለማንበብ ግን ከተፈቀደላቸው አቅራቢዎች መካከል የተመረጠው አቅራቢ የHTTPS መነሻ አድራሻ ጥቅም ላይ ይውላል።

## በአካባቢዎ የሚከናወን የሥራ ሂደት {#local-workflow}

የላይብረሪ ጥቅል ይፍጠሩ፣ ጥቅሉ የሚመሠረትበትን ሌላ ጥቅል ያክሉና ከላይ ባለው ክፍል የተገለጸውን የደንበኛ ውቅር ተጠቅመው እያንዳንዱን ደረጃ ያስፈጽሙ፦

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` የመጨረሻ ውሳኔ ባገኘው የጥቅል መዝገብ መሠረት የጥገኝነት ግራፉን ያዘጋጃል፣ ሲፈቀድለት `Musubi.lock`ን ያድሳል፣ ሊለወጥ የማይችለውንም የአካባቢ መሸጎጫ ትክክለኛነታቸው ከተረጋገጠ የSoraFS መገኛዎች በሚያመጣው ውሂብ ይሞላል። `check`፣ `build`፣ `test` እና `package` የራሳቸውን ሥራ ከመጀመራቸው በፊት እነዚሁን የግራፍና የመሸጎጫ ፍተሻዎች ያካሂዳሉ።

ስሪቶችን በሚወስነው ፋይል ላይ ማንኛውም ለውጥ ውድቅ እንዲደረግ `--locked` ይጠቀሙ። `--offline` የሚጠቀሙት የጥቅል መዝገቡ ጠቋሚም ሆነ ሁሉም አስፈላጊ ማህደሮች አስቀድመው በመሸጎጫው ውስጥ ሲገኙ ብቻ ይሁን። `--frozen` ሁለቱንም ገደቦች ያጣምራል። ከመስመር ውጭ ሲሠሩ የሚፈለገው ውሂብ በመሸጎጫው ውስጥ ካልተገኘ ክዋኔው አይሳካም። Musubi የጥገኝነት ስሪቶች ሳይወሰኑ የስሪት መወሰኛ ፋይል ፈጽሞ አይጽፍም።

ጥቅሉ የሚመሠረትባቸው ጥቅሎች ምንጭ ኮድ የሚገናኘው እንደ `math::add()` ያሉ ሙሉ ስም የሚጠቀሙ ጥሪዎችን በውስጣዊ የKotodama ስሞች መልሶ በመጻፍ ነው። ይህ ሂደት ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ስም ይሰጣል። ጥቅሉ ከሚመሠረትበት ጥቅል ለውጭ ጥቅም ያልተከፈተ ተግባርን ለመጥራት ቢሞክር ጥሪው ውድቅ ይሆናል። ወደ ጥቅሉ የሚያስገቧቸው ላይብረሪዎች ተግባራትን ያቀርባሉ። በጥቅሉ ውስጥ ያሉት `[[contract]]` እና `[[test]]` ግን በግልጽ የተገለጹ የጥቅል ዒላማዎች ሆነው ይቆያሉ።

## መሸጎጫን ማረጋገጥና መጠገን {#cache-verification-and-repair}

ይፋዊዎቹ የመሸጎጫ ትእዛዞች የሚሠሩት በጥቅል መዝገቡ ላይ በጸደቁና ሊለወጡ በማይችሉ ማህደሮች ላይ ነው፦

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` የተበላሹ ታማኝ ወራሾችን ለይቶ ያቆያል፣ እና የተጠናቀቀ የአቅራቢ ማስረጃ ሲፈቅድ ትክክለኛዎቹን ማህደሮች እንደገና ያመጣል። ባዶ ያልሆነ ቀጥታ ለውጥ ሲኖር መከርከሙ ሆን ተብሎ በመዘጋት ይከሽፋል፤ የተመደቡትን እጩዎች ለመመርመር `--dry-run`ን ይጠቀሙ።

## ማሸግና ማተም {#packaging-and-publishing}

ማህደሩን ከመጻፍዎ በፊት ተጣርተው እንዲካተቱ የተመረጡትን ፋይሎች ይመርምሩ፣ ከዚያም መደበኛውን ጥቅል ይገንቡ፦

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` የሚጽፈው `target/package/<namespace>-<name>-<version>.car` ነው። CAR መደበኛውን የጥቅል ገላጭ ፋይል፣ የልቀቱን ትርጉማዊ ገላጭ ፋይል፣ ለማረጋገጫ የሚያገለግለውን ትክክለኛ የስሪት መወሰኛ ፋይል፣ የምንጭ ኮዱን ዛፋዊ መዋቅር፣ የበይነገጹን የሃሽ ውጤትና የSoraFS ማህደር የምስጠራ ማሰሪያ እሴት ያስተሳስራል። በመጀመሪያው ልቀት CLI ውስጥ `pack`፣ `--car-out`፣ `--sorafs-manifest-out` ወይም `--source-plan-out` የሚባሉ የተለዩ ትእዛዞች የሉም።

ጥቅል ማተም በአውታረ መረብ ላይ በፊርማ የሚከናወን ሂደት ሲሆን ቢቋረጥ ከቆመበት መቀጠል ይቻላል። የተመረጠው `client.toml` ከመለያውና ከTaira አውታረ መረብ ውቅር በተጨማሪ አስፈላጊዎቹን የ`[musubi.publication]` ትስስሮች መያዝ አለበት፦

| ቁልፍ | እሴት |
| --- | --- |
| `seed_ingress_url` | ማህደሩን የሚቀበለው አገልግሎት የHTTPS አድራሻ |
| `storage_coordinator_url` | ማህደሩን እንዳይወገድ የሚይዘውና ቅጂዎቹን የሚያባዛው አገልግሎት የHTTPS አድራሻ |
| `ingress_broker` | ፈቃድ ያገኘው የውሂብ መቀበያ አገልግሎት የመለያ ID |
| `seed_provider` | የመጀመሪያው የSoraFS ማከማቻ አቅራቢ ID |
| `expected_policy_revision` | የሚጠብቁት የጥቅል መዝገቡ ፖሊሲ ክለሳ |
| `provider_gateways` | ለእያንዳንዱ አቅራቢ `provider_id`፣ `url` እና `attestation_url` |
| `request_timeout_ms` | የጥያቄው መጠበቂያ ጊዜ የሚያበቃበት ገደብ (አማራጭ) |
| `namespace_delegation_file` | የስም ክልሉ ባለቤት እንዲያትሙ የፈቀደልዎ መሆኑን የሚያሳይ ማስረጃ (አማራጭ) |

እነዚህን እሴቶች ከጥቅል መዝገቡ ኦፕሬተር ያግኙ። የጥቅሉ የስም ክልል በብሎክቼይኑ መዝገብ ላይ የተመዘገበ መሆን አለበት። `musubi publish` ለቦታ ያዥነት የገባውን `local` የስም ክልል አይቀበልም። ከጥቅሎች ስብስቡ አባላት አንድ ብቻ ወደ ጥቅል ይቀይሩ፦

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

የክዋኔው መዝገብና የመጀመሪያው የማህደር ቅበላ ወሰን በቋሚ ማከማቻ ላይ እንደተቀመጡ ወደ ጠሪው ለመመለስ `--detach` ይጠቀሙ። በቋሚነት የተመዘገበን ክዋኔ ከቆመበት ለመቀጠል `publish --resume <operation-id> --config client.toml` ይጠቀሙ። ይበልጥ ውስን የሆነው `--recover <operation-id>` የሚሠራው ማህደሩን መቀበል ሳይጀመር መዝገቡ እንደተፈጠረ ካለ ብቻ ነው። ይህም ከማይለወጡት አጃቢ ፋይሎች ውስጥ የጎደሉትን ብቻ መልሶ ይገነባል። ለሕትመት `--dry-run` ወይም ለሁሉም ክፍት የሆነ አጠቃላይ የመስቀያ መጠባበቂያ አማራጭ የለም። በራስዎ ኮምፒውተር ላይ ቅድመ ፍተሻ ለማድረግ `package --list` እና `package` ያስኪዱ።

## የጥቅል መዝገብ የንባብ ጥያቄዎችና የሕይወት ዑደት {#registry-queries-and-lifecycle}

ያንኑ የTaira ደንበኛ ውቅር ተጠቅመው የመጨረሻ ውሳኔ ባገኘው የጥቅል መዝገብ ውስጥ ይፈልጉና ይመርምሩ፦

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

የማይለወጥ ልቀትን ማግለል የጥቅሎች ጥገኝነት እንደ አዲስ ሲወሰን ያ ልቀት እንዳይመረጥ ያደርጋል። ሆኖም ቀድሞ የተወሰኑ ትክክለኛ ስሪቶችን ተጠቅሞ ተመሳሳይ ውጤት እንደገና ማግኘት ይቻላል። መጀመሪያ የአሁኑን የማግለል ክለሳ ያንብቡ። ከዚያም ክለሳውን አነጻጽሮ ሲዛመድ ብቻ እሴቱን የሚቀይር ጥያቄ ያቅርቡ። ክለሳው የሚገኘው በ`/v1/musubi/queries/exact-release` የንባብ ጥያቄ ውጤት ውስጥ በ`revisions.yank` ነው፦

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

ያንን ሁኔታ ለመቀልበስ `unyank`ን ከዚያው ጥቅልና ስሪት እንዲሁም አሁን ካነበቡት ክለሳ ጋር ይጠቀሙ። ማተምን፣ ማግለልን፣ ሜታዳታንና የማህደር መገኛዎችን የሚመለከቱ ፈቃዶች የሚወሰኑት በጥቅሉ ባለቤትነትና በጥቅሉ ተንከባካቢዎች ሚና ነው። አጠቃላይ ተለዋጭ ስሞች የራሳቸው ክፍያ ያለው ምዝገባ፣ የዒላማ ለውጥ ታሪክና የአሁኑ ክለሳ ከሚጠበቀው ጋር ሲዛመድ ብቻ የሚቀየሩ ክለሳዎች አሏቸው። የጥቅል ባለቤትነት ለማግኘት እንደ አቋራጭ አያገለግሉም።

`musubi owner` የጥቅሉን አባላት ያስተዳድራል። `invite` ሚና እንዲይዙ ይጋብዛል፣ `accept` ሚናውን ይቀበላል፣ `list`፣ `set-role` እና `remove` ደግሞ አባላትን ያስተዳድራሉ። ባለቤቱ ሁሉንም ነገር ይቆጣጠራል። ጥቅሉን የሚንከባከብ ሰው ከአራቱ ፈቃዶች ማናቸውንም ሊያገኝ ይችላል። እነሱም `--publish`፣ `--yank`፣ `--metadata` እና `--archive-locations` ናቸው።

## የደንበኛ ኮድ ማመንጨት {#generate-client-code}

`musubi bindgen` በኮምፓይለር የተቀናበረ ውል ያነባል። ለመተግበሪያውም የውሂብ ዓይነት የተወሰነላቸውን የጥያቄ መገንቢያዎችና የውጤት ኮድ መፍቻዎች ይጽፋል፦

```bash
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out counter.ts
```

`--language` የሚቀበላቸው `typescript`፣ `swift` እና `kotlin` ናቸው። የመነጨው ኮድ ግብይቶችን አይፈርምም፣ የአገልግሎት ክፍያዎችንም አይመርጥም። ከሚዛመደው [SDK](/am/guide/tutorials/index.md) ጋር ይጠቀሙበት።

## የኮድ አርታዒዎችና ስክሪፕቶች {#editors-and-scripts}

`musubi lsp` ለኮድ አርታዒዎች የሚያገለግል የቋንቋ አገልጋይ ነው። በጥቅሎች ስብስቡ ውስጥ ባሉት ውሎችና ላይብረሪዎች ላይ የፍተሻ መረጃ ይሰጣል፣ በኮዱ ክፍሎች መካከል ለመዘዋወርም ያስችላል።

ለስክሪፕቶች `--format json` አንድ የJSON ሰነድ ወደ መደበኛው ውጤት መውጫ ይጽፋል። `check`፣ `build` እና `test` ኮድ ለሚቃኙ መሣሪያዎች `--format sarif` ንም ይቀበላሉ። የመውጫ ሁኔታው የብልሽቱን ዓይነት ያመለክታል፦

| ሁኔታ | ትርጉም |
| --- | --- |
| 0 | ተሳክቷል |
| 2 | የተሳሳተ አጠቃቀም፣ ገላጭ ፋይል ወይም የጥቅሎች ስብስብ |
| 3 | ስሪቶችን በሚወስነው ፋይል ላይ ያለ ችግር |
| 4 | የጥገኝነት ችግር ወይም ከመረብ ውጭ በሚሠራ ሁነታ የጎደለ ፋይል |
| 5 | የጥቅል መዝገብ ወይም የአውታረ መረብ ብልሽት |
| 6 | ፈቃድ የለም |
| 7 | ትክክለኛ ያልሆነ ጥቅል፣ ማህደር ወይም መሸጎጫ |
| 8 | የኮምፓይለር ስህተት |
| 9 | ማተም አልተሳካም |
| 10 | የፋይል ስህተት |
| 11 | አንድ ሙከራ አልተሳካም |
| 70 | ውስጣዊ ስህተት |

## ከIroha ጋር የሚያገናኙ ክፍሎች {#iroha-surfaces}

Musubi በመጀመሪያው ልቀት የቀረቡትን የV1 ትእዛዞችና የንባብ ጥያቄዎች ይጠቀማል፦

| መገናኛ | ዓላማ |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1` | የስም ክልልን ከቋሚ መነሻ የውሂብ ቦታው ጋር ያስተሳስሩ። |
| `RegisterMusubiArchiveV1` | ትክክለኛነቱ የተረጋገጠና ሊለወጥ የማይችል የምንጭ ኮድ ማህደር የምስጠራ ማሰሪያ እሴት ይመዝግቡ። |
| `RegisterMusubiProviderBundleAttestationV1` | አንድ የማከማቻ አቅራቢ ማህደሩን እንደያዘ የሚያሳይ ማስረጃ ይመዝግቡ። |
| `AddMusubiArchiveLocationV1` | ማስረጃ የቀረበለትን የSoraFS ማህደር መገኛ ያክሉ ወይም ያድሱ። |
| `RetireMusubiArchiveLocationV1` | የማህደር መገኛን ከአገልግሎት ያውጡ። |
| `PublishMusubiReleaseV1` | የጥቅል ባለቤትነት ይጠይቁ ወይም ጥቅሉን ያድሱ፣ አንድ ሊለወጥ የማይችል ልቀትም ያትሙ። |
| `SetMusubiReleaseYankV1` | የተወሰነ ልቀት ክለሳን አነጻጽረው ሲዛመድ ብቻ የማግለል ሁኔታውን ይቀይሩ። |
| `SetMusubiPackageMetadataV1` | ሊለወጥ የሚችለውን የጥቅል ሜታዳታ ይቀይሩ። |
| `InviteMusubiPackageMaintainerV1` | አንድ ሰው በጥቅሉ ላይ ሚና እንዲይዝ ግልጽ ግብዣ የማቅረብ ሂደቱን ይጀምሩ። |
| `RecoverMusubiPackageV1` | በአስተዳደር ውሳኔ ጥቅሉን የመቆጣጠር ሥልጣን መልሰው ያግኙ። |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | በአስተዳደር ሥር ያለ አጠቃላይ ተለዋጭ ስም ይመዝግቡ ወይም ዒላማውን ይቀይሩ። |
| `SetMusubiArtifactTakedownV1` | በአስተዳደር ውሳኔ የግንባታ ውጤትን ያግዱ ወይም እገዳውን ያንሱ። |
| `AssertMusubiReleaseDigestV1` | ትክክለኛውን የማይለወጥ የልቀት ሃሽ ውጤት ያረጋግጡ። |
| `FindMusubiExactPackageV1` | አንድ የተወሰነ ጥቅልና ክለሳዎቹን ያንብቡ። |
| `FindMusubiExactReleaseV1` | የአንድ የተወሰነ ልቀት የአንድ ጊዜ ሁኔታ ቅጂ ያንብቡ። |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | የመጨረሻ ውሳኔ ካገኙ ዕጩ ልቀቶች ውስጥ ተስማሚውን ይምረጡ ወይም ዕጩዎቹን ይዘርዝሩ። |
| `FindMusubiMaintainersV1` | የጥቅሉን አባላት ይዘርዝሩ። |
| `FindMusubiArchiveLocationsV1` | አቅራቢዎች የሚያስተናግዷቸውንና የመጨረሻ ውሳኔ ያገኙትን የማህደር መገኛዎች ያንብቡ። |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | የተለዋጩን ስም ወቅታዊ ዒላማ ወይም ሊለወጥ የማይችለውን ታሪኩን ያንብቡ። |
| `FindMusubiOrderedPrefixV1` | ጥቅሎችን በስማቸው መነሻ ፊደላት መሠረት ይዘርዝሩ። |

Torii የመተግበሪያውን ተዛማጅ መስመሮች በ`/v1/musubi/*` ሥር ያቀርባል። የMCP መሣሪያዎች አሁን በሥራ ላይ ያሉትን `iroha.musubi.queries.*` እና `iroha.musubi.instructions.*` ስሞች ይጠቀማሉ። ስለ API አጠቃላይ አወቃቀር ለማወቅ [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md) እና [የንባብ ጥያቄ ማጣቀሻ](/am/reference/queries.md) ይመልከቱ።
