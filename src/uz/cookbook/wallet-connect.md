---
translation_locale: uz
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: aktiv o‘tkazmasini tasdiqlash {#wallet-connect-approve-an-asset-transfer}

## Natija {#outcome}

Iroha Connect yordamida ilova hamyon kalitini hech qachon o‘zida saqlamasdan hamyondan imzo so‘rashi mumkin. Node.js muhitida Connect seansini oching, hamyonni ulang, undan bitta XOR o‘tkazmasini imzolashni so‘rang, imzolangan tranzaksiyani yuboring va Applied yakuniyligini kuting. So‘ngra xuddi shu jarayonni brauzer sahifasi va uning serveri o‘rtasida taqsimlang.

Ilova va hamyon Torii orqali boshdan oxirigacha shifrlangan kadrlar almashadi. Torii kadrlarni uzatadi, lekin tranzaksiyani ham, imzoni ham o‘qiy olmaydi.

<FlowScene name="walletConnect">

1. Ilova Torii xizmatida seans ochadi va havola yoki QR kodini ko‘rsatadi.
2. Hamyon havolani ochadi va seansga qo‘shiladi.
3. Ilova tranzaksiyani shifrlangan xabarda yuboradi.
4. Hamyon tranzaksiyani ko‘rsatadi, foydalanuvchi esa uni tasdiqlaydi. Kalit hech qachon hamyondan chiqmaydi.
5. Imzo ilovaga qaytib keladi.
6. Ilova imzoni tekshiradi va tranzaksiyani yuboradi.

</FlowScene>

## Dastlabki talablar {#prerequisites}

- [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasida yaratilgan, `./localnet/client.toml` fayli bor va Torii xizmati `http://127.0.0.1:8080` manzilida ishlaydigan mahalliy tarmoq. Connect standart holatda yoqilgan (`connect.enabled`).
- Node.js 24 va nativ xost moduli bilan birga o‘z kompyuteringizda yig‘ilgan `@iroha/iroha-js` paketi. [JavaScript SDK to‘plamini manba kodidan yig‘ish](/uz/guide/tutorials/javascript.md#build-from-source) bo‘limiga amal qiling.
- Namunaviy hamyonni ishga tushirish uchun Iroha manba kodining ishchi nusxasi va Rust vositalar to‘plami.
- `iroha` va `kagami` bajariladigan fayllari.

## Qadamlar {#steps}

### 1. Ilovani yozish {#_1-write-the-application}

Seans, tranzaksiya va yuborishni `NexusAppClient` boshqaradi. Quyidagini `wallet-transfer.mjs` nomida saqlang:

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

`awaitApproval` tasdiqni imzolagan kalit tasdiqlangan hisobni boshqarishini tekshiradi. `transferWithWallet` tranzaksiyani tuzadi, uni hamyonga yuboradi, qaytgan imzoni tekshiradi, tranzaksiyani yuboradi va `Applied` ni kutadi.

`chargeLimits` — hamyon to‘lashga rozi bo‘lgan eng katta summa. Bu cheklov imzolangan tranzaksiyaning bir qismidir. Iroha faqat haqiqiy to‘lovni yechadi va u cheklovdan yuqori bo‘lsa, tranzaksiyani rad etadi.

### 2. Seansni boshlash {#_2-start-the-session}

O‘tkazmani qabul qiladigan hisob yarating:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

O‘zgaruvchilarni belgilang va ilovani ishga tushiring:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Skript `iroha://connect` URI manzilini chiqaradi va kutadi. Haqiqiy ilova bu URI manzilini QR kodi sifatida, hamyon shu qurilmaning o‘zida bo‘lsa, havola sifatida ko‘rsatadi. URI hamyonning uzatish tokenini o‘z ichiga oladi, shuning uchun uni analitika, jurnallar, referrer sarlavhalari va nosozlik hisobotlariga tushirmang. Harakatsiz seansning muddati besh daqiqadan keyin tugaydi.

### 3. Namunaviy hamyon bilan tasdiqlash {#_3-approve-with-the-example-wallet}

Iroha manba kodida kichik buyruqlar satri hamyoni bor. U har bir so‘rovni so‘ramasdan tasdiqlaydi, shuning uchun undan faqat mahalliy tarmoqda foydalaning.

Ikkinchi terminalda Iroha manba kodining ishchi nusxasiga o‘ting. `LOCALNET` ga yaratilgan tarmog‘ingizning mutlaq yo‘lini, `WALLET_URI` ga esa ekranga chiqarilgan URI manzilini bering:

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

Hamyon tranzaksiya foydali yukini dekodlaydi va uning xeshini tarmoqning mijoz hisobi bilan imzolaydi. Keyin ilova tranzaksiya xeshi va `Applied` ni chiqaradi. Rad etish yo‘lini ko‘rish uchun yangi seans boshlang va `--action reject` ni bering. Keyingi ishga tushirishlarda `kagami keys` ni o‘tkazib yuboring, chunki unga yangi katalog kerak.

Ikkinchi kalit — hisobning zanjirdan tashqari imzolash kaliti. Hamyon undan `sign_raw` so‘rovlari uchun foydalanadi, tranzaksiyalar uchun esa hech qachon foydalanmaydi, shuning uchun ilova xom so‘rov orqali tranzaksiya imzosini ololmaydi. Bu amaliy misol xom so‘rov yubormaydi, lekin namunaviy hamyon bu o‘zgaruvchini talab qiladi.

### 4. Brauzer sahifasidan ulash {#_4-pair-from-a-browser-page}

Brauzer Connect seansini o‘zida saqlay oladi, ammo aktiv o‘tkazmasini tuza olmaydi: hisob identifikatorlarini dekodlash uchun nativ xost kerak. Tranzaksiyani serveringizda saqlang, sahifa esa hamyon bilan ulansin:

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

`networkId` — `NetworkId`, `launchLink` — sahifangizdagi havola elementi, `prepare` va `submit` esa o‘z serveringizning ikkita so‘nggi nuqtasini chaqiradi. `prepare` foydali yukni `Uint8Array` ko‘rinishida qaytaradi. Serverda 1-qadamdagi `client` dan foydalaning:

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

Sahifaga `draft.signable.payloadBytes` ni yuboring va qoralamani serverda saqlang. `finalizeAndSubmit` hisobni boshqarmaydigan kalitni va foydali yukka mos kelmaydigan imzoni rad etadi.

Sahifa ham, Torii ham HTTPS ishlatishi shart. Torii sahifa manbasini `torii.cors.enabled = true` bilan `torii.cors.allowed_origins` ro‘yxatida ko‘rsatishi kerak. Manba kodi daraxtida tayyor ulash tugmasi va muloqot oynasi ham bor: [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Hamyon implementatsiyasida Rust kadr turlaridan foydalanish {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust protokol interfeysi imzoni faqat hamyon so‘ralgan tranzaksiyani dekodlab, uning aniq niyatini ko‘rsatib, siyosatni qo‘llab va tasdiqlangan hisob kaliti bilan imzolab bo‘lgandan keyin himoyalangan kadrga joylay oladi. Bu yordamchi funksiya o‘sha tekshirilgan imzoni qabul qiladi, uni o‘zi yaratmaydi:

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

`connect_app` va `connect_wallet` misollari har bir tomon uchun kadrlarning to‘liq ketma-ketligini ko‘rsatadi. Ular protokol tafsilotlarini ekranga chiqaradi va foydalanuvchidan so‘ramaydi. Shuning uchun ulardan kadrlarni o‘rganish va mahalliy sinov uchun foydalaning, hech qachon ommaviy tarmoq hamyoni sifatida ishlatmang.

## Tekshirish {#verify}

Tranzaksiyani ekranga chiqarilgan xesh bo‘yicha toping, so‘ngra oluvchi balansini o‘qing:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Tekshirish faqat ilova yuborilgan xesh uchun `Applied` ni bildirganda va oluvchi balansida o‘tkazma aks etganda muvaffaqiyatli bo‘ladi. Hamyon tasdig‘i yoki HTTP so‘rovining qabul qilinishi o‘z-o‘zidan reyestrdagi yakuniylik emas.

## Muammolarni bartaraf etish {#troubleshooting}

- Seans yaratishda `404` yoki `503` kelsa, bu tugun Connect seanslarini uzatmaydi. `connect.enabled = true` belgilangan tugundan foydalaning; ilova yoki boshqaruv tokenlarini hamyonga o‘zingiz tashimang.
- `Connect WebSocket requires wss://` Torii oddiy HTTP ishlatayotganini bildiradi. `allowInsecure` ni faqat mahalliy tarmoq uchun belgilang.
- Tasdiqning rad etilishi foydalanuvchining qaroridir. Tasdiqlash oynasini qayta-qayta ochmang, buni yakuniy qaror deb qabul qiling.
- `approval_account_mismatch` hamyonning imzolash kaliti u ko‘rsatgan hisobni boshqarmasligini bildiradi. Seansni yoping va imzo so‘ramang.
- Imzolangan niyatda to‘lov cheklovi yo‘qligi yoki hisoblangan komissiya imzolangan eng yuqori qiymatdan oshgani haqidagi xato `chargeLimits` juda kichikligini yoki boshqa aktiv ko‘rsatilganini bildiradi. Yangi tranzaksiya tuzing; eski imzo yangi cheklovlarni qamrab olmaydi.
- `submissionState` qiymati `unknown` yoki `submitted` bo‘lgan `NexusAppError` Torii allaqachon qabul qilgan tranzaksiyaga tegishli bo‘lishi mumkin. Qaytadan boshlashdan oldin `signedTransactionHashHex` ni tekshiring.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi SORA Nexus ilova mijozi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Qat’iy belgilangan kommitdagi brauzer uchun Connect implementatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Qat’iy belgilangan kommitdagi brauzer uchun Connect testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Qat’iy belgilangan kommitdagi Rust ilova kadri misoli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Qat’iy belgilangan kommitdagi Rust hamyon kadri misoli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Qat’iy belgilangan kommitdagi hisobning imzolash kalitlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus xizmatlari](/uz/blockchain/sora-nexus-services.md)
- [O‘zaro almashtiriladigan aktivlar](./fungible-assets.md)
- [Tranzaksiyalarni yuborish va tekshirish](./submit-and-verify-transactions.md)
