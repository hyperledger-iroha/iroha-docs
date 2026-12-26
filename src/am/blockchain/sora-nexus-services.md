---
translation_locale: am
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የSORA Nexus አገልግሎቶች {#sora-nexus-services}

SORA Nexus ለመተግበሪያዎች የሚያገለግሉ የአገልግሎት ንብርብሮችን በIroha 3 ላይ ይጨምራል። እነዚህ አገልግሎቶች ራሳቸውን የቻሉ መዝገቦች አይደሉም። መሠረታቸው የIroha መዝገብ ወቅታዊ ሁኔታ፣ የNorito ገላጭ ፋይሎች፣ የአስተዳደር መዛግብትና የTorii መዳረሻ መስመሮች ቡድኖች ናቸው።

የትኞቹ አገልግሎቶች እንደሚገኙ የሚወስኑት የኖዱ ግንባታና የአውታረ መረቡ መገለጫ ናቸው። በታለመው ኖድ ላይ ለመተግበሪያዎች API በራስ ሰር የተፈጠሩትን የመዳረሻ መስመሮች ለማወቅ [`/openapi.json`](/am/reference/torii-endpoints.md#app-and-sora-route-families) ይጠቀሙ። የአካባቢው የSoraFS CID እና የታወቁ አድራሻዎች ይፋዊ መዳረሻ መስመሮች በራስ ሰር ከተፈጠረው ሰነድ ውጭ ይያያዛሉ። ስለዚህ የተሰማራ ሥርዓት ሲፈትሹ እነዚህን መስመሮች በቀጥታ ይሞክሩ።

## የክፍሎች ካርታ {#component-map}

| ክፍል | ሚና | ዋና በይነገጾች |
| --- | --- | --- |
| [Soracloud](#soracloud) | መተግበሪያ ማሰማራት፣ አገልግሎቶችን ማስተናገድና የአገልግሎት የሕይወት ዑደት ቁጥጥር። | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | ንቁ የHTTP ግንኙነት ለሚፈልጉ የSoracloud አገልግሎት ክለሳዎች በአስተናጋጅ ላይ የሚሠራ የHTTP ራንታይም። | የSoracloud ራንታይም ውቅር፣ የአስተናጋጅ ኮምፒውተር አቅም ማስታወቂያዎች፣ የቅጂ ራንታይም ሁኔታ |
| [SoraNet](#soranet) | እንዲቆይ የተሰካ ይፋዊ የSoraFS ይዘትን በሦስት አስተላላፊዎች በኩል ማንበብና አንድ የመውጫ አስተላላፊ ያለው የሚከፈልበት VPN። | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [የውሂብ ተገኝነት (DA)](#data-availability-da) | የNexus መስመሮች፣ የSoraFS ገላጭ ፋይሎችና የማስረጃ ሂደቶች ለሚጠቅሷቸው ይዘቶች የምስጠራ ማሰሪያ እሴቶችና የመሰካት ፍላጎት መግለጫዎች። | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | ለገላጭ ፋይሎች፣ ለCAR ይዘቶች፣ ለተሰካ ይዘት፣ በመግቢያ በር በኩል ውሂብ ለማምጣትና ውሂብን መልሶ ማግኘት እንደሚቻል ለሚያሳዩ ማስረጃዎች የሚያገለግል፣ አድራሻው በይዘት የሚወሰን ማከማቻ። | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | SORA ለሚያስተናግዳቸው አገልግሎቶችና ይዘቶች ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት የሚሰጥ የስም አሰጣጥና የስም ፈቺ ምስክርነት። | `/v1/soradns/*`, `/soradns/*`, የስም ፈቺዎች ማውጫ ክስተቶች |
| [ይዘት ማስተናገድ](#content-hosting) | በመዝገቡ ላይ የሚከማቹና Torii የሚያቀርባቸው አነስተኛ ቋሚ ጥቅሎች። | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | የጥሪ መዝገቦች፣ ማለትም አባልነት፣ አጠቃቀምና ክፍያ። | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | በDA በኩል የሚታተሙ የተፈረሙ የቀጥታ ስርጭት ክፍሎች። | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | በአብሮገነብ የኤስክሮ መዝገቦች የሚደገፍ የመደበኛ ገንዘብና የንብረት ሒሳብ ማወራረድ በመተግበሪያ ደረጃ። የተለየ መዝገብ አይጠቀምም። | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`፣ በKotodama አብረው የተገነቡ የ`escrow_*` ተግባራት |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## የተለመዱ ሂደቶች {#common-flows}

### በተለያዩ ክፍሎች የተከፈለ የተስተናገደ መተግበሪያ {#hosted-split-application}

በርካታ የአገልግሎት ንብርብሮችን የሚያጣምር መተግበሪያ በተለምዶ ሁሉንም ክፍሎች አንድ ላይ ይጠቀማል፦

<FlowScene name="hostedApp">

1. አሳሽ በSoraDNS በኩል የተመዘገበውን ይፋዊ የአስተናጋጅ አድራሻ፣ ለምሳሌ `<app>.sora`ን ይከፍታል።
2. የተጠቃሚ በይነገጹ ቋሚ ፋይሎች የሚመጡት ታሽገው ከተሰኩበት SoraFS ነው።
3. Soracloud የ`/api/v1/search` ጥያቄን ወደ Inrou HTTP አገልግሎት ይመራል።
4. Soracloud የ`/api/auth` እና የ`/api/v1/user` ጥያቄዎችን ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት ወደሚሰጡ የIVM ጥያቄ አስተናጋጆች ይመራል።

</FlowScene>

| ዱካ | አገልግሎቱን የሚሰጠው ንብርብር | ምክንያት |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | የSoraFS ቋሚ ይዘት | እንደገና በተመሳሳይ መልኩ ሊመነጭ የሚችል የይዘት ሥርና በመግቢያ በሩ መሸጎጫ ውስጥ ማስቀመጥ |
| `/assets/*` | የSoraFS ቋሚ ይዘት | አድራሻቸው በይዘታቸው የሚወሰን ፋይሎችና የገላጭ ፋይል ማስረጃዎች |
| `/api/auth*` | Soracloud IVM | ዳግም ጥቅም ላይ ከመዋል የተጠበቀ የማንነት ማረጋገጫና የኪስ ቦርሳ ፈተና ሁኔታ |
| `/api/v1/user*` | Soracloud IVM | በአስተዳደር ውሳኔዎች የሚገዙ የሁኔታ ለውጦች |
| `/api/v1/search*` | Soracloud Inrou | የራሱ መሸጎጫ ወይም መረጃ ጠቋሚ ያለው ንቁ የHTTP አገልግሎት |

### የይዘት ህትመት {#content-publication}

በSoraFS ላይ ይዘት ሲታተም ስም ወደ ይዘቱ ከመጠቆሙ በፊት ይዘቱ መከማቸቱና ህትመቱ የመጨረሻ ውሳኔ ማግኘቱ ይረጋገጣሉ፦

<FlowScene name="sorafsPublish">

1. አታሚው ይዘቱንና ገላጭ ፋይሉን ያሽጋል።
2. አታሚው የሚከፈልበትን የመሰካት አገልግሎት ይመዘግባል፣ መዝገቡም አቅራቢዎችን ይመድባል።
3. አታሚው የይዘቱን ቁርጥራጮች ወደ ተመደቡት አቅራቢዎች ይሰቅላል።
4. እያንዳንዱ አቅራቢ ሙሉውን ይዘት ያረጋግጣል፣ ሥራውን ማጠናቀቁንም ይመዘግባል።
5. አታሚው ይዘቱን መልሶ ያነባል፣ እያንዳንዱንም የሃሽ ውጤት ይፈትሻል።

</FlowScene>

ሙሉው የአሠራር ሂደት እንደሚከተለው ነው፦

1. ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት በሚሰጥ ዘዴ ይዘቱን በማሸግ CAR፣ የቁርጥራጮች ዕቅድና የNorito ገላጭ ፋይል ያዘጋጁ።
2. የሚከፈልበትን የመሰካት አገልግሎት ይመዝግቡ። የመጨረሻ ውሳኔ ያገኘውን የአቅራቢዎች ምደባ ለተዋቀረው አውታረ መረብ ከሚያገለግል፣ በገለልተኛ መንገድ የታመነ መሆኑ ከተረጋገጠ የፍተሻ ነጥብ ጋር ያመሳክሩ።
3. ምንጫቸው የተረጋገጠላቸውን የመነሻ ቁርጥራጮች ወደ ተመደቡት አቅራቢዎች ይስቀሉ። እያንዳንዱ አቅራቢ ሙሉውን ይዘት ያረጋግጣል፣ በአብሮገነቡ ሥርዓትም የራሱን የሥራ ማጠናቀቂያ መዝገብ ያስገባል።
4. ለእያንዳንዱ የተመደበ አቅራቢ የሥራ ማጠናቀቂያ መዝገቡ የመጨረሻ ውሳኔ ማግኘቱን ያረጋግጡ። ከዚያ በጥቅሉ ውስጥ ያለውን እያንዳንዱን ፋይል መልሰው ያንብቡና የሃሽ ውጤቱንና ርዝመቱን ይፈትሹ።
5. የታለመው መገለጫ የሚጠይቀውን ማንኛውንም ተጨማሪ የDA ማስረጃ ይመዝግቡ። የተረጋገጠውን ይዘት ከSoraDNS ስም ወይም ከSoracloud ቋሚ የተጠቃሚ በይነገጽ መዳረሻ መስመር ጋር ያያይዙ።

## Aitai {#aitai}

Aitai በገበያ መድረክ አሠራር መሠረት ሒሳብ ለማወራረድ የሚያገለግል የSORA መተግበሪያ የክፍያ መስመር ነው። ገዢውና ሻጩ ከሰንሰለቱ ውጭ የሚፈጸመውን ክፍያ ሲያስተባብሩ Iroha በሰንሰለቱ ላይ ያለው ንብረት በአደራ የሚጠበቅበትን ሂደት ይቆጣጠራል። በቁጥር የሚገለጹ ንብረቶችን በአደራ ለመጠበቅ በሚዘጋጁ አዳዲስ የሥራ ሂደቶች ውል ባለቤት የሆነበትን የኤስክሮ መለያ ከመጠቀም ይልቅ አብሮገነቡን የኤስክሮ ትእዛዞች ስብስብ መጠቀም ይገባዋል።

በአብሮገነቡ ኤስክሮ ንብረቱን በአደራ የሚጠብቀው መዝገቡ ራሱ ነው። ሻጩ በ`OpenAssetEscrow` የሽያጭ ሐሳብ ያቀርባል። ገዢው በ`AcceptAssetEscrow` ሐሳቡን ይቀበላል፣ በ`MarkEscrowPaymentSent` ደግሞ ከሰንሰለቱ ውጭ ክፍያውን መላኩን ያመለክታል። ሻጩ በ`ReleaseAssetEscrow` ንብረቱን ይለቃል፣ ወይም ገዢው ክፍያውን መላኩን ከማመልከቱ በፊት ሐሳቡን ይሰርዛል። ገዢውና ሻጩ ካልተስማሙ ከሁለቱ ወገኖች ማንኛውም ክርክር ሊያነሳ ይችላል። የ`CanResolveEscrowDispute` ፈቃድ ያለው ክርክር ፈቺም የተቆለፈውን መጠን ሊከፋፍል ይችላል።

ሙሉውን የሕይወት ዑደት፣ አጠቃላይ የንብረት መቆለፊያዎች፣ ስም-አልባ escrow፣ መጠይቆች፣ ክስተቶች እና የ Rust ምሳሌዎች ለማየት [ቤተኛ የንብረት Escrow](/am/blockchain/escrow.md)ን ይመልከቱ።

| የAitai መገናኛ | ጥቅም |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`፣ `AcceptAssetEscrow`፣ `MarkEscrowPaymentSent`፣ `ReleaseAssetEscrow`፣ `CancelAssetEscrow` | ሒሳብን በXOR የማወራረድ ሂደቶችን ጨምሮ በቁጥር ለሚገለጹ ንብረቶች የሚቀርቡ ግልጽ የሽያጭ ሐሳቦች። |
| `OpenAnonymousAssetEscrow`፣ `AcceptAnonymousAssetEscrow`፣ `MarkAnonymousEscrowPaymentSent`፣ `ReleaseAnonymousAssetEscrow`፣ `CancelAnonymousAssetEscrow` | ዝርዝራቸው የተሰወረ የሽያጭ ሐሳቦች ገንዘብ ሲገባና ኤስክሮው ሲዘጋ ለሚፈጸሙ ዝውውሮች ተያያዥ የማስረጃ ፋይሎችን ይጠቀማሉ። |
| `OpenEscrowDispute`፣ `ResolveEscrowDispute`፣ `OpenAnonymousEscrowDispute`፣ `ResolveAnonymousEscrowDispute` | ክርክር ማንሳትና በፍርድ ቤት አሠራር መሠረት እልባት መስጠት። |
| `FindAssetEscrowById`፣ `FindAssetEscrowsBySeller`፣ `FindAssetEscrowsByBuyer`፣ `FindAssetEscrowsByStatus` | የመተግበሪያ ሁኔታ ገጾች፣ ሒሳብ የማመሳከር ሥራዎችና የድጋፍ መሣሪያዎች። |
| `EscrowEventFilter` | በኤስክሮ መታወቂያ፣ በሻጭ፣ በገዢ፣ በሁኔታ ወይም በክስተት ዓይነት ተለይተው የግልጽ ኤስክሮ ክስተቶች በቀጥታ እንዲደርሱ መመዝገብ። |
| Kotodama `escrow_open_offer`፣ `escrow_accept`፣ `escrow_mark_payment_sent`፣ `escrow_release`፣ `escrow_cancel`፣ `escrow_open_dispute`፣ `escrow_resolve_dispute` | በV1 የኤስክሮ ሥርዓት ጥሪዎች የሚደገፉ የKotodama ውል ጥሪዎች። |

ይፋዊውን Taira ወይም Minamoto ሲጠቀሙ ከሰንሰለቱ ውጭ ያለውን የክፍያ ሥርዓትና ማንኛውንም የድጋፍ ወይም የፍርድ ቤት የሥራ ሂደት እንደ መተግበሪያው ፖሊሲ አካል ይቁጠሩ። Iroha ንብረቱ በአደራ የሚጠበቅበትን ሁኔታ፣ የሕይወት ዑደት ክስተቶችን፣ የማስረጃ ሃሾችንና የመጨረሻውን የንብረት ዝውውር ይመዘግባል። በመደበኛ ገንዘብ ሒሳብ መወራረዱን ግን በራሱ አያረጋግጥም።

## የታለመውን ኖድ መፈተሽ {#check-a-target-node}

በዚህ ገጽ ያሉትን ምሳሌዎች ከመጠቀምዎ በፊት በሚጠቀሙበት ኖድ ላይ የመዳረሻ መስመሮቹ ቡድን መኖሩን ያረጋግጡ፦

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` መደበኛው የOpenAPI የግንኙነት ነጥብ ነው። በትክክል የትኞቹ መስመሮች እንደሚገኙ የሚወስኑት በግንባታው የተካተቱት ባህሪያትና የአውታረ መረቡ ውቅር ናቸው። ሰነዱ የአካባቢውን ይፋዊ የSoraFS CID መስመሮችና በመደበኛ አድራሻ የሚታወቁትን መስመሮች አይዘረዝርም። እነዚያን የግንኙነት ነጥቦች ከታች እንደተገለጸው በቀጥታ ይፈትሹ።

### ለንባብ ብቻ የሆኑ የመጀመሪያ ደረጃ ፍተሻዎች በTaira {#taira-read-only-smoke-checks}

ይፋዊው የTaira የግንኙነት ነጥብ ለንባብ ፍተሻዎች ይጠቅማል። ፈቃድ ያለውን መለያ የሚያስተዳድሩና የይፋዊውን የሙከራ መረብ ሁኔታ ለመቀየር ያሰቡ ካልሆነ በስተቀር ለውጥ ለሚያደርጉ ምሳሌዎች አይጠቀሙበት።

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira በOpenAPI ዱካዎች ካርታ ላይ ያልተዘረዘሩ፣ ለተሰማራው ሥርዓት ብቻ የሚያገለግሉ የመቆጣጠሪያ ንብርብር መዳረሻ መስመሮችን ሊያቀርብ ይችላል። `/openapi.json`-ን ለያዛቸው መስመሮች በራስ ሰር እንደተዘጋጀ ዝርዝር መግለጫ ይውሰዱት። ከዚያ ለተሰማራው ሥርዓት የተለዩትን መስመሮችና የአካባቢውን ይፋዊ የSoraFS መስመሮች እንደሚገኙ በሰነድ ከመግለጽዎ በፊት በቀጥታ ይፈትሹ።

## Soracloud {#soracloud}

Soracloud የSORA መተግበሪያዎች መቆጣጠሪያ ነው። የማሰማሪያ ጥቅሎችን፣ የአገልግሎት ክለሳዎችን፣ የመስመር ምርጫን፣ የደረጃ በደረጃ ስርጭት ሁኔታን፣ እንደ ዋና ምንጭ የሚያገለግሉ የውቅር ግቤቶችን፣ የተመሰጠሩ የአገልግሎት ሚስጥራዊ እሴቶችን፣ የሞዴል ምዝገባ ግቤቶችንና የራንታይም ደረሰኞችን ይከታተላል።

Soracloud ሁለት የአፈጻጸም ንብርብሮችን ይጠቀማል፦

| የአፈጻጸም ንብርብር | ራንታይም | ጥቅም |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | ማንነት ማረጋገጥ፣ የካዝና ሁኔታ፣ የተረጋገጡ የንባብ ክዋኔዎች፣ የፖስታ ሳጥን መልእክቶችን በቅደም ተከተል የሚያስተናግዱ ተግባራት፣ በአስተዳደር ውሳኔዎች የሚገዙ ለውጦች |
| `HttpService` | `Inrou` | ንቁ የHTTP API እና በመሸጎጫ ወይም በመረጃ ጠቋሚ የሚደገፉ አገልግሎቶች |

ዋናው የመረጃ ምንጭ የመቆጣጠሪያ ንብርብሩ ነው። የማሰማራት፣ የማሻሻያ፣ ወደ ቀድሞው ስሪት የመመለስ፣ የውቅር፣ የሚስጥራዊ እሴት፣ የሞዴልና የሁኔታ ትእዛዞች ጥያቄዎችን በTorii በኩል ያስገባሉ፣ የጸደቀውንም የመዝገቡን ወቅታዊ ሁኔታ ያነባሉ። CLI በአካባቢው በሚይዘው የተለየ ቅጂ ላይ አይመሠረቱም። ይፋዊ ጥያቄዎች የሚመሩት ከሚዛመዱት ቅድመ ቅጥያዎች ሁሉ ረጅሙን መሠረት በማድረግ ነው። ስለዚህ አንድ የተመዘገበ የአስተናጋጅ ስም ጥያቄዎችን በአስተናጋጅ ላይ በሚሠሩ የHTTP መስመሮችና ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት በሚሰጡ የAPI መስመሮች መካከል ሊያከፋፍል ይችላል።

Soracloud ለወኪሎች፣ ለሞዴሎች፣ ለሥልጠና ሥራዎችና ለHugging Face ኪራዮችም በመዝገቡ ላይ ግቤቶችን ይይዛል (`iroha soracloud agent`፣ `model` እና `hf`)። እነዚህ ትእዛዞች ግቤቶችን፣ የግንባታ ውጤቶችንና ኪራዮችን ያስተዳድራሉ። Soracloud የተሰቀለ ሞዴልን ወይም በኪራይ የተገኘ የHugging Face ሞዴልን ከግብዓት ውጤት ለማመንጨት አያስኬድም።

### የተከፋፈለ መተግበሪያ መነሻ መዋቅር መፍጠር {#scaffold-a-split-app}

አገልግሎቶቻቸው ለተከፋፈሉ መተግበሪያዎች የተዘጋጀው አብነት ቋሚ የተጠቃሚ በይነገጽ፣ በአስተናጋጅ ላይ የሚሠራ አንድ ንቁ API እና ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት የሚሰጥ አንድ የካዝና/API አገልግሎት ይፈጥራል፦

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` የመዳረሻ መስመሮቹን ክፍፍል፣ የንዑስ አገልግሎቶቹን ገላጭ ፋይሎች፣ በፕሮጀክቱ ማውጫ ያሉትን ስክሪፕቶች ዱካዎችና የተጠቃሚ በይነገጹ ይታተምበታል ተብሎ የሚጠበቀውን ዘዴ ያሳያል። `doctor` Torii-ን ከመጠቀምዎ በፊት በአካባቢዎ ያለውን የልቀት መስፈርቶች መግለጫ ያረጋግጣል።

### መተግበሪያ ማሰማራትና ሁኔታውን መመርመር {#deploy-and-inspect-app-state}

ለSoraFS ውሂብ ማቆያ አንድ የወደፊት ዘመን ይምረጡ፣ ልቀቱን እንደገና በሞከሩ ቁጥርም ያንኑ ይጠቀሙ። አገልግሎቶቻቸው ለተከፋፈሉ መተግበሪያዎች የተዘጋጀው አብነት የInrou አገልግሎት ስለሚይዝ በመረብ ላይ ለውጡን ከማድረግዎ በፊት የዚያው አገልግሎት ትክክለኛ የግንባታ ውጤት በተመረጡት ከመረብ ውጭ ባሉ የአቅራቢ ማከማቻዎች ውስጥ መስፈርቶቹን ማሟላቱን ያረጋግጡ፦

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

የማሰማሪያ ፖሊሲው ለሚፈልገው እያንዳንዱ የአቅራቢ ማከማቻ `--inrou-preseed-target`ን ይድገሙ። `release` ገላጭ ፋይሎቹን ይገነባል፣ ያመሳስላል፣ የመተግበሪያውን መመርመሪያ ያስኬዳል፣ የመተግበሪያውን መሠረተ ልማት የሚቀይር አንድ መደበኛ ጥያቄ ያስገባል፣ ሁኔታውን ከዋናው ምንጭ ጋር ያጣጥማል፣ እንዲሁም ለቀጥታ አገልግሎት የተጠቀሱትን መዳረሻዎች ያረጋግጣል። የInrou ግንባታ ውጤቶች ያሉት መተግበሪያ የቅድመ ጭነት ደረሰኝ ወይም በዕቅዱ ላለ እያንዳንዱ አስተናጋጅ ኮምፒውተር በ`--inrou-host-receipt` የሚተላለፍ አንድ የተፈረመ የአረጋጋጭ ደረሰኝ ያስፈልገዋል።

አስቀድሞ ለተሰማራ አገልግሎት በዚያ አገልግሎት ወሰን ውስጥ ብቻ የሚሠሩ ትእዛዞችን ይጠቀሙ፦

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### ውቅርና ሚስጥራዊ ውሂብ {#config-and-secret-material}

የ Soracloud ውቅር እና ሚስጥራዊ ግቤቶች የባለሥልጣን የማሰማራት ሁኔታ አካል ናቸው። አስፈላጊ የውቅር ወይም የሚስጥር ትስስሮች ሲጎድሉ ወይም ከንቁ ማኒፌስቶች ጋር ሳይጣጣሙ፣ ማሰማራት፣ ማሻሻል እና ወደ ቀድሞ ሁኔታ መመለስ በመዘጋት ይከሽፋሉ።

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

መገለጫዎ በትክክል የሚጠይቃቸውን የማንነት ማረጋገጫ አማራጮች ለማወቅ የCLI እገዛን ይመልከቱ፦

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou በSoracloud ጥቅም ላይ የሚውል፣ በአስተናጋጅ ላይ የሚሠራ የHTTP ራንታይም ነው። የSoracloud ራንታይም በውስጡ የተካተተበት የIroha ኖድ ተቀባይነት ያገኘውን የSoracloud ሁኔታ በአካባቢው ወደሚተገበር ዕቅድ ይቀይራል። እንዲያስተናግድ የተመደቡለትን የአገልግሎት ቅጂዎች በኮምፒውተሩ ውስጣዊ መመለሻ አድራሻ ላይ ያስነሳል፣ የቅጂዎቹን የራንታይም ሁኔታም ለዋናው ሞዴል መልሶ ያሳውቃል። ማስተናገድ በነባሪ የተሰናከለ ነው። ኦፕሬተሩ እንግዳ ምናባዊ ማሽኖቹን ማስኬድ በሚችል አስተናጋጅ ኮምፒውተር ላይ በ`[soracloud_runtime.inrou] enabled = true` ያነቃዋል።

እንደ ፍለጋ API እና በመሸጎጫ የሚደገፉ ጥያቄ አስተናጋጆች ላሉ ንቁ የHTTP በይነገጽ ለሚፈልጉ ሥራዎች Inrou ይጠቀሙ። ቅጂ ለጥያቄዎች ምላሽ ይሰጣል፣ ወደ ውጭ የመረብ ግንኙነት መክፈት ግን ስለማይችል ከሌሎች ጣቢያዎች ውሂብ መሰብሰብ አይችልም። የ`text/event-stream` ምላሽ የሚሠራው ቅጂው ጥያቄውን በሚቀበለው ኖድ ላይ ሲሠራ ብቻ ነው። በማንኛውም ኖድ በኩል መሥራት ያለበት መተግበሪያ በምትኩ በየጊዜው ጥያቄ መላክ ይኖርበታል።

### የራንታይም መስፈርቶች {#runtime-requirements}

- በኮንቴይነሩ ገላጭ ፋይል የተጠቀሰው ራንታይም `Inrou` መሆን አለበት።
- በአገልግሎቱ ገላጭ ፋይል የተጠቀሰው የአፈጻጸም ንብርብር `HttpService` መሆን አለበት።
- `HttpService + Inrou` በ`/` ላይ የተያያዘ አንድ `PersistentRootLeaseVolume` ብቻ ይፈልጋል።
- አንድ አገልግሎት እስከ 32 የውሂብ ማከማቻ ክፍሎች ማከል ይችላል። እያንዳንዱ በ`/var/lib/soracloud/volumes/<volume_name>` ላይ ይያያዛል፣ የስሙም ርዝመት ከ15 ባይት አይበልጥም።
- እያንዳንዱ የማከማቻ ክፍል የአንድ ቅጂ ነው። ቅጂዎች ዲስክ ስለማይጋሩ ለሁሉም ቅጂዎች የሚያስፈልገውን ሁኔታ ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት በሚሰጥ አገልግሎት ውስጥ ያስቀምጡ።
- አገልግሎት ከአንድ እስከ አራት ቅጂዎች አሉት፣ እያንዳንዱም ቅጂ የራሱን አስተናጋጅ ኮምፒውተር ይፈልጋል።
- ለተጨባጭ ሥራ የሚያስተናግዱ ኖዶች እንደ ተኪ ብቻ ከማገልገል ይልቅ ያላቸውን እውነተኛ የInrou አቅም ማሳወቅ ይገባቸዋል።

### የገላጭ ፋይል ቅንጫቢ {#manifest-fragment}

ከታች ያለው ምሳሌ የሁለቱን ገላጭ ፋይሎች ቅርጽ ያሳያል። ከማሰማሪያ ጥቅሉ የተወሰደ ክፍል እንጂ ሙሉው ጥቅል አይደለም። `guest_images` ቢያንስ አንድ የትእዛዝ ስብስብ ይፈልጋል። በህትመት ደረጃ የምስሉ ገላጭ ፋይል ሃሽ ውጤትና የይዘት ID እስኪሞሉ ድረስ `published_artifact` እንደ `null` ይቆያል።

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

በአፈጻጸም ጊዜ ስለ እያንዳንዱ በሊዝ ተይዞ የተያያዘ የማከማቻ ክፍል መረጃ ከማከማቻ ክፍሉ ስም በሚመነጩ የአካባቢ ተለዋዋጮች በኩል ይቀርባል፦

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet በደንበኛና በአገልግሎት መካከል መረጃ ተቀብለው የሚያስተላልፉ ኖዶች መረብ ነው። ሁለት ጥቅሞች አሉት። ይፋዊ የSoraFS ይዘትን በግል ለማንበብና የሚከፈልበት VPN ለማቅረብ ያገለግላል። ሁለቱም ተተግብረዋል፣ ግን ለአገልግሎት ዝግ ናቸው። የQUIC ማስተላለፊያ ለልቀት ብቁ እስኪሆን ድረስ ደንበኛውም አስተላላፊውም ግንኙነት ለመክፈት ፈቃደኛ አይሆኑም። ወደ ቀጥታ ግንኙነት የመመለስ መጠባበቂያ አማራጭም የለም።

### የግል ንባብ {#private-reads}

በግል ንባብ የተሰካ ይፋዊ የSoraFS አካል በመግቢያ፣ በመካከለኛና በመውጫ አስተላላፊዎች በኩል ይመጣል። የመግቢያ አስተላላፊው ማን እንደሚያነብ፣ የመውጫው ደግሞ ምን እንደሚነበብ ያያል። ሁለቱንም የሚያይ አንድም አስተላላፊ የለም። ሆኖም ሦስቱ አስተላላፊዎች በአንድ ላይ ወይም በሁለቱም ጫፎች የውሂብ ፍሰቱን ጊዜና መጠን የሚያነጻጽር ታዛቢ አንባቢውን ከይዘቱ ጋር ሊያያዙ ይችላሉ። SoraNet ከውሂብ ፍሰት ትንተና ለመከላከል ዋስትና አይሰጥም።

መዝገቡ የአሁኑን የአስተላላፊዎች ማውጫ የምስጠራ ማሰሪያ እሴት በ`soranet_directory_v1` ብጁ ግቤት ውስጥ ያስቀምጣል። ደንበኛው ማውጫውን የመጨረሻ ውሳኔ ባገኘ ብሎክ ላይ ካለው የግቤቱ ማስረጃ ጋር ያመሳክራል። ከዚያ ጠባቂዎች የሚባሉትን ጥቂት የመግቢያ አስተላላፊዎች ለ30 ቀናት ያቆያል። በነባሪ ሁለት ጠባቂዎችን ይጠቀማል።

በCLI ውስጥ ሦስት ደረጃዎች አሉ፦

| ትእዛዝ | ተግባር |
| --- | --- |
| `iroha app sorafs private-read evidence` | ማውጫውንና የመጨረሻ ውሳኔ የማግኘቱን ማስረጃ መሰብሰብ |
| `iroha app sorafs private-read update` | ማስረጃውን ማረጋገጥና የአካባቢውን የማውጫ ማህደር ማዘመን |
| `iroha app sorafs private-read fetch` | በአስተላላፊዎቹ በኩል አንድ አካል ማንበብ |

`fetch` የታመነውን የገላጭ ፋይል ሃሽ ውጤትና የቁርጥራጮች ዕቅድ ይቀበላል። ለገላጭ ፋይሉና ለእያንዳንዱ የቁርጥራጮች ቡድን አዲስ የግንኙነት ዑደት ይጠቀማል። ከእያንዳንዱ አስተላላፊ ጋር ማንነት የሚረጋገጥበት ድብልቅ የግንኙነት ማስጀመሪያ ልውውጥ ያደርጋል፣ የሚመለሱለትንም ባይቶች ያረጋግጣል። የአንድ አካል መጠን እስከ 64 MiB ሊደርስ ይችላል። የRust መተግበሪያዎች የ`sorafs_orchestrator` ኮድ ጥቅልን መጠቀም ይችላሉ።

ከCLI ወይም ከSDK ወደ SoraFS መግቢያ በር የሚደረጉ ቀጥተኛ ጥሪዎች መረቡን ከመድረሳቸው በፊት የ`soranet-strict` እና የ`upload-pq-only` ፖሊሲዎችን ውድቅ ያደርጋሉ። `RoutePlan` እጩ አስተላላፊዎችን ብቻ ይለያል።

### የሚከፈልበት VPN {#paid-vpn}

የሚከፈልበት VPN የደንበኛውን IP ፍሰት በአንድ አስተላላፊ በኩል ወደ ይፋዊው ኢንተርኔት ያስተላልፋል። ያ አስተላላፊ መውጫው ነው። ኦፕሬተሩ ሁሉንም መዳረሻዎች ያያል፣ ከደንበኛው የመረብ አድራሻና ከክፍያው ጋርም ሊያያዛቸው ይችላል። ስለዚህ VPN ፍሰቱን የሚሰውረው ከመውጫው በፊት ካሉት መረቦች ብቻ ነው።

1. ደንበኛው ይፋዊ ውሎቹን በ`GET /v1/vpn/profile` ያነባል፣ በ`POST /v1/vpn/quotes` ዋጋ ይጠይቃል።
2. ከፋዩ ለኪራዩ የሚውለውን XOR በ`OpenVpnLeaseEscrow` ይቆልፋል።
3. `POST /v1/vpn/sessions` ለአስተላላፊው የሚቀርብ ትኬት ይመልሳል።
4. ደንበኛው ለተጠቀመው አገልግሎት የክፍያ ማስረጃ ሰነዶችን ይፈርማል።
5. ኦፕሬተሩ ጥቅም ላይ የዋለውን መጠን ለመሰብሰብና ቀሪውን ለመመለስ `SettleVpnLease`ን ያስገባል። ኦፕሬተሩ በተሰጠው የእፎይታ ጊዜ (በነባሪ 15 ደቂቃዎች) ውስጥ ሒሳብ ካላወራረደ ማንም ሰው `RefundExpiredVpnLease`ን አስገብቶ ሙሉ የአገልግሎት ክፍያውን ለከፋዩ መመለስ ይችላል።

መዝገቡ ማን ለየትኛው ኦፕሬተር መቼና ምን ያህል እንደከፈለ፣ ጠቅላላ የባይት ብዛትንና የአገልግሎት ጊዜን ያሳያል። የራስዎን የአረጋጋጮች መረብ ስለሚጠብቀው VPN [ምናባዊ የግል አውታረ መረቦችን](/am/guide/security/vpn.md) ይመልከቱ።

### የአስተላላፊ ማበረታቻዎች አረጋጋጮች ዝርዝር {#relay-incentive-verifier-roster}

ለአስተላላፊው የማበረታቻ ውሂብ ሲገባ ማረጋገጥ ካልተቻለ ጥያቄው ውድቅ ይሆናል። የ`incentives.enable` እሴት እውነት ሲሆን `incentives.trusted_verifier_ids` ቢያንስ አንድ መደበኛ የመለያ ID መያዝ አለበት። ማበረታቻዎች በተሰናከሉበት ጊዜም ቢሆን የአባላት ዝርዝሩ ከ64 ግቤቶች መብለጥ የለበትም። ራንታይሙ ዝርዝሩን ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ቅደም ተከተል በሚኖረው ስብስብ ውስጥ ያከማቻል። አስተላላፊው ሥራ ሲጀምር የአባላት ዝርዝሩ አወቃቀር ትክክል ካልሆነ ውድቅ ያደርገዋል።

እያንዳንዱ `RelayBandwidthProofV1` ለፍሬሙ መጠንና ለማህደረ ትውስታ ምደባ በተወሰነ ቋሚ ገደብ ውስጥ ከኮድ ይፈታል። በዚህ ሂደት መላው ፍሬም መነበብ አለበት። አስተላላፊው የአፈጻጸም መለኪያዎችን የሚደምርበትን ክፍል ከመቆለፉ ወይም ከመቀየሩ በፊት ማስረጃውን የሚያረጋግጠው መለያ በውቅሩ በተወሰነው የአባላት ዝርዝር ውስጥ መገኘትና `RelayBandwidthProofV1::verify_signature()` መሳካት አለበት። ስለዚህ ያልታመነ ፈራሚ፣ ፊርማው ልክ ያልሆነ ማስረጃ ወይም ሆን ተብሎ የተቀየረ ማስረጃ በልኬቱ ውስጥ አይካተትም፣ የማበረታቻውንም የአንድ ጊዜ ሁኔታ ቅጂ ሊያመነጭ አይችልም።

## የውሂብ ተገኝነት (DA) {#data-availability-da}

DA በመዝገቡ ወቅታዊ ሁኔታ ውስጥ በቀጥታ ለማስቀመጥ እጅግ ትልቅ ለሆኑ፣ ከፍተኛ የግላዊነት ጥበቃ ለሚፈልጉ ወይም በአንድ አገልግሎት ልዩ ፍላጎቶች ብቻ ለተወሰኑ ይዘቶች የተደራሽነት ማስረጃ የሚያቀርብ ንብርብር ነው። አረጋጋጮች፣ መግቢያ በሮችና ደንበኞች የትኞቹ ባይቶች እንደሚቀርቡና የትኛው ፖሊሲ ተፈጻሚ እንደሚሆን እንዲስማሙ ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት በሚሰጥ ዘዴ የተገኙ የምስጠራ ማሰሪያ እሴቶችንና ውሂቡን መልሶ የማቅረብ ግዴታዎችን ይመዘግባል።

DA የKura ወይም የSoraFS ምትክ አይደለም፦

- Kura የመጨረሻ ውሳኔ ያገኙትን ብሎኮች ዥረትና የስምምነት ሂደቱን ወደነበረበት ለመመለስ የሚያስፈልገውን ውሂብ ያከማቻል።
- SoraFS አድራሻቸው በይዘታቸው የሚወሰን ባይቶችን፣ የCAR ይዘቶችንና ገላጭ ፋይሎችን ያከማቻል፣ ለጠያቂዎችም ያቀርባል።
- DA እነዚያን ባይቶች በጊዜ ሰሌዳ ለማስያዝ፣ ኦዲት ለማድረግና ከመዝገቡ ሁኔታ ጋር መልሶ ለማያያዝ የሚያስችሉ የምስጠራ ማሰሪያ እሴቶችን፣ የማስረጃ ፖሊሲዎችን፣ ለማስረጃ እሴቶቹን የሚገልጡ ውሂቦችንና የመሰካት ፍላጎት መግለጫዎችን ይመዘግባል።

አንድ መተግበሪያ ወይም የNexus መስመር ከሰንሰለቱ ውጭ ያለ ውሂብ ወደፊትም መልሶ ማግኘት እንደሚቻል በመዝገቡ ላይ የሚታይ ዋስትና ሲያስፈልገው DA ይጠቀሙ። የተለመዱ ምሳሌዎች ሒሳብ ለማወራረድ የሚያገለግሉ የመስመር ይዘት የምስጠራ ማሰሪያ እሴቶች፣ ለታተመ ይዘት የሚዘጋጁ የSoraFS መሰካት ፍላጎት መግለጫዎች፣ በኋላ ለማረጋገጥ መቆየት ያለባቸው የማስረጃ ጥቅሎችና በሙሉ ይዘታቸው ፈንታ የሃሽ ውጤታቸው ብቻ ይፋ መሆን ያለበት የመተግበሪያ ግንባታ ውጤቶች ናቸው።

### የሕይወት ዑደት {#lifecycle}

| ደረጃ | የሚከናወነው |
| --- | --- |
| የፍላጎት መግለጫ | አምራቹ መስመር፣ ዘመንና ተራ ቁጥር የሚጠቅስ የውሂብ ማስገቢያ ጥያቄ ይፈርማል። ኖዱ አምራቹ እንዲያጸድቅለት የሚጠይቀውን ትክክለኛ የመሰካት ወሰን የያዘ የተፈረመ ደረሰኝ ይመልሳል። |
| የምስጠራ ማሰሪያ እሴት | አምራቹ በዚያ ወሰን ላይ ይፈርማል። ከዚያ ብሎክ የምስጠራ ማሰሪያ እሴት መዝገብና የመሰካት ፍላጎት መግለጫ ያካትታል፣ እያንዳንዱም አረጋጋጭ ሁለቱንም ይፈትሻል። |
| ማከማቻ | የSoraFS አቅራቢዎች ይዘቱን ያከማቻሉ፣ የየራሳቸውንም የሥራ ማጠናቀቂያ መዝገቦች ያስገባሉ። |
| የንባብ ጥያቄ | ደንበኞች የመሰካት ፍላጎት መግለጫዎችን በ`FindDaPinIntentByTicket`፣ `FindDaPinIntentByManifest`፣ `FindDaPinIntentByAlias` ወይም `FindDaPinIntentByLaneEpochSequence` ይፈልጋሉ። |

አውታረ መረቡ በየመስመሩ ይዘት ማተም የሚችሉ መለያዎችንና ማተም የሚችሉባቸውን ዘመናት የሚዘረዝረውን `iroha:da_ingest_admission_policy_v1` ብጁ ግቤት እስኪወስን ድረስ DA ውሂብ አይቀበልም። ግቤቱን የሚወስነው `CanSetParameters` ያለው መለያ ነው። አብረው ከሚመጡት የአውታረ መረብ አብነቶች አንዳቸውም አይወስኑትም። የ[Taikai](#taikai) ዥረት ግን ለመግቢያው ራሱ ስለሚከፍል ይህ ገደብ አይመለከተውም።

በDA የሚደገፍ የተለመደ የህትመት ሂደት እንዲህ ይከናወናል፦

1. ይዘቱን፣ ለምሳሌ የSoraFS CAR ፋይልን ወይም የNexus መስመር ይዘትን፣ ከWSV ውጭ ይገንቡ ወይም ይቀበሉ።
2. በ`iroha app da submit` ወይም በ`POST /v1/da/ingest` ይላኩት። የመጀመሪያው ጥያቄ ሁኔታው `pending_pin_authorization` የሆነ ደረሰኝ ይመልሳል።
3. ደረሰኙን ይፈትሹ፣ በተመለሰልዎት የመሰካት ወሰን ላይ ይፈርሙ፣ ያንኑ ጥያቄም ከፊርማው ጋር እንደገና ይላኩ። `iroha app da submit` ሁለቱንም ጥያቄዎች ይፈጽማል።
4. የምስጠራ ማሰሪያ እሴቱንና የመሰካት ፍላጎት መግለጫውን የሚያካትት ብሎክ ይጠብቁ።
5. በይዘቱ ላይ የተመሠረተ ተለዋጭ ስም፣ የሒሳብ ማወራረጃ ማስረጃ ወይም የመግቢያ በር መዳረሻ መስመር ወደ ሥራ ከማስገባትዎ በፊት ለተፈጠረው የመሰካት ፍላጎት መግለጫ ወይም የምስጠራ ማሰሪያ እሴት የንባብ ጥያቄ ያቅርቡ።

### የስልተ ቀመር ሞዴል {#algorithmic-model}

DA ይዘትን ወደ ምስጠራ ማሰሪያ እሴት ይቀይራል። እሴቱ የተፈረመ፣ ዳግም ጥቅም ላይ ከመዋል የተጠበቀና በብሎክ የሚፈለግበት ጠቋሚ ያለው ነው። ዋና ዋናዎቹ ስልተ ቀመሮች ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት ስለሚሰጡ አረጋጋጮችና መግቢያ በሮች ከተመሳሳይ ባይቶች ተመሳሳይ የሃሽ ውጤቶችን እንደገና ማስላት ይችላሉ።

1. **የገባውን ይዘት ወደ መደበኛው ቅርጽ ይቀይሩ።** Torii የአውታረ መረቡን ID፣ `(lane_id, epoch, sequence)`፣ የይዘቱን ባይቶች፣ የማመቂያ ሜታዳታ፣ የቁርጥራጭ መጠን፣ የጠፋ ውሂብ መልሶ መገንቢያ መገለጫ፣ ውሂብን የማቆየት ፖሊሲ፣ የባለቤቱን መለያና የአስገቢውን ፊርማ የያዘ የውሂብ ማስገቢያ ጥያቄ ይቀበላል። ሲጠየቅ ኖዱ በgzip፣ deflate ወይም Zstandard የታመቀ ይዘትን ይፈታል፣ ከዚያም በመደበኛው ቅርጽ የባይቶቹ ብዛት ከ`total_size` ጋር እኩል መሆኑን ያረጋግጣል። የይዘቱ መጠን ከ64 MiB አይበልጥም።
2. **የመስመርና የቁርጥራጭ ግቤቶችን ያረጋግጡ።** መስመሩ በNexus መስመሮች ካታሎግ ውስጥ መኖር አለበት። `chunk_size` ከ1 KiB እስከ 2 MiB ባለው ክልል ውስጥ ሁለትን በራሱ በተደጋጋሚ በማባዛት የሚገኝ ቁጥር መሆን አለበት። ይዘቱ ቢበዛ 1,024 የመነሻ ቁርጥራጮች ሊኖሩት ይችላሉ። የጠፋ ውሂብ መልሶ መገንቢያ መገለጫው ከ1 እስከ 64 የውሂብ ክፋዮች፣ ከ2 እስከ 64 የፓሪቲ ክፋዮችና ቢበዛ 64 የረድፍ ፓሪቲ ሰቆች አሉት። ሁሉም መስመሮች የ`sorafs_por_blake3` ማስረጃ ዘዴን ይጠቀማሉ። ይህ በBLAKE3 የቁርጥራጮች ዛፍ ላይ ተመሥርቶ ውሂቡን መልሶ ማግኘት እንደሚቻል የሚያሳይ ማስረጃ ነው።
3. **የአውታረ መረቡን ፖሊሲ ተግባራዊ ያድርጉ።** ኖዱ ለሁለትዮሽ ውሂብ ጥቅሉ ምድብ በውቅሩ የተወሰኑትን ዝቅተኛ የቅጂ ብዛትና ውሂብን የማቆያ ጊዜ ያስከብራል። ይፋዊ ሜታዳታ ሳይመሰጠር መቆየት አለበት። ለአስተዳደር ብቻ የሚያገለግል ሜታዳታ ግን በገላጭ ፋይሉ ውስጥ ከመጻፉ በፊት በኖዱ ውቅር ለአስተዳደር ሜታዳታ በተመደበው ቁልፍ ይመሰጠራል።
4. **ይዘቱን ቆራርጠው የምስጠራ ማሰሪያ እሴቶችን ያስሉ።** መደበኛው ይዘት ከ`chunk_size` በሚመነጭ ቋሚ የመጠን መገለጫ መሠረት ይቆራረጣል። Torii የይዘቱን የሃሽ ውጤት፣ ውሂቡን መልሶ ማግኘት እንደሚቻል የሚያሳየውን የማስረጃ ዛፍ ሥርና የእያንዳንዱን ቁርጥራጭ የምስጠራ ማሰሪያ እሴት ያሰላል። የውሂብ ቁርጥራጮቹ ከየራሳቸው ባይቶች የተሰሉ የBLAKE3 የምስጠራ ማሰሪያ እሴቶችን ይይዛሉ።
5. **የጠፋ ውሂብ መልሶ መገንቢያ ኮድ የምስጠራ ማሰሪያ እሴቶችን ያክሉ።** ቁርጥራጮቹ በየሰቁ ብዛታቸው `data_shards` እንዲሆን ይመደባሉ። ፓሪቲ ለማስላት በመጨረሻው ሰቅ ውስጥ የጎደሉት ሕዋሶች በዜሮ ይሞላሉ። የRS(16) ፓሪቲ ለየረድፉና ለጠቅላላው ውሂብ የፓሪቲ ክፋዮችን ይፈጥራል። አማራጭ የሆነው `row_parity_stripes` በማትሪክሱ ውስጥ በየዓምዱ ለሚገኙ ሰቆች ፓሪቲ ይጨምራል። የፓሪቲ ክፋዮቹ የምስጠራ ማሰሪያ እሴቶች ዝቅተኛው ባይት በሚቀድምበት ቅርጸት ከተጻፉ የ`u16` ምልክቶች የተሰሉ የBLAKE3 ሃሽ ውጤቶች ናቸው።
6. **ገላጭ ፋይሉን ይገንቡ።** `DaManifestV1` መስመሩን፣ ዘመኑን፣ የሁለትዮሽ ውሂብ ጥቅሉን ምድብ፣ ኮዴኩን፣ የይዘቱን የሃሽ ውጤት፣ የቁርጥራጮቹን ዛፍ ሥር፣ የቁርጥራጭ መጠንን፣ የጠፋ ውሂብ መልሶ መገንቢያ መገለጫውን፣ ውሂብን የማቆየት ፖሊሲውን፣ የኪራይ ግምቱን፣ የቁርጥራጮቹን የምስጠራ ማሰሪያ እሴቶች፣ ካለ የIPA የምስጠራ ማሰሪያ እሴትን፣ ሜታዳታውንና የወጣበትን ጊዜ ይመዘግባል። ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ የማከማቻ ትኬት ይገኛል። ኖዱ መጀመሪያ የትኬት መስኩ ባዶ የሆነውን የገላጭ ፋይል አብነት ሃሽ ያሰላል፣ ከዚያም ያንን ልዩ አሻራ እንደ የመጨረሻው `storage_ticket` በመስኩ ውስጥ ይጽፋል።
7. **የድግግሞሽ ግጭቶችን ውድቅ ያድርጉ።** የድግግሞሽ መለያ ቁልፉ `(lane_id, epoch, sequence, manifest_fingerprint)` ነው። ተመሳሳይ ልዩ አሻራ ያለው ጥያቄ ቢደገምም ተጨማሪ ለውጥ አያመጣም። የቆየ ተራ ቁጥር ወይም ከሌላ አሻራ ጋር የቀረበ ተመሳሳይ ተራ ቁጥር ውድቅ ይሆናል።
8. **የተፈረሙ ውጤቶችን ያውጡ።** Torii የPDP የምስጠራ ማሰሪያ እሴት ያሰላል፣ `DaIngestReceipt`ንም ይፈርማል። አምራቹ በመሰካት ወሰኑ ላይ ከፈረመ በኋላ Torii የ`DaCommitmentRecord` መዝገብና የመሰካት ፍላጎት መግለጫ ይገነባል፣ ሁለቱንም በብሎክ እንዲካተቱ ወረፋ ያስገባል። የደረሰኝ ጠቋሚው ለእያንዳንዱ `(lane_id, epoch)` ወደኋላ ሳይመለስ ወደፊት ይራመዳል።

ብሎኮች የሚይዙት የምስጠራ ማሰሪያ እሴቶች መዝገቦችን ነው። እያንዳንዱ መዝገብ የሚከተሉትን አንድ ላይ ያስራል፦

- መስመር፣ ዘመንና ተራ ቁጥር
- ጠሪው የሰጠው የሁለትዮሽ ውሂብ ጥቅል ID እና የመደበኛው ገላጭ ፋይል ሃሽ
- የመስመሩ የማስረጃ ዘዴ
- የቁርጥራጮቹ ዛፍ ሥር
- ካለ የPDP ወይም የማስረጃ ሃሽ ውጤት
- ውሂብን የማቆያ ምድብና የማከማቻ ትኬት
- የTorii DA የቅበላ ማረጋገጫ ፊርማ

የDA መዝገቦች በብሎኩ ውስጥ ከመካተታቸው በፊት ብሎኩን የማቀናጀት ሂደት የጥቅሉን ትክክለኛነት ያረጋግጣል፦

- `(lane_id, epoch, sequence)` በጥቅሉ ውስጥ መደገም የለበትም።
- የገላጭ ፋይሎች ሃሾችና የማከማቻ ትኬቶች ዜሮ መሆን የለባቸውም፣ በጥቅሉ ውስጥም መደጋገም የለባቸውም።
- የምስጠራ ማሰሪያ እሴቱ የማስረጃ ዘዴ በውቅሩ ከተወሰነው የመስመር ፖሊሲ ጋር መዛመድ አለበት።
- መዝገቦቹ በመደበኛው ቅደም ተከተል መቀመጥ አለባቸው።
- የመሰካት ፍላጎት መግለጫዎች በመስመር፣ በገላጭ ፋይል ሃሽ፣ በማከማቻ ትኬት፣ በባለቤት መለያና በተለዋጭ ስሞች ግጭት ደንቦች መሠረት ወደ መደበኛው ቅርጽ ይቀየራሉ፣ ይደረደራሉ፣ ይጣራሉ።

የብሎኩ ራስጌ ለDA ማስረጃ ፖሊሲዎች፣ ለምስጠራ ማሰሪያ እሴቶችና ለመሰካት ፍላጎት መግለጫዎች የተሰሉ ሃሾችን ያከማቻል። የምስጠራ ማሰሪያ እሴቶቹ ሃሽ ስሪትን፣ የመዝገቦችን ብዛትና የMerkle ሥርን ይሸፍናል። ቅጠሎቹ በመደበኛው የNorito ቅርጽ በኮድ የተቀመጡ የ`DaCommitmentRecord` እሴቶች ሃሾች ናቸው። ወላጅ ኖዶች የግራና የቀኝ ልጆቻቸውን ሃሽ በሌላ የጎራ መለያ ምልክት ያሰላሉ። ጥንድ ያላገኘ ቅጠል ሳይቀየር ወደ ቀጣዩ ንብርብር ይወጣል።

### ማስረጃዎችን ማረጋገጥ {#proof-verification}

`/v1/da/commitments/prove` በብሎክ ውስጥ ላለ አንድ የምስጠራ ማሰሪያ እሴት ማስረጃ ሊያመነጭ ይችላል። ማስረጃው የምስጠራ ማሰሪያ እሴቱን፣ የብሎኩን ከፍታ፣ በጥቅሉ ውስጥ ያለውን ጠቋሚ ቁጥር፣ የጥቅሉን ሃሽ፣ የጥቅሉን ርዝመት፣ የMerkle ሥርንና የተጓዳኝ ኖዶችን መንገድ ይይዛል። በማረጋገጥ ሂደቱ የሚከተሉት ይፈተሻሉ፦

1. በማስረጃው ያለው የጥቅል ሃሽ በብሎኩ ራስጌ ካለው የDA የምስጠራ ማሰሪያ እሴቶች ሃሽ ጋር ይዛመዳል።
2. በማስረጃው ያለው የብሎክ ከፍታ በተጠቀሰው የብሎክ ራስጌ ካለው ከፍታ ጋር ይዛመዳል።
3. ጠቋሚ ቁጥሩ በተፈቀደው ክልል ውስጥ ነው፣ በየደረጃው አንድ ወላጅ የሚጋሩ ተጓዳኝ ኖዶች መንገድም ይህ ጠቋሚ ቁጥርና የጥቅሉ ርዝመት የሚጠይቁትን ቅርጽ ይዟል።
4. የማስረጃ ፖሊሲዎቹ በብሎኩ ራስጌ ካለው ሃሽ ጋር ይዛመዳሉ፣ የመስመሩም ፖሊሲ የምስጠራ ማሰሪያ እሴቱን ይቀበላል።
5. ከምስጠራ ማሰሪያ እሴቱ ቅጠል ጀምሮ በተጓዳኝ ኖዶች መንገድ ላይ እሴቶቹን በየደረጃው በማጣመር የቀረበውን ሥር መልሶ መገንባት ይቻላል።
6. ስሪቱ፣ የጥቅሉ ርዝመትና ሥሩ በአንድ ላይ ሲሰሉ የሚገኘው ሃሽ በብሎኩ ራስጌ ካለው የDA የምስጠራ ማሰሪያ እሴቶች ሃሽ ጋር አንድ ነው።

ይህ የተወሰነ የተደራሽነት ምስጠራ ማሰሪያ እሴት በተወሰነ ብሎክ ይዘት ውስጥ መካተቱን ያስረዳል። ሁሉም ቅጂዎች ከመረብ ጋር እንደተገናኙ ግን አያስረዳም። ውሂቡን አሁን መልሶ ማግኘት ይቻል እንደሆነ ከSoraFS አቅራቢዎች ውሂቡን በማምጣትና መልሶ የማግኘት ማስረጃዎችን በመፈተሽ ለብቻው ይረጋገጣል።

### ከስምምነት ሂደቱ ጋር ያለው ግንኙነት {#consensus-interaction}

የስምምነት ሂደቱ ለብሎኮች የራሱ የውሂብ ተገኝነት ደንብ አለው። ይህም በዚህ ገጽ ካሉት የDA መዝገቦች የተለየ ነው። አረጋጋጭ ለብሎክ ድምፅ የሚሰጠው ሙሉውን የብሎክ አካል ከያዘ በኋላ ብቻ ነው። በምስክር ወረቀቱ ላይ የፈረሙት ኖዶች የብሎኩን አካል ላላገኘው ለማንኛውም ኖድ ያቀርባሉ። ይህን የሚያሰናክል ቅንብር የለም። [የውሂብ ተገኝነትና ይዘትን መልሶ ማግኘት](/am/blockchain/consensus.md#data-availability-and-payload-recovery) የሚለውን ይመልከቱ።

### ለኦፕሬተሮች የሚሆኑ ማስታወሻዎች {#operator-notes}

የመዳረሻ መስመሮችን ለማወቅ ከኖዱ የOpenAPI ሰነድ ይጀምሩ፦

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

የDA የንባብ ጥያቄዎችን ወቅታዊ ስሞች ለማወቅ [የንባብ ጥያቄዎች](/am/reference/queries.md#nexus-data-availability-and-packages) ማጣቀሻን ይመልከቱ። በመተግበሪያ ደረጃ በ`[nexus.da]` ሥር የሚወሰኑትን የውሂብ ማስገቢያ፣ ናሙና የመውሰድ፣ የኦዲትና መልሶ የማግኘት ገደቦች እንዲሁም በአካባቢው ያሉትን የSumeragi ብሎክና ወረፋ ገደቦች ለማወቅ [የአቻ ውቅር አብነት](/am/reference/peer-config/) ይመልከቱ።

## SoraFS {#sorafs}

SoraFS አድራሻ በይዘት የሚወሰንበት፣ ያልተማከለ የማከማቻ ሥርዓት ነው። ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት በሚሰጥ ዘዴ ባይቶችን በቁርጥራጮች፣ በCAR ማኅደሮችና በNorito ገላጭ ፋይሎች ያሽጋል። ገላጭ ፋይሎቹ የይዘት ሥሮችን፣ የመቆራረጫ መገለጫዎችን፣ የመሰካት ፖሊሲዎችንና የአስተዳደር ምስክርነቶችን አንድ ላይ ያስራሉ። የማከማቻ አቅራቢዎች አቅማቸውንና የትኛው ይዘት እንደሚገኝ ያሳውቃሉ። መግቢያ በሮች ደግሞ ይዘትን ከማቅረባቸው በፊት ገላጭ ፋይሎችንና የቁርጥራጮችን የምስጠራ ማሰሪያ እሴቶች ያረጋግጣሉ።

SoraFS በተለምዶ ለመተግበሪያዎች ቋሚ ፋይሎች፣ ለሰነዶች ግንባታ ውጤቶች፣ ለዞን ጥቅሎች፣ ለሞዴል ወይም ለግንባታ ውጤት ማጣቀሻዎችና ለአስተዳደር ማስረጃ ጥቅሎች ያገለግላል። የIroha ውሂብ ሞዴል የSoraFS መግቢያ በር ክስተቶችንና የአቅራቢውን ባለቤት ለመለየት የሚያገለግል የ[`FindSorafsProviderOwner`](/am/reference/queries.md#nexus-data-availability-and-packages) የንባብ ጥያቄ ያቀርባል።

### የTaira የሙከራ መረብ መገለጫ {#taira-testnet-profile}

Taira መደበኛው ይፋዊ የSoraFS የሙከራ መረብ ነው። በምንጭ ኮድ ማከማቻው የተመዘገበው የአረጋጋጭ መገለጫው ሰንሰለት `fc56984b-2be7-431d-840e-21514d1883f0` እና የሰንሰለት መለያ ቁጥር `369`ን ይጠቀማል። `NetworkId` ከተፈረመው ጀነሲስ ስለሚመነጭ Taira ወደ መነሻ ሁኔታው ሲመለስ የሰንሰለቱ ስያሜ ሳይቀየር መታወቂያው ሊቀየር ይችላል። ከሰንሰለቱ UUID ፈጽሞ አያመንጩት። የግንኙነት ነጥቡ የሚያቀርበውን እሴት ያንብቡ፦

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

ምንም ነገር ከመፈረምዎ በፊት ከታመነ የማሰማሪያ መገለጫ ካገኙት እሴት ጋር ያነጻጽሩት። በTaira ላይ ተፈጻሚ የሆኑት የSoraFS ቅንብሮች እነዚህ ናቸው፦

- የመግቢያ በሩ መሠረታዊ URL፦ `https://taira.sora.org`
- የመሰካት አገልግሎት የTorii URL፦ ከ`https://taira-validator-1.sora.org` እስከ `https://taira-validator-4.sora.org`
- በፍለጋ ይፋ የሚደረጉ ችሎታዎች፦ `torii_gateway`፣ `chunk_range_fetch` እና `potr_mldsa`
- የተነጠለ የይዘት መነሻ አድራሻ፦ `https://{cid}.sorafs.taira.sora.org/{path}`
- ይፋዊ የመሰካት ፖሊሲ፦ ፈቃድ አይጠይቅም፣ የአገልግሎት ክፍያ ግን ያስፈልጋል። ቅንብሩም `require_council_signatures = false` ነው

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

ሦስቱ የላይኛው ደረጃ የመግቢያ በር እሴቶችና የ`[sorafs.repair]` እና `[sorafs.gc]` ሰንጠረዦች በውርስ የተገኙ ነባሪዎች ናቸው። በዚህ ቅንጫቢ ያሉት ሌሎች እሴቶች ሁሉ በምንጭ ኮድ ማከማቻው በተመዘገበው የTaira መገለጫ ውስጥ በግልጽ ተቀምጠዋል። አገልግሎት የሚያገኝ እያንዳንዱ ጥያቄ የገላጭ ፋይል መልእክት መያዣ መያዝ፣ የአቅራቢውን የቅበላ መስፈርት ማሟላትና ይፋ የተደረገ ችሎታ መጠቀም አለበት።

የ Taira አረጋጋጮች አብሮገነብ SoraFS ማከማቻ፣ ጥገና እና የቆሻሻ ማሰባሰብ አገልግሎት ተሰናክሏል። የተዋቀረው አቅማቸው የአረጋጋጩ የዲስክ በጀት ፍተሻ አካል ሆኖ ይቀራል፤ ይህ ግን አረጋጋጩ የማከማቻ አቅራቢ ነው ማለት አይደለም። ከሙከራ በፊት የአሁኑን የተዋቀረ ጌትዌይ እና የማጣበቂያ መዳረሻዎችን ለማንበብ `GET /v1/sorafs/storage/peers?limit=4`ን ይጠቀሙ።

የTaira የውሂብ መዋቅር መግለጫ ውቅር ለCID አስተናጋጅ ስም ቅጥያ `live` እና `taira` የሚባሉትን ሁለቱንም ቁልፎች ይቀበላል። መነሻ አድራሻቸው ከTaira ጋር መያያዙ በግልጽ እንዲታይ የይፋዊው የሙከራ መረብ ገላጭ ፋይሎች፣ የመነሻ አድራሻ ፍተሻዎችና የአሳሽ ሙከራዎች `sorafs.taira.sora.org`ን ሊጠቀሙ ይገባል። የ`live` ቁልፍ ተቀባይነት ማግኘቱን የሙከራ መረብ ይዘት የተጨባጭ ሥራ አካባቢን በሚመስል የመነሻ አድራሻ ሥር እንዲታተም እንደተሰጠ ምክር አይቁጠሩት። ሌሎች የተሰማሩ ሥርዓቶች የራሳቸውን የመረብ መታወቂያ፣ የአስተዳደር ቁልፎች፣ የመሰካት ግንኙነት ነጥቦችና የአቅምና የጥገና ፖሊሲ መጠቀም አለባቸው።

### ለCID እና ለድረ ገጾች የሚያገለግሉ ይፋዊ የአካባቢ መግቢያ በሮች {#public-local-cid-and-site-gateways}

አማራጭ የሆነው የመተግበሪያ API በግንባታው ባይካተትም SoraFS የነቃበት እያንዳንዱ የTorii ኖድ ማንነት ሳይገልጹ የሚጠቀሙባቸውን እነዚህን ይፋዊ የመዳረሻ መስመሮች ያያይዛል፦

| ዘዴና የግንኙነት ነጥብ | ዓላማ |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | በመደበኛው የጥያቄ አስተናጋጅ ስም የተመረጠውን ገላጭ ፋይል መመለስ |
| `GET /v1/sorafs/cid/{cid}` | ለአንድ CID መጠናቸው የተገደበ የአካባቢውን ገላጭ ፋይል ሜታዳታና የፋይል ግቤቶች መመለስ |
| `GET /sorafs/cid/{cid}` | አድራሻው በይዘቱ ለሚወሰን አንድ የአካባቢ ድረ ጣቢያ ዋናውን ሰነድ ማቅረብ |
| `GET /sorafs/cid/{cid}/{*path}` | በዚያ CID ሥር ወጥ ቅርጽ የያዘ አንድ ዱካ ወይም መጠኑ የተገደበ አንድ የባይት ክልል ማቅረብ |

እነዚህ መስመሮች `x-sorafs-stream-token`ንም ሆነ `x-sorafs-token-id`ን ፈጽሞ አይቀበሉም። ከሁለቱ ራስጌዎች አንዱ ከተገኘ ጥያቄው ልክ አይደለም። ማንም ሰው ይዘቱን ማንበብ እንዲችል የሚፈቅደው ኖዱ እንደ ዋና ምንጭ በሚጠቀምበት የአካባቢ ማከማቻ ውስጥ አስቀድሞ የሚገኘው መደበኛ ገላጭ ፋይል ነው። ይዘቱ በመሸጎጫው ውስጥ አለመገኘቱ ከሩቅ አቅራቢ አምጥቶ መሸጎጫውን ለመሙላት ፈቃድ አይሰጥም። ጥበቃ ያላቸው የአቅራቢው CAR እና የቁርጥራጭ መስመሮች አሁንም ማንነት ማረጋገጥ የሚጠይቁ የተለዩ የፕሮቶኮል በይነገጾች ናቸው።

Torii ባይቶችን ከማንበቡ በፊት የአካባቢው ገላጭ ፋይል በመደበኛው ቅርጽ በኮድ መቀመጡንና የትርጉም ገደቦቹን ማሟላቱን ያረጋግጣል። የሃሽ ውጤቱንና የሥሩን CID ደግሞ ይፈትሻል። ከዚያ የአካባቢው አቅራቢ ማንነት ከዋናው ምንጭ መረጋገጡንና በአስተዳደሩ ተቀባይነት ማግኘቱን ይጠይቃል። ለገላጭ ፋይሉ፣ ለCID እና ለአቅራቢውም አስተዳደሩ የወሰናቸው የደንብ ተገዢነትና ይዘትን ከስርጭት የማንሳት ፍተሻዎች መካሄድ አለባቸው። መግቢያ በሩ በተወሰነ ጊዜ ውስጥ የሚቀበለውን የጥያቄ ብዛት ለመገደብና እገዳ ለመጣል ፖሊሲውን ሲያስፈጽም የደንበኛውን ተጨባጭ አድራሻ ይጠቀማል። የተላለፉ አድራሻዎችን የሚቀበለው በውቅሩ በተጠቀሱ የታመኑ ተኪዎች በኩል ሲመጡ ብቻ ነው። የፖሊሲ፣ የደንብ ተገዢነት፣ ይዘትን ከስርጭት የማንሳት፣ የማንነት ወይም የቅበላ ሁኔታ መረጃ ከጎደለ ማረጋገጥ ስለማይቻል ጥያቄው ውድቅ ይሆናል።

እያንዳንዱ ጥያቄ ከመጀመሪያ እስከ መጨረሻ አንድ የይፋዊ መግቢያ በር ፈቃድ ይይዛል። በመላው ፕሮሰስ በአንድ ጊዜ ሊካሄዱ የሚችሉት ቢበዛ 64 የንባብ ክዋኔዎች ናቸው። ከዚያ በላይ ለሚመጡ ጥያቄዎች `503 Service Unavailable` እና `Retry-After: 1` ይመለሳሉ። የገላጭ ፋይል ምላሽ መጠን ከ16 MiB አይበልጥም። የፋይል ዝርዝሮች በነባሪ 50 ግቤቶችን፣ ቢበዛም 500 ግቤቶችን ይመልሳሉ። የሙሉ ፋይል ወይም የአንድ የባይት ክልል መጠን ከ8 MiB አይበልጥም። የንባብ ጥያቄው የሚተነተንበት መንገድ እንደየግንባታው ይለያያል። ለተጠቃሚዎች የቀረበው የ`app_api` ግንባታ ከኮድ የተፈታ፣ ምልክት አልባ ባለ32 ቢት `limit` ይቀበላል። ሌሎች የንባብ ጥያቄ ቁልፎችን ችላ ይላል፣ `limit` ከተደገመ የመጨረሻውን ይወስዳል፣ እሴቱንም በ`1..=500` ክልል ይገድባል። `app_api` የሌለውና ዝቅተኛውን የባህሪያት ስብስብ ብቻ የያዘው ግንባታ አንድ መደበኛ የ`limit=1..500` ጥንድ ብቻ ይቀበላል። የማይታወቁ፣ የተደጋገሙ፣ በመቶኛ ምልክት በኮድ የተጻፉ ወይም መደበኛ ያልሆኑ ቅርጾችን ውድቅ ያደርጋል። በሁሉም ግንባታዎች ተመሳሳይ ውጤት ለማግኘት አንድ የ`limit=<1..500>` ጥንድ ብቻ ይላኩ። በሁለቱም ግንባታዎች CID፣ የአስተናጋጅ ስሞች፣ ዱካዎችና የክልል ራስጌዎች መደበኛ ቅርጻቸውን ይጠብቃሉ፣ እያንዳንዳቸውም አንድ እሴት ብቻ ይይዛሉ። ሊፈጸም የሚችል የHTML፣ CSS፣ JavaScript፣ SVG፣ XML፣ PDF ወይም Wasm ይዘት የሚቀርበው በውቅሩ ከተወሰነና ከCID ከመነጨ የተነጠለ መነሻ አድራሻ ብቻ ነው (ወይም ጥያቄው ወደዚያ ይዛወራል)። ይህም በዱካ ላይ የተመሠረተ መግቢያ በር ከጋራ መነሻ አድራሻ ያልታመነ ይዘት እንዳያስኬድ ይከላከላል።

### የይዘት ቁጥጥር ተቃውሞዎች {#moderation-challenges}

በSoraFS ይዘት ቁጥጥር ላይ ተቃውሞ ሲቀርብ የሚሠሩት የገንዘብ ደንቦች የስምምነት ሁኔታው አካል ናቸው። በሥራ ላይ ያለው ፖሊሲ በአስተዳደር ጉዳዮች ላይ ድምፅ ለመስጠት የሚውለውን ንብረትና ለኤስክሮ እና ከዋስትናው ላይ በቅጣት ለመቀነስ የሚያገለግሉትን የአስተዳደር መለያዎች ይጠቅሳል። ለእያንዳንዱ ተቃውሞ በትክክል 150 የዚያ ንብረት ዩኒቶች ያስፈልጋሉ። ተቃውሞው ሲቀርብ ዋስትናው በዚያው የማይከፋፈል ክዋኔ ወደ ኤስክሮ ይተላለፋል። በአንድ ጉዳይ ላይ የተደገመ የተቃውሞ መታወቂያ፣ ከአንድ መለያ ለሁለተኛ ጊዜ የቀረበ ተቃውሞ ወይም እንደገና ጥቅም ላይ የዋለ የማስረጃ ሃሽ ውጤት ቀሪ ሒሳቦችንም ሆነ የተቃውሞ ቆጣሪዎችን ሳይቀይር ውድቅ ይሆናል። ጉዳዩ ከተከፈተ በኋላ ለገንዘብ ምደባና ለሒሳብ ማወራረድ ዋና መሠረት የሚሆነው ጉዳዩ ሲከፈት የተወሰደው የፖሊሲው ሙሉ የአንድ ጊዜ ሁኔታ ቅጂ ነው። በኋላ ላይ በአስተዳደሩ ውቅር ወይም በሥራ ላይ ባለው ፖሊሲ ላይ የሚደረግ ክለሳ የዚያን ጉዳይ ንብረት፣ የአደራ መለያዎች፣ ዋስትና፣ በቅጣት የሚቀነሰውን መጠን ወይም የእፎይታ ጊዜ ሊቀይር አይችልም።

ተቃውሞ ለማቅረብና በተቃውሞው ላይ ውሳኔ ለመስጠት የተወሰኑት የጊዜ ገደቦች የተለያዩ ናቸው። ተቃውሞ የማቅረቢያ ጊዜው ካበቃ በኋላ አስተዳደሩ ውሳኔ የሚጠብቀውን ተቃውሞ ለመቀበል ወይም ውድቅ ለማድረግ የተሰጠው ጊዜ በትክክል 24 ሰዓታት ነው። ውሳኔ የሚጠብቁ ተቃውሞዎች የድምፅ መስጫዎቹን ይዘት ይፋ ማድረግን የሚያግዱት የውሳኔ መስጫ ጊዜው እስኪያበቃ ድረስ ብቻ ነው፦

- ተቃውሞው ተቀባይነት ካገኘ ጉዳዩ ይቆማል፣ ዋስትናውም ሙሉ በሙሉ ይመለሳል።
- ተቃውሞው ውድቅ ከሆነ ጉዳዩ ይቀጥላል፣ ከዋስትናው 25% (ድምፅ ለመስጠት የሚውለው ንብረት በሚፈቅደው የአሥርዮሽ ቦታ ብዛት መሠረት ወደ ታች ተጠጋግቶ) በቅጣት የተቀነሰውን መጠን ወደሚቀበለው መለያ ይተላለፋል፣ ቀሪውም ይመለሳል።
- ተቃውሞው ውሳኔ ካላገኘ የእፎይታ ጊዜው ሲያልቅ ተፈጻሚነቱ ያበቃል። ሂደቱ ያለ እገዳ እንዲቀጥል ይፈቀዳል፣ ዋስትናውም ሙሉ በሙሉ ይመለሳል።

`ExpireSorafsModerationChallenge`ን ለማስኬድ ፈቃድ አያስፈልግም። ጊዜው አስቀድሞ ላበቃ ተቃውሞ ቢደገምም ተጨማሪ ለውጥ አያመጣም። ጉዳዩ የመጨረሻ ውሳኔ ሲያገኝ የተቃውሞው ጊዜ ሲያበቃ የሚከናወነው የሒሳብ ማወራረጃ ሂደት እንደ መጠባበቂያ አማራጭ ይፈጸማል። ስለዚህ የጥገና ፕሮግራሙ ባይሠራም ገንዘቡ ተቆልፎ አይቀርም፣ የድምፅ መስጫዎቹን ይዘት ይፋ ማድረግም ታግዶ አይቀጥልም። ሒሳብ የሚወራረደው ሁልጊዜ በአንድ የማይከፋፈል ክዋኔ ነው። በሒሳብ ማወራረጃ ሂደቱ ውስጥ ክፍያ የመመለስ ወይም ከዋስትናው ላይ በቅጣት የመቀነስ ክፍል ካልተሳካ ሙሉው የሒሳብ ማወራረጃ ክዋኔ ይቀለበሳል።

ውሳኔ የሚጠብቅ እያንዳንዱ ተቃውሞ ለዚያው ንብረትና ኤስክሮ ጥምረት በተያዘው ቀሪ ሒሳብ መሸፈን ያለበትን ጠቅላላ ዕዳ ይጨምራል። መደበኛ ዝውውሮች፣ ዩኒቶችን ከስርጭት ማስወጣት፣ በጥቅል የሚፈጸሙ ዝውውሮችና በፕሮቶኮሉ በአደራ የተያዘ ንብረት የሚለቀቅባቸው ሌሎች ክዋኔዎች፣ ይህንኑ ቀሪ ሒሳብ የሚጠቀም የSCCP መስመርን ጨምሮ፣ ይህን ጠቅላላ ዕዳ ሙሉ በሙሉ የሚሸፍን መጠባበቂያ ማስቀረት አለባቸው። የተቃውሞውን ዋና ገንዘብ መጠቀም የሚቻለው ለዚያ ተቃውሞ በተወሰኑት የተመላሽ ክፍያና የቅጣት ሒሳብ ማወራረጃ ዓይነቶች ብቻ ነው። በሥራ ላይ ያለው ፖሊሲ በአዲስ ከተተካ በኋላም ቢሆን በአሁኑ ወይም በቀድሞው የይዘት ቁጥጥር ሁኔታ መሠረት በአደራ የተያዘውን ንብረት ለማረጋገጥ ወይም ሒሳቡን ለማወራረድ እስከተፈለጉ ድረስ መለያዎችና የንብረት ዓይነት መግለጫዎች ሳይሰረዙ ይቆያሉ።

### ማተምና መጠናቀቁን ማረጋገጥ {#publish-and-verify-completion}

ክፍያ ለሚፈጸምባቸውና በራስ ሰር ለሚጸድቁ የመሰካት ጥያቄዎች የማሰማሪያውን ምሳሌ በውቅሩ ውስጥ `sorafs.gateway.require_manifest_envelope = false` በግልጽ ከተቀመጠለት መግቢያ በር ጋር ይጠቀሙ። የክፍያ፣ የቅበላ፣ የችሎታ፣ የደንብ ተገዢነትና የመጨረሻ ውሳኔ የማግኘት ፍተሻዎች አሁንም ተፈጻሚ ናቸው።

ነባሪው የ`require_manifest_envelope = true` ቅንብር ትክክለኛው የሃሽ ውጤቱ በተሳካ የ`ApprovePinManifest` ክዋኔ የተመዘገበ የመልእክት መያዣ ይጠይቃል። አብሮገነቡ የማጽደቅ ሂደት በውቅሩ የተወሰነውን በሥራ ላይ ያሉ የምክር ቤት አባላት ዝርዝርና ምልአተ ጉባኤውን ያረጋግጣል። ይዘቱን በአካባቢው ማረጋገጥ የምክር ቤቱን ይሁንታ አይተካም።

በ`sorafs_manifest_builder` ውስጥ `--manifest-signatures-out=PATH`ን ለመጠቀም ባለቤቱ ብቻ ሊደርስበት የሚችል በአፈጻጸም ጊዜ የሚነበብ የመነሻ እሴት ፋይል በ`--council-signing-key-file=PATH` ማቅረብ ያስፈልጋል (32 ጥሬ የEd25519 ባይቶች)። ይህ አማራጭ በመጨረሻው መደበኛ የገላጭ ፋይል ሃሽ ውጤት ላይ ይፈርማል። ይህ ፊርማ ገና ባልተፈረመው ገላጭ ፋይል ላይ ከተሰሉና በፋይሉ ውስጥ ከተካተቱ ፊርማዎች የተለየ ነው። ለመግቢያ በሩ ለሚላኩ ጥያቄዎች የጸደቁትን የJSON ባይቶች ሳይቀይሩ ያስቀምጡ። ማንነትን በማረጋገጥ ቁልፍን በሶፍትዌር ለመጠበቅ HSM አያስፈልግም። የተፈጠረው ፊርማ ብቻውን ገላጭ ፋይሉ መጽደቁን አያረጋግጥም።

አታሚውን ከአስተባባሪው የኮድ ጥቅል ይገንቡና ለታለመው አውታረ መረብ የተዘጋጀ የደንበኛ ውቅር ይጠቀሙ፦

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

የፍተሻ ነጥቡ ማንነቱ በገለልተኛ መንገድ በተረጋገጠ የግንኙነት ዘዴ የተገኘ መደበኛ `SumeragiFinalityCheckpoint` ነው። ከጀነሲስ የመነጨው `network_id` ከደንበኛው ውቅር ጋር መዛመድ አለበት። ያልታመነ የህትመት ግንኙነት ነጥብ የሚመልሰው የፍተሻ ነጥብ የእምነት መሠረት አይሆንም። የፍተሻ ነጥቡ ከህትመት መግለጫው በፊት የጸደቀን ብሎክ መጥቀስ አለበት፣ ዕድሜውም ከ256 የአረጋጋጮች ዘመናት መብለጥ የለበትም። `/v1/sorafs/publish/proof` ማስረጃ የሚመልሰው መግለጫውን ለፈረመው መለያ ብቻ ስለሆነ አታሚው ሙሉ መዝገቡን የማንበብ ፈቃድ አያስፈልገውም። መረቡ የሚጠይቃቸው የመሰካት ፈቃዶችና ለአገልግሎት ክፍያ የሚሆን ቀሪ ሒሳብ ግን ያስፈልጉታል። የታመቀው የፍተሻ ነጥብ የተፈረመውን ጀነሲስ፣ የተመረጠውን የመጀመሪያ የአባላት ዝርዝር፣ የተረጋገጠውን የሰንሰለቱን ጫፍና ቢበዛ ሁለት ቀዳሚ ውሳኔዎችን ይይዛል። በማረጋገጥ ሂደቱ በፍተሻ ነጥቡ ውስጥ የተካተቱት የCommit ምስክር ወረቀቶችና በውቅሩ የተገለጸው `chain` ይፈተሻሉ።

`deploy` ስለ ምደባና ስለ ሥራ መጠናቀቅ ሥርዓቱ ለፈተና ምላሽ የሰጣቸውን መግለጫዎች ያረጋግጣል። መጠናቸው የተገደበ የምንጭ ቁርጥራጮችን ያዘጋጃል፣ በሥርዓቱ የተመደቡት ሥራዎች ሁሉ እስኪጠናቀቁ ይጠብቃል፣ በጥቅሉ ውስጥ ላለ እያንዳንዱ የመግቢያ በር ፋይል የሃሽ ውጤቱንና ርዝመቱን ያረጋግጣል። የምደባ ማስረጃውን፣ የሥራ ማጠናቀቂያ ማስረጃውንና የተረጋገጠውን ተከታይ የፍተሻ ነጥብ በውጤት ማውጫው ውስጥ ያስቀምጣል። የገባ ግብይት፣ የተሳካ የHTTP ምላሽ ወይም የገላጭ ፋይል ንባብ ጥያቄ ብቻውን ህትመቱ መጠናቀቁን አያረጋግጥም። ነባሪው የህትመት ጊዜ ገደብ አሥር ደቂቃ ነው። `--client-deadline-secs` ከ60 እስከ 86,400 ሰከንድ ይቀበላል። ሌላ የማብቂያ ጊዜ ካልመረጡ የመነጨው ገላጭ ፋይል ከተፈጠረ ከ48 ሰዓታት በኋላ ጊዜው ያበቃል። በኋላ ያለ መረብ ማከማቸት የማብቂያ ጊዜውን አያድስም። የታችኛው ደረጃ ትእዛዞች `car pack`፣ `manifest build` እና `manifest submit` የግንባታ ውጤቶችን ያመነጫሉ ወይም ምዝገባ ያስገባሉ፣ ይህንን ሙሉ የማረጋገጫ ሂደት ግን አያከናውኑም።

`--name=site`ን ሲጠቀሙ የውጤት ማውጫው `site.car`፣ `site.plan.json` እና `site.manifest.to`ን ይይዛል። የማስረጃ ፋይሎቹ `publication.assigned.proof.to` እና `publication.completed.proof.to` ናቸው። እያንዳንዱ ከተጓዳኙ `.assertion.to` ፋይል ጎን ይቀመጣል። `deploy` ቁርጥራጮቹን ሲያዘጋጅ የምንጭ ማውጫውን እንደገና ስለሚያነብ ትእዛዙ እስኪጠናቀቅ ድረስ ማውጫውን አይቀይሩ።

ከመረብ ውጭ `sorafs_cli manifest build` ለማስኬድ `--pin-retention-epoch=UNIX_SECS`፣ `iroha app sorafs toolkit pack` ለማስኬድ ደግሞ `--retention-epoch=UNIX_SECS` ያስፈልጋል። ምዝገባው የመጨረሻ ውሳኔ ያገኝበታል ተብሎ በታቀደው ጊዜ ላይ በውሂብ ማስገቢያ SLA የተፈቀደውን ሙሉ ጊዜ ይጨምሩ። የማብቂያ ጊዜውን ከዚያ በኋላ እንዲሆን ይወስኑና ከዜሮ በላይ በሆነ የUnix ጊዜ ማኅተም ይግለጹት። እነዚህ ትእዛዞች ሰዓቱን ስለማያነቡ ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት ይሰጣሉ።

### አቅራቢዎችን ማስጀመርና መልሶ ማግኘት {#provider-bootstrap-and-recovery}

የመጀመሪያውን ቅበላ ትክክለኛነት የሚያረጋግጠው የተፈረመው ጀነሲስ በ`InitializeSorafsProviderAdmissionV1` በኩል ነው። ይህ ትእዛዝ ከተወሰነ አውታረ መረብ ጋር ያልተያያዘውን የአቅራቢ መረጃ ሥራ ላይ ከዋለው አውታረ መረብ ጋር ያስራል። ከዚያ በኋላ ቅበላ፣ እድሳትና መሻር የሚከናወኑት በአብሮገነቡ የፓርላማ አስተዳደር ነው። በአካባቢው የወጣ ማስታወቂያ ወይም የኦፕሬተር ውቅር ለአቅራቢው ተቀባይነት አይሰጥም። አቅራቢዎች በአስተዳደር የሚወሰን አቅም፣ ገንዘብ የተመደበለት መጠባበቂያ፣ የአሁኑ ባለቤትና የሥራ ማጠናቀቂያ ፖሊሲ እንዲሁም የተመደቡላቸውን ሥራዎች የማጠናቀቅ ፈቃድ ያስፈልጓቸዋል።

መደበኛው የጀርባ ፕሮግራም ማንነትን በማረጋገጥ ቁልፎችን በሶፍትዌር መጠበቅን ይደግፋል። ይህን ዘዴ ለመምረጥ በ`sorafs.storage.provider_ingest_runtime.native_completion_credential` ውስጥ ባለቤቱ ብቻ ሊደርስበት የሚችል የግል ቁልፍ ፋይል ሙሉ ዱካ ይግለጹ። ቁልፉ በውቅሩ ከተወሰነው ይፋዊ ትስስርና በአብሮገነቡ ሥርዓት ከተመዘገበው የአቅራቢው ባለቤት ጋር መዛመድ አለበት። ለአረጋጋጮች የስምምነት ሂደትና ለ`proof_outcome`፣ `repair`፣ `reserve` እና `orderbook` የግብይት ሚናዎች የተለያዩ የማንነት ማረጋገጫዎችን ይጠቀሙ። ትስስሮቻቸው `software_credential`ን ይቀበላሉ። የፋይል ሥርዓቱ የፍተሻ ነጥቦች ፕሮሰሱ በድንገት ቢቋረጥም ውሂቡ እንዲቆይ ያደርጋሉ፣ ከአንድ በላይ ፕሮሰሶች በአንድ ጊዜ እንዳይጽፉም ይከላከላሉ። በመልሶ ማግኘት ሂደት የመጨረሻ ውሳኔ ያገኙ የመዝገብ ግቤቶችን እንደገና ሲያስኬዱ አሁንም ትክክለኛነታቸው ይረጋገጣል። የሶፍትዌር ፋይሎች ወደ ቀድሞው ሁኔታ መመለስን የሚከላከል የሃርድዌር ማኅተም አይሰጡም።

አታሚው ፋይሎችን የሚሰቅለው በ`/v1/sorafs/publish/source` በኩል ነው። መደበኛው የውሂብ ማስገቢያ ሂደት ሙሉውን CAR እና የምስጠራ ማሰሪያ እሴቶቹን እስኪያረጋግጥ ድረስ ፋይሎቹ ይዘት ለማቅረብ ከሚያገለግለው መረጃ ጠቋሚ ውጭ በዝግጅት ደረጃ ይቆያሉ። አማራጭ የሆነው `native_source_origins` የተመደቡት አቻዎች በ`/v1/sorafs/provider/source` በኩል በየተራ አንድ አንድ የተረጋገጠ ቁርጥራጭ እንዲያመጡ ያስችላል። ለጥገና የተለየው የ`sorafs.repair.source` ውቅርና `/v1/sorafs/repair/source` ያገለግላሉ። ይህ የመዳረሻ መስመር የተፈቀደና በሥራ ላይ ያለ የጥገና ሊዝ ይጠይቃል። ሁለቱም የምንጭ ዱካዎች ይዘቱ ከመነበቡ በፊትና በኋላ ወቅታዊውን የቅበላ ሁኔታና ፈቃድ፣ በአብሮገነቡ ሥርዓት የተወሰነውን ትክክለኛ ምደባ ወይም ሊዝ እንዲሁም ቀዳሚ ብሎኮች የመጨረሻ ውሳኔ ማግኘታቸውን ያረጋግጣሉ። ለተጨባጭ ሥራ የሚውሉ የምንጭ አድራሻዎች HTTPS ይጠቀማሉ። ያልተመሰጠረ HTTP የሚፈቀደው ለአካባቢ አውታረ መረቦች በቁጥር በግልጽ ለተጻፉ ውስጣዊ መመለሻ አድራሻዎች ብቻ ነው።

ጥገናው አለመሳካቱን ወይም ጉዳዩ ወደ ከፍተኛ ደረጃ መተላለፉን መዝገቡ ካረጋገጠ በኋላ አማራጭ የሆነው የ`[sorafs.repair.recovery]` ቅንብር `iroha3d` በዝርዝሩ ላይ ላሉት የመጀመሪያ ቅጂዎች ምትክ እንዲያዝዝ ያስችለዋል። የ`CanIssueSorafsReplicationOrder` ፈቃድ ያለው የተለየ መለያ ይጠቀሙ። የዚህ ትእዛዝ ሰጪ የግል የክንውን መዝገብ ሳይበላሽ እስከቆየ ድረስ ለእያንዳንዱ ቅጂ ትእዛዝ ለማስገባት የሚሞክረው ቢበዛ አንድ ጊዜ ነው። እርግጠኛ ያልሆኑባቸውን ውጤቶች በራስዎ ይገምግሙ። ትእዛዝ መስጠቱ ውሂቡን ማስገባት መሳካቱን አያረጋግጥም።

ቅጂ በራስ ሰር እንዲተካ የጥገና ሪፖርቱ የተዘጋጀበትም ሆነ ወደ መዝገቡ የገባበት ሰከንድ የመጀመሪያው ቅጂ ከተጠናቀቀበት ሰከንድ በኋላ መሆን አለበት። ከዚያ በፊት ወይም በዚያው ሰከንድ የቀረቡ ሪፖርቶችን በራስዎ ይገምግሙ። ትእዛዝ ሰጪው የመጠባበቂያው አቅራቢና ሙሉ ቅጂ አሁንም የያዘ ቢያንስ አንድ ሌላ አቅራቢ በአሁኑ ጊዜ ተቀባይነት እንዳላቸው መረጋገጡን ይፈትሻል። በመልሶ ማግኘት ጊዜ ተቀባዩ መጠባበቂያ አቻዎችን ጨምሮ ሜታዳታ ወይም የተረጋገጡ ቁርጥራጮች ያቀረበ እያንዳንዱ አቻ ፈቃድ እንዳለው እንደገና ይፈትሻል።

ሥርዓቱ እንደገና ሲነሳ ለጠፉ ወይም ለተበላሹ ይዘቶች ትክክለኛነቱ የተረጋገጠው የገላጭ ፋይል ሜታዳታ ይቆያል። ይዘቶቹን ግን አሁንም መልሶ ማግኘትም ሆነ ለማስረጃ መጠቀም አይቻልም። አብሮገነቡ የጥገና ሂደት ይዘቱን ተለይቶ ከቆየበት የሚለቀው የይዘቱን የምስጠራ ማሰሪያ እሴቶች መልሶ ከገነባና ካረጋገጠ በኋላ ብቻ ነው። አላስፈላጊ ውሂብ የሚወገደው ውሂብን ለማቆየት በተሰጠው የመጨረሻ ውሳኔ መሠረት ነው። ውሂቡ በቅርቡ ጥቅም ላይ መዋሉን የሚያሳይ ጊዜያዊ መረጃ ውሂቡን ለማቆየት ፈቃድ አይሰጥም። የዥረት ቶከኖችን የሚቀበል መግቢያ በር እንዲያልፍ የፈቀደለትን እያንዳንዱን ጥያቄ መመዝገብ አለበት። ለዚህም በተጨማሪ በአፈጻጸም ጊዜ የሚያገለግሉና በውቅሩ የተመደቡ አቅራቢዎች ያስፈልጉታል። እነዚህም የአጠቃቀም ኮታን በአንድ የማይከፋፈል ክዋኔ የማስተዳደር፣ ቅደም ተከተል የመወሰንና የተዓማኒነት ደረጃን የመመዘን አገልግሎቶችን ያቀርባሉ። አብሮገነብ የሶፍትዌር ፈራሚዎች ብቻቸውን እነዚህን መስፈርቶች አያሟሉም።

### ማሸግ፣ መገንባትና ማስገባት {#pack-build-and-submit}

የሚከተለው ለውጥ የሚያደርግ ምሳሌ የTaira የመሰካት ግንኙነት ነጥብን፣ ዝቅተኛውን የቅጂዎች ብዛትና የአስተዳደር ፖሊሲን ይጠቀማል። ለ`TAIRA_NETWORK_ID` በ[Taira የሙከራ መረብ መገለጫ](#taira-testnet-profile) ውስጥ ያረጋገጡትን መታወቂያ ይስጡ። ገንዘብ ያለው የሙከራ መረብ መለያና ባለቤቱ ብቻ ሊደርስበት የሚችል ጊዜያዊ የቁልፍ ፋይል ይጠቀሙ። Taira ፈቃድ የማይጠይቁ የመሰካት ጥያቄዎችን ያለ ምክር ቤት ፊርማ ይቀበላል፣ በአስተዳደር የተወሰነውን የአገልግሎት ክፍያ ግን ያስከፍላል።

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

ውሂቡ የሚቆይበት ዘመን ከ24 ሰዓቱ የውሂብ ማስገቢያ ጊዜ ክልል በኋላ መሆን አለበት። አለበለዚያ መዝገቡ የመሰካት ጥያቄውን ውድቅ ያደርጋል። ምሳሌው ይዘቱን ለሁለት ቀናት ያቆያል።

`manifest submit` የ`/v1/sorafs/pin/register` መስመር ያስፈልገዋል። የመዳረሻው ኖድ ጥያቄውን በዚህ መስመር ካልመራው ትእዛዙ አይሳካም።

### ማረጋገጥና ማምጣት {#verify-and-fetch}

Torii በ`/routing/v1/providers/{cid}` እና `/routing/v1/peers/{peer_id}` ለሚቀርቡ ጥያቄዎች ምላሽ የሚያገኘው በመረብ ላይ የተረጋገጠውን የመዝገቡን ሁኔታና ወቅታዊ የአቅራቢዎችን ማስታወቂያዎች በመጠቀም ነው። ምላሾቹ `Cache-Control: no-store` ይይዛሉ። በእያንዳንዱ ጊዜ አዲስ መስመር ይጠይቁ።

ጥበቃ ያለውን ይዘት ለማምጣት የሚያገለግለው የእሴቶች ጥምረት ለየአቅራቢው የተለየ ነው። የአቅራቢውን ID እና ይፋ ያደረገውን መሠረታዊ URL ከTaira የአቅራቢዎች ካታሎግ ያግኙ። የመግቢያ በሩን ቁልፍና የዥረቱን ቶከን ደግሞ በዚያው አቅራቢ የቅበላ ሂደት በኩል ያግኙ። እነዚህ እሴቶች የአረጋጋጭ ማከማቻ ቅንብሮች አይደሉም። በምንጭ ኮድ ማከማቻው ውስጥ በተመዘገበው የTaira አረጋጋጮች ውቅር አብሮገነቡ ማከማቻ ተሰናክሏል። ስለዚህ በአቅራቢ URL ፈንታ የአረጋጋጭ መሰካት አገልግሎት URL አይጠቀሙ።

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

ማኅደሩ ከአንድ በላይ ፋይሎችን ሲይዝ `proof verify` ከመጀመሪያው የምንጭ ማውጫ ጋር `--payload` ያስፈልገዋል።

### ውሂብን መልሶ ማግኘት እንደሚቻል የሚያረጋግጡ ፍተሻዎች {#proof-of-retrievability-checks}

ኦፕሬተሮች ውሂብን መልሶ ማግኘት እንደሚቻል የሚያሳዩ ማስረጃዎችን ውጤት መመርመር፣ ወደ ውጭ ማውጣትና ሪፖርት ማድረግ ይችላሉ። የፈተናዎቹን ጊዜ የሚወስነው የአውታረ መረቡ ተከታታይ የማስረጃ ሂደት ነው። CLI ደግሞ ውጤቶቻቸውን ያሳያል።

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS ለSORA አገልግሎቶችና ይዘቶች የሚያገለግል፣ ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት የሚሰጥ የስም አሰጣጥ ንብርብር ነው። ስሞችን ወደ ወጥ ቅርጽ ይቀይራል፣ የስም ፈቺዎች ማውጫ ለውጦችን በIroha ውስጥ ያስመዘግባል፣ የተፈረሙ የዞን ወይም የስም ፈቺ ጥቅሎችንም በSoraFS በኩል ያሰራጫል። ስም ፈቺዎችና መግቢያ በሮች በፍለጋ የተገኘውን ሜታዳታ ከማመናቸው በፊት የስም ፈቺዎቹን የምስክርነት ሰነዶች ያረጋግጣሉ።

በአሳሽ በኩል ለመገናኘት SoraDNS ከተመዘገበ FQDN የመግቢያ በሮቹን የአስተናጋጅ ስሞች ያመነጫል። በተጠቃሚው ምርጫ የተመዘገበው የአስተናጋጅ ስም የመተግበሪያው መደበኛ የመነሻ አድራሻ ሆኖ ይቆያል። የተሰማሩት የመግቢያ በር መገለጫዎች ለዚያ የመነሻ አድራሻ የአሳሽ መስመርና የTorii መጠባበቂያ አማራጭ መስመር ያቀርባሉ።

### የአስተናጋጅ ስም ቅርጾች {#host-forms}

| ቅርጽ | ምሳሌ | ዓላማ |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| ብጁ መነሻ | `https://<fqdn>/<path>` | በማኒፌስቶች እና በልቀት ማስታወሻዎች ውስጥ የተመዘገበ ካኖኒካል የመተግበሪያ URL |
| የTaira አሳሽ መግቢያ በር | `https://<fqdn>.mon.taira.sora.net/<path>` | በሥራ ላይ ላለ ተለዋጭ ስም የሚያገለግል ይፋዊ የአሳሽ መግቢያ በር |
| የTorii መጠባበቂያ አማራጭ ዱካ | `https://taira.sora.org/soradns/<fqdn>/<path>` | በሥራ ላይ ላለ ተለዋጭ ስም የሚያገለግል የTorii ስህተት መመርመሪያና መጠባበቂያ አማራጭ መስመር |
| የመደበኛ ሃሽ መግቢያ በር | `<base32(blake3(name))>.gw.sora.id` | ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ የሆነ የመግቢያ በር ማንነትና GAR ማረጋገጥ |

የ`/soradns/<alias>/...` መጠባበቂያ አማራጭ ቅድሚያ የሚሰጠው ይፋዊ URL አይደለም። መሣሪያዎች፣ የመተግበሪያ ገላጭ ፋይሎችና የተጠቃሚ በይነገጽ ውቅር ተጠቃሚው ለመረጠው የአስተናጋጅ ስም ራሱ ቅድሚያ መስጠት ይገባቸዋል። ተለዋጭ ስሙ በTaira ላይ ንቁ ካልሆነ ጥያቄው ወደ መተግበሪያው መመራት ከመጀመሩ በፊት የአሳሹ መግቢያ በር ወይም መጠባበቂያ አማራጩ ዱካ `404` ሊመልስ ወይም የTLS ግንኙነቱ ላይሳካ ይችላል።

### የመግቢያ በር አስተናጋጅ ስሞችን ማመንጨት {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

የGAR ይዘቶች በመደበኛው ሃሽ የሚለየውን የአስተናጋጅ ስም፣ መደበኛውን የብዙ ስሞች ተኪ ምልክትና ለንባብ አመቺ የሆነውን የተመረጠ የአስተናጋጅ ስም ማካተት ይገባቸዋል።

### የስም መፍቻዎች ማውጫ የአንድ ጊዜ ሁኔታ ቅጂ ማምጣት {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

የመገንቢያው ቁልፍና የሚጠበቀው ሥር የእምነት መሠረቶችዎ ናቸው። ይፋ ከተደረገ የአስተዳደር ውሳኔ ይውሰዷቸው። ከሚፈትሹት ኖድ አይውሰዷቸው።

የስም ፈቺው የምስክርነት ሰነድ ከጎደለ፣ ጊዜው ካበቃ፣ ካልተፈረመ ወይም ከማውጫው የቅርብ ጊዜ Merkle ሥር ጋር ካልተሳሰረ መግቢያ በሮች ያንን ስም ፈቺ ውድቅ ማድረግ ይገባቸዋል። የስም ፈቺዎች ማውጫ ገና ባልታተመበት አውታረ መረብ ላይ የመዳረሻ መስመሩ ቢነቃም `/v1/soradns/directory/latest` የ`404` ምላሽ ሊመልስ ይችላል።

አብሮ የተገነባውን አስፈጻሚ ሲጠቀሙ ማውጫ የሚያትሙ፣ የልቀት ፈራሚዎችን የሚያስተዳድሩና የስም ፈቺዎችን ፈቃድ የሚሽሩ ትእዛዞች የሚሠሩት በጀነሲስ ብቻ ነው። ማውጫውን በኋላ መቀየር የሚያስፈልገው አውታረ መረብ እነዚህን ትእዛዞች የሚቀበል አስፈጻሚ መጫን አለበት።

### የይፋዊ DNS ውክልና {#public-dns-delegation}

የአስተናጋጅ ስምን በSoraDNS ማመንጨት የተለመደውን የኢንተርኔት DNS ውክልና አይተካም። አንድ ይፋዊ የDNS ስም ወደ SoraDNS መግቢያ በር መጠቆም ካለበት፦

- ለንዑስ ጎራዎች፣ ለንባብ አመቺ ወደሆነው የተመረጠ የአስተናጋጅ ስም የሚጠቁም CNAME ያትሙ
- ለጎራው ሥር ስሞች፣ ወደ መግቢያ በሩ የኤኒካስት IP የሚጠቁሙ የALIAS/ANAME ወይም የA/AAAA ግቤቶችን ይጠቀሙ
- ለGAR ፍተሻዎች በመደበኛው ሃሽ የሚለየውን የአስተናጋጅ ስም በSoraDNS መግቢያ በር ጎራ ሥር ያቆዩ

## ይዘት ማስተናገድ {#content-hosting}

የይዘት ማስተናገጃ አገልግሎቱ አነስተኛ ቋሚ ጥቅል በመዝገቡ ላይ ያከማቻል፣ Torii ደግሞ ፋይሎቹን ያቀርባል። እያንዳንዱ ኖድ ሊይዘው ለሚገባ አነስተኛ ገጽ ወይም የሰነዶች ስብስብ ይጠቀሙበት። ከዚህ ለሚበልጥ ይዘት [SoraFS](#sorafs) ይጠቀሙ። በነባሪ ጥቅል መጠኑ ከ1 MiB እና የፋይሎቹ ብዛት ከ128 የማይበልጥ የtar ማህደር ነው። የጥቅሉ ID የማኅደሩ BLAKE2b ሃሽ ነው።

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

ምላሾች `ETag` ይይዛሉ፣ የባይት ክልሎችንም ይደግፋሉ። ገላጭ ፋይሉ የመሸጎጫ ደንቦችንና ማን ማንበብ እንደሚችል ይወስናል። የንባብ መብቱ ለሁሉም፣ አንድ ሚና ለያዙ ወይም ከአንድ UAID ጋር ለተያያዘ መለያ ሊሰጥ ይችላል።

አብሮ በተገነባው አስፈጻሚ ላይ አስተዳደሩ የ`iroha.permission.content_publish.v1` ተጨማሪ ባህሪን እስኪያነቃ ድረስ `PublishContentBundle` የሚሠራው በጀነሲስ ብቻ ነው። ከዚያ በኋላ መለያው በተጨማሪ የ`CanPublishContentBundle` ፈቃድ በቀጥታ ሊሰጠው ይገባል። [አስተዳደርና የራንታይም ማሻሻያዎችን](/am/blockchain/governance.md) ይመልከቱ።

## Kaigi {#kaigi}

Kaigi ስለ ጥሪው በመዝገቡ ላይ የሚቀመጠውን መረጃ ይይዛል። ይህም ማን እንደሚያስተናግደው፣ ማን ሊቀላቀል እንደሚችል፣ ማን አባል እንደሆነና ምን ያህል አገልግሎት ጥቅም ላይ እንደዋለ ያካትታል። መዝገቡ፣ አረጋጋጮቹና Torii ድምፅም ሆነ ቪዲዮ ስለማያስተላልፉ መተግበሪያው የራሱን የሚዲያ ማስተላለፊያ ያቀርባል። በSoraNet አስተላላፊ በኩል የሚያልፈው የተመሰጠረ የሚዲያ መስመር [SoraNet](#soranet) በተዘጋበት ምክንያት ዝግ ነው።

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

ጥሪ ከሁለት የክፍል ፖሊሲዎች አንዱን ይጠቀማል። ነባሪው ማንነት የሚረጋገጥበት ክፍል ሲሆን ለእያንዳንዱ አባል ከአስተናጋጁ ግብዣ ያስፈልጋል። በይፋዊ ክፍል ተሳታፊው በራሱ ፊርማ ይቀላቀላል። አንድ ጥሪ በአንድ ጊዜ ቢበዛ 4,096 አባላት ሊኖሩት ይችላሉ፣ የሚቆየውም ቢበዛ ለ24 ሰዓታት ነው።

ጥሪው የግላዊነት ሁነታም አለው። `Transparent` ማስረጃ አይፈልግም። `ZkRosterV1` ለእያንዳንዱ እርምጃ የዜሮ ዕውቀት ማስረጃ ይፈልጋል። ከሁለቱ ሁነታዎች አንዳቸውም ግብይቱን ማን መቼ እንደፈረመው አይሰውሩም።

አስተዳደሩ የ`iroha.kaigi.sessions.v1` ተጨማሪ ባህሪን ካነቃ በኋላ አባላት ለጥሪ መክፈል ይችላሉ፦

1. አስተናጋጁ በ`SetKaigiTariffV1` አንድ የደቂቃ ተመንና ክፍያ የሚጠየቅበትን የጊዜ ክልል ይወስናል። ጥሪው እየተካሄደ ተመኑ ሊቀየር አይችልም።
2. አባሉ በ`FundKaigiUsageV1` ገንዘብ ያስቀምጣል። አባሉ ሊያጣው የሚችለው ከፍተኛ መጠን ተቀማጩ ነው።
3. በጥሪው ወቅት አባሉ ላገኘው አገልግሎት የክፍያ ማስረጃ ሰነዶችን ይፈርማል።
4. አስተናጋጁ የቅርቡን የክፍያ ማስረጃ ሰነድ በ`ClaimKaigiUsageV1` ያስገባል።
5. ቀሪው ገንዘብ በ`RefundKaigiUsageV1` ለአባሉ ይመለሳል።

ይህ ተጨማሪ ባህሪ ባይኖርም አስተናጋጁ አጠቃቀሙን በ`RecordKaigiUsage` መመዝገብ ይችላል፣ ገንዘብ ግን አይተላለፍም። ደንበኛ ለመገንባት [የKaigi ፈቃድ አሰጣጥን በJavaScript መተግበሪያ ውስጥ ማዋሃድ](/am/guide/tutorials/kaigi.md) የሚለውን ይመልከቱ።

## Taikai {#taikai}

Taikai የቀጥታ ስርጭትን ተመልካቾች ሊፈትሿቸው በሚችሉ የተፈረሙ የሚዲያ ክፍሎች መልክ ያትማል። ማንም ሰው ዥረት መክፈት ይችላል። አታሚው ለዥረቱ የሚከፍለው የአገልግሎት ክፍያ በሚያስከፍል መደበኛ ግብይት ነው፣ የዚያም ግብይት ሃሽ ዥረቱን ይለያል።

1. `iroha app taikai open-stream` የመክፈቻ ግብይቱን ያስገባል።
2. ኮድ አድራጊው አጫጭር የቪዲዮ ወይም የድምፅ ክፍሎች የሆኑትን የCMAF ቁርጥራጮች ወደ ማውጫ ይጽፋል።
3. `iroha app taikai ingest watch` እያንዳንዱን ቁርጥራጭ በCAR ማህደርና በተፈረመ የመልእክት መያዣ ውስጥ ያሽጋል፣ ከዚያም በ`/v1/da/ingest` በኩል ይልከዋል።
4. ተመልካቹ አንድን ክፍል ከማጫወቱ በፊት የአታሚውን ፊርማ፣ ገላጭ ፋይሉንና ማኅደሩን ይፈትሻል።

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` አንድ ክፍል ብቻ ያሽጋል። የ`published` ደረሰኝ ተቀባዩ ኖድ ክፍሉን ማከማቸቱን ያረጋግጣል። ሌሎች አቅራቢዎች ቅጂ እንደያዙ ግን አያስረዳም። ቅርጸቶቹን የሚወስነው [የሚዲያ ክፍል መልእክት መያዣ ዝርዝር መግለጫ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md) ነው።

## FHE እና UAID {#fhe-and-uaid}

ሁለንተናዊ የመለያ ID (UAID) አንድን መለያ ከመታወቂያ ባለቤትነት ምዝገባዎቹና በየውሂብ ቦታው ካሉት መብቶች ጋር ያያይዛል። ሙሉ ሆሞሞርፊክ ምስጠራ (FHE) አገልግሎት በተመሰጠሩ እሴቶች ላይ ስሌት እንዲያከናውን ያስችላል። በዚህ ልቀት UAID ተተግብረዋል። ልቀቱ FHE አያቀርብም። ያለው የBFV ምስጠራ መገለጫ ደህንነቱ ያልተጠበቀ ስለሆነ ከTaira የሙከራ መረብ በስተቀር ሁሉም መረቦች የFHE ሁኔታን፣ ፖሊሲዎችንና ሥራዎችን ውድቅ ያደርጋሉ። Taira የሚቀበላቸው በይፋዊ የሙከራ ቁልፍ ብቻ ነው። ማንም ሰው ምስጠራውን መፍታት ስለሚችል የTaira FHE ለሙከራ በተፈጠረ ሰው ሠራሽ ውሂብ ብቻ ይጠቀሙ።

### ሁለንተናዊ የመለያ ID {#universal-account-ids}

መለያ የስልክ ቁጥር ወይም የኢሜይል አድራሻ ባለቤትነትን እሴቱን በመዝገቡ ላይ ሳይጽፍ ማስመዝገብ ይችላል። የፖሊሲው ባለቤት ወጥ ቅርጽ የያዘውን እሴት ወደ ኖድ ይልካል፣ ኖዱ `OpaqueAccountId`ን ያመነጫል፣ ደረሰኝም ይፈርማል። `ClaimIdentifier` ደረሰኙን ከታለመው መለያ UAID ጋር ያስተሳስራል። ባለቤቱም ኖዱም እሴቱን ያያሉ። ለደረጃዎቹና ለእምነት ሞዴሉ [RAM-LFE](/am/blockchain/ram-lfe.md) ይመልከቱ።

በዚህ ሂደት የማንነትና የችሎታዎች መሠረት UAID ነው። በውሂብ ሞዴሉ ውስጥ `UniversalAccountId` በሃሽ ላይ የተመሠረተ ሲሆን በትናንሽ ፊደላት በተጻፉ 64 የአሥራ ስድስትዮሽ አሃዞች በ`uaid:<hash>` መልክ ይታያል። ተንታኞች ይህን ቅርጽ ብቻ ይቀበላሉ። `Account` እና `NewAccount` እንደ አማራጭ የ`uaid` እና `opaque_ids` መስኮችን ያካትታሉ። በምዝገባ ጊዜ ራንታይሙ በUAID እና በመለያ መካከል አንድ ለአንድ የሆነ ትስስር በመረጃ ጠቋሚው እንዲጠበቅ ያደርጋል። ምንጫቸውን ከማይገልጹ መታወቂያዎች መካከል የተደገሙትን፣ የሚጋጩትንና UAID የሌላቸውን ውድቅ ያደርጋል። የUAID እና የመለያ ትስስር በተቀየረ ቁጥር ራንታይሙ ለዚያ UAID በSpace Directory ውስጥ ያሉትን የውሂብ ቦታ ትስስሮች እንደገና ይገነባል።

የSpace Directory ገላጭ ፋይሎች ችሎታዎችን ከUAID ጋር ያያይዛሉ። `AssetPermissionManifest` የሚገልጸው UAID-ውን፣ የውሂብ ቦታውን፣ የሚነቃበትን ዘመን፣ ከተወሰነም የሚያበቃበትን ዘመን፣ እንዲሁም ወሰናቸው በውሂብ ቦታ፣ በፕሮግራም፣ በዘዴ፣ በንብረትና በAMX ሚና የተወሰነ በቅደም ተከተል የተደረደሩ የፈቃድና የክልከላ ግቤቶችን ነው። በግምገማው ክልከላ ቅድሚያ ያገኛል። የመጀመሪያው ተዛማጅ ክልከላ ጥያቄውን ውድቅ ያደርጋል። ክልከላ ካልተገኘ የመጨረሻው ተዛማጅ የፈቃድ እጩ ግቤት ከተወሰነ የመጠን ገደብ ጋር ይመሳከራል። እነዚህን ገላጭ ፋይሎች ለማተም፣ የአገልግሎት ጊዜያቸውን ለማብቃትና ለመሻር `iroha app space-directory manifest`ን ይጠቀሙ። ፈራሚው ከሚከተሉት ፈቃዶች አንዱ ያስፈልገዋል፦

| ፈቃድ | የተፈጻሚነት ወሰን |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | በአንድ የውሂብ ቦታ ያሉ ሁሉም ገላጭ ፋይሎች |
| `CanPublishSpaceDirectoryManifestForUaid` | በአንድ የውሂብ ቦታ ያለ አንድ UAID |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | በአንድ የውሂብ ቦታ ውስጥ ከአንድ የተለዋጭ ስም ጎራ ጋር የተሳሰሩ መለያዎች |

### የተመሰጠረ የአገልግሎት ሁኔታ {#encrypted-service-state}

የSoracloud አገልግሎት ሁኔታ ያልተመሰጠሩ እሴቶችንም ሆነ ደንበኛው ከመላኩ በፊት የመሰጠራቸውን እሴቶች ይቀበላል። ከታች ያሉት የውሂብ መዋቅር መግለጫዎች በFHE የሚሠሩ ሥራዎችን ይገልጻሉ። እነዚህን ሥራዎች በአካባቢዎ ገንብተው ትክክለኛነታቸውን ማረጋገጥና ከላይ በተጠቀሱት ገደቦች ውስጥ በTaira ላይ መጠቀም ይችላሉ፦

| የውሂብ መዋቅር መግለጫ | የሚቆጣጠረው |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1` ከ`FheCiphertext` ጋር | በአንድ የሁኔታ ቁልፍ ቅድመ ቅጥያ ሥር ያሉት እሴቶች በFHE የተመሰጠሩ ጽሑፎች መሆናቸውን ይገልጻል። |
| `FheParamSetV1` | ዘዴውን፣ የውስጥ ሥርዓቱን፣ የሞዱለሶችን ሰንሰለት፣ የፖሊኖሚያሉን ዲግሪ፣ የቦታዎችን ብዛት፣ የታለመውን የደህንነት ደረጃ፣ የሕይወት ዑደቱንና የግቤቶቹን የሃሽ ውጤት ይጠቅሳል። |
| `FheExecutionPolicyV1` | የተመሰጠረና ያልተመሰጠረ ውሂብ መጠንን፣ የግብዓቶችና የውጤቶች ብዛትን፣ የማባዛት ጥልቀትን፣ የማዞርና የቡትስትራፕ ክዋኔዎችን እንዲሁም ቁጥሮችን የማጠጋጋት ዘዴን ይገድባል። |
| `FheGovernanceBundleV1` | የቅበላ መስፈርቶች መሟላታቸውን ለማረጋገጥ አንድ የግቤቶች ስብስብን ከአንድ የአፈጻጸም ፖሊሲ ጋር ያጣምራል። |
| `FheJobSpecV1` | በተመሰጠረ ውሂብ የሁኔታ ቁልፎችና የምስጠራ ማሰሪያ እሴቶች ላይ የሚከናወንና ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት የሚሰጥ የ`Add`፣ `Multiply`፣ `RotateLeft` ወይም `Bootstrap` ሥራን ይገልጻል። |
| `CiphertextQuerySpecV1` | አገልግሎቱን፣ ትስስሩን፣ የቁልፍ ቅድመ ቅጥያውን፣ የውጤት ብዛት ገደቡን፣ የሜታዳታውን ደረጃና እንደ አማራጭ የሚቀርብ የመካተት ማስረጃን በመጥቀስ የተመሰጠረ ውሂብ ብቻ ለያዘ ሁኔታ የንባብ ጥያቄ ያቀርባል። |
| `DecryptionRequestV1` | ምስጠራን ለመፍታት ሥልጣን ያለውን ወገን በሚወስነው ፖሊሲ መሠረት ከአንድ የተመሰጠረ ውሂብ የምስጠራ ማሰሪያ እሴት ጋር የተያያዘው ውሂብ እንዲገለጥ ይጠይቃል። |

`FheJobSpecV1::validate_for_execution` ሥራው ተቀባይነት ከማግኘቱ በፊት ሥራው፣ የአፈጻጸም ፖሊሲውና የግቤቶቹ ስብስብ እርስ በርሳቸው መጣጣማቸውን ያረጋግጣል። በተጨማሪም ለየክዋኔው የተወሰኑ ደንቦችን ያስከብራል። መደመርና ማባዛት እያንዳንዳቸው ቢያንስ ሁለት ግብዓቶችን፣ ማዞርና ቡትስትራፕ ደግሞ እያንዳንዳቸው አንድ ግብዓት ብቻ ይፈልጋሉ። የተጠየቀው ጥልቀት፣ የማዞርና የቡትስትራፕ ክዋኔዎች ብዛት፣ የግብዓቶች ብዛት፣ የይዘቱ የባይት ብዛትና ለተመሳሳይ ግብዓት ሁልጊዜ አንድ የሆነው የውጤት መጠን በፖሊሲው ገደቦች ውስጥ መሆን አለባቸው። የተመሰጠረ ውሂብ የንባብ ጥያቄ ውጤቶች ያልተመሰጠሩ ረድፎችን መመለስ የለባቸውም።

UAID የተመሰጠረው ውሂብም ሆነ የFHE ፖሊሲው ራሱ አይደለም። የመለያ ችሎታዎች ቋሚ መሠረት ሲሆን መለያውን፣ ምንጫቸውን የማይገልጹ መታወቂያዎች የባለቤትነት ምዝገባዎችንና ለአገልግሎት ወይም ለውሂብ ቦታ የሥራ ፍሰት ፈቃድ የሚሰጡ የSpace Directory ትስስሮችን ለማግኘት ያገለግላል። የFHE የውሂብ መዋቅር መግለጫዎች የተመሰጠረ ይዘትን ቅበላና አፈጻጸም ለብቻው ይቆጣጠራሉ። ለዚህም የግቤቶች ስብስቦችን፣ የአፈጻጸም ፖሊሲዎችን፣ የተመሰጠረ ውሂብ የምስጠራ ማሰሪያ እሴቶችንና ምስጠራን ለመፍታት ሥልጣን ያለውን ወገን የሚወስኑ ፖሊሲዎችን ይጠቀማሉ።

ለዚህ የሚያገለግሉት የTorii መገናኛዎች የሚከተሉትን ያካትታሉ፦

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

የውሂብ መዋቅር መግለጫዎቹ የትኛው ሜታዳታ ይፋ ሊሆን እንደሚችል በግልጽ ይወስናሉ። የUAID ትስስሮች፣ ምንጫቸውን የማይገልጹ መታወቂያዎች ምዝገባዎች፣ የገላጭ ፋይሉ የሕይወት ዑደት፣ የሁኔታ ቁልፎች የሃሽ ውጤቶች፣ የተመሰጠረው ውሂብ መጠንና የምስጠራ ማሰሪያ እሴቶች፣ የፖሊሲ ስሞች፣ የግቤት ስብስቦች ስሪቶች፣ የሥራው ክዋኔዎች፣ የውጤት ሁኔታ ቁልፎችና ውሂብ እንዲገለጥ የቀረበው ጥያቄ ሜታዳታ ሊታዩ ይችላሉ። ያልተመሰጠሩ የመታወቂያ እሴቶች፣ ምስጠራው የተፈታው ሁኔታ፣ የሞዴሉ ግብዓቶችና ውጤቶች እንዲሁም የFHE ሚስጥራዊ ቁልፎች በእነዚህ ይፋዊ የንባብ ጥያቄ መዝገቦች ውስጥ አይካተቱም።

## የአሠራር ማረጋገጫ ዝርዝር {#operational-checklist}

- በታለመው የTorii ኖድ ላይ `/openapi.json` ተጠቅመው የተፈጠሩትን የአገልግሎት ምድቦች ያረጋግጡ። የአካባቢውን ይፋዊ የSoraFS CID እና የታወቁ አድራሻዎችን መስመሮች በቀጥታ ይፈትሹ።
- የSoracloud ማሰማሪያ ገላጭ ፋይሎችን፣ የSoraFS ገላጭ ፋይሎችን፣ የSoraDNS ስም ፈቺዎችና የSoraNet መልእክት ተቀብለው የሚያስተላልፉ ኖዶች ማውጫ ግቤቶችን እንዲሁም የDA የመሰካት ፍላጎት መግለጫዎችን ወይም የተገኝነት የምስጠራ ማሰሪያ እሴቶችን በአስተዳደር ረገድ ልዩ ጥንቃቄ እንደሚፈልጉ ይቁጠሩ።
- በአንድ አውታረ መረብ ውስጥ ላሉ አረጋጋጮች ሁሉ አንድ ዓይነት የSORA Nexus መገለጫ ይጠቀሙ።
- በየኖዱ እንደ አጋጣሚው በሚመረጡ ዱካዎች ላይ ከመመሥረት ይልቅ የInrou ሥር ማውጫና ውሂብ ማከማቻ ቮልዩሞችን በገላጭ ፋይሎች ውስጥ ያስፍሩ።
- የይዘት ተለዋጭ ስሞችን ወደ ሥራ ከማስገባትዎ በፊት የSoraFS ማስረጃ ማረጋገጫን ይጠቀሙ።
- የSumeragi ብሎክ አካል ሁኔታንና የጎደለ ይዘት መልሶ የማግኘት ሂደትን፣ የSoraFS መግቢያ በር ውድቅ የሚያደርጋቸውን ጥያቄዎች፣ የSoraDNS RAD ወቅታዊነትንና የSoracloud ስርጭት ሂደት በአግባቡ እየተካሄደ መሆኑን ይከታተሉ።
- ይፋዊውን የሙከራ መረብ ለመጠቀም የTaira መገለጫን ይጠቀሙና ከ[ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md) ይጀምሩ።

እነዚህንም ይመልከቱ፦

- [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md)
- [የውሂብ ክስተት ማጣሪያዎች](/am/blockchain/filters.md#data-event-filters)
- [የንባብ ጥያቄዎች ማጣቀሻ](/am/reference/queries.md#nexus-data-availability-and-packages)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው መደበኛ የTaira አረጋጋጭ ውቅር](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
