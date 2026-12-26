---
translation_locale: my
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# JavaScript နှင့် TypeScript {#javascript-and-typescript}

[လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန်](/my/guide/tutorials/index.md#run-the-transfer)

လက်ရှိ JavaScript SDK သည် Iroha မူရင်းကုဒ်ဖိုင်တွဲအောက်ရှိ `@iroha/iroha-js` ပက်ကေ့ချ် ဖြစ်သည်။ လယ်ဂျာအခြေအနေ ဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တည်ဆောက်၍ လက်မှတ်ထိုးရန်၊ အပြီးသတ်အတည်ပြုမှုကို စောင့်ရန်၊ ဖြစ်ရပ်များ ဆက်တိုက်ရယူရန်နှင့် Kotodama စာချုပ်များကို ကွန်ပိုင်လုပ်ရန် Node.js မှ ၎င်းကို သုံးပါ။ ဘရောက်ဇာအက်ပ်များက Torii မှ ဖတ်ရန်နှင့် ဝေါလက်ချိတ်ဆက်ရန် ၎င်း၏ မော်ဂျူးအနည်းငယ်ကို သုံးသည်။

## မူရင်းကုဒ်မှ တည်ဆောက်ခြင်း {#build-from-source}

လက်ရှိတွင် အများသုံး npm မှတ်ပုံတင်စာရင်းမှ ဤပက်ကေ့ချ်ကို မရနိုင်သေးပါ။ ရည်ရွယ်သည့် နုဒ်အတွက် ပုံသေသတ်မှတ်ထားသော Iroha မူရင်းကုဒ်ဗားရှင်း တစ်ခုတည်းမှ တည်ဆောက်ပါ:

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

Node.js 24 နှင့် `rustup` မှတစ်ဆင့် ထည့်သွင်းထားသည့် Rust 1.99.1 လိုအပ်သည်။ ဤကိန်းရှင်များထဲမှ တစ်ခုခုပျောက်နေလျှင် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ကုဒ် တည်ဆောက်မှု ရပ်သွားသည်။ `RUSTC_BOOTSTRAP` နှင့် `CARGO_PROFILE_*` ကိန်းရှင်အားလုံးကို မသတ်မှတ်ဘဲ ထားပါ။

စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ကုဒ် တည်ဆောက်မှုက `cargo build -p iroha_js_host` ကို အတွင်းမှ ခေါ်သုံးပြီး SDK စတင်ချိန်တွင် သုံးသည့် ပလက်ဖောင်းအလိုက် စစ်ဆေးကိန်းကို မှတ်တမ်းတင်သည်။ မူရင်းကုဒ်မှ တည်ဆောက်ရာတွင် ထိုစစ်ဆေးအတည်ပြုထားသည့် လက်ခံလည်ပတ်ပေးသော ပရိုဂရမ်ကို `native/` ထဲ ထည့်သည်။ သီးခြားတည်ဆောက်ပြီး စစ်ဆေးကိန်းဖြင့် အတည်ပြုထားသည့် လက်ခံလည်ပတ်ပေးသော ပရိုဂရမ်ကို ရည်ရွယ်၍ ပေးမှသာ `IROHA_JS_NATIVE_DIR` သတ်မှတ်ပါ။ ပက်ကေ့ချ်သည် ESM သီးသန့်ဖြစ်ပြီး CommonJS မှ သုံးလျှင် လုပ်ဆောင်နေစဉ် ခေါ်ယူသည့် `import()` ကို သုံးပါ။

တည်ဆောက်ပြီးသည့် ပက်ကေ့ချ်ကို ဖိုင်လမ်းကြောင်းဖြင့် မိမိအက်ပ်ထဲ ထည့်ပါ။

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## အမြန်စတင်ခြင်း {#quickstart}

နမူနာများက [စက်တွင်းကွန်ရက် ပြင်ဆင်ခြင်း](/my/guide/tutorials/index.md#prepare-a-local-network) ပါ ပတ်ဝန်းကျင်ကိန်းရှင်များကို ဖတ်သည်။

### ချိတ်ဆက်ခြင်း {#connect}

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

`chainDiscriminant` သည် ကွန်ရက်၏ လိပ်စာရှေ့ဆက်ကိန်း ဖြစ်သည်။ မူလသတ်မှတ်ချက်မှာ 753 ဖြစ်ပြီး Taira တွင် 369 ဖြစ်သည်။ ဆက်သွယ်ရာလိပ်စာက HTTPS သုံးလျှင် `allowInsecure` ကို ချန်ထားပါ။ ၎င်းမပါလျှင် ကလိုင်းယင့်က ကုဒ်မဝှက်သည့် HTTP မှတစ်ဆင့် အထောက်အထားများ သို့မဟုတ် လက်မှတ်ပါ တောင်းဆိုချက်များ ပို့ရန် ငြင်းပယ်သည်။

`generateKeyPair()` က ML-DSA-65 ကီးအသစ် ဖန်တီးသည်။ Ed25519 ကီးအတွက် `{ algorithm: "ed25519" }` ကို ပေးပါ။

### ဖတ်ရှုခြင်း {#read}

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

`list` က စာမျက်နှာတစ်ခုကို ဖတ်ပြီး `items`၊ `nextCursor` နှင့် `total` ကို ပြန်ပေးသည်။ `iterate` က နေရာညွှန်ကိန်းအတိုင်း အလိုအလျောက် လိုက်ဖတ်ပေးသည်။ ပမာဏများသည် ဒဿမကိန်းများကို စာသားအဖြစ် ဖော်ပြထားခြင်း ဖြစ်သည်။ ၎င်းတို့ကို JavaScript ကိန်းဂဏန်းများအဖြစ် မပြောင်းပါနှင့်။

`domains`၊ `accounts`၊ `assetDefinitions`၊ `nfts`၊ `rwas`၊ `transactions`၊ `subscriptions`၊ `contractEvents`၊ `assetHolders(id)`၊ `accountTransactions(id)` နှင့် `accountPermissions(id)` တို့လည်း အလားတူ အလုပ်လုပ်သည်။

### တင်သွင်းခြင်းနှင့် အတည်ပြုခြင်း {#submit-and-confirm}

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

`feePayment` က လက်မှတ်ထိုးသည့် အကောင့်က ဝန်ဆောင်ခပေးမည်ဟု ဆိုလိုသည်။ ဗလာစာရင်းသည် မူကြမ်းဖြစ်သည်။ `quoteAndSignTransaction` က ဤပေးပို့သည့်ဒေတာအတွက် ဝန်ဆောင်ခ အတိအကျကို Torii ထံမှ တောင်းယူပြီး ပြန်ရသည့် ကန့်သတ်ချက်များကို ဒေတာထဲထည့်ကာ လက်မှတ်ထိုးသည်။ ကွန်ရက်က လက်မှတ်ထိုးထားသည့် ကန့်သတ်ချက်များထက် လုံးဝ ပိုမကောက်ပါ။

`privateKeyAlgorithm` ၏ မူလသတ်မှတ်ချက်မှာ Ed25519 ဖြစ်သဖြင့် မိမိကီး၏ အယ်လ်ဂိုရစ်သမ်ကို ပေးပါ။ `canonicalAuth` က ဝန်ဆောင်ခ ခန့်မှန်းချက် တောင်းဆိုချက်ကို လက်မှတ်ထိုးပြီး Ed25519 ကီးကိုသာ လက်ခံသည်။

ထရန်ဇက်ရှင် `Applied` ဖြစ်ချိန်တွင် `submitTransactionAndWait` က ရလဒ်ပြန်ပေးသည်။ သီးခြား ထပ်ခါတလဲလဲ မေးမြန်းစစ်ဆေးရန် `submitTransaction` ကို ခေါ်ပြီးနောက် `waitForTransactionStatus(hash)` ကို ခေါ်ပါ။

### ဖြစ်ရပ်များ ဆက်တိုက်ရယူခြင်း {#stream-events}

::: warning
ဒေတာစီးကြောင်းမှ လက်ရှိဖြစ်ရပ်များကိုသာ ရပြီး ယခင်ဖြစ်ရပ်များကို ပြန်မပို့ပါ။ မတင်သွင်းမီ ဒေတာစီးကြောင်းကို ဖွင့်ပြီး ပြန်ချိတ်ဆက်ပြီးနောက် ထရန်ဇက်ရှင်အခြေအနေကို ဖတ်ပါ။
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

### အမှားများ ကိုင်တွယ်ခြင်း {#handle-errors}

| အမှား | အဓိပ္ပာယ် |
| --- | --- |
| `ToriiHttpError` | Torii က တောင်းဆိုချက်ကို ငြင်းပယ်သည်။ `status`၊ `envelopeCode`၊ `errorMessage` နှင့် `rejectCode` ကို ဖတ်ပါ။ |
| `ListQueryError`၊ `FilterSyntaxError` | ဒေတာဖတ်ရန် တောင်းဆိုချက် အကျုံးမဝင်ပါ။ SDK က မပို့ခဲ့ပါ။ |
| `TransactionStatusError` | ထရန်ဇက်ရှင်သည် `Rejected` သို့မဟုတ် `Expired` အဖြစ် အဆုံးသတ်သည်။ |
| `TransactionTimeoutError` | ရလဒ် မသိရသေးပါ။ `hashHex` ကို စစ်ဆေးပါ။ ထရန်ဇက်ရှင်အသစ် မပို့ပါနှင့်။ |

## Taira ကို ဖတ်ရန်သီးသန့် စမ်းကြည့်ခြင်း {#try-taira-read-only}

လက်မှတ်ထိုးသည့် ကုဒ်နှင့် Norito ထရန်ဇက်ရှင်ကုဒ် မထည့်မီ Node.js 24 တွင် အသင့်ပါသည့် `fetch` ဖြင့် Taira ကို စမ်းသပ်ဆက်သွယ်ပါ:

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

၎င်းကို `taira-readonly.mjs` အဖြစ် သိမ်းပြီး လုပ်ဆောင်ပါ:

```bash
node taira-readonly.mjs
```

ဤဖတ်ရန်သီးသန့် စစ်ဆေးမှုများ အလုပ်လုပ်ပြီးမှသာ လက်မှတ်ထိုးထားသည့် SDK ခေါ်သုံးမှုများသို့ ပြောင်းပါ။ အများသုံး Taira က တန်းစီစာရင်းပြည့်နေကြောင်း သို့မဟုတ် ဂိတ်ဝေးအမှားကို ခေတ္တ ပြန်ပေးနိုင်သဖြင့် CI တွင် လည်ပတ်နေသည့် ကွန်ရက်ပေါ်၌ စမ်းသပ်မှုများကို ရွေးချယ်ဖွင့်မှသာ လုပ်ဆောင်စေပါ။

အသုံးဝင်သည့် လမ်းကြောင်းခွဲမှ တင်သွင်းမှုများ:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## ဘရောက်ဇာအက်ပ်များ {#browser-applications}

ဘရောက်ဇာတွင်သာ Connect ကို အစပြုရန် Node အတွက် အဓိကရည်ရွယ်သည့် `ToriiClient` လုပ်ဆောင်ချက်များကို တင်သွင်းမည့်အစား `@iroha/iroha-js/connect-browser` ကို သုံးပါ။ ဖတ်ရှုမှုများနှင့် ဖြစ်ရပ်ဒေတာစီးကြောင်းများအတွက် `@iroha/iroha-js/torii-browser` မှ `ToriiBrowserClient` ကို သုံးပါ။

အကောင့်တည်ဆောက်ခြင်း၊ အကောင့်ဒေတာအကြမ်းကို ကုဒ်ဖြည်ခြင်း၊ I105 ကို ဖတ်ခွဲခြင်းနှင့် အကောင့်ကို ထိန်းချုပ်မည့် အများသုံးကီး သို့မဟုတ် လက်မှတ်များစွာသုံး မူဝါဒကို စစ်ဆေးလက်ခံခြင်းတို့အတွက် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်ပြီး စစ်ဆေးအတည်ပြုထားသည့် Rust ချိတ်ဆက်မော်ဂျူး လိုအပ်သည်။ ဘရောက်ဇာမှတစ်ဆင့် ခေါ်သုံးနိုင်ရန် ထုတ်ပေးထားသည့် လုပ်ဆောင်ချက်များ၏ အများသုံးအမည်များနှင့် TypeScript ဒေတာအမျိုးအစားများမှာ မူလအတိုင်းဖြစ်သည်။ သို့သော် အကောင့်ကို စစ်ဆေးလက်ခံရန် စတင်ခေါ်သုံးရာနေရာတိုင်းတွင် အဝင်ဒေတာကို မဖတ်မီပင် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် မော်ဂျူးကို သုံး၍မရကြောင်း အမှားပြသည်။ လိပ်စာ၏ ဖွဲ့စည်းပုံ မှန်ကန်ရုံဖြင့် အကောင့်ကို လက်ခံရန် မလုံလောက်ပါ။ အကောင့်ပေါ်မူတည်သည့် ထရန်ဇက်ရှင်များကို တည်ဆောက်ရန်၊ ပြင်ပတွင် လက်မှတ်ထိုးထားသည့် ထရန်ဇက်ရှင်များကို အပြီးသတ်ပြင်ဆင်ရန်၊ Connect တွင် အကောင့်ကို စစ်ဆေးလက်ခံရန်နှင့် တပ်ဆင်လည်ပတ်ရန် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်ပြီး စစ်ဆေးအတည်ပြုထားသည့် ဟို့စ်မော်ဂျူးပါသော Node.js ရန်းတိုင်မ်ကို သုံးပါ။ အကောင့်ကို စစ်ဆေးလက်ခံခြင်း မပါဝင်သရွေ့ ဘရောက်ဇာမှ ဒေတာပို့ဆောင်ခြင်း၊ တည်ဆောက်ရရှိသည့် ဖိုင်များ၏ ဟက်ရှ်ကို တွက်ခြင်းနှင့် Connect ကို ကနဦးပြင်ဆင်စတင်ခြင်းတို့ကို ဆက်လက်အသုံးပြုနိုင်သည်။

`javascript/iroha_connect_widget` ရှိ သီးခြား `@iroha/connect-widget` ပက်ကေ့ချ်က ဝဘ်အစိတ်အပိုင်းတစ်ခုအဖြစ် ဝေါလက်ခလုတ် ထည့်ပေးသည်။

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

၎င်းက `event.detail.accountId` တွင် ဝေါလက်အကောင့်ပါသည့် `iroha-connect-approved` ဖြစ်ရပ်နှင့် `iroha-connect-disconnected` ဖြစ်ရပ်တို့ကို ထုတ်လွှင့်သည်။ Torii နုဒ်က မိမိစာမျက်နှာ၏ မူလရင်းမြစ်ကို ခွင့်ပြုထားရမည်။ `torii.cors.enabled = true` သတ်မှတ်ပြီး မူလရင်းမြစ်ကို `torii.cors.allowed_origins` တွင် ထည့်ပါ။ လုပ်ငန်းစဉ် အပြည့်အစုံကို [ဝေါလက် ချိတ်ဆက်ခြင်း](/my/cookbook/wallet-connect.md) တွင် ကြည့်ပါ။

## စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု {#native-escrow}

JavaScript နှင့် TypeScript အက်ပ်များက Kotodama စာချုပ်များမှတစ်ဆင့် ဈေးကွက်ဆိုင်ရာ ကြားခံအပ်နှံမှုကို သုံးနိုင်သည်။ ကြားခံအပ်နှံမှုအတွက် စာချုပ်ကို လက်ခံလည်ပတ်ပေးသည့် ရန်းတိုင်မ်သို့ ခေါ်သုံးမှုများကို `@iroha/iroha-js/kotodama-compiler` ဖြင့် ကွန်ပိုင်လုပ်ပါ။ ထိုသို့ခေါ်သုံးသည့် နမူနာကို [ပိုင်ဆိုင်မှုများအတွက် စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု](/my/blockchain/escrow.md#javascript-and-typescript-kotodama) တွင် ကြည့်ပါ။

သတ်မှတ်ချက်ပါ ကြားခံအပ်နှံမှုအတွက် ညွှန်ကြားချက် တိုက်ရိုက်တည်ဆောက်ပေးသည့် `buildOpenConditionalEscrowInstruction`၊ `buildAttestEscrowConditionInstruction` နှင့် `buildExpireConditionalEscrowInstruction` တို့ ရှိသည်။ ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းကို ပယ်ဖျက်ရန် `buildCancelAssetLockInstruction` သုံးပါ။

## လက်ရှိ ပံ့ပိုးထားသည့် လုပ်ဆောင်ချက်များ {#current-coverage}

SDK က အောက်ပါတို့ကို အဓိကထားသည်:

- Torii HTTP၊ ဆာဗာမှ ပို့သည့်ဖြစ်ရပ်နှင့် WebSocket အကူကိရိယာများ
- Norito ထရန်ဇက်ရှင်နှင့် ညွှန်ကြားချက် တည်ဆောက်ပေးသည့် ကိရိယာများ
- ကြားခံအပ်နှံမှုအတွက် လက်ခံဆောင်ရွက်ပေးသည့် စနစ်ကို ခေါ်သုံးရန် အသင့်ပါဖန်ရှင်များ အပါအဝင် Kotodama ကုဒ် ကွန်ပိုင်လုပ်ခြင်း
- ML-DSA-65 (မူလသတ်မှတ်ချက်)၊ Ed25519 နှင့် အခြားအယ်လ်ဂိုရစ်သမ်များဖြင့် လက်မှတ်ထိုးခြင်းနှင့် ကီးဖန်တီးခြင်း
- စာမျက်နှာခွဲခြင်းနှင့် ထပ်မံကြိုးစားခြင်းအတွက် အကူဖန်ရှင်များ
- ဘရောက်ဇာတွင် Connect ကို စတင်အသုံးပြုရန် အကူဖန်ရှင်များ
- သီးသန့် Kaigi ခေါ်ဆိုမှုများ။ [Kaigi အသုံးပြုခွင့် စစ်ဆေးခြင်း](/my/guide/tutorials/kaigi.md) ကို ကြည့်ပါ။
- Kagemusha ဝေါလက် အထောက်အထားများ ဖတ်ရှုခြင်း။ ထုတ်ဝေမှု၊ အပြီးသတ်အတည်ပြုမှုနှင့် ကာလအပိုင်းအခြား မှတ်တမ်းများကို ဖတ်တင်သည်။

## ပင်မပရောဂျက် ကိုးကားချက်များ {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
