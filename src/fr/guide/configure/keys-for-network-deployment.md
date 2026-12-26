---
translation_locale: fr
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: 6f023150bc7e1b726eb3ce865e3216600bd70e9521060ec1762cf656c9548a55
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Clés pour le déploiement d’un réseau {#keys-for-network-deployment}

Chaque réseau a besoin de clés distinctes pour les clients, les validateurs, les connexions entre pairs et la signature de la genèse. Cette page répertorie les clés, l’emplacement de chacune et la façon de les créer.

## Où les clés sont utilisées {#where-keys-are-used}

| Clé | Algorithme | Emplacement de la clé privée | Emplacement de la clé publique |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Identité du validateur | BLS-normal ou ML-DSA-65 | `<data_dir>/secrets/validator.key` | `public_key` dans le fichier du nœud, et `trusted_peers` dans `network.toml` |
| Identité de transport | Ed25519 | `<data_dir>/secrets/transport.key` | Dérivée de la clé privée |
| Identité de streaming | Ed25519 | `<data_dir>/secrets/streaming.key` | Dérivée de la clé privée |
| Clé de signature de la genèse | ML-DSA-65 ou Ed25519 | `secrets/genesis.private_key` du réseau créé | `[genesis].public_key` dans `network.toml` |
| Clé du compte client | Tout algorithme autorisé par le réseau | `private_key_file` ou `private_key` dans `client.toml` | `[account].public_key`, et le compte enregistré sur la chaîne |

Un fichier de nœud ne contient aucune clé privée. `iroha3d` n’accepte un fichier de clé que s’il s’agit d’un fichier ordinaire doté d’un seul lien et lisible uniquement par son propriétaire. Il crée au premier démarrage la clé de transport ou de streaming manquante. Il ne crée ni ne remplace jamais `validator.key`.

Chaque validateur a aussi une preuve de possession dans `trusted_peers_pop`. Elle prouve que l’opérateur détient la clé privée du validateur. Les deux modes de consensus en exigent une pour chaque validateur :

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

Un pair de confiance sans preuve est un observateur. Si la liste est vide, il n’y a aucun validateur.

## Réseaux locaux {#local-networks}

Pour les déploiements locaux ou de test, laissez Kagami générer tous ces fichiers ensemble :

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

## Réseaux sur des machines distinctes {#networks-on-separate-machines}

Créez les clés de chaque validateur sur la machine qui les utilisera. Sur chaque hôte :

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

Cette commande écrit les trois clés du nœud dans `./node/secrets/` et un fichier de départ `./node/config.toml`. Elle refuse de remplacer des clés existantes. Les dernières lignes de la sortie comprennent une ligne `validator:` qui ne contient que des valeurs publiques. Envoyez cette ligne à la personne qui crée le réseau, laquelle exécute ensuite :

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

Cette commande crée la clé de signature de la genèse et une clé de compte d’opérateur dans `./network/secrets/`. Ne distribuez jamais ce répertoire. Les fichiers dont chaque nœud a besoin ne contiennent aucune clé privée. Voir [Gestion des pairs](/fr/guide/configure/peer-management.md#create-the-first-validators) pour la procédure complète, y compris le premier démarrage.

Pour préparer un observateur pour le réseau Sora Nexus existant, utilisez la procédure guidée :

```bash
cargo run --bin kagami -- wizard
```

## Générer des paires de clés individuelles {#generate-individual-key-pairs}

Utilisez `kagami keys` pour créer des clés isolées :

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --out-dir ./client-key
```

Sans `--algorithm`, la commande crée une clé ML-DSA-65.

Pour les clés d’un validateur, incluez une preuve de possession. `--pop` fonctionne avec `bls_normal` et `ml-dsa` :

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

N’utilisez `--seed-hex` qu’avec un secret hexadécimal d’exactement 32 octets, pour des données de test de développement reproductibles. Pour un déploiement en production, omettez cette option afin que Kagami utilise l’aléa du système d’exploitation, puis déplacez l’export non chiffré de la clé privée dans le périmètre de garde approuvé. La commande n’affiche jamais de clés privées.

## Cohérence entre les pairs {#peer-consistency}

Tous les validateurs doivent s’accorder sur la même genèse signée, les mêmes clés publiques de pairs de confiance et les mêmes preuves de possession des validateurs. Donner à chaque nœud le même `network.toml` le garantit. Une seule clé de pair manquante ou discordante peut empêcher le réseau de démarrer ou d’atteindre le consensus.

Un réseau a besoin d’au moins quatre validateurs, et leur nombre doit être de la forme `3f + 1` : 4, 7, 10 et ainsi de suite jusqu’à 31. Chaque pair doit avoir sa propre clé privée, mais toutes les configurations de pair doivent contenir le même ensemble de pairs de confiance.

## Comptes clients {#client-accounts}

Le compte client indiqué dans `client.toml` doit déjà exister sur la chaîne. Il peut être enregistré par le manifeste de genèse ou par une transaction ultérieure. Évitez d’utiliser l’identité de signature de la genèse comme compte d’application durable ; les privilèges de genèse ne s’appliquent que pendant le tour de genèse, et les clients de production doivent utiliser leurs propres comptes et rôles.
