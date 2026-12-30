---
translation_locale: fr
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama Paquets {#musubi-kotodama-packages}

Musubi est le gestionnaire de paquets de première version pour les paquets de sources Kotodama. Il résout un graphe exact de dépendances sur la chaîne, authentifie les archives de sources SoraFS, compile et teste l'espace de travail sélectionné, construit des archives CAR canoniques et publie des versions immuables via Iroha. Il déploie aussi les cibles de contrat, les active et appelle leurs points d'entrée. Consultez la [visite guidée du langage Kotodama](/fr/guide/tutorials/kotodama.md) pour le langage lui-même.

Utilisez Musubi lorsque vous devez :

- créer, tester, déployer et appeler un projet de contrat Kotodama
- générer des clients TypeScript, Swift ou Kotlin typés pour un contrat compilé
- publier des bibliothèques Kotodama réutilisables
- épingler un graphe transitif exact dans `Musubi.lock`
- reconstruire la source de dépendance à partir des engagements archivés finalisés SoraFS
- construire et tester un package ou un espace de travail multi-package
- inspecter, publier, retirer, maintenir ou créer des alias pour des paquets via le registre en chaîne

## Noms de paquet {#package-names}

Les sélecteurs de paquet canoniques utilisent :

```text
namespace/package
```

Les identifiants de version exacts ajoutent une version :

```text
namespace/package@version
```

Il n'y a pas de `@` initial avant un espace de noms. Un espace de noms est soit une racine d'espace de données telle que `universal`, soit un espace de noms qualifié par domaine tel que `dex.universal`. Le registre de la blockchain lie cet espace de noms structurel à un espace de données principal stable avant qu'un paquet puisse être revendiqué.

## manifeste technique et fichier de verrouillage {#manifest-and-lockfile}

Un package utilise le schéma fermé de première version `Musubi.toml`. Le manifeste technique doit déclarer `manifest-version = 1`, Kotodama édition `"1"`, et IVM ABI version `1` ; il n’existe pas de manifeste technique alternatif ni de mode ABI.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

Les dépendances peuvent utiliser des versions exactes, des exigences avec accent circonflexe ou tilde, des caractères génériques tels que `1.*`, et des ensembles de comparateurs séparés par des virgules tels que `>=1.0.0,<2.0.0`. La clé du tableau des dépendances est l'alias d'importation local-parent ; `package` est toujours le sélecteur de registre canonique.

`Musubi.lock` lie le graphe au `NetworkId` dérivé du genèse exact et à un instantané de registre finalisé. Il enregistre les racines de l'espace de travail sélectionnées et les nœuds de version immuables, y compris la version, la source, l'interface, l'archive, ABI et les engagements exacts des dépendances. Des versions parallèles sont autorisées lorsque le graphe résolu les nécessite.

## Créer un projet de contrat {#create-a-contract-project}

Les exemples de contrat appellent les exécutables `musubi`, `koto` et `iroha` compilés à partir de la même révision d'Iroha. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` exécute le même CLI Musubi depuis n'importe quel répertoire, comme le font les exemples de paquets ci-dessous.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

Le modèle de contrat par défaut crée :

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

Le seiyaku `Counter` possède un compteur entier, un hook d'activation `hajimari`, un point d'entrée `increment` protégé par l'autorisation déclarée `Increment` et une vue publique `current`. Quatre tests couvrent l'activation, les mises à jour réussies, une erreur de contrat nominale et le rejet d'un appelant non autorisé. Leur jeu de test accorde explicitement l'autorisation d'instance et l'autorisation de cycle de vie ; les tests locaux n'ont donc besoin ni de portefeuille, ni de registre, ni de réseau en cours d'exécution.

Utilisez `musubi init .` pour un répertoire existant ; les fichiers sources existants sont conservés. `--name` remplace le nom de paquet déduit du répertoire. Le manifeste généré est :

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Chaque cible de contrat désigne un fichier source `.ko` et produit un artefact. Une cible de test désigne un fichier de test ou un répertoire de fichiers de test. Le module de test du squelette généré sélectionne son contrat avec `koto_test { target: "../contracts/counter.ko" }`, et ses appels transmettent des enregistrements d'arguments typés tels que `arguments: { step: 2 }`.

Les compilations locales utilisent le profil `dev` et écrivent l'artefact, son manifeste et son interface publique sous `target/kotodama/local/counter/dev/`. `--profile NAME` sélectionne un autre répertoire de sortie ; le déploiement et les appels compilent avec `production`. L'espace de noms provisoire `local` est destiné au travail local : `musubi publish` le refuse tant que `[package] namespace` ne désigne pas un espace de noms du registre dans lequel vous êtes autorisé à publier.

## Vérifier, tester et inspecter {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

Dans un espace de travail, `--workspace` sélectionne tous les membres et `-p namespace/package` sélectionne un paquet. `--manifest-path PATH` désigne un manifeste explicite au lieu de la découverte dans les répertoires parents. `--format json` écrit un document versionné ; `--format sarif` s'applique à `check`, `build` et `test` et contient les mêmes diagnostics Kotodama.

Les lints Kotodama émettent des avertissements par défaut. Une table `[lints]` définit un niveau par nom de lint :

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

Un paquet sans table propre utilise celle de la racine de son espace de travail. `musubi check`, `build` et `test` acceptent `--deny-warnings` pour une exécution. `koto explain --list` liste les codes de diagnostic et les lints, et `koto explain K5013` en explique un ; consultez aussi les [diagnostics Kotodama](/fr/reference/kotodama-diagnostics.md).

Pour un éditeur qui prend en charge le protocole de serveur de langage (LSP), lancez :

```bash
musubi lsp --manifest-path Musubi.toml
```

Le serveur utilise les mêmes informations de paquet et de verrouillage que les compilations. Il prend en charge les cibles de contrat et de bibliothèque, les tampons de source et de manifeste non enregistrés, les diagnostics, la navigation et les lentilles de test. Si une source partagée appartient à plusieurs contrats, sélectionnez sa cible sémantique avec `--contract NAME`. Les rechargements ne modifient jamais les dépendances : enregistrez les modifications de dépendances et exécutez `musubi check` avant de recharger l'éditeur.

Les commandes locales `check`, `build` et `test` utilisent par défaut le discriminant de chaîne d'adresse de compte `753`. Une liaison réseau de l'espace de travail, un profil intégré tel que `--network taira`, une configuration client fournie avec `--config` ou un `--chain-discriminant` explicite peuvent sélectionner une autre valeur. `--zk` active la surface ZK de Kotodama pour les contrats et tests sélectionnés ; le serveur d'éditeur accepte la même option.

## Générer des clients typés {#generate-typed-clients}

Générer un client à partir de l'artefact complet après `musubi build`:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

Utilisez chaque fichier avec le SDK Iroha correspondant. La génération vérifie l'artefact et lit ses schémas d'arguments et de retour authentifiés ; un manifeste isolé n'est pas accepté. Les types nominaux de paquets différents restent distincts. Chaque constructeur généré contient le hachage de code exact, le point d'entrée et les schémas, et renvoie un type de requête distinct de vue, d'appel, d'activation (`hajimari`) ou de mise à niveau (`kaizen`) avec un décodeur de résultat vérifié.

Les constructeurs ne signent pas, ne choisissent pas les frais et ne sélectionnent pas d'adresse de déploiement. Choisissez l'opération SDK correspondante et vérifiez que le hachage du code actif de la cible correspond au client généré. Les valeurs Kotodama `int`, décimales et de quantité utilisent les types numériques sans perte des SDKs ; ne les convertissez pas en nombres à virgule flottante. Le transport JSON TypeScript n'accepte `DataSpaceId` que dans la plage des entiers sûrs de JavaScript, tandis que Swift et Kotlin préservent toute la plage non signée sur 64 bits.

Un contrat dont les points d'entrée publics peuvent atteindre `crypto::private_input` nécessite un prouveur ou un hôte de test local qui fournit des témoins privés bruts. Les compilations signalent `W_PROVER_PRIVATE_INPUT` avec les points d'entrée concernés, et Musubi refuse de déployer l'artefact, car les hôtes de consensus de production ne peuvent pas fournir ces témoins. `--zk` seul ne déclenche pas cela. Générez les preuves en dehors de l'hôte de consensus et déployez un contrat qui vérifie des preuves publiques. Pour les échéances déterministes, les graines d'époque publiques et un exemple complet d'engagement, consultez [Déterminisme et aléa](/fr/guide/tutorials/randomness.md).

## Réutiliser des bibliothèques de sources {#reuse-source-libraries}

Créez une bibliothèque à côté du projet de contrat, avec une interface publique explicite :

```bash
cd ..
musubi new arithmetic --template library --export twice
```

Le manifeste de la bibliothèque contient:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

Remplacez la fonction TODO générée dans `arithmetic/src/lib.ko` :

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

Une bibliothèque est un `module`. Elle peut exporter des fonctions, des constantes, des structures, des énumérations et des énumérations d'erreurs ; les autres déclarations restent privées. Les identités de module et de paquet font partie de l'identité de type nominale. L'état persistant et les hooks de cycle de vie appartiennent à une cible de contrat `seiyaku`.

Revenez au projet de contrat et ajoutez la dépendance locale :

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

Les dépendances par chemin doivent rester sous une seule racine d'espace de travail. Pour deux paquets frères autonomes, `--create-workspace` écrit un `Musubi.toml` parent qui les liste tous deux comme membres. Il refuse les paquets qui possèdent déjà des liaisons réseau, des journaux de déploiement ou d'appel, ou un état de publication, et il liste tout `Musubi.lock` de membre que l'espace de travail ne lit plus afin que vous puissiez le supprimer. Si un espace de travail existe déjà, listez les deux paquets dans ses `members` et omettez `--create-workspace`.

L'alias de dépendance rend les noms exportés disponibles pour le contrat ; son code source peut donc appeler `arithmetic::twice(3)`. Un appel à un nom non exporté est rejeté. Les dépendances de registre utilisent un sélecteur de paquet canonique et une exigence de version, comme dans [Flux de travail local](#local-workflow).

Une importation d'interface compilée, `import seiyaku "./interfaces/pool.to" as Pool;`, lit l'artefact `.to` complet depuis le paquet importateur. Musubi inclut exactement ces octets dans l'inventaire des sources et l'engagement du paquet ; un manifeste JSON isolé ne remplace pas l'artefact. La [visite guidée du langage](/fr/guide/tutorials/kotodama.md#typed-contract-calls-and-events) montre des appels typés via des interfaces importées.

## Lier un réseau et déployer {#bind-a-network-and-deploy}

Utilisez un compte approvisionné dont la configuration client se trouve en dehors du projet, ainsi qu'un alias qu'il est autorisé à gérer. L'exécuteur exige `CanManageAccountAlias` pour l'alias exact ou sa portée parente, comme décrit dans [Créer et déployer un contrat intelligent](/fr/cookbook/smart-contracts.md#prerequisites). Liez le réseau et l'alias de la cible de contrat :

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

Remplacez `counter::your-domain.universal` par un alias dans un domaine que vous possédez (`name::domain.dataspace`). La liaison enregistre l'identité du réseau, le profil d'adresse, le payeur des frais, la référence de configuration client et l'alias cible, et devient la valeur par défaut de l'espace de travail. Les espaces de noms de paquets et les alias de déploiement sont choisis indépendamment.

Le déploiement recompile la source verrouillée, conserve un plan de transaction signé récupérable et affiche un reçu avec l'adresse du contrat après avoir vérifié l'artefact stocké et l'alias. Comme le squelette déclare `hajimari`, la nouvelle instance rejette tout autre appel et toute autre vue jusqu'à l'activation, et la sortie du déploiement affiche une commande d'activation à laquelle vous ajoutez les options de plafond de frais présentées ci-dessous.

Avant d'appeler `increment`, accordez à l'appelant l'autorisation `Increment` limitée à l'instance. Enregistrez ce JSON sous le nom `increment-permission.json`, en remplaçant l'adresse par celle du reçu de déploiement :

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

Gardez l'objet `payload` imbriqué compact, comme indiqué ; le CLI rejette une charge utile d'autorisation qui n'est pas sous forme JSON canonique.

Le compte propriétaire actuel de l'instance ou un compte qui détient déjà cette autorisation exacte peut l'accorder ; la propriété par le Parlement ne confère aucun pouvoir d'octroi. Utilisez la configuration client de ce concédant et l'identifiant de compte canonique de l'appelant :

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

Activez ensuite le contrat et utilisez-le :

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

Les arguments JSON `int` sont des chaînes décimales canoniques ; `step` vaut donc `"1"`. `--args-file PATH` lit le même objet d'arguments nommés depuis un fichier. Lorsque l'appelant configuré ne la détient pas encore, l'appel d'activation prépare d'abord l'auto-octroi exact de `CanInvokeContractEntrypoint` pour `hajimari` ; le flux d'appel n'accorde jamais `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` déploie et active en une seule commande. Pour ce squelette, l'octroi de `Increment` peut suivre l'activation.

Les appels mutables nécessitent une autorisation de frais agrégée finie. La liaison réseau ci-dessus enregistre un payeur des frais mais aucun maximum de frais ; passez donc les options de plafond de frais : définissez `FEE_ASSET` sur l'identifiant de la définition d'actif facturée et `MAX_FEE` sur un plafond agrégé positif couvrant l'appel et tout auto-octroi de cycle de vie. `musubi call` simule sur l'état actuel avant de signer et dérive la limite de gaz du gaz simulé, avec une marge ; `--gas-limit` la définit explicitement. Un appel qui accorde d'abord sa propre autorisation de cycle de vie ne peut pas être simulé au préalable et utilise 1 500 000 unités de gaz, sauf si `--gas-limit` est fourni.

Les autorisations de l'appelant et les autorisations d'effet propres au contrat sont distinctes. Accorder à un appelant une autorisation déclarée ne permet pas au compte du contrat d'effectuer des opérations sur le registre ; ces effets nécessitent des autorisations détenues par le contrat lui-même.

`--prepare` conserve un plan de déploiement ou d'appel sans le soumettre et affiche son journal. `musubi deploy --resume JOURNAL` ou `musubi call --resume JOURNAL` récupère exactement ces transactions signées sans les recompiler ni les signer de nouveau.

## Configurer Taira SoraFS Récupération {#configure-taira-sorafs-fetching}

Taira est le testnet public pour ce flux de travail. Commencez à partir d'une configuration client Taira avec la chaîne enregistrée et l'identité réseau dérivée du genesis actuelle épinglée, puis ajoutez les liaisons de récupération authentifiées spécifiques au fournisseur ci-dessous. Une réinitialisation Taira peut modifier le `NetworkId` ; actualisez-le à partir du profil de déploiement signé au lieu de l'inférer à partir de la chaîne stable UUID. Le matériel de signature du compte et les clés de l'opérateur fournisseur doivent rester dans des fichiers d'exécution logiciels accessibles uniquement au propriétaire.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Découvrez les fournisseurs admis de Taira à partir de la racine du testnet public :

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Le catalogue fournit les identités des fournisseurs et les points de terminaison annoncés. Obtenez auprès du fournisseur choisi l’autorisation d’opérateur correspondante. L’environnement d’exécution utilise cette clé pour demander des jetons de flux limités ; ces jetons ne sont ni des arguments de CLI ni le contenu du fichier de verrouillage.

N'utilisez pas un Taira pin de validateur URL comme `url`. Les validateurs enregistrés ont le stockage intégré SoraFS désactivé. Leurs points de terminaison `https://taira-validator-{1,2,3,4}.sora.org` acceptent l'enregistrement de pin, tandis que les lectures d'archive utilisent l'origine HTTPS du fournisseur admis sélectionné.

## Flux de travail local {#local-workflow}

À partir de la racine de l'espace de travail amont Iroha, créez ou entrez dans le répertoire du paquet et exécutez Musubi via Cargo :

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` résout le graphe du registre finalisé, met à jour `Musubi.lock` lorsque cela est autorisé, et remplit le cache local immuable à partir des emplacements authentifiés SoraFS. `check`, `build`, `test` et `package` effectuent les mêmes vérifications du graphe et du cache avant leur propre travail.

Utilisez `--locked` pour rejeter toute modification du fichier de verrouillage. Utilisez `--offline` uniquement lorsque l'index du registre et chaque archive requise sont déjà en cache. `--frozen` combine ces deux contraintes. Un échec de cache hors ligne se produit ; Musubi n'écrit jamais un fichier de verrouillage non résolu.

Les sources de dépendance sont liées en réécrivant les appels qualifiés tels que `math::add()` en noms internes Kotodama déterministes. Un appel de dépendance à un nom non exporté est rejeté. Les bibliothèques importées n'exposent que leurs exportations déclarées ; les cibles locales `[[contract]]` et `[[test]]` restent des cibles de paquet explicites.

## Vérification et réparation du cache {#cache-verification-and-repair}

Les commandes de cache public fonctionnent sur des archives immuables, engagées dans le registre :

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` met en quarantaine les descendants de confiance corrompus et récupère à nouveau les archives exactes lorsque les preuves du fournisseur finalisé le permettent. L'élagage est délibérément en échec fermé pour les mutations actives non vides ; utilisez `--dry-run` pour inspecter les candidats classifiés.

## Emballage et publication {#packaging-and-publishing}

Inspectez l'ensemble de fichiers positifs propres avant d'écrire une archive, puis construisez le paquet canonique :

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` écrit `target/package/<namespace>-<name>-<version>.car`. Le CAR lie le manifeste technique du paquet canonique, le manifeste technique de publication sémantique, le verrouillage exact de vérification, l'arborescence source, valeur de condensé cryptographique de l'interface, et engagement d'archive SoraFS. Il n'existe pas de commandes séparées `pack`, `--car-out`, `--sorafs-manifest-out` ou `--source-plan-out` dans la première version CLI.

La publication est un flux de travail réseau signé et reprenable. Le `client.toml` sélectionné doit contenir les liaisons `[musubi.publication]` requises ainsi que le compte et la configuration réseau Taira. Emballez exactement un membre de l'espace de travail :

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

Utilisez `--detach` pour revenir après que le journal d'opération et la limite d'entrée des semences soient durables. Continuez une opération durable avec `publish --resume <operation-id> --config client.toml`. Le chemin plus étroit `--recover <operation-id>` ne reconstruit que enregistrements auxiliaires immuables manquants pour un journal pré-ingress pristine. Il n'y a pas de publication `--dry-run` ni de solution de repli de téléchargement public générique ; exécutez `package --list` et `package` pour le prévol local.

## Requêtes du registre et cycle de vie {#registry-queries-and-lifecycle}

Recherchez et inspectez le registre finalisé avec la même configuration client Taira :

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

Le retrait exclut une version immuable des nouvelles résolutions tandis que les verrous exacts existants restent reproductibles. Lisez d'abord la révision de retrait actuelle, puis soumettez une mutation comparer-et-définir :

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Utilisez `unyank` avec le même package, la même version et la révision récemment lue pour inverser cet état. La propriété du package et les rôles de mainteneur contrôlent la publication, le retrait, les métadonnées, et les autorisations de localisation d'archive. Les alias globaux ont leur propre enregistrement tarifé, historique de retargeting et révisions de comparaison et de mise à jour ; ce ne sont pas des raccourcis de propriété de paquet.

## Interfaces d’Iroha {#iroha-surfaces}

Musubi utilise les instructions et requêtes V1 de première version :

|Surface|But|
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Lier un espace de noms à son espace de données stable.|
| `RegisterMusubiArchiveV1`                            |Enregistrez un engagement de source d'archive authentifiée immuable.|
| `AddMusubiArchiveLocationV1`                         |Ajouter ou renouveler un emplacement d'archive SoraFS éprouvé.|
| `PublishMusubiReleaseV1`                             |Réclamez ou mettez à jour un paquet et publiez une version immuable.|
| `SetMusubiReleaseYankV1`                             |Comparer et définir l'état extrait d'une version exacte.|
| `InviteMusubiPackageMaintainerV1`                    |Démarrez le flux d'invitation au rôle de package explicite.|
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    |Enregistrez ou reciblez un alias global géré.|
| `AssertMusubiReleaseDigestV1`                        |Affirmez la valeur exacte et immuable du digest cryptographique de la version.|
| `FindMusubiExactPackageV1`                           |Lire un paquet exact et ses révisions.|
| `FindMusubiExactReleaseV1`                           |Lire un instantané de version exact.|
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |Résoudre ou lister les candidats à la publication finalisés.|
| `FindMusubiArchiveLocationsV1`                       |Lisez les emplacements d'archives finalisés pris en charge par le fournisseur.|
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     |Lisez la cible d'alias actuelle ou son historique immuable.|

Torii expose la famille de routes de l'application sous `/v1/musubi/*`. Les outils MCP utilisent les noms actuels `iroha.musubi.queries.*` et `iroha.musubi.instructions.*`. Voir [Torii points de terminaison](/fr/reference/torii-endpoints.md) et le [référence de requête](/fr/reference/queries.md) pour la carte plus large API.
