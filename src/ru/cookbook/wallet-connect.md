---
translation_locale: ru
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: одобрение перевода актива {#wallet-connect-approve-an-asset-transfer}

## Результат {#outcome}

Iroha Connect позволяет приложению запросить у кошелька подпись, никогда не получая его ключ. Откройте сеанс Connect из Node.js, свяжите его с кошельком, попросите кошелёк подписать один перевод XOR, отправьте подписанную транзакцию и дождитесь окончательности Applied. Затем разделите тот же процесс между страницей браузера и её сервером.

Приложение и кошелёк обмениваются через Torii кадрами со сквозным шифрованием. Torii ретранслирует кадры и не может прочитать ни транзакцию, ни подпись.

<FlowScene name="walletConnect">

1. Приложение открывает сеанс в Torii и показывает ссылку или QR-код.
2. Кошелёк открывает ссылку и присоединяется к сеансу.
3. Приложение отправляет транзакцию в зашифрованном сообщении.
4. Кошелёк показывает транзакцию, и пользователь одобряет её. Ключ никогда не покидает кошелёк.
5. Подпись возвращается в приложение.
6. Приложение проверяет подпись и отправляет транзакцию.

</FlowScene>

## Предварительные требования {#prerequisites}

- Сгенерированная локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) с файлом `./localnet/client.toml` и Torii по адресу `http://127.0.0.1:8080`. Connect включён по умолчанию (`connect.enabled`).
- Node.js 24 и локально собранный пакет `@iroha/iroha-js` вместе с его нативным модулем. Следуйте разделу [Сборка JavaScript SDK из исходного кода](/ru/guide/tutorials/javascript.md#build-from-source).
- Рабочая копия репозитория Iroha и набор инструментов Rust, чтобы запустить пример кошелька.
- Бинарные файлы `iroha` и `kagami`.

## Шаги {#steps}

### 1. Напишите приложение {#_1-write-the-application}

`NexusAppClient` управляет сеансом, транзакцией и отправкой. Сохраните этот код как `wallet-transfer.mjs`:

```js
import { NetworkId } from '@iroha/iroha-js'
import { deleteConnectSession } from '@iroha/iroha-js/connect-browser'
import { NexusAppClient } from '@iroha/iroha-js/nexus-app'

const baseUrl = 'http://127.0.0.1:8080'
const xor = '6TEAJqbb8oEPmLncoNiMRbLEK6tw'

const client = new NexusAppClient({
  networkId: NetworkId.parse(process.env.NETWORK_ID),
  chainDiscriminant: 753,
  baseUrl,
  node: baseUrl,
  appMeta: { name: 'Iroha cookbook transfer' },
  permissions: { methods: ['sign_transaction'] },
  allowInsecure: true, // plain HTTP and WebSocket, for a local network only
})

const session = await client.startConnect()
let approval
try {
  console.log('Open in the wallet:\n' + session.walletLaunchUri)

  approval = await client.awaitApproval(session)
  console.log('Paired account:', approval.accountId)

  const receipt = await client.transferWithWallet(approval.session, {
    sourceAssetId: `${xor}#${approval.accountId}`,
    destinationAccountId: process.env.DESTINATION_ACCOUNT,
    quantity: '5',
    feePayment: {
      payer: 'authority',
      chargeLimits: [
        { kind: 'nexus', assetDefinitionId: xor, maxAmount: '0.05' },
      ],
    },
  })
  console.log('Transaction:', receipt.signedTransactionHashHex)
  console.log('Status:', receipt.status.status.kind)
} finally {
  await approval?.session.appSession?.close('request finished')
  await deleteConnectSession(baseUrl, session.sid, {
    tokenManagement: session.tokenManagement,
  })
}
```

`awaitApproval` проверяет, что ключ, которым подписано одобрение, управляет одобренным аккаунтом. `transferWithWallet` собирает транзакцию, отправляет её кошельку, проверяет полученную подпись, отправляет транзакцию в сеть и ждёт статуса `Applied`.

`chargeLimits` — это наибольшая сумма, которую кошелёк соглашается заплатить. Лимит входит в подписанную транзакцию. Iroha списывает только фактическую комиссию и отклоняет транзакцию, если комиссия превышает лимит.

### 2. Начните сеанс {#_2-start-the-session}

Создайте аккаунт, который получит перевод:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Задайте переменные и запустите приложение:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Скрипт выводит URI `iroha://connect` и ждёт. Настоящее приложение показывает этот URI как QR-код или как ссылку, если кошелёк находится на том же устройстве. URI содержит токен ретрансляции кошелька, поэтому не допускайте его попадания в аналитику, журналы, заголовки referrer и отчёты о сбоях. Неактивный сеанс истекает через пять минут.

### 3. Одобрите запрос в примере кошелька {#_3-approve-with-the-example-wallet}

В исходном коде Iroha есть небольшой кошелёк для командной строки. Он одобряет каждый запрос, ничего не спрашивая, поэтому используйте его только в локальной сети.

Во втором терминале перейдите в рабочую копию репозитория Iroha. Задайте в `LOCALNET` абсолютный путь к своей сгенерированной сети, а в `WALLET_URI` — выведенный URI:

```bash
LOCALNET='/absolute/path/to/localnet'
WALLET_URI='iroha://connect?...'

uri_param() {
  node -p 'new URL(process.argv[1]).searchParams.get(process.argv[2])' \
    "$WALLET_URI" "$1"
}
kagami keys --algorithm ed25519 --out-dir ./connect-signing-key

IROHA_CONNECT_ACCOUNT_PRIVATE_KEY="$(awk -F'"' '/^private_key/ {print $2}' "$LOCALNET/client.toml")" \
IROHA_CONNECT_SIGNING_PRIVATE_KEY="$(cat ./connect-signing-key/private.key)" \
IROHA_CONNECT_SIGNING_KEY_GENERATION=1 \
cargo run -p iroha_torii_shared --features connect --example connect_wallet -- \
  --node "$(uri_param node)" \
  --sid "$(uri_param sid)" \
  --network-id "$(uri_param network_id)" \
  --app-pk "$(uri_param app_pk)" \
  --nonce "$(uri_param nonce)" \
  --token "$(uri_param token)" \
  --relay "$(uri_param relay)" \
  --action ok
```

Кошелёк декодирует полезную нагрузку транзакции и подписывает её хеш от имени клиентского аккаунта сети. Затем приложение выводит хеш транзакции и `Applied`. Чтобы увидеть, что происходит при отказе, начните новый сеанс и передайте `--action reject`. При последующих запусках пропускайте `kagami keys`, потому что этой команде нужен новый каталог.

Второй ключ — это ключ аккаунта для подписи вне реестра. Кошелёк использует его для запросов `sign_raw` и никогда — для транзакций, поэтому приложение не может получить подпись транзакции через запрос на подпись произвольных данных. Этот рецепт таких запросов не отправляет, но пример кошелька требует, чтобы переменная была задана.

### 4. Свяжите кошелёк со страницей браузера {#_4-pair-from-a-browser-page}

Браузер может поддерживать сеанс Connect, но не может собрать перевод актива: для декодирования ID аккаунтов нужен нативный модуль. Храните транзакцию на своём сервере, а страница пусть связывается с кошельком:

```js
import {
  createConnectAppSession,
  createConnectSessionPreview,
  deleteConnectSession,
  registerConnectSession,
  toHex,
} from '@iroha/iroha-js/connect-browser'
import { ToriiBrowserClient } from '@iroha/iroha-js/torii-browser'

export async function signWithWallet({
  baseUrl,
  networkId,
  launchLink,
  prepare,
  submit,
}) {
  const torii = new ToriiBrowserClient(baseUrl, { networkId })
  const preview = createConnectSessionPreview({ networkId, node: baseUrl })
  const relay = await registerConnectSession(baseUrl, preview, {
    node: baseUrl,
  })
  const session = createConnectAppSession({
    baseUrl,
    preview,
    session: relay,
    appMeta: { name: 'Iroha cookbook transfer', url: location.origin },
    permissions: { methods: ['sign_transaction'] },
    inspectAccountIdentity: (accountId, options) =>
      torii.inspectAccountIdentity(accountId, options),
  })

  try {
    launchLink.href = relay.wallet_uri
    launchLink.hidden = false

    const approval = await session.waitForApproval()
    const payload = await prepare(approval.accountId)
    const signature = await session.signTransaction(payload)
    return await submit({
      accountId: approval.accountId,
      signingPublicKey: toHex(approval.signingPublicKey),
      signature: toHex(signature),
    })
  } finally {
    await session.close('request finished')
    await deleteConnectSession(baseUrl, relay.sid, {
      tokenManagement: relay.token_management,
    })
  }
}
```

`networkId` — это `NetworkId`, `launchLink` — элемент ссылки на вашей странице, а `prepare` и `submit` вызывают две конечные точки вашего собственного сервера. `prepare` возвращает полезную нагрузку в виде `Uint8Array`. На сервере используйте `client` из шага 1:

```js
export function prepareTransfer({ accountId, destination, quantity, feePayment }) {
  return client.buildTransferDraft({
    authority: accountId,
    sourceAssetId: `${xor}#${accountId}`,
    destinationAccountId: destination,
    quantity,
    feePayment,
  })
}

export function submitTransfer(draft, { signingPublicKey, signature }) {
  return client.finalizeAndSubmit(
    draft.signable,
    Buffer.from(signature, 'hex'),
    { signingPublicKey: Buffer.from(signingPublicKey, 'hex') },
  )
}
```

Отправьте `draft.signable.payloadBytes` на страницу, а черновик оставьте на сервере. `finalizeAndSubmit` отклоняет ключ, который не управляет аккаунтом, и подпись, которая не соответствует полезной нагрузке.

И страница, и Torii должны использовать HTTPS, а в конфигурации Torii источник страницы должен быть указан в `torii.cors.allowed_origins` при `torii.cors.enabled = true`. В дереве исходного кода также есть готовая кнопка с диалогом для связывания, [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Используйте типы кадров Rust в реализации кошелька {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Интерфейс протокола на Rust может запечатать подпись только после того, как кошелёк декодировал запрошенную транзакцию, показал её точное содержание, применил политику и подписал её одобренным ключом аккаунта. Эта вспомогательная функция принимает такую проверенную подпись, а не создаёт поддельную:

```rust
use iroha_crypto::{Algorithm, Signature};
use iroha_torii_shared::{connect as proto, connect_sdk as sdk};

fn seal_wallet_signature(
    wallet_direction_key: &[u8; 32],
    sid: &[u8; 32],
    sequence: u64,
    validated_signature: Signature,
) -> proto::ConnectFrameV1 {
    let payload = proto::ConnectPayloadV1::SignResultOk {
        signature: proto::WalletSignatureV1::new(
            Algorithm::Ed25519,
            validated_signature,
        ),
    };
    sdk::seal_envelope_current(
        wallet_direction_key,
        sid,
        proto::Dir::WalletToApp,
        sequence,
        payload,
    )
}
```

Примеры `connect_app` и `connect_wallet` показывают полную последовательность кадров для каждой стороны. Они выводят подробности протокола и ничего не спрашивают у пользователя, поэтому используйте их для изучения кадров и локального тестирования, но никогда — как кошелёк для публичной сети.

## Проверка {#verify}

Найдите транзакцию по выведенному хешу, затем прочитайте баланс получателя:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Проверка успешна, только если приложение сообщает `Applied` для отправленного хеша, а баланс получателя включает перевод. Одно лишь одобрение кошелька или принятие HTTP-запроса не означает окончательности в реестре.

## Устранение неполадок {#troubleshooting}

- Ответ `404` или `503` при создании сеанса означает, что этот узел не ретранслирует сеансы Connect. Используйте узел с `connect.enabled = true`; не передавайте кошельку токены приложения или управления самостоятельно.
- `Connect WebSocket requires wss://` означает, что Torii использует обычный HTTP. Задавайте `allowInsecure` только для локальной сети.
- Отклонённое одобрение — это решение пользователя. Считайте его окончательным и не открывайте запросы на одобрение снова и снова.
- `approval_account_mismatch` означает, что ключ подписи кошелька не управляет аккаунтом, который кошелёк указал. Закройте сеанс и не запрашивайте подпись.
- Если ошибка комиссии сообщает, что в подписанном намерении нет лимита списания или что рассчитанная комиссия превышает подписанный максимум, значит, `chargeLimits` слишком мал или в нём указан другой актив. Соберите новую транзакцию; старая подпись не распространяется на новые лимиты.
- Ошибка `NexusAppError`, у которой `submissionState` равен `unknown` или `submitted`, может относиться к транзакции, которую Torii уже принял. Прежде чем начинать заново, проверьте `signedTransactionHashHex`.

## Исходный код и связанные документы {#source-and-related-docs}

- [Клиент приложений SORA Nexus на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Реализация Connect для браузера на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Тесты Connect для браузера на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Пример кадра приложения на Rust на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Пример кадра кошелька на Rust на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Ключи подписи аккаунта на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [Сервисы SORA Nexus](/ru/blockchain/sora-nexus-services.md)
- [Взаимозаменяемые активы](./fungible-assets.md)
- [Отправка и проверка транзакций](./submit-and-verify-transactions.md)
