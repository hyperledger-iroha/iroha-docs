---
translation_locale: fr
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect : approuver un transfert d’actifs {#wallet-connect-approve-an-asset-transfer}

## Résultat {#outcome}

Iroha Connect permet à une application de demander une signature à un portefeuille sans jamais détenir la clé de ce portefeuille. Ouvrez une session Connect depuis Node.js, appairez un portefeuille, demandez-lui de signer un transfert de XOR, soumettez la transaction signée et attendez la finalité Applied. Répartissez ensuite la même procédure entre une page de navigateur et son serveur.

L’application et le portefeuille échangent, par l’intermédiaire de Torii, des trames chiffrées de bout en bout. Torii relaie les trames et ne peut lire ni la transaction ni la signature.

<FlowScene name="walletConnect">

1. L’application ouvre une session sur Torii et affiche un lien ou un code QR.
2. Le portefeuille ouvre le lien et rejoint la session.
3. L’application envoie la transaction dans un message chiffré.
4. Le portefeuille affiche la transaction, et l’utilisateur l’approuve. La clé ne quitte jamais le portefeuille.
5. La signature revient à l’application.
6. L’application vérifie la signature et soumet la transaction.

</FlowScene>

## Prérequis {#prerequisites}

- Un réseau local généré avec [Lancer Iroha](/fr/get-started/launch-iroha.md), son `./localnet/client.toml` et Torii à l’adresse `http://127.0.0.1:8080`. Connect est activé par défaut (`connect.enabled`).
- Node.js 24 et un paquet `@iroha/iroha-js` compilé localement avec son module hôte natif. Suivez la [compilation du SDK JavaScript à partir des sources](/fr/guide/tutorials/javascript.md#build-from-source).
- La copie de travail des sources d’Iroha et une chaîne d’outils Rust, pour exécuter le portefeuille d’exemple.
- Les binaires `iroha` et `kagami`.

## Étapes {#steps}

### 1. Écrire l’application {#_1-write-the-application}

`NexusAppClient` gère la session, la transaction et la soumission. Enregistrez ce code sous `wallet-transfer.mjs` :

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

`awaitApproval` vérifie que la clé qui a signé l’approbation contrôle le compte approuvé. `transferWithWallet` construit la transaction, l’envoie au portefeuille, vérifie la signature renvoyée, soumet et attend `Applied`.

`chargeLimits` est le montant maximal que le portefeuille accepte de payer. Cette limite fait partie de la transaction signée. Iroha ne débite que le montant réellement dû et rejette la transaction lorsque ce montant dépasse la limite.

### 2. Démarrer la session {#_2-start-the-session}

Créez un compte qui reçoit le transfert :

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Définissez les variables et démarrez l’application :

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Le script affiche une URI `iroha://connect` et attend. Une véritable application présente cette URI sous forme de code QR, ou de lien lorsque le portefeuille se trouve sur le même appareil. L’URI contient le jeton de relais du portefeuille ; ne la laissez donc pas apparaître dans les outils d’analyse d’audience, les journaux, les en-têtes de provenance ni les rapports de plantage. Une session inactive expire après cinq minutes.

### 3. Approuver avec le portefeuille d’exemple {#_3-approve-with-the-example-wallet}

Les sources d’Iroha comprennent un petit portefeuille en ligne de commande. Il approuve chaque demande sans poser de question ; ne l’utilisez donc que sur un réseau local.

Dans un second terminal, placez-vous dans la copie de travail des sources d’Iroha. Définissez `LOCALNET` sur le chemin absolu de votre réseau généré et `WALLET_URI` sur l’URI affichée :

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

Le portefeuille décode la charge utile de la transaction et signe son hash avec le compte client du réseau. L’application affiche ensuite le hash de la transaction et `Applied`. Pour voir le cas d’un refus, démarrez une nouvelle session et passez `--action reject`. Ignorez `kagami keys` lors des exécutions suivantes, car cette commande a besoin d’un nouveau répertoire.

La seconde clé est la clé de signature hors chaîne du compte. Un portefeuille l’utilise pour les demandes `sign_raw` et jamais pour les transactions ; une application ne peut donc pas obtenir la signature d’une transaction par une demande brute. Cette recette n’envoie pas de demande brute, mais le portefeuille d’exemple exige cette variable.

### 4. Appairer depuis une page de navigateur {#_4-pair-from-a-browser-page}

Un navigateur peut gérer la session Connect, mais il ne peut pas construire un transfert d’actif : le décodage des ID de compte nécessite le module hôte natif. Gardez la transaction sur votre serveur et laissez la page s’appairer avec le portefeuille :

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

`networkId` est un `NetworkId`, `launchLink` est un élément d’ancre de votre page, et `prepare` et `submit` appellent deux points de terminaison de votre propre serveur. `prepare` renvoie la charge utile sous forme de `Uint8Array`. Sur le serveur, utilisez le `client` de l’étape 1 :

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

Envoyez `draft.signable.payloadBytes` à la page et gardez le brouillon sur le serveur. `finalizeAndSubmit` refuse une clé qui ne contrôle pas le compte et une signature qui ne correspond pas à la charge utile.

La page et Torii doivent tous deux utiliser HTTPS, et Torii doit énumérer l’origine de la page dans `torii.cors.allowed_origins` avec `torii.cors.enabled = true`. L’arborescence des sources contient aussi un bouton et une boîte de dialogue d’appairage prêts à l’emploi, [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Utiliser les types de trame Rust pour créer un portefeuille {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

L’interface de protocole Rust ne peut sceller une signature qu’une fois que le portefeuille a décodé la transaction demandée, affiché son intention exacte, appliqué la politique et signé avec la clé du compte approuvé. Cette fonction utilitaire accepte cette signature validée ; elle n’en fabrique pas :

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

Les exemples `connect_app` et `connect_wallet` montrent la séquence complète des trames de chaque côté. Ils affichent les détails du protocole et ne demandent rien à l’utilisateur ; servez-vous-en pour étudier les trames et tester en local, jamais comme portefeuille pour un réseau public.

## Vérifier {#verify}

Recherchez la transaction à partir du hash affiché, puis lisez le solde de la destination :

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

La vérification ne réussit que lorsque l’application indique `Applied` pour le hash soumis et que le solde de la destination inclut le transfert. L’approbation du portefeuille ou l’acceptation HTTP ne constituent pas à elles seules la finalité sur le registre.

## Dépannage {#troubleshooting}

- `404` ou `503` à la création de la session signifie que ce nœud ne relaie pas les sessions Connect. Utilisez un nœud avec `connect.enabled = true` ; ne transmettez pas vous-même au portefeuille les jetons de l’application ou de gestion.
- `Connect WebSocket requires wss://` signifie que Torii utilise HTTP non chiffré. Ne définissez `allowInsecure` que pour un réseau local.
- Un refus d’approbation est la décision de l’utilisateur. Considérez-le comme définitif au lieu d’afficher des demandes d’approbation répétées.
- `approval_account_mismatch` signifie que la clé de signature du portefeuille ne contrôle pas le compte qu’il a indiqué. Fermez la session et ne demandez pas de signature.
- Une erreur de frais selon laquelle il manque une limite de prélèvement à l’intention signée, ou selon laquelle les frais calculés dépassent le maximum signé, signifie que `chargeLimits` est trop bas ou désigne un autre actif. Construisez une nouvelle transaction ; l’ancienne signature ne couvre pas les nouvelles limites.
- Une `NexusAppError` dont `submissionState` vaut `unknown` ou `submitted` peut concerner une transaction que Torii a déjà acceptée. Recherchez `signedTransactionHashHex` avant de recommencer.

## Sources et documentation connexe {#source-and-related-docs}

- [Client d’application SORA Nexus au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Implémentation de Connect pour navigateur au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Tests de Connect pour navigateur au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Exemple Rust de trames côté application au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Exemple Rust de trames côté portefeuille au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Clés de signature de compte au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [Services SORA Nexus](/fr/blockchain/sora-nexus-services.md)
- [Actifs fongibles](./fungible-assets.md)
- [Soumettre et vérifier des transactions](./submit-and-verify-transactions.md)
