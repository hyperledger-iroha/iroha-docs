---
translation_locale: ru
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript и TypeScript {#javascript-and-typescript}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

Текущий JavaScript SDK — это пакет `@iroha/iroha-js` в дереве исходного кода Iroha. Используйте его из Node.js, чтобы читать состояние реестра, собирать и подписывать транзакции, ждать окончательности, получать события потоком и компилировать контракты Kotodama. Браузерные приложения используют меньший набор его модулей, чтобы читать данные из Torii и подключать кошелёк.

## Сборка из исходного кода {#build-from-source}

Сейчас пакета нет в публичном реестре npm. Соберите его из той же закреплённой ревизии исходного кода Iroha, что и узел, с которым вы работаете:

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

Вам понадобятся Node.js 24 и Rust 1.99.1, установленный через `rustup`. Нативная сборка останавливается, если одна из этих переменных отсутствует. Не задавайте `RUSTC_BOOTSTRAP` и переменные `CARGO_PROFILE_*`.

Нативная сборка представляет собой обёртку над `cargo build -p iroha_js_host` и записывает контрольную сумму для конкретной платформы, которую SDK использует при запуске. Сборка из исходного кода помещает этот проверенный хост в `native/`. Задавайте `IROHA_JS_NATIVE_DIR`, только если намеренно используете отдельно собранный хост с проверенной контрольной суммой. Пакет поддерживает только ESM; из CommonJS используйте динамический `import()`.

Добавьте собранный пакет в приложение, указав путь к нему:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Быстрый старт {#quickstart}

Примеры читают переменные окружения из раздела [Подготовка локальной сети](/ru/guide/tutorials/index.md#prepare-a-local-network).

### Подключение {#connect}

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

`chainDiscriminant` — это префикс адреса сети: 753 по умолчанию и 369 в Taira. Если конечная точка использует HTTPS, не указывайте `allowInsecure`. Без этого параметра клиент отказывается отправлять учётные данные и подписанные запросы по обычному HTTP.

`generateKeyPair()` создаёт новый ключ ML-DSA-65. Для ключа Ed25519 передайте `{ algorithm: "ed25519" }`.

### Чтение {#read}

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

`list` читает одну страницу и возвращает `items`, `nextCursor` и `total`. `iterate` сам переходит по курсору. Количества представлены десятичными строками; не преобразуйте их в числа JavaScript.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` и `accountPermissions(id)` работают так же.

### Отправка и подтверждение {#submit-and-confirm}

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

`feePayment` означает, что комиссию платит подписывающий аккаунт. Пустой список — это черновик. `quoteAndSignTransaction` запрашивает у Torii точную комиссию для этой полезной нагрузки, подставляет в неё полученные лимиты и подписывает. Сеть никогда не списывает больше подписанных лимитов.

По умолчанию `privateKeyAlgorithm` — Ed25519, поэтому передавайте алгоритм своего ключа. `canonicalAuth` подписывает запрос оценки комиссии и принимает только ключ Ed25519.

`submitTransactionAndWait` завершается успешно, когда транзакция получает статус `Applied`. Чтобы опрашивать статус отдельно, вызовите `submitTransaction`, а затем `waitForTransactionStatus(hash)`.

### Потоковое получение событий {#stream-events}

::: warning
Поток передаёт только текущие события и не воспроизводит прошлые. Откройте его до отправки, а после повторного подключения прочитайте статус транзакции.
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

### Обработка ошибок {#handle-errors}

| Ошибка | Значение |
| --- | --- |
| `ToriiHttpError` | Torii отклонил запрос. Прочитайте `status`, `envelopeCode`, `errorMessage` и `rejectCode`. |
| `ListQueryError`, `FilterSyntaxError` | Запрос недействителен. SDK его не отправил. |
| `TransactionStatusError` | Транзакция завершилась со статусом `Rejected` или `Expired`. |
| `TransactionTimeoutError` | Результат неизвестен. Проверьте `hashHex`; не отправляйте новую транзакцию. |

## Попробуйте Taira в режиме только для чтения {#try-taira-read-only}

Прежде чем добавлять код подписания и транзакций Norito, проверьте доступность Taira встроенной функцией `fetch` в Node.js 24:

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

Сохраните код как `taira-readonly.mjs` и запустите его:

```bash
node taira-readonly.mjs
```

Переходите к подписанным вызовам SDK только после того, как эти проверки только для чтения заработают. Публичная сеть Taira может временно возвращать ошибку переполненной очереди или шлюза, поэтому включайте в CI тесты в работающей сети только явно.

Полезные импорты по вложенным путям:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Браузерные приложения {#browser-applications}

Чтобы инициализировать Connect только в браузере, используйте `@iroha/iroha-js/connect-browser`, а не импортируйте интерфейс `ToriiClient`, рассчитанный прежде всего на Node. Для чтения и потоков событий используйте `ToriiBrowserClient` из `@iroha/iroha-js/torii-browser`.

Для создания аккаунтов, декодирования необработанных данных аккаунта, разбора I105 и допуска открытых ключей или контроллеров мультиподписи нужна проверенная нативная привязка Rust. Браузерные экспорты сохраняют те же публичные имена и типы TypeScript, но каждая точка входа, которая выполняет допуск аккаунта, выдаёт ошибку о недоступности нативного модуля ещё до чтения входных данных. Структурно правильного адреса для допуска недостаточно. Для создания транзакций, зависящих от аккаунта, завершения внешней подписи, допуска аккаунтов в Connect и развёртывания используйте среду выполнения Node.js с проверенным нативным хостом. Браузерный транспорт, хеширование артефактов и инициализация Connect остаются доступными там, где они не выполняют допуск аккаунта.

Отдельный пакет `@iroha/connect-widget` в `javascript/iroha_connect_widget` добавляет кнопку кошелька в виде веб-компонента:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Он порождает событие `iroha-connect-approved`, в котором аккаунт кошелька указан в `event.detail.accountId`, и событие `iroha-connect-disconnected`. Узел Torii должен разрешать источник (origin) вашей страницы: задайте `torii.cors.enabled = true` и добавьте этот источник в `torii.cors.allowed_origins`. Полный порядок действий см. в разделе [Подключение кошелька](/ru/cookbook/wallet-connect.md).

## Встроенный эскроу {#native-escrow}

Приложения JavaScript и TypeScript могут использовать эскроу для торговой площадки через контракты Kotodama. Компилируйте вызовы хоста для эскроу с помощью `@iroha/iroha-js/kotodama-compiler`. Пример вызова хоста для эскроу см. в разделе [Встроенный эскроу активов](/ru/blockchain/escrow.md#javascript-and-typescript-kotodama).

Для условного эскроу есть прямые построители инструкций: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` и `buildExpireConditionalEscrowInstruction`. Чтобы отменить блокировку актива, используйте `buildCancelAssetLockInstruction`.

## Текущие возможности {#current-coverage}

Основные возможности SDK:

- вспомогательные функции Torii для HTTP, событий, отправляемых сервером, и WebSocket
- построители транзакций и инструкций Norito
- компиляция Kotodama, включая встроенные функции вызовов хоста для эскроу
- подписание и генерация ключей с ML-DSA-65 (по умолчанию), Ed25519 и другими алгоритмами
- вспомогательные функции для постраничной выдачи и повторных попыток
- вспомогательные функции для инициализации Connect в браузере
- приватные звонки Kaigi; см. [Авторизация Kaigi](/ru/guide/tutorials/kaigi.md)
- чтение подтверждающих данных кошелька Kagemusha: загрузка записей о выпуске, окончательности и эпохах

## Материалы в основном репозитории {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
