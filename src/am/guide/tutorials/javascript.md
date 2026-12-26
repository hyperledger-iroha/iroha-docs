---
translation_locale: am
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# JavaScript እና TypeScript {#javascript-and-typescript}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

የአሁኑ JavaScript SDK በIroha ምንጭ ኮድ ዛፍ ውስጥ ያለው `@iroha/iroha-js` ጥቅል ነው። በNode.js ውስጥ ተጠቅመውበት የመዝገቡን ሁኔታ ያንብቡ፣ ግብይቶችን ይገንቡና ይፈርሙ፣ የመጨረሻ ውሳኔ እስኪያገኙ ይጠብቁ፣ ክስተቶችን በዥረት ይቀበሉ፣ የKotodama ውሎችንም በኮምፓይለር ያቀናብሩ። በአሳሽ ውስጥ የሚሠሩ መተግበሪያዎች ከTorii ለማንበብና የኪስ ቦርሳ ለማገናኘት ከሞጁሎቹ ውስጥ ጥቂቶቹን ይጠቀማሉ።

## ከምንጭ ኮድ መገንባት {#build-from-source}

ጥቅሉ በአሁኑ ጊዜ በሕዝባዊው npm መዝገብ አይገኝም። ያነጣጠሩት ኖድ ከተገነባበት ተመሳሳይ ቋሚ የ Iroha ምንጭ ክለሳ ይገንቡት፦

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd javascript/iroha_js
npm ci --ignore-scripts
export IROHA_ROOT="$(cd ../.. && pwd -P)"
(cd "$IROHA_ROOT" && cargo fetch --locked)

CARGO_BUILD_JOBS=1 CARGO_INCREMENTAL=0 CARGO_NET_OFFLINE=true \
CARGO_TARGET_DIR="$IROHA_ROOT/target" \
IROHA_JS_CARGO_LOCKFILE_PATH="$IROHA_ROOT/Cargo.lock" \
IROHA_JS_CARGO_PATH="$(rustup which --toolchain 1.99.1 cargo)" \
RUSTC="$(rustup which --toolchain 1.99.1 rustc)" \
RUSTDOC="$(rustup which --toolchain 1.99.1 rustdoc)" \
npm run build:native

npm run build:dist
```

Node.js 24 እና በ`rustup` የተጫነ Rust 1.99.1 ያስፈልጉዎታል። ከእነዚህ ተለዋዋጮች አንዱ እንኳን ከጎደለ ለሥርዓቱ በቀጥታ የሚከናወነው ግንባታ ይቋረጣል። ለ`RUSTC_BOOTSTRAP` እና ለሁሉም የ`CARGO_PROFILE_*` ተለዋዋጮች እሴት አይመድቡ።

በመድረኩ ላይ በቀጥታ ለሚሠራ ኮድ የሚደረገው ግንባታ `cargo build -p iroha_js_host`ን ይጠቀልላል። SDK ሲነሳ የሚጠቀምበትን ለመድረኩ የተለየ የፍተሻ ድምርም ይመዘግባል። ከምንጭ ኮድ ሲገነቡ የተረጋገጠው አስተናጋጅ በ`native/` ውስጥ ይቀመጣል። `IROHA_JS_NATIVE_DIR`ን የሚወስኑት ለብቻው የተገነባና የፍተሻ ድምሩ የተረጋገጠ አስተናጋጅ ሆን ብለው ሲያቀርቡ ብቻ ይሁን። ጥቅሉ ESM ብቻ ይደግፋል። ከCommonJS በተለዋዋጭ መልኩ `import()` ይጠቀሙ።

የተገነባውን ጥቅል ዱካውን በመጥቀስ ወደ መተግበሪያዎ ያክሉ፦

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## ፈጣን መነሻ {#quickstart}

ምሳሌዎቹ [የአካባቢ አውታረ መረብ ማዘጋጀት](/am/guide/tutorials/index.md#prepare-a-local-network) በሚለው ክፍል የተገለጹትን የአካባቢ ተለዋዋጮች ያነባሉ።

### መገናኘት {#connect}

```js
import {
  AccountAddress,
  LocalSigningContext,
  NetworkId,
  ToriiClient,
  buildTransferAssetInstruction,
  field,
  loadKeyPair,
  quoteAndSignTransaction,
} from "@iroha/iroha-js";

const networkId = NetworkId.parse(process.env.IROHA_NETWORK_ID);
const chainDiscriminant = 753;

const keys = loadKeyPair(Buffer.from(process.env.IROHA_PRIVATE_KEY_HEX, "hex"), {
  algorithm: "ed25519",
});
const accountId = AccountAddress.fromAccount({
  publicKey: keys.publicKey,
  algorithm: keys.algorithm,
}).toI105(chainDiscriminant);

const torii = new ToriiClient(process.env.IROHA_TORII_URL, {
  localSigningContext: new LocalSigningContext(networkId, chainDiscriminant),
  allowInsecure: true, // Only for http:// on your own machine.
});
```

`chainDiscriminant` የአውታረ መረቡ የአድራሻ ቅድመ ቅጥያ ነው። ነባሪ እሴቱ 753 ሲሆን በTaira ላይ 369 ነው። የግንኙነት ነጥቡ HTTPS የሚጠቀም ከሆነ `allowInsecure`ን አያካትቱ። ይህ አማራጭ ከሌለ ደንበኛው የማንነት ማረጋገጫ መረጃን ወይም የተፈረሙ ጥያቄዎችን ባልተመሰጠረ HTTP ለመላክ ፈቃደኛ አይሆንም።

`generateKeyPair()` አዲስ የML-DSA-65 ቁልፍ ይፈጥራል። የEd25519 ቁልፍ ለማግኘት `{ algorithm: "ed25519" }` ያስተላልፉ።

### ማንበብ {#read}

```js
const { status } = await torii.getStatusSnapshot();
console.log(status.peers, status.queue_size);

for await (const balance of torii.accountAssets(accountId).iterate({ limit: 100 })) {
  console.log(balance.asset, balance.quantity);
}

const xor = await torii.accountAssets(accountId).list({
  filter: field("asset").eq(process.env.IROHA_ASSET_DEFINITION),
  limit: 10,
});
console.log(xor.items[0]?.quantity);
```

`list` አንድ ገጽ አንብቦ `items`፣ `nextCursor` እና `total` ይመልሳል። `iterate` ጠቋሚውን ተከትሎ የቀሩትን ገጾች ያነብልዎታል። መጠኖች የአስርዮሽ ቁጥሮችን የሚወክሉ ሕብረቁምፊዎች ናቸው። ወደ JavaScript ቁጥሮች አይቀይሯቸው።

`domains`፣ `accounts`፣ `assetDefinitions`፣ `nfts`፣ `rwas`፣ `transactions`፣ `subscriptions`፣ `contractEvents`፣ `assetHolders(id)`፣ `accountTransactions(id)` እና `accountPermissions(id)` በተመሳሳይ መንገድ ይሠራሉ።

### ማስገባትና ማረጋገጥ {#submit-and-confirm}

```js
const definition = process.env.IROHA_ASSET_DEFINITION;

const signed = await quoteAndSignTransaction(
  torii,
  {
    networkId,
    authority: accountId,
    instructions: [
      buildTransferAssetInstruction({
        sourceAssetHoldingId: `${definition}#${accountId}`,
        quantity: "1",
        destinationAccountId: process.env.IROHA_RECIPIENT,
      }),
    ],
    feePayment: { payer: "authority", chargeLimits: [] },
    privateKey: keys.privateKey,
    privateKeyAlgorithm: keys.algorithm,
  },
  { canonicalAuth: { accountId, privateKey: keys.privateKey } },
);
const hash = signed.hash.toString("hex");
console.log("Submitting", hash);

const result = await torii.submitTransactionAndWait(signed.signedTransaction, {
  timeoutMs: 60_000,
});
console.log(result.status.kind, result.status.block_height);
```

`feePayment` የአገልግሎት ክፍያውን የሚከፍለው ፈራሚው መለያ መሆኑን ይገልጻል። ባዶው ዝርዝር ረቂቅ ነው። `quoteAndSignTransaction` ለዚህ ይዘት የሚከፈለውን ትክክለኛ የአገልግሎት ክፍያ Torii እንዲያሳውቀው ይጠይቃል። በምላሹ ያገኛቸውን ገደቦች በይዘቱ ውስጥ አስገብቶ ይፈርማል። አውታረ መረቡ ፈጽሞ ከተፈረመባቸው ገደቦች በላይ አያስከፍልም።

የ`privateKeyAlgorithm` ነባሪ እሴት Ed25519 ስለሆነ የቁልፍዎን ስልተ ቀመር ያስተላልፉ። `canonicalAuth` የአገልግሎት ክፍያ ግምት ጥያቄውን ይፈርማል። የሚቀበለውም የEd25519 ቁልፍ ብቻ ነው።

የግብይቱ ሁኔታ `Applied` ሲሆን `submitTransactionAndWait` ውጤቱን ይመልሳል። ሁኔታውን ለብቻው በየጊዜው ለመጠየቅ መጀመሪያ `submitTransaction` ን፣ ከዚያም `waitForTransactionStatus(hash)`ን ይጥሩ።

### ክስተቶችን በዥረት መቀበል {#stream-events}

::: warning
ዥረቱ ክስተቶችን የሚያስተላልፈው ሲከሰቱ ብቻ ነው። ያለፉ ክስተቶችን እንደገና አይልክም። ግብይቱን ከማስገባትዎ በፊት ዥረቱን ይክፈቱ። ግንኙነት ከተቋረጠ ዳግም ሲገናኙ የግብይቱን ሁኔታ ያንብቡ።
:::

```js
const signal = AbortSignal.timeout(60_000);
const filter = field("tx_hash")
  .eq(hash)
  .and(field("tx_status").in(["Approved", "Rejected"]));

for await (const event of torii.streamEvents({ filter, signal })) {
  if (event.event === "stream_error") throw new Error("event stream ended");
  console.log(event.data.status, event.data.rejection_code);
  break;
}
```

### ስህተቶችን ማስተናገድ {#handle-errors}

| ስህተት | ትርጉም |
| --- | --- |
| `ToriiHttpError` | Torii ጥያቄውን ውድቅ አድርጓል። `status`፣ `envelopeCode`፣ `errorMessage` እና `rejectCode` ያንብቡ። |
| `ListQueryError`፣ `FilterSyntaxError` | የንባብ ጥያቄው ልክ አይደለም። SDK አልላከውም። |
| `TransactionStatusError` | ግብይቱ በ`Rejected` ወይም በ`Expired` ተጠናቋል። |
| `TransactionTimeoutError` | ውጤቱ አይታወቅም። `hashHex` ይፈትሹ፣ አዲስ ግብይት አይላኩ። |

## በTaira ላይ በንባብ ብቻ ይሞክሩ {#try-taira-read-only}

የፊርማና የNorito ግብይት ኮድ ከመጨመርዎ በፊት በNode.js 24 ውስጥ አብሮ የተካተተውን `fetch` ተጠቅመው Taira-ን ይፈትሹ፦

```js
const root = "https://taira.sora.org";

const status = await fetch(`${root}/status`, {
  headers: { Accept: "application/json" },
}).then((res) => res.json());
console.log({
  blocks: status.blocks,
  queueSize: status.queue_size,
  peers: status.peers,
});

const domains = await fetch(`${root}/v1/domains?limit=5`).then((res) =>
  res.json(),
);
console.log(domains.items.map((domain) => domain.id));

const assets = await fetch(`${root}/v1/assets/definitions?limit=5`).then((res) =>
  res.json(),
);
for (const asset of assets.items) {
  console.log(asset.id, asset.name, asset.mintable);
}
```

በ`taira-readonly.mjs` ስም ያስቀምጡትና ያስኪዱት፦

```bash
node taira-readonly.mjs
```

ወደ ተፈረመባቸው የSDK ጥሪዎች የሚሸጋገሩት እነዚህ የንባብ ብቻ ፍተሻዎች ከተሳኩ በኋላ ብቻ ይሁን። ይፋዊው Taira ወረፋው መሙላቱን የሚያሳይ ምላሽ ወይም የመግቢያ በር ስህተት ለጊዜው ሊመልስ ስለሚችል በCI ውስጥ በሥራ ላይ ባለ መረብ የሚካሄዱ ሙከራዎች በምርጫ ብቻ እንዲነቁ ያድርጉ።

ከንዑስ ዱካዎች የሚያስመጧቸው ጠቃሚ ክፍሎች፦

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## በአሳሽ ውስጥ የሚሠሩ መተግበሪያዎች {#browser-applications}

Connectን በአሳሽ ብቻ ለማስጀመር በዋናነት ለNode የተዘጋጀውን `ToriiClient` በማስመጣት ፋንታ `@iroha/iroha-js/connect-browser` ይጠቀሙ። ለንባብና ለክስተት ዥረቶች ከ`@iroha/iroha-js/torii-browser` የሚገኘውን `ToriiBrowserClient` ይጠቀሙ።

መለያ ለመፍጠር፣ የመለያን ጥሬ ውሂብ ከኮድ ለመፍታት፣ I105ን ለመተንተን እንዲሁም ይፋዊ ቁልፍን ወይም ባለብዙ ፊርማ ተቆጣጣሪን ለመቀበል በሥርዓቱ ላይ በቀጥታ የሚሠራውና የተረጋገጠው የRust ማገናኛ ያስፈልጋል። የአሳሽ ስሪቱ ለውጭ አጠቃቀም የሚያቀርባቸው ስሞችና የTypeScript ዓይነቶች እንዳሉ ይቆያሉ። ሆኖም መለያ ለመቀበል የሚያገለግል እያንዳንዱ የመግቢያ ነጥብ ግብዓቱን ከማንበቡ በፊት በሥርዓቱ ላይ በቀጥታ የሚሠራው ክፍል እንደማይገኝ የሚያመለክት ስህተት ያስነሳል። መለያው ተቀባይነት እንዲያገኝ የአድራሻው መዋቅር ትክክል መሆኑ ብቻ አይበቃም። መለያ የሚያስፈልጋቸውን ግብይቶች ለመገንባት፣ በውጭ የመፈረም ሂደቱን ለማጠናቀቅ፣ በConnect መለያ ለመቀበልና ለማሰማራት የNode.js ራንታይምን በሥርዓቱ ላይ በቀጥታ ከሚሠራውና ከተረጋገጠው አስተናጋጅ ጋር ይጠቀሙ። ክዋኔዎቹ መለያ መቀበልን እስካላካተቱ ድረስ በአሳሽ ውሂብ ማስተላለፍ፣ የግንባታ ውጤቶችን ሃሽ ማስላትና Connectን ማስነሳት አሁንም ይቻላል።

በ`javascript/iroha_connect_widget` ውስጥ ለብቻው የሚገኘው `@iroha/connect-widget` ጥቅል የኪስ ቦርሳ አዝራርን እንደ ድር አካል ያክላል፦

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

አዝራሩ `iroha-connect-approved` እና `iroha-connect-disconnected` የተባሉትን ክስተቶች ያስነሳል። በመጀመሪያው ክስተት ውስጥ የኪስ ቦርሳው መለያ በ`event.detail.accountId` ይገኛል። የTorii ኖድ የገጽዎን መነሻ አድራሻ መፍቀድ አለበት። `torii.cors.enabled = true` ብለው ያዋቅሩና መነሻ አድራሻውን ወደ `torii.cors.allowed_origins` ያክሉ። ሙሉውን ሂደት ለማየት [የኪስ ቦርሳ ማገናኘት](/am/cookbook/wallet-connect.md) ይመልከቱ።

## አብሮገነብ ኤስክሮ {#native-escrow}

የJavaScript እና የTypeScript መተግበሪያዎች በKotodama ውሎች አማካይነት የገበያ መድረኩን ኤስክሮ መጠቀም ይችላሉ። የኤስክሮ አስተናጋጅ ጥሪዎችን በ`@iroha/iroha-js/kotodama-compiler` ያቀናብሩ። የኤስክሮ አስተናጋጅ ጥሪ ምሳሌ ለማየት [አብሮገነብ የንብረት ኤስክሮ](/am/blockchain/escrow.md#javascript-and-typescript-kotodama) ይመልከቱ።

በቅድመ ሁኔታ ለሚሠራ ኤስክሮ ትእዛዞችን በቀጥታ የሚገነቡ ተግባራት አሉ። እነሱም `buildOpenConditionalEscrowInstruction`፣ `buildAttestEscrowConditionInstruction` እና `buildExpireConditionalEscrowInstruction` ናቸው። የንብረት መቆለፊያን ለመሰረዝ `buildCancelAssetLockInstruction` ይጠቀሙ።

## አሁን የሚሸፈኑ ባህሪያት {#current-coverage}

SDK ትኩረት የሚሰጠው ለሚከተሉት ነው፦

- ለTorii HTTP፣ ከአገልጋዩ ለሚላኩ ክስተቶችና ለWebSocket የሚያገለግሉ አጋዥ ተግባራት
- የNorito ግብይትና ትእዛዝ መገንቢያዎች
- የኤስክሮ አስተናጋጅ ጥሪዎችን አብሮገነብ ተግባራት ጨምሮ የKotodama ኮድን ማጠናቀር
- በML-DSA-65 (ነባሪ)፣ በEd25519 እና በሌሎች ስልተ ቀመሮች መፈረምና ቁልፍ መፍጠር
- ውጤቶችን በገጽ ለመከፋፈልና እንደገና ለመሞከር የሚያግዙ ተግባራት
- Connect-ን በአሳሽ ውስጥ ለማስጀመር የሚያግዙ ተግባራት
- የግል Kaigi ጥሪዎች። [የKaigi ፈቃድ አሰጣጥ](/am/guide/tutorials/kaigi.md) ይመልከቱ።
- የKagemusha የኪስ ቦርሳ ማስረጃዎችን ማንበብ። የማውጣት፣ የመጨረሻ ውሳኔ የማግኘትና የዘመን መዝገቦችን ይጫኑ።

## በዋናው ኮድ ማከማቻ ያሉ ማጣቀሻዎች {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
