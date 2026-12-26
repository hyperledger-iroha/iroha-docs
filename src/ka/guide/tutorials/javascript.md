---
translation_locale: ka
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# JavaScript და TypeScript {#javascript-and-typescript}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

მიმდინარე JavaScript SDK `@iroha/iroha-js` პაკეტია Iroha-ს საწყისი კოდის ხეში. გამოიყენეთ ის Node.js-იდან რეესტრის მდგომარეობის წასაკითხად, ტრანზაქციების ასაგებად და ხელმოსაწერად, ფინალურობის დასალოდებლად, მოვლენების ნაკადის მისაღებად და Kotodama კონტრაქტების კომპილაციისთვის. ბრაუზერის აპლიკაციები მისი მოდულების უფრო მცირე ნაწილს იყენებს Torii-დან წასაკითხად და საფულის დასაკავშირებლად.

## საწყისი კოდიდან აწყობა {#build-from-source}

პაკეტი npm-ის საჯარო რეგისტრში ამჟამად ხელმისაწვდომი არ არის. ააწყვეთ ის Iroha-ს საწყისი კოდის იმავე დაფიქსირებული რევიზიიდან, რომელსაც სამიზნე კვანძი იყენებს:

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

დაგჭირდებათ Node.js 24 და `rustup`-ით დაყენებული Rust 1.99.1. თუ ამ ცვლადებიდან რომელიმე აკლია, ნატიური აწყობა ჩერდება. `RUSTC_BOOTSTRAP` და ყველა `CARGO_PROFILE_*` ცვლადი დაუყენებელი დატოვეთ.

ნატიური აწყობა `cargo build -p iroha_js_host`-ს იძახებს და იწერს პლატფორმის შესაბამის საკონტროლო ჯამს, რომელსაც SDK გაშვებისას იყენებს. საწყისი კოდიდან აწყობა ამ შემოწმებულ ჰოსტს `native/`-ში ათავსებს. `IROHA_JS_NATIVE_DIR` მხოლოდ მაშინ მიუთითეთ, როცა განზრახ იყენებთ ცალკე აწყობილ ჰოსტს შემოწმებული საკონტროლო ჯამით. პაკეტი მხოლოდ ESM-ს უჭერს მხარს; CommonJS-დან გამოიყენეთ დინამიკური `import()`.

აწყობილი პაკეტი აპლიკაციას მისი გზით დაუმატეთ:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## სწრაფი დაწყება {#quickstart}

მაგალითები გარემოს ცვლადებს სექციიდან [ლოკალური ქსელის მომზადება](/ka/guide/tutorials/index.md#prepare-a-local-network) კითხულობს.

### დაკავშირება {#connect}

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

`chainDiscriminant` ქსელის მისამართის პრეფიქსია: ნაგულისხმევად 753, Taira-ზე კი 369. თუ ენდპოინტი HTTPS-ს იყენებს, `allowInsecure` გამოტოვეთ. მის გარეშე კლიენტი დაუცველი HTTP-ით ავთენტიფიკაციის მონაცემებისა და ხელმოწერილი მოთხოვნების გაგზავნაზე უარს ამბობს.

`generateKeyPair()` ახალ ML-DSA-65 გასაღებს ქმნის. Ed25519 გასაღებისთვის გადაეცით `{ algorithm: "ed25519" }`.

### წაკითხვა {#read}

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

`list` ერთ გვერდს კითხულობს და აბრუნებს `items`-ს, `nextCursor`-სა და `total`-ს. `iterate` კურსორს თქვენ ნაცვლად მიჰყვება. რაოდენობები ათობითი სტრიქონებია; ნუ გადაიყვანთ მათ JavaScript რიცხვებად.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` და `accountPermissions(id)` იმავე გზით მუშაობს.

### გაგზავნა და დადასტურება {#submit-and-confirm}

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

`feePayment` ნიშნავს, რომ საკომისიოს ხელმომწერი ანგარიში იხდის. ცარიელი სია მონახაზია. `quoteAndSignTransaction` Torii-ს ამ შიგთავსის ზუსტ საკომისიოს სთხოვს, დაბრუნებულ ლიმიტებს მასში ათავსებს და ხელს აწერს. ქსელი ხელმოწერილ ლიმიტებზე მეტს არასოდეს იღებს.

`privateKeyAlgorithm` ნაგულისხმევად Ed25519-ია, ამიტომ თქვენი გასაღების ალგორითმი გადაეცით. `canonicalAuth` საკომისიოს შეფასების მოთხოვნას აწერს ხელს და მხოლოდ Ed25519 გასაღებს იღებს.

`submitTransactionAndWait` სრულდება, როცა ტრანზაქცია `Applied` ხდება. სტატუსის ცალკე შესამოწმებლად გამოიძახეთ `submitTransaction` და შემდეგ `waitForTransactionStatus(hash)`.

### მოვლენების ნაკადის მიღება {#stream-events}

::: warning
ნაკადი მხოლოდ რეალურ დროში მუშაობს და წარსულ მოვლენებს არ იმეორებს. გახსენით ის გაგზავნამდე და ხელახლა დაკავშირების შემდეგ ტრანზაქციის სტატუსი წაიკითხეთ.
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

### შეცდომების დამუშავება {#handle-errors}

| შეცდომა | მნიშვნელობა |
| --- | --- |
| `ToriiHttpError` | Torii-მ მოთხოვნა უარყო. წაიკითხეთ `status`, `envelopeCode`, `errorMessage` და `rejectCode`. |
| `ListQueryError`, `FilterSyntaxError` | მოთხოვნა არასწორია. SDK-მ ის არ გაგზავნა. |
| `TransactionStatusError` | ტრანზაქცია `Rejected` ან `Expired` სტატუსით დასრულდა. |
| `TransactionTimeoutError` | შედეგი უცნობია. შეამოწმეთ `hashHex`; ახალი ტრანზაქცია არ გააგზავნოთ. |

## Taira-ს მოსინჯვა მხოლოდ წაკითხვით {#try-taira-read-only}

სანამ ხელმოწერისა და Norito ტრანზაქციების კოდს დაამატებთ, Taira შეამოწმეთ Node.js 24-ის ჩაშენებული `fetch`-ით:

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

შეინახეთ ის ფაილში `taira-readonly.mjs` და გაუშვით:

```bash
node taira-readonly.mjs
```

SDK-ის ხელმოწერილ გამოძახებებზე მხოლოდ მას შემდეგ გადადით, რაც ეს მხოლოდ წაკითხვის შემოწმებები იმუშავებს. საჯარო Taira-მ შეიძლება დროებით დააბრუნოს გადავსებული რიგის ან კარიბჭის შეცდომა, ამიტომ CI-ში რეალურ ქსელზე ტესტები მხოლოდ აშკარა ჩართვით უნდა სრულდებოდეს.

სასარგებლო იმპორტები ქვეგზებიდან:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## ბრაუზერის აპლიკაციები {#browser-applications}

Connect-ის მხოლოდ ბრაუზერში ინიციალიზაციისთვის გამოიყენეთ `@iroha/iroha-js/connect-browser` და არა `ToriiClient`-ის ინტერფეისის იმპორტი, რომელიც პირველ რიგში Node-ისთვისაა განკუთვნილი. წაკითხვისა და მოვლენების ნაკადებისთვის გამოიყენეთ `ToriiBrowserClient` მოდულიდან `@iroha/iroha-js/torii-browser`.

ანგარიშის კონსტრუირებას, ანგარიშის დაუმუშავებელი მონაცემების დეკოდირებას, I105-ის გარჩევასა და საჯარო გასაღებით ან მრავალხელმოწერიანი კონტროლერით მართული ანგარიშის დაშვებას შემოწმებული ნატიური Rust მოდული სჭირდება. ბრაუზერის ექსპორტები იმავე საჯარო სახელებსა და TypeScript ტიპებს ინარჩუნებს, მაგრამ ანგარიშის დაშვების ყოველი შესვლის წერტილი შესატანი მონაცემების წაკითხვამდე აბრუნებს შეცდომას, რომ ნატიური მოდული მიუწვდომელია. მისამართის სწორი სტრუქტურა დაშვებისთვის საკმარისი არ არის. ანგარიშებზე დამოკიდებული ტრანზაქციების ასაგებად, გარე ხელმოწერის დასასრულებლად, Connect-ში ანგარიშის დასაშვებად და განთავსებისთვის გამოიყენეთ Node.js გარემო შემოწმებული ნატიური ჰოსტით. ბრაუზერის ტრანსპორტი, არტეფაქტების დაჰეშვა და Connect სესიის საწყისი მომზადება კვლავ ხელმისაწვდომია იქ, სადაც ისინი ანგარიშს არ უშვებს.

ცალკე პაკეტი `@iroha/connect-widget`, რომელიც `javascript/iroha_connect_widget`-შია, საფულის ღილაკს ვებკომპონენტად ამატებს:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

ის გამოსცემს მოვლენას `iroha-connect-approved`, რომლის `event.detail.accountId`-ში საფულის ანგარიშია, და `iroha-connect-disconnected`. Torii-ს კვანძმა თქვენი გვერდის წყარო (origin) უნდა დაუშვას: დააყენეთ `torii.cors.enabled = true` და წყარო `torii.cors.allowed_origins`-ს დაუმატეთ. სრული პროცესი იხილეთ გვერდზე [საფულის დაკავშირება](/ka/cookbook/wallet-connect.md).

## ჩაშენებული ესქროუ {#native-escrow}

JavaScript და TypeScript აპლიკაციებს მარკეტპლეისის ესქროუს გამოყენება Kotodama კონტრაქტებით შეუძლია. ესქროუს ჰოსტის გამოძახებები `@iroha/iroha-js/kotodama-compiler`-ით დააკომპილირეთ. ესქროუს ჰოსტის გამოძახების მაგალითი იხილეთ გვერდზე [აქტივების ჩაშენებული ესქროუ](/ka/blockchain/escrow.md#javascript-and-typescript-kotodama).

პირობით ესქროუს ინსტრუქციის პირდაპირი ამგებები აქვს: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` და `buildExpireConditionalEscrowInstruction`. აქტივის ჩაკეტვის გასაუქმებლად გამოიყენეთ `buildCancelAssetLockInstruction`.

## მიმდინარე შესაძლებლობები {#current-coverage}

SDK ძირითადად მოიცავს შემდეგს:

- Torii-ს HTTP-ის, სერვერის გაგზავნილი მოვლენებისა და WebSocket-ის დამხმარე ფუნქციები
- Norito ტრანზაქციებისა და ინსტრუქციების ამგები ფუნქციები
- Kotodama-ს კომპილაცია, მათ შორის ჩაშენებული ფუნქციები, რომლებიც ესქროუს ჰოსტის გამოძახებებს იყენებს
- ხელმოწერა და გასაღებების შექმნა ML-DSA-65-ით (ნაგულისხმევი), Ed25519-ითა და სხვა ალგორითმებით
- გვერდებად დაყოფისა და ხელახალი ცდის დამხმარე ფუნქციები
- დამხმარე ფუნქციები ბრაუზერში Connect-ის საწყისი მომზადებისთვის
- კონფიდენციალური Kaigi ზარები; იხილეთ [Kaigi-ს ავტორიზაცია](/ka/guide/tutorials/kaigi.md)
- Kagemusha საფულის მტკიცებულებების წაკითხვა: ჩატვირთვის გაცემა, ფინალურობა და ეპოქის ჩანაწერები

## მითითებები საწყის რეპოზიტორიაზე {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
