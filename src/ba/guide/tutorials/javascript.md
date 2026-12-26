---
translation_locale: ba
translation_source: /guide/tutorials/javascript.md
translation_source_hash: ac1db72b157d620c339badd0b7e39f64995622b5e5c24ec86404fbaae838500e
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# JavaScript һәм TypeScript {#javascript-and-typescript}

Хәҙерге JavaScript SDK — Iroha сығанаҡ ағасындағы `@iroha/iroha-js` пакеты. Ул Torii, Norito төҙөүселәре, ҡултамға ҡуйыу, биттәргә бүлеү һәм Connect алдан ҡарауҙары өсөн тәүге сиратта Node.js-ҡа йүнәлтелгән SDK.

## Сығышығыҙҙан төҙөгөҙ {#build-from-source}

Пакеты әлеге ваҡытта асыҡ npm реестрында юҡ. уны һеҙ маҡсатҡа ҡуйған узел менән бер үк тығыҙланған Iroha сығанаҡ ревизияһынан төҙөгөҙ:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
git -C iroha checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
cd iroha/javascript/iroha_js
npm install
npm run build:native
npm run build:dist
```

Native төҙөлөш `cargo build -p iroha_js_host` командаһын урай һәм SDK эш башлағанда ҡулланылған платформаға хас checksum-ды теркәй. Сығанаҡтан төҙөлөш тикшерелгән host-ты `native/` эсенә ҡуя. `IROHA_JS_NATIVE_DIR`-ҙы тик айырым төҙөлгән һәм checksum-ы тикшерелгән host-ты аңлы рәүештә биргәндә генә көйләгеҙ. Пакет ESM өсөн генә; CommonJS-та динамик `import()` ҡулланығыҙ.

## Тиҙерәк старт {#quickstart}

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { generateKeyPair } from "@iroha/iroha-js/crypto";

const torii = new ToriiClient("http://127.0.0.1:8080", {
  authToken: "dev-token",
  allowInsecure: true, // local development only
});

const keys = generateKeyPair();
console.log(keys.publicKey);
```

## Taira Тик уҡырға ғына {#try-taira-read-only}

Node.js 24-тә төҙөлгән `fetch` ҡултамғалау һәм Norito транзакция кодын өҫтәр алдынан Taira тикшерергә ҡулланыу:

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
  console.log(asset.id, asset.name, asset.total_quantity);
}
```

`taira-readonly.mjs` тип һаҡлағыҙ, һуңынан уны эшләтегеҙ:

```bash
node taira-readonly.mjs
```

SDK ҡул ҡуйылған саҡырыуҙарға бары тик был уҡып ҡына тикшереүҙәр эшләгәндән һуң ғына күсергә мөмкин. Йәмәғәт Taira ваҡытлыса туйынған сиратты йәки шлюз ҡағиҙәһен кире ҡайтара ала, шуға күрә тере селтәрҙәге һынауҙарҙы opt-in CI менән үткәреүҙе дауам ит.

Файҙалы аҫты юл импорты:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

Бары тик браузер менән генә тоташтырыу старт-страп өсөн `@iroha/iroha-js/connect-browser` ҡулланырға, урынына индереү Node-первый `ToriiClient` өҫкө йөҙө.

## Протоколға индерелгән эскроу {#native-escrow}

JavaScript һәм TypeScript ҡушымталары Kotodama контракттары аша үҙәк эскроуҙы ҡуллана ала. Эскроу өсөн башҡарыусы мөхит саҡырыуҙарын `@iroha/iroha-js/kotodama-compiler` менән компиляциялағыҙ; JavaScript SDK әлегә үҙәк эскроу транзакцияларын туранан-тура төҙөү сараларын тәҡдим итмәй. Эскроуҙың башҡарыусы мөхит саҡырыуы миҫалы өсөн [Активтарҙың үҙәк эскроуы](/ba/blockchain/escrow.md#javascript-and-typescript-kotodama) бүлеген ҡарағыҙ.

## Хәҙерге яҡтыртыу {#current-coverage}

SDK түбәндәгеләргә иғтибар итә:

- Torii HTTP һәм WebSocket ярҙамсылары
- Norito операциялар һәм инструкция төҙөүселәре
- Kotodama йыйынтығын, шул иҫәптән эскроу-хост саҡырыу ҡоролмаларын
- Ed25519 ҡултамғалау һәм асҡыс генерацияһы
- һылтанма һәм ҡабаттан һынау ярҙамсылары
- Браузерҙы стартлау ярҙамсыларын тоташтырыу

## Үрге йүнәлештәге белешмәләр {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/package.json`
