---
translation_locale: fr
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: cb6275659f3917d54adc7ee692dc88d2ff724650e27144765ad2ead17286737a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Développer sur SORA Nexus avec Taira et Minamoto {#build-on-sora-3-taira-and-minamoto}

SORA Nexus repose sur Iroha 3. Développez et testez d’abord votre application sur Taira. Passez à Minamoto avec la même configuration client uniquement lorsque vous disposez de clés distinctes pour le réseau principal, de XOR réels pour les frais et d’une autorisation de mise en production.

Ce guide explique comment configurer un client Iroha pour les deux réseaux publics de SORA Nexus.

- Taira réseau de test à `https://taira.sora.org`
- Minamoto réseau principal à `https://minamoto.sora.org`

Utilisez Taira pour les tests d'intégration, les canaris d'écriture financés par le testnet et les répétitions de déploiement. Utilisez Minamoto uniquement pour les activités mainnet prêtes pour la production. Les deux réseaux facturent des frais en XOR :

- Taira utilise le testnet XOR du service public de financement du testnet.
- Minamoto utilise de vrais XOR. Il n'y a pas de service de financement testnet Minamoto.

## Chemin du constructeur {#builder-path}

|Étape| Taira Testnet                                                | Minamoto Réseau principal                                   |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
|Commencer à lire l'état du réseau|Requête `/status` sans clés| Confirmez d’abord l’adresse du service et son certificat TLS |
|Choisir un espace de données|Utilisez l’espace public `universal`, sauf si l’application exige son propre espace de données gouverné|Réutilisez cet espace seulement après l’approbation du réseau principal|
|Obtenir l'actif de frais|Utilisez le service public de financement du testnet Taira|Recevoir XOR d'un compte Minamoto financé ou d'un flux de trésorerie approuvé|
|Test écrit|Utilisez un test financé par le testnet XOR|Ne pas utiliser d'outils de test ; écrit des dépenses réelles XOR|
|Promouvoir|Gardez les nouvelles tentatives, la supervision et la gestion des signataires|Séparez les clés, les fonds et les contrôles de mise en production|

Le flux pratique est :

1. Développez le client pour Taira et utilisez l'espace de données public `universal`.
2. Ajoutez un signataire cryptographique et financez-le avec le service de financement du testnet Taira.
3. Exercez la logique de votre application contre Taira jusqu'à ce que les échecs deviennent ennuyeux et observables.
4. Créez un signataire cryptographique Minamoto séparé, financez-le avec de vrais XOR, et transférez seulement les mêmes opérations vérifiées vers le réseau principal.

## Continuer avec le livre de cuisine {#continue-with-the-cookbook}

Utilisez ce guide pour choisir un réseau, configurer un signataire cryptographique et financer les frais. Ensuite, continuez avec la recette qui correspond au comportement de l'application que vous souhaitez construire :

|But|Recette|
| --- | --- |
|Vérifiez Taira et configurez un client| [Connectez-vous à Taira](/fr/cookbook/connect-to-taira.md) |
|Envoyez une première écriture et vérifiez son résultat| [Soumettre et vérifier les transactions](/fr/cookbook/submit-and-verify-transactions.md) |
|Enregistrer, émettre et déplacer de la valeur| [Actifs fongibles](/fr/cookbook/fungible-assets.md) |
|Lire l'état de l'application filtré| [Interroger l'état du grand livre blockchain](/fr/cookbook/query-ledger-state.md) |
|Réagir aux modifications engagées| [Événements de streaming](/fr/cookbook/stream-events.md) |

Le livre de cuisine maintient chaque flux de travail concentré et renvoie ici lorsqu'il a besoin de financement Taira ou de contexte réseau SORA Nexus.

## 1. Comprendre ce que vous êtes en train de mettre en place {#_1-understand-what-you-are-setting-up}

Dans SORA Nexus, un espace de données est l'environnement de l'état, de l'autorité, de la gouvernance, de la politique de confidentialité et d'accès, ainsi que des applications d'une institution ou d'une application. Une voie achemine, diffuse et certifie des lots de transactions pour un espace de données. Le catalogue des espaces de données définit les espaces de données. Le catalogue des voies définit les voies séparément : chaque voie appartient à un espace de données (son `LaneConfig.dataspace_id`), et un espace de données peut avoir plusieurs voies. `LaneId` et `DataSpaceId` sont des identifiants distincts. La chaîne globale ordonne directement la voie `0` ; les autres voies publiques actives certifient des lots ordonnés que la chaîne globale fusionne et exécute sur l'état partagé. Une racine d'espace de données signée indépendamment, avec sa propre genèse signée, son propre état (State), sa propre instance de consensus et sa propre finalité locale, constitue une frontière d'exécution distincte ; une entrée de catalogue ou une voie ne suffit pas à en créer une. Consultez le [glossaire](/fr/reference/glossary.md#data-space).

Un client ne crée pas un nouvel espace de données public simplement en modifiant `client.toml`. La configuration du client fait deux choses :

1. dirige le client vers le bon point d'accès Torii
2. sélectionne le contexte réseau et la clé de signature de son compte canonique

`AccountId` est toujours canonique et dépourvu de domaine, et `client.toml` ne comporte aucun paramètre de domaine : `[account].profile` sélectionne uniquement le préfixe I105 du réseau. Le contexte de domaine appartient aux alias et aux objets détenus par le domaine. Pour la plupart des applications, commencez par l'espace de données public `universal`. Le contexte de domaine prend la forme `domain.dataspace`, par exemple :

```text
wonderland.universal
```

Si vous avez besoin d'un nouvel espace de données pour une application privée, enregistrez-le avec une définition d'espace de données au lieu de modifier la configuration du client. Consultez [Créer un nouvel espace de données](#_8-provision-a-new-dataspace) ci-dessous.

## 2. Vérifier le point d’accès public Torii {#_2-check-the-public-torii-endpoint}

Consultez l’état du réseau de test Taira avec `curl` et `jq`. Cette vérification ne nécessite ni clés ni nœud local.

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Inspectez la vue des espaces de données et des voies exposée par le nœud :

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Avant d’utiliser Minamoto, confirmez l’adresse du service du réseau principal auprès de son opérateur et vérifiez que le certificat TLS correspond au nom d’hôte.

## Taira MCP pour les agents {#taira-mcp-for-agents}

Taira expose également un pont Torii-native du protocole de contexte de modèle (MCP) pour les environnements d'exécution de logiciels d'agent. Utilisez-le lorsqu'un agent a besoin de lectures en direct sur le testnet, de diagnostics scriptés ou de répétitions d'écriture soigneusement examinées sans construire d'abord un client Torii personnalisé.

|Cadre|Valeur|
| --- | --- |
| Point d’accès MCP | `https://taira.sora.org/v1/mcp` |
|Racine du réseau| `https://taira.sora.org` |
|Usage prévu|Taira lectures sur le testnet et répétitions d'écriture financées par le testnet|
| Équivalent en production | Ne dirigez pas cette entrée vers Minamoto sans approbation explicite d'un point d'accès MCP du mainnet et des contrôles de version |

Le pont accepte uniquement des requêtes JSON-RPC `POST` sans état. Vérifiez ses métadonnées de découverte avant d'ajouter les éléments de signature :

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' \
  | jq '{versions: .result.supportedVersions, server: .result._meta["io.modelcontextprotocol/serverInfo"].name, toolset: .result.capabilities.extensions["org.hyperledger.iroha/tools"].toolsetVersion}'
```

Configurez le URL comme un serveur MCP local à l'utilisateur dans l'environnement d'exécution du logiciel agent. Ne validez pas la configuration MCP de l'agent, les jetons API, les en-têtes d'authentification transférés, `authority` ou les valeurs `private_key` dans ce dépôt de documentation ou dans un dépôt d'application.

Règles d'invite pour les agents qui fonctionnent bien avec Taira :

- Découvrez les outils du serveur MCP avant de les appeler ; redécouvrez-les si le serveur rapporte `listChanged`.
- Préférez les outils `iroha.*` sélectionnés aux outils `torii.*` bruts.
- Commencer en lecture seule : inspecter le statut, les comptes, les actifs, les alias, les blocs, l'état de la gouvernance et le statut des transactions avant de proposer des écritures.
- Exiger une instruction humaine explicite avant les modifications en direct sur le testnet. Pour les conteneurs de données de transaction pré-signées, utilisez `iroha.transactions.submit_and_wait` afin que l'agent attende le résultat au lieu de seulement soumettre.
- Résumez les hachages cryptographiques de la transaction, le statut final et les erreurs de validation du serveur dans la réponse de l'agent.

### Flux de travail de développement avec des agents {#development-workflow-with-agents}

Utilisez des agents comme assistants de développement pour les clients Iroha, les constructeurs de transactions, les scripts de diagnostic et les manuels de testnet. Maintenez le principe d'autorisation de l'agent limité : il peut inspecter le code, lire l'état Taira, proposer des changements et exécuter des tests locaux, mais il ne doit pas modifier un réseau en direct avant qu'un humain n'approuve l'opération exacte.

Un flux de travail pratique est :

1. Demandez à l'agent d'inspecter les documents pertinents, le code SDK, la commande CLI ou le schéma de l'outil MCP avant qu'il n'écrive du code.
2. Faites en sorte que l'agent écrive d'abord le chemin client le plus petit : vérification du statut, recherche de compte, résolution d'alias ou consultation du solde.
3. Ajoutez le code de construction de transaction uniquement après que les appels en lecture seule fonctionnent avec Taira.
4. Gardez les tests en direct sur le réseau sur option, par exemple derrière `TAIRA_LIVE=1`, afin qu'une exécution normale des tests unitaires ne dépense jamais de fonds de testnet ni ne dépende de la disponibilité du réseau.
5. Exiger que l'agent communique la racine du réseau, la chaîne, le compte principal d'autorisation, le résumé des instructions, l'actif des frais et le changement d'état attendu avant de soumettre toute transaction.
6. Examinez le code généré pour la gestion des secrets, le comportement de réessai, l'idempotence et la gestion des rejets avant de le promouvoir vers CI ou les workflows mainnet.

Les outils utiles en lecture seule MCP pour le développement comprennent les recherches d'actifs de compte, la résolution d'alias, la recherche de blocs, la recherche de transactions, les listes de transactions et les vérifications de l'état du pipeline de traitement. Utilisez-les pour acquérir de la confiance avant de soumettre toute charge utile signée.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Flux de transactions via les agents {#transaction-workflow-through-agents}

Le pont MCP peut soumettre une transaction Iroha signée, mais il ne supprime pas les exigences normales de transaction. Une transaction nécessite toujours un principal d'autorisation correct, des permissions, le financement des frais, un ID de chaîne, des métadonnées et une signature.

Pour les transactions Iroha brutes, construisez et signez d’abord l’enveloppe de transaction avec un SDK ou la CLI. Ne donnez à l’agent que les octets canoniques de la transaction signée, encodés dans `body_base64`. L’agent peut soumettre l’enveloppe avec `iroha.transactions.submit_and_wait`, ou utiliser `iroha.transactions.submit` puis consulter son état avec `iroha.transactions.wait`.

Ne collez pas de clés privées dans l’invite d’un agent. Si un agent doit construire une transaction, orientez-le vers du code local qui charge les secrets depuis l’environnement d’exécution de l’utilisateur, le trousseau, un signataire matériel ou un fichier de configuration de testnet ignoré. L’agent ne doit jamais écrire les clés dans Markdown, les artefacts de test, les journaux ou les commits.

Avant de soumettre une transaction, faites en sorte que l'agent produise un court plan de transaction :

- `network` : racine du réseau de test Taira et ID de chaîne
- `authority` : compte qui signe et paie les frais
- `instructions` : enregistrement, émission, gravure, transfert, métadonnées, autorisation ou résumé d'appel de contrat
- `fee asset` : actif qui sera facturé sur Taira
- `preflight reads` : compte, solde des actifs, autorisations, alias ou vérifications de bloc déjà effectués
- `expected result` : l'état qui devrait être visible après confirmation
- `idempotency` : que se passe-t-il si la même demande est réessayée

Après la soumission, faites attendre l'agent jusqu'à ce qu'un état terminal soit atteint, puis vérifiez le changement d'état avec une requête de lecture. Un rapport de finalisation utile inclut :

- hachage cryptographique de transaction
- statut du terminal tel que `Committed`, `Applied`, `Rejected` ou `Expired`
- détails du bloc ou de l'explorateur lorsqu'ils sont disponibles
- résultats de lecture de vérification
- message de rejet et indication de la cause apparente : permissions, frais, validation, état périmé ou disponibilité du point d'accès

Exemple de prompt protégé :

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

Lorsque le conteneur de données signé est déjà préparé :

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Traitez Taira MCP comme une surface de contrôle du testnet public. Les clés Taira, le testnet XOR, les comptes de service de financement du testnet et les signataires cryptographiques canari sont jetables et doivent rester séparés des clés Minamoto et des workflows de publication en production.

## Exemples de jouets que vous pouvez essayer maintenant {#toy-examples-you-can-try-now}

Ces exemples en lecture seule interrogent Taira sans clé de compte.

Listez chaque voie de Taira avec son espace de données et sa visibilité :

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | select(.visibility == "public")
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Construisez une petite sonde de statut Node.js pour un tableau de bord, un bot ou une vérification de déploiement :

```bash
node --input-type=module <<'EOF'
const response = await fetch('https://taira.sora.org/status', {
  headers: { Accept: 'application/json' },
});
if (!response.ok) throw new Error(`Taira HTTP ${response.status}`);
const status = await response.json();
const publicLanes = status.teu_lane_commit
  .filter((lane) => lane.visibility === 'public')
  .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
  .join(', ');
console.log(`Taira: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`);
EOF
```

Le premier jouet côté écriture devrait être une réclamation de service de financement du testnet Taira. Il utilise le XOR du testnet et ne devrait jamais être dirigé vers Minamoto.

## 3. Créer une configuration client Taira {#_3-create-a-taira-client-config}

Générez une paire de clés si vous n'en avez pas déjà une :

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
```

Créer `taira.client.toml` :

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
# The exact `network_id` from https://taira.sora.org/v1/accounts/capabilities
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

Le paramètre racine `chain` est l'identifiant exact de chaîne des transactions Taira, et `network_id` est l'identité réseau exacte à laquelle chaque signature est liée. Configurez exactement l'un des paramètres `network_id` ou `network_id_file`. Le paramètre `[account].profile = "taira"` sélectionne indépendamment le discriminant de chaîne I105 de Taira. L'identifiant de chaîne ne sélectionne pas le profil du compte.

Exécuter une vérification en lecture seule :

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Exécutez les diagnostics publics Taira avant les tests d'écriture :

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Alimentez le compte Taira via le faucet avant d'effectuer des écritures soumises à des frais. La procédure de faucet est décrite dans [Obtenir des XOR de test sur Taira](#_4-get-testnet-xor-on-taira).

Une fois le compte alimenté, une instruction de journalisation signée permet un test d'écriture élémentaire facultatif. Chaque transaction soumise nomme son payeur de frais, et la CLI calcule les frais exacts avant la signature :

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "taira smoke test"
```

La commande attend une confirmation. Taira est un testnet public : une file saturée peut faire échouer le ping même si le faucet fonctionne. Si `taira doctor` signale une file saturée ou si le ping renvoie `PRTRY:NEXUS_FEE_ADMISSION_REJECTED`, attendez et réessayez avant d'y voir une erreur de configuration du client.

Pour des tests élémentaires sans surveillance, placez le ping dans une boucle de nouvelles tentatives bornée :

```bash
ok=false
for attempt in 1 2 3 4 5; do
  iroha --config ./taira.client.toml --fee-payer authority \
    tx ping --msg "taira smoke test" && ok=true && break

  sleep 60
done

test "$ok" = true
```

Arrêtez de réessayer si `iroha taira doctor` affiche des échecs critiques. La saturation de la file d'attente et les refus d'admission pour frais sont des conditions transitoires du testnet public ; les diagnostics DNS, TLS ou `status = "fail"` ne le sont pas.

## Générer un identifiant de compte SORA Nexus {#generate-a-sora-nexus-account-id}

Un identifiant de compte SORA Nexus est une adresse I105 canonique dérivée de la clé publique du compte et du préfixe réseau cible. La même clé publique s'encode en identifiants différents sur Taira et Minamoto ; les utilisateurs de production doivent générer une paire de clés distincte pour Minamoto.

Générez ou chargez la paire de clés Ed25519 qui contrôlera le compte :

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Convertissez la clé publique en un identifiant de compte Taira :

```bash
iroha tools address convert --profile taira <ED25519_PUBLIC_KEY_HEX>
```

Convertir une clé publique Minamoto avec le préfixe mainnet :

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

Utilisez l'identifiant obtenu partout où une API ou une commande CLI SORA Nexus demande un identifiant de compte canonique, par exemple pour les requêtes de solde, les champs de compte stricts ou les liaisons d'alias. Conservez la clé privée correspondante dans la configuration client et sélectionnez le même réseau public avec `[account].profile = "taira"` ou `[account].profile = "minamoto"`.

Générer l'identifiant ne crée pas à lui seul un compte financé sur la blockchain. Sur Taira, le service de financement du testnet peut créer et financer le compte pour les écritures sur le testnet. Sur Minamoto, utilisez un processus d'intégration ou de trésorerie approuvé sur le mainnet.

### Stockage et sauvegarde des clés {#key-storage-and-backup}

L'identifiant du compte et la clé publique peuvent être partagés. La clé privée correspondante, la phrase secrète, la graine et le matériel de récupération doivent être considérés comme secrets.

Utilisez ces pratiques pour les comptes SORA Nexus :

- Stockez les clés privées dans un gestionnaire de mots de passe chiffré, un magasin de clés sécurisé par matériel ou un service de signature dédié. Ne commettez pas les clés dans le contrôle de version et ne laissez pas les clés de production dans l'historique du shell, les journaux, les discussions, les tickets ou les sauvegardes non chiffrées.
- Utilisez une phrase de passe unique à haute entropie pour chaque coffre ou signataire cryptographique de production. Stockez les phrases de passe dans un gestionnaire de mots de passe ou par un processus de garde partagée, pas dans le même fichier ou bundle de sauvegarde que la clé privée chiffrée.
- Gardez les clés Taira et Minamoto séparées. Considérez les clés Taira comme du matériel testnet jetable et les clés Minamoto comme le principal d'autorisation des fonds de production.
- Sauvegardez la clé privée, la clé publique, l'identifiant de compte, le profil de compte, ainsi que toutes les notes de récupération ou de garde de compte nécessaires pour restaurer le signataire cryptographique. Une clé privée sans le contexte du réseau est facile à mal utiliser lors de la récupération.
- Conservez au moins une sauvegarde chiffrée hors ligne et une sauvegarde chiffrée géographiquement séparée pour les signataires cryptographiques de production. Testez la récupération avec une petite opération en lecture seule avant de compter sur la sauvegarde.
- Faites pivoter ou remplacez un signataire cryptographique si la clé privée, la phrase de passe, le support de sauvegarde ou l'hôte de signature ont pu être exposés.

Pour plus de détails, voir [Stockage des clés cryptographiques](/fr/guide/security/storing-cryptographic-keys.md) et [Sécurité des mots de passe](/fr/guide/security/password-security.md).

## 4. Obtenez Testnet XOR sur Taira {#_4-get-testnet-xor-on-taira}

Demandez des XOR de test avec la procédure de faucet de la CLI. Le faucet alimente le compte configuré dans `taira.client.toml` et l'enregistre d'abord s'il n'existe pas encore. La procédure est la suivante :

1. Lisez la politique publique du faucet : son autorité, l'actif de frais et le montant.
2. Préparez la demande. La CLI résout la preuve de travail, vérifie la transaction exacte préparée et signée par Torii, puis l'enregistre dans un répertoire de journal privé sans la soumettre.
3. Soumettez une seule fois la transaction enregistrée.
4. Attendez que le solde de l'actif soit visible avant d'envoyer des écritures soumises à des frais.

Lisez la politique :

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq .
```

La réponse a cette forme :

```json
{
  "schema_version": 1,
  "network_id": "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774",
  "network_prefix": 369,
  "authority": "<TAIRA_FAUCET_AUTHORITY_I105>",
  "asset_definition_id": "6TEAJqbb8oEPmLncoNiMRbLEK6tw",
  "amount": "25000"
}
```

La politique est une donnée de découverte non signée. L'automatisation doit fixer l'autorité, la définition d'actif et le montant attendus, au lieu de faire confiance à chaque réponse. `prepare` refuse une transaction préparée qui diffère des valeurs fournies.

Préparez et soumettez la demande :

```bash
export TAIRA_FEE_ASSET="$(
  jq -er '.asset_definition_id' ./taira-faucet-policy.json
)"

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --journal ./taira-faucet \
  --issuer "$(jq -er '.authority' ./taira-faucet-policy.json)" \
  --asset-definition "$TAIRA_FEE_ASSET" \
  --amount "$(jq -er '.amount' ./taira-faucet-policy.json)"

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet
```

`prepare` crée le répertoire de journal avec un accès privé et refuse de remplacer un répertoire existant ; utilisez donc un nouveau répertoire pour chaque demande. Le faucet est un service du testnet public. Si `submit` signale `Pending`, dépasse le délai d'attente ou reçoit `502`, exécutez `taira account faucet resume` avec la même configuration et le même journal au lieu de préparer une nouvelle demande. Un ancrage de preuve de travail périmé fait échouer `prepare` ; recommencez la préparation dans un nouveau répertoire de journal.

Ensuite, interrogez l'actif financé avant de soumettre vos propres transactions payantes :

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Si la demande a été appliquée mais que l'actif n'est pas encore visible, attendez et répétez la lecture avant d'envoyer des écritures.

Le distributeur fournit uniquement des fonds pour le réseau de test Taira. N’utilisez ni le XOR de test, ni les comptes du distributeur, ni les signataires canaris Taira dans les flux Minamoto.

## 5. Créer une configuration client Minamoto {#_5-create-a-minamoto-client-config}

Avant d’utiliser Minamoto, confirmez l’adresse du service du réseau principal auprès de son opérateur et vérifiez que le certificat TLS correspond au nom d’hôte.

Utilisez une paire de clés séparée pour Minamoto. Ne réutilisez pas les clés Taira pour le mainnet.

Créer `minamoto.client.toml` :

```toml
chain = "00000000-0000-0000-0000-000000000753"
# The exact `network_id` from https://minamoto.sora.org/v1/accounts/capabilities
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

Le paramètre racine `chain` est l'identifiant actuel de chaîne du mainnet SORA Nexus, et `network_id` est l'identité réseau exacte de Minamoto ; lisez-la sur la route des capacités avant la première opération signée. `[account].profile = "minamoto"` sélectionne le discriminant de chaîne I105 de Minamoto ; ni le nom d'hôte du point d'accès ni l'identifiant de chaîne ne le sélectionnent implicitement.

Convertir une clé publique Minamoto en son identifiant de compte canonique I105 avec le préfixe du réseau principal :

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

Exécutez uniquement des vérifications côté lecture jusqu'à ce que le compte soit approvisionné et financé via le processus d'intégration au mainnet ou le flux de gouvernance :

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

N'exécutez pas sur Minamoto les commandes de faucet ou de tests élémentaires de Taira.

## 6. Financer un compte Minamoto avec XOR {#_6-fund-a-minamoto-account-with-xor}

Les frais de Minamoto sont payés en XOR de production, et Minamoto ne dispose d’aucun service public de financement. Financez le compte configuré au moyen d’une procédure d’admission approuvée sur le réseau principal ou d’un transfert de trésorerie, ou recevez des XOR d’un compte Minamoto déjà financé.

Vérifiez l'identifiant de compte canonique et le financement avec des vérifications en lecture seule avant de soumettre une écriture. Traitez Minamoto XOR comme des fonds de production : répétez d'abord la même opération sur Taira, conservez des clés de production séparées et ne supposez pas qu'une transaction sur le réseau principal puisse être réinitialisée.

Le XOR de Taira ne peut pas payer les frais de Minamoto. Les soldes et demandes de fonds du réseau de test ne sont pas transférés vers Minamoto.

## 7. Travailler dans un espace de données existant {#_7-work-inside-an-existing-dataspace}

Utilisez des noms de domaine pleinement qualifiés pour les objets du registre situés dans un espace de données. Par exemple, un domaine de projet dans l'espace de données public doit utiliser :

```text
apps.universal
```

Après que votre compte dispose des autorisations requises, créez une intention `AliasSetupPlanRequestV1` sans secret pour le domaine et utilisez le planificateur déclaratif :

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Pour Minamoto, générez et approuvez une intention et un plan mainnet séparés. Les plans sont liés à leur chaîne, au principal d'autorisation, à l'ancre de l'état vivant et à la date limite, donc un plan Taira ne peut pas être promu ou rejoué :

```bash
iroha --config ./minamoto.client.toml \
  app alias setup plan \
  --intent-file ./minamoto-apps-domain.intent.json \
  --plan-file ./minamoto-apps-domain.plan.json

iroha --config ./minamoto.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./minamoto-apps-domain.plan.json
```

Les alias de comptes utilisent le même suffixe d'espace de données :

```text
alice@apps.universal
alice@universal
```

Les champs de compte stricts utilisent toujours des identifiants de compte canoniques I105. Considérez les alias comme des liaisons lisibles par l'homme qui se résolvent en identifiants de compte canoniques.

## 8. Créer un nouvel espace de données {#_8-provision-a-new-dataspace}

Un nouvel espace de données est une modification de catalogue validée sur son réseau parent, et non un paramètre client. La commande prise en charge est `iroha dataspace plan|apply|status`. Elle enregistre un espace de données pour une application privée sur les validateurs existants du réseau parent. Cette implémentation exige un parent HTTPS avec quatre validateurs NPoS actuels correspondant à la liste de la genèse signée, et elle rejette les comités fournis par le propriétaire, le provisionnement SSH ou en périphérie, ainsi que les paramètres `[monitor]`. Les validateurs du parent certifient les blocs sur la voie du nouvel espace de données ; la chaîne globale fusionne ces blocs par référence et exécute leurs transactions sur l'état partagé, de sorte que l'espace de données n'est pas une racine d'espace de données signée indépendamment. La visibilité restreinte filtre les lectures Torii et la diffusion par gossip, mais chaque validateur et observateur du parent exécute et stocke toujours les données de cette voie : restreint ne signifie pas confidentiel.

Créez une définition telle que `dpn.toml`, en reprenant la [définition DPN versionnée dans le dépôt](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/dataspaces/dpn.toml) :

```toml
[dataspace]
name = "dpn"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/dpn-owner.key"
account_alias = "admin"
max_fee = "25000" # Total cap, in the parent's fee asset
```

La définition ne contient que les décisions du propriétaire : le nom, le réseau parent, la clé du propriétaire, un libellé facultatif `account_alias` tel que `admin` (enregistré comme `admin@dpn` dans cet exemple) et le plafond total des frais. La visibilité restreinte, le comité du parent et un bail d'espace de noms d'un an sont des valeurs par défaut. Le compte propriétaire est dérivé de la clé Ed25519 située à `owner_key` ; la définition contient le chemin de la clé, jamais la clé elle-même. Sous Unix, les fichiers de clé du propriétaire et de l'opérateur doivent chacun être un fichier ordinaire à lien unique, appartenant à l'utilisateur courant et dont le mode est exactement `0600` ; sous Windows, chacun nécessite une ACL protégée réservée à l'utilisateur courant. `max_fee` est un plafond unique pour les loyers exacts de l'espace de noms et les trois transactions de déploiement, y compris la récupération, dans l'actif de frais que sélectionne la politique d'espace de noms du parent. Un plafond nul est rejeté.

Les commandes nécessitent également un profil de confiance public. L'opérateur réseau l'exporte pour chaque réseau parent avec `iroha dataspace export-profile`, à partir de la genèse signée, de la clé publique de genèse, des enregistrements de pair des quatre validateurs ainsi que de l'identifiant de réseau, de l'identifiant de chaîne et du discriminant de compte sélectionnés indépendamment. Obtenez-le auprès de l'opérateur par un canal de confiance : les propres réponses d'un point de terminaison ne peuvent pas sélectionner sa racine de confiance. Réutilisez le profil pour de nouveaux déploiements sur ce parent tant que les identités des validateurs et leurs empreintes de compilation et de configuration correspondent toujours. Les lectures réseau authentifiées nécessitent aussi un justificatif d'opérateur distinct, que les validateurs sélectionnés doivent inscrire sur leur liste d'autorisation ; gardez-le séparé de la clé du propriétaire.

Avant la planification, l'opérateur du parent doit enregistrer et activer des justificatifs `Committee` pour les validateurs sélectionnés, avec les mêmes clés et des preuves de possession de confiance. Les justificatifs globaux `Validator` seuls n'autorisent pas la signature sur la voie. Le compte propriétaire a également besoin de l'autorisation exacte `CanSetParameters` pour l'écriture dans le catalogue. La planification vérifie ces deux prérequis.

```bash
iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace plan dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace apply dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace status dpn.toml --trust ./parent-trust.json
```

`plan` authentifie les quatre validateurs, vérifie les autorisations et le financement du propriétaire, alloue une voie inutilisée, dérive le comité et les prix exacts des alias, et enregistre un plan examinable sans soumettre de transaction. `apply` planifie si nécessaire, puis fait progresser l'enregistrement dans le catalogue, l'octroi de propriété et l'enregistrement payant de l'espace de noms. `status` ne soumet jamais rien ; il vérifie les transactions conservées par rapport à un état authentifié récent. Aucune configuration client, aucun manifeste manuel ni aucun identifiant de voie n'est nécessaire.

Le journal privé se trouve sous `~/.iroha-dataspaces` ; si vous le remplacez, passez le même répertoire `--state` à chaque commande et conservez-le pendant toute l'opération. Chaque transaction signée est conservée avant sa soumission. Après un délai dépassé ou une réponse manquante, relancez la même commande avec la même définition, le même profil de confiance et le même état : elle reprend l'observation de cette transaction et ne soumet jamais de remplacement. Chaque invocation partage un budget `--timeout-ms` (180000 ms par défaut). Les preuves de finalité vérifiées sont conservées même avant l'existence d'un plan et sont réauthentifiées localement à l'exécution suivante. Un plan enregistré exige les mêmes entrées d'opération résolues et les mêmes épinglages de confiance ; déplacer la définition, ou faire pointer `owner_key` vers un autre fichier contenant la même clé, conserve la liaison. Si la planification échoue avant l'enregistrement d'un plan, corrigez uniquement `max_fee` et relancez `plan` ; les preuves vérifiées sont conservées. Si les cotations de l'espace de noms expirent avant qu'une phase soit signée, relancez `plan` avant `apply`. Après la signature d'une phase antérieure, `apply` peut prolonger l'échéance de la transaction d'alias non signée tout en préservant ses noms, son propriétaire, ses conditions, sa politique et son loyer exact.

La voie s'active à la hauteur de bloc de la transaction de catalogue plus deux. Les transactions de catalogue, de propriété et d'espace de noms utilisent la chaîne globale ; les transactions applicatives ciblent le nouvel espace de données dès que sa voie est active. Le déploiement n'est terminé que lorsque l'état validé du catalogue et de l'espace de noms correspond au plan et que chaque validateur sélectionné exécute l'instance de voie active attendue. Une entrée de catalogue seule n'établit pas un espace de données opérationnel. Une répétition à quatre validateurs, une exécution complète de régression ou un test d'endurance de durée fixe est un diagnostic facultatif, et non un prérequis au déploiement.

L'identité de l'opération dérive du réseau, du propriétaire et du nom de l'espace de données ; un espace de données sur un autre parent, comme Minamoto, nécessite donc sa propre définition, son propre profil de confiance et sa propre opération ; une opération Taira ne peut pas être promue. Consultez le [contrat de déploiement](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_dataspace_deploy.md) pour l'ensemble des règles de planification et de récupération.

## Pages liées {#related-pages}

- [Installer Iroha 3](/fr/get-started/install-iroha.md)
- [Faire fonctionner Iroha 3 via CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Prendre en charge les frais d’un espace de données privé](/fr/get-started/private-dataspace-fee-sponsor.md)
- [Points d’accès Torii](/fr/reference/torii-endpoints.md)
- [référence de genèse de la blockchain](/fr/reference/genesis.md)
