---
translation_locale: fr
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Développer sur SORA Nexus avec Taira et Minamoto {#build-on-sora-3-taira-and-minamoto}

SORA Nexus repose sur Iroha 3. Développez et testez d’abord votre application sur Taira. Passez à Minamoto avec la même configuration client uniquement lorsque vous disposez de clés distinctes pour le réseau principal, de XOR réels pour les frais et d’une autorisation de mise en production.

Ce guide explique comment configurer un client Iroha pour les deux réseaux publics de SORA Nexus.

- le réseau de test Taira à l’adresse `https://taira.sora.org`
- le réseau principal Minamoto à l’adresse `https://minamoto.sora.org`

Utilisez Taira pour les tests d’intégration, les écritures de test financées par le faucet et les répétitions de déploiement. Réservez Minamoto à une activité prête pour la production sur le réseau principal. Les deux réseaux facturent leurs frais en XOR :

- Taira utilise des XOR de test fournis par le faucet public.
- Minamoto utilise des XOR réels. Il n’existe pas de faucet Minamoto.

## Parcours du développeur {#builder-path}

| Étape | Réseau de test Taira | Réseau principal Minamoto |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Commencer à lire l’état du réseau | Interroger `/status` sans clé | Interroger `/status` sans clé |
|Choisir un espace de données|Utilisez l’espace public `universal`, sauf si l’application exige son propre espace de données gouverné|Réutilisez cet espace seulement après l’approbation du réseau principal|
| Obtenir l’actif des frais | Utiliser le faucet public de Taira | Recevoir des XOR d’un compte Minamoto approvisionné ou d’un circuit de trésorerie approuvé |
| Tester les écritures | Utiliser des XOR de test fournis par le faucet | Ne pas utiliser d’outils de test ; les écritures dépensent des XOR réels |
| Passer en production | Conserver la logique de nouvelle tentative, la supervision et la gestion des signataires | Utiliser des clés, un approvisionnement et des contrôles de mise en production distincts |

En pratique, procédez ainsi :

1. Développez le client pour Taira et utilisez l'espace de données public `universal`.
2. Ajoutez un signataire et approvisionnez-le avec le faucet de Taira.
3. Éprouvez la logique de votre application sur Taira jusqu’à ce que les échecs soient sans surprise et observables.
4. Créez un signataire Minamoto distinct, approvisionnez-le en XOR réels et ne portez sur le réseau principal que les opérations déjà éprouvées.

## Continuer avec les recettes {#continue-with-the-cookbook}

Utilisez ce guide pour choisir un réseau, configurer un signataire et approvisionner les frais. Poursuivez ensuite avec la recette qui correspond au comportement d’application que vous voulez construire :

| Objectif | Recette |
| --- | --- |
| Vérifier Taira et configurer un client | [Se connecter à Taira](/fr/cookbook/connect-to-taira.md) |
| Envoyer une première écriture et vérifier son résultat | [Soumettre et vérifier des transactions](/fr/cookbook/submit-and-verify-transactions.md) |
| Enregistrer, émettre et déplacer de la valeur | [Actifs fongibles](/fr/cookbook/fungible-assets.md) |
| Lire l’état filtré de l’application | [Interroger l’état du registre](/fr/cookbook/query-ledger-state.md) |
| Réagir aux changements finalisés | [Suivre les événements en continu](/fr/cookbook/stream-events.md) |

Chaque recette se concentre sur un seul parcours et renvoie à cette page lorsqu’elle a besoin d’un approvisionnement Taira ou du contexte du réseau SORA Nexus.

## 1. Comprendre ce que vous configurez {#_1-understand-what-you-are-setting-up}

Dans SORA Nexus, un espace de données est l'environnement de l'état, de l'autorité, de la gouvernance, de la politique de confidentialité et d'accès, ainsi que des applications d'une institution ou d'une application. Une voie achemine, diffuse et certifie des lots de transactions pour un espace de données. Le catalogue des espaces de données définit les espaces de données. Le catalogue des voies définit les voies séparément : chaque voie appartient à un espace de données (son `LaneConfig.dataspace_id`), et un espace de données peut avoir plusieurs voies. `LaneId` et `DataSpaceId` sont des identifiants distincts. La chaîne globale ordonne directement la voie `0` ; les autres voies publiques actives certifient des lots ordonnés que la chaîne globale fusionne et exécute sur l'état partagé. Une racine d'espace de données signée indépendamment, avec sa propre genèse signée, son propre état (State), sa propre instance de consensus et sa propre finalité locale, constitue une frontière d'exécution distincte ; une entrée de catalogue ou une voie ne suffit pas à en créer une. Consultez le [glossaire](/fr/reference/glossary.md#data-space).

Un client ne crée pas un nouvel espace de données public simplement en modifiant `client.toml`. La configuration du client fait deux choses :

1. dirige le client vers le bon point de terminaison Torii
2. fixe l’ID de réseau et le compte signataire

Un ID de compte n’est lié ni à un domaine ni à un espace de données, et `client.toml` n’a de paramètre ni pour l’un ni pour l’autre. Vous choisissez l’espace de données dans les noms que vous utilisez. Pour la plupart des applications, commencez par l’espace de données public `universal`. Un nom de domaine a la forme `domain.dataspace`, par exemple :

```text
wonderland.universal
```

Si vous avez besoin d’un nouvel espace de données pour votre organisation, planifiez et appliquez une définition d’espace de données. Voir [Provisionner un nouvel espace de données](#_8-provision-a-new-dataspace) ci-dessous.

## 2. Vérifier le point de terminaison Torii public {#_2-check-the-public-torii-endpoint}

Vérifiez que le point de terminaison cible est actif avant de configurer un signataire.

Pour Taira :

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Pour Minamoto :

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Inspectez la vue des espaces de données et des voies exposée par le nœud :

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Utilisez la même commande avec `https://minamoto.sora.org/status` pour le réseau principal.

## MCP de Taira pour les agents {#taira-mcp-for-agents}

Taira expose aussi un pont Model Context Protocol (MCP) natif de Torii pour les environnements d’exécution d’agents. Utilisez-le lorsqu’un agent a besoin de lectures en direct du réseau de test, de diagnostics scriptés ou de répétitions d’écriture étroitement contrôlées, sans construire d’abord un client Torii sur mesure.

| Paramètre | Valeur |
| --- | --- |
| Point de terminaison MCP | `https://taira.sora.org/v1/mcp` |
| Racine du réseau | `https://taira.sora.org` |
| Usage prévu | Lectures du réseau de test Taira et répétitions d’écriture financées par le faucet |
| Version du protocole | `2026-07-28`, sans état ; le point de terminaison n’accepte que `POST` |
| Équivalent en production | Minamoto utilise `https://minamoto.sora.org/v1/mcp`. Gardez-le comme entrée distincte en lecture seule jusqu’à ce que vos contrôles de mise en production approuvent les écritures |

Vérifiez le pont avant d’ajouter des éléments de signature :

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

Un `404` signifie que le déploiement n’active pas MCP.

Configurez l’URL comme serveur MCP local à l’utilisateur dans l’environnement d’exécution de l’agent. Ne versionnez pas dans ce dépôt de documentation ni dans un dépôt d’application la configuration MCP de l’agent, des jetons d’API, des en-têtes d’authentification transmis ou des valeurs `authority` ou `private_key`.

Règles de prompt d’agent qui fonctionnent bien avec Taira :

- Demandez la liste des outils au serveur MCP avant de les appeler, et redemandez-la avant chaque nouveau parcours. Le serveur ne signale pas de lui-même les changements d’outils.
- Préférez les outils sélectionnés `iroha.*` aux outils bruts `torii.*`.
- Commencez en lecture seule : examinez le statut, les comptes, les actifs, les alias, les blocs, l’état de la gouvernance et le statut des transactions avant de proposer des écritures.
- Exigez une instruction humaine explicite avant toute modification réelle du réseau de test. Pour les enveloppes de transaction déjà signées, utilisez `iroha.transactions.submit_and_wait` afin que l’agent attende le résultat au lieu de se contenter de soumettre.
- Résumez dans la réponse de l’agent les hashs de transaction, le statut final et les erreurs de validation du serveur.

### Développer avec des agents {#development-workflow-with-agents}

Utilisez les agents comme aides au développement pour les clients Iroha, les constructeurs de transactions, les scripts de diagnostic et les procédures d’exploitation du réseau de test. Limitez étroitement les pouvoirs de l’agent : il peut examiner le code, lire l’état de Taira, proposer des changements et exécuter des tests locaux, mais il ne doit pas modifier un réseau réel tant qu’une personne n’a pas approuvé l’opération exacte.

Voici une procédure pratique :

1. Demandez à l’agent d’examiner la documentation, le code du SDK, la commande CLI ou le schéma d’outil MCP concernés avant d’écrire du code.
2. Faites d’abord écrire à l’agent le plus petit parcours client : vérification du statut, recherche d’un compte, résolution d’un alias ou lecture d’un solde.
3. N’ajoutez le code de construction de transactions qu’une fois que les appels en lecture seule fonctionnent avec Taira.
4. Gardez les tests sur réseau réel facultatifs, par exemple derrière `TAIRA_LIVE=1`, afin qu’une exécution normale des tests unitaires ne dépense jamais de fonds du réseau de test et ne dépende jamais de la disponibilité du réseau.
5. Exigez que l’agent indique la racine du réseau, la chaîne, le compte autorité, le résumé des instructions, l’actif des frais et le changement d’état attendu avant de soumettre une transaction.
6. Examinez dans le code généré le traitement des secrets, les nouvelles tentatives, l’idempotence et la gestion des rejets avant de l’intégrer à la CI ou aux parcours du réseau principal.

Parmi les outils MCP en lecture seule utiles au développement figurent la recherche des actifs d’un compte, la résolution d’alias, la recherche de blocs, la recherche de transactions, les listes de transactions et la vérification du statut du pipeline. Utilisez-les pour gagner en confiance avant de soumettre une charge utile signée.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Effectuer des transactions avec des agents {#transaction-workflow-through-agents}

Le pont MCP peut soumettre une transaction Iroha signée, mais il ne supprime pas les exigences normales d’une transaction. Une transaction a toujours besoin d’une autorité correcte, des permissions, d’un choix de paiement des frais, de l’ID de réseau et d’une signature.

Pour les transactions Iroha brutes, construisez et signez d’abord l’enveloppe de transaction avec un SDK ou la CLI, puis ne donnez à l’agent que les octets canoniques de la transaction signée, encodés dans `body_base64`. L’agent peut soumettre l’enveloppe avec `iroha.transactions.submit_and_wait`, ou la soumettre avec `iroha.transactions.submit` et suivre son statut avec `iroha.transactions.wait`.

Ne collez pas de clés privées dans un prompt d’agent. Si un agent doit construire une transaction, orientez-le vers du code local qui charge les secrets depuis l’environnement d’exécution de l’utilisateur, un trousseau de clés, un signataire matériel ou un fichier de configuration du réseau de test ignoré par Git. L’agent ne doit jamais écrire les clés dans du Markdown, des données de test, des journaux ou des commits.

Avant de soumettre une transaction, demandez à l’agent de produire un court plan de transaction :

- `network` : racine et ID de réseau du réseau de test Taira
- `authority` : le compte qui signe et paie les frais
- `instructions` : le résumé des enregistrements, émissions, destructions, transferts, métadonnées, permissions ou appels de contrat
- `fee asset` : l’actif qui sera débité sur Taira
- `preflight reads` : les vérifications déjà faites sur le compte, le solde d’actif, les permissions, l’alias ou le bloc
- `expected result` : l’état qui doit être visible après confirmation
- `idempotency` : ce qui se passe si la même requête est relancée

Après la soumission, demandez à l’agent d’attendre un statut final, puis de vérifier le changement d’état par une requête de lecture. Un compte rendu utile comprend :

- le hash de la transaction
- le statut final : `Applied`, `Rejected` ou `Expired`
- les détails du bloc ou de l’explorateur, s’ils sont disponibles
- les résultats des lectures de vérification
- le message de rejet, et si l’échec semble venir des permissions, des frais, de la validation, d’un état périmé ou de la disponibilité du point de terminaison

Exemple de prompt avec garde-fous :

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

Lorsque l’enveloppe signée est déjà prête :

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Considérez le MCP de Taira comme une surface de contrôle d’un réseau de test public. Les clés Taira, les XOR de test, les comptes du faucet et les signataires de test sont jetables et doivent rester séparés des clés Minamoto et des procédures de mise en production.

## Petits exemples à essayer tout de suite {#toy-examples-you-can-try-now}

Sauf indication contraire, ces exemples sont en lecture seule. Ils fonctionnent avant que vous ne génériez des clés et peuvent être exécutés sans risque sur les deux réseaux publics.

Comparez l’état de santé du réseau de test Taira et du réseau principal Minamoto :

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

Listez chaque voie de Taira avec son espace de données et sa visibilité :

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Exécutez la même commande sur Minamoto lorsque vous avez besoin de la vue du réseau principal :

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Construisez une petite sonde de statut Node.js pour un tableau de bord, un bot ou une vérification de déploiement :

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

Le premier essai d’écriture doit être une réclamation au faucet de Taira. Il utilise des XOR de test et ne doit jamais viser Minamoto.

## 3. Créer une configuration de client Taira {#_3-create-a-taira-client-config}

Le moyen le plus rapide est un portefeuille Musubi. Il crée une clé, lit l’ID de réseau auprès de Taira et stocke une configuration client prête à l’emploi en dehors de votre projet :

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

Transmettez la configuration stockée au client `iroha` :

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

Si vous préférez un fichier de configuration que vous gérez vous-même, générez une paire de clés :

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

Créez `taira.client.toml` à côté du répertoire des clés :

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| Paramètre | Signification |
| --- | --- |
| `chain` | l’ID de chaîne de Taira |
| `network_id` | le hash du bloc de genèse de Taira ; chaque signature y est liée |
| `[account].profile` | sélectionne le format d’adresse de Taira ; ni l’ID de chaîne ni le nom d’hôte ne le sélectionnent |
| `public_key` | le contenu de `public.key` |

Une réinitialisation de Taira change l’ID de réseau. Comparez votre valeur avec celle que le réseau indique et avec l’annonce de l’opérateur :

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Exécutez une vérification en lecture seule :

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Exécutez les diagnostics publics de Taira avant les tests d’écriture :

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Approvisionnez le compte Taira par le faucet avant d’envoyer des transactions. Voir [Obtenir des XOR de test sur Taira](#_4-get-testnet-xor-on-taira).

Une fois le compte approvisionné, envoyez une petite transaction de test :

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

La commande obtient le devis des frais, signe, soumet et attend que la transaction soit appliquée. Taira est un réseau de test public partagé ; une file d’attente de transactions pleine peut donc retarder ou faire rejeter la vôtre. Si `taira doctor` signale une file d’attente saturée, patientez avant de considérer l’échec comme une erreur de configuration. Les diagnostics DNS, TLS et `status = "fail"` ne sont pas des problèmes de file d’attente.

## Générer un ID de compte SORA Nexus {#generate-a-sora-nexus-account-id}

Un ID de compte SORA Nexus est une adresse I105 canonique. Il encode un engagement sur la clé publique du compte ainsi que le préfixe du réseau cible ; il ne révèle donc pas la clé. La même clé publique produit des ID différents sur Taira et sur Minamoto, et les utilisateurs de production doivent générer une paire de clés distincte pour Minamoto.

Générez ou chargez la paire de clés Ed25519 qui contrôlera le compte :

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Convertissez la clé publique en ID de compte Taira :

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Convertissez une clé publique Minamoto avec le préfixe du réseau principal :

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Utilisez l'identifiant obtenu partout où une API ou une commande CLI SORA Nexus demande un identifiant de compte canonique, par exemple pour les requêtes de solde, les champs de compte stricts ou les liaisons d'alias. Conservez la clé privée correspondante dans la configuration client et sélectionnez le même réseau public avec `[account].profile = "taira"` ou `[account].profile = "minamoto"`.

Générer l’ID ne crée pas à lui seul un compte approvisionné sur la chaîne. Sur Taira, le faucet peut créer et approvisionner le compte pour des écritures sur le réseau de test. Sur Minamoto, utilisez un parcours approuvé d’intégration ou de trésorerie du réseau principal.

### Stockage et sauvegarde des clés {#key-storage-and-backup}

L’ID de compte et la clé publique peuvent être partagés. La clé privée correspondante, la phrase secrète, la graine et les éléments de récupération doivent rester secrets.

Appliquez ces pratiques aux comptes SORA Nexus :

- Stockez les clés privées dans un gestionnaire de mots de passe chiffré, un magasin de clés matériel ou un service de signature dédié. Ne versionnez pas de clés et ne laissez pas de clés de production dans l’historique du shell, les journaux, les messageries, les tickets ou des sauvegardes non chiffrées.
- Utilisez une phrase secrète unique à forte entropie pour chaque coffre ou signataire de production. Stockez les phrases secrètes dans un gestionnaire de mots de passe ou selon un processus de garde partagée, pas dans le même fichier ni le même dossier de sauvegarde que la clé privée chiffrée.
- Séparez les clés Taira et Minamoto. Considérez les clés Taira comme des éléments de test jetables et les clés Minamoto comme donnant autorité sur des fonds de production.
- Sauvegardez la clé privée, la clé publique, l’ID de compte, le profil du compte et toutes les notes de récupération ou de garde nécessaires pour restaurer le signataire. Sans le contexte du réseau, une clé privée est facile à mal utiliser lors d’une récupération.
- Conservez au moins une sauvegarde hors ligne chiffrée et une sauvegarde chiffrée dans un autre lieu géographique pour les signataires de production. Testez la récupération avec une petite opération en lecture seule avant de vous fier à la sauvegarde.
- Renouvelez ou remplacez un signataire si la clé privée, la phrase secrète, le support de sauvegarde ou la machine de signature a pu être exposé.

Pour plus de détails, voir [Stocker des clés cryptographiques](/fr/guide/security/storing-cryptographic-keys.md) et [Sécurité des mots de passe](/fr/guide/security/password-security.md).

## 4. Obtenir des XOR de test sur Taira {#_4-get-testnet-xor-on-taira}

Le faucet de Taira envoie des XOR de test à votre compte. Il crée le compte s’il n’existe pas et paie les frais de transaction.

Avec un portefeuille Musubi, une seule commande fait tout :

```bash
musubi wallet fund
musubi wallet balance
```

Si la commande est interrompue, elle affiche le chemin du journal. Transmettez ce chemin à `musubi wallet fund --resume <JOURNAL>` pour suivre la même demande au lieu d’en faire une seconde.

Pour approvisionner directement le compte défini dans `taira.client.toml` :

1. Lisez la politique du faucet.
2. Préparez et signez la réclamation. La CLI résout l’énigme de preuve de travail du faucet.
3. Soumettez la réclamation et attendez le résultat.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

La politique indique qui émet les fonds et pour quel montant. Comparez l’émetteur avec celui que publie l’opérateur du réseau avant de préparer une réclamation. Un `503` avec le code `account_faucet_disabled` signifie que le déploiement n’a pas de faucet.

La politique est une donnée de découverte non signée. L'automatisation doit fixer l'autorité, la définition d'actif et le montant attendus, au lieu de faire confiance à chaque réponse. `prepare` refuse une transaction préparée qui diffère des valeurs fournies.

Le répertoire du journal doit être nouveau. Il contient la réclamation signée, de sorte qu’une demande interrompue peut se poursuivre sans seconde réclamation :

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

Confirmez le solde avant d’envoyer des transactions :

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Si la demande a été appliquée mais que l'actif n'est pas encore visible, attendez et répétez la lecture avant d'envoyer des écritures.

Le faucet est un service public. Si une requête renvoie `502` ou expire, patientez avant de changer vos clés ou votre configuration.

Le faucet ne fournit que des fonds du réseau de test Taira. N’utilisez pas de XOR de test, de comptes du faucet ni de signataires de test Taira dans des parcours Minamoto.

## 5. Créer une configuration de client Minamoto {#_5-create-a-minamoto-client-config}

Avant d’utiliser Minamoto, confirmez l’adresse du service du réseau principal auprès de son opérateur et vérifiez que le certificat TLS correspond au nom d’hôte.

Utilisez une paire de clés distincte pour Minamoto. Ne réutilisez pas de clés Taira sur le réseau principal.

Créez `minamoto.client.toml` :

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

Le champ `chain` de premier niveau est l’ID de chaîne du réseau principal SORA Nexus. `[account].profile = "minamoto"` sélectionne le discriminant de chaîne I105 de Minamoto ; ni le nom d’hôte du point de terminaison ni l’ID de chaîne ne le sélectionnent implicitement.

Obtenez l’ID de réseau auprès des opérateurs du réseau principal par un canal de confiance. Le point de terminaison l’indique aussi à `/v1/accounts/capabilities`, mais n’utilisez cette réponse que pour comparer : un point de terminaison ne peut pas prouver sa propre identité.

Convertissez une clé publique Minamoto en son ID de compte I105 canonique avec le préfixe du réseau principal :

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

N’exécutez que des vérifications en lecture jusqu’à ce que le compte soit provisionné et approvisionné par le parcours d’intégration ou de gouvernance du réseau principal :

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

N’exécutez pas les commandes du faucet de Taira sur Minamoto.

## 6. Approvisionner un compte Minamoto en XOR {#_6-fund-a-minamoto-account-with-xor}

Les frais de Minamoto se paient en XOR de production, et Minamoto n’a pas de faucet public. Approvisionnez le compte configuré par un parcours approuvé d’intégration ou un transfert de trésorerie sur le réseau principal, ou recevez des XOR d’un compte Minamoto déjà approvisionné.

Vérifiez l’ID de compte canonique et l’approvisionnement par des lectures avant de soumettre une écriture. Considérez les XOR de Minamoto comme des fonds de production : répétez d’abord la même opération sur Taira, gardez des clés de production distinctes et ne supposez pas qu’une transaction du réseau principal peut être annulée par une réinitialisation.

Les XOR de Taira ne peuvent pas payer les frais de Minamoto. Les soldes du réseau de test et les réclamations au faucet ne sont pas transférés vers Minamoto.

## 7. Travailler dans un espace de données existant {#_7-work-inside-an-existing-dataspace}

Utilisez des noms de domaine pleinement qualifiés pour les objets du registre situés dans un espace de données. Par exemple, un domaine de projet dans l'espace de données public doit utiliser :

```text
apps.universal
```

Un domaine est pris à bail. Un compte approvisionné peut acquérir un nom libre en payant le loyer d’un an et les frais de transaction. Le portefeuille Musubi établit le devis du loyer et enregistre le domaine en une seule étape :

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

Ajoutez `--prepare` pour signer sans soumettre, puis transmettez à `--submit` le chemin du journal affiché.

Pour examiner d’abord le plan sous forme de fichier, décrivez le domaine dans une intention JSON et utilisez le planificateur `iroha`. L’[API du registraire SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) décrit les champs de l’intention :

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Appliquez le plan dans la minute, ou créez-le de nouveau. Un plan est lié à son réseau, à son autorité et à l’état du registre à partir duquel il a été établi ; un plan Taira ne fonctionne donc pas sur Minamoto. Générez et approuvez un plan distinct pour le réseau principal avec `minamoto.client.toml`.

Les alias de comptes utilisent le même suffixe d'espace de données :

```text
alice@apps.universal
alice@universal
```

Les champs de compte stricts utilisent toujours les ID de compte I105 canoniques. Considérez les alias comme des liaisons lisibles qui se résolvent en ID de compte canoniques.

## 8. Créer un nouvel espace de données {#_8-provision-a-new-dataspace}

Un nouvel espace de données modifie le réseau parent ; l’opérateur parent et le propriétaire de l’espace de données y participent donc tous les deux. Vous décrivez l’espace de données dans un petit fichier TOML, et les commandes `iroha dataspace` le planifient, l’appliquent et le vérifient. Les validateurs du réseau parent exécutent le nouvel espace de données.

Un nouvel espace de données est une modification de catalogue validée sur son réseau parent, et non un paramètre client. La commande prise en charge est `iroha dataspace plan|apply|status`. Elle enregistre un espace de données pour une application privée sur les validateurs existants du réseau parent. Cette implémentation exige un parent HTTPS avec quatre validateurs NPoS actuels correspondant à la liste de la genèse signée, et elle rejette les comités fournis par le propriétaire, le provisionnement SSH ou en périphérie, ainsi que les paramètres `[monitor]`. Les validateurs du parent certifient les blocs sur la voie du nouvel espace de données ; la chaîne globale fusionne ces blocs par référence et exécute leurs transactions sur l'état partagé, de sorte que l'espace de données n'est pas une racine d'espace de données signée indépendamment. La visibilité restreinte filtre les lectures Torii et la diffusion par gossip, mais chaque validateur et observateur du parent exécute et stocke toujours les données de cette voie : restreint ne signifie pas confidentiel.

Cette procédure n’est pas qualifiée pour les réseaux de production. Répétez-la sur un réseau de test.

### Prérequis {#prerequisites}

| Qui | Besoins |
| --- | --- |
| Opérateur parent | quatre validateurs qui utilisent la preuve d’enjeu et exposent Torii en HTTPS, avec des justificatifs `Committee` enregistrés pour chaque validateur |
| Opérateur parent | un fichier de profil de confiance qui identifie le réseau et ses validateurs, transmis par un canal auquel vous faites confiance |
| Propriétaire de l’espace de données | un compte approvisionné qui détient `CanSetParameters`, permission exigée pour enregistrer un espace de données |
| Propriétaire de l’espace de données | une clé d’opérateur que les validateurs acceptent pour les lectures authentifiées ; ce n’est pas la clé du propriétaire |

Les commandes nécessitent également un profil de confiance public. L'opérateur réseau l'exporte pour chaque réseau parent avec `iroha dataspace export-profile`, à partir de la genèse signée, de la clé publique de genèse, des enregistrements de pair des quatre validateurs ainsi que de l'identifiant de réseau, de l'identifiant de chaîne et du discriminant de compte sélectionnés indépendamment. Obtenez-le auprès de l'opérateur par un canal de confiance : les propres réponses d'un point de terminaison ne peuvent pas sélectionner sa racine de confiance. Réutilisez le profil pour de nouveaux déploiements sur ce parent tant que les identités des validateurs et leurs empreintes de compilation et de configuration correspondent toujours. Les lectures réseau authentifiées nécessitent aussi un justificatif d'opérateur distinct, que les validateurs sélectionnés doivent inscrire sur leur liste d'autorisation ; gardez-le séparé de la clé du propriétaire.

### Décrire l’espace de données {#describe-the-dataspace}

Créez `dataspaces/payments.toml` :

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` limite tout ce que vous payez : les baux de noms et toutes les transactions. Le fichier de clé du propriétaire ne doit être lisible que par vous. Un espace de données est privé par défaut, et son nom est pris à bail pour un an.

### Planifier, appliquer et vérifier {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` vérifie les validateurs, vos permissions et vos fonds. Il enregistre ensuite un plan à examiner. Il n’envoie pas de transaction.
- `apply` enregistre l’espace de données, en attribue la propriété et prend son nom à bail.
- `status` lit le résultat sur le réseau et ne soumet jamais rien.

Ces commandes n’utilisent pas de configuration client. Elles conservent leur état dans `~/.iroha-dataspaces`. Gardez ce répertoire : après une expiration, exécutez de nouveau la même commande et elle poursuit la même opération.

L'identité de l'opération dérive du réseau, du propriétaire et du nom de l'espace de données ; un espace de données sur un autre parent, comme Minamoto, nécessite donc sa propre définition, son propre profil de confiance et sa propre opération ; une opération Taira ne peut pas être promue. Consultez le [contrat de déploiement](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) pour l'ensemble des règles de planification et de récupération.

L’opération est terminée lorsque `status` indique `deployment_complete` à `true`. Le nouvel espace de données apparaît alors aussi dans le catalogue public :

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

Le [spécification de déploiement des espaces de données](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) décrit en détail le profil de confiance, la récupération et la vérification. Les opérateurs peuvent aussi vérifier que chaque voie possède son manifeste :

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## Pages connexes {#related-pages}

- [Installer Iroha 3](/fr/get-started/install-iroha.md)
- [Exploiter Iroha 3 avec la CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Prendre en charge les frais d’un espace de données privé](/fr/get-started/private-dataspace-fee-sponsor.md)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
- [Référence de la genèse](/fr/reference/genesis.md)
- [Livre blanc de SORA Nexus](/downloads/sora-nexus-whitepaper.pdf) (PDF, en anglais)
