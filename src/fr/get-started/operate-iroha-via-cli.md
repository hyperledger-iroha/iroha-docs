---
translation_locale: fr
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Exploiter Iroha 3 avec la CLI {#operate-iroha-3-via-cli}

Le binaire `iroha` est le client en ligne de commande d’Iroha 3. Utilisez-le pour interroger l’état du registre, soumettre des transactions et inspecter les points de terminaison d’opérateur.

## 1. Prérequis {#_1-prerequisites}

Démarrez d’abord un réseau local :

- [Lancer Iroha 3](./launch-iroha.md)

Les exemples ci-dessous supposent que `iroha` se trouve dans votre `PATH` et utilisent la configuration client générée par le réseau local créé dans [Lancer Iroha 3](./launch-iroha.md) :

```bash
./localnet/client.toml
```

## 2. Configuration de base de la CLI {#_2-basic-cli-setup}

Affichez l’aide de premier niveau :

```bash
iroha --help
```

Chaque groupe et chaque commande a sa propre aide, par exemple `iroha ledger asset --help`. La CLI est organisée en groupes de commandes de premier niveau :

| Groupe | À utiliser pour |
| --- | --- |
| `account` | les comptes, leurs métadonnées, rôles, permissions et historique |
| `ledger` | les domaines, actifs, NFT, rôles, paramètres, comptes multisignatures, blocs et événements |
| `tx` | le statut des transactions, les lots et les utilitaires de transaction |
| `explorer` | les flux de l’explorateur, avec filtres et pagination |
| `trigger` | l’enregistrement, l’inspection et l’exécution des déclencheurs |
| `contract` | le code des contrats, les alias, les appels, les vues et le débogage local |
| `app` | les utilitaires de l’API d’application, comme la configuration des alias et la gouvernance |
| `dataspace` | la planification, l’application et la vérification de la définition d’un espace de données |
| `ops` | les diagnostics d’opérateur |
| `taira` | le réseau de test Taira : diagnostics, faucet et intégration de comptes |
| `tools` | la conversion d’adresses, les utilitaires de clés et d’autres outils de développement |
| `offline`, `soracloud`, `sccp` | les encodeurs et rapports hors ligne, les services applicatifs SoraCloud, ainsi que les transferts et preuves SORA entre chaînes |

Les options globales se placent avant le nom du groupe :

| Option | Effet |
| --- | --- |
| `--config <PATH>` | sélectionne la configuration du client |
| `--fee-payer authority` | le compte signataire paie les frais de transaction ; chaque transaction soumise exige un payeur de frais explicite |
| `--output-format text` ou `json` | choisit le format de sortie ; par défaut, texte dans un terminal et JSON dans un tube (pipe) |
| `--machine` | mode d’automatisation strict : sortie JSON et aucune configuration de repli |

Pour laisser un sponsor payer à votre place, utilisez `--fee-payer sponsor` avec `--fee-program` et `--fee-program-revision` du sponsor.

## 3. Essayer le réseau de test public Taira {#_3-try-the-public-taira-testnet}

Vous pouvez essayer des vérifications en lecture seule sur Taira avant de lancer un pair local ou de créer un signataire. Ces commandes utilisent les routes JSON publiques de Torii et ne dépensent pas de XOR de test.

Vérifiez le statut de Taira :

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Listez les domaines visibles par un lecteur non authentifié :

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Listez quelques définitions d’actifs et leur offre actuelle :

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Si vous disposez du binaire `iroha` actuel, exécutez l’utilitaire de diagnostic de Taira :

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Ne créez `taira.client.toml` que lorsque vous êtes prêt à tester des commandes signées. Voir [Se connecter aux espaces de données SORA Nexus](/fr/get-started/sora-nexus-dataspaces.md) pour la configuration et [Obtenir des XOR de test sur Taira](/fr/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) pour le faucet. N’exécutez pas de commandes d’écriture sur Taira tant que le faucet n’a pas approvisionné le compte.

Une fois le solde visible, envoyez une petite transaction :

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Commandes de base du registre {#_4-basic-ledger-commands}

Listez tous les domaines :

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Les commandes de liste partagent les mêmes options : `--filter`, `--sort`, `--select`, `--limit` et `--cursor`. Par exemple, affichez les définitions d’actifs avec seulement deux champs :

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Lisez le solde en XOR du compte client :

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Envoyez une simple transaction ping :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Une commande qui soumet une transaction obtient un devis de frais, signe, soumet et attend que la transaction soit appliquée. Le reçu contient son `hash`. Utilisez-le pour retrouver la transaction :

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Lisez un bloc récent ou abonnez-vous aux événements de bloc :

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` affiche chaque événement en Norito encodé en Base64. Pour lire les événements au format JSON, utilisez la [route du flux d’événements](/fr/cookbook/stream-events.md).

### Créer un domaine {#create-a-domain}

Un domaine est un nom pris à bail ; `ledger domain` n’a donc pas de commande `register`. Le portefeuille Musubi établit le devis du loyer pour un an, le paie et enregistre le domaine au nom de votre compte :

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` copie le signataire dans le stockage de portefeuille privé de Musubi sous le nom `local`. Sans `--wallet`, les deux commandes utilisent le portefeuille nommé `default`.

Le client `iroha` peut faire la même chose à partir d’une intention JSON que vous examinez d’abord. L’[API du registraire SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) décrit cette intention. Appliquez le plan dans la minute, ou créez-le de nouveau :

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

L’intention fixe l’ID de l’espace de données, le compte propriétaire canonique, la durée du bail et la garde du devis en cours. Ne recopiez pas à la main les valeurs de garde d’un autre réseau.

## 5. Commandes d’opérateur {#_5-operator-commands}

Les commandes d’opérateur liées au consensus exigent une clé que les validateurs acceptent. Ne la placez pas dans `client.toml` et transmettez explicitement le fichier réservé à son propriétaire. Le chemin doit être absolu. Le réseau local généré contient une telle clé :

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Diagnostics indicatifs, qui ne font pas foi, de la file d’attente, du pipeline, de l’élection et des voies :

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Voies de consensus et état de ce nœud dans chacune :

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Éléments de preuve enregistrés sur le comportement fautif de validateurs :

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

Certaines commandes d’opérateur, comme `ops sumeragi params`, exigent aussi un nœud doté du [profil de télémétrie](/fr/reference/torii-endpoints.md#telemetry-profiles) `developer` ou `full`. Le réseau local généré utilise `extended`. Pour lire les paramètres de la chaîne sans clé d’opérateur, utilisez :

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Étapes suivantes {#_6-where-to-go-next}

- [Recettes](/fr/cookbook/)
- [Tutoriels des SDK](/fr/guide/tutorials/)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
- [Utiliser les binaires d’Iroha](/fr/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Pour écrire la référence complète des commandes dans un fichier Markdown, exécutez :

```bash
iroha tools markdown-help > ./iroha-cli.md
```
