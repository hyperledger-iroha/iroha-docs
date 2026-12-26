---
translation_locale: hy
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# JavaScript և TypeScript {#javascript-and-typescript}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

JavaScript-ի ներկայիս SDK-ն Iroha-ի սկզբնական կոդի ծառի `@iroha/iroha-js` փաթեթն է։ Օգտագործեք այն Node.js-ից՝ մատյանի վիճակը կարդալու, գործարքներ կառուցելու և ստորագրելու, վերջնականության սպասելու, իրադարձությունների հոսքը ստանալու և Kotodama պայմանագրեր կոմպիլացնելու համար։ Դիտարկիչում աշխատող հավելվածները Torii-ից կարդալու և դրամապանակ միացնելու համար օգտագործում են դրա մոդուլների ավելի փոքր հավաքածու։

## Կառուցում սկզբնական կոդից {#build-from-source}

Փաթեթը ներկայումս հասանելի չէ npm-ի հանրային ռեեստրում։ Այն կառուցեք Iroha-ի սկզբնական կոդի նույն ամրակայված վերանայումից, ինչ թիրախային հանգույցը՝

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

Անհրաժեշտ են Node.js 24-ը և `rustup`-ով տեղադրված Rust 1.99.1-ը։ Նատիվ կառուցումը կանգ է առնում, եթե այս փոփոխականներից որևէ մեկը բացակայում է։ `RUSTC_BOOTSTRAP`-ը և բոլոր `CARGO_PROFILE_*` փոփոխականները թողեք չսահմանված։

Նատիվ կառուցումն օգտագործում է `cargo build -p iroha_js_host`-ը և գրանցում հարթակին հատուկ ստուգիչ գումարը, որը SDK-ն օգտագործում է գործարկվելիս։ Սկզբնական կոդից կառուցումն այդ ստուգված հոսթը տեղադրում է `native/`-ում։ `IROHA_JS_NATIVE_DIR`-ը սահմանեք միայն այն դեպքում, երբ միտումնավոր տրամադրում եք առանձին կառուցված և ստուգիչ գումարով ստուգված հոսթ։ Փաթեթը միայն ESM է. CommonJS-ից օգտագործեք դինամիկ `import()`։

Կառուցված փաթեթն ավելացրեք ձեր հավելվածին՝ նշելով դրա ուղին՝

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Արագ մեկնարկ {#quickstart}

Օրինակները կարդում են [Տեղային ցանցի նախապատրաստում](/hy/guide/tutorials/index.md#prepare-a-local-network) բաժնի միջավայրի փոփոխականները։

### Միացում {#connect}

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

`chainDiscriminant`-ը ցանցի հասցեի նախածանցն է՝ 753 լռելյայն և 369 Taira-ում։ `allowInsecure`-ը բաց թողեք, երբ վերջնակետն օգտագործում է HTTPS։ Առանց դրա կլիենտը հրաժարվում է մուտքի տվյալներ կամ ստորագրված հարցումներ ուղարկել չպաշտպանված HTTP-ով։

`generateKeyPair()`-ը ստեղծում է նոր ML-DSA-65 բանալի։ Ed25519 բանալու համար փոխանցեք `{ algorithm: "ed25519" }`։

### Ընթերցում {#read}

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

`list`-ը կարդում է մեկ էջ և վերադարձնում `items`, `nextCursor` և `total`։ `iterate`-ը կուրսորին հետևում է ձեր փոխարեն։ Քանակները տասնորդական տողեր են. մի փոխարկեք դրանք JavaScript-ի թվերի։

Նույն կերպ են աշխատում `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` և `accountPermissions(id)`։

### Ուղարկում և հաստատում {#submit-and-confirm}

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

`feePayment`-ը նշում է, որ միջնորդավճարը վճարում է ստորագրող հաշիվը։ Դատարկ ցանկը սևագիր է։ `quoteAndSignTransaction`-ը Torii-ից ստանում է այս բովանդակության ճշգրիտ միջնորդավճարը, վերադարձված սահմանաչափերը տեղադրում դրանում և ստորագրում։ Ցանցը երբեք չի գանձում ստորագրված սահմանաչափերից ավելի։

`privateKeyAlgorithm`-ի լռելյայն արժեքը Ed25519 է, ուստի փոխանցեք ձեր բանալու ալգորիթմը։ `canonicalAuth`-ը ստորագրում է միջնորդավճարի գնահատման հարցումը և ընդունում է միայն Ed25519 բանալի։

`submitTransactionAndWait`-ն ավարտվում է, երբ գործարքը դառնում է `Applied`։ Կարգավիճակն առանձին հարցնելու համար կանչեք `submitTransaction`, ապա `waitForTransactionStatus(hash)`։

### Իրադարձությունների հոսքի ստացում {#stream-events}

::: warning
Հոսքը փոխանցում է միայն ընթացիկ իրադարձությունները և անցյալ իրադարձությունները կրկին չի ուղարկում։ Այն բացեք ուղարկելուց առաջ, իսկ վերամիանալուց հետո կարդացեք գործարքի կարգավիճակը։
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

### Սխալների մշակում {#handle-errors}

| Սխալ | Նշանակություն |
| --- | --- |
| `ToriiHttpError` | Torii-ն մերժել է հարցումը։ Կարդացեք `status`, `envelopeCode`, `errorMessage` և `rejectCode`։ |
| `ListQueryError`, `FilterSyntaxError` | Հարցումն անվավեր է։ SDK-ն այն չի ուղարկել։ |
| `TransactionStatusError` | Գործարքն ավարտվել է `Rejected` կամ `Expired` կարգավիճակով։ |
| `TransactionTimeoutError` | Արդյունքն անհայտ է։ Ստուգեք `hashHex`-ը. նոր գործարք մի ուղարկեք։ |

## Taira-ի փորձարկում միայն ընթերցմամբ {#try-taira-read-only}

Նախքան ստորագրման և Norito գործարքների կոդ ավելացնելը Taira-ն ստուգեք Node.js 24-ի ներկառուցված `fetch`-ով՝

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

Պահպանեք այն որպես `taira-readonly.mjs`, ապա գործարկեք՝

```bash
node taira-readonly.mjs
```

Ստորագրված SDK կանչերին անցեք միայն այն բանից հետո, երբ միայն ընթերցման այս ստուգումներն աշխատեն։ Հանրային Taira-ն կարող է ժամանակավորապես վերադարձնել հերթի գերբեռնվածության կամ դարպասի սխալ, ուստի CI-ում գործող ցանցի թեստերը թող լինեն միայն բացահայտ միացվող։

Ենթաուղիներով օգտակար ներմուծումներ՝

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Դիտարկիչում աշխատող հավելվածներ {#browser-applications}

Connect-ը միայն դիտարկիչում սկզբնավորելու համար օգտագործեք `@iroha/iroha-js/connect-browser`՝ առաջին հերթին Node-ի համար նախատեսված `ToriiClient` ինտերֆեյսը ներմուծելու փոխարեն։ Ընթերցումների և իրադարձությունների հոսքերի համար օգտագործեք `ToriiBrowserClient`-ը `@iroha/iroha-js/torii-browser`-ից։

Հաշիվների կառուցման, հաշիվների հում տվյալների ապակոդավորման, I105-ի վերլուծության, ինչպես նաև հանրային բանալիով կամ բազմաստորագրային վերահսկիչով հաշիվների ընդունման համար անհրաժեշտ է ստուգված նատիվ Rust մոդուլը։ Դիտարկիչի համար նախատեսված արտահանումները պահպանում են նույն հանրային անուններն ու TypeScript տիպերը, բայց հաշիվ ընդունող յուրաքանչյուր մուտքի կետ նատիվ մոդուլի անհասանելիության սխալ է առաջացնում՝ դեռ մուտքային տվյալները չկարդացած։ Միայն կառուցվածքով ճիշտ ձևավորված հասցեն բավարար չէ ընդունման համար։ Հաշիվներից կախված գործարքների կառուցման, արտաքին ստորագրման ավարտման, Connect-ում հաշվի ընդունման և տեղակայման համար օգտագործեք Node.js կատարման միջավայր՝ ստուգված նատիվ հոսթով։ Դիտարկիչի տրանսպորտը, արտեֆակտների հեշավորումը և Connect-ի սկզբնավորումը մնում են հասանելի այնտեղ, որտեղ հաշիվ չեն ընդունում։

`javascript/iroha_connect_widget`-ում գտնվող առանձին `@iroha/connect-widget` փաթեթը դրամապանակի կոճակն ավելացնում է որպես վեբ բաղադրիչ՝

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Այն արձակում է `iroha-connect-approved` իրադարձությունը՝ դրամապանակի հաշիվը նշելով `event.detail.accountId`-ում, և `iroha-connect-disconnected` իրադարձությունը։ Torii-ի հանգույցը պետք է թույլատրի ձեր էջի ծագման հասցեն. սահմանեք `torii.cors.enabled = true` և այդ հասցեն ավելացրեք `torii.cors.allowed_origins`-ում։ Ամբողջական ընթացքը տե՛ս [Դրամապանակի միացում](/hy/cookbook/wallet-connect.md) էջում։

## Ներկառուցված էսքրոու {#native-escrow}

JavaScript և TypeScript հավելվածներն առևտրային հարթակի էսքրոուն կարող են օգտագործել Kotodama պայմանագրերի միջոցով։ Էսքրոուի հոսթի կանչերը կոմպիլացրեք `@iroha/iroha-js/kotodama-compiler`-ով։ Էսքրոուի հոսթի կանչի օրինակը տե՛ս [Ակտիվների ներկառուցված էսքրոու](/hy/blockchain/escrow.md#javascript-and-typescript-kotodama) էջում։

Պայմանական էսքրոուն ունի հրահանգներն ուղղակիորեն կառուցող մեթոդներ՝ `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` և `buildExpireConditionalEscrowInstruction`։ Ակտիվի արգելափակումը չեղարկելու համար օգտագործեք `buildCancelAssetLockInstruction`։

## Ներկայիս ընդգրկումը {#current-coverage}

SDK-ի հիմնական հնարավորություններն են՝

- Torii-ի HTTP-ի, սերվերից ուղարկվող իրադարձությունների և WebSocket-ի օժանդակ մեթոդներ
- Norito գործարքների և հրահանգների կառուցիչներ
- Kotodama-ի կոմպիլացում, այդ թվում՝ էսքրոուի հոսթ-կանչերի ներկառուցված ֆունկցիաներ
- ստորագրում և բանալիների գեներացում ML-DSA-65 (լռելյայն), Ed25519 և այլ ալգորիթմներով
- էջավորման և կրկնափորձերի օժանդակ ֆունկցիաներ
- Connect-ը դիտարկիչում սկզբնավորելու օժանդակ ֆունկցիաներ
- Kaigi-ի գաղտնի զանգեր. տե՛ս [Kaigi-ի լիազորումը](/hy/guide/tutorials/kaigi.md)
- Kagemusha դրամապանակի վկայությունների ընթերցում. թողարկման, վերջնականության և էպոխաների գրառումների բեռնում

## Հղումներ հիմնական պահոցին {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
