---
translation_locale: am
translation_source: /reference/torii-endpoints.md
translation_source_hash: df7f684fe52e56fc145883bb687cf91cf4d654a9143eb45b57ae05bb2f23ef3d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Torii የመጨረሻ ነጥቦች {#torii-endpoints}

Torii የ Iroha 3 HTTP፣ SSE እና WebSocket ጌትዌይ ነው። ከመዝገቡ ጋር የሚገናኙ APIs እና የኦፕሬተር መጨረሻ ነጥቦችን ያቀርባል።

አሁን ያሉት የፕሮቶኮል ህጎች -

- ነጠላ ፕሮቶኮል-መደበኛ ሁለትዮሽ ቅርጸት Norito ነው።
- ሁለቱንም ውክልናዎች የሚያቀርቡ የመገናኛ ነጥቦች ጥያቄው የ`Accept` ራስጌ ከሌለው ወይም ዜሮ ያልሆነ ጥራት ያላቸው `*/*` ወይም `application/*` ክልሎች ብቻ ካሉት በJSON ይመልሳሉ፤ ለNorito `Accept: application/x-norito` ይላኩ
- መለኪያዎች በፕሮሜቲየስ ቅርጸት ይጋለጣሉ

ለቅርጸት ዝርዝሮች፣ የይዘት ድርድር፣ የአቀማመጥ ባንዲራዎች፣ የመርሃግብር ምስጠራ ሃሽ እና Norito RPC መመሪያ [Norito ማጣቀሻ](/am/reference/norito.md) ይመልከቱ።

## የተለመዱ የመጨረሻ ነጥቦች {#common-endpoints}

|የመጨረሻ ነጥብ|አቀራረብ|ዓላማ|
| -------------------------------- | -------------- | ---------------------------------------------------------------- |
|`POST /v1/pipeline/transactions`|Norito|የተፈረመ ግብይት ያስገቡ|
|`POST /v1/query`|Norito|የተፈረመ ጥያቄ ያስገቡ|
|`GET /v1/events/ws`|WebSocket|ለክስተት ዥረቶች ይመዝገቡ|
|`GET /v1/events/sse`|SSE|በ SSE ላይ ለክስተት ዥረቶች ይመዝገቡ|
|`GET /v1/blocks/stream`|WebSocket|በዥረት መልቀቅ የተጠናቀቁ ብሎኮች|
|`GET /v1/peers`|JSON|በመስመር ላይ ያሉ የአቻ መታወቂያዎች፤ የኦፕሬተር ጥያቄ ፊርማ ይፈልጋል|
|`GET /livez`|ጽሑፍ|ሂደት-ብቻ ሕያውነት; የፕሮቶኮል ዝግጁነትን አያመለክትም|
| `GET /readyz` | ጽሑፍ | የመግባባት መቀበል እና የbeacon ጥበቃ ሲገኙ ዝግጁ ነው፤ በአደጋ ጊዜ Fast ጅምር ወቅት ወይም የተዋቀረ ISO 20022 ድልድይ የኦዲት መዝገቦችን በቋሚነት ማስቀመጥ በማይችልበት ጊዜ `503` |
| `GET /health` | ጽሑፍ | የTorii ሕያውነት፤ `Healthy` ይመልሳል |
|`GET /v1/api/version`|ጽሑፍ|ቀኖናዊ የተፈረመ-ብሎክ የማስተላለፊያ ቅርጸት ስሪት፤ ከgenesis በፊት `503`|
| `GET /status` | Norito ወይም JSON | የከፍተኛ ደረጃ የምርመራ ሁኔታ |
| `GET /metrics` | Prometheus | የPrometheus መለኪያ ሰብሳቢ መገናኛ ነጥብ |
|`GET /v1/schema`|JSON|የውሂብ-ሞዴል መርሃግብር ነጥብ-በ-ጊዜ ውሂብ እይታ ሲነቃ በኖድ ያገለግላል|
|`GET /openapi.json`|JSON|በማከማቻው ውስጥ የተቀመጠ OpenAPI ውል፣ ወደዚህ ግንባታ የካታሎግ መንገዶች የተከረከመ|
|`GET /v1/parameters`|JSON|የኖድ መለኪያ ነጥብ-በጊዜ ውሂብ እይታ|
|`GET /v1/node/capabilities`|JSON|የኖድ ችሎታ እና የውሂብ-ሞዴል ሜታዳታ|
|`GET /v1/time/now`|JSON|ኖድ የአካባቢ ስርዓት ሰዓት ነጥብ-በ-ጊዜ ውሂብ view|
|`GET /v1/time/status`|JSON|የጊዜ ማመሳሰል ሁኔታ፤ የኦፕሬተር ጥያቄ ፊርማ ይፈልጋል|
| `GET /v1/configuration`          | JSON           | የኖዱ ቅንብሮች ([የኦፕሬተር ፊርማ](#operator-request-protocol))             |

ለ SSE ጥያቄ፣ ቤተኛ ዥረቱን እና የተተየበ ተተኪ አማራጩን ያስተዋውቁ -

```http
Accept: text/event-stream, application/json
```

Torii በመጀመሪያ በጥያቄው ንብርብር ላይ የ JSON ወይም Norito ውክልና ይደራደራል፣ ከዚያም ቤተኛ `text/event-stream` ምላሽን ያረጋግጣል። ስለዚህ `text/event-stream` ብቻ መላክ በ `406` ውድቅ ይደረጋል; [የዥረት-ክስተቶች የተግባር መመሪያ](/am/cookbook/stream-events.md) ሙሉውን ራስጌ ይጠቀማል.

`/openapi.json` ለOpenAPI ትንበያ ምልክት ለተደረገባቸው የካታሎግ መንገዶች በማከማቻው ውስጥ የተቀመጠ ውል ነው። `/livez`፣ `/health` እና `/readyz`ን ያካትታል። ከዒላማ ኖድዎ ከሚቀርበው ሰነድ የመንገድ ደንበኞችን ያመነጩ፣ ምርመራዎቹንም በቀጥታ ያረጋግጡ። ትክክለኛው የበይነገጽ ወሰን በግንባታ ባህሪያትና በሥራ ጊዜ ውቅር ይወሰናል። ያንን የቀጥታ ሰነድ ለመጫን፣ የJSON መንገዶችን ለመሞከር፣ የcurl ጥያቄዎችን ለመቅዳትና ከአሁኑ ስኪማ የደንበኛ ኮድ ለማመንጨት [የTorii API ኮንሶል](/am/reference/torii-api-console.md) ይጠቀሙ።

እያንዳንዱ በካታሎግ የተደገፈ OpenAPI ክዋኔ `x-iroha-route-auth` ነገርን ያካትታል። በካታሎግ የተደገፉ MCP መሳሪያዎች ከ `_meta["iroha/routeAuth"]` ጋር ተመሳሳይ ውል ያጋልጣሉ። ሁለቱም ትንበያዎች `schemaVersion`፣ `stableRouteId`፣ `authentication` እና `admission` ይይዛሉ። ስሪት `1`ን እንደ ትክክለኛ ውል ይያዙት የማረጋገጫ ወይም የመግቢያ መለያዎቹ እንዴት መተርጎም እንዳለባቸው ከመገመት ይልቅ የማይደገፍ `schemaVersion` ውድቅ ያድርጉ። የመንገዱ ሜታዳታ የጥያቄውን ወሰን ይገልጻል; በዚያ ድንበር የሚፈለጉትን ምስክርነቶች አይተካም.

## የቀጥታ Taira መንገዶችን ይሞክሩ {#try-live-taira-routes}

ይፋዊው Taira testnet የመተግበሪያ ደንበኞች ለተነባቢ-ብቻ አሰሳ የሚጠቀሙበትን ተመሳሳይ Torii JSON ገጽ ያጋልጣል። እነዚህ ትዕዛዞች ቁልፎችን አያስፈልጋቸውም -

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

አሁን ካለው የአለም ሁኔታ አንጻር የግብአት ንባቦችን ይሞክሩ -

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

ይፋዊ የቴስትኔት መስመር `502` ከተመለሰ፣ ጊዜው ካለፈ ወይም የሳቹሬትድ ወረፋን ሪፖርት ካደረገ፣ እንደ የመጨረሻ ነጥብ ተገኝነት ችግር አድርገው ይያዙት እና የደንበኛ ኮድዎን ከማረምዎ በፊት በኋላ እንደገና ይሞክሩ።

## የጋራ መግባባት እና የሶፍትዌር ማስፈጸሚያ አካባቢ የመጨረሻ ነጥቦች {#consensus-and-runtime-endpoints}

ከታች ያለ እያንዳንዱ የSumeragi መንገድ የኦፕሬተር ጥያቄ ፊርማ ይፈልጋል። የሁኔታ፣ የምርመራ፣ የዥረት፣ የመስመር፣ የቁልፍና የመለኪያ መንገዶች በተጨማሪ ቴሌሜትሪ የነቃበት ግንባታ ይፈልጋሉ። የሶፍትዌር ማስፈጸሚያ አካባቢ ማሻሻያ፣ የልቀት እና የአደጋ መገደብ መንገዶችም የኦፕሬተር ጥያቄ ፊርማ ይፈልጋሉ፤ `GET /v1/runtime/abi/active` እና `GET /v1/runtime/metrics` ነጠላ ፕሮቶኮል-መደበኛ የመለያ ጥያቄ ፊርማ ይፈልጋሉ፣ `GET /v1/runtime/abi/hash` ደግሞ ለሁሉም ክፍት ነው።

|የመጨረሻ ነጥብ|አቀራረብ|ዓላማ|
| ----------------------------------------- | -------------- | ------------------------------------------------------- |
|`GET /v1/sumeragi/status`|Norito ወይም JSON|ባለስልጣን መቀነስ-ባለቤትነት ስምምነት ሁኔታ|
|`GET /v1/sumeragi/diagnostics`|JSON|ስልጣን የሌለው የሶፍትዌር ማቀነባበሪያ የስራ ፍሰት፣ ወረፋ እና የማስፈጸሚያ መስመር ምርመራዎች|
|`GET /v1/sumeragi/status/sse`|SSE|ቀጣይነት ያለው ስልጣን ያለው የጋራ መግባባት ሁኔታ ዥረት|
| `GET /v1/sumeragi/lanes` | Norito ወይም JSON | commit የተደረጉ የዓለም አቀፍ ሰንሰለት መስመሮች እና የዚህ ኖድ የመስመር ኢንስታንስ ሁኔታ |
|`GET /v1/sumeragi/consensus-keys`|JSON|ንቁ የጋራ መግባባት ቁልፎች|
|`GET /v1/sumeragi/bls-keys`|JSON|ንቁ BLS የጋራ ስምምነት ቁልፎች|
|`GET /v1/sumeragi/params`|JSON|የአሁኑ በሰንሰለት ላይ Sumeragi መለኪያዎች|
|`GET /v1/sumeragi/evidence`|JSON|የማስረጃ መዝገቦች፣ እንደ አማራጭ በመጠይቅ ሕብረቁምፊ ተጣርተው|
|`GET /v1/sumeragi/evidence/count`|JSON|የማስረጃ መዝገብ ቆጠራ|
|`GET /v1/runtime/abi/active`|JSON|ንቁ የሶፍትዌር ማስፈጸሚያ አካባቢ ABI ገላጭ|
|`GET /v1/runtime/abi/hash`|JSON|ንቁ የሶፍትዌር ማስፈጸሚያ አካባቢ ABI ምስጠራ ሃሽ|
|`GET /v1/runtime/metrics`|JSON|የሶፍትዌር ማስፈጸሚያ አካባቢ መለኪያዎች ነጥብ-በ-ጊዜ የውሂብ እይታ|
| `GET /v1/runtime/upgrades` | JSON | ኮሚት የተደረገ የማስፈጸሚያ አካባቢ ምርጫ፣ የሚያረጋግጥ ኮሚቴ እና የተመዘገቡ የለውጥ ስብስቦች |
|`POST /v1/runtime/upgrades/propose`|JSON|የሶፍትዌር ማስፈጸሚያ አካባቢ ለውጥ ስብስብን የሚያቅድ የSORA ፓርላማ ሀሳብ ረቂቅ ያዘጋጁ|
| `POST /v1/runtime/upgrades/attest/{id}` | JSON | ለታቀደ የለውጥ ስብስብ የዚህን ኖድ ምስክርነት ይፈርሙ |
| `GET /v1/runtime/release` | JSON | የዚህ ኖድ የልቀት ማጠቃለያ ሃሽ እና commit የተደረጉትን እና የታቀዱትን የሶፍትዌር ማስፈጸሚያ አካባቢ ምርጫዎች ይፈጽም እንደሆነ |
| `GET /v1/runtime/containments` | JSON | የሶፍትዌር ማስፈጸሚያ አካባቢ ፍቺዎች የተመዘገቡ የአደጋ ጊዜ መገደቦች |
|`POST /v1/runtime/upgrades/cancel/{id}`|JSON|የታቀደ የለውጥ ስብስብን የሚያነሳ የSORA ፓርላማ ሀሳብ ረቂቅ ያዘጋጁ|

የሀሳብ፣ የመሰረዝ እና የማረጋገጫ መንገዶች ኦፕሬተሩ እንዲፈርም እና እንዲያስገባ መመሪያዎችን ይመልሳሉ፤ ራሳቸው አስተዳደርን አይፈጽሙም። የታቀደ የለውጥ ስብስብ በሚጸናበት ከፍታ የሚነቃው እያንዳንዱ የኮሚቴ አባል ለአሁኑ ኮሚቴ ማረጋገጫ ከሰጠ እና የማሳወቂያ ጊዜው በኮሚት በተደረገ ጊዜ ካለፈ ብቻ ነው፤ አለበለዚያ ይቋረጣል፤ ፈጽሞም አይተገበርም። የአስቸኳይ ጊዜ መቆጣጠሪያ ፈቃዱ ኮሚት ከተደረገ በኋላ ባለው ብሎክ ውስጥ ተግባራዊ ይሆናል። በጠባብ ወሰን የተገደበ ማጠናቀቅን እየጠበቀ መቀበልን ሊዘጋ ይችላል።

## የመተግበሪያና የSORA Nexus መንገድ ቤተሰቦች {#app-and-sora-route-families}

Torii የመተግበሪያ መዳረሻ ባህሪያትን ይዞ ሲገነባ ለአሳሾች፣ ለSORA Nexus አገልግሎቶች፣ ለድልድይ ሂደቶች፣ ለማስረጃዎችና ለማከማቻ ተጨማሪ የJSON ቤተሰቦችን ያቀርባል። እነዚህ ቤተሰቦች በሁሉም የአውታረ መረብ መገለጫ ላይ ሁሉም አይነቁም።

`/openapi.json` በውስጡ ለያዛቸው ክዋኔዎች ስልጣን ያለው ምንጭ ነው እንጂ ሂደቱ ለሚጭናቸው መንገዶች ሁሉ አይደለም። ለተፈጠሩ SDKs ብቻ የሚቀርቡ ወይም ጨርሶ ያልተተነበዩ የካታሎግ መንገዶች ተጭነዋል ነገር ግን በውስጡ የሉም። በተሰካው ኮሚት እነዚህ የKaigi ጥሪ መንገዶችን፣ `/v1/app-api/*`ን፣ በ`/v1/kagemusha/{scheme}/wallets/*` ስር ያሉ የKAGEMUSHA የቦርሳ ንባቦችን እንዲሁም ይፋዊ የSoraFS `/sorafs/cid/*` እና `/.well-known/sorafs/manifest` መንገዶችን ያካትታሉ። እነዚያን መንገዶች በቀጥታ ይመርምሩ።

|መንገድ ቤተሰብ|ዓላማ|
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
|`/v1/accounts/*`፣ `/v1/domains/*`፣ `/v1/assets/*`|JSON ያነባል፣ ረዳቶችን ይጠይቃል፣ የመሳፈሪያ ረዳቶች፣ እና የፖርትፎሊዮ ወይም የያዥ እይታዎች|
|`/v1/nfts/*`፣ `/v1/rwas/*`፣ `/v1/confidential/*`|NFT፣ የገሃዱ ዓለም ንብረት እና ሚስጥራዊ የንብረት እይታዎች|
|`/v1/aliases/*`፣ `/v1/assets/aliases/*`፣ `/v1/sns/*`፣ `/v1/identifiers/*`|ስም፣ ተለዋጭ ስም እና መለያ ጥራት|
|`/v1/explorer/*`|አሳሽ ላይ ያተኮረ መለያ፣ ንብረት፣ ብሎክ፣ ግብይት፣ መመሪያ፣ መለኪያ እና የዥረት እይታዎች|
|`/v1/transactions/*`፣ `/v1/pipeline/*`፣ `/v1/iso20022/*`|የግብይት ታሪክ፣ የሶፍትዌር ሂደት የስራ ፍሰት መልሶ ማግኛ ወይም ሁኔታ፣ እና ISO 20022 ረዳቶች|
|`/v1/contracts/*`|የኮንትራት ኮድ፣ ማሰማራት፣ ጥቅል፣ ጥሪ፣ እይታ፣ ክስተት፣ እንቅስቃሴ፣ ጥቅል እና የሁኔታ መንገዶች|
|`/v1/multisig/*`፣ `/v1/controls/*`|Multisig ፕሮፖዛል፣ ማጽደቆች እና የዝውውር መቆጣጠሪያ ረዳቶች|
|`/v1/bridge/*`፣ `/v1/ledger/*`፣ `/v1/proofs/*`|የመጨረሻው፣ የስቴት ማረጋገጫ፣ የብሎክ ማረጋገጫ፣ የማረጋገጫ ማቆየት እና የማረጋገጫ መጠይቅ መንገዶች|
|`/v1/da/*`|የውሂብ ተገኝነት ማስገቢያ፣ ቴክኒካል መገለጫዎች፣ የማረጋገጫ ፖሊሲዎች፣ ክሪፕቶግራፊያዊ ኮሚትመንቶች እና የፒን አላማዎች|
| `/v1/zk/*` | የZK ሥሮች፣ የማስረጃ ማረጋገጥ፣ ድምፅ ቆጠራ፣ የማረጋገጫ ቁልፎች፣ የማስረጃ መዝገቦችና አባሪዎች |
|`/v1/gov/*`፣ `/v1/ministry/*`|የአስተዳደር ሀሳቦች፣ የድምጽ መስጫ ወረቀቶች፣ የምክር ቤት ሁኔታ፣ የተጠበቁ የስም ቦታዎች፣ የአጀንዳ ሀሳቦች፣ ድንጋጌ እና ማጠናቀቂያ|
| `/v1/nexus/*`፣ `/v1/sccp/*` | የSORA Nexus የውሂብ ቦታ፣ የመስመርና የcross-chain ማስረጃ ረዳቶች |
|`/v1/musubi/*`|Musubi የጥቅል መዝገብ ቤት ንባብ እና መመሪያ ገንቢዎች|
|`/v1/subscriptions/*`|የደንበኝነት ምዝገባ ዕቅዶች፣ የደንበኝነት ምዝገባ የሕይወት ዑደት፣ አጠቃቀም እና ቻርጅ ረዳቶች|
|`/v1/sorafs/*`፣ `/sorafs/*`፣ `/.well-known/sorafs/*`|SoraFS የአቅራቢ ግኝት፣ የአቅም ማረጋገጫዎች፣ መሰካት፣ ማከማቻ ማምጣት እና ይፋዊ ይዘት ማገልገል|
| `/v1/soracloud/*`፣ `/v1/soradns/*`፣ `/api/*` | የSoraCloud አገልግሎት የሕይወት ዑደት፣ የግል ስሌት/ሞዴል ሂደቶች፣ ክፍት ማግኛ እና የተስተናገደ መተግበሪያ ማዘዋወር |
|`/v1/connect/*`፣ `/v1/vpn/*`|Iroha ክፍለ ጊዜዎችን፣ WebSocket መጓጓዣን፣ VPN ክፍለ-ጊዜዎችን፣ መገለጫዎችን እና የደረሰኞችን ያገናኙ|
|`/v1/app-api/*`፣ `/v1/api/*`፣ `/v1/content/*`|የመተግበሪያ API ማሰሪያዎች እና ጥቅል/CID የተደገፈ የይዘት ማዘዋወር|
|`/v1/operator/*`፣ `/v1/mcp`|የኦፕሬተር ማረጋገጫ እና ቤተኛ MCP JSON-RPC ድልድይ|
| `/v1/kagemusha/*`፣ `/v1/repo/*`፣ `/v1/space-directory/*`፣ `/v1/ram-lfe/*` | የKAGEMUSHA ምዝገባ እና የቦርሳ የመጨረሻነት ንባቦች፣ የዳግም ግዥ ስምምነቶች፣ የውሂብ ቦታ ማኒፌስቶች እና [የRAM-LFE ረዳቶች](/am/blockchain/ram-lfe.md#torii-routes) |
|`/v1/kaigi/*`፣ `/v1/webhooks/*`፣ `/v1/notify/*`፣ `/v1/telemetry/*`|ትብብር፣ ዌብ መንጠቆ፣ የግፋ ማሳወቂያ እና የቀጥታ የቴሌሜትሪ ውህደቶች|

## የስብስብ መጠይቆች {#collection-queries}

እነዚህ ስብስቦች አንድ የመጠይቅ ቋንቋ እና የገጽ ኤንቨሎፕ ይጋራሉ። ሁለቱም ዘዴዎች ባሉበት `GET` እና `POST …/query` የመጠይቅ ትርጉምን ይጋራሉ፤ `aggregate`ን የሚቀበለው `POST` ብቻ ነው። ለሬፖ ስምምነቶች `POST` ቀኖናዊ የመለያ ፊርማ ይፈልጋል፤ `GET` ደግሞ ያልተፈረሙ ንባቦችን ይፈቅዳል፦

| ስብስብ | ዝርዝር | መጠይቅ |
| --- | --- | --- |
|ጎራዎች|`GET /v1/domains` |`POST /v1/domains/query` |
|መለያዎች |`GET /v1/accounts` |`POST /v1/accounts/query` |
| የንብረት ፍቺዎች | `GET /v1/assets/definitions` | `POST /v1/assets/definitions/query` |
|NFTs |`GET /v1/nfts` |`POST /v1/nfts/query` |
| የRWA ዕጣዎች | `GET /v1/rwas` | `POST /v1/rwas/query` |
| የመለያ ቀሪ ሒሳቦች | `GET /v1/accounts/{account_id}/assets` | `POST /v1/accounts/{account_id}/assets/query` |
| የንብረት ያዢዎች | `GET /v1/assets/{definition_id}/holders` | `POST /v1/assets/{definition_id}/holders/query` |
| የንብረት እንቅስቃሴዎች | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
|ግብይቶች | — |`POST /v1/transactions/query` |
| የመለያ ግብይቶች | `GET /v1/accounts/{account_id}/transactions` | `POST /v1/accounts/{account_id}/transactions/query` |
|የሬፖ ስምምነቶች |`GET /v1/repo/agreements` |`POST /v1/repo/agreements/query` |
|የመለያ ፈቃዶች |`GET /v1/accounts/{account_id}/permissions` |`POST /v1/accounts/{account_id}/permissions/query` |
|የደንበኝነት ምዝገባ ዕቅዶች |`GET /v1/subscriptions/plans` |`POST /v1/subscriptions/plans/query` |
| የደንበኝነት ምዝገባዎች | `GET /v1/subscriptions` | `POST /v1/subscriptions/query` |
| የUAID ማኒፌስቶች | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
| የመለያ እንቅስቃሴዎች | `GET /v1/accounts/{account_id}/history` | `POST /v1/accounts/{account_id}/history/query` |
|የውል እንቅስቃሴ |`GET /v1/contracts/activity` |`POST /v1/contracts/activity/query` |
|የውል ክስተቶች |`GET /v1/contracts/events` |`POST /v1/contracts/events/query` |
| ቦንዶች | `GET /v1/bonds` | — |
| የቦንድ መብቶች | `GET /v1/bonds/{bond_id}/entitlements` | — |

ጥያቄዎች `filter` (ለምሳሌ `owned_by = "<I105_ACCOUNT>" and quantity >= 10.5`)፣ `sort` (`-quantity,id`፣ ቢበዛ 8 ቁልፎች)፣ `select` (ቢበዛ 64 መስኮች)፣ `limit`፣ `cursor` እና `include_total` ይቀበላሉ። ገጾች `items`ን፣ አስገዳጅ `next_cursor`ን (ባዶ ያልሆነ ቶከን ወይም `null`) እና ሲጠየቅ ብቻ `total`ን ይይዛሉ። ያልታወቁ መለኪያዎች እና የአካል አባላት በ`invalid_query` ውድቅ ይደረጋሉ።

የፈቃድ ረድፎች ቀጥተኛ እና ከሚና የተወረሱ ስጦታዎችን ጨምሮ `name` እና `payload` ይይዛሉ። የደንበኝነት ዕቅዶች `id`፣ `provider`፣ `billing` እና `pricing` ይይዛሉ። የደንበኝነት ምዝገባዎች `id`፣ `owned_by`፣ በትንሽ ፊደል የተጻፈ `status`፣ የሁኔታ መስኮቻቸው፣ `invoice` እና `plan` ያሏቸው ጠፍጣፋ ረድፎች ናቸው። የUAID ማኒፌስት መዝገቦች በ`items` ውስጥ ናቸው፤ UAID ዱካውን እና ጠቋሚውን ይገድባል።

ግብይቶች፣ የመለያ ግብይቶች፣ የመለያ እንቅስቃሴዎች፣ የንብረት እንቅስቃሴዎች፣ የኮንትራት እንቅስቃሴ እና የኮንትራት ክስተቶች የታሪክ ስብስቦች ናቸው። ረድፎቻቸው አዲሶቹ ቀድመው ይመጣሉ፤ ብጁ መደርደርን፣ `include_total=true`ን እና ድምርን ውድቅ ያደርጋሉ። እያንዳንዱ ገጽ የተገደበ የቅኝት በጀት አለው፤ ስለዚህ ቀጣይነት እየያዘ አጭር ወይም ባዶ ሊሆን ይችላል፤ `next_cursor` `null` እስኪሆን ድረስ ይከተሉት።

የExplorer ምግቦች `GET /v1/explorer/{collection}`ን እና `POST /v1/explorer/{collection}/query`ን በተመሳሳይ የ`filter`፣ `select`፣ `limit` እና `cursor` መቆጣጠሪያዎች እና የገጽ ኤንቨሎፕ ይጠቀማሉ። ምግቦቹ `accounts`፣ `domains`፣ `asset-definitions`፣ `assets`፣ `nfts`፣ `rwas`፣ `blocks`፣ `transactions`፣ `transactions/latest`፣ `instructions` እና `instructions/latest` ናቸው። ነባሪ ገደባቸው 25፣ ከፍተኛው ደግሞ 100 ነው። ቋሚ የአገልጋይ ቅደም ተከተል ይጠብቃሉ፤ ስለዚህ ብጁ መደርደር፣ `include_total=true` እና ድምር ውድቅ ይደረጋሉ። ሰው ሰራሽ የአባልነት ማጣሪያዎች በውጫዊው ጥምረት ውስጥ አንድ የሕብረቁምፊ እኩልነት ይቀበላሉ፦ ለመለያዎች `domain` እና `with_asset`፣ ለNFTs እና ለRWAs `domain`፣ ለግብይቶች `asset_id`፣ ለመመሪያዎች ደግሞ `account` ወይም `asset_id`።

ለምሳሌዎች [የመዝገብ ሁኔታን መጠየቅ](/am/cookbook/query-ledger-state.md)ን፣ ለእያንዳንዱ ስብስብ መስኮች ደግሞ [የስብስብ መጠይቅ ውሉን](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md) ይመልከቱ።

## የመለያ ማረጋገጫ፣ ታይነት እና አሳሽ ጠቋሚዎች {#account-authentication-visibility-and-explorer-cursors}

### የመተግበሪያ መለያ ጥያቄ ፕሮቶኮል {#app-account-request-protocol}

መተግበሪያን የሚመለከቱ መንገዶች ምንም የማረጋገጫ ራስጌዎችን፣ ነጠላ ቀጥተኛ ቁልፍ ማረጋገጫ ወይም ነጠላ ባለብዙ ሲግ ምስክርነትን ይቀበላሉ። እያንዳንዱ የማረጋገጫ ራስጌ ቢበዛ አንድ ጊዜ መታየት አለበት።

ለቀጥታ ማረጋገጫ፣ አራቱንም ራስጌዎች አንድ ላይ ይላኩ -

- `X-Iroha-Account` ትክክለኛው ነጠላ ፕሮቶኮል-መደበኛ ንዑስ ሆሄያት `0x` የመለያ-አድራሻ ሄክስ ወይም ገባሪ ነጠላ ፕሮቶኮል-መደበኛ ASCII መለያ ተለዋጭ ስም። I105 ጽሑፍ እንደ HTTP የመስክ እሴት ደህንነቱ የተጠበቀ አይደለም; ለዚያ መለያ ነጠላ ፕሮቶኮል-መደበኛ የሄክስ አጻጻፍ ይጠቀሙ።
- `X-Iroha-Signature` ጥብቅ የታሸገ-ቤዝ64 ፊርማ ጭነት።
- `X-Iroha-Timestamp-Ms` አንድ ፕሮቶኮል-መደበኛ ያልተፈረመ የአስርዮሽ ዩኒክስ የጊዜ ማህተም በሚሊሰከንዶች ውስጥ፣ በተዋቀረው የተዛባ መስኮት ውስጥ።
- `X-Iroha-Nonce` ከ1 እስከ 256 ሊታተም የሚችል ASCII ባይት (`0x21` እስከ `0x7e`)፣ በድጋሚ ማጫወት መስኮቱ ውስጥ ልዩ።

የተመዘገበው ነጠላ-ቁልፍ መቆጣጠሪያ እነዚህን ትክክለኛ ባይቶች ይፈርማል -

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

ነጠላ ፕሮቶኮል-መደበኛ መጠይቅ ግንባታ ጥሬውን መጠይቅ እንደ `application/x-www-form-urlencoded` (`+` ማለት ቦታ ማለት ነው፣ ጥንዶቹን በመቶኛ ይፈታቸዋል፣ በ `(key, value)` ይለያያል እና እንደገና ኮድ ያደርጋቸዋል። ፕሮቶኮሉ ቢበዛ 64 ዲኮድ የተደረገ ጥንድ እና 64 KiB ጥሬ መጠይቅ ጽሑፍን ይቀበላል። ልክ እንደተላለፈው የውሂብ አካል ባይት በምስጠራ ይሃሽ። በቋሚው ባለ 32-ባይት አውታረ መረብ መታወቂያ እና በአቢይ ሆሄያት ዘዴ መካከል መለያየት አያስገቡ።

የ V1 አረጋጋጩ ከመተንተን በፊት የስልቱን ማስታወሻ በ32 ባይት፣ በመቶኛ የተመሰጠረ የጥያቄ ዱካ በ64 KiB እና ቀጥተኛ መለያ መታወቂያውን በ36 KiB ይሸፍናል። የመለያ ተለዋጭ ስሞች የሶስት የስም ክፍሎች እና መለያዎቻቸው ጥብቅ መዋቅራዊ ገደብ አላቸው። ከዚህ ገደብ ማለፍ የፊርማ ማረጋገጫ ወይም የምንጭ መጠን ከመመደብ በፊት ማረጋገጫው እንዳይሳካ ያደርገዋል።

የመልቲሲግ ተቆጣጣሪ በምትኩ `X-Iroha-Witness`ን እንደ ጥብቅ የታሸገ-ቤዝ64 ነጠላ ፕሮቶኮል-ስታንዳርድ Norito መላክ እና `X-Iroha-Signature`፣ `X-Iroha-Timestamp-Ms` እና `X-Iroha-Nonce` መተው አለበት። `X-Iroha-Account` በዚህ ቅጽ አማራጭ ነው; በሚገኝበት ጊዜ ከምስክሩ ጋር እኩል መሆን አለበት `subject_account`። `CanonicalRequestWitnessV1` `schema_version`፣ `subject_account`፣ `timestamp_ms`፣ `nonce`፣ Iroha `Hash` ትክክለኛ የአውታረ መረብ ጥያቄ ባይት በውሂብ አካል ክሪፕቶግራፊያዊ ዳይጀስት በኩል ግን ያለ ትኩስነት መስኮች እና ቢበዛ 64 አባላት ፊርማዎችን ይዟል። እያንዳንዱ አባል ያለ ፊርማ ድርድር ተመሳሳይ ጭነት ነጠላ ፕሮቶኮል-ስታንዳርድ Norito ኢንኮዲንግ ይፈርማል። የተረጋገጡ አባላት የመለያውን የአሁኑን የብዝሃ ፖሊሲ ማሟላት አለባቸው። የተመሰጠረው ምስክር በ1 MiB ተይዟል።

ምንም የማረጋገጫ ራስጌዎችን ማቅረብ ስም-አልባ መዳረሻን ይመርጣል። ማንኛውንም ከፊል፣ የተደባለቀ፣ የተደጋገመ፣ የተደጋገመ፣ የተበላሸ፣ ያረጀ ወይም በድጋሚ የተጫወተ ማረጋገጫ ማቅረብ ማረጋገጫውን አይሳካም። ወደ ማንነቱ ያልታወቀ ታይነት በጭራሽ አይወድቅም።

### የኦፕሬተር ጥያቄ ፕሮቶኮል {#operator-request-protocol}

በኦፕሬተር የተረጋገጠ ምልክት የተደረገባቸው መንገዶች አራቱንም ነጠላ ራስጌዎች ያስፈልጋቸዋል -

- `x-iroha-operator-public-key` ነጠላ ፕሮቶኮል-መደበኛ Iroha ባለብዙ ሃሽ የህዝብ ቁልፍ።
- `x-iroha-operator-timestamp-ms` ነጠላ ፕሮቶኮል-መደበኛ ያልተፈረመ የአስርዮሽ ዩኒክስ የጊዜ ማህተም በሚሊሰከንዶች ውስጥ።
- `x-iroha-operator-nonce`: ከ 1 እስከ 256 ሊታተም የሚችል ASCII ባይት፣ በድጋሚ ማጫወት መስኮቱ ውስጥ ለዚያ ቁልፍ ልዩ።
- `x-iroha-operator-signature` ጥብቅ የታሸገ-ቤዝ64 ፊርማ ጭነት።

የራስጌ ዋጋዎች በዙሪያው ያለ ነጭ ቦታ መያዝ የለባቸውም። የ ኦፕሬተር ቁልፍ ምልክቶች

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

መንገዱ፣ መጠይቁ፣ አካል፣ የጊዜ ማህተም እና ምስጠራ ኖስ እሴት ህጎች በመተግበሪያው ፕሮቶኮል የሚጠቀሙባቸው ተመሳሳይ ነጠላ ፕሮቶኮል-መደበኛ ህጎች ናቸው። ቁልፉ እንዲሁ አለበት በ `[torii.operator_signatures]` ይቀበሉ በ `allowed_public_keys` ውስጥ ይዘርዝሩት፣ ወይም የኖድ ቁልፉን ሲጠቀሙ `allow_node_key`ን በግልፅ ያንቁ። የድጋሚ አጫውት-መሸጎጫ ሙሌት በ`503 Service Unavailable` በአስተማማኝ ሁኔታ ውድቅ ይሆናል።

ትክክለኛው የጥያቄ ፊርማ ሁል ጊዜ ግዴታ ነው። `[torii.operator_auth].enabled = true`፣ እያንዳንዱ ተራ ኦፕሬተር መንገድ እንዲሁ ትክክለኛ `x-iroha-operator-session` ያስፈልገዋል። `require_mtls = true` ሲሆን፣ ከታመነ መግቢያ `x-forwarded-client-cert` ያስፈልገዋል። ሁለቱም ምክንያቶች የጥያቄ ፊርማውን አይተኩም።

WebAuthn ምዝገባ እና መግቢያ እነዚህን አራት JSON የመጨረሻ ነጥቦችን ይጠቀሙ -

|ዘዴ እና የመጨረሻ ነጥብ|ዓላማ|
| --------------------------------------------- | ---------------------------------------- |
|`POST /v1/operator/auth/registration/options`|WebAuthn የምስክር ወረቀት ምዝገባ ጀምር|
|`POST /v1/operator/auth/registration/verify`|ምስክርነቱን ያረጋግጡ እና ያስቀምጡ|
|`POST /v1/operator/auth/login/options`|WebAuthn ማረጋገጫን ጀምር|
|`POST /v1/operator/auth/login/verify`|ማረጋገጫውን ያረጋግጡ እና ክፍለ ጊዜ ያውጡ|

`torii.operator_auth.tokens`ን በወሰኑ የማስነሻ እሴቶች ያዋቅሩ። ማንኛውም ምስክርነት ከመኖሩ በፊት የመጀመሪያውን ምዝገባ ለመጀመር አንዱን እንደ `x-iroha-operator-token` ይላኩ። ያ ቶከን ተራ የኦፕሬተር መንገድን ፈጽሞ አይፈቅድም፣ እና የአድማጭ `x-api-token` እሴቶች ለዚህ ፍሰት በጭራሽ ጥቅም ላይ አይውሉም። አንዴ ምስክርነት ከተፈጠረ፣ ሌላ ምስክርነት መመዝገብ የተረጋገጠ ክፍለ ጊዜ ያስፈልገዋል። የመግቢያ ማረጋገጫ ከእያንዳንዱ አዲስ ትክክለኛ የአውታረ መረብ ኦፕሬተር ጥያቄ ፊርማ ጋር ለመላክ የክፍለ-ጊዜ ቶከኑን ይመልሳል። ምስክርነቶች በ`<torii.data_dir>/operator_auth/operator_webauthn.json` ስር ይቀጥላሉ።

ISO የ20022 መንገዶች ሁለት ገለልተኛ ቼኮችን ይተገብራሉ። ጥያቄው በመጀመሪያ ይህንን ኦፕሬተር የተፈቀደ ዝርዝር እና የፊርማ ፕሮቶኮል ማለፍ አለበት; የ ISO ተቆጣጣሪው ከዚህ በታች የተገለጸውን ትክክለኛ ተሳታፊ ወይም የኦዲት ሚና ለመያዝ ተመሳሳይ ቁልፍ ይፈልጋል።

### የብሎክቼይን መዝገብ ታይነት እና ኤክስፕሎረር ጠቋሚዎች {#ledger-visibility-and-explorer-cursors}

የመተግበሪያ የመዝገብ ንባቦች ከላይ ያለውን አማራጭ የመተግበሪያ መለያ ድንበር ይጠቀማሉ። ያልተፈረመ ጥያቄ እንደ ክፍት የተዋቀሩ የውሂብ ቦታዎችን ብቻ ያገኛል። ትክክለኛ የተፈረመ ጥያቄ ከጠሪው የአሁኑ UAID ጋር የታሰሩ የውሂብ ቦታዎችን፣ በትክክለኛ `CanReadRestrictedDataspace { dataspace }` ፈቃድ የተሰየመ እያንዳንዱን የተገደበ የውሂብ ቦታ፣ ወይም መለያው `CanReadAllLedgerData` ካለው ሁሉንም መንገዶች ይጨምራል።

ከደዋዩ ፈቃድ ባለቤት ጋር የሚዛመደውን መንገድ ይጠቀሙ -

|ዘዴ እና የመጨረሻ ነጥብ|ማረጋገጫ እና ታይነት|
| ------------------------------------- | --------------------------------------------------------------- |
| `POST /v1/transactions/query` | አማራጭ ቀኖናዊ የመለያ ፊርማ፤ የጠሪውን የውሂብ ቦታ ታይነት ይተገብራል |
|`GET /v1/triggers/completed`|የኦፕሬተር ጥያቄ ፊርማ; የኖድ-አካባቢያዊ ማጠናቀቂያ መዝገቦችን ያነባል|

ያው የታይነት ነገር የመለያ፣ የጎራ፣ የንብረት ትርጉም፣ የንብረት፣ የNFT፣ የRWA፣ የባለቤትና የExplorer ንባቦችን ያጣራል። የሌለ ነገርና ከጠሪው የሚታዩ መንገዶች ውጭ ያለ ነገር ሆነ ተብሎ የማይለዩ ናቸው። commit የተደረገ የግብይትና የመመሪያ ታሪክ የሚታየው ለግብይቱ የተመዘገበ እያንዳንዱ የመንገድ ክፍል ሲታይ ብቻ ነው። ስለዚህ ብዙ የውሂብ ቦታዎችን የሚያካትት ግብይት አንድ የተሳታፊ ክፍል እንኳን ከጠሪው ወሰን ውጭ ሲሆን ይደበቃል፤ የጎደለ፣ ያረጀ ወይም የተበላሸ የማዘዋወር አውድ ለዓለም አቀፍ አንባቢ ብቻ ይታያል።

ስድስቱ በአለም የሚደገፉ የኤክስፕሎረር ስብስቦች ግልጽ ያልሆነ ነጠላ ፕሮቶኮል-ደረጃውን የጠበቀ base64url ቁልፍ ስብስብ ጠቋሚዎችን ይጠቀማሉ። ነባሪው የገጽ ገደብ 25 ነው፣ ከፍተኛው 100 ነው፣ እና አንድ ገጽ ቢበዛ 512 የእጩ ቁልፎችን ይመረምራል። እያንዳንዱ ጠቋሚ ከስብስቡ፣ ማጣሪያዎች፣ ነጠላ ፕሮቶኮል-መደበኛ የመጨረሻ ቁልፍ እና የደዋዩ ከሚታየው መንገድ ከተዘጋጀው ክሪፕቶግራፊያዊ ዳይጀስት ጋር የተሳሰረ ነው፣ ስለዚህ በሌላ መጠይቅ ላይ ወይም የደዋዩ ታይነት ከተቀየረ በኋላ እንደገና ጥቅም ላይ ሊውል አይችልም።

የብሎክ፣ የግብይት፣ የቅርብ ጊዜ ግብይት፣ የመመሪያ እና የቅርብ ጊዜ መመሪያ የታሪክ ጠቋሚዎች በተጨማሪ ኮሚት የተደረገውን የቅጽበታዊ ቅጂ ከፍታ እና የብሎክ ሃሽ ይሰካሉ። ምላሾች የጋራውን የገጽ ኤንቨሎፕ ይጠቀማሉ፦ `items` እና ቅኝቱ ሲጠናቀቅ `null` የሚሆን አስገዳጅ `next_cursor`። የቅጽበታዊ ቅጂው መጋጠሚያዎች ግልጽ ባልሆነው ጠቋሚ ውስጥ ይቆያሉ። ለሌላ መንገድ ወይም የማጣሪያ ስብስብ የተሰጠ ጠቋሚ፣ የተቀየረ የታይነት ዳይጀስት ወይም ኖዱ ከእንግዲህ ሊያረጋግጠው የማይችል ቅጽበታዊ ቅጂ በዝግ ሁኔታ ውድቅ ይደረጋል። ተጠባቂው የሥራ ክር በሚሠራበት ጊዜ የታሪክ ቅኝት በTorii የመጠይቅ መቀበያ ፈቃድ ውስጥ ይቆያል።

የExplorer SSE ዥረቶች የተጣሩ ማጠቃለያዎችን ያወጣሉ፤ የመዝገብ ፈቃዶች ሲቀየሩም ታይነትን እንደገና ያሰላሉ፦ በመቀበያ ጊዜ የነበረ መዳረሻ መጥፋት ምግቡን ይዘጋል፤ በኋላ የተገኘ የውሂብ ቦታ ፈቃድ መሻር ደግሞ ቀጣዩን ውጤት ያጠባል። እንደ `GET /v1/events/sse` ያሉ የክስተት ዥረቶች አንባቢው ዥረቱ ያየውን ማንኛውንም የውሂብ ቦታ ወሰን ሲያጣ ያበቃሉ። ቤተኛው `GET /v1/blocks/stream` መንገድ የተለየ ነው፦ ሙሉ የተፈረሙ ብሎኮችን ያወጣል፣ በግንኙነት ማቋቋሚያው ጊዜ `CanReadAllLedgerData` ይፈልጋል፣ ያ ፈቃድ በኋላ ከተሻረም ይዘጋል። በውሂብ ቦታዎች ለተገደበ ኤክስፕሎረር ቤተኛውን ዥረት አይጠቀሙ።

## ISO 20022 ድልድይ {#iso-20022-bridge}

Torii የISO 20022 ድልድዩን በእያንዳንዱ ግንባታ ውስጥ በ`/v1/iso20022/*` ስር ይጭናል፤ ማስገባቶችን የሚያስተናግደው `torii.iso_bridge.enabled` ሲዘጋጅ ብቻ ነው። ድልድዩ ሆን ተብሎ ወሰን አለው፦ እሱ አጠቃላይ ዓላማ ያለው የISO 20022 የማጽዳት መግቢያ በር አይደለም፣ ነገር ግን የተመረጡ የክፍያ መልዕክቶችን ወደ የተፈረሙ Iroha ዝውውሮች ለመቀየር እና የብሎክቼይን መዝገብ ሁኔታቸውን ለመከታተል የሚደገፍ ንዑስ ስብስብ ነው።

ማንኛውንም ግቤት ከመቀበልዎ በፊት የሚበረክት አካባቢያዊ `torii.iso_bridge.store_dir` ያዋቅሩ። የውቅረት መስኩ አማራጭ ብቻ ነው ስለዚህ ኖድ ለተነባቢ-ብቻ ወይም ለምርመራ አገልግሎት መጀመር ይችላል - እያንዳንዱ የተረጋገጠ ISO ማቅረቢያ ማውጫውን ይፈልጋል፣ እና ጽናት በማይኖርበት ጊዜ ወይም የድጋሚ አጫውት የዘላቂ ስረዛ ምልክት ወይም የበለፀገ ሪከርድ መፃፍ ሳይሳካ ሲቀር እንደገና ሊሞከር የሚችል `503 Service Unavailable` ይመልሳል።

### Torii ISO 20022 የመጨረሻ ነጥቦች {#torii-iso-20022-endpoints}

|ዘዴ እና የመጨረሻ ነጥብ|ዓላማ|
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
|`POST /v1/iso20022/pacs008`|የ FI-ወደ-FI የደንበኛ ክሬዲት ማስተላለፍ ያስገቡ እና ተዛማጅ Iroha የንብረት ማስተላለፍን ይፍጠሩ|
|`POST /v1/iso20022/pacs009`|ለ PvP ወይም ከዋስትናዎች ጋር የተያያዘ የገንዘብ ፈንድ የሚያገለግል FI-ወደ-FI የብድር ዝውውር ያስገቡ|
|`POST /v1/iso20022/pacs002`|በተጓዳኝ ባለቤትነት የተያዘ የክፍያ ሁኔታ ሪፖርት ያቅርቡ; የፋይናንስ ግብይት እልባት የተጠናቀቀ የግብይት ማስረጃ ያስፈልገዋል|
|`POST /v1/iso20022/pacs004`|በተጓዳኝ ባለቤትነት የተያዘ የክፍያ ተመላሽ ያስገቡ|
|`POST /v1/iso20022/camt056`|በአመጣጭ ባለቤትነት የተያዘ የክፍያ ስረዛ ጥያቄ ያስገቡ|
|`POST /v1/iso20022/sese023`|የዋስትና የፋይናንስ ግብይት ማጠናቀቂያ መመሪያ ያስገቡ|
|`POST /v1/iso20022/sese024`|በተጓዳኝ ባለቤትነት የተያዘ የዋስትናዎች የፋይናንስ ግብይት የማጠናቀቂያ ሁኔታ መልእክት ያስገቡ|
|`POST /v1/iso20022/sese025`|በተጓዳኝ ባለቤትነት የተያዘ ዋስትናዎች የፋይናንስ ግብይት ማጠናቀቂያ ማረጋገጫ ያስገቡ|
|`POST /v1/iso20022/colr012`|የዋስትና ምትክ መልእክት ያስገቡ|
|`GET /v1/iso20022/messages/{msg_id}`|ለአንድ መልእክት ነጠላ ፕሮቶኮል-መደበኛ ድልድይ መዝገብ ያንብቡ|
|`GET /v1/iso20022/audit/messages`|የተገናኘውን ግልጽ የመልእክት ኦዲት ቴክኒካል ማኒፌስት ያንብቡ|
|`GET /v1/iso20022/messages/{msg_id}/pacs002`|የአሁኑን የክፍያ ሁኔታ እንደ `pacs.002` XML አድርግ|
|`GET /v1/iso20022/messages/{msg_id}/pacs004`|የ አሁኑን የክፍያ መመለሻ እንደ `pacs.004` XML አድርገዋል|
|`GET /v1/iso20022/messages/{msg_id}/camt029`|የ አሁኑን የ ስረዛ መፍትሄ እንደ `camt.029` XML አድርገው|
|`GET /v1/iso20022/messages/{msg_id}/sese024`|የአሁኑን የፋይናንስ ግብይት ማቋቋሚያ ሁኔታ እንደ `sese.024` XML ያቅርቡ|
|`GET /v1/iso20022/messages/{msg_id}/sese025`|የ አሁኑን የ ፋይናንስ ግብይት ማቋረጫ ማረጋገጫ እንደ `sese.025` XML|

`pacs.008` ማቅረቢያዎች የመልእክት መታወቂያውን፣ የኢንተርባንክ የፋይናንሺያል ግብይት ማቋቋሚያ መጠን፣ ምንዛሪ፣ የፋይናንሺያል ግብይት ማቋቋሚያ ቀን፣ ተበዳሪ እና አበዳሪ IBANs፣ እና ተበዳሪ እና አበዳሪ BICs ማቅረብ አለባቸው። የማመሳከሪያ ውሂብ ሲዋቀር ድልድዩ የመነጨው ግብይት ወደ ሶፍትዌር ማቀነባበሪያ የስራ ሂደት ከመግባቱ በፊት BIC፣ IBAN እና ISO 4217 ምንዛሪ መስቀለኛ መንገዶችን ይፈትሻል።

`pacs.009` ማቅረቢያዎች የንግድ መልእክት መታወቂያ፣ የመልእክት ፍቺ መታወቂያ፣ የፍጥረት ጊዜ፣ የባንክ የፋይናንስ ግብይት ማቋቋሚያ መጠን፣ ምንዛሪ ማቅረብ አለባቸው፣ የፋይናንሺያል ግብይት ማቋቋሚያ ቀን፣ መመሪያ እና መመሪያ ወኪል BICs፣ እና ተበዳሪ እና አበዳሪ IBANs። መልእክቱ `Purp`ን የሚያካትት ከሆነ፣ ድልድዩ በአሁኑ ጊዜ የሚቀበለው የዋስትና-ዓላማ የገንዘብ ድጋፍ ብቻ ነው `Purp=SECU`።

የ`pacs.008` እና `pacs.009` ማስረከቢያ የመጨረሻ ነጥቦች XML ISO የውሂብ መያዣዎችን ወይም በድልድይ ሙከራዎች የሚጠቀሙበትን ጠፍጣፋ የመስክ ቅርጸት ይቀበላሉ። አማራጭ `SplmtryData` መስኮች ዒላማውን Iroha የብሎክቼይን መዝገብ፣ የምንጭ እና የዒላማ መለያ መታወቂያዎችን ወይም አድራሻዎችን እና የንብረት ፍቺ መታወቂያውን መሰካት ይችላሉ። ምላሹ `202 Accepted` ከ`message_id`፣ `transaction_hash`፣ `status`፣ `pacs002_code` እና ከተፈታው መዝገብ/መለያ/ንብረት አውድ ጋር ነው።

### የተሳታፊ ፈቃድ እና የሕይወት ዑደት ባለቤትነት {#participant-authorization-and-lifecycle-ownership}

እያንዳንዱ የነቃ ድልድይ የተሳታፊ ካታሎግ አለው። እያንዳንዱ የተሳታፊ ግቤት ልዩ የተሳታፊ መታወቂያ፣ አንድ ወይም ከዚያ በላይ የኦፕሬተር የህዝብ ቁልፎች፣ አንድ ወይም ከዚያ በላይ የፋይናንስ መለያዎች፣ የተፈቀደ የመገለጫ ስብስብ እና `originator`፣ `counterparty` ወይም ሁለቱም ሚናዎች አሉት። የኦፕሬተር ቁልፎች እና የፋይናንሺያል መለያዎች ከአንድ በላይ ተሳታፊ ሊሆኑ አይችሉም። `audit_admin_keys` በተናጠል ያዋቅሩ; የኦዲት-አስተዳዳሪ ቁልፍ የተሳታፊ ሚውቴሽን ቁልፍ ሊሆን አይችልም።

ሁሉም ISO መንገዶች አዲስ የኦፕሬተር ፊርማ ያስፈልጋቸዋል። ለመጀመሪያው `pacs.008`፣ `pacs.009`፣ `sese.023` ወይም `colr.012` ማስረከቢያ፣ የተረጋገጠው ኦፕሬተር በማመልከቻው ራስጌ `From` የፋይናንስ ማንነት ተለይቶ የሚታወቀው ተሳታፊ መሆን አለበት። የ `To` ማንነት ከ `counterparty` ሚና ጋር ለተዋቀረ ተሳታፊ መፍታት አለበት፣ እና የተመረጠው መገለጫ ለሁለቱም ወገኖች መፍቀድ አለበት። የሚበረክት መግቢያ አመንጪውን፣ ተጓዳኝን፣ የተሳታፊ እና የኦፕሬተርን ቁልፍ እና ዋናውን መገለጫ እና የተከተተ ፊርማ ፖሊሲን ይመዘግባል።

የሕይወት ዑደት ፈቃድ በጠሪው ከተመረጡ እሴቶች ሳይሆን ከዚያ የማይለወጥ መዝገብ ይመነጫል፦

|የሕይወት ዑደት መልእክት|የሚያስፈልግ ተሳታፊ|
| ---------------------------------------------- | -------------------------------------------------- |
|`pacs.002`፣ `pacs.004`፣ `sese.024`፣ `sese.025`|ኦሪጅናል ተጓዳኝ ከ`counterparty` ሚና ጋር|
|`camt.056`|ኦሪጅናል አመንጪ ከ`originator` ሚና ጋር|

ዋናው መገለጫ እና የፊርማ ፖሊሲ ለጠቅላላው የሕይወት ዑደት እንደተሰካ ይቆያል፣ ስለዚህ ደዋዩ ለዝማኔ ደካማ መገለጫ መምረጥ አይችልም። የሚወክል `pacs.002` ኮድ የፋይናንሺያል ግብይት እልባት (`ACSC`፣ `ACCP`፣ `SETT`፣ ወይም `SETTLED`) ዋናውን መዝገብ ወደ እልባት የሚቀይረው Torii የግብይት ማስረጃ ሲያጠናቅቅ ብቻ ነው።

ሁለቱም ኦሪጅናል ወገኖች የመልእክት መዝገቡን እና ያመነጨውን የወጪ መልዕክት ሳጥን ሰነዶች ማንበብ ይችላሉ። የኦዲት የመጨረሻ ነጥብ የሚመለሰው የተረጋገጠው ተሳታፊ አመንጪ ወይም ተጓዳኝ የሆነባቸውን መዝገቦች ብቻ ነው። በተናጠል የተዋቀረ የኦዲት አስተዳዳሪ አለምአቀፍ ተነባቢ-ብቻ የኦዲት እይታን ይቀበላል እና መልዕክቶችን ማስገባት ወይም መለወጥ አይችልም። ያልታወቁ ተሳታፊዎች እና የማይዛመዱ የመልእክት መለያዎች አልተገለጹም።

### የሚበረክት መልሶ ማጫወት ማንነት እና የተፈረሙ የወጭ ሳጥን ሰነዶች {#durable-replay-identity-and-signed-outbox-documents}

የሚበረክት ስረዛ ጠቋሚዎችን እንደገና ማጫወት ጥብቅ የመግቢያ ወሰን ናቸው። Torii ለማይነበብ፣ ከመጠን በላይ መጠን፣ የተሳሳተ ቅርጽ ላለው፣ በተሳሳተ ስያሜ ለተሰየመ፣ የሚጋጭ ወይም በግልጽ ተኳሃኝ ለሆነ ዘላቂ የስረዛ ምልክት ጅምርን ያስወግዳል።. እንዲሁም በግልጽ ተኳሃኝ ያልሆነ የመርሃግብር ስሪት፣ ተሳታፊ፣ መገለጫ ወይም የፊርማ ፖሊሲ አሁን ካለው ውቅር የሌለ፣ ወይም የጎደለ ወይም የማይዛመድ የቀጥታ ዘላቂ ስረዛ ምልክት ያለው የበለፀገ ሪከርድ ያስወግዳል።

ሌሎች የበለጸጉ ሪከርድ ጉዳቶች በተለየ መንገድ ይስተናገዳሉ የማይነበቡ ወይም ከመጠን በላይ ፋይሎች፣ ልክ ያልሆኑ JSON፣ ልክ ያልሆኑ የአሁኑ-መርሃ ግብር መዝገቦች፣ ነጠላ ያልሆኑ ፕሮቶኮል-መደበኛ የፋይል ስሞች እና እርስ በርስ የሚጋጩ የድጋሚ አጫውት ማንነቶች ተመዝግበዋል ወይም ተዘለሉ።. የማይነበብ ወይም ልክ ያልሆነ የአሁኑ-ስሪት የኦዲት መረጃ ጠቋሚ ከተያዙት መዝገቦች እንደገና ይፈጠራል። በግልጽ ተኳሃኝ ያልሆነ የኦዲት-ኢንዴክስ ስሪት ብቻ ጅምርን ያስወግዳል። እያንዳንዱ የተበላሸ የበለፀገ ሪከርድ ፋይል ኖድ እንዳያገለግል ይከለክላል ብሎ ከማሰብ ይልቅ የጅምር ምዝግብ ማስታወሻዎችን ይቆጣጠሩ እና እንደገና የተፈጠረውን የኦዲት ቴክኒካል ማኒፌስት ያስታርቁ።

እያንዳንዱ የተያዘ የበለፀገ መዝገብ የማይለወጥ የተሳታፊ አመጣጥ ይይዛል። የተለየ ዘላቂ የስረዛ ምልክት ማድረጊያ የመልእክት መታወቂያውን፣ ጭነት ምስጠራ ሃሽን፣ የንግድ መልእክት መታወቂያውን እና UETR ለሙሉ ማባዛት TTL የበለጸጉ የመዝገብ ዝርዝሮች ከተቆረጡ በኋላም ይይዛል።

Torii የህይወት ኡደት መልእክት ከመፈረሙ ወይም ከማስኬዱ በፊት የድጋሚ አጫውት መግቢያን ይቀጥላል። ጊዜው ያለፈበት የድጋሚ አጫውት ማንነትን በጭራሽ አያስወጣም። የተዋቀረ አቅም ከሆነ ሙሉ በሙሉ በተጠበቁ መዝገቦች ወይም ጊዜው ያለፈባቸው የድጋሚ አጫውት ማንነቶች ተይዟል፣ ማቅረቢያዎች የህይወት ኡደት ወይም የሂሳብ ሁኔታ ሳይቀየሩ እንደገና ሊሞከሩ የሚችሉ `503 Service Unavailable` ይቀበላሉ።

እያንዳንዱ የመነጨ `pacs.002`፣ `pacs.004`፣ `camt.029`፣ `sese.024` ወይም `sese.025` ሰነድ በእነዚህ የምላሽ ራስጌዎች እንደ `application/xml` ይመለሳል።

|ራስጌ|ትርጉም|
| ------------------------------ | ----------------------------------------------------- |
|`X-Iroha-Iso-Signature-Domain`|ሁልጊዜ `iroha.iso20022.outbound.v2`|
|`X-Iroha-Iso-Signer`|ለተዋቀረው ድልድይ ምስጠራ ፈራሚ ነጠላ ፕሮቶኮል-መደበኛ የህዝብ ቁልፍ|
|`X-Iroha-Iso-Signature`|Base64 ፊርማ በጎራ በተለዩ XML ባይቶች ላይ|

ፊርማውን በ UTF-8 ባይት ቅደም ተከተል `iroha.iso20022.outbound.v2`፣ አንድ ዜሮ ባይት እና ትክክለኛው የምላሽ አካል ላይ ያረጋግጡ። ከማረጋገጥዎ በፊት XML ን እንደገና አያስተካክሉ ወይም መደበኛ አያድርጉት።

### ተጨማሪ ትንታኔ እና የካርታ ስራ ድጋፍ {#additional-parser-and-mapping-support}

የ IVM ISO ረዳት የሚከተለውን የመልእክት ቤተሰቦች ለመረጃ ኮንቴይነር ማረጋገጫ፣ ለፋይናንሺያል ግብይት ማጠናቀቂያ ካርታ ወይም የታችኛው ተፋሰስ እርቅ ያረጋግጣል እና ተግባራዊ ያደርጋል። ራሱን የቻሉ Torii መንገዶች የላቸውም።

|መልእክት ቤተሰብ|የአሁኑ ድጋፍ|
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
|`head.001`|`BizMsgIdr`፣ `MsgDefIdr`፣ የፍጥረት ጊዜ እና አማራጭ ላኪ/ተቀባይ BIC መስኮችን ጨምሮ ለ ISO የውሂብ ኮንቴይነሮች የንግድ መተግበሪያ ራስጌ ማረጋገጫ|
|`pacs.007`፣ `pacs.028`፣ `pacs.029`|የክፍያ መቀልበስ፣ የሁኔታ ጥያቄ እና የምርመራ መፍትሄ/ሁኔታ መተንተን|
|`pain.001`፣ `pain.002`|የደንበኛ ክፍያ አነሳሽነት እና የክፍያ ሁኔታ ሪፖርት ማረጋገጫ|
|`camt.052`፣ `camt.053`፣ `camt.054`|የመለያ ሪፖርት፣ መግለጫ እና የማሳወቂያ ማረጋገጫ|

## Kaigi ክፍለ-ጊዜዎች {#kaigi-sessions}

Kaigi የሚከፈልበት፣ የእውነተኛ ጊዜ ኦዲዮ/ቪዲዮ ክፍሎችን በ SORA Nexus ያቀርባል። አንድ መተግበሪያ በብሎክቼይን የተደገፈ የክፍለ ጊዜ መፍጠር፣ የስም ዝርዝር ለውጦች፣ ቴክኒካል ማኒፌስቶችን ማስተላለፍ፣ ኢንክሪፕት የተደረገ ምልክት እና የአጠቃቀም መለኪያ ሲፈልግ ይጠቀሙበት።

ከብሎክቼይን መዝገብ የሕይወት ዑደት ጋር ያለው መስተጋብር -

- `CreateKaigi` በጎራ ስር ጥሪ ይፍጠሩ እና ፖሊሲውን፣ መርሃ ግብሩን፣ ሜታዳታውን እና አማራጭ ቅብብሎሽ ቴክኒካል ማኒፌስት ያከማቹ።
- `JoinKaigi` የጥሪ ዝርዝሩን ያዘምኑ። በ`zk-roster-v1` ሁነታ፣ የህዝብ ጥሪ እይታ ከተሳታፊ መለያ መታወቂያዎች ይልቅ ክሪፕቶግራፊያዊ ኮሚትመንቶችን እና የዋጋ ቆጠራዎችን ያሳያል።
- `LeaveKaigi`፦ ተሳታፊን ያስወግዱ። በ`zk-roster-v1` ሁነታ ተሳታፊው መውጣቱን ያረጋግጣል፣ ይህም የስም ዝርዝር ኮሚትመንቱን ያስወግዳል እና ናሊፋየር ይመዘግባል።
- `RecordKaigiUsage` የሚለካውን የቆይታ ጊዜ እና የግብይት ማስፈጸሚያ ወጪ ድምርን ያክሉ።
- `EndKaigi` ክፍለ-ጊዜውን ይዝጉ እና የመጨረሻውን የጊዜ ማህተም ይመዝግቡ።

Torii የሚከተሉትን የመተግበሪያ ፊት ለፊት ያጋልጣል

|መንገድ|ማረጋገጫ|ዓላማ|
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
|`/v1/kaigi/calls/{call_id}`|የህዝብ|የአሁኑ የጥሪ መዝገብ|
|`/v1/kaigi/calls/{call_id}/participation`|ነጠላ ፕሮቶኮል-መደበኛ ትክክለኛ-አውታረ መረብ መለያ ጥያቄ|የተፈረመው ጠሪ የራሱ የተሳትፎ ሁኔታ|
|`/v1/kaigi/calls/{call_id}/signals`|ነጠላ ፕሮቶኮል-መደበኛ ትክክለኛ-አውታረ መረብ መለያ ጥያቄ|ገፆች የተጠናቀቀ የምልክት ሜታዳታ|
|`/v1/kaigi/calls/{call_id}/events`|ነጠላ ፕሮቶኮል-መደበኛ ትክክለኛ-አውታረ መረብ መለያ ጥያቄ|የሕይወት ዑደት ዥረት ይደውሉ|
|`/v1/kaigi/relays`|የተፈቀደ የተዘረዘረ ኦፕሬተር ጥያቄ|የማስተላለፊያ ማጠቃለያ|
|`/v1/kaigi/relays/{relay_id}`|የተፈቀደ የተዘረዘረ ኦፕሬተር ጥያቄ|የአንድ ቅብብል ምዝገባ እና የጤና ዝርዝሮች|
|`/v1/kaigi/relays/health`|የተፈቀደ የተዘረዘረ ኦፕሬተር ጥያቄ|አጠቃላይ የቅብብሎሽ ጤና|
|`/v1/kaigi/relays/events`|ነጠላ ፕሮቶኮል-መደበኛ ትክክለኛ-አውታረ መረብ መለያ ጥያቄ|የማስተላለፊያ ምዝገባ እና የጤና ክስተት ዥረት|

የመተግበሪያው API መንቃት አለበት። አራቱ የጥሪ መንገዶች በ`/openapi.json` ውስጥ የሉም፦ የጥሪ መዝገብ፣ የተሳትፎ እና የምልክት መንገዶች ለተፈጠሩ SDKs ብቻ ይቀርባሉ፣ የጥሪ ክስተቶች ዥረትም አልተተነበየም።

የማስተላለፊያ ማጠቃለያ እና የጤና መንገዶች ተነባቢ ብቻ ቢሆኑም የኦፕሬተር በይነገጾች ናቸው፤ ያልተፈረመ `curl` ጥያቄ ትክክለኛ የተገኝነት ምርመራ አይደለም። የክፍለ-ጊዜ ሁኔታ እንደ `KaigiRosterSummary`፣ `KaigiRelayManifestUpdated`፣ `KaigiRelayHealthUpdated` እና `KaigiUsageSummary` ባሉ የKaigi ጎራ ክስተቶችም ይንጸባረቃል።

### CLI የየመጀመሪያ የስራ ሙከራ {#cli-smoke-test}

የተጠቃሚ በይነገጽ UI ከማገናኘትዎ በፊት የTorii መገናኛ ነጥብ የKaigi ግብይቶችን መቀበሉን ለማረጋገጥ በ`iroha app kaigi` CLI ይጀምሩ። የፈጣን መጀመሪያ ትዕዛዙ በተዋቀረው መገናኛ ነጥብ ክፍል ይፈጥራል፣ የጥሪ መለያውን እና የመቀላቀል ሜታዳታውን ያትማል:

```bash
iroha app kaigi quickstart \
  --domain kaigi.universal \
  --summary-out kaigi-summary.json
```

ለስክሪፕት ፍሰቶች የክፍሉን የሕይወት ዑደት በግልፅ ያስተዳድሩ -

```bash
iroha app kaigi create \
  --domain kaigi.universal \
  --call-name daily \
  --host <i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha app kaigi join \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi leave \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi record-usage \
  --domain kaigi.universal \
  --call-name daily \
  --duration-ms 120000 \
  --billed-gas 1500

iroha app kaigi end --domain kaigi.universal --call-name daily
```

ማስተላለፊያዎች ያለ ተመልካች ትኬቶች ሊያጋልጡ ለሚችሉ ክፍሎች `--room-policy public`ን ይጠቀሙ፣ ወይም `--room-policy authenticated` መውጫዎች የተመልካች ማረጋገጫ ሲፈልጉ ነው። `--privacy-mode zk-roster-v1`ን ከ በኋላ ብቻ ይጠቀሙ አውታረ መረብ የ Kaigi ዝርዝር እና የአጠቃቀም ማረጋገጫ ቁልፎች የተዋቀሩ አሉት። ያለበለዚያ በዲተርሚኒስቲክ ማረጋገጫ ወቅት ይቀላቀላሉ፣ ቅጠሎች እና የግል አጠቃቀም መዝገቦች አይሳኩም።

### JavaScript ማስተባበር {#javascript-integration}

የአሁኑ [Iroha JavaScript ቅንጭብ ማሳያ](https://github.com/soramitsu/iroha-demo-javascript) ግልጽ እና የተረጋገጠ የአንድ ለአንድ ስብሰባ መገለጫ ተግባራዊ ያደርጋል። ፕሮቶኮሉን አያጋልጥም `zk-roster-v1` የማረጋገጫ ፍሰት. የእሱ አቅራቢ ይፈጥራል WebRTC አቅርቦቶች እና መልሶች, የአካባቢውን ልዩ ድልድይ ሲጠቀሙ [`@iroha/iroha-js`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/javascript/iroha_js) ለመጥቀስ፣ ለመፈረም፣ ለማስገባት እና እስኪጠናቀቅ ድረስ ይጠብቁ Kaigi ግብይቶች.

ለትክክለኛው የመንገድ ማረጋገጫ፣ የግብዣ ቅርጸት፣ የድልድይ ድንበር እና የአሁኑን የማሳያ ሙከራ ትዕዛዞች [በ JavaScript መተግበሪያ ውስጥ Kaigi ን መክተት](/am/guide/tutorials/kaigi.md)ን ይመልከቱ።

## ሁኔታ እና መለኪያዎች {#status-and-metrics}

የሁኔታው እና መለኪያዎች የመጨረሻ ነጥቦች ወደ ዳሽቦርዶች ለመገናኘት የመጀመሪያዎቹ ነገሮች ናቸው -

- `/status` ከፍተኛ ደረጃ የአውታረ መረብ አቻ፣ ብሎክ፣ ወረፋ እና የጋራ መግባባት መስኮችን ያጋልጣል
- `/metrics` የፕሮሜቲየስ ቆጣሪዎችን፣ መለኪያዎችን እና ሂስቶግራሞችን ያጋልጣል

የSORA Nexus ማዘዋወር ግዴታ ነው። የሁኔታ ውጤት የተዋቀሩ የውሂብ ቦታዎችንና መስመሮችን ያካትታል፤ ካታሎጎቻቸውና commit የተደረገ የማዘዋወር ሁኔታ የሚዘገበውን አወቃቀር ይወስናሉ።

## JSON ከ Norito {#json-vs-norito}

እንደ `/status` እና `/v1/sumeragi/status` ያሉ ሁለቱንም ውክልናዎች የሚያቀርቡ የመገናኛ ነጥቦች ጥያቄው የ`Accept` ራስጌ ከሌለው ወይም ዜሮ ያልሆነ ጥራት ያላቸው `*/*` ወይም `application/*` ክልሎች ብቻ ካሉት በJSON ይመልሳሉ። Noritoን በግልጽ ይጠይቁ፦

```http
Accept: application/x-norito
```

አንድ ውክልና ብቻ የሚያመርት የመገናኛ ነጥብ ያንን ውክልና የሚያገልል የ`Accept` እሴትን በ`406` ውድቅ ያደርጋል። የመገናኛ ነጥብ ዓይነት ያለው Noritoን በቀጥታ ሲቀበል `application/x-norito`ን እንደ የጥያቄ ይዘት ዓይነት ይጠቀሙ። ለማስተላለፊያ ዝርዝሮች [Norito](/am/reference/norito.md#torii-and-norito-rpc)ን ይመልከቱ።

## የቴሌሜትሪ መገለጫዎች {#telemetry-profiles}

የመገናኛ ነጥብ ታይነት በኖዱ የሥር ደረጃ `telemetry_profile` ቅንብር ይወሰናል። የአሁኑ ውቅር አምስት የመገለጫ ደረጃዎችን ያቀርባል:

|ባንድ በኩል የሆነ መልክ|`/status`|`/metrics`|የገንቢ መንገዶች|
| ----------- | --------- | ---------- | ---------------- |
|`disabled`|አይ|አይ|አይ|
|`operator`|አዎ|አይ|አይ|
|`extended`|አዎ|አዎ|አይ|
|`developer`|አዎ|አይ|አዎ|
|`full`|አዎ|አዎ|አዎ|

## CLI አቋራጮች {#cli-shortcuts}

`iroha` CLI ከእነዚህ የመጨረሻ ነጥቦች ውስጥ ብዙዎቹን ጠቅልሏል -

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  ops sumeragi params
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

## የላይኛው ማጣቀሻዎች {#upstream-references}

- [README API እና ታዛቢነት አጠቃላይ እይታ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/README.md)
- [ISO 20022 የድልድይ ትግበራ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii/src/iso20022_bridge.rs)
- [አፈጻጸም እና መለኪያዎች](/am/guide/advanced/metrics.md)
