---
translation_locale: dz
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# JavaScript དང་ TypeScript {#javascript-and-typescript}

[སྤོ་སོར་འབད་ནི](/dz/guide/tutorials/index.md#run-the-transfer)

ད་ལྟོའི་ JavaScript SDK དེ་ Iroha འབྱུང་ཁུངས་སྡོང་རིམ་ནང་གི་ `@iroha/iroha-js` ཐུམ་སྒྲིལ་ཨིན། Node.js ནང་ལས་འདི་ལག་ལེན་འཐབ་སྟེ་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ལྷག་ ཚོང་འབྲེལ་བཟོ་སྟེ་མིང་རྟགས་བཀོད་ མཐའ་བཅད་ཚུན་བསྒུག་ འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི་དང་ Kotodama གན་རྒྱ་ཚུ་ཕྱོགས་སྒྲིག་འབད། བརྡ་འཚོལ་གློག་རིམ་ཚུ་གིས་ Torii ལས་ལྷག་ནི་དང་དངུལ་ཁུག་མཐུད་ནི་ལུ་དེ་གི་སྡེ་ཕྲན་ཉུང་སུ་ཅིག་ལག་ལེན་འཐབ་ཨིན།

## འབྱུང་ཁུངས་ཀོཌི་ལས་བཟོ་སྐྲུན་འབད་ནི {#build-from-source}

ད་ལྟོ་ཐུམ་སྒྲིལ་འདི་མི་མང་གི་ npm ཐོ་མཛོད་ལས་མི་ཐོབ། ཁྱོད་ཀྱིས་དམིགས་མི་མཐུད་མཚམས་དང་ཅོག་འཐདཔ་སྦེ་ གཏན་འཇགས་བཟོ་ཡོད་པའི་ Iroha འབྱུང་ཁུངས་ཀོཌི་གི་ཐོན་རིམ་དེ་རང་ལས་བཟོ་སྐྲུན་འབད:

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

Node.js 24 དང་ `rustup` ཐོག་ལས་གཞི་བཙུགས་འབད་མི་ Rust 1.99.1 དགོ། འགྱུར་ཅན་འདི་ཚུ་ལས་གཅིག་མ་ཚང་རུང་རང་ལུགས་བཟོ་སྐྲུན་བཀགཔ་ཨིན། `RUSTC_BOOTSTRAP` དང་ `CARGO_PROFILE_*` འགྱུར་ཅན་ག་ར་གནས་གོང་མ་བཀོད་པར་བཞག།

གཞི་སྟེགས་རང་གི་དོན་ལུ་བཟོ་སྐྲུན་འབད་བའི་བྱ་རིམ་གྱིས་ `cargo build -p iroha_js_host` ཐུམ་སྒྲིལ་ནང་གཡོག་བཀོལ་ཏེ་ SDK འགོ་བཙུགསཔ་ད་ལག་ལེན་འཐབ་མི་གཞི་སྟེགས་རེ་རེའི་ཞིབ་དཔྱད་བསྡོམས་ཐོ་བཀོད་འབདཝ་ཨིན། འབྱུང་ཁུངས་ཀོཌི་ལས་བཟོ་སྐྲུན་འབདཝ་ད་ བདེན་དཔྱད་འབད་ཚར་མི་ཧོསཊི་དེ་ `native/` ནང་བཞགཔ་ཨིན། སོ་སོར་བཟོ་སྐྲུན་འབད་དེ་ཞིབ་དཔྱད་བསྡོམས་ཀྱིས་བདེན་དཔྱད་འབད་ཡོད་མི་ཧོསཊི་ཅིག་ཆེད་དུ་སྤྲོདཔ་ད་རྐྱངམ་ཅིག་ `IROHA_JS_NATIVE_DIR` གཞི་སྒྲིག་འབད། ཐུམ་སྒྲིལ་འདི་ ESM རྐྱངམ་ཅིག་ཨིན། CommonJS ལས་འབད་བ་ཅིན་ གཡོག་བཀོལ་བའི་སྐབས་ལུ་ `import()` ལག་ལེན་འཐབ།

བཟོ་སྐྲུན་འབད་མི་ཐུམ་སྒྲིལ་དེ་འགྲུལ་ལམ་ཐོག་ལས་གློག་རིམ་ལུ་ཁ་སྐོང་རྐྱབ།

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## མགྱོགས་པར་འགོ་བཙུགས་ནི {#quickstart}

དཔེ་ཚུ་གིས་ [ས་གནས་ཡོངས་འབྲེལ་གྲ་སྒྲིག་འབད་ནི](/dz/guide/tutorials/index.md#prepare-a-local-network) ནང་གི་མཐའ་འཁོར་འགྱུར་ཅན་ཚུ་ལྷགཔ་ཨིན།

### མཐུད་ནི {#connect}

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

`chainDiscriminant` དེ་ཡོངས་འབྲེལ་གྱི་ཁ་བྱང་སྔོན་རྟགས་ཨིན། སྔོན་སྒྲིག་ལུ་ 753 དང་ Taira ལུ་ 369 ཨིན། མཐུད་ས་གིས་ HTTPS ལག་ལེན་འཐབ་ད་ `allowInsecure` མ་བཙུགས། དེ་མེད་པ་ཅིན་ ཞབས་ཏོག་ལེན་མི་གིས་ HTTP སྤྱིར་བཏང་ཐོག་ལས་ངོ་སྤྲོད་གནད་སྡུད་ཡང་ན་མིང་རྟགས་ཅན་གྱི་ཞུ་བ་གཏང་མི་བཏུབ།

`generateKeyPair()` གིས་ ML-DSA-65 ལྡེ་མིག་གསརཔ་བཟོཝ་ཨིན། Ed25519 ལྡེ་མིག་ལུ་ `{ algorithm: "ed25519" }` སྤྲོད།

### ལྷག་ནི {#read}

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

`list` གིས་ཤོག་ལེབ་གཅིག་ལྷག་སྟེ་ `items` དང་ `nextCursor` དེ་ལས་ `total` སླར་ལོག་བྱིནམ་ཨིན། `iterate` གིས་ཁྱོད་ཀྱི་ཚབ་ལུ་འོད་རྟགས་དང་བསྟུན་ཏེ་ཤོག་ལེབ་ཤུལ་མམ་ཚུ་ལྷགཔ་ཨིན། འབོར་ཚད་ཚུ་བཅུ་ཚག་གི་ཡིག་རྒྱུན་ཨིན། དེ་ཚུ་ JavaScript ཨང་གྲངས་ལུ་མ་བསྒྱུར།

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` དང་ `accountPermissions(id)` ཚུ་གིས་ཡང་ལཱ་ཅོག་འཐདཔ་སྦེ་འབདཝ་ཨིན།

### ཕུལ་ཏེ་ངེས་གཏན་བཟོ་ནི {#submit-and-confirm}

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

`feePayment` གིས་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་གིས་འཐུས་སྤྲོདཔ་ཨིནམ་སྟོནམ་ཨིན། ཐོ་སྟོངམ་དེ་ཟིན་བྲིས་ཨིན། `quoteAndSignTransaction` གིས་ Torii ལས་ནང་དོན་གནད་སྡུད་འདི་གི་འཐུས་ཏག་ཏག་ཞུ་སྟེ་ ལོག་ཐོབ་མི་ཚད་བཀག་ཚུ་དེ་ནང་བཙུགས་ཏེ་མིང་རྟགས་བཀོདཔ་ཨིན། ཡོངས་འབྲེལ་གྱིས་མིང་རྟགས་བཀོད་པའི་ཚད་བཀག་ལས་ལྷག་སྟེ་ནམ་ཡང་མི་ལེན།

`privateKeyAlgorithm` གི་སྔོན་སྒྲིག་ Ed25519 ཨིནམ་ལས་ རང་གི་ལྡེ་མིག་གི་ཨཱལ་གོ་རི་དམ་སྤྲོད། `canonicalAuth` གིས་འཐུས་ཀྱི་སྔོན་རྩིས་ཞུ་བ་ལུ་མིང་རྟགས་བཀོདཔ་དང་ Ed25519 ལྡེ་མིག་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།

ཚོང་འབྲེལ་ `Applied` འགྱོཝ་ད་ `submitTransactionAndWait` གི་གྲུབ་འབྲས་ཐོབ་ཨིན། ལོགས་སུ་ཡང་བསྐྱར་འདྲི་ནི་ལུ་ `submitTransaction` འབོད་དེ་ `waitForTransactionStatus(hash)` འབོད།

### འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི {#stream-events}

::: warning
རྒྱུན་སྤེལ་འདི་ཐད་ཀར་རྐྱངམ་ཅིག་ཨིནམ་དང་ ཧེ་མའི་འབྱུང་རྐྱེན་ཚུ་ལོག་མི་གཏང་། མ་ཕུལ་བའི་ཧེ་མ་ཁ་ཕྱེ་སྟེ་ ལོག་མཐུད་ཞིནམ་ལས་ཚོང་འབྲེལ་གྱི་གནས་ཚད་ལྷག།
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

### འཛོལ་བ་སེལ་ནི {#handle-errors}

| འཛོལ་བ | གོ་དོན |
| --- | --- |
| `ToriiHttpError` | Torii གིས་ཞུ་བ་ངོས་ལེན་མ་འབད། `status` དང་ `envelopeCode` `errorMessage` དེ་ལས་ `rejectCode` ལྷག། |
| `ListQueryError`, `FilterSyntaxError` | འདྲི་དཔྱད་ནུས་མེད་ཨིན། SDK གིས་མ་བཏང་། |
| `TransactionStatusError` | ཚོང་འབྲེལ་ `Rejected` ཡང་ན་ `Expired` སྦེ་མཇུག་བསྡུ་ཡི། |
| `TransactionTimeoutError` | གྲུབ་འབྲས་མ་ཤེས། `hashHex` བལྟ། ཚོང་འབྲེལ་གསརཔ་མ་གཏང་། |

## Taira ལྷག་ནི་རྐྱངམ་ཅིག་སྦེ་ཚོད་བལྟ {#try-taira-read-only}

མིང་རྟགས་བཀོད་ནི་དང་ Norito ཚོང་འབྲེལ་གྱི་ཀོཌི་ཁ་སྐོང་མ་རྐྱབ་པའི་ཧེ་མ་ Node.js 24 ནང་ཚུད་དེ་ཡོད་མི་ `fetch` ལག་ལེན་འཐབ་སྟེ་ Taira ལུ་ཞུ་བ་གཏང་སྟེ་བལྟ:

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

འདི་ `taira-readonly.mjs` སྦེ་སྲུང་བཞག་འབད་ཞིནམ་ལས་གཡོག་བཀོལ:

```bash
node taira-readonly.mjs
```

ལྷག་ནི་རྐྱངམ་ཅིག་གི་ཞིབ་དཔྱད་འདི་ཚུ་མཐར་འཁྱོལ་ཞིནམ་ལས་རྐྱངམ་ཅིག་ མིང་རྟགས་ཅན་གྱི་ SDK འབོད་ནི་འགོ་བཙུགས། མི་མང་གི་ Taira ལས་གནས་སྐབས་ཅིག་གྱལ་རིམ་གང་ཡོད་པའི་ལན་ཡང་ན་འཛུལ་སྒོའི་འཛོལ་བ་ལོག་འོང་སྲིདཔ་ལས་ CI ནང་ལག་ལེན་ཡོད་པའི་ཡོངས་འབྲེལ་གྱི་བརྟག་དཔྱད་ཚུ་གདམ་ཁ་རྐྱབ་ད་རྐྱངམ་ཅིག་གཡོག་བཀོལ་བཏུབ་སྦེ་བཞག།

ལམ་ཡན་ལག་ལས་ནང་འདྲེན་འབད་ནི་ལུ་ཕན་ཐོགས་པའི་དཔེ་ཚུ:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## བརྡ་འཚོལ་གློག་རིམ་ཚུ {#browser-applications}

བརྡ་འཚོལ་ནང་རྐྱངམ་ཅིག་ Connect འགོ་བཙུགས་ནི་ལུ་ Node གཙོ་བོ་བཏོན་མི་ `ToriiClient` ངོས་འདྲ་བ་ནང་འདྲེན་འབད་ནིའི་ཚབ་ལུ་ `@iroha/iroha-js/connect-browser` ལག་ལེན་འཐབ། ལྷག་ནི་དང་འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་ལུ་ `@iroha/iroha-js/torii-browser` ནང་གི་ `ToriiBrowserClient` ལག་ལེན་འཐབ།

རྩིས་ཐོ་བཟོ་ནི་དང་ རྩིས་ཐོའི་གནད་སྡུད་མ་བཅོས་པ་ཌི་ཀོཌི་འབད་ནི་ I105 དབྱེ་དཔྱད་འབད་ནི་ མི་མང་ལྡེ་མིག་ ཡང་ན་ མིང་རྟགས་སྣ་མང་གི་ཚད་འཛིན་པ་ངོས་ལེན་འབད་ནི་ལུ་ བདེན་དཔྱད་འབད་ཡོད་པའི་རང་ལུགས་ Rust མཐུད་བྱེད་དགོ། བརྡ་འཚོལ་གྱི་ཕྱིར་འདྲེན་ཚུ་ནང་ ཕྱི་ཁ་ལས་ལག་ལེན་འཐབ་བཏུབ་པའི་མིང་ཚུ་དང་ TypeScript གི་དབྱེ་བ་ཚུ་ཅོག་ར་འཐདཔ་སྦེ་བཞགཔ་ཨིན། ཨིན་རུང་ རྩིས་ཐོ་ངོས་ལེན་འབད་སའི་འཛུལ་ས་རེ་རེ་གིས་ རང་གི་ནང་འཇུག་མ་ལྷག་པའི་ཧེ་མ་ལས་ རང་ལུགས་མཐུད་བྱེད་འཐོབ་མི་ཚུགས་པའི་འཛོལ་བ་བཏོནམ་ཨིན། ཁ་བྱང་གི་བཀོད་རིས་འགྲིག་པ་ཙམ་གྱིས་ རྩིས་ཐོ་ངོས་ལེན་འབད་ནི་ལུ་མི་ལང་། རྩིས་ཐོ་ལུ་བརྟེན་པའི་ཚོང་འབྲེལ་བཟོ་ནི་དང་ ཕྱི་ཁ་ལས་མིང་རྟགས་བཀོད་ནིའི་བྱ་རིམ་མཇུག་བསྡུ་ནི་ Connect ནང་རྩིས་ཐོ་ངོས་ལེན་འབད་ནི་ བཀྲམ་སྤེལ་འབད་ནི་ཚུ་ལུ་ བདེན་དཔྱད་འབད་ཡོད་པའི་རང་ལུགས་ཧོསཊི་དང་གཅིག་ཁར་ Node.js གཡོག་བཀོལ་མ་ལག་ལག་ལེན་འཐབ། རྩིས་ཐོ་ངོས་ལེན་འབད་ནི་མེད་སར་ བརྡ་འཚོལ་ཐོག་ལས་གནད་སྡུད་སྐྱེལ་འདྲེན་འབད་ནི་དང་ གྲུབ་ཆས་ཀྱི་ཧེཤ་རྩིས་བཏོན་ནི་ Connect འགོ་བཙུགས་ནི་ཚུ་ ད་རུང་ཡང་འབད་ཚུགས།

`javascript/iroha_connect_widget` ནང་ལོགས་སུ་ཡོད་པའི་ཐུམ་སྒྲིལ་ `@iroha/connect-widget` གིས་དངུལ་ཁུག་ཨེབ་རྟ་ཅིག་ཝེབ་ཆ་ཤས་སྦེ་ཁ་སྐོང་རྐྱབ་ཨིན།

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

དེ་གིས་ `event.detail.accountId` ནང་དངུལ་ཁུག་གི་རྩིས་ཐོ་བཙུགས་མི་ `iroha-connect-approved` དང་ `iroha-connect-disconnected` འབྱུང་རྐྱེན་གཉིས་སྤེལཝ་ཨིན། Torii མཐུད་མཚམས་ཀྱིས་ཁྱོད་ཀྱི་ཤོག་ལེབ་ཀྱི་འབྱུང་ས་ལུ་གནང་བ་བྱིན་དགོ། `torii.cors.enabled = true` སྦེ་བཀོད་དེ་འབྱུང་ས་དེ་ `torii.cors.allowed_origins` ནང་བཙུགས། བྱ་རིམ་ཧྲིལ་བུམ་ལུ་ [དངུལ་ཁུག་མཐུད་ནི](/dz/cookbook/wallet-connect.md) བལྟ།

## རང་ལུགས་བར་གཏོགས་བདག་ཉར {#native-escrow}

JavaScript དང་ TypeScript གློག་རིམ་ཚུ་གིས་ Kotodama གན་རྒྱ་ཐོག་ལས་ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་ལག་ལེན་འཐབ་ཚུགས། `@iroha/iroha-js/kotodama-compiler` གིས་བར་གཏོགས་བདག་ཉར་གྱི་ཧོསཊི་འབོད་ནི་ཚུ་ཕྱོགས་སྒྲིག་འབད། བར་གཏོགས་བདག་ཉར་གྱི་ཧོསཊི་འབོད་ནིའི་དཔེ་ལུ་ [རང་ལུགས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར](/dz/blockchain/escrow.md#javascript-and-typescript-kotodama) བལྟ།

ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ལུ་བཀོད་རྒྱ་ཐད་ཀར་བཟོ་མི་ `buildOpenConditionalEscrowInstruction` དང་ `buildAttestEscrowConditionInstruction` དེ་ལས་ `buildExpireConditionalEscrowInstruction` ཡོད། རྒྱུ་དངོས་བཀག་སྡོམ་འབད་མི་ཆ་མེད་གཏང་ནི་ལུ་ `buildCancelAssetLockInstruction` ལག་ལེན་འཐབ།

## ད་ལྟོ་ཚུད་ཡོད་མི་ཚུ {#current-coverage}

SDK གིས་གཤམ་གསལ་ལུ་གཙོ་བོར་བཏོནམ་ཨིན:

- Torii HTTP དང་ སར་བར་གྱིས་བཏང་མི་འབྱུང་རྐྱེན་ WebSocket གི་གྲོགས་རམ་ཚུ
- Norito ཚོང་འབྲེལ་དང་བཀོད་རྒྱ་བཟོ་མི་ཚུ
- ཧོསཊི་འབོད་ནིའི་དོན་ལུ་ནང་ཚུད་བར་གཏོགས་བདག་ཉར་ལས་འགན་ཚུ་དང་བཅས་པའི་ Kotodama ཕྱོགས་སྒྲིག
- ML-DSA-65 (སྔོན་སྒྲིག་) དང་ Ed25519 དེ་ལས་ཨཱལ་གོ་རི་དམ་གཞན་ཚུ་གིས་མིང་རྟགས་བཀོད་ནི་དང་ལྡེ་མིག་བཟོ་ནི
- ཤོག་ལེབ་སྦེ་དབྱེ་ནི་དང་ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་ཕན་གྲོགས་ཚུ
- བརྡ་འཚོལ་པ་ནང་ Connect འགོ་བཙུགས་ནིའི་ཕན་གྲོགས་ཚུ
- གསང་བའི་ Kaigi ཁ་པར་ཚུ་ [Kaigi དབང་ཆ་སྤྲོད་ནི](/dz/guide/tutorials/kaigi.md) བལྟ།
- Kagemusha དངུལ་ཁུག་གི་སྒྲུབ་བྱེད་ལྷག་ནི་ལུ་ སྤྲོད་སྤེལ་དང་མཐའ་བཅད་ དུས་རིམ་གྱི་ཐོ་ཚུ་མངོན་གསལ་འབད།

## འབྱུང་ཁུངས་ངོ་མའི་གཞི་བསྟུན་ཚུ {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
