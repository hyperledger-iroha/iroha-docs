---
translation_locale: kk
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: Активтерді аударуды мақұлдау {#wallet-connect-approve-an-asset-transfer}

## Нәтиже {#outcome}

Iroha Connect қолданбаға әмиян кілтін ешқашан ұстамай, әмияннан қолтаңба сұрауға мүмкіндік береді. Node.js ортасынан Connect сеансын ашып, әмиянды жұптаңыз, одан бір XOR аударымына қол қоюды сұраңыз, қол қойылған транзакцияны жіберіңіз және Applied түпкіліктілігін күтіңіз. Содан кейін дәл сол процесті браузер беті мен оның серверіне бөліңіз.

Қолданба мен әмиян Torii арқылы ұштан-ұшқа шифрланған кадрлармен алмасады. Torii кадрларды жеткізеді, бірақ транзакцияны да, қолтаңбаны да оқи алмайды.

<FlowScene name="walletConnect">

1. Қолданба Torii жүйесінде сеанс ашып, сілтемені немесе QR кодын көрсетеді.
2. Әмиян сілтемені ашып, сеансқа қосылады.
3. Қолданба транзакцияны шифрланған хабармен жібереді.
4. Әмиян транзакцияны көрсетеді, ал пайдаланушы оны мақұлдайды. Кілт әмияннан ешқашан шықпайды.
5. Қолтаңба қолданбаға қайтады.
6. Қолданба қолтаңбаны тексеріп, транзакцияны жібереді.

</FlowScene>

## Алғышарттар {#prerequisites}

- [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетінен алынған, `./localnet/client.toml` файлы және `http://127.0.0.1:8080` мекенжайында Torii бар жасалған жергілікті желі. Connect әдепкі бойынша қосулы (`connect.enabled`).
- Node.js 24 және нативті хостымен бірге жергілікті түрде құрастырылған `@iroha/iroha-js` пакеті. [JavaScript SDK құралын бастапқы кодтан құрастыру](/kk/guide/tutorials/javascript.md#build-from-source) қадамдарын орындаңыз.
- Мысал әмиянды іске қосу үшін Iroha бастапқы код репозиторийінің жергілікті көшірмесі және Rust құралдар жинағы.
- `iroha` және `kagami` екілік файлдары.

## Қадамдар {#steps}

### 1. Қолданбаны жазу {#_1-write-the-application}

`NexusAppClient` сеансты, транзакцияны және оны жіберуді басқарады. Мұны `wallet-transfer.mjs` атауымен сақтаңыз:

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

`awaitApproval` мақұлдауға қол қойған кілттің мақұлданған аккаунтты басқаратынын тексереді. `transferWithWallet` транзакцияны құрастырады, оны әмиянға жібереді, қайтарылған қолтаңбаны тексереді, транзакцияны желіге жібереді және `Applied` болғанша күтеді.

`chargeLimits` — әмиян төлеуге келісетін ең көп сома. Бұл шектеу қол қойылған транзакцияның бөлігі болып табылады. Iroha тек нақты комиссияны есептен шығарады, ал комиссия шектен асса, транзакцияны қабылдамайды.

### 2. Сеансты бастау {#_2-start-the-session}

Аударымды қабылдайтын аккаунт жасаңыз:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Айнымалыларды орнатып, қолданбаны іске қосыңыз:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Скрипт `iroha://connect` URI мәнін шығарып, күтіп тұрады. Нақты қолданба бұл URI мәнін QR коды түрінде, ал әмиян сол құрылғыда болса, сілтеме түрінде көрсетеді. URI әмиянның жеткізу токенін қамтиды, сондықтан ол аналитикаға, логтарға, referrer тақырыптарына және апат есептеріне түспеуі керек. Әрекетсіз сеанстың мерзімі бес минуттан кейін өтеді.

### 3. Мысал әмиянмен мақұлдау {#_3-approve-with-the-example-wallet}

Iroha бастапқы кодында пәрмен жолына арналған шағын әмиян бар. Ол әрбір сұранысты сұрамай мақұлдайды, сондықтан оны тек жергілікті желіде пайдаланыңыз.

Екінші терминалда Iroha бастапқы код репозиторийінің көшірмесіне өтіңіз. `LOCALNET` мәніне жасалған желіңіздің абсолютті жолын, ал `WALLET_URI` мәніне экранға шығарылған URI мәнін беріңіз:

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

Әмиян транзакция мазмұнын декодтап, оның хэшіне желінің клиент аккаунтымен қол қояды. Содан кейін қолданба транзакция хэшін және `Applied` мәнін шығарады. Бас тарту жолын көру үшін жаңа сеанс бастап, `--action reject` опциясын беріңіз. Кейінгі іске қосуларда `kagami keys` пәрменін өткізіп жіберіңіз, себебі оған жаңа каталог қажет.

Екінші кілт — аккаунттың блокчейннен тыс қол қою кілті. Әмиян оны `sign_raw` сұраныстары үшін пайдаланады, ал транзакциялар үшін ешқашан пайдаланбайды, сондықтан қолданба өңделмеген сұраныс арқылы транзакция қолтаңбасын ала алмайды. Бұл мысал өңделмеген сұраныс жібермейді, бірақ мысал әмиян бұл айнымалыны талап етеді.

### 4. Браузер бетінен жұптау {#_4-pair-from-a-browser-page}

Браузер Connect сеансын ұстай алады, бірақ актив аударымын құрастыра алмайды: аккаунт ID мәндерін декодтауға нативті хост қажет. Транзакцияны серверіңізде қалдырып, бетке әмиянмен жұптауды тапсырыңыз:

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

`networkId` — `NetworkId` мәні, `launchLink` — бетіңіздегі сілтеме элементі, ал `prepare` және `submit` өз серверіңіздің екі соңғы нүктесін шақырады. `prepare` мазмұнды `Uint8Array` түрінде қайтарады. Серверде 1-қадамдағы `client` нысанын пайдаланыңыз:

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

`draft.signable.payloadBytes` мәнін бетке жіберіп, нобайды серверде қалдырыңыз. `finalizeAndSubmit` аккаунтты басқармайтын кілттен және мазмұнға сәйкес келмейтін қолтаңбадан бас тартады.

Бет те, Torii де HTTPS пайдалануы тиіс, ал Torii `torii.cors.enabled = true` мәнімен бірге беттің бастапқы доменін (origin) `torii.cors.allowed_origins` ішінде көрсетуі тиіс. Бастапқы код ағашында жұптауға арналған дайын батырма мен диалог терезесі де бар: [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Әмиянды іске асыруда Rust кадр түрлерін пайдалану {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust протоколының интерфейсі қолтаңбаны әмиян сұралған транзакцияны декодтап, оның нақты ниетін көрсетіп, саясатты қолданып және мақұлданған аккаунт кілтімен қол қойғаннан кейін ғана шифрланған конвертке сала алады. Бұл көмекші функция сол тексерілген қолтаңбаны қабылдайды; оны өзі ойдан жасамайды:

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

`connect_app` және `connect_wallet` мысалдары әр тараптың толық кадрлар ретін көрсетеді. Олар протокол мәліметтерін экранға шығарады және пайдаланушыдан сұрамайды, сондықтан оларды кадрларды зерттеуге және жергілікті сынауға ғана пайдаланыңыз, жалпыға ашық желінің әмияны ретінде ешқашан қолданбаңыз.

## Тексеру {#verify}

Транзакцияны экранға шығарылған хэш бойынша тауып, содан кейін алушының балансын оқыңыз:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Тексеру қолданба жіберілген хэш үшін `Applied` хабарлағанда және алушының балансына аударым қосылғанда ғана сәтті болады. Әмиянның мақұлдауы немесе HTTP сұранысының қабылдануы — тізілімдегі түпкіліктілік емес.

## Ақауларды жою {#troubleshooting}

- Сеанс жасалған кезде `404` немесе `503` келуі бұл түйіннің Connect сеанстарын жеткізбейтінін білдіреді. `connect.enabled = true` орнатылған түйінді пайдаланыңыз; қолданба немесе басқару токендерін әмиянға өзіңіз тасымалдамаңыз.
- `Connect WebSocket requires wss://` Torii шифрланбаған HTTP пайдаланатынын білдіреді. `allowInsecure` параметрін тек жергілікті желі үшін орнатыңыз.
- Мақұлдаудан бас тарту — пайдаланушының шешімі. Мақұлдау терезесін қайта-қайта ашпай, оны түпкілікті деп қабылдаңыз.
- `approval_account_mismatch` әмиянның қол қою кілті өзі атаған аккаунтты басқармайтынын білдіреді. Сеансты жабыңыз және қолтаңба сұрамаңыз.
- Қол қойылған ниетте комиссия шегі жоқ немесе есептелген комиссия қол қойылған ең жоғарғы мәннен асады деген қате `chargeLimits` мәнінің тым аз екенін немесе басқа активті атайтынын білдіреді. Жаңа транзакция құрастырыңыз; ескі қолтаңба жаңа шектеулерді қамтымайды.
- `submissionState` мәні `unknown` немесе `submitted` болатын `NexusAppError` Torii қабылдап қойған транзакцияға қатысты болуы мүмкін. Қайта бастамас бұрын `signedTransactionHashHex` бойынша іздеңіз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі SORA Nexus қолданба клиенті](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Бекітілген коммиттегі браузерге арналған Connect іске асырылымы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Бекітілген коммиттегі браузерге арналған Connect тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Бекітілген коммиттегі Rust қолданба кадрының мысалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Бекітілген коммиттегі Rust әмиян кадрының мысалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Бекітілген коммиттегі аккаунттың қол қою кілттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus қызметтері](/kk/blockchain/sora-nexus-services.md)
- [Өзара алмастырылатын активтер](./fungible-assets.md)
- [Транзакцияларды жіберу және тексеру](./submit-and-verify-transactions.md)
