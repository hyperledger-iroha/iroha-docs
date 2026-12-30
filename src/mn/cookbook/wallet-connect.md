---
translation_locale: mn
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: Хөрөнгийн шилжүүлгийг зөвшөөрөх {#wallet-connect-approve-an-asset-transfer}

## Үр дүн {#outcome}

Iroha Connect нь аппликейшн хэтэвчийн түлхүүрийг хэзээ ч эзэмшилгүйгээр хэтэвчээс гарын үсэг хүсэх боломж олгодог. Node.js-ээс Connect сесс нээж, хэтэвч холбож, нэг XOR шилжүүлэгт гарын үсэг зурахыг хүсээд, гарын үсэгтэй гүйлгээг илгээж, Applied эцэслэлтийг хүлээнэ үү. Дараа нь ижил дарааллыг хөтчийн хуудас болон түүний сервер хооронд хуваана.

Аппликейшн ба хэтэвч Torii-оор дамжуулан төгсгөл хооронд шифрлэсэн фрейм солилцоно. Torii фреймүүдийг дамжуулдаг боловч гүйлгээ эсвэл гарын үсгийг уншиж чадахгүй.

<FlowScene name="walletConnect">

1. Аппликейшн Torii дээр сесс нээж, холбоос эсвэл QR код харуулна.
2. Хэтэвч холбоосыг нээж, сессэд нэгдэнэ.
3. Аппликейшн гүйлгээг шифрлэсэн мессежээр илгээнэ.
4. Хэтэвч гүйлгээг харуулж, хэрэглэгч зөвшөөрнө. Түлхүүр хэтэвчээс хэзээ ч гарахгүй.
5. Гарын үсэг аппликейшн руу буцаж ирнэ.
6. Аппликейшн гарын үсгийг шалгаж, гүйлгээг илгээнэ.

</FlowScene>

## Урьдчилсан шаардлага {#prerequisites}

- [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн, `./localnet/client.toml`-той, Torii нь `http://127.0.0.1:8080` дээр ажилладаг дотоод сүлжээ. Connect анхдагчаар идэвхтэй (`connect.enabled`).
- Node.js 24 болон нэйтив хосттойгоо дотооддоо бүтээсэн `@iroha/iroha-js` багц. [JavaScript SDK-г эх кодоос бүтээх тохиргоо](/mn/guide/tutorials/javascript.md#build-from-source)-г дагана уу.
- Жишээ хэтэвчийг ажиллуулахад Iroha-ийн эх кодын хуулбар ба Rust хэрэгслийн багц.
- `iroha` ба `kagami` программууд.

## Алхмууд {#steps}

### 1. Аппликейшнийг бичих {#_1-write-the-application}

`NexusAppClient` сесс, гүйлгээ, илгээлтийг хариуцна. Үүнийг `wallet-transfer.mjs` нэрээр хадгална уу:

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

`awaitApproval` зөвшөөрөлтөд гарын үсэг зурсан түлхүүр зөвшөөрөгдсөн дансыг удирддаг эсэхийг шалгана. `transferWithWallet` гүйлгээг бүтээж, хэтэвч рүү илгээж, буцаж ирсэн гарын үсгийг шалгаж, илгээгээд, `Applied` болтол хүлээнэ.

`chargeLimits` нь хэтэвчийн төлөхийг зөвшөөрсөн дээд дүн юм. Хязгаар гарын үсэгтэй гүйлгээний нэг хэсэг болно. Iroha зөвхөн бодит хураамжийг суутгах бөгөөд хураамж хязгаараас их бол гүйлгээнээс татгалзана.

### 2. Сессийг эхлүүлэх {#_2-start-the-session}

Шилжүүлгийг хүлээн авах данс үүсгэнэ үү:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Хувьсагчдыг тохируулж, аппликейшнийг эхлүүлнэ үү:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Скрипт `iroha://connect` URI хэвлээд хүлээнэ. Бодит аппликейшн энэ URI-г QR код хэлбэрээр, хэтэвч нэг төхөөрөмж дээр байвал холбоос хэлбэрээр харуулна. URI нь хэтэвчийн дамжуулалтын токеныг агуулдаг тул түүнийг аналитик, лог, referrer, гэмтлийн тайланд бүү оруул. Идэвхгүй сессийн хугацаа таван минутын дараа дуусна.

### 3. Жишээ хэтэвчээр зөвшөөрөх {#_3-approve-with-the-example-wallet}

Iroha-ийн эх кодод командын мөрийн жижиг хэтэвч багтсан. Энэ нь хүсэлт бүрийг асуулгүйгээр зөвшөөрдөг тул зөвхөн дотоод сүлжээнд ашиглана уу.

Хоёр дахь терминалд Iroha-ийн эх кодын хуулбар руу орно уу. `LOCALNET`-ийг үүсгэсэн сүлжээний үнэмлэхүй зам, `WALLET_URI`-г хэвлэгдсэн URI болгож тохируулна уу:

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

Хэтэвч гүйлгээний агуулгыг декодолж, хэшид нь сүлжээний клиентийн дансаар гарын үсэг зурна. Дараа нь аппликейшн гүйлгээний хэш болон `Applied`-ийг хэвлэнэ. Татгалзах тохиолдлыг харахын тулд шинэ сесс эхлүүлж, `--action reject`-ийг дамжуулна уу. `kagami keys`-д шинэ хавтас хэрэгтэй тул дараагийн ажиллуулалтад түүнийг алгасна уу.

Хоёр дахь түлхүүр нь дансны гинжээс гадуурх гарын үсгийн түлхүүр юм. Хэтэвч түүнийг `sign_raw` хүсэлтэд ашигладаг бөгөөд гүйлгээнд хэзээ ч ашигладаггүй тул аппликейшн түүхий хүсэлтээр гүйлгээний гарын үсэг авах боломжгүй. Энэ жор түүхий хүсэлт илгээдэггүй ч жишээ хэтэвчид энэ хувьсагч шаардлагатай.

### 4. Хөтчийн хуудаснаас холбох {#_4-pair-from-a-browser-page}

Хөтөч Connect сессийг эзэмшиж чаддаг боловч хөрөнгийн шилжүүлэг бүтээж чадахгүй: дансны ID-г декодлоход нэйтив хост хэрэгтэй. Гүйлгээг сервер дээрээ байлгаж, хуудсыг хэтэвчтэй холбуулна уу:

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

`networkId` нь `NetworkId`, `launchLink` нь хуудасны холбоос элемент бөгөөд `prepare` ба `submit` өөрийн серверийн хоёр төгсгөлийн цэгийг дуудна. `prepare` агуулгыг `Uint8Array` хэлбэрээр буцаана. Сервер дээр 1-р алхмын `client`-ийг ашиглана уу:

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

`draft.signable.payloadBytes`-ийг хуудас руу илгээж, ноорогийг сервер дээр үлдээнэ үү. `finalizeAndSubmit` дансыг удирддаггүй түлхүүр болон агуулгатай таарахгүй гарын үсгээс татгалзана.

Хуудас болон Torii хоёулаа HTTPS ашиглах ёстой бөгөөд Torii `torii.cors.enabled = true`-той байж, хуудасны эх үүсвэрийг (origin) `torii.cors.allowed_origins`-д жагсаасан байх ёстой. Эх кодын модонд холбох товч, харилцах цонхны бэлэн багц [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md) мөн бий.

### 5. Rust фреймийн төрлүүдийг хэтэвчийн хэрэгжүүлэлтэд ашиглах {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust протоколын интерфейс нь хэтэвч хүссэн гүйлгээг декодолж, яг ямар үйлдэл болохыг нь харуулж, бодлогыг хэрэглэж, зөвшөөрөгдсөн дансны түлхүүрээр гарын үсэг зурсны дараа л гарын үсгийг битүүмжилж чадна. Энэ туслах функц тэр шалгасан гарын үсгийг хүлээн авдаг; өөрөө зохиож гаргадаггүй:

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

`connect_app` ба `connect_wallet` жишээ тал бүрийн фреймийн бүрэн дарааллыг харуулна. Тэдгээр нь протоколын дэлгэрэнгүйг хэвлэх бөгөөд хэрэглэгчээс асуудаггүй. Иймээс фреймүүдийг судлах, дотооддоо туршихад ашиглана уу; нийтийн сүлжээний хэтэвч болгож хэзээ ч бүү ашигла.

## Шалгах {#verify}

Гүйлгээг хэвлэгдсэн хэшээр хайж, дараа нь хүлээн авагчийн үлдэгдлийг уншина уу:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Аппликейшн илгээсэн хэшийг `Applied` гэж мэдээлж, хүлээн авагчийн үлдэгдэлд шилжүүлэг орсон үед л шалгалт амжилттай болно. Хэтэвчийн зөвшөөрөл эсвэл HTTP хүлээн авалт дангаараа бүртгэлийн эцэслэлт биш.

## Асуудал шийдвэрлэх {#troubleshooting}

- Сесс үүсгэхэд `404` эсвэл `503` гарах нь энэ зангилаа Connect сесс дамжуулдаггүйг илтгэнэ. `connect.enabled = true` тохиргоотой зангилаа ашиглана уу; аппликейшн эсвэл удирдлагын токеныг хэтэвч рүү өөрөө бүү дамжуул.
- `Connect WebSocket requires wss://` нь Torii энгийн HTTP ашиглаж байгааг илтгэнэ. `allowInsecure`-ийг зөвхөн дотоод сүлжээнд тохируулна уу.
- Татгалзсан зөвшөөрөл бол хэрэглэгчийн шийдвэр. Зөвшөөрлийн хүсэлтийг дахин дахин нээхийн оронд түүнийг эцсийн шийдвэр гэж үзнэ үү.
- `approval_account_mismatch` нь хэтэвчийн гарын үсгийн түлхүүр өөрийн нэрлэсэн дансыг удирддаггүйг илтгэнэ. Сессийг хааж, гарын үсэг бүү хүс.
- Гарын үсэгтэй зорилгын тодорхойлолтод хураамжийн хязгаар дутуу, эсвэл тооцоолсон хураамж гарын үсэг зурсан дээд хэмжээнээс хэтэрсэн гэсэн хураамжийн алдаа нь `chargeLimits` хэт бага эсвэл өөр хөрөнгө нэрлэснийг илтгэнэ. Шинэ гүйлгээ бүтээнэ үү; хуучин гарын үсэг шинэ хязгаарыг хамрахгүй.
- `submissionState` нь `unknown` эсвэл `submitted` болсон `NexusAppError` нь Torii аль хэдийн хүлээн авсан гүйлгээнд хамаарч болно. Дахин эхлэхээс өмнө `signedTransactionHashHex`-ээр хайна уу.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь SORA Nexus аппликейшний клиент](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Бэхэлсэн коммит дахь хөтчийн Connect хэрэгжүүлэлт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Бэхэлсэн коммит дахь хөтчийн Connect тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Бэхэлсэн коммит дахь Rust аппликейшний фреймийн жишээ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Бэхэлсэн коммит дахь Rust хэтэвчийн фреймийн жишээ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Бэхэлсэн коммит дахь дансны гарын үсгийн түлхүүрүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus-ийн үйлчилгээ](/mn/blockchain/sora-nexus-services.md)
- [Орлуулагдах хөрөнгө](./fungible-assets.md)
- [Гүйлгээ илгээж, шалгах](./submit-and-verify-transactions.md)
