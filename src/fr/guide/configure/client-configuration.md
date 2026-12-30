---
translation_locale: fr
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Configuration du client {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Les clients CLI et SDK d’Iroha utilisent une configuration TOML. Le dépôt fournit la valeur par défaut actuelle dans `defaults/client.toml` ; les réseaux locaux générés écrivent aussi un `client.toml` correspondant dans leur répertoire de sortie.

::: details Modèle de configuration du client

<<< @/snippets/client.template.toml

:::

## Créer une configuration client {#build-a-client-configuration}

Choisissez un réseau et téléchargez un modèle de départ. Remplacez les espaces réservés sur votre propre machine. Vérifiez les identifiants de la chaîne et du réseau auprès de l'opérateur. Conservez la clé privée dans un fichier séparé.

<ClientTemplate />

## Champs principaux {#core-fields}

Au minimum, une configuration client identifie la chaîne, le réseau, le point de terminaison Torii et le compte signataire :

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` sélectionne la chaîne à laquelle appartiennent les transactions soumises.
- `network_id_file` désigne le fichier `genesis.expected_hash` que Kagami écrit à côté de la genèse signée. Pour écrire la valeur dans le fichier de configuration lui-même, utilisez `network_id = "hash:..."`. Définissez exactement l’un des deux. L’ID de réseau provient du bloc de genèse ; il permet donc de distinguer deux réseaux qui partagent le même ID de chaîne.
- `network_id` est l'identité réseau dérivée de la genèse à laquelle toute requête signée est liée. Configurez exactement l'un des deux paramètres `network_id` ou `network_id_file` ; un nœud publie cette valeur à `GET /v1/accounts/capabilities`.
- `torii_url` désigne l’API HTTP Torii du pair.
- `[account].chain_discriminant` sélectionne le préfixe de réseau des [adresses de compte I105](/fr/reference/i105.md). Pour un réseau SORA public, vous pouvez écrire `profile = "taira"` ou `profile = "minamoto"` à la place.
- `[account].public_key` et la clé privée correspondante signent les transactions. Définissez exactement l’un des champs `private_key_file` et `private_key`. Un fichier de clé doit être un fichier ordinaire que seul son propriétaire peut lire.

Les clés inconnues sont rejetées. Un ID de compte n’a pas de domaine ; `[account]` n’a donc pas de champ `domain`.

Le compte doit déjà exister sur la chaîne. Pour le réseau local par défaut, le manifeste de genèse fourni s’en charge.

## Authentification de base {#basic-authentication}

La section facultative `[basic_auth]` ajoute un en-tête HTTP `Authorization` aux requêtes du client. Les pairs Iroha n’interprètent pas directement ces identifiants d’accès ; utilisez-les lorsque Torii se trouve derrière un proxy inverse comme Nginx.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Paramètres de transaction {#transaction-settings}

Le comportement des transactions se configure dans la section `[transaction]` :

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` est la durée de vie de la transaction en millisecondes.
- `status_timeout_ms` détermine combien de temps le client attend le statut de la transaction.
- `nonce = true` demande au client d’inclure un nonce, afin que des transactions répétées produisent des hashs différents.

Les valeurs indiquées sont les valeurs par défaut. `time_to_live_ms` doit être d’au moins 1000, et `status_timeout_ms` ne peut pas être supérieur à `time_to_live_ms`.

La configuration n’indique pas qui paie les frais de transaction. Avec la CLI, choisissez le payeur dans chaque commande qui soumet une transaction, par exemple `--fee-payer authority`.

## Remplacements par variables d’environnement {#environment-overrides}

Le SDK et la CLI lisent les variables suivantes. Une variable définie l’emporte sur le fichier :

| Variable | Champ |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Paramètres de la file d’attente Connect {#connect-queue-settings}

La CLI `iroha` lit aussi une section facultative `[connect]` pour l’état local des files d’attente :

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

La CLI utilise ce répertoire pour inspecter et exporter les diagnostics de file d’attente d’[Iroha Connect](/fr/cookbook/wallet-connect.md). La valeur par défaut est `~/.iroha/connect`. Cette section appartient à la CLI : un programme qui charge le même fichier avec le SDK Rust doit d’abord la supprimer.

## Générer des configurations {#generating-configurations}

Pour des réseaux locaux jetables, préférez Kagami, qui écrit des configurations Iroha 3, une genèse, des scripts et un README cohérents entre eux :

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Démarrez les pairs avec `bash ./localnet/start.sh`, puis utilisez avec la CLI le fichier `./localnet/client.toml` généré :

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Pour un réseau de machines distinctes, `kagami network create` écrit un `client.toml` pour le compte de l’opérateur. Voir [Clés pour le déploiement d’un réseau](/fr/guide/configure/keys-for-network-deployment.md).
