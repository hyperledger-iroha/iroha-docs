---
translation_locale: az
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: aktiv köçürməsinə razılıq verilməsi {#wallet-connect-approve-an-asset-transfer}

## Nəticə {#outcome}

Iroha Connect tətbiqə pulqabının açarını heç vaxt saxlamadan ondan imza istəməyə imkan verir. Node.js mühitindən Connect sessiyası açın, pulqabını qoşun, ondan bir XOR köçürməsini imzalamağı istəyin, imzalanmış tranzaksiyanı göndərin və Applied yekunluğunu gözləyin. Sonra eyni axını brauzer səhifəsi və onun serveri arasında bölün.

Tətbiq və pulqabı uçdan-uca şifrələnmiş kadrları Torii vasitəsilə mübadilə edir. Torii kadrları ötürür, lakin tranzaksiyanı və ya imzanı oxuya bilmir.

<FlowScene name="walletConnect">

1. Tətbiq Torii-də sessiya açır və keçid və ya QR kod göstərir.
2. Pulqabı keçidi açır və sessiyaya qoşulur.
3. Tətbiq tranzaksiyanı şifrələnmiş mesajda göndərir.
4. Pulqabı tranzaksiyanı göstərir və istifadəçi ona razılıq verir. Açar heç vaxt pulqabından çıxmır.
5. İmza tətbiqə qayıdır.
6. Tətbiq imzanı yoxlayır və tranzaksiyanı göndərir.

</FlowScene>

## İlkin şərtlər {#prerequisites}

- [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki yaradılmış lokal şəbəkə, onun `./localnet/client.toml` faylı və `http://127.0.0.1:8080` ünvanındakı Torii. Connect standart olaraq aktivdir (`connect.enabled`).
- Node.js 24 və nativ hostu ilə lokal yığılmış `@iroha/iroha-js` paketi. [JavaScript SDK-sının mənbə kodundan yığılması](/az/guide/tutorials/javascript.md#build-from-source) bölməsinə əməl edin.
- Nümunə pulqabını işə salmaq üçün Iroha mənbə kodunun işçi nüsxəsi və Rust alətlər dəsti.
- `iroha` və `kagami` icra faylları.

## Addımlar {#steps}

### 1. Tətbiqi yazın {#_1-write-the-application}

`NexusAppClient` sessiyanı, tranzaksiyanı və göndərməni idarə edir. Bunu `wallet-transfer.mjs` adı ilə saxlayın:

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

`awaitApproval` razılığı imzalayan açarın razılıq verilmiş hesabı idarə etdiyini yoxlayır. `transferWithWallet` tranzaksiyanı qurur, pulqabına göndərir, qaytarılan imzanı yoxlayır, tranzaksiyanı göndərir və `Applied` olmasını gözləyir.

`chargeLimits` pulqabının ödəməyə razı olduğu ən böyük məbləğdir. Limit imzalanmış tranzaksiyanın bir hissəsidir. Iroha yalnız faktiki komissiyanı tutur və komissiya limitdən yüksək olduqda tranzaksiyanı rədd edir.

### 2. Sessiyanı başladın {#_2-start-the-session}

Köçürməni qəbul edən hesabı yaradın:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Dəyişənləri təyin edin və tətbiqi işə salın:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Skript `iroha://connect` URI ünvanını göstərir və gözləyir. Real tətbiq bu URI-ni QR kod kimi, pulqabı eyni cihazda olduqda isə keçid kimi göstərir. URI pulqabının ötürmə tokenini daşıyır, ona görə də onu analitikaya, loqlara, yönləndirmə başlıqlarına və qəza hesabatlarına düşməyə qoymayın. Fəaliyyətsiz sessiyanın vaxtı beş dəqiqədən sonra bitir.

### 3. Nümunə pulqabı ilə razılıq verin {#_3-approve-with-the-example-wallet}

Iroha mənbə kodunda kiçik əmr sətri pulqabısı var. O, bütün sorğulara soruşmadan razılıq verir, ona görə də ondan yalnız lokal şəbəkədə istifadə edin.

İkinci terminalda Iroha mənbə kodunun işçi nüsxəsinə keçin. `LOCALNET` dəyişəninə yaradılmış şəbəkənizin mütləq yolunu, `WALLET_URI` dəyişəninə isə göstərilən URI-ni yazın:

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

Pulqabı tranzaksiyanın məzmununu dekodlaşdırır və onun heşini şəbəkənin müştəri hesabı ilə imzalayır. Sonra tətbiq tranzaksiyanın heşini və `Applied` statusunu göstərir. İmtina halını görmək üçün yeni sessiya başladın və `--action reject` ötürün. Sonrakı işə salmalarda `kagami keys` əmrini ötürün, çünki ona yeni qovluq lazımdır.

İkinci açar hesabın zəncirdənkənar imzalama açarıdır. Pulqabı ondan `sign_raw` sorğuları üçün istifadə edir, tranzaksiyalar üçün isə heç vaxt istifadə etmir, ona görə də tətbiq xam sorğu vasitəsilə tranzaksiya imzası ala bilməz. Bu nümunə xam sorğu göndərmir, lakin nümunə pulqabı bu dəyişəni tələb edir.

### 4. Brauzer səhifəsindən qoşulun {#_4-pair-from-a-browser-page}

Brauzer Connect sessiyasını saxlaya bilər, lakin aktiv köçürməsini qura bilməz: hesab ID-lərinin dekodlaşdırılması üçün nativ host lazımdır. Tranzaksiyanı serverinizdə saxlayın, səhifə isə pulqabına qoşulsun:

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

`networkId` dəyəri `NetworkId` tipindədir, `launchLink` səhifənizdəki keçid elementidir, `prepare` və `submit` isə öz serverinizin iki son nöqtəsini çağırır. `prepare` məzmunu `Uint8Array` kimi qaytarır. Serverdə 1-ci addımdakı `client` obyektindən istifadə edin:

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

`draft.signable.payloadBytes` baytlarını səhifəyə göndərin, qaralamanı isə serverdə saxlayın. `finalizeAndSubmit` hesabı idarə etməyən açarı və məzmuna uyğun gəlməyən imzanı rədd edir.

Həm səhifə, həm də Torii HTTPS ilə işləməli, `torii.cors.enabled = true` olmaqla Torii səhifənin mənbəyini (origin) `torii.cors.allowed_origins` siyahısında göstərməlidir. Mənbə kodunda hazır qoşulma düyməsi və dialoqu da var: [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Pulqabı reallaşdırmasında Rust kadr tiplərindən istifadə edin {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust protokol interfeysi imzanı yalnız pulqabı sorğudakı tranzaksiyanı dekodlaşdırdıqdan, onun dəqiq niyyətini göstərdikdən, siyasəti tətbiq etdikdən və təsdiqlənmiş hesab açarı ilə imzaladıqdan sonra möhürləyə bilər. Bu köməkçi həmin yoxlanmış imzanı qəbul edir; özü imza uydurmur:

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

`connect_app` və `connect_wallet` nümunələri hər tərəf üçün kadrların tam ardıcıllığını göstərir. Onlar protokol təfərrüatlarını ekrana çıxarır və istifadəçidən soruşmur, ona görə də onlardan kadrları öyrənmək və lokal sınaq üçün istifadə edin, ictimai şəbəkə üçün pulqabı kimi isə heç vaxt istifadə etməyin.

## Yoxlama {#verify}

Tranzaksiyanı göstərilən heş ilə tapın, sonra təyinat hesabının balansını oxuyun:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Yoxlama yalnız tətbiq göndərilmiş heş üçün `Applied` bildirdikdə və təyinat balansına köçürmə daxil olduqda uğurludur. Pulqabının razılığı və ya HTTP qəbulu təkbaşına reyestrdə yekunluq demək deyil.

## Problemlərin həlli {#troubleshooting}

- Sessiya yaradılarkən `404` və ya `503` bu qovşağın Connect sessiyalarını ötürmədiyini bildirir. `connect.enabled = true` olan qovşaqdan istifadə edin; tətbiq və ya idarəetmə tokenlərini pulqabına özünüz çatdırmayın.
- `Connect WebSocket requires wss://` Torii-nin şifrələnməmiş HTTP ilə işlədiyini bildirir. `allowInsecure` seçimini yalnız lokal şəbəkə üçün təyin edin.
- Razılığın rədd edilməsi istifadəçinin qərarıdır. Təkrar razılıq sorğuları açmaq əvəzinə bunu yekun qərar hesab edin.
- `approval_account_mismatch` pulqabının imzalama açarının göstərdiyi hesabı idarə etmədiyini bildirir. Sessiyanı bağlayın və imza istəməyin.
- İmzalanmış niyyətdə ödəniş limitinin çatışmadığını və ya hesablanmış komissiyanın imzalanmış maksimumu aşdığını bildirən komissiya xətası `chargeLimits` dəyərinin çox kiçik olduğunu və ya başqa aktivi göstərdiyini bildirir. Yeni tranzaksiya qurun; köhnə imza yeni limitləri əhatə etmir.
- `submissionState` dəyəri `unknown` və ya `submitted` olan `NexusAppError` Torii-nin artıq qəbul etdiyi tranzaksiyaya aid ola bilər. Yenidən başlamazdan əvvəl `signedTransactionHashHex` dəyərini axtarın.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə SORA Nexus tətbiq müştərisi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Bərkidilmiş kommitdə brauzer Connect reallaşdırması](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Bərkidilmiş kommitdə brauzer Connect testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Bərkidilmiş kommitdə Rust tətbiq kadrı nümunəsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Bərkidilmiş kommitdə Rust pulqabı kadrı nümunəsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Bərkidilmiş kommitdə hesabın imzalama açarları](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus xidmətləri](/az/blockchain/sora-nexus-services.md)
- [Əvəzolunan aktivlər](./fungible-assets.md)
- [Tranzaksiyaların göndərilməsi və yoxlanması](./submit-and-verify-transactions.md)
