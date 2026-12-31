---
translation_locale: fr
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Paquets Kotodama avec Musubi {#musubi-kotodama-packages}

Musubi est le gestionnaire de paquets et l’outil de contrats de Kotodama, le langage de contrats intelligents d’Iroha. Il crée, compile et teste un contrat sur votre ordinateur, le déploie sur un réseau et l’appelle.

Musubi gère aussi les bibliothèques partagées. Il résout un graphe exact de dépendances sur la chaîne, authentifie les archives de sources SoraFS, construit des archives CAR canoniques et publie des versions immuables au moyen d’Iroha.

Utilisez Musubi lorsque vous devez :

- créer, tester, déployer et appeler un contrat Kotodama
- générer des clients TypeScript, Swift ou Kotlin typés pour un contrat compilé
- publier des bibliothèques Kotodama réutilisables
- épingler un graphe transitif exact dans `Musubi.lock`
- reconstruire les sources des dépendances à partir des engagements d’archives SoraFS finalisés
- compiler et tester un seul paquet ou un espace de travail à plusieurs paquets
- inspecter, publier, retirer ou maintenir des paquets, ou leur attribuer un alias, avec le registre de paquets sur la chaîne

## Installer Musubi {#install-musubi}

Compilez la commande depuis la racine du dépôt Iroha :

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## Créer et tester un contrat {#create-and-test-a-contract}

`musubi new` crée un paquet qui fonctionne immédiatement : un contrat de compteur, quatre tests, un README et un `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` trouve les erreurs, `test` exécute les tests dans la machine virtuelle Iroha sur votre ordinateur, et `build` écrit le bytecode dans `target/kotodama/local/counter/dev/counter.to`. Aucune de ces commandes n’a besoin d’un réseau ni d’un portefeuille.

Le seiyaku `Counter` possède un compteur entier, un hook d'activation `hajimari`, un point d'entrée `increment` protégé par l'autorisation déclarée `Increment` et une vue publique `current`. Quatre tests couvrent l'activation, les mises à jour réussies, une erreur de contrat nominale et le rejet d'un appelant non autorisé. Leur jeu de test accorde explicitement l'autorisation d'instance et l'autorisation de cycle de vie ; les tests locaux n'ont donc besoin ni de portefeuille, ni de registre, ni de réseau en cours d'exécution.

Pour exécuter un seul test, utilisez `musubi test --filter owner_raises_the_count --exact`. Pour créer un paquet dans un répertoire existant, utilisez `musubi init`.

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

Les commandes locales `check`, `build` et `test` utilisent par défaut le discriminant de chaîne d'adresse de compte `753`. Une liaison réseau de l'espace de travail, un profil intégré tel que `--network taira`, une configuration client fournie avec `--config` ou un `--chain-discriminant` explicite peuvent sélectionner une autre valeur. `--zk` active la surface ZK de Kotodama pour les contrats et tests sélectionnés ; le serveur d'éditeur accepte la même option.

Un contrat dont les points d'entrée publics peuvent atteindre `crypto::private_input` nécessite un prouveur ou un hôte de test local qui fournit des témoins privés bruts. Les compilations signalent `W_PROVER_PRIVATE_INPUT` avec les points d'entrée concernés, et Musubi refuse de déployer l'artefact, car les hôtes de consensus de production ne peuvent pas fournir ces témoins. `--zk` seul ne déclenche pas cela. Générez les preuves en dehors de l'hôte de consensus et déployez un contrat qui vérifie des preuves publiques. Pour les échéances déterministes, les graines d'époque publiques et un exemple complet d'engagement, consultez [Déterminisme et aléa](/fr/guide/tutorials/randomness.md).

## Générer du code client {#generate-client-code}

`musubi bindgen` lit un contrat compilé et écrit, pour une application, des constructeurs de requêtes et des décodeurs de résultats typés :

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

Utilisez chaque fichier avec le SDK Iroha correspondant. La génération vérifie l'artefact et lit ses schémas d'arguments et de retour authentifiés ; un manifeste isolé n'est pas accepté. Les types nominaux de paquets différents restent distincts. Chaque constructeur généré contient le hachage de code exact, le point d'entrée et les schémas, et renvoie un type de requête distinct de vue, d'appel, d'activation (`hajimari`) ou de mise à niveau (`kaizen`) avec un décodeur de résultat vérifié.

Les constructeurs ne signent pas, ne choisissent pas les frais et ne sélectionnent pas d'adresse de déploiement. Choisissez l'opération SDK correspondante et vérifiez que le hachage du code actif de la cible correspond au client généré. Les valeurs Kotodama `int`, décimales et de quantité utilisent les types numériques sans perte des SDKs ; ne les convertissez pas en nombres à virgule flottante. Le transport JSON TypeScript n'accepte `DataSpaceId` que dans la plage des entiers sûrs de JavaScript, tandis que Swift et Kotlin préservent toute la plage non signée sur 64 bits.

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

## Déployer et appeler un contrat {#deploy-and-call-a-contract}

Ces étapes utilisent un [réseau local](/fr/guide/tutorials/index.md#prepare-a-local-network) dans `../localnet`. Donnez d’abord un portefeuille à Musubi et obtenez un domaine pour le nom du contrat :

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi conserve les portefeuilles dans un répertoire privé, hors de votre projet. Pour le réseau de test public, utilisez plutôt `musubi wallet create` et `musubi wallet fund` : ces commandes créent un compte sur Taira et l’approvisionnent depuis le faucet.

Liez le paquet au réseau et donnez au contrat un nom sur la chaîne. Déployez-le ensuite :

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` écrit `Musubi.networks.toml`. Ce fichier contient l’ID de réseau et le chemin de la configuration du portefeuille, mais jamais de clé.

`deploy` recompile le contrat avec le profil `production`, affiche les frais, envoie les transactions et attend qu’elles soient `Applied`. Le compteur déclare un hook `hajimari`, qui définit son premier état. Le contrat rejette tout autre appel tant que ce hook n’a pas été exécuté. `--activate` l’exécute après le déploiement.

`--max-fee` est le montant maximal que vous acceptez de payer pour le hook, dans l’actif que désigne `--max-fee-asset`. L’ID ci-dessus est celui du XOR sur un réseau local généré. Un appel de contrat réserve d’abord les frais correspondant à toute sa limite de gaz, soit environ 75 XOR sur ce réseau, puis ne paie que le gaz utilisé, soit moins de 1 XOR pour ce contrat.

Le compteur ne peut être modifié que par les détenteurs de sa permission `Increment`. Enregistrez ce fichier sous le nom `increment.json`, avec l’adresse de contrat affichée par `deploy` :

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

Gardez le `payload` sur une seule ligne, sans espaces. La CLI ne l’accepte que sous forme de [JSON canonique](/fr/blockchain/metadata.md#json-input-for-the-cli).

Accordez la permission à votre compte, appelez le contrat et lisez le résultat :

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

Écrivez les arguments `int` sous forme de chaînes décimales, comme `"1"`. `call` simule l’appel avant de le signer et s’arrête si la simulation échoue. `view` lit l’état et ne coûte rien.

Les autorisations de l'appelant et les autorisations d'effet propres au contrat sont distinctes. Accorder à un appelant une autorisation déclarée ne permet pas au compte du contrat d'effectuer des opérations sur le registre ; ces effets nécessitent des autorisations détenues par le contrat lui-même.

### Reprendre un déploiement interrompu {#recover-an-interrupted-deployment}

`deploy` et `call` enregistrent les transactions signées dans un journal sous `target/` avant de les envoyer. Si la commande s’arrête, reprenez avec le chemin de ce journal :

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi suit alors les mêmes transactions ; il n’en signe pas de nouvelles. `--prepare` crée le journal sans rien envoyer, et `--cancel <JOURNAL>` abandonne un plan qui n’a jamais été envoyé.

## Lier un réseau et déployer {#bind-a-network-and-deploy}

Utilisez un compte approvisionné dont la configuration client se trouve en dehors du projet, ainsi qu'un alias qu'il est autorisé à gérer. L'exécuteur exige `CanManageAccountAlias` pour l'alias exact ou sa portée parente, comme décrit dans [Créer et déployer un contrat intelligent](/fr/cookbook/smart-contracts.md#troubleshooting). Liez le réseau et l'alias de la cible de contrat :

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

Les appels mutables nécessitent une autorisation de frais agrégée finie. La liaison réseau ci-dessus enregistre un payeur des frais mais aucun maximum de frais ; passez donc les options de plafond de frais : définissez `FEE_ASSET` sur l'identifiant de la définition d'actif facturée et `MAX_FEE` sur un plafond agrégé positif couvrant l'appel et tout auto-octroi de cycle de vie. `musubi call` simule sur l'état actuel avant de signer et dérive la limite de gaz du gaz simulé, avec une marge ; `--gas-limit` la définit explicitement. Un appel qui accorde d'abord sa propre autorisation de cycle de vie ne peut pas être simulé au préalable et utilise 1 500 000 unités de gaz, sauf si `--gas-limit` est fourni.

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

Les arguments JSON `int` sont des chaînes décimales canoniques ; `step` vaut donc `"1"`. `--args-file PATH` lit le même objet d'arguments nommés depuis un fichier. Lorsque l'appelant configuré ne la détient pas encore, l'appel d'activation prépare d'abord l'auto-octroi exact de `CanInvokeContractEntrypoint` pour `hajimari` ; le flux d'appel n'accorde jamais `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` déploie et active en une seule commande. Pour ce squelette, l'octroi de `Increment` peut suivre l'activation.

## Noms des paquets {#package-names}

Les sélecteurs de paquets canoniques ont la forme suivante :

```text
namespace/package
```

Les identifiants exacts de version ajoutent un numéro de version :

```text
namespace/package@version
```

Aucun `@` ne précède un espace de noms. Un espace de noms est soit la racine d’un espace de données, comme `universal`, soit un espace de données qualifié par un domaine, comme `dex.universal`. Le registre lie cet espace de noms structurel à un seul espace de données d’origine stable avant qu’un paquet puisse être revendiqué.

## Manifeste et fichier de verrouillage {#manifest-and-lockfile}

Un paquet utilise le schéma fermé `Musubi.toml` de la première version. Le manifeste doit déclarer `manifest-version = 1`, l’édition Kotodama `"1"` et la version `1` de l’ABI de l’IVM ; il n’existe aucun autre mode de manifeste ou d’ABI.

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

Cet exemple est une bibliothèque. Un paquet peut aussi déclarer des contrats et des tests :

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Chaque cible de contrat désigne un fichier source `.ko` et produit un artefact. Une cible de test désigne un fichier de test ou un répertoire de fichiers de test. Le module de test du squelette généré sélectionne son contrat avec `koto_test { target: "../contracts/counter.ko" }`, et ses appels transmettent des enregistrements d'arguments typés tels que `arguments: { step: 2 }`.

Une table `[lints]` définit un niveau pour chaque lint du compilateur, par exemple `unused-local = "deny"`. `koto explain --list` énumère les lints. Pour compiler plusieurs paquets ensemble, placez-les dans un même répertoire dont le `Musubi.toml` contient une table `[workspace]` avec `members`.

Les dépendances peuvent utiliser des versions exactes, des contraintes avec accent circonflexe ou tilde, des caractères génériques comme `1.*` et des ensembles de comparateurs séparés par des virgules, comme `>=1.0.0,<2.0.0`. La clé de la table des dépendances est l’alias d’importation local au parent ; `package` est toujours le sélecteur canonique du registre de paquets.

`Musubi.lock` lie le graphe au `NetworkId` exact dérivé de la genèse et à un instantané finalisé du registre de paquets. Il consigne les racines de l’espace de travail sélectionnées et les nœuds de version immuables, y compris les engagements exacts de version, de source, d’interface, d’archive, d’ABI et d’arêtes de dépendance. Des versions parallèles sont autorisées lorsque le graphe résolu l’exige.

## Configurer la récupération depuis SoraFS sur Taira {#configure-taira-sorafs-fetching}

Vous n’avez besoin de cette section que lorsqu’un paquet dépend d’une bibliothèque du registre de paquets.

Taira est le réseau de test public pour cette procédure. Partez d’une configuration client Taira qui contient la chaîne versionnée dans le dépôt et l’identité de réseau actuelle, épinglée et dérivée de la genèse, puis ajoutez les liaisons de récupération authentifiée propres au fournisseur, décrites ci-dessous. Une réinitialisation de Taira peut changer le `NetworkId` ; actualisez-le à partir du profil de déploiement signé au lieu de le déduire de l’UUID stable de la chaîne. Les clés de signature du compte et les clés d’opérateur du fournisseur doivent rester dans des fichiers d’exécution accessibles à leur seul propriétaire.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Une réinitialisation de Taira change l’ID de réseau. Comparez votre valeur avec celle que le réseau indique et avec l’annonce de l’opérateur :

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Découvrez les fournisseurs admis de Taira depuis la racine publique du réseau de test :

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Le catalogue des fournisseurs donne l’identité des fournisseurs et les points de terminaison qu’ils annoncent. Obtenez l’autorisation d’opérateur correspondante auprès du fournisseur choisi. L’environnement d’exécution utilise cette clé pour demander des jetons de flux limités ; ces jetons ne sont ni des arguments de la CLI ni du contenu du fichier de verrouillage.

N’utilisez pas l’URL d’épinglage d’un validateur Taira comme `url`. Sur les validateurs versionnés dans le dépôt, le stockage SoraFS intégré est désactivé. Leurs points de terminaison `https://taira-validator-{1,2,3,4}.sora.org` acceptent l’enregistrement des épinglages, tandis que les lectures d’archives utilisent l’origine HTTPS du fournisseur admis sélectionné.

## Travailler en local {#local-workflow}

Créez un paquet de bibliothèque, ajoutez une dépendance et exécutez chaque étape avec la configuration de client de la section ci-dessus :

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` résout le graphe finalisé du registre de paquets, met à jour `Musubi.lock` lorsque c’est autorisé et remplit le cache local immuable depuis des emplacements SoraFS authentifiés. `check`, `build`, `test` et `package` effectuent les mêmes vérifications du graphe et du cache avant leur propre travail.

Utilisez `--locked` pour rejeter tout changement du fichier de verrouillage. N’utilisez `--offline` que si l’index du registre de paquets et toutes les archives requises sont déjà en cache. `--frozen` combine ces deux contraintes. Une absence du cache en mode hors ligne provoque un échec ; Musubi n’écrit jamais de fichier de verrouillage non résolu.

Les sources de dépendance sont liées en réécrivant les appels qualifiés tels que `math::add()` en noms internes Kotodama déterministes. Un appel de dépendance à un nom non exporté est rejeté. Les bibliothèques importées n'exposent que leurs exportations déclarées ; les cibles locales `[[contract]]` et `[[test]]` restent des cibles de paquet explicites.

## Vérification et réparation du cache {#cache-verification-and-repair}

Les commandes publiques de cache opèrent sur des archives immuables, dont l’engagement figure dans le registre de paquets :

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` met en quarantaine les descendants de confiance corrompus et récupère de nouveau les archives exactes lorsque les éléments de preuve finalisés du fournisseur le permettent. L’élagage refuse délibérément par défaut toute modification réelle d’un ensemble non vide ; utilisez `--dry-run` pour examiner les candidats classés.

## Empaquetage et publication {#packaging-and-publishing}

Examinez la liste explicite et propre des fichiers à inclure avant d’écrire une archive, puis construisez le paquet canonique :

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` écrit `target/package/<namespace>-<name>-<version>.car`. Le CAR lie le manifeste canonique du paquet, le manifeste sémantique de la version, le verrouillage de vérification exact, l’arborescence des sources, l’empreinte de l’interface et l’engagement de l’archive SoraFS. La CLI de la première version ne comporte pas de commandes distinctes `pack`, `--car-out`, `--sorafs-manifest-out` ou `--source-plan-out`.

La publication est une procédure réseau signée, qui peut être reprise après une interruption. Le `client.toml` sélectionné doit contenir les liaisons `[musubi.publication]` requises, ainsi que la configuration du compte et du réseau Taira :

| Clé | Valeur |
| --- | --- |
| `seed_ingress_url` | Adresse HTTPS du service qui reçoit l’archive |
| `storage_coordinator_url` | Adresse HTTPS du service qui l’épingle et la réplique |
| `ingress_broker` | ID de compte du service d’entrée admis |
| `seed_provider` | ID du premier fournisseur de stockage SoraFS |
| `expected_policy_revision` | Révision attendue de la politique du registre de paquets |
| `provider_gateways` | Pour chaque fournisseur : `provider_id`, `url` et `attestation_url` |
| `request_timeout_ms` | Délai d’expiration facultatif des requêtes |
| `namespace_delegation_file` | Preuve facultative que le propriétaire d’un espace de noms vous autorise à publier |

Demandez ces valeurs à l’opérateur du registre de paquets. L’espace de noms du paquet doit être enregistré sur le registre de la chaîne, et `musubi publish` refuse l’espace de noms provisoire `local`. Empaquetez exactement un membre de l’espace de travail :

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

Utilisez `--detach` pour rendre la main dès que le journal de l’opération et l’étape d’entrée initiale de l’archive sont durables. Reprenez une opération durable avec `publish --resume <operation-id> --config client.toml`. L’option plus restreinte `--recover <operation-id>` ne fait que reconstruire les fichiers annexes immuables manquants d’un journal intact, antérieur à l’entrée. Il n’existe ni `--dry-run` pour la publication ni solution de repli par envoi public générique ; exécutez `package --list` et `package` pour le contrôle préalable local.

## Requêtes sur le registre de paquets et cycle de vie {#registry-queries-and-lifecycle}

Recherchez et inspectez le registre de paquets finalisé avec la même configuration client Taira :

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

Le retrait exclut une version immuable des nouvelles résolutions, tandis que les verrouillages exacts existants restent reproductibles. Lisez d’abord la révision actuelle du retrait, puis soumettez une modification conditionnée à cette révision (compare-and-set). La révision est `revisions.yank` dans le résultat de la requête `/v1/musubi/queries/exact-release` :

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Utilisez `unyank` avec le même paquet, la même version et une révision relue à l’instant pour inverser cet état. Les rôles de propriétaire et de mainteneur du paquet contrôlent les permissions de publication, de retrait, de métadonnées et d’emplacement des archives. Les alias globaux ont leur propre enregistrement payant, leur historique de changements de cible et leurs révisions conditionnées (compare-and-set) ; ils ne sont pas un raccourci vers la propriété d’un paquet.

`musubi owner` gère les personnes associées à un paquet. `invite` propose un rôle, `accept` l’accepte, et `list`, `set-role` et `remove` gèrent les membres. Un propriétaire contrôle tout. Un mainteneur reçoit une ou plusieurs de ces quatre permissions : `--publish`, `--yank`, `--metadata` et `--archive-locations`.

## Éditeurs et scripts {#editors-and-scripts}

Pour un éditeur qui prend en charge le protocole de serveur de langage (LSP), lancez :

```bash
musubi lsp --manifest-path Musubi.toml
```

Le serveur utilise les mêmes informations de paquet et de verrouillage que les compilations. Il prend en charge les cibles de contrat et de bibliothèque, les tampons de source et de manifeste non enregistrés, les diagnostics, la navigation et les lentilles de test. Si une source partagée appartient à plusieurs contrats, sélectionnez sa cible sémantique avec `--contract NAME`. Les rechargements ne modifient jamais les dépendances : enregistrez les modifications de dépendances et exécutez `musubi check` avant de recharger l'éditeur.

Pour les scripts, `--format json` écrit un seul document JSON sur la sortie standard. `check`, `build` et `test` acceptent aussi `--format sarif` pour les outils d’analyse de code. Le code de sortie indique le type d’échec :

| Statut | Signification |
| --- | --- |
| 0 | Réussite |
| 2 | Utilisation, manifeste ou espace de travail incorrects |
| 3 | Problème de fichier de verrouillage |
| 4 | Problème de dépendance, ou fichier manquant en mode hors ligne |
| 5 | Échec du registre de paquets ou du réseau |
| 6 | Non autorisé |
| 7 | Paquet, archive ou cache invalide |
| 8 | Erreur du compilateur |
| 9 | Échec de la publication |
| 10 | Erreur de fichier |
| 11 | Échec d’un test |
| 70 | Erreur interne |

## Interfaces d’Iroha {#iroha-surfaces}

Musubi utilise les instructions et les requêtes V1 de la première version :

| Interface | Rôle |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Lier un espace de noms à son espace de données stable.|
| `RegisterMusubiArchiveV1` | Enregistrer l’engagement d’une archive de sources authentifiée et immuable. |
| `RegisterMusubiProviderBundleAttestationV1` | Enregistrer la preuve qu’un fournisseur de stockage détient une archive. |
| `AddMusubiArchiveLocationV1` | Ajouter ou renouveler un emplacement d’archive SoraFS prouvé. |
| `RetireMusubiArchiveLocationV1` | Retirer un emplacement d’archive. |
| `PublishMusubiReleaseV1` | Revendiquer ou mettre à jour un paquet et publier une version immuable. |
| `SetMusubiReleaseYankV1` | Définir l’état de retrait d’une version exacte, sous condition de révision (compare-and-set). |
| `SetMusubiPackageMetadataV1` | Modifier les métadonnées modifiables du paquet. |
| `InviteMusubiPackageMaintainerV1` | Démarrer la procédure explicite d’invitation à un rôle du paquet. |
| `RecoverMusubiPackageV1` | Rétablir le contrôle d’un paquet par la gouvernance. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | Enregistrer un alias global soumis à la gouvernance ou changer sa cible. |
| `SetMusubiArtifactTakedownV1` | Bloquer ou rétablir un artefact par la gouvernance. |
| `AssertMusubiReleaseDigestV1` | Exiger l’empreinte exacte d’une version immuable. |
| `FindMusubiExactPackageV1` | Lire un paquet exact et ses révisions. |
| `FindMusubiExactReleaseV1` | Lire l’instantané d’une version exacte. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Résoudre ou lister les versions candidates finalisées. |
| `FindMusubiMaintainersV1` | Lister les membres d’un paquet. |
| `FindMusubiArchiveLocationsV1` | Lire les emplacements d’archive finalisés, adossés à des fournisseurs. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | Lire la cible actuelle d’un alias ou son historique immuable. |
| `FindMusubiOrderedPrefixV1` | Lister les paquets d’après le début de leur nom. |

Torii expose la famille de routes applicatives sous `/v1/musubi/*`. Les outils MCP utilisent les noms actuels `iroha.musubi.queries.*` et `iroha.musubi.instructions.*`. Consultez les [points de terminaison Torii](/fr/reference/torii-endpoints.md) et la [référence des requêtes](/fr/reference/queries.md) pour une vue plus large de l’API.
