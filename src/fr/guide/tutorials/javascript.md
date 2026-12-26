---
translation_locale: fr
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript et TypeScript {#javascript-and-typescript}

[Exécuter le transfert](/fr/guide/tutorials/index.md#run-the-transfer)

Le SDK JavaScript actuel est le paquet `@iroha/iroha-js` de l’arborescence des sources d’Iroha. Utilisez-le depuis Node.js pour lire l’état du registre, construire et signer des transactions, attendre la finalité, suivre les événements en continu et compiler des contrats Kotodama. Les applications de navigateur utilisent un ensemble plus restreint de ses modules pour lire des données depuis Torii et connecter un portefeuille.

## Compiler à partir des sources {#build-from-source}

Le paquet n’est pas disponible actuellement dans le registre npm public. Compilez-le à partir de la même révision épinglée des sources d’Iroha que le nœud que vous ciblez :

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

Vous avez besoin de Node.js 24 et de Rust 1.99.1, installé avec `rustup`. La compilation native s’arrête si l’une de ces variables est absente. Ne définissez ni `RUSTC_BOOTSTRAP` ni aucune variable `CARGO_PROFILE_*`.

La compilation native exécute `cargo build -p iroha_js_host` et enregistre la somme de contrôle propre à la plateforme, utilisée au démarrage du SDK. La compilation depuis les sources place ce module natif vérifié dans `native/`. Ne définissez `IROHA_JS_NATIVE_DIR` que pour fournir volontairement un module natif compilé séparément et dont la somme de contrôle est vérifiée. Le paquet est uniquement ESM ; depuis CommonJS, utilisez l’`import()` dynamique.

Ajoutez par son chemin le paquet compilé à votre application :

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Démarrage rapide {#quickstart}

Les exemples lisent les variables d’environnement définies dans [Préparer un réseau local](/fr/guide/tutorials/index.md#prepare-a-local-network).

### Se connecter {#connect}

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

`chainDiscriminant` est le préfixe d’adresse du réseau : 753 par défaut et 369 sur Taira. Omettez `allowInsecure` lorsque le point de terminaison utilise HTTPS. Sans cette option, le client refuse d’envoyer des identifiants d’accès ou des requêtes signées en HTTP non chiffré.

`generateKeyPair()` crée une nouvelle clé ML-DSA-65. Passez `{ algorithm: "ed25519" }` pour obtenir une clé Ed25519.

### Lire {#read}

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

`list` lit une page et renvoie `items`, `nextCursor` et `total`. `iterate` suit le curseur pour vous. Les quantités sont des chaînes décimales ; ne les convertissez pas en nombres JavaScript.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` et `accountPermissions(id)` fonctionnent de la même manière.

### Soumettre et confirmer {#submit-and-confirm}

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

`feePayment` indique que le compte signataire paie les frais. La liste vide est un brouillon. `quoteAndSignTransaction` demande à Torii les frais exacts de cette charge utile, y place les limites renvoyées, puis signe. Le réseau ne prélève jamais plus que les limites signées.

`privateKeyAlgorithm` vaut Ed25519 par défaut ; indiquez donc l’algorithme de votre clé. `canonicalAuth` signe la demande de devis et n’accepte qu’une clé Ed25519.

`submitTransactionAndWait` se résout lorsque la transaction est `Applied`. Pour interroger le nœud séparément, appelez `submitTransaction`, puis `waitForTransactionStatus(hash)`.

### Suivre les événements en continu {#stream-events}

::: warning
Le flux est uniquement en direct et ne rejoue pas les événements passés. Ouvrez-le avant de soumettre, et lisez le statut de la transaction après une reconnexion.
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

### Gérer les erreurs {#handle-errors}

| Erreur | Signification |
| --- | --- |
| `ToriiHttpError` | Torii a rejeté la requête. Lire `status`, `envelopeCode`, `errorMessage` et `rejectCode`. |
| `ListQueryError`, `FilterSyntaxError` | La requête est invalide. Le SDK ne l’a pas envoyée. |
| `TransactionStatusError` | La transaction s’est terminée avec le statut `Rejected` ou `Expired`. |
| `TransactionTimeoutError` | Le résultat est inconnu. Vérifier `hashHex` ; ne pas envoyer de nouvelle transaction. |

## Essayer Taira en lecture seule {#try-taira-read-only}

Utilisez le `fetch` intégré à Node.js 24 pour sonder Taira avant d’ajouter la signature et le code de transaction Norito :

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

Enregistrez-le sous le nom `taira-readonly.mjs`, puis exécutez-le :

```bash
node taira-readonly.mjs
```

Ne passez aux appels signés du SDK qu’une fois que ces vérifications en lecture seule fonctionnent. Le Taira public peut renvoyer temporairement une erreur de file d’attente saturée ou de passerelle ; gardez donc facultatifs dans la CI les tests sur un réseau réel.

Imports de sous-chemins utiles :

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Applications de navigateur {#browser-applications}

Pour initialiser Connect uniquement dans le navigateur, utilisez `@iroha/iroha-js/connect-browser` au lieu d’importer l’interface `ToriiClient`, conçue d’abord pour Node. Pour les lectures et les flux d’événements, utilisez `ToriiBrowserClient` de `@iroha/iroha-js/torii-browser`.

La construction de comptes, le décodage de comptes bruts, l’analyse des adresses I105 et l’admission de contrôleurs à clé publique ou multisignature exigent la liaison Rust native vérifiée. Les exports pour navigateur conservent les mêmes noms publics et les mêmes types TypeScript, mais chaque point d’entrée qui admet un compte lève une erreur d’indisponibilité du module natif avant de lire son entrée. Une adresse de structure correcte ne suffit pas pour être admise. Utilisez un environnement Node.js doté du module natif vérifié pour construire des transactions qui dépendent d’un compte, finaliser une signature externe, admettre un compte dans Connect et effectuer un déploiement. Le transport dans le navigateur, le hachage d’artefacts et l’amorçage de Connect restent disponibles tant qu’ils n’admettent pas de compte.

Le paquet distinct `@iroha/connect-widget`, dans `javascript/iroha_connect_widget`, ajoute un bouton de portefeuille sous forme de composant web :

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Il émet `iroha-connect-approved`, avec le compte du portefeuille dans `event.detail.accountId`, et `iroha-connect-disconnected`. Le nœud Torii doit autoriser l’origine de votre page : définissez `torii.cors.enabled = true` et ajoutez l’origine à `torii.cors.allowed_origins`. Voir [Connecter un portefeuille](/fr/cookbook/wallet-connect.md) pour la procédure complète.

## Séquestre natif {#native-escrow}

Les applications JavaScript et TypeScript peuvent utiliser le séquestre de place de marché au moyen de contrats Kotodama. Compilez les appels d’hôte du séquestre avec `@iroha/iroha-js/kotodama-compiler`. Voir [Séquestre natif d’actifs](/fr/blockchain/escrow.md#javascript-and-typescript-kotodama) pour l’exemple d’appel d’hôte du séquestre.

Le séquestre conditionnel dispose de constructeurs d’instructions directs : `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` et `buildExpireConditionalEscrowInstruction`. Utilisez `buildCancelAssetLockInstruction` pour annuler un verrou d’actif.

## Couverture actuelle {#current-coverage}

Le SDK se concentre sur :

- utilitaires Torii pour HTTP, les événements envoyés par le serveur et WebSocket
- les constructeurs de transactions et d’instructions Norito
- la compilation Kotodama, y compris les appels d’hôte intégrés pour le séquestre
- signature et génération de clés avec ML-DSA-65 (par défaut), Ed25519 et d’autres algorithmes
- les fonctions utilitaires de pagination et de nouvelle tentative
- les fonctions utilitaires d’amorçage de Connect dans le navigateur
- appels Kaigi privés ; voir [Autorisation Kaigi](/fr/guide/tutorials/kaigi.md)
- lectures des éléments de preuve pour le portefeuille Kagemusha : charger les enregistrements d’émission, de finalité et d’époque

## Références du dépôt en amont {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
