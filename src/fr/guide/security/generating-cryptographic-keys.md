---
translation_locale: fr
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Générer des clés cryptographiques {#generating-cryptographic-keys}

Utilisez `kagami keys` pour générer les clés des clients, des pairs et des validateurs d’Iroha 3. Pour préparer un nœud entier, utilisez plutôt `kagami node init`. Cette commande crée les clés de validateur, de transport et de streaming ainsi qu’une configuration de départ. Voir [Clés pour le déploiement d’un réseau](/fr/guide/configure/keys-for-network-deployment.md).

## Utilisation de base {#basic-usage}

Depuis la copie de travail du dépôt d’Iroha :

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

Le répertoire parent doit déjà exister, mais pas le répertoire cible. Kagami crée ce dernier de sorte que vous seul puissiez l’ouvrir. `kagami` écrit `public.key` et `private.key` avec le mode `0600` et n’affiche aucune clé. Avec `--pop`, il écrit aussi `pop.hex`.

`--out-dir` refuse par défaut de s’exécuter sur les plateformes où Kagami ne peut pas imposer ces règles d’accès réservé au propriétaire sur le système de fichiers. Le fichier de clé privée est un export non chiffré, pas un signataire de production matériel ou non exportable. Importez-le dans le périmètre de garde approuvé et supprimez l’export selon la procédure du déploiement.

## Algorithmes {#algorithms}

Sans `--algorithm`, Kagami crée une clé ML-DSA-65. Les choix les plus courants sont :

| `--algorithm` | Nom | Utilisation |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | Comptes et validateurs qui doivent résister aux attaques par ordinateur quantique. Les clés et les signatures sont beaucoup plus grandes |
| `ed25519` | Ed25519 | Comptes de client, et identités de transport et de streaming de chaque nœud |
| `secp256k1` | secp256k1 | Comptes de client qui ont besoin de cette courbe, par exemple pour réutiliser des portefeuilles existants |
| `bls_normal` | BLS-normal | Validateurs. C’est la valeur par défaut de `kagami node init` |

Kagami propose aussi `ml-dsa-87`, `aigis-sig2-sm3`, `bls_small` et les jeux de paramètres GOST R 34.10-2012. Il ne génère pas de clés SM2.

Une clé ne fonctionne que sur un réseau qui autorise son algorithme. La liste des algorithmes autorisés pour les comptes est un paramètre sur la chaîne, `crypto_admission_policy_v1`, défini dans la genèse. Vous pouvez la lire sur n’importe quel nœud. La réponse énumère les algorithmes dans `allowed_signing` :

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

Vérifiez les algorithmes exacts pris en charge par votre build avec :

```bash
cargo run --bin kagami -- keys --help
```

## Clés de développement déterministes {#deterministic-development-keys}

Pour des données de test reproductibles, passez une graine de 32 octets encodée sur 64 caractères hexadécimaux. Le préfixe `0x` est accepté mais facultatif :

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

La graine a la même valeur qu’une clé privée. N’utilisez des graines déterministes que pour le développement local et les tests. Omettez `--seed-hex` pour générer une clé de production à partir de l’aléa du système d’exploitation.

## Clés de consensus BLS et preuves de possession {#bls-consensus-keys-and-proofs-of-possession}

Les validateurs utilisent des clés BLS-normal ou ML-DSA-65, et tous les validateurs d’un réseau utilisent le même algorithme. Une preuve de possession (PoP) montre que l’opérateur détient la clé privée. Générez une clé BLS-normal et sa PoP avec :

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` n’est valide qu’avec `bls_normal` et `ml-dsa` ; cette option ajoute `pop.hex` au répertoire de garde. La genèse signée exige une PoP correspondante pour chaque validateur votant. Dans la configuration du pair, `trusted_peers_pop` énumère les validateurs et leurs PoPs. Les pairs de confiance qui ne figurent pas dans cette liste sont des observateurs. Une liste vide ne définit aucun validateur, et un nœud rejette une PoP invalide, répétée ou associée à un pair qui n’est pas de confiance.

## Fichiers produits pour la garde des clés {#custody-output}

`kagami keys` exige `--out-dir` et n’écrit jamais de clé privée sur la sortie standard. Lisez `public.key`, `private.key` et, le cas échéant, `pop.hex` dans le répertoire généré. Chaque fichier contient une seule valeur canonique suivie d’un saut de ligne, ce qui simplifie l’automatisation explicite à partir de fichiers :

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

Pour obtenir l’aide complète de Kagami au format Markdown :

```bash
cargo run --bin kagami -- advanced markdown-help
```
