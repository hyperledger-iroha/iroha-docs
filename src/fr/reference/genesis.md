---
translation_locale: fr
translation_source: /reference/genesis.md
translation_source_hash: fb7cbad1e213e189266d3ed34a21fe60677d1c10c9b892cb3d985044b1e48d61
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Référence de la genèse {#genesis-reference}

Dans la procédure actuelle d’Iroha 3, un manifeste `genesis.json` décrit les premières transactions et les premiers paramètres appliqués au démarrage du réseau.

L’artefact signé distribué aux pairs est un fichier `.nrt` encodé en Norito et produit par `kagami genesis sign`.

Cette page énumère les champs du manifeste et montre comment générer, signer et distribuer un bloc de genèse à la main. Pour un réseau de développement, `kagami localnet up` fait tout cela à votre place. Pour des validateurs répartis sur plusieurs machines, utilisez `kagami node init` et `kagami network create`, comme l’explique le [guide de la genèse](/fr/guide/configure/genesis.md).

## Champs principaux {#main-fields}

Un manifeste de genèse peut définir :

- `chain` pour l’identifiant de la chaîne
- `chain_discriminant` pour le [préfixe de réseau I105](/fr/reference/i105.md) des ID de compte du manifeste
- `executor` pour le chemin facultatif du bytecode de mise à niveau de l’exécuteur
- `ivm_dir` pour les bibliothèques de l’IVM utilisées par les déclencheurs et les mises à niveau
- `consensus_mode` pour le mode de consensus du réseau, `Permissioned` ou `Npos`
- `wire_protocol_version` pour la version du protocole de consensus, qui est `1`
- `consensus_fingerprint` pour une empreinte facultative des paramètres de consensus
- `sumeragi_context` pour les réglages de consensus que tous les nœuds doivent partager, comme l’organisation de la disponibilité des données et les hashs de politique
- `transactions` pour les mises à jour de paramètres, les instructions, les déclencheurs et la topologie, dans l’ordre
- `crypto_admission_policy` pour les algorithmes de signature que les comptes peuvent utiliser ; ce champ est obligatoire

Dans `transactions`, les entrées de topologie associent les ID de pairs et leurs PoPs :

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

Une PoP, ou preuve de possession, montre que le pair détient la clé privée de son identité de validateur. Elle peut manquer pendant que vous modifiez le manifeste, mais elle doit être présente avant la signature. La topologie doit contenir exactement `3f + 1` validateurs, de 4 à 31.

## Générer un manifeste {#generate-a-manifest}

Utilisez Kagami pour générer un modèle :

```bash
cargo run -p iroha_kagami -- genesis generate \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

Répétez `--allowed-signing` pour chaque algorithme de la politique. Kagami n’ajoute rien de ce que vous omettez. Utilisez `--profile` avec `iroha3-dev`, `iroha3-taira` ou `iroha3-nexus` pour sélectionner l’ID de chaîne, la cadence des blocs et le mode de consensus d’un réseau connu.

Pour l’espace de données public de SORA Nexus, `npos` est le mode de consensus attendu. Les autres déploiements d’Iroha 3 peuvent utiliser le mode à permissions ou NPoS selon le profil cible.

## Signer le manifeste {#sign-the-manifest}

Après avoir modifié et validé le JSON, signez-le pour obtenir un bloc `.nrt` déployable :

```bash
cargo run -p iroha_kagami -- genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` lit la clé publique de genèse dans le manifeste et utilise la clé privée d’un fichier ordinaire à lien unique, détenu par son propriétaire, pour produire le bloc signé déployable. Le fichier doit contenir un seul multihash canonique de clé privée suivi d’un saut de ligne ; Kagami rejette les liens symboliques et les modes autres que `0600`. Les clés privées brutes ne sont pas acceptées sur la ligne de commande. Le résultat est le fichier auquel les pairs doivent se référer dans leur configuration.

`genesis.expected_hash` contient l’ID du réseau : le hash vérifié du bloc de genèse signé. Envoyez-le aux opérateurs de nœud et aux utilisateurs des clients par un canal auquel ils font confiance. Il permet à chacun de confirmer qu’un bloc de genèse appartient bien au réseau prévu.

## Configurer `iroha3d` {#configure-iroha3d}

Indiquez au démon le bloc de genèse signé :

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

Le hash attendu est obligatoire, même lorsque le nœud dispose du fichier signé. Définissez soit `expected_hash_file`, soit `expected_hash`. Les clients utilisent le même fichier comme `network_id_file`.

## Outils connexes {#related-tools}

| Commande | Rôle |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | Vérifier un manifeste et signaler les identifiants non valides |
| `kagami genesis validate-prepared` | Vérifier qu’un manifeste, un bloc signé, un signataire et un ID de réseau vont ensemble |
| `kagami genesis normalize` | Développer un manifeste et afficher les transactions finales dans l’ordre |
| `kagami genesis embed-pop` | Ajouter des preuves de possession à un manifeste |
| `kagami genesis materialize` | Compléter un modèle source avec l’actif que les validateurs NPoS mettent en jeu |
| `kagami verify` | Vérifier un manifeste par rapport à un profil nommé |
| `kagami localnet generate` | Générer un ensemble local complet avec une genèse signée |
| `cargo xtask kagami-profiles` | Générer les ensembles des profils nommés |

Pour l’implémentation du générateur et le détail des commandes, voir le [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami/README.md).
