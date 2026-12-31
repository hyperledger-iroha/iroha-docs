---
translation_locale: ka
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Wallet Connect: აქტივის გადარიცხვის დამტკიცება {#wallet-connect-approve-an-asset-transfer}

## შედეგი {#outcome}

Iroha Connect აპლიკაციას საშუალებას აძლევს საფულეს ხელმოწერა სთხოვოს ისე, რომ საფულის გასაღები თავად არასოდეს ჰქონდეს. გახსენით Connect სესია Node.js-იდან, დააწყვილეთ საფულე, სთხოვეთ ერთი XOR გადარიცხვის ხელმოწერა, გაგზავნეთ ხელმოწერილი ტრანზაქცია და დაელოდეთ Applied ფინალურობას. შემდეგ იგივე პროცესი ბრაუზერის გვერდსა და მის სერვერს შორის გაანაწილეთ.

აპლიკაცია და საფულე Torii-ს გავლით ბოლომდე დაშიფრულ კადრებს ცვლის. Torii კადრებს მხოლოდ გადასცემს და ვერც ტრანზაქციას კითხულობს და ვერც ხელმოწერას.

<FlowScene name="walletConnect">

1. აპლიკაცია Torii-ზე სესიას ხსნის და ბმულს ან QR კოდს აჩვენებს.
2. საფულე ბმულს ხსნის და სესიას უერთდება.
3. აპლიკაცია ტრანზაქციას დაშიფრული შეტყობინებით აგზავნის.
4. საფულე ტრანზაქციას აჩვენებს და მომხმარებელი მას ამტკიცებს. გასაღები საფულეს არასოდეს ტოვებს.
5. ხელმოწერა აპლიკაციას უბრუნდება.
6. აპლიკაცია ხელმოწერას ამოწმებს და ტრანზაქციას აგზავნის.

</FlowScene>

## წინაპირობები {#prerequisites}

- გენერირებული ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md) ფაილით `./localnet/client.toml` და Torii მისამართზე `http://127.0.0.1:8080`. Connect ნაგულისხმევად ჩართულია (`connect.enabled`).
- Node.js 24 და ლოკალურად აწყობილი პაკეტი `@iroha/iroha-js` თავისი ნატიური ჰოსტით. მიჰყევით გვერდს [JavaScript SDK-ის საწყისი კოდიდან აწყობა](/ka/guide/tutorials/javascript.md#build-from-source).
- Iroha-ს საწყისი კოდის სამუშაო ასლი და Rust-ის ინსტრუმენტების ნაკრები, სანიმუშო საფულის გასაშვებად.
- ბინარული ფაილები `iroha` და `kagami`.

## ნაბიჯები {#steps}

### 1. აპლიკაციის დაწერა {#_1-write-the-application}

სესიას, ტრანზაქციასა და გაგზავნას `NexusAppClient` უზრუნველყოფს. ეს კოდი `wallet-transfer.mjs`-ის სახელით შეინახეთ:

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

`awaitApproval` ამოწმებს, რომ თანხმობის ხელმომწერი გასაღები დამტკიცებულ ანგარიშს აკონტროლებს. `transferWithWallet` ტრანზაქციას აგებს, საფულეს უგზავნის, დაბრუნებულ ხელმოწერას ამოწმებს, აგზავნის და `Applied`-ს ელოდება.

`chargeLimits` არის მაქსიმუმი, რომლის გადახდასაც საფულე თანხმდება. ლიმიტი ხელმოწერილი ტრანზაქციის ნაწილია. Iroha მხოლოდ ფაქტობრივ საფასურს ჩამოწერს და უარყოფს ტრანზაქციას, თუ საფასური ლიმიტს აჭარბებს.

### 2. სესიის დაწყება {#_2-start-the-session}

შექმენით ანგარიში, რომელიც გადარიცხვას მიიღებს:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

დააყენეთ ცვლადები და გაუშვით აპლიკაცია:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

სკრიპტი `iroha://connect` URI-ს ბეჭდავს და ელოდება. რეალური აპლიკაცია ამ URI-ს QR კოდის სახით აჩვენებს ან ბმულად, თუ საფულე იმავე მოწყობილობაზეა. URI შეიცავს საფულის გადაცემის ტოკენს, ამიტომ არ დაუშვათ მისი მოხვედრა ანალიტიკაში, ჟურნალებში, რეფერერებსა და ავარიის ანგარიშებში. უმოქმედო სესიას ვადა ხუთ წუთში გასდის.

### 3. დამტკიცება სანიმუშო საფულით {#_3-approve-with-the-example-wallet}

Iroha-ს საწყისი კოდი ბრძანების სტრიქონის მცირე საფულეს შეიცავს. ის ყოველ მოთხოვნას შეკითხვის გარეშე ამტკიცებს, ამიტომ მხოლოდ ლოკალურ ქსელში გამოიყენეთ.

მეორე ტერმინალში გადადით Iroha-ს საწყისი კოდის სამუშაო ასლში. `LOCALNET`-ს მიანიჭეთ თქვენი გენერირებული ქსელის აბსოლუტური გზა, `WALLET_URI`-ს კი დაბეჭდილი URI:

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

საფულე ტრანზაქციის შიგთავსს დეკოდირებს და მის ჰეშს ქსელის კლიენტის ანგარიშით აწერს ხელს. ამის შემდეგ აპლიკაცია ტრანზაქციის ჰეშსა და `Applied`-ს ბეჭდავს. უარის შემთხვევის სანახავად დაიწყეთ ახალი სესია და გადაეცით `--action reject`. შემდეგი გაშვებებისას `kagami keys` გამოტოვეთ, რადგან მას ახალი დირექტორია სჭირდება.

მეორე გასაღები ანგარიშის ჯაჭვის გარეთ ხელმოწერის გასაღებია. საფულე მას `sign_raw` მოთხოვნებისთვის იყენებს და არასოდეს ტრანზაქციებისთვის, ამიტომ აპლიკაცია დაუმუშავებელი მოთხოვნით ტრანზაქციის ხელმოწერას ვერ მიიღებს. ეს მაგალითი დაუმუშავებელ მოთხოვნას არ აგზავნის, მაგრამ სანიმუშო საფულეს ეს ცვლადი სჭირდება.

### 4. დაწყვილება ბრაუზერის გვერდიდან {#_4-pair-from-a-browser-page}

ბრაუზერს შეუძლია Connect სესიის შენარჩუნება, მაგრამ აქტივის გადარიცხვის აგება არ შეუძლია: ანგარიშების ID-ების დეკოდირებას ნატიური ჰოსტი სჭირდება. ტრანზაქცია თქვენს სერვერზე დატოვეთ, საფულესთან დაწყვილება კი გვერდს მიანდეთ:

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

`networkId` არის `NetworkId`, `launchLink` თქვენი გვერდის ბმულის ელემენტია, `prepare` და `submit` კი თქვენივე სერვერის ორ ენდპოინტს იძახებს. `prepare` შიგთავსს `Uint8Array`-ის სახით აბრუნებს. სერვერზე პირველი ნაბიჯის `client` გამოიყენეთ:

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

`draft.signable.payloadBytes` გვერდს გაუგზავნეთ, მონახაზი კი სერვერზე დატოვეთ. `finalizeAndSubmit` უარყოფს გასაღებს, რომელიც ანგარიშს არ აკონტროლებს, და ხელმოწერას, რომელიც შიგთავსს არ შეესაბამება.

გვერდიც და Torii-ც HTTPS-ს უნდა იყენებდეს, Torii-ს კი გვერდის წყარო (origin) `torii.cors.allowed_origins`-ში უნდა ჰქონდეს მითითებული და `torii.cors.enabled = true` დაყენებული. საწყისი კოდის ხეში დაწყვილების მზა ღილაკი და დიალოგიც არის: [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Rust კადრების ტიპების გამოყენება საფულის იმპლემენტაციაში {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust-ის პროტოკოლის ინტერფეისს ხელმოწერის დალუქვა მხოლოდ მას შემდეგ შეუძლია, რაც საფულე მოთხოვნილ ტრანზაქციას დეკოდირებს, მის ზუსტ განზრახვას აჩვენებს, პოლიტიკას გამოიყენებს და ანგარიშის დამტკიცებული გასაღებით ხელს მოაწერს. ეს დამხმარე ფუნქცია ამ შემოწმებულ ხელმოწერას იღებს; თავად მას არ ქმნის:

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

მაგალითები `connect_app` და `connect_wallet` თითოეული მხარის კადრების სრულ თანმიმდევრობას აჩვენებს. ისინი პროტოკოლის დეტალებს ბეჭდავს და მომხმარებელს არაფერს ეკითხება, ამიტომ გამოიყენეთ კადრების შესასწავლად და ლოკალური ტესტირებისთვის და არასოდეს საჯარო ქსელის საფულედ.

## შემოწმება {#verify}

ტრანზაქცია დაბეჭდილი ჰეშით მოძებნეთ, შემდეგ მიმღების ბალანსი წაიკითხეთ:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

შემოწმება წარმატებულია მხოლოდ მაშინ, როცა აპლიკაცია გაგზავნილი ჰეშისთვის `Applied`-ს აჩვენებს და მიმღების ბალანსი გადარიცხვას მოიცავს. მარტო საფულის თანხმობა ან HTTP მოთხოვნის მიღება რეესტრის ფინალურობა არ არის.

## პრობლემების აღმოფხვრა {#troubleshooting}

- სესიის შექმნისას `404` ან `503` ნიშნავს, რომ ეს კვანძი Connect სესიებს არ გადასცემს. გამოიყენეთ კვანძი პარამეტრით `connect.enabled = true`; აპლიკაციის ან მართვის ტოკენები საფულეში თავად არ გადაიტანოთ.
- `Connect WebSocket requires wss://` ნიშნავს, რომ Torii დაუშიფრავ HTTP-ს იყენებს. `allowInsecure` მხოლოდ ლოკალური ქსელისთვის დააყენეთ.
- უარყოფილი თანხმობა მომხმარებლის გადაწყვეტილებაა. საბოლოოდ მიიჩნიეთ ის და თანხმობის ფანჯარა განმეორებით ნუ გახსნით.
- `approval_account_mismatch` ნიშნავს, რომ საფულის ხელმოწერის გასაღები მის მიერ დასახელებულ ანგარიშს არ აკონტროლებს. სესია დახურეთ და ხელმოწერა არ მოითხოვოთ.
- საკომისიოს შეცდომა იმის შესახებ, რომ ხელმოწერილ განზრახვას ჩამოწერის ლიმიტი აკლია ან გამოთვლილი საკომისიო ხელმოწერილ მაქსიმუმს აჭარბებს, ნიშნავს, რომ `chargeLimits` ძალიან მცირეა ან სხვა აქტივს ასახელებს. ააგეთ ახალი ტრანზაქცია; ძველი ხელმოწერა ახალ ლიმიტებს არ ფარავს.
- `NexusAppError`, რომლის `submissionState` არის `unknown` ან `submitted`, შეიძლება ეკუთვნოდეს ტრანზაქციას, რომელიც Torii-მ უკვე მიიღო. თავიდან დაწყებამდე მოძებნეთ `signedTransactionHashHex`.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [SORA Nexus აპლიკაციის კლიენტი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [ბრაუზერის Connect იმპლემენტაცია დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [ბრაუზერის Connect ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [აპლიკაციის კადრის Rust მაგალითი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [საფულის კადრის Rust მაგალითი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [ანგარიშის ხელმოწერის გასაღებები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus-ის სერვისები](/ka/blockchain/sora-nexus-services.md)
- [ურთიერთჩანაცვლებადი აქტივები](./fungible-assets.md)
- [ტრანზაქციების გაგზავნა და შემოწმება](./submit-and-verify-transactions.md)
