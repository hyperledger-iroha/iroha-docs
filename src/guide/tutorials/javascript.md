# JavaScript and TypeScript

[Run the transfer](/guide/tutorials/index.md#run-the-transfer)

The current JavaScript SDK is the `@iroha/iroha-js` package in the Iroha
source tree. Use it from Node.js to read ledger state, build and sign
transactions, wait for finality, stream events, and compile Kotodama contracts.
Browser applications use a smaller set of its modules to read from Torii and
connect a wallet.

## Build From Source

The package is not currently available from the public npm registry. Build it
from the same pinned Iroha source revision as the node you target:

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

You need Node.js 24 and Rust 1.99.1 installed through `rustup`. The native build
stops if one of these variables is missing. Leave `RUSTC_BOOTSTRAP` and all
`CARGO_PROFILE_*` variables unset.

The native build wraps `cargo build -p iroha_js_host` and records the
platform-specific checksum used at SDK startup. The source build places that
verified host in `native/`. Set `IROHA_JS_NATIVE_DIR` only when intentionally
supplying a separately built, checksum-verified host. The package is ESM-only;
from CommonJS, use dynamic `import()`.

Add the built package to your application by path:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Quickstart

The examples read the environment variables from
[Prepare a Local Network](/guide/tutorials/index.md#prepare-a-local-network).

### Connect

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

`chainDiscriminant` is the address prefix of the network: 753 by default and 369
on Taira. Leave out `allowInsecure` when the endpoint uses HTTPS. Without it, the
client refuses to send credentials or signed requests over plain HTTP.

`generateKeyPair()` creates a new ML-DSA-65 key. Pass
`{ algorithm: "ed25519" }` for an Ed25519 key.

### Read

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

`list` reads one page and returns `items`, `nextCursor`, and `total`. `iterate`
follows the cursor for you. Quantities are decimal strings; do not convert them
to JavaScript numbers.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`,
`subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)`,
and `accountPermissions(id)` work the same way.

### Submit and Confirm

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

`feePayment` says that the signing account pays the fee. The empty list is a
draft. `quoteAndSignTransaction` asks Torii for the exact fee of this payload,
puts the returned limits into it, and signs. The network never charges more than
the signed limits.

`privateKeyAlgorithm` defaults to Ed25519, so pass the algorithm of your key.
`canonicalAuth` signs the quote request and accepts an Ed25519 key only.

`submitTransactionAndWait` resolves when the transaction is `Applied`. To poll
separately, call `submitTransaction` and then `waitForTransactionStatus(hash)`.

### Stream Events

::: warning
The stream is live only and does not replay past events. Open it before you
submit, and read the transaction status after a reconnect.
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

### Handle Errors

| Error | Meaning |
| --- | --- |
| `ToriiHttpError` | Torii rejected the request. Read `status`, `envelopeCode`, `errorMessage`, and `rejectCode`. |
| `ListQueryError`, `FilterSyntaxError` | The query is invalid. The SDK did not send it. |
| `TransactionStatusError` | The transaction ended as `Rejected` or `Expired`. |
| `TransactionTimeoutError` | The outcome is unknown. Check `hashHex`; do not send a new transaction. |

## Try Taira Read-Only

Use built-in `fetch` in Node.js 24 to probe Taira before adding signing and
Norito transaction code:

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

Save it as `taira-readonly.mjs`, then run it:

```bash
node taira-readonly.mjs
```

Move to signed SDK calls only after these read-only checks work. Public Taira
can temporarily return a saturated queue or gateway error, so keep live-network
tests opt-in in CI.

Useful subpath imports:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Browser Applications

For browser-only Connect bootstrap, use `@iroha/iroha-js/connect-browser`
instead of importing the Node-first `ToriiClient` surface. For reads and event
streams, use `ToriiBrowserClient` from `@iroha/iroha-js/torii-browser`.

Account construction, raw account decoding, I105 parsing, and public-key or
multisignature-controller admission require the verified native Rust binding.
Browser exports keep the same public names and TypeScript types, but every
account-admission entry point throws a native-unavailable error before reading
its input. A structurally well-formed address is not sufficient for admission.
Use a Node.js runtime with the verified native host for account-dependent
transaction construction, external-signing finalization, Connect account
admission, and deployment. Browser transport, artifact hashing, and Connect
bootstrap remain available where they do not admit an account.

The separate `@iroha/connect-widget` package in `javascript/iroha_connect_widget`
adds a wallet button as a web component:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

It fires `iroha-connect-approved`, with the wallet's account in
`event.detail.accountId`, and `iroha-connect-disconnected`. The Torii node must
allow your page's origin: set `torii.cors.enabled = true` and add the origin to
`torii.cors.allowed_origins`. See
[Connect a wallet](/cookbook/wallet-connect.md) for the complete flow.

## Native Escrow

JavaScript and TypeScript applications can use marketplace escrow through
Kotodama contracts. Compile escrow host calls with
`@iroha/iroha-js/kotodama-compiler`. See
[Native Asset Escrow](/blockchain/escrow.md#javascript-and-typescript-kotodama)
for the escrow host-call example.

Conditional escrow has direct instruction builders:
`buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction`,
and `buildExpireConditionalEscrowInstruction`. Use
`buildCancelAssetLockInstruction` to cancel an asset lock.

## Current Coverage

The SDK focuses on:

- Torii HTTP, server-sent event, and WebSocket helpers
- Norito transaction and instruction builders
- Kotodama compilation, including escrow host-call builtins
- signing and key generation with ML-DSA-65 (the default), Ed25519, and other
  algorithms
- pagination and retry helpers
- Connect browser bootstrap helpers
- private Kaigi calls; see [Kaigi authorization](/guide/tutorials/kaigi.md)
- Kagemusha wallet evidence reads: load issuance, finality, and epoch records

## Upstream References

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
