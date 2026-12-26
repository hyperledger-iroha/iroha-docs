---
translation_locale: mn
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript ба TypeScript {#javascript-and-typescript}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

Одоогийн JavaScript SDK нь Iroha-ийн эх кодын мод дахь `@iroha/iroha-js` багц юм. Үүнийг Node.js-ээс бүртгэлийн төлөвийг унших, гүйлгээ бүтээж гарын үсэг зурах, эцэслэлтийг хүлээх, үйл явдлыг урсгалаар авах, Kotodama гэрээ эмхэтгэхэд ашиглана уу. Хөтчийн аппликейшнүүд Torii-оос унших, хэтэвч холбохдоо модулиудынх нь цөөн хэсгийг ашигладаг.

## Эх кодоос бүтээх {#build-from-source}

Багц одоогоор npm-ийн нийтийн багцын бүртгэлд байхгүй. Үүнийг холбогдох зангилаатайгаа ижил, Iroha-ийн бэхэлсэн эх кодын хувилбараас бүтээнэ үү:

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

Node.js 24 болон `rustup`-аар суулгасан Rust 1.99.1 шаардлагатай. Эдгээр хувьсагчийн аль нэг нь дутуу бол нэйтив билд зогсоно. `RUSTC_BOOTSTRAP` болон бүх `CARGO_PROFILE_*` хувьсагчийг тохируулалгүй үлдээнэ үү.

Нэйтив билд нь `cargo build -p iroha_js_host`-ийг ажиллуулж, SDK эхлэхэд ашигладаг, платформ бүрд өөр хяналтын нийлбэрийг бичиж хадгална. Эх кодын билд тэр шалгасан нэйтив модулийг `native/`-д байрлуулна. Хяналтын нийлбэрийг нь шалгасан, тусад нь бүтээсэн модулийг зориуд өгөх үед л `IROHA_JS_NATIVE_DIR`-ийг тохируулна уу. Багц зөвхөн ESM хэлбэртэй; CommonJS-ээс динамик `import()`-ийг ашиглана уу.

Бүтээсэн багцыг аппликейшндээ замаар нь нэмнэ үү:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Түргэн эхлэл {#quickstart}

Жишээнүүд [Дотоод сүлжээ бэлтгэх](/mn/guide/tutorials/index.md#prepare-a-local-network) хэсгийн орчны хувьсагчдыг уншина.

### Холбогдох {#connect}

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

`chainDiscriminant` нь сүлжээний хаягийн угтвар: анхдагчаар 753, Taira дээр 369. Төгсгөлийн цэг HTTPS ашигладаг бол `allowInsecure`-ийг орхино уу. Үүнгүй бол клиент танилтын мэдээлэл эсвэл гарын үсэгтэй хүсэлтийг энгийн HTTP-ээр илгээхээс татгалзана.

`generateKeyPair()` шинэ ML-DSA-65 түлхүүр үүсгэнэ. Ed25519 түлхүүр авах бол `{ algorithm: "ed25519" }`-ийг дамжуулна уу.

### Унших {#read}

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

`list` нэг хуудас уншиж, `items`, `nextCursor`, `total`-ыг буцаана. `iterate` курсорыг автоматаар дагана. Тоо хэмжээ нь аравтын тооны мөр хэлбэртэй; тэдгээрийг JavaScript-ийн тоо руу бүү хөрвүүл.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)`, `accountPermissions(id)` ижил байдлаар ажиллана.

### Илгээж, баталгаажуулах {#submit-and-confirm}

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

`feePayment` нь хураамжийг гарын үсэг зурж буй данс төлөхийг заана. Хоосон жагсаалт нь ноорог юм. `quoteAndSignTransaction` Torii-оос энэ агуулгын яг хураамжийг асууж, буцаж ирсэн хязгаарыг түүнд оруулаад гарын үсэг зурна. Сүлжээ гарын үсэг зурсан хязгаараас илүү хураамж хэзээ ч авахгүй.

`privateKeyAlgorithm`-ийн анхдагч утга нь Ed25519 тул түлхүүрийнхээ алгоритмыг дамжуулна уу. `canonicalAuth` урьдчилсан тооцооллын хүсэлтэд гарын үсэг зурдаг бөгөөд зөвхөн Ed25519 түлхүүр хүлээн авна.

`submitTransactionAndWait` гүйлгээ `Applied` болоход дуусна. Статусыг тусад нь давтан шалгахын тулд `submitTransaction`-ийг, дараа нь `waitForTransactionStatus(hash)`-ийг дуудна уу.

### Үйл явдлыг урсгалаар авах {#stream-events}

::: warning
Урсгал зөвхөн шууд горимтой бөгөөд өнгөрсөн үйл явдлыг дахин илгээдэггүй. Илгээхээсээ өмнө нээж, дахин холбогдсоны дараа гүйлгээний статусыг уншина уу.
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

### Алдаа боловсруулах {#handle-errors}

| Алдаа | Утга учир |
| --- | --- |
| `ToriiHttpError` | Torii хүсэлтээс татгалзсан. `status`, `envelopeCode`, `errorMessage`, `rejectCode`-ыг уншина уу. |
| `ListQueryError`, `FilterSyntaxError` | Лавлах хүсэлт хүчингүй. SDK түүнийг илгээгээгүй. |
| `TransactionStatusError` | Гүйлгээ `Rejected` эсвэл `Expired` болж дууссан. |
| `TransactionTimeoutError` | Үр дүн тодорхойгүй. `hashHex`-ийг шалгана уу; шинэ гүйлгээ бүү илгээ. |

## Taira дээр зөвхөн унших хүсэлт туршиж үзэх {#try-taira-read-only}

Гарын үсэг болон Norito гүйлгээний код нэмэхээс өмнө Node.js 24-ийн суурилагдсан `fetch`-ээр Taira-г шалгана уу:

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

Үүнийг `taira-readonly.mjs` нэрээр хадгалж, дараа нь ажиллуулна уу:

```bash
node taira-readonly.mjs
```

Эдгээр зөвхөн унших шалгалт ажилласны дараа л SDK-ийн гарын үсэгтэй дуудлага руу шилжинэ үү. Нийтийн Taira түр зуур дараалал дүүрсэн эсвэл гарцын алдаа буцааж болох тул CI дахь бодит сүлжээний тестийг зориуд асаасан үед л ажиллуулна уу.

Хэрэгтэй дэд замын импортууд:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Хөтчийн аппликейшнүүд {#browser-applications}

Зөвхөн хөтөч дээр ажиллах Connect-ийн эхлүүлэлтэд Node-д зориулсан `ToriiClient` интерфейсийг импортлохын оронд `@iroha/iroha-js/connect-browser`-ийг ашиглана уу. Уншилт болон үйл явдлын урсгалд `@iroha/iroha-js/torii-browser`-ийн `ToriiBrowserClient`-ийг ашиглана уу.

Данс бүтээх, дансны түүхий өгөгдлийг декодлох, I105-ыг задлан унших, нийтийн түлхүүр эсвэл олон гарын үсэгтэй хянагчийг хүлээн авахад шалгагдсан нэйтив Rust холбоос шаардлагатай. Хөтчид зориулсан экспортууд ижил нийтийн нэр, TypeScript төрлийг хадгалдаг ч данс хүлээн авах орох цэг бүр оролтоо уншихаасаа өмнө нэйтив модуль байхгүй гэсэн алдаа гаргана. Хаяг бүтцийн хувьд зөв байх нь хүлээн авахад хангалтгүй. Данснаас хамаарах гүйлгээ бүтээх, гадаад гарын үсгээр эцэслэх, Connect-д данс хүлээн авах, байршуулалт хийхдээ шалгагдсан нэйтив хосттой Node.js рантайм ашиглана уу. Данс хүлээн авдаггүй тохиолдолд хөтчийн дамжуулалт, артефактын хэш тооцоолол, Connect-ийн эхлүүлэлт боломжтой хэвээр байна.

`javascript/iroha_connect_widget` дахь тусдаа `@iroha/connect-widget` багц хэтэвчийн товчийг вэб компонент хэлбэрээр нэмнэ:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Энэ нь `event.detail.accountId`-д хэтэвчийн данстай `iroha-connect-approved`, мөн `iroha-connect-disconnected` үйл явдлыг үүсгэнэ. Torii зангилаа танай хуудасны эх үүсвэрийг (origin) зөвшөөрсөн байх ёстой: `torii.cors.enabled = true` гэж тохируулж, эх үүсвэрийг `torii.cors.allowed_origins`-д нэмнэ үү. Бүтэн дарааллыг [Хэтэвч холбох](/mn/cookbook/wallet-connect.md)-оос үзнэ үү.

## Нэйтив эскроу {#native-escrow}

JavaScript болон TypeScript аппликейшнүүд Kotodama гэрээгээр дамжуулан худалдааны талбарын эскроуг ашиглаж болно. Эскроугийн хост дуудлагуудыг `@iroha/iroha-js/kotodama-compiler`-аар эмхэтгэнэ үү. Эскроугийн хост дуудлагын жишээг [Хөрөнгийн нэйтив эскроу](/mn/blockchain/escrow.md#javascript-and-typescript-kotodama)-гоос үзнэ үү.

Нөхцөлт эскроу зааврыг шууд бүтээдэг функцүүдтэй: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction`, `buildExpireConditionalEscrowInstruction`. Хөрөнгийн түгжээг цуцлахад `buildCancelAssetLockInstruction`-ийг ашиглана уу.

## Одоогоор хамарсан боломж {#current-coverage}

SDK гол төлөв дараахад төвлөрдөг:

- Torii-ийн HTTP, серверээс илгээх үйл явдал (server-sent event), WebSocket туслах функцүүд
- Norito гүйлгээ ба зааврын бүтээгчид
- Kotodama эмхэтгэл, эскроугийн суурилагдсан хост дуудлагын хамт
- ML-DSA-65 (анхдагч), Ed25519 болон бусад алгоритмаар гарын үсэг зурах, түлхүүр үүсгэх
- хуудаслалт ба дахин оролдлогын туслах функцүүд
- хөтөч дээрх Connect-ийн эхлүүлэлтийн туслах функцүүд
- нууцлалтай Kaigi дуудлага; [Kaigi-ийн эрх олголт](/mn/guide/tutorials/kaigi.md)-ыг үзнэ үү
- Kagemusha хэтэвчийн нотлох баримт унших: гаргалт, эцэслэлт, эпохын бичлэгүүдийг ачаалах

## Эх репозиторын лавлагаа {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
