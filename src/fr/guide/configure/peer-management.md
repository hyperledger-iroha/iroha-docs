---
translation_locale: fr
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Gestion des pairs {#peer-management}

Un pair est un nœud `iroha3d` en cours d’exécution, identifié par sa clé publique. Certains pairs sont des validateurs : ils proposent des blocs et votent. Les autres sont des observateurs : ils suivent la chaîne et répondent aux requêtes. Cette page explique comment choisir les validateurs d’un nouveau réseau, ajouter des observateurs, enregistrer des pairs et annuler leur enregistrement.

## Qui peut voter {#who-can-vote}

| Mode de consensus | Premiers validateurs | Comment les validateurs changent |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | Inscrits dans la genèse signée | Ils ne changent pas. Pour utiliser d’autres validateurs, créez un nouveau réseau |
| `npos` | Inscrits dans la genèse signée | Une élection à la fin de chaque époque choisit parmi les candidats enregistrés qui ont engagé une mise |

Dans les deux modes, le groupe de validateurs compte exactement `3f + 1` membres, de 4 à 31, et reste disponible tant qu’au plus `f` d’entre eux sont défaillants. Chaque validateur dispose d’une voix.

L’enregistrement d’un pair sur la chaîne ne lui donne jamais à lui seul le droit de vote.

## Créer les premiers validateurs {#create-the-first-validators}

Chaque opérateur crée les clés sur sa propre machine. Les clés privées ne la quittent jamais.

<FlowScene name="networkCreation">

1. Chaque hôte de validateur crée ses propres clés.
2. Les hôtes n’envoient que des valeurs publiques au créateur du réseau.
3. Le créateur vérifie chaque preuve de possession et signe la genèse.
4. Les mêmes fichiers signés vont à tous les hôtes.
5. Chaque hôte vérifie sa configuration et démarre. Les validateurs se connectent et finalisent des blocs.

</FlowScene>

1. Sur chaque hôte de validateur, créez le répertoire du nœud. Utilisez l’adresse que les autres validateurs peuvent joindre :

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. Chaque opérateur envoie la ligne `validator:` affichée à la personne qui crée le réseau. Cette ligne ne contient que des valeurs publiques : la clé publique, l’adresse et une preuve de possession, qui prouve que l’opérateur détient la clé privée.

3. Le créateur du réseau exécute une seule commande avec toutes les lignes :

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami vérifie chaque preuve, contrôle la taille du groupe et signe la genèse avec une nouvelle clé.

4. Copiez `network.toml`, `genesis.signed.nrt`, `genesis.expected_hash` et `nexus-amx-context.v1.bin` depuis `./network` dans chaque répertoire de nœud. Gardez `./network/secrets/` privé.

5. Sur chaque hôte, vérifiez la configuration et démarrez le nœud :

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

N’utilisez `--sumeragi-assert-fresh-key` que pour le premier démarrage d’un nouveau réseau. Cette option déclare que la clé du validateur n’a jamais rien signé. Ne l’utilisez jamais après qu’un validateur a perdu ses données : il pourrait signer deux votes contradictoires.

:::

Pour les validateurs qui utilisent des clés post-quantiques ML-DSA-65, passez `--validator-algorithm ml-dsa` à `kagami node init` sur chaque hôte. Tous les validateurs doivent utiliser le même algorithme.

## Ajouter un observateur {#add-an-observer}

Vous pouvez ajouter un observateur à un réseau en service à tout moment. Il n’a pas besoin d’enregistrement sur la chaîne. Les quatre fichiers dont il a besoin ne contiennent que des valeurs publiques.

Dans un réseau `permissioned`, les validateurs doivent aussi faire confiance à l’observateur : ajoutez-le à leur liste `trusted_peers`, puis redémarrez un validateur. Un réseau `npos` accepte tous les observateurs.

Dans ces exemples, `./network` est le répertoire de sortie de `kagami network create`, et `203.0.113.9` est l’adresse du nouvel hôte. Notez d’abord l’état du réseau, afin de pouvoir le comparer ensuite :

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` compte les nœuds connectés à ce validateur, sans le validateur lui-même. Dans un réseau de quatre validateurs, la valeur est `3`.

### Directement sur la machine hôte {#on-bare-metal}

1. Créez le répertoire du nœud sur le nouvel hôte, et copiez-y les fichiers de réseau :

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. Définissez le rôle :

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. Dans un réseau `permissioned`, [faites accepter l’observateur par les validateurs](#let-the-validators-accept-it).

4. Vérifiez la configuration et démarrez le nœud :

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### Avec une image Docker {#with-a-docker-image}

1. Créez le répertoire comme dans les étapes ci-dessus, mais faites écouter Torii sur toutes les interfaces du conteneur :

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   Copiez ensuite les fichiers de réseau, définissez le rôle et faites accepter l’observateur par les validateurs de la même manière.

2. Démarrez un conteneur. L’image doit avoir la même version d’Iroha que le réseau :

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` exécute le nœud en tant que propriétaire du répertoire. `iroha3d` refuse les clés privées qui appartiennent à un autre utilisateur. L’observateur conserve sa chaîne dans le répertoire monté ; vous pouvez donc remplacer le conteneur sans la perdre.

3. Lisez le journal :

   ```bash
   docker logs --follow iroha-observer
   ```

### Faire accepter l’observateur par les validateurs {#let-the-validators-accept-it}

Cette étape n’est nécessaire que dans un réseau `permissioned`. `kagami node init` a affiché une ligne `validator:` pour l’observateur. La partie avant `=` est sa clé publique et son adresse. Ajoutez cette partie à la liste dans `network.toml` sur chaque validateur :

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

Redémarrez ensuite un validateur et attendez qu’il ait la même hauteur que les autres. Il transmet sa confiance dans l’observateur aux autres validateurs, qui l’acceptent donc sans redémarrer. Ils ne gardent cette information qu’en mémoire : modifiez donc le fichier sur tous. Ils le liront à leur prochain redémarrage.

N’ajoutez pas la preuve de possession de l’observateur à `trusted_peers_pop`. Cette liste ne désigne que des validateurs. Un pair de confiance sans preuve est traité comme un observateur.

Si les validateurs ne font pas confiance à l’observateur, leurs journaux indiquent `Dropping untrusted observer in permissioned network`, et `/readyz` de l’observateur répond `503`.

### Vérifier qu’il a rattrapé son retard {#check-that-it-has-caught-up}

L’observateur télécharge et exécute la chaîne depuis la genèse. Comparez sa hauteur à celle d’un validateur :

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Il a rattrapé son retard lorsque les deux hauteurs sont égales et que `/readyz` répond `Ready`. Ne lui envoyez pas de trafic applicatif avant cela. Sur un réseau inactif, soumettez une transaction et vérifiez que les deux hauteurs augmentent.

Comparez ensuite le réseau à son état antérieur :

| | Avant | Avec l’observateur | Après son retrait |
| --- | --- | --- | --- |
| Validateurs | 4 | 4 | 4 |
| Observateurs | 0 | 1 | 0 |
| `peers` sur un validateur | 3 | 4 | 3 |
| Votes nécessaires pour un bloc | 3 | 3 | 3 |

Un observateur n’augmente ni ne réduit la tolérance aux pannes du réseau. Dans son propre `/status`, un observateur qui n’est pas enregistré sur la chaîne affiche toujours `0` pour `peers`.

Pour limiter les pairs qui peuvent se connecter à un nœud, définissez `network.allowlist_only = true` et indiquez leurs clés publiques dans `network.allow_keys`. `network.deny_keys` bloque des pairs individuels.

### Retirer l’observateur {#remove-the-observer}

Cessez de lui envoyer du trafic, puis arrêtez le processus ou le conteneur :

```bash
docker stop iroha-observer
docker rm iroha-observer
```

Rien ne change sur la chaîne, car l’observateur n’a jamais été enregistré. Conservez son répertoire si vous voulez le redémarrer plus tard. Sinon, supprimez le répertoire, car il contient des clés privées. Supprimez aussi la ligne de l’observateur de `trusted_peers` sur les validateurs.

## Combien de nœuds vous pouvez ajouter ou retirer {#how-many-nodes-you-can-add-or-remove}

| Nœuds | Ajouter | Retirer ou arrêter |
| --- | --- | --- |
| Observateurs | Autant que vous voulez. Chacun télécharge toute la chaîne ; ajoutez-les donc l’un après l’autre | Autant que vous voulez, à tout moment |
| Validateurs d’un réseau `permissioned` | Aucun. La genèse fixe le groupe | Arrêtez au plus `f` validateurs en même temps. Si davantage sont arrêtés, le réseau s’arrête jusqu’à leur retour |
| Candidats d’un réseau `npos` | Autant que vous voulez. Seule une élection leur donne une voix | Pas tant que le candidat est validateur. Il doit d’abord [sortir](/fr/blockchain/staking.md) |

Avec `n = 3f + 1` validateurs, un bloc nécessite `2f + 1` votes :

| Validateurs | Peuvent être arrêtés (`f`) | Votes nécessaires |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

Pour la maintenance, redémarrez un seul validateur à la fois. Attendez que sa hauteur corresponde à celle des autres avant d’arrêter le suivant.

## Ce que les outils de déploiement peuvent et ne peuvent pas faire {#what-deployment-tools-can-and-cannot-do}

Kagami, Docker Compose et Kubernetes créent des fichiers et démarrent des processus. Ils ne décident pas qui vote :

| Tâche | Outil de déploiement | Sur la chaîne |
| --- | --- | --- |
| Créer les clés, la configuration et la genèse d’un nouveau réseau | Oui | — |
| Démarrer, arrêter ou déplacer un nœud | Oui | — |
| Ajouter un observateur | Oui | — |
| Enregistrer un candidat | — | `ledger peer register` |
| Donner une voix à un candidat | — | Une élection `npos` |
| Remplacer un validateur dans un réseau `permissioned` | Créer un nouveau réseau | — |

Si vous exécutez de nouveau un générateur avec un plus grand nombre de pairs, vous obtenez un autre réseau avec une autre genèse. Cela n’étend pas le réseau en service.

## Enregistrer des pairs {#registering-peers}

Un réseau NPoS accepte de nouveaux candidats validateurs. La clé du candidat doit d’abord être enregistrée sur la chaîne, puis son opérateur doit s’enregistrer comme validateur et engager une mise. L’élection suivante peut le sélectionner.

### 1. Accorder les permissions à l’utilisateur {#_1-grant-the-user-permissions}

Le compte qui enregistre le pair doit détenir la `Permission` appropriée.

::: info

L’exécuteur par défaut utilise le jeton de permission `CanManagePeers` pour enregistrer et désenregistrer des pairs. Il n’accepte l’octroi de cette permission que dans la genèse ; décidez donc quel compte gère les pairs avant de créer le réseau.

:::

Les permissions et les rôles sont traités plus en détail dans un [chapitre distinct](/fr/blockchain/permissions.md).

### 2. Configurer un pair {#_2-set-up-a-peer}

Préparez le nouveau nœud comme décrit dans [Ajouter un observateur](#add-an-observer), mais laissez `role` à sa valeur par défaut, `validator`. Le nœud suit la chaîne sans voter jusqu’à ce qu’une élection le sélectionne. Attendez qu’il [ait rattrapé son retard](#check-that-it-has-caught-up) avant de l’enregistrer.

### 3. Soumettre l’instruction {#_3-submit-the-instruction}

Enregistrez la clé publique avec sa preuve de possession :

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` affiche ces deux valeurs sous les noms `public_key` et `pop_hex`. La clé doit utiliser BLS-normal ou ML-DSA-65.

::: tip

La soumission d’une instruction d’enregistrement de pair **ne démarre pas** (et ne peut pas démarrer) un _nouveau processus de pair_.

:::

Listez les pairs enregistrés avec :

```bash
iroha --config client.toml ledger peer list all
```

## Désenregistrer des pairs {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

Le réseau rejette cette instruction tant que le pair est un validateur en exercice ou qu’il est lié à un compte de validateur ayant une mise. Un validateur NPoS doit d’abord sortir, puis attendre sa hauteur de désactivation.

Désenregistrer un pair désactive sa clé de consensus, mais n’arrête pas le processus. Pour couper aussi la connexion, ajoutez la clé à `network.deny_keys` sur les autres nœuds et redémarrez-les.

Si un validateur se comporte mal dans un réseau à permissions, vous ne pouvez pas l’exclure par un vote. Le réseau continue de fonctionner tant qu’au plus `f` validateurs sont défaillants. Si vous devez remplacer ce validateur, créez un nouveau réseau sans lui.
