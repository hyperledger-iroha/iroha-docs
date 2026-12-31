---
translation_locale: fr
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

`iroha3d` est le démon de pair standard d’Iroha 3. Le paquet Cargo s’appelle `irohad` ; lancez donc le binaire depuis une copie de travail du dépôt avec :

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

Cette page énumère les options que les opérateurs utilisent pour démarrer, vérifier et récupérer un nœud.

Pour le réseau de test public Taira, l’image de version utilise `iroha3d_taira`. Il accepte la même CLI, mais impose en plus le profil Taira canonique de chaîne, de validateur, de stockage et de signataire d’exécution. Validez une configuration Taira sans ouvrir les identifiants d’accès d’exécution comme suit :

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Utilisez la version fournie par l’opérateur du profil canonique de Taira ; le modèle enregistré contient encore des espaces réservés au déploiement. Ne lui substituez pas les paramètres génériques de SORA Nexus ni les paramètres SoraFS de production lorsque vous effectuez des tests sur Taira.

## `--config` {#arg-config}

- **Type :** chemin de fichier
- **Alias :** `-c`

Chemin de la [configuration du pair](/fr/reference/peer-config/index.md).

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **Type :** chemin de fichier

Manifeste de genèse JSON facultatif, utilisé pour la validation du consensus.

## `--check-config` {#arg-check-config}

Valide la configuration résolue et les éléments de genèse disponibles, puis se termine sans ouvrir de socket réseau. Le démon affiche `Ready` lorsque la configuration et la genèse sont valides, ou `Pending` lorsque la configuration est valide mais que le bloc de genèse n’est pas disponible localement. Comme lors d’un démarrage réel, une identité de transport SoraNet ou de streaming manquante est d’abord créée.

Ajoutez `--json` pour afficher les valeurs de compatibilité du build et de la configuration sous la forme d’un seul objet JSON.

## `--check-storage` {#arg-check-storage}

- **Type :** indicateur
- **Incompatible avec :** `--check-config`

Lit le stockage de blocs d’un nœud arrêté sans le modifier, affiche le bloc stocké le plus récent sous la forme d’un seul objet JSON et se termine par une erreur lorsqu’un bloc ne peut pas être lu. La vérification refuse un stockage détenu par un nœud en cours d’exécution.

## `--check-replay` {#arg-check-replay}

- **Type :** indicateur
- **Incompatible avec :** `--check-config`, `--check-storage`

Copie le stockage d’un nœud arrêté dans un répertoire temporaire, y restaure l’instantané le plus récent et exécute de nouveau chaque bloc ultérieur. La commande affiche le résultat sous la forme d’un seul objet JSON et se termine par une erreur lorsqu’un bloc ne reproduit pas son résultat certifié. Exécutez-la avec un nouveau build d’`iroha3d` avant de mettre un nœud à niveau.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **Type :** indicateur

Déclare que les clés de consensus de ce nœud n’ont jamais signé pour cette chaîne. Sumeragi conserve un enregistrement de sûreté pour chaque clé et ne signe rien avant d’avoir établi que cet enregistrement n’a pas été perdu. Passez cette option une seule fois, au premier démarrage d’une nouvelle clé. Ne la passez jamais après une perte de données.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **Type :** indicateur
- **Incompatible avec :** `--sumeragi-assert-fresh-key` et les options de vérification

Met de côté les enregistrements de sûreté restaurés, afin que le nœud vérifie son historique auprès d’autres validateurs avant de signer. Passez cette option une seule fois après avoir restauré ou cloné une image disque qui contient ces enregistrements, ou en cas de doute. Restaurez au plus `f` validateurs à la fois dans un comité de `3f + 1`.

## Points de contrôle de l’environnement d’exécution {#runtime-checkpoints}

Un paquet de point de contrôle permet à un nouveau nœud de démarrer à partir d’un état récent au lieu d’exécuter toute la chaîne.

- `--receive-runtime-checkpoint-from <URL>` télécharge un paquet depuis l’adresse Torii d’un autre nœud, le vérifie et rejoue le bloc suivant sur une copie.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` sélectionne un nouveau répertoire privé pour le paquet.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` fournit le jeton d’API lorsque l’autre nœud en exige un.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` crée un paquet à partir d’un point de contrôle que ce nœud a conservé.

Ces commandes ne démarrent pas le nœud.

## `--trace-config` {#arg-trace-config}

- **Type :** indicateur
- **Environnement :** `TRACE_CONFIG`

Active les journaux de trace pendant la lecture et l’analyse des couches de configuration.

## `--config-blake3` {#arg-config-blake3}

- **Type :** empreinte BLAKE3 hexadécimale de 64 chiffres
- **Nécessite :** `--config`

Exige que les octets du fichier de configuration correspondent à l’empreinte fournie. Un fichier dont l’intégrité est ainsi liée doit être aplati ; il ne peut pas contenir `extends`.

## `--terminal-colors` {#arg-terminal-colors}

- **Type :** booléen, passé sous la forme `--terminal-colors=true` ou `--terminal-colors=false`
- **Par défaut :** détection des capacités du terminal
- **Environnement :** `TERMINAL_COLORS`

Contrôle la coloration ANSI de la sortie.

## `--language` {#arg-language}

- **Type :** chaîne

Remplace la langue du système utilisée pour les messages du démon.

## `--sora` {#arg-sora}

- **Type :** indicateur
- **Environnement :** `IROHA_SORA_PROFILE`

Active le profil SORA Nexus utilisé par SoraFS, la négociation SoraNet et le consensus à plusieurs voies. Une topologie SORA Nexus que vous configurez explicitement est conservée. Le lanceur Taira est toujours appelé avec cette option.

## Remplacement des réglages FastPQ {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` et `--fastpq-poseidon-mode <MODE>` n’acceptent que `cpu` ou `gpu`. Les autres options remplacent des libellés de télémétrie :

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

Par exemple :

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## Exportations et répétitions hors ligne {#offline-exports-and-rehearsals}

Ces options s’adressent aux opérateurs de réseau et aux auditeurs. Aucune d’elles ne démarre le nœud. Sauf indication contraire dans le tableau, elles s’exécutent avec `--check-replay`, qui travaille sur une copie du stockage d’un nœud arrêté.

| Option | Résultat |
| --- | --- |
| `--export-taira-history` | l’index de rejeu Taira et les blocs d’origine, dans un nouveau répertoire privé |
| `--attest-runtime-floor <HEIGHT>` | une déclaration signée sur un point de contrôle conservé ; c’est une action distincte, qui ne peut pas s’exécuter avec `--check-replay` |
| `--rehearse-sorafs-repair`, `--repair-execution-time-ms` | exécute une transaction de réparation SoraFS signée sur l’état temporaire |
| `--rehearse-taira-activation`, `--rehearse-taira-sponsor-stage`, `--rehearse-taira-keyed-state` | exécute sur l’état temporaire les modifications Taira programmées, avec des clés jetables |
| `--recover-stock-row`, `--stock-row-output` | la preuve publique d’une session Stock |
| `--runtime-addition-review-request`, `--runtime-addition-review-output` | un paquet d’inspection pour une mise à niveau des autorités SoraFS |
| `--world-payout-export-request`, `--world-payout-export-output` | un enregistrement de frais existant avec les preuves d’état et de finalité qui l’étayent |
| `--ironwood-context-export-request`, `--ironwood-context-export-output` | les enregistrements d’état Ironwood d’origine, réservés à l’opérateur |
| `--fee-evidence-anchor-range`, `--fee-evidence-anchor`, `--fee-evidence-anchor-sha256`, `--fee-evidence-output` | une ancre de confiance ou une preuve établie à partir d’enregistrements de frais certifiés |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | avec `--check-config`, vérifie que le compte peut déployer des services SoraCloud après la genèse |

Une répétition abandonne ses modifications. Elle ne signe aucun bloc et ne publie rien.

## Aide générée {#generated-help}

Voici l’aide complète du build d’`iroha3d` épinglé :

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

Pour consulter l’aide de votre propre copie de travail, exécutez :

```shell
iroha3d --help
```
