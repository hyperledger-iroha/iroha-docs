---
translation_locale: ba
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Wallet Connect: актив күсереүҙе хуплау {#wallet-connect-approve-an-asset-transfer}

## Һөҙөмтә {#outcome}

Iroha Connect ҡушымтаға янсыҡтың асҡысын үҙенә алмайынса ғына унан ҡултамға һорарға мөмкинлек бирә. Node.js аша Connect сеансын асығыҙ, янсыҡты бәйләгеҙ, унан бер XOR күсереүенә ҡул ҡуйыуҙы һорағыҙ, ҡул ҡуйылған транзакцияны ебәрегеҙ һәм уның Applied статусында тулыһынса раҫланыуын көтөгөҙ. Шунан шул уҡ ғәмәлдәрҙе браузерҙағы бит менән уның серверы араһында бүлегеҙ.

Ҡушымта менән янсыҡ Torii аша ебәреүсенән алыусыға тиклем шифрланған кадрҙар менән алмаша. Torii кадрҙарҙы артабан ебәрә, әммә транзакцияны ла, ҡултамғаны ла уҡый алмай.

<FlowScene name="walletConnect">

1. Ҡушымта Torii-ҙа сеанс аса һәм һылтанма йәки QR-код күрһәтә.
2. Янсыҡ һылтанманы аса һәм сеансҡа ҡушыла.
3. Ҡушымта транзакцияны шифрланған хәбәрҙә ебәрә.
4. Янсыҡ транзакцияны күрһәтә, ә ҡулланыусы уны хуплай. Асҡыс бер ҡасан да янсыҡтан ситкә сыҡмай.
5. Ҡултамға ҡушымтаға кире ҡайта.
6. Ҡушымта ҡултамғаны тикшерә һәм транзакцияны ебәрә.

</FlowScene>

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлеге буйынса булдырылған, `./localnet/client.toml` файлы һәм `http://127.0.0.1:8080` адресында эшләгән Torii булған локаль селтәр. Айырым күрһәтелмәһә, Connect ҡабыҙылған (`connect.enabled`).
- Node.js 24 һәм үҙ платформағыҙ өсөн хост менән бергә локаль рәүештә йыйылған `@iroha/iroha-js` пакеты. [JavaScript SDK-ны сығанаҡ кодтан йыйыуға әҙерлек](/ba/guide/tutorials/javascript.md#build-from-source) бүлегендәге күрһәтмәләрҙе үтәгеҙ.
- Миҫалдағы янсыҡты эшләтеп ебәреү өсөн Iroha репозиторийындағы сығанаҡ кодтың эш күсермәһе һәм Rust ҡоралдары йыйылмаһы.
- `iroha` һәм `kagami` башҡарылма файлдары.

## Аҙымдар {#steps}

### 1. Ҡушымтаны яҙыу {#_1-write-the-application}

`NexusAppClient` сеанс менән идара итә, транзакцияны әҙерләй һәм ебәрә. Был кодты `wallet-transfer.mjs` исеме менән һаҡлағыҙ:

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

`awaitApproval` хуплау хәбәренә ҡул ҡуйған асҡыс хупланған аккаунт менән идара итергә мөмкинлек бирәме икәнен тикшерә. `transferWithWallet` транзакцияны төҙөй, уны янсыҡҡа ебәрә, ҡайтҡан ҡултамғаны тикшерә, транзакцияны селтәргә ебәрә һәм `Applied` статусын көтә.

`chargeLimits` — янсыҡ түләргә риза булған иң юғары сумма. Был сик ҡул ҡуйылған транзакцияға инә. Iroha ғәмәлдә иҫәпләнгән сумманы ғына баланстан ала, ә сумма сиктән артһа, транзакцияны кире ҡаға.

### 2. Сеансты башлау {#_2-start-the-session}

Күсереүҙе ҡабул итәсәк аккаунт булдырығыҙ:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Үҙгәреүселәргә ҡиммәт бирегеҙ һәм ҡушымтаны эшләтеп ебәрегеҙ:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Скрипт `iroha://connect` URI-һын сығара һәм көтә. Ғәмәлдәге ҡушымта был URI-ҙы QR-код рәүешендә, ә янсыҡ шул уҡ ҡоролмала булһа, һылтанма рәүешендә күрһәтә. URI эсендә янсыҡтың ретранслятор токены бар, шуға күрә уны аналитика мәғлүмәттәренә, журналдарға, һылтанма буйынса күсеү сығанағы тураһындағы мәғлүмәттәргә һәм авариялы туҡтау отчеттарына индермәгеҙ. Бер ниндәй ҙә ғәмәл башҡарылмаһа, биш минуттан һуң сеанс ваҡыты бөтә.

### 3. Миҫалдағы янсыҡ аша хуплау {#_3-approve-with-the-example-wallet}

Iroha сығанаҡ кодына команда юлынан идара ителгән бәләкәй янсыҡ инә. Ул һәр һорауҙы ҡулланыусынан һорамайынса хуплай, шуға күрә уны локаль селтәрҙә генә ҡулланығыҙ.

Икенсе терминалда Iroha репозиторийындағы сығанаҡ кодтың эш күсермәһенә күсегеҙ. `LOCALNET` өсөн үҙегеҙ булдырған селтәр каталогына абсолют юлды, ә `WALLET_URI` өсөн экранға сығарылған URI-ҙы күрһәтегеҙ:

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

Янсыҡ транзакцияның файҙалы мәғлүмәттәрен декодлай һәм селтәрҙең клиент аккаунты исеменән уларҙың хешына ҡул ҡуя. Шунан ҡушымта транзакция хешын һәм `Applied` статусын сығара. Кире ҡаҡҡанда нимә булғанын күреү өсөн яңы сеанс башлағыҙ һәм `--action reject` параметрын тапшырығыҙ. Артабанғы эшләтеп ебәреүҙәрҙә `kagami keys` командаһын төшөрөп ҡалдырығыҙ, сөнки уға яңы каталог кәрәк.

Икенсе асҡыс — аккаунттың блокчейндан тыш ҡул ҡуйыу асҡысы. Янсыҡ уны `sign_raw` һорауҙары өсөн ҡуллана һәм бер ҡасан да транзакциялар өсөн ҡулланмай. Шуға күрә ҡушымта эшкәртелмәгән мәғлүмәттәргә ҡул ҡуйыуҙы һорап, транзакция ҡултамғаһын ала алмай. Был практик миҫалда ундай һорау ебәрелмәй, әммә миҫалдағы янсыҡҡа был үҙгәреүсе кәрәк.

### 4. Браузерҙағы биттән янсыҡты бәйләү {#_4-pair-from-a-browser-page}

Браузер Connect сеансын алып бара ала, әммә активты күсереү транзакцияһын төҙөй алмай. Аккаунттарҙың ID ҡиммәттәрен декодлау өсөн платформа хосты кәрәк. Транзакцияны үҙ серверығыҙҙа ҡалдырығыҙ, ә янсыҡ менән бәйләнеште бит аша булдырығыҙ:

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

`networkId` — `NetworkId` тибындағы ҡиммәт, `launchLink` — битегеҙҙәге һылтанма элементы, ә `prepare` һәм `submit` үҙ серверығыҙҙың ике мөрәжәғәт нөктәһен саҡыра. `prepare` файҙалы мәғлүмәттәрҙе `Uint8Array` рәүешендә ҡайтара. Серверҙа 1-се аҙымдағы `client` объектын ҡулланығыҙ:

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

Биткә `draft.signable.payloadBytes` ебәрегеҙ, ҡараламаны серверҙа ҡалдырығыҙ. `finalizeAndSubmit` аккаунт менән идара итергә мөмкинлек бирмәгән асҡысты һәм файҙалы мәғлүмәттәргә тап килмәгән ҡултамғаны кире ҡаға.

Бит тә, Torii ҙа HTTPS ҡулланырға тейеш. Torii-ҙа `torii.cors.enabled = true` тип күрһәтергә һәм биттең сығанаҡ адресын `torii.cors.allowed_origins` исемлегенә индерергә кәрәк. Сығанаҡ код ағасында бәйләү өсөн әҙер төймә һәм диалог тәҙрәһе лә бар — [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Янсыҡты программалағанда Rust кадр типтарын ҡулланыу {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Янсыҡ һоралған транзакцияны декодлап, уның нимә башҡарасағын теүәл күрһәтеп, сәйәсәт ҡағиҙәләрен ҡулланып, хупланған аккаунт асҡысы менән ҡул ҡуйғас ҡына, Rust телендәге протокол интерфейсы ҡултамғаны шифрлап төрә ала. Был ярҙамсы функция тикшерелгән ҡултамғаны ҡабул итә, үҙе ҡултамға яһамай:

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

`connect_app` һәм `connect_wallet` миҫалдары һәр яҡ өсөн кадрҙарҙың тулы эҙмә-эҙлелеген күрһәтә. Улар протоколдың бөтә нескәлектәрен сығара һәм ҡулланыусынан рөхсәт һорамай, шуға күрә уларҙы кадрҙарҙы өйрәнеү һәм локаль һынау өсөн ҡулланығыҙ. Уларҙы бер ҡасан да асыҡ селтәрҙә янсыҡ итеп ҡулланмағыҙ.

## Тикшереү {#verify}

Экранға сығарылған хеш буйынса транзакцияны табығыҙ, шунан алыусының балансын уҡығыҙ:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Ҡушымта ебәрелгән хеш өсөн `Applied` статусын күрһәтһә һәм күсерелгән сумма алыусының балансына инһә генә тикшереү уңышлы үтә. Янсыҡтың хуплауы йәки һорауҙың HTTP аша ҡабул ителеүе генә транзакцияның реестрҙа тулыһынса раҫланыуын аңлатмай.

## Проблемаларҙы хәл итеү {#troubleshooting}

- Сеанс булдырғанда `404` йәки `503` яуабы килһә, был төйөн Connect сеанстары өсөн ретранслятор булып эшләмәй. `connect.enabled = true` тип көйләнгән төйөндө ҡулланығыҙ. Ҡушымта йәки идара итеү токендарын янсыҡҡа үҙегеҙ тапшырмағыҙ.
- `Connect WebSocket requires wss://` хатаһы Torii-ҙың ябай HTTP ҡулланыуын аңлата. `allowInsecure` параметрын локаль селтәр өсөн генә ҡуйығыҙ.
- Хуплауҙан баш тартыу — ҡулланыусының ҡарары. Уны һуңғы ҡарар итеп ҡабул итегеҙ һәм хуплауҙы ҡат-ҡат һорамағыҙ.
- `approval_account_mismatch` хатаһы янсыҡтың ҡул ҡуйыу асҡысы ул күрһәткән аккаунт менән идара итергә мөмкинлек бирмәүен аңлата. Сеансты ябығыҙ һәм ҡултамға һорамағыҙ.
- Комиссия хатаһында ҡул ҡуйылған ниәттә түләү сиге күрһәтелмәүе йәки иҫәпләнгән комиссияның ҡултамға менән раҫланған иң юғары сумманан артыуы хәбәр ителһә, `chargeLimits` ҡиммәте бик бәләкәй йәки унда башҡа актив күрһәтелгән. Яңы транзакция төҙөгөҙ. Элекке ҡултамға яңы сиктәргә ҡағылмай.
- `submissionState` ҡиммәте `unknown` йәки `submitted` булған `NexusAppError` хатаһы Torii ҡабул итеп өлгөргән транзакцияға ҡағылыуы мөмкин. Яңынан башлар алдынан транзакцияны `signedTransactionHashHex` буйынса эҙләгеҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммиттағы SORA Nexus ҡушымтаһы клиенты](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Беркетелгән коммитта браузер өсөн Connect коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Беркетелгән коммитта браузер өсөн Connect һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Беркетелгән коммитта Rust телендә ҡушымта кадры миҫалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Беркетелгән коммитта Rust телендә янсыҡ кадры миҫалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Беркетелгән коммиттағы аккаунттың ҡул ҡуйыу асҡыстары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus хеҙмәттәре](/ba/blockchain/sora-nexus-services.md)
- [Үҙ-ара алмаштырыла торған активтар](./fungible-assets.md)
- [Транзакцияларҙы ебәреү һәм тикшереү](./submit-and-verify-transactions.md)
