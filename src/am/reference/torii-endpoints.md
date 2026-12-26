---
translation_locale: am
translation_source: /reference/torii-endpoints.md
translation_source_hash: c7ef599ef355c213c861e6443ea4696440c7faf0759e96ef43d8e9b0549f8e9f
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Torii API የመጨረሻ ነጥቦች {#torii-endpoints}

Torii የ Iroha 3 HTTP፣ SSE እና WebSocket ጌትዌይ ነው። ከመዝገቡ ጋር የሚገናኙ APIs እና የኦፕሬተር መጨረሻ ነጥቦችን ያቀርባል።

አሁን ያሉት የፕሮቶኮል ህጎች -

- ነጠላ ፕሮቶኮል-መደበኛ ሁለትዮሽ ቅርጸት Norito ነው።
- ብዙ API የመጨረሻ ነጥቦችም ይደግፋሉ JSON ሲልኩ `Accept: application/json`
- መለኪያዎች በፕሮሜቲየስ ቅርጸት ይጋለጣሉ

ለቅርጸት ዝርዝሮች፣ የይዘት ድርድር፣ የአቀማመጥ ባንዲራዎች፣ የመርሃግብር ምስጠራ ሃሽ እና Norito RPC መመሪያ [Norito ማጣቀሻ](/am/reference/norito.md) ይመልከቱ።

## የተለመዱ API የመጨረሻ ነጥቦች {#common-endpoints}

|API የመጨረሻ ነጥብ|አቀራረብ|ዓላማ|
| -------------------------------- | -------------- | ---------------------------------------------------------------- |
|`POST /v1/pipeline/transactions`|Norito|የተፈረመ ግብይት ያስገቡ|
|`POST /v1/query`|Norito|የተፈረመ ጥያቄ ያስገቡ|
|`GET /v1/events/ws`|WebSocket|ለክስተት ዥረቶች ይመዝገቡ|
|`GET /v1/events/sse`|SSE|በ SSE ላይ ለክስተት ዥረቶች ይመዝገቡ|
|`GET /v1/blocks/stream`|WebSocket|በዥረት መልቀቅ የተጠናቀቁ ብሎኮች|
|`GET /v1/peers`|JSON|የአውታረ መረብ አቻ ዝርዝር በ Torii ተጋልጧል|
|`GET /livez`|ጽሑፍ|ሂደት-ብቻ ሕያውነት; የፕሮቶኮል ዝግጁነትን አያመለክትም|
|`GET /readyz`|JSON|የግዴታ ከመስመር ውጭ የገንዘብ ቼኮችን ጨምሮ የተሟላ የኖድ ዝግጁነት|
|`GET /health`|JSON|የዝግጁነት ምርመራ ከተመሳሳይ ከመስመር ውጭ-ጥሬ ገንዘብ የማይለዋወጥ|
|`GET /v1/api/version`|ጽሑፍ|የአሁኑ የብሎክ-ራስጌ ስሪት|
|`GET /status`|Norito ወይም JSON|የከፍተኛ ደረጃ የምርመራ ሁኔታ; ይጠይቁ JSON በግልፅ|
|`GET /metrics`|ፕሮሜቲየስ|ፕሮሜቲየስ መቧጨር API የመጨረሻ ነጥብ|
|`GET /v1/schema`|JSON|የውሂብ-ሞዴል መርሃግብር ነጥብ-በ-ጊዜ ውሂብ እይታ ሲነቃ በኖድ ያገለግላል|
|`GET /openapi.json`|JSON|OpenAPI ሰነድ ለ ገባሪ Torii HTTP መንገዶች|
|`GET /v1/parameters`|JSON|የኖድ መለኪያ ነጥብ-በጊዜ ውሂብ እይታ|
|`GET /v1/node/capabilities`|JSON|የኖድ ችሎታ እና የውሂብ-ሞዴል ሜታዳታ|
|`GET /v1/time/now`|JSON|ኖድ የአካባቢ ስርዓት ሰዓት ነጥብ-በ-ጊዜ ውሂብ view|
|`GET /v1/time/status`|JSON|የጊዜ ማመሳሰል ሁኔታ|
| `GET /v1/configuration`          | JSON           | የኖዱ ቅንብሮች ([የኦፕሬተር ፊርማ](#operator-request-protocol))             |
| `POST /v1/configuration`         | JSON           | [`ConfigUpdateDTO`](#configuration-reads-and-updates)            |

ለ SSE ጥያቄ፣ ቤተኛ ዥረቱን እና የተተየበ ተተኪ አማራጩን ያስተዋውቁ -

```http
Accept: text/event-stream, application/json
```

Torii በመጀመሪያ በጥያቄው ንብርብር ላይ የ JSON ወይም Norito ውክልና ይደራደራል፣ ከዚያም ቤተኛ `text/event-stream` ምላሽን ያረጋግጣል። ስለዚህ `text/event-stream` ብቻ መላክ በ `406` ውድቅ ይደረጋል; [የዥረት-ክስተቶች የተግባር መመሪያ](/am/cookbook/stream-events.md) ሙሉውን ራስጌ ይጠቀማል.

`/openapi.json` በመርሃግብሩ ውስጥ ለተወከሉት መንገዶች የመነጨ ውል እንጂ የተሟላ የአሠራር-መመርመሪያ ክምችት አይደለም።. አሁን ያለው ሰነድ `/livez` እና `/readyz`ን ይተዋል፣ እና የእሱ `/health` መግለጫው የዝግጁነት ተቆጣጣሪውን ሊዘገይ ይችላል። የመስመር ደንበኞችን ከቀጥታ ሰነዱ ያመነጩ፣ ነገር ግን ሕያውነትን እና ዝግጁነትን በቀጥታ በሩጫ ኖድ እና በተሰኩ ተቆጣጣሪዎች ላይ ያረጋግጡ። ትክክለኛው ወለል አሁንም በግንባታ ባህሪያት ላይ የተመሰረተ ነው እና የሶፍትዌር ማስፈጸሚያ አካባቢ ውቅር። ያንን የቀጥታ ሰነድ ለመጫን፣ JSON መንገዶችን ለመፈተሽ፣ curl ጥያቄዎችን ለመቅዳት እና የደንበኛ ኮድ አሁን ካለው እቅድ ለማመንጨት [Torii API ኮንሶል](/am/reference/torii-api-console.md)ን ይጠቀሙ።

እያንዳንዱ በካታሎግ የተደገፈ OpenAPI ክዋኔ `x-iroha-route-auth` ነገርን ያካትታል። በካታሎግ የተደገፉ MCP መሳሪያዎች ከ `_meta["iroha/routeAuth"]` ጋር ተመሳሳይ ውል ያጋልጣሉ። ሁለቱም ትንበያዎች `schemaVersion`፣ `stableRouteId`፣ `authentication` እና `admission` ይይዛሉ። ስሪት `1`ን እንደ ትክክለኛ ውል ይያዙት የማረጋገጫ ወይም የመግቢያ መለያዎቹ እንዴት መተርጎም እንዳለባቸው ከመገመት ይልቅ የማይደገፍ `schemaVersion` ውድቅ ያድርጉ። የመንገዱ ሜታዳታ የጥያቄውን ወሰን ይገልጻል; በዚያ ድንበር የሚፈለጉትን ምስክርነቶች አይተካም.

### ቅንብሮችን ማንበብና ማዘመን {#configuration-reads-and-updates}

በ [`0010c5a7`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_torii/src/lib.rs#L48377-L48379) ስሪት `GET` እና `POST` ሁለቱም የኦፕሬተር ፊርማ ይፈልጋሉ። `GET` ለደንበኛው የሚታዩ ቅንብሮችን ይመልሳል። Torii በ `POST` ላይ የመዳረሻ ፖሊሲውንም ይተገብራል። [`ConfigUpdateDTO`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_config/src/client_api.rs#L2231-L2244) በ JSON ቅርጸት ከግዴታው መስክ `logger` እና ከአማራጭ መስኮቹ `network_acl`, `network`, `soranet_handshake`, `transport`, `compute_pricing` ጋር ይላኩ። ዝማኔው ሲሳካ `202 Accepted` ይመለሳል። ኖዱ `POST` ካላቀረበ የ TOML ፋይሉን ያርትዑና ኖዱን እንደገና ያስጀምሩ።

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

ይፋዊ የቴስትኔት መስመር `502` ከተመለሰ፣ ጊዜው ካለፈ ወይም የሳቹሬትድ ወረፋን ሪፖርት ካደረገ፣ እንደ API የመጨረሻ ነጥብ ተገኝነት ችግር አድርገው ይያዙት እና የደንበኛ ኮድዎን ከማረምዎ በፊት በኋላ እንደገና ይሞክሩ።

## የጋራ መግባባት እና የሶፍትዌር ማስፈጸሚያ አካባቢ API የመጨረሻ ነጥቦች {#consensus-and-runtime-endpoints}

ከታች ያለው እያንዳንዱ Sumeragi መንገድ የኦፕሬተሩን ጥያቄ ፊርማ ይፈልጋል። ሁኔታው፣ ምርመራው፣ ዥረቱ፣ መሪው፣ ቁልፍ፣ QC እና የመለኪያ መስመሮች እንዲሁ በቴሌሜትሪ የነቃ ግንባታ ያስፈልጋቸዋል።

|API የመጨረሻ ነጥብ|አቀራረብ|ዓላማ|
| ----------------------------------------- | -------------- | ------------------------------------------------------- |
|`GET /v1/sumeragi/status`|Norito ወይም JSON|ባለስልጣን መቀነስ-ባለቤትነት ስምምነት ሁኔታ|
|`GET /v1/sumeragi/diagnostics`|JSON|ስልጣን የሌለው የሶፍትዌር ማቀነባበሪያ የስራ ፍሰት፣ ወረፋ እና የማስፈጸሚያ መስመር ምርመራዎች|
|`GET /v1/sumeragi/status/sse`|SSE|ቀጣይነት ያለው ስልጣን ያለው የጋራ መግባባት ሁኔታ ዥረት|
|`GET /v1/sumeragi/leader`|JSON|የአሁኑ መሪ መረጃ|
|`GET /v1/sumeragi/qc`|Norito ወይም JSON|ከፍተኛ እና የተቆለፈ የምልአተ ጉባኤ የምስክር ወረቀት ነጥብ-በ-ጊዜ የውሂብ እይታዎች|
|`GET /v1/sumeragi/consensus-keys`|JSON|ንቁ የጋራ መግባባት ቁልፎች|
|`GET /v1/sumeragi/bls-keys`|JSON|ንቁ BLS የጋራ ስምምነት ቁልፎች|
|`GET /v1/sumeragi/params`|JSON|የአሁኑ በሰንሰለት ላይ Sumeragi መለኪያዎች|
|`GET /v1/sumeragi/evidence`|JSON|የማስረጃ መዝገቦች፣ እንደ አማራጭ በመጠይቅ ሕብረቁምፊ ተጣርተው|
|`GET /v1/sumeragi/evidence/count`|JSON|የማስረጃ መዝገብ ቆጠራ|
|`GET /v1/runtime/abi/active`|JSON|ንቁ የሶፍትዌር ማስፈጸሚያ አካባቢ ABI ገላጭ|
|`GET /v1/runtime/abi/hash`|JSON|ንቁ የሶፍትዌር ማስፈጸሚያ አካባቢ ABI ምስጠራ ሃሽ|
|`GET /v1/runtime/metrics`|JSON|የሶፍትዌር ማስፈጸሚያ አካባቢ መለኪያዎች ነጥብ-በ-ጊዜ የውሂብ እይታ|
|`GET /v1/runtime/upgrades`|JSON|የሶፍትዌር ማስፈጸሚያ አካባቢ ማሻሻያ ዝርዝር|
|`POST /v1/runtime/upgrades/propose`|JSON|የሶፍትዌር ማስፈጸሚያ አካባቢ ማሻሻያ ሀሳብ ያቅርቡ|
|`POST /v1/runtime/upgrades/activate/{id}`|JSON|የታቀደውን የሶፍትዌር ማስፈጸሚያ አካባቢ ማሻሻልን ያግብሩ|
|`POST /v1/runtime/upgrades/cancel/{id}`|JSON|የታቀደውን የሶፍትዌር ማስፈጸሚያ አካባቢ ማሻሻያ ሰርዝ|

## መተግበሪያ እና SORA የመንገድ ቤተሰቦች {#app-and-sora-route-families}

Torii ከመተግበሪያው ፊት ለፊት ባለው ባህሪ ስብስብ ሲገነባ፣ ተጨማሪ JSON ቤተሰቦችን ለአሳሾች፣ SORA አገልግሎቶች፣ የድልድይ ፍሰቶች፣ ማረጋገጫዎች እና ማከማቻዎች ያጋልጣል። እነዚህ ቤተሰቦች ሁሉም በእያንዳንዱ የአውታረ መረብ መገለጫ ላይ የነቁ አይደሉም።

`/openapi.json` በተፈጠረው መተግበሪያ-API ካታሎግ ውስጥ የተመዘገቡትን መንገዶች ይገልጻል; . ለተጫነው እያንዳንዱ መንገድ ሳይሆን በውስጡ ለያዘው ግቤቶች ስልጣን ያለው ነው በሂደቱ. በተለይም የህዝብ አካባቢያዊ SoraFS CID እና የታወቁ መንገዶች ከተፈጠረው ሰነድ ውጭ ተጭነዋል እና በቀጥታ መመርመር አለባቸው።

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
|`/v1/zk/*`|ZK ሥሮች፣ የማረጋገጫ ማረጋገጫ፣ IVM ማረጋገጫ፣ የድምጽ ቆጠራ፣ የማረጋገጫ ቁልፎች፣ የማረጋገጫ መዝገቦች እና አባሪዎች|
|`/v1/gov/*`፣ `/v1/ministry/*`|የአስተዳደር ሀሳቦች፣ የድምጽ መስጫ ወረቀቶች፣ የምክር ቤት ሁኔታ፣ የተጠበቁ የስም ቦታዎች፣ የአጀንዳ ሀሳቦች፣ ድንጋጌ እና ማጠናቀቂያ|
|`/v1/nexus/*`፣ `/v1/sccp/*`|Nexus የማስፈጸሚያ መስመር፣ ዳታ ቦታ እና ሰንሰለት አቋራጭ ማረጋገጫ ረዳቶች|
|`/v1/musubi/*`|Musubi የጥቅል መዝገብ ቤት ንባብ እና መመሪያ ገንቢዎች|
|`/v1/subscriptions/*`|የደንበኝነት ምዝገባ ዕቅዶች፣ የደንበኝነት ምዝገባ የሕይወት ዑደት፣ አጠቃቀም እና ቻርጅ ረዳቶች|
|`/v1/sorafs/*`፣ `/sorafs/*`፣ `/.well-known/sorafs/*`|SoraFS የአቅራቢ ግኝት፣ የአቅም ማረጋገጫዎች፣ መሰካት፣ ማከማቻ ማምጣት እና ይፋዊ ይዘት ማገልገል|
|`/v1/soracloud/*`፣ `/v1/soradns/*`፣ `/soradns/*`፣ `/api/*`|SoraCloud የአገልግሎት የሕይወት ዑደት፣ የግል ስሌት/ሞዴል ፍሰቶች፣ የህዝብ ግኝት እና የተስተናገደ መተግበሪያ ማዘዋወር|
|`/v1/connect/*`፣ `/v1/vpn/*`|Iroha ክፍለ ጊዜዎችን፣ WebSocket መጓጓዣን፣ VPN ክፍለ-ጊዜዎችን፣ መገለጫዎችን እና የደረሰኞችን ያገናኙ|
|`/v1/app-api/*`፣ `/v1/api/*`፣ `/v1/content/*`|የመተግበሪያ API ማሰሪያዎች እና ጥቅል/CID የተደገፈ የይዘት ማዘዋወር|
|`/v1/operator/*`፣ `/v1/mcp`|የኦፕሬተር ማረጋገጫ እና ቤተኛ MCP JSON-RPC ድልድይ|
|`/v1/offline/*`፣ `/v1/repo/*`፣ `/v1/space-directory/*`፣ `/v1/ram-lfe/*`|ከመስመር ውጭ ዝግጁነት፣ የማከማቻ ስምምነቶች፣ የውሂብ ቦታ ቴክኒካል መገለጫዎች እና [RAM-LFE ረዳቶች](/am/blockchain/ram-lfe.md#torii-routes)|
|`/v1/kaigi/*`፣ `/v1/webhooks/*`፣ `/v1/notify/*`፣ `/v1/telemetry/*`|ትብብር፣ ዌብ መንጠቆ፣ የግፋ ማሳወቂያ እና የቀጥታ የቴሌሜትሪ ውህደቶች|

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

WebAuthn ምዝገባ እና መግቢያ እነዚህን አራት JSON API የመጨረሻ ነጥቦችን ይጠቀሙ -

|ዘዴ እና API የመጨረሻ ነጥብ|ዓላማ|
| --------------------------------------------- | ---------------------------------------- |
|`POST /v1/operator/auth/registration/options`|WebAuthn የምስክር ወረቀት ምዝገባ ጀምር|
|`POST /v1/operator/auth/registration/verify`|ምስክርነቱን ያረጋግጡ እና ያስቀምጡ|
|`POST /v1/operator/auth/login/options`|WebAuthn ማረጋገጫን ጀምር|
|`POST /v1/operator/auth/login/verify`|ማረጋገጫውን ያረጋግጡ እና ክፍለ ጊዜ ያውጡ|

`torii.operator_auth.tokens`ን በወሰኑ የማስነሻ እሴቶች ያዋቅሩ። ማንኛውም ምስክርነት ከመኖሩ በፊት የመጀመሪያውን ምዝገባ ለመጀመር አንዱን እንደ `x-iroha-operator-token` ይላኩ። ያ ቶከን ተራ የኦፕሬተር መንገድን ፈጽሞ አይፈቅድም፣ እና የአድማጭ `x-api-token` እሴቶች ለዚህ ፍሰት በጭራሽ ጥቅም ላይ አይውሉም። አንዴ ምስክርነት ከተፈጠረ፣ ሌላ ምስክርነት መመዝገብ የተረጋገጠ ክፍለ ጊዜ ያስፈልገዋል። የመግቢያ ማረጋገጫ ከእያንዳንዱ አዲስ ትክክለኛ የአውታረ መረብ ኦፕሬተር ጥያቄ ፊርማ ጋር ለመላክ የክፍለ-ጊዜ ቶከኑን ይመልሳል። ምስክርነቶች በ`<torii.data_dir>/operator_auth/operator_webauthn.json` ስር ይቀጥላሉ።

ISO የ20022 መንገዶች ሁለት ገለልተኛ ቼኮችን ይተገብራሉ። ጥያቄው በመጀመሪያ ይህንን ኦፕሬተር የተፈቀደ ዝርዝር እና የፊርማ ፕሮቶኮል ማለፍ አለበት; የ ISO ተቆጣጣሪው ከዚህ በታች የተገለጸውን ትክክለኛ ተሳታፊ ወይም የኦዲት ሚና ለመያዝ ተመሳሳይ ቁልፍ ይፈልጋል።

### የብሎክቼይን መዝገብ ታይነት እና ኤክስፕሎረር ጠቋሚዎች {#ledger-visibility-and-explorer-cursors}

መተግበሪያን የሚመለከት የብሎክቼይን መዝገብ ያነባል ከላይ ያለውን አማራጭ የመተግበሪያ መለያ ድንበር ይጠቀሙ። ያልተፈረመ ጥያቄ እንደ ይፋዊ የተዋቀሩ የውሂብ ቦታዎችን ብቻ ይቀበላል። ትክክለኛ የተፈረመ ጥያቄ ከደዋዩ የአሁኑ UAID፣ እያንዳንዱ የተገደበ የውሂብ ቦታ በትክክለኛው `CanReadRestrictedDataspace { dataspace }` ፍቃድ የተሰየመ ወይም መለያው `CanReadAllLedgerData` ሲኖረው ሁሉንም መንገዶች ያክላል።

ከደዋዩ ፈቃድ ባለቤት ጋር የሚዛመደውን መንገድ ይጠቀሙ -

|ዘዴ እና API የመጨረሻ ነጥብ|ማረጋገጫ እና ታይነት|
| ------------------------------------- | --------------------------------------------------------------- |
|`POST /v1/transactions/visible/query`|ነጠላ ፕሮቶኮል-መደበኛ መለያ ፊርማ; የደዋዩን ታይነት ይተገበራል|
|`POST /v1/transactions/query`|የኦፕሬተር ጥያቄ ፊርማ; የአለምአቀፍ ኦፕሬተር እይታን ይፈቅዳል|
|`GET /v1/triggers/completed`|የኦፕሬተር ጥያቄ ፊርማ; የኖድ-አካባቢያዊ ማጠናቀቂያ መዝገቦችን ያነባል|

ተመሳሳይ የታይነት ነገር መለያን፣ ጎራን፣ የንብረት ፍቺን፣ ንብረትን፣ NFT፣ RWA፣ ያዥን እና ኤክስፕሎረርን ያጣራል። የሌለ ነገር እና ከደዋዩ ከሚታዩ መንገዶች ውጭ የሆነ ነገር ሆን ተብሎ የማይለዩ ናቸው። የተጠናቀቀው የግብይት እና የመመሪያ ታሪክ የሚታየው ለግብይቱ የተመዘገበው እያንዳንዱ የመንገድ የፋይናንስ ማስተላለፊያ ክፍል ሲታይ ብቻ ነው። የተደባለቀ-ዳታ ቦታ ግብይት ነው። ስለዚህ የአንድ ተሳታፊ የፋይናንስ ዝውውር ክፍል እንኳን ከደዋዩ ወሰን ውጭ በሚሆንበት ጊዜ ተደብቋል; የጠፋ፣ ያረጀ ወይም የተሳሳተ የማስተላለፊያ አውድ የሚታየው ለአለም አቀፍ አንባቢ ብቻ ነው።

ስድስቱ በአለም የሚደገፉ የኤክስፕሎረር ስብስቦች ግልጽ ያልሆነ ነጠላ ፕሮቶኮል-ደረጃውን የጠበቀ base64url ቁልፍ ስብስብ ጠቋሚዎችን ይጠቀማሉ። ነባሪው የገጽ ገደብ 25 ነው፣ ከፍተኛው 100 ነው፣ እና አንድ ገጽ ቢበዛ 512 የእጩ ቁልፎችን ይመረምራል። እያንዳንዱ ጠቋሚ ከስብስቡ፣ ማጣሪያዎች፣ ነጠላ ፕሮቶኮል-መደበኛ የመጨረሻ ቁልፍ እና የደዋዩ ከሚታየው መንገድ ከተዘጋጀው ክሪፕቶግራፊያዊ ዳይጀስት ጋር የተሳሰረ ነው፣ ስለዚህ በሌላ መጠይቅ ላይ ወይም የደዋዩ ታይነት ከተቀየረ በኋላ እንደገና ጥቅም ላይ ሊውል አይችልም።

ብሎክ፣ ግብይት፣ የቅርብ ጊዜ-ግብይት፣ መመሪያ እና የቅርብ ጊዜ መመሪያ ታሪክ ጠቋሚዎች በተጨማሪ የተጠናቀቀውን የነጥብ-በ-ጊዜ የውሂብ እይታ ቁመት ይሰኩ እና የብሎክ ምስጠራ ሃሽ። ምላሾች `pagination.limit`፣ `pagination.snapshot_height`፣ `pagination.snapshot_hash`፣ `pagination.next_cursor` እና `pagination.has_more` ያጋልጣሉ። ለሌላ መንገድ ወይም የማጣሪያ ስብስብ ጠቋሚ፣ የተለወጠ የታይነት ምስጠራ ዳይጀስት እሴት፣ ወይም ኖዱ ከአሁን በኋላ ማረጋገጥ የማይችለው የጊዜ ነጥብ ውሂብ እይታ ተዘግቷል። የታሪክ ቅኝት በ Torii የጥያቄ-መግቢያ ፍቃድ ውስጥ ይቆያል የሚያግድ ሰራተኛው በሚሰራበት ጊዜ።

ኤክስፕሎረር WebSocket ዥረቶች የተጣሩ ማጠቃለያዎችን ያመነጫሉ እና የብሎክቼይን መዝገብ ፈቃዶች ሲቀየሩ ታይነትን እንደገና ያሰላሉ። ቤተኛ `GET /v1/blocks/stream` መንገድ የተለየ ነው - የተሟሉ የተፈረሙ ብሎኮችን ያመነጫል፣ በመጨባበጥ ጊዜ `CanReadAllLedgerData` ያስፈልገዋል፣ እና ያ ፈቃድ በኋላ ከተሰረዘ ይዘጋል። ቤተኛ ዥረቱን ለዳታ ስፔስ ወሰን ላለው አሳሽ አይጠቀሙ።

## ISO 20022 ድልድይ {#iso-20022-bridge}

Torii የመተግበሪያው ፊት ለፊት ያለው API እና የድልድይ ሶፍትዌር ማስፈጸሚያ አካባቢ ሲነቃ የ ISO 20022 ድልድይ በ`/v1/iso20022/*` ስር ያጋልጣል። ድልድዩ ሆን ተብሎ ወሰን አለው - እሱ አጠቃላይ ዓላማ ISO 20022 የማጽዳት መግቢያ በር አይደለም፣ ነገር ግን የተመረጡ የክፍያ መልዕክቶችን ወደ የተፈረሙ Iroha ዝውውሮች ለመቀየር እና የብሎክቼይን መዝገብ ሁኔታቸውን ለመከታተል የሚደገፍ ንዑስ ስብስብ ነው።

ማንኛውንም ግቤት ከመቀበልዎ በፊት የሚበረክት አካባቢያዊ `torii.iso_bridge.store_dir` ያዋቅሩ። የውቅረት መስኩ አማራጭ ብቻ ነው ስለዚህ ኖድ ለተነባቢ-ብቻ ወይም ለምርመራ አገልግሎት መጀመር ይችላል - እያንዳንዱ የተረጋገጠ ISO ማቅረቢያ ማውጫውን ይፈልጋል፣ እና ጽናት በማይኖርበት ጊዜ ወይም የድጋሚ አጫውት የዘላቂ ስረዛ ምልክት ወይም የበለፀገ ሪከርድ መፃፍ ሳይሳካ ሲቀር እንደገና ሊሞከር የሚችል `503 Service Unavailable` ይመልሳል።

### Torii ISO 20022 API የመጨረሻ ነጥቦች {#torii-iso-20022-endpoints}

|ዘዴ እና API የመጨረሻ ነጥብ|ዓላማ|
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

የ`pacs.008` እና `pacs.009` ማስረከቢያ API የመጨረሻ ነጥቦች XML ISO የውሂብ መያዣዎችን ወይም በድልድይ ሙከራዎች የሚጠቀሙበትን ጠፍጣፋ የመስክ ቅርጸት ይቀበላሉ። አማራጭ `SplmtryData` መስኮች ዒላማውን Iroha የብሎክቼይን መዝገብ፣ የምንጭ እና የዒላማ መለያ መታወቂያዎችን ወይም አድራሻዎችን እና የንብረት ፍቺ መታወቂያውን መሰካት ይችላሉ። ምላሹ `202 Accepted` ከ`message_id`፣ `transaction_hash`፣ `status`፣ `pacs002_code` እና ከተፈታው መዝገብ/መለያ/ንብረት አውድ ጋር ነው።

### የተሳታፊ ፈቃድ እና የሕይወት ዑደት ባለቤትነት {#participant-authorization-and-lifecycle-ownership}

እያንዳንዱ የነቃ ድልድይ የተሳታፊ ካታሎግ አለው። እያንዳንዱ የተሳታፊ ግቤት ልዩ የተሳታፊ መታወቂያ፣ አንድ ወይም ከዚያ በላይ የኦፕሬተር የህዝብ ቁልፎች፣ አንድ ወይም ከዚያ በላይ የፋይናንስ መለያዎች፣ የተፈቀደ የመገለጫ ስብስብ እና `originator`፣ `counterparty` ወይም ሁለቱም ሚናዎች አሉት። የኦፕሬተር ቁልፎች እና የፋይናንሺያል መለያዎች ከአንድ በላይ ተሳታፊ ሊሆኑ አይችሉም። `audit_admin_keys` በተናጠል ያዋቅሩ; የኦዲት-አስተዳዳሪ ቁልፍ የተሳታፊ ሚውቴሽን ቁልፍ ሊሆን አይችልም።

ሁሉም ISO መንገዶች አዲስ የኦፕሬተር ፊርማ ያስፈልጋቸዋል። ለመጀመሪያው `pacs.008`፣ `pacs.009`፣ `sese.023` ወይም `colr.012` ማስረከቢያ፣ የተረጋገጠው ኦፕሬተር በማመልከቻው ራስጌ `From` የፋይናንስ ማንነት ተለይቶ የሚታወቀው ተሳታፊ መሆን አለበት። የ `To` ማንነት ከ `counterparty` ሚና ጋር ለተዋቀረ ተሳታፊ መፍታት አለበት፣ እና የተመረጠው መገለጫ ለሁለቱም ወገኖች መፍቀድ አለበት። የሚበረክት መግቢያ አመንጪውን፣ ተጓዳኝን፣ የተሳታፊ እና የኦፕሬተርን ቁልፍ እና ዋናውን መገለጫ እና የተከተተ ፊርማ ፖሊሲን ይመዘግባል።

የሕይወት ዑደት ፈቃድ በጠሪው ከተመረጡ እሴቶች ሳይሆን ከዚያ የማይለወጥ መዝገብ ይመነጫል፦

|የሕይወት ዑደት መልእክት|የሚያስፈልግ ተሳታፊ|
| ---------------------------------------------- | -------------------------------------------------- |
|`pacs.002`፣ `pacs.004`፣ `sese.024`፣ `sese.025`|ኦሪጅናል ተጓዳኝ ከ`counterparty` ሚና ጋር|
|`camt.056`|ኦሪጅናል አመንጪ ከ`originator` ሚና ጋር|

ዋናው መገለጫ እና የፊርማ ፖሊሲ ለጠቅላላው የሕይወት ዑደት እንደተሰካ ይቆያል፣ ስለዚህ ደዋዩ ለዝማኔ ደካማ መገለጫ መምረጥ አይችልም። የሚወክል `pacs.002` ኮድ የፋይናንሺያል ግብይት እልባት (`ACSC`፣ `ACCP`፣ `SETT`፣ ወይም `SETTLED`) ዋናውን መዝገብ ወደ እልባት የሚቀይረው Torii የግብይት ማስረጃ ሲያጠናቅቅ ብቻ ነው።

ሁለቱም ኦሪጅናል ወገኖች የመልእክት መዝገቡን እና ያመነጨውን የወጪ መልዕክት ሳጥን ሰነዶች ማንበብ ይችላሉ። የኦዲት API የመጨረሻ ነጥብ የሚመለሰው የተረጋገጠው ተሳታፊ አመንጪ ወይም ተጓዳኝ የሆነባቸውን መዝገቦች ብቻ ነው። በተናጠል የተዋቀረ የኦዲት አስተዳዳሪ አለምአቀፍ ተነባቢ-ብቻ የኦዲት እይታን ይቀበላል እና መልዕክቶችን ማስገባት ወይም መለወጥ አይችልም። ያልታወቁ ተሳታፊዎች እና የማይዛመዱ የመልእክት መለያዎች አልተገለጹም።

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
- `LeaveKaigi` ተሳታፊን ከግልፅ ጥሪ ያስወግዱ። የግል ሁነታ መነሳት በመጀመሪያ የተለቀቀው ፕሮቶኮል ውስጥ ከሰንሰለት ውጪ ነው።
- `RecordKaigiUsage` የሚለካውን የቆይታ ጊዜ እና የግብይት ማስፈጸሚያ ወጪ ድምርን ያክሉ።
- `EndKaigi` ክፍለ-ጊዜውን ይዝጉ እና የመጨረሻውን የጊዜ ማህተም ይመዝግቡ።

Torii የሚከተሉትን የመተግበሪያ ፊት ለፊት ያጋልጣል

|መንገድ|ማረጋገጫ|ዓላማ|
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
|`/v1/kaigi/calls/{call_id}`|የህዝብ|የአሁኑ የጥሪ መዝገብ|
|`/v1/kaigi/calls/{call_id}/signals`|ነጠላ ፕሮቶኮል-መደበኛ ትክክለኛ-አውታረ መረብ መለያ ጥያቄ|ገፆች የተጠናቀቀ የምልክት ሜታዳታ|
|`/v1/kaigi/calls/{call_id}/events`|ነጠላ ፕሮቶኮል-መደበኛ ትክክለኛ-አውታረ መረብ መለያ ጥያቄ|የሕይወት ዑደት ዥረት ይደውሉ|
|`/v1/kaigi/relays`|የተፈቀደ የተዘረዘረ ኦፕሬተር ጥያቄ|የማስተላለፊያ ማጠቃለያ|
|`/v1/kaigi/relays/{relay_id}`|የተፈቀደ የተዘረዘረ ኦፕሬተር ጥያቄ|የአንድ ቅብብል ምዝገባ እና የጤና ዝርዝሮች|
|`/v1/kaigi/relays/health`|የተፈቀደ የተዘረዘረ ኦፕሬተር ጥያቄ|አጠቃላይ የቅብብሎሽ ጤና|
|`/v1/kaigi/relays/events`|ነጠላ ፕሮቶኮል-መደበኛ ትክክለኛ-አውታረ መረብ መለያ ጥያቄ|የማስተላለፊያ ምዝገባ እና የጤና ክስተት ዥረት|

መተግበሪያው API መንቃት አለበት። የማስተላለፊያ ማጠቃለያ እና የጤና መስመሮች ምንም እንኳን ተነባቢ ብቻ ቢሆኑም የኦፕሬተር ገጽታዎች ናቸው። ያልተፈረመ `curl` ጥያቄ ነው። ትክክለኛ ተገኝነት ምርመራ አይደለም። የክፍለ-ጊዜ ሁኔታ እንደ `KaigiRosterSummary`፣ `KaigiRelayManifestUpdated`፣ `KaigiRelayHealthUpdated` እና `KaigiUsageSummary` ባሉ Kaigi ጎራ ክስተቶች ይንጸባረቃል።

### CLI የየመጀመሪያ የስራ ሙከራ {#cli-smoke-test}

UI ከማገናኘትዎ በፊት የ Torii API የመጨረሻ ነጥብ Kaigi ግብይቶችን መቀበሉን ማረጋገጥ ሲፈልጉ በ`iroha app kaigi` CLI ይጀምሩ። የፈጣን ጅምር ትዕዛዙ ከተዋቀረው API የመጨረሻ ነጥብ ጋር አንድ ክፍል ይፈጥራል እና የጥሪ መለያውን ያትማል እና ሜታዳታን ይቀላቀሉ -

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

የአሁኑ [Iroha JavaScript ቅንጭብ ማሳያ](https://github.com/soramitsu/iroha-demo-javascript) ግልጽ እና የተረጋገጠ የአንድ ለአንድ ስብሰባ መገለጫ ተግባራዊ ያደርጋል። ፕሮቶኮሉን አያጋልጥም `zk-roster-v1` የማረጋገጫ ፍሰት. የእሱ አቅራቢ ይፈጥራል WebRTC አቅርቦቶች እና መልሶች, የአካባቢውን ልዩ ድልድይ ሲጠቀሙ [`@iroha/iroha-js`](https://github.com/hyperledger-iroha/iroha/tree/0010c5a70039eac101a4846499ba9ceaf43eb65c/javascript/iroha_js) ለመጥቀስ፣ ለመፈረም፣ ለማስገባት እና እስኪጠናቀቅ ድረስ ይጠብቁ Kaigi ግብይቶች.

ለትክክለኛው የመንገድ ማረጋገጫ፣ የግብዣ ቅርጸት፣ የድልድይ ድንበር እና የአሁኑን የማሳያ ሙከራ ትዕዛዞች [በ JavaScript መተግበሪያ ውስጥ Kaigi ን መክተት](/am/guide/tutorials/kaigi.md)ን ይመልከቱ።

## ሁኔታ እና መለኪያዎች {#status-and-metrics}

የሁኔታው እና መለኪያዎች API የመጨረሻ ነጥቦች ወደ ዳሽቦርዶች ለመገናኘት የመጀመሪያዎቹ ነገሮች ናቸው -

- `/status` ከፍተኛ ደረጃ የአውታረ መረብ አቻ፣ ብሎክ፣ ወረፋ እና የጋራ መግባባት መስኮችን ያጋልጣል
- `/metrics` የፕሮሜቲየስ ቆጣሪዎችን፣ መለኪያዎችን እና ሂስቶግራሞችን ያጋልጣል

በ Nexus የነቁ አንጓዎች ላይ፣ የሁኔታ ውፅዓት የማስፈጸሚያ መስመር እና የውሂብ-ቦታን የሚያውቁ ክፍሎችንም ያካትታል። `nexus.enabled = false` ሲሆኑ እነዚያ ክፍሎች ይተዋሉ።

## JSON ከ Norito {#json-vs-norito}

በርካታ ኦፕሬተር API የመጨረሻ ነጥቦች በነባሪነት Norito ይመለሳሉ። API የመጨረሻ ነጥብ JSON ን ሲደግፍ ላክ

```http
Accept: application/json
```

ይህ በተለይ ለሚከተሉት ጠቃሚ ነው-

- `/v1/sumeragi/status`
- `/v1/sumeragi/qc`

የ API የመጨረሻ ነጥብ የተተየበውን Norito በቀጥታ ሲቀበል ወይም ሲመልስ፣ `application/x-norito`ን እንደ የይዘት አይነት ወይም ተመራጭ `Accept` እሴት ይጠቀሙ። ለማጓጓዣ ዝርዝሮች [Norito](/am/reference/norito.md#torii-and-norito-rpc)ን ይመልከቱ።

## የቴሌሜትሪ መገለጫዎች {#telemetry-profiles}

API የመጨረሻ ነጥብ ታይነት በኖድ `telemetry.profile` ቅንብር ላይ የተመሰረተ ነው።. የአሁኑ ውቅር አምስት ያጋልጣል ደረጃዎች -

|ባንድ በኩል የሆነ መልክ|`/status`|`/metrics`|የገንቢ መንገዶች|
| ----------- | --------- | ---------- | ---------------- |
|`disabled`|አይ|አይ|አይ|
|`operator`|አዎ|አይ|አይ|
|`extended`|አዎ|አዎ|አይ|
|`developer`|አዎ|አይ|አዎ|
|`full`|አዎ|አዎ|አዎ|

## CLI አቋራጮች {#cli-shortcuts}

`iroha` CLI ከእነዚህ API የመጨረሻ ነጥቦች ውስጥ ብዙዎቹን ጠቅልሏል -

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

- [README API እና ታዛቢነት አጠቃላይ እይታ](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/README.md)
- [ISO 20022 የድልድይ ትግበራ](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/crates/iroha_torii/src/iso20022_bridge.rs)
- [አፈጻጸም እና መለኪያዎች](/am/guide/advanced/metrics.md)
