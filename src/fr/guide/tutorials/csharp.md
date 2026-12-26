---
translation_locale: fr
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# et .NET {#c-and-net}

[Exécuter le transfert](/fr/guide/tutorials/index.md#run-the-transfer)

Le SDK C# connecte les applications .NET à Torii. Utilisez-le pour lire l’état du registre, construire et signer des transactions, attendre la finalité et suivre les événements en continu. Le code source se trouve dans le répertoire `csharp/` du dépôt Iroha.

Il cible .NET 10 et ne signe qu’avec des clés Ed25519. Pour un compte doté d’un autre type de clé, utilisez le SDK [Rust](/fr/guide/tutorials/rust.md) ou [JavaScript](/fr/guide/tutorials/javascript.md).

## Installer {#install}

Vous avez besoin du SDK .NET 10. `csharp/global.json` épingle la version avec laquelle le dépôt est compilé. Clonez le dépôt à la même révision que votre nœud, puis compilez le SDK :

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Référencez le projet depuis votre application :

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Bibliothèque native {#native-library}

Le SDK encode et signe les transactions ordinaires en code managé. Certaines fonctionnalités appellent plutôt la bibliothèque native `connect_norito_bridge` :

- la création d’un ID de compte à partir d’une clé publique
- l’encodage des noms, comme les noms de domaine et les clés de métadonnées
- les fonctions de confidentialité, les notes confidentielles et les preuves Kaigi

Compilez la bibliothèque avec la chaîne d’outils Rust épinglée, depuis la racine du dépôt :

```bash
cargo build --locked --release -p connect_norito_bridge
```

Copiez-la ensuite de `target/release` à côté des assemblys de votre application, ou ajoutez ce répertoire au chemin de recherche des bibliothèques du système :

| Système | Fichier |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

La bibliothèque doit provenir de la même révision des sources que le SDK. Sans elle, les fonctionnalités ci-dessus échouent avec une erreur qui nomme la bibliothèque manquante.

## Se connecter {#connect}

Les exemples lisent les variables d’environnement définies dans [Préparer un réseau local](/fr/guide/tutorials/index.md#prepare-a-local-network).

```csharp
using Hyperledger.Iroha;
using Hyperledger.Iroha.Crypto;
using Hyperledger.Iroha.Http;
using Hyperledger.Iroha.Query;
using Hyperledger.Iroha.Torii;
using Hyperledger.Iroha.Transactions;

static string Env(string name) =>
    Environment.GetEnvironmentVariable(name)
    ?? throw new InvalidOperationException($"Set {name}.");

var networkId = NetworkId.Parse(Env("IROHA_NETWORK_ID"));
var seed = Convert.FromHexString(Env("IROHA_PRIVATE_KEY_HEX"));

using var keyPair = Ed25519KeyPair.FromSeed(seed);
var accountId = keyPair.ToAccountAddress().ToI105();

using var credentials = new CanonicalRequestCredentials(accountId, seed);
using var client = new IrohaClient(
    new Uri(Env("IROHA_TORII_URL")),
    new ToriiClientOptions
    {
        NetworkId = networkId,
        CanonicalRequestCredentials = credentials,
    });
```

`client.Torii` regroupe les appels HTTP. `client.Ledger` construit, signe et soumet les transactions. Les identifiants d’accès servent à signer les requêtes qui exigent la signature d’un compte, comme un devis de frais.

`ToI105()` écrit l’ID de compte avec le préfixe d’adresse par défaut, 753. Pour le réseau de test Taira, appelez `ToI105(AccountAddress.TestChainDiscriminant)`, qui utilise le préfixe 369. `AccountAddress` se trouve dans l’espace de noms `Hyperledger.Iroha.Address`.

Pour créer une nouvelle clé, appelez `Ed25519KeyPair.Generate()` et enregistrez le résultat de `ExportPrivateKeySeed()` dans un magasin de secrets. Libérez la paire de clés avec Dispose lorsque vous avez terminé ; cela efface sa copie de la graine.

## Lire {#read}

```csharp
var capabilities = await client.Torii.GetNodeCapabilitiesAsync();
Console.WriteLine(
    $"ABI {capabilities.AbiVersion}, data model {capabilities.DataModelVersion}");

await foreach (var balance in client.Torii
    .AccountAssets(accountId)
    .EnumerateAsync(new ListQuery { Limit = 100 }))
{
    Console.WriteLine($"{balance.Asset} {balance.Quantity}");
}
```

`EnumerateAsync` demande la page suivante lorsque la boucle l’atteint. Utilisez `GetPageAsync` pour lire vous-même une page ; cette méthode renvoie `Items`, `NextCursor` et `Total`. Le même type de requête fonctionne pour toutes les collections :

| Propriété ou méthode | Lignes |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | objets enregistrés |
| `AccountAssets(id)`, `AssetHolders(id)` | soldes d’un compte ou d’un actif |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | historique inscrit au registre, du plus récent au plus ancien |
| `AccountPermissions(id)` | permissions d’un compte |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | accords financiers |
| `ContractActivity`, `ContractEvents` | appels et événements de contrat |

Un filtre se construit à partir d’un nom de champ :

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Utilisez `client.Torii.GetHealthAsync()` pour une vérification qui n’exige pas d’identifiants d’accès.

## Soumettre et confirmer {#submit-and-confirm}

```csharp
var transaction = client.Ledger
    .BuildTransaction(
        networkId,
        accountId,
        FeePaymentIntent.Authority(Array.Empty<FeeChargeLimit>()))
    .TransferAsset(Env("IROHA_ASSET_DEFINITION"), "1", Env("IROHA_RECIPIENT"));

var signed = await client.Ledger.QuoteAndSignAsync(transaction, seed);
var hash = signed.Transaction.TransactionHashHex;
Console.WriteLine($"Submitting {hash}");

var status = await client.Ledger.SubmitAndWaitAsync(
    signed.Transaction,
    new PipelineSubmitOptions { Timeout = TimeSpan.FromSeconds(60) });
Console.WriteLine($"Applied in block {status.BlockHeight}");
```

`FeePaymentIntent.Authority` indique que le compte signataire paie les frais. Les limites vides forment un brouillon. `QuoteAndSignAsync` demande à Torii les frais exacts de cette charge utile, y place les limites renvoyées, puis signe. Le réseau ne prélève jamais plus que les limites signées.

`SubmitAndWaitAsync` interroge le nœud jusqu’à ce que la transaction soit `Applied`. Par défaut, la méthode l’interroge une fois par seconde pendant 30 secondes. Enregistrez le hash avant de soumettre, afin de pouvoir vérifier le résultat après une expiration du délai :

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` exécute les trois étapes en un seul appel. Une transaction expire 100 secondes après sa création, sauf si vous appelez `SetTimeToLiveMilliseconds`.

Le constructeur de transactions possède des méthodes typées pour ces actions :

- transférer un actif, un domaine, une définition d’actif ou un NFT
- émettre et détruire un actif
- définir et supprimer des métadonnées sur les comptes, les domaines, les définitions d’actif, les actifs, les NFT et les déclencheurs
- exécuter un déclencheur et modifier son nombre de répétitions
- appeler un contrat intelligent, avec `AddContractCall`
- annuler un verrou d’actif, modifier un vote de gouvernance simple et gérer les ordres de réplication SoraFS

Il n’a pas de méthode typée pour enregistrer un domaine, un compte ou une définition d’actif. Utilisez pour cela la [CLI](/fr/get-started/operate-iroha-via-cli.md) ou un autre SDK.

## Suivre les événements en continu {#stream-events}

::: warning
Le flux est uniquement en direct. Il ne rejoue pas les événements survenus avant son ouverture ; ouvrez-le donc avant de soumettre, et lisez le statut ou l’historique des transactions après une reconnexion. Un événement vous indique ce qu’un seul nœud a vu ; utilisez `SubmitAndWaitAsync` pour déterminer si un paiement a réussi.
:::

```csharp
using var stop = new CancellationTokenSource(TimeSpan.FromMinutes(1));

var filter = Filter.Field("tx_hash").Eq(hash)
    & Filter.Field("tx_status").In("Approved", "Rejected");

await foreach (var item in client.Torii.StreamPipelineEventsAsync(filter, stop.Token))
{
    if (item is ToriiTransactionEvent update)
    {
        Console.WriteLine($"{update.Hash} {update.Status} {update.RejectionCode}");
        break;
    }
}
```

`StreamEventsAsync` renvoie tous les types d’événements, et `StreamProofEventsAsync` renvoie les événements de vérification de preuve.

## Gérer les erreurs {#handle-errors}

| Exception | Signification |
| --- | --- |
| `ToriiApiException` | Torii a rejeté la requête. Lire `StatusCode`, `Code`, `Message` et `RejectCode`. |
| `ListQueryException`, `FilterSyntaxException` | La requête est invalide. Le SDK ne l’a pas envoyée. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | Le SDK et le nœud proviennent de révisions différentes. |
| `ToriiStreamException` | Le flux d’événements s’est terminé par une erreur. |
| `InvalidOperationException` levée par une attente | La transaction s’est terminée avec le statut `Rejected` ou `Expired`. |
| `TimeoutException` levée par une attente | Le résultat est inconnu. Vérifier le hash ; ne pas envoyer de nouvelle transaction. |

## Exécuter l’exemple {#run-the-sample}

Le dépôt contient un exemple d’application console. Il lit des données du nœud, puis obtient un devis pour un transfert et le signe, mais ne le soumet pas :

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` montre comment encaisser des notes confidentielles.

## Autres fonctionnalités {#other-features}

Le SDK couvre aussi les frais sponsorisés, les propositions multisignatures, les appels et les vues de contrat, les collections et les flux de l’explorateur, les alias, le faucet du réseau de test, le VPN Sora, la réputation SoraFS et le transfert optique par code QR.

La prise en charge de [Kaigi](/fr/guide/tutorials/kaigi.md) se limite aux enregistrements d’appel, aux dépôts et aux réclamations d’utilisation. Le SDK C# ne chiffre pas et ne déchiffre pas l’audio ni la vidéo des appels.

Consultez le [README du SDK C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) pour l’API de chaque module.
