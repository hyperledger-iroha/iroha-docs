---
translation_locale: fr
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Tutoriels des SDK {#sdk-tutorials}

Ces pages résument les points d’entrée des clients Iroha 3 fournis par l’espace de travail principal, avec les noms de paquets canoniques, les chemins d’installation et des points de départ minimaux.

## Ordre recommandé {#recommended-order}

1. [Installer Iroha 3](/fr/get-started/install-iroha.md)
2. [Lancer Iroha 3](/fr/get-started/launch-iroha.md)
3. Choisissez un SDK :
   - [Rust](/fr/guide/tutorials/rust.md)
   - [Python](/fr/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/fr/guide/tutorials/javascript.md)
   - [Kotlin, Android et Java](/fr/guide/tutorials/kotlin-java.md)
   - [Swift et iOS](/fr/guide/tutorials/swift.md)
   - [C# et .NET](/fr/guide/tutorials/csharp.md)
4. Consultez les [applications d’exemple](/fr/guide/tutorials/sample-apps.md) lorsque vous voulez une application cliente complète comme référence.
5. Utilisez l’[autorisation Kaigi](/fr/guide/tutorials/kaigi.md) pour intégrer des actions du cycle de vie des réunions, liées à une preuve, à l’état authentifié du registre.
6. Commencez la [visite guidée du langage Kotodama](/fr/guide/tutorials/kotodama.md) pour écrire des contrats, puis utilisez les [paquets Musubi](/fr/guide/tutorials/musubi.md) pour des bibliothèques de sources Kotodama réutilisables, avec des dépendances de registre sur la chaîne épinglées.

## Choisir un SDK {#choose-an-sdk}

Compilez chaque SDK à partir de la même révision des sources que le nœud auquel vous vous connectez.

| SDK | Paquet | Prérequis | Algorithmes de clé pour la signature |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | tous ceux qu’active la compilation de `iroha` |
| Python | `iroha-python` | Python 3.10 ou ultérieur | Ed25519 pour les transactions avec devis ; autres algorithmes par les utilitaires cryptographiques |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | ML-DSA-65 par défaut, Ed25519 et d’autres |
| Kotlin et Java | `core-jvm`, `client-android` | Niveau d’API Java 8, ou API Android 24 | ML-DSA-65, Ed25519 et d’autres |
| Swift | `IrohaSwift` | iOS 15 ou macOS 12, outils Swift 5.9 | ML-DSA-65 par défaut, Ed25519 et d’autres |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 uniquement |

À l’exception du crate Rust, chaque SDK utilise une bibliothèque native compilée à partir des sources d’Iroha pour tout ou partie de son travail sur les comptes, l’encodage et la signature. Chaque page indique ce qui en a besoin.

## L’exemple commun {#the-shared-example}

Chaque page de SDK utilise le même petit programme :

1. Se connecter à un point de terminaison Torii.
2. Lire le statut du nœud et les soldes d’un compte.
3. Transférer une unité d’un actif.
4. Attendre que la transaction soit `Applied`.
5. Vérifiez que le nouveau destinataire possède `1 XOR`.

Une transaction désigne le réseau auquel elle est destinée ; un client a donc besoin de trois valeurs en plus du point de terminaison : l’ID de réseau, une clé privée et le compte que cette clé contrôle. L’ID de réseau est le hash du bloc de genèse du réseau. Ce n’est pas l’UUID `chain` de la configuration du client.

### Exécuter le transfert {#run-the-transfer}

Compilez d’abord le SDK. Pour JavaScript, utilisez une copie propre du dépôt afin que la compilation du composant natif enregistre l’état du code source sans modifications. Si vous utilisez la CLI, ignorez le SDK.

Démarrez le [réseau généré](/fr/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). Enregistrez l’archive à la racine du dépôt Iroha.

[Télécharger les projets avec leur code source](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Exécutez les commandes d’un seul onglet avec Python 3.11 ou ultérieur. Chaque exécution envoie `1 XOR` à un nouveau destinataire.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

Vérifiez les deux dernières lignes. Pour contrôler le solde séparément, remplacez `<RECIPIENT>` par l’adresse affichée.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### Préparer un réseau local {#prepare-a-local-network}

La configuration suivante sert uniquement à exécuter des extraits de code individuels.

[Générez et démarrez un réseau local](/fr/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), puis créez une clé de destinataire et exportez les valeurs que lisent les exemples. Le client généré possède une clé Ed25519 et un solde XOR approvisionné :

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

`802620` signale une clé privée Ed25519 dans la configuration, et `ed0120` une clé publique Ed25519. Les 64 chiffres hexadécimaux qui suivent chaque préfixe forment la clé brute que les SDK acceptent. L’actif est le XOR, qui paie aussi les frais de réseau sur ce réseau. Avec la politique de compte par défaut, le transfert crée le compte du destinataire.

::: warning
Ne placez que des clés jetables dans les variables d’environnement. Une application de production charge sa clé depuis un magasin de clés ou un gestionnaire de secrets.
:::

### Ce que signifie « terminé » {#what-done-means}

Une requête HTTP acceptée n’est pas une transaction terminée. Tous les SDK ne signalent la réussite qu’une fois que l’état global du nœud indique la transaction comme `Applied` dans un bloc. `Rejected` et `Expired` sont des échecs définitifs.

Si la connexion est coupée après la soumission, le résultat est inconnu. Conservez le hash de la transaction et demandez son statut. Ne construisez pas et n’envoyez pas une seconde transaction : les deux pourraient être appliquées.

## Exemples {#samples}

L’espace de travail en amont contient des recettes JavaScript, des projets d’exemple Swift/iOS et Android, ainsi que des exemples console C#.

- [Vue d’ensemble des applications d’exemple](/fr/guide/tutorials/sample-apps.md)
- [Autorisation Kaigi dans une application JavaScript](/fr/guide/tutorials/kaigi.md)
- [Déterminisme et aléa dans Kotodama](/fr/guide/tutorials/randomness.md)

## Source de référence {#source-of-truth}

Toutes les pages sur les SDK de cette section proviennent de l’espace de travail en amont actuel :

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (miroir Java de l’interface Android conçue d’abord pour Kotlin)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

En cas de doute, préférez le README et les métadonnées de paquet de ces répertoires ; ils décrivent la révision des sources que vous compilez.
