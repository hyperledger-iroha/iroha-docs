---
translation_locale: fr
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Genèse {#genesis}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

La genèse définit l’état initial de la chaîne. La source modifiable est un manifeste JSON, et un nœud Iroha 3 utilise un fichier Norito signé. Le hash du bloc de ce fichier signé est l’ID de réseau ; deux réseaux dont les fichiers de genèse diffèrent sont donc des réseaux différents, même s’ils utilisent le même ID de chaîne.

::: details Modèle source de genèse par défaut (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## Fichiers {#files}

Le dépôt en amont fournit un modèle source incomplet dans `defaults/genesis.template.json`. Un fichier `.template.json` ne peut être ni validé, ni signé, ni utilisé par un nœud. Les réseaux générés par Kagami écrivent un manifeste complet et le fichier signé dans le répertoire de sortie :

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`kagami localnet generate` et `kagami network create` écrivent tous deux les fichiers suivants :

| Fichier | Contenu | Qui en a besoin |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | Manifeste modifiable | La personne qui crée le réseau |
| `genesis.signed.nrt` | Bloc de genèse signé | Chaque nœud |
| `genesis.expected_hash` | ID de réseau, sur une ligne | Chaque nœud et chaque client |
| `genesis.public_key` | Clé qui vérifie la signature de la genèse | Chaque nœud, via `[genesis]` |
| `nexus-amx-context.v1.bin` | Réglages SORA Nexus couverts par la signature | Chaque nœud, pour des messages d’erreur lisibles |
| `genesis.private_key` | Clé de signature, dans `secrets/` pour `network create` | Personne d’autre que le créateur ; à garder hors ligne |

Le `README.md` généré dans ce répertoire indique les fichiers exacts et les commandes de lancement du profil sélectionné.

## Configuration du pair {#peer-configuration}

Les pairs indiquent le fichier de genèse signé dans la section `[genesis]`. Pour un réseau créé avec `kagami network create`, cette section se trouve dans le fichier partagé `network.toml` :

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

Utilisez `expected_hash = "hash:..."` pour écrire la valeur dans le fichier lui-même. Un nœud qui a le mauvais fichier de genèse refuse de démarrer.

Tous les pairs du réseau doivent s’accorder sur le fichier de genèse signé, son hash attendu et la clé publique de genèse.

## Ce que la genèse fixe {#what-genesis-fixes}

La genèse s’exécute une seule fois, comme bloc 1. Elle contient :

- l’ID de chaîne et le mode de consensus, `permissioned` ou `npos`
- les premiers validateurs, avec une preuve de possession pour chaque clé
- la cadence des blocs, qui ne peut plus changer ensuite
- les premiers comptes, actifs, permissions et paramètres de la chaîne
- un engagement sur les réglages de consensus des configurations `nexus`, `gov` et `oracle` de chaque nœud

La liste des validateurs doit contenir exactement `3f + 1` pairs, de 4 à 31. Voir [Configuration et gestion](/fr/guide/configure/overview.md) pour savoir comment un nœud vérifie son propre fichier par rapport à la genèse signée.

## Signer la genèse {#signing-genesis}

Si vous modifiez un manifeste à la main, validez-le et signez-le avant de démarrer les pairs :

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` désigne le fichier de nœud d’un validateur, accessible uniquement à son propriétaire. Passez cette option pour que la signature couvre les réglages utilisés par vos nœuds. Le fichier ne doit pas utiliser `extends`. Écrivez dans un nouveau répertoire, car Kagami refuse de remplacer un `genesis.expected_hash` qui contient un autre ID. Copiez les trois fichiers de sortie sur chaque nœud, et donnez `genesis.expected_hash` aux clients. Chaque signature comporte une heure de création ; signer de nouveau le même manifeste crée donc un nouvel ID de réseau.

`GENESIS_PRIVATE_KEY_FILE` doit être un fichier ordinaire détenu par son propriétaire, en mode `0600`, doté d’un seul lien et contenant un seul multihash canonique de clé privée suivi d’un saut de ligne final. Kagami rejette les liens symboliques et n’accepte jamais de clé privée de genèse brute sur la ligne de commande.

Dans les deux modes de consensus, le manifeste doit énumérer les validateurs avec une preuve de possession pour chaque clé. `kagami localnet generate` et `kagami network create` gèrent ces détails automatiquement.

## Finaliser une nouvelle genèse {#recommitting-genesis}

Un pair ne finalise la genèse que lorsque son stockage est vide. Pour tester une nouvelle genèse, arrêtez les pairs et générez un nouveau réseau local dans un répertoire vierge. Ne supprimez pas seulement le répertoire d’état : un validateur généré ne peut déclarer qu’une seule fois que sa clé est nouvelle, et il refuse ensuite de démarrer avec un historique vide.

Vous ne pouvez pas remplacer la genèse d’un réseau en fonctionnement. Une genèse signée différente définit un réseau différent, dont les nœuds rejettent les blocs et les connexions de l’ancien réseau.
