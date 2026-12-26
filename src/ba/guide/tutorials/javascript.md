---
translation_locale: ba
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# JavaScript һәм TypeScript {#javascript-and-typescript}

[Күсермәне башҡарыу](/ba/guide/tutorials/index.md#run-the-transfer)

Ғәмәлдәге JavaScript SDK — Iroha сығанаҡ коды ағасындағы `@iroha/iroha-js` пакеты. Уны Node.js мөхитендә реестр торошон уҡыу, транзакциялар төҙөү һәм уларға ҡул ҡуйыу, тулыһынса раҫланыуҙы көтөү, ваҡиғаларҙы ағым аша алыу һәм Kotodama контракттарын компиляциялау өсөн ҡулланығыҙ. Браузер ҡушымталары Torii-ҙан уҡыу һәм янсыҡ тоташтырыу өсөн уның модулдәренең аҙыраҡ өлөшөн ҡуллана.

## Сығанаҡ кодтан йыйыу {#build-from-source}

Әлеге ваҡытта пакетты асыҡ npm реестрынан алып булмай. Уны маҡсатлы төйөн өсөн нығытылған шул уҡ Iroha сығанаҡ коды редакцияһынан йыйығыҙ:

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

Һеҙгә Node.js 24 һәм `rustup` аша урынлаштырылған Rust 1.99.1 кәрәк. Был үҙгәреүсәндәрҙең береһе генә етмәһә лә, платформаға хас кодты йыйыу туҡтай. `RUSTC_BOOTSTRAP` һәм бөтә `CARGO_PROFILE_*` үҙгәреүсәндәренә ҡиммәт бирмәгеҙ.

Платформаға хас модулде йыйыу процедураһы `cargo build -p iroha_js_host` командаһын саҡыра һәм SDK эшләтеп ебәрелгәндә ҡулланылған, платформаға хас контроль сумманы теркәй. Сығанаҡ кодтан йыйғанда тикшерелгән хост модуле `native/` каталогына урынлаштырыла. Айырым йыйылған һәм контроль суммаһы тикшерелгән хост модулен махсус күрһәткәндә генә `IROHA_JS_NATIVE_DIR` үҙгәреүсәненә ҡиммәт бирегеҙ. Пакет ESM форматын ғына хуплай. CommonJS мөхитендә динамик `import()` ҡулланығыҙ.

Йыйылған пакетты, уға юлды күрһәтеп, ҡушымтағыҙға өҫтәгеҙ:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Тиҙ башлау {#quickstart}

Миҫалдар [Локаль селтәр әҙерләү](/ba/guide/tutorials/index.md#prepare-a-local-network) бүлегендәге мөхит үҙгәреүсәндәрен уҡый.

### Тоташыу {#connect}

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

`chainDiscriminant` — селтәрҙең адрес префиксы. Айырым күрһәтелмәһә, ул 753, ә Taira селтәрендә 369 була. Мөрәжәғәт нөктәһе HTTPS ҡулланһа, `allowInsecure` параметрын төшөрөп ҡалдырығыҙ. Был параметр булмаһа, клиент ғәҙәти HTTP аша таныу мәғлүмәттәрен йәки ҡултамғалы һорауҙарҙы ебәреүҙән баш тарта.

`generateKeyPair()` яңы ML-DSA-65 асҡысын булдыра. Ed25519 асҡысы өсөн `{ algorithm: "ed25519" }` тапшырығыҙ.

### Уҡыу {#read}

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

`list` бер битте уҡый һәм `items`, `nextCursor`, `total` ҡайтара. `iterate` курсор буйынса үҙе артабан күсә. Миҡдарҙар унлы иҫәп системаһында текст юлдары итеп бирелә, уларҙы JavaScript һандарына әйләндермәгеҙ.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` һәм `accountPermissions(id)` шул уҡ тәртиптә эшләй.

### Ебәреү һәм раҫлау {#submit-and-confirm}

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

`feePayment` комиссияны ҡул ҡуйыусы аккаунт түләүен белдерә. Буш исемлек — ҡаралама. `quoteAndSignTransaction` Torii-ҙан ошо файҙалы мәғлүмәттәр өсөн комиссияның теүәл күләмен һорай, яуапта алынған лимиттарҙы файҙалы мәғлүмәттәргә индерә һәм ҡул ҡуя. Селтәр бер ҡасан да ҡултамға менән раҫланған лимиттарҙан артыҡ түләү алмай.

Айырым күрһәтелмәһә, `privateKeyAlgorithm` өсөн Ed25519 ҡулланыла, шуға күрә үҙ асҡысығыҙҙың алгоритмын тапшырығыҙ. `canonicalAuth` комиссияның алдан иҫәпләнгән күләмен алыу һорауына ҡул ҡуя һәм Ed25519 асҡысын ғына ҡабул итә.

Транзакция `Applied` статусын алғас, `submitTransactionAndWait` һөҙөмтәне ҡайтара. Статусты айырым һорап тороу өсөн тәүҙә `submitTransaction`, шунан `waitForTransactionStatus(hash)` функцияһын саҡырығыҙ.

### Ваҡиғаларҙы ағым аша алыу {#stream-events}

::: warning
Ағым реаль ваҡытта ғына эшләй һәм үткән ваҡиғаларҙы ҡабат ебәрмәй. Уны транзакцияны ебәрер алдынан асығыҙ, ә яңынан тоташҡас, транзакцияның статусын уҡығыҙ.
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

### Хаталарҙы эшкәртеү {#handle-errors}

| Хата | Мәғәнәһе |
| --- | --- |
| `ToriiHttpError` | Torii һорауҙы кире ҡаҡты. `status`, `envelopeCode`, `errorMessage` һәм `rejectCode` ҡырҙарын уҡығыҙ. |
| `ListQueryError`, `FilterSyntaxError` | Уҡыу һорауы яраҡһыҙ. SDK уны ебәрмәне. |
| `TransactionStatusError` | Транзакция `Rejected` йәки `Expired` статусы менән тамамланды. |
| `TransactionTimeoutError` | Һөҙөмтә билдәһеҙ. `hashHex` ҡиммәтен тикшерегеҙ, яңы транзакция ебәрмәгеҙ. |

## Taira-ны уҡыу режимында һынап ҡарау {#try-taira-read-only}

Ҡул ҡуйыу һәм Norito транзакциялары өсөн код өҫтәр алдынан Node.js 24-тең үҙендәге `fetch` ярҙамында Taira-ға тоташыуҙы тикшерегеҙ:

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

Уны `taira-readonly.mjs` исеме менән һаҡлағыҙ, шунан эшләтеп ебәрегеҙ:

```bash
node taira-readonly.mjs
```

Уҡыу менән генә сикләнгән ошо тикшереүҙәр уңышлы үткәс кенә ҡул ҡуйылған SDK саҡырыуҙарына күсегеҙ. Асыҡ Taira селтәрендә ваҡытлыса сират тулы тигән яуап йәки шлюз хатаһы килеүе мөмкин. Шуға күрә CI мөхитендә эшләп торған селтәрҙә һынауҙарҙы айырым ҡабыҙғанда ғына үткәрегеҙ.

Пакеттың эске юлдары буйынса файҙалы импорттар:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Браузер ҡушымталары {#browser-applications}

Connect-ты браузерҙа ғына эшкә әҙерләү өсөн тәү сиратта Node мөхитенә тәғәйенләнгән `ToriiClient` интерфейсын импортлау урынына `@iroha/iroha-js/connect-browser` ҡулланығыҙ. Уҡыу һәм ваҡиғалар ағымдары өсөн `@iroha/iroha-js/torii-browser` модулендәге `ToriiBrowserClient` класын ҡулланығыҙ.

Аккаунт төҙөү, аккаунттың эшкәртелмәгән мәғлүмәттәрен декодлау, I105 адресын синтаксик яҡтан анализлау, асыҡ асҡысты йәки күп ҡултамғалы контроллерҙы ҡабул итеү өсөн платформаға ярашлы итеп йыйылған һәм тикшерелгән Rust бәйләү модуле кәрәк. Браузер өсөн экспортланған элементтарҙың асыҡ исемдәре һәм TypeScript типтары шул уҡ ҡала. Әммә аккаунтты ҡабул итеү өсөн тәғәйенләнгән һәр инеү нөктәһе үҙенә тапшырылған мәғлүмәттәрҙе уҡығанға тиклем үк платформа модулен ҡулланып булмауы тураһында хата сығара. Аккаунтты ҡабул итеү өсөн адрес структураһының дөрөҫ булыуы ғына етмәй. Аккаунтҡа бәйле транзакцияларҙы төҙөү, тышҡы сара ярҙамында ҡул ҡуйыуҙы тамамлау, Connect өсөн аккаунтты ҡабул итеү һәм йәйелдереү өсөн платформаға ярашлы итеп йыйылған һәм тикшерелгән хост менән эшләгән Node.js башҡарыу мөхитен ҡулланығыҙ. Аккаунтты ҡабул итеү талап ителмәгән осраҡтарҙа браузерҙа мәғлүмәт тапшырыу, артефакттарҙың хештарын иҫәпләү һәм Connect-ты эшкә әҙерләү мөмкинлектәре һаҡлана.

`javascript/iroha_connect_widget` каталогындағы айырым `@iroha/connect-widget` пакеты янсыҡ төймәһен веб-компонент рәүешендә өҫтәй:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Ул `iroha-connect-approved` һәм `iroha-connect-disconnected` ваҡиғаларын тыуҙыра. Беренсеһендә янсыҡ аккаунты `event.detail.accountId` ҡырында бирелә. Torii төйөнө битегеҙҙең сығанағына рөхсәт бирергә тейеш. `torii.cors.enabled = true` тип билдәләгеҙ һәм сығанаҡты `torii.cors.allowed_origins` исемлегенә өҫтәгеҙ. Тулы тәртипте [Янсыҡ тоташтырыу](/ba/cookbook/wallet-connect.md) бүлегендә ҡарағыҙ.

## Реестрҙағы эскроу {#native-escrow}

JavaScript һәм TypeScript ҡушымталары сауҙа майҙансығының эскроу механизмын Kotodama контракттары аша ҡуллана ала. Эскроу өсөн хост функцияларын саҡырыуҙарҙы `@iroha/iroha-js/kotodama-compiler` ярҙамында компиляциялағыҙ. Эскроу өсөн хост функцияһын саҡырыу миҫалын [Активтар өсөн реестрҙағы эскроу](/ba/blockchain/escrow.md#javascript-and-typescript-kotodama) бүлегендә ҡарағыҙ.

Шартлы эскроу өсөн инструкцияны туранан-тура төҙөүсе `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` һәм `buildExpireConditionalEscrowInstruction` функциялары бар. Активты бикләүҙе ғәмәлдән сығарыу өсөн `buildCancelAssetLockInstruction` ҡулланығыҙ.

## Әлеге мөмкинлектәр {#current-coverage}

SDK-ның төп мөмкинлектәре:

- Torii HTTP, сервер ебәргән ваҡиғалар һәм WebSocket өсөн ярҙамсы функциялар
- Norito транзакцияларын һәм инструкцияларын төҙөү саралары
- Kotodama кодын компиляциялау, шул иҫәптән эскроу өсөн хосты саҡырыусы эске функцияларҙы компиляциялау
- ML-DSA-65 (ғәҙәттәге ҡиммәт), Ed25519 һәм башҡа алгоритмдар менән ҡул ҡуйыу һәм асҡыстар булдырыу
- биттәргә бүлеү һәм ҡабатлап ҡарау өсөн ярҙамсы функциялар
- браузерҙа Connect менән эште башлап ебәреү өсөн ярҙамсы функциялар
- Kaigi аша йәшерен шылтыратыуҙар, [Kaigi авторизацияһы](/ba/guide/tutorials/kaigi.md) бүлеген ҡарағыҙ
- Kagemusha янсығының дәлилдәрен уҡыу, шул иҫәптән сығарыу, тулыһынса раҫланыу һәм эпоха яҙмаларын тейәү

## Төп репозиторийҙағы сығанаҡтар {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
