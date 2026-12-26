---
translation_locale: fr
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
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

Un observateur n’a besoin ni d’enregistrement ni de vote :

1. Exécutez `kagami node init` sur le nouvel hôte.
2. Copiez les quatre mêmes fichiers de réseau dans son répertoire de nœud.
3. Définissez le rôle dans son `config.toml` :

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. Démarrez-le avec `iroha3d --config node/config.toml`.

N’ajoutez pas la preuve de possession de l’observateur à `trusted_peers_pop`. Cette liste ne désigne que des validateurs. Un pair de confiance sans preuve est traité comme un observateur.

Pour limiter les pairs qui peuvent se connecter à un nœud, définissez `network.allowlist_only = true` et indiquez leurs clés publiques dans `network.allow_keys`. `network.deny_keys` bloque des pairs individuels.

## Enregistrer des pairs {#registering-peers}

Un réseau NPoS accepte de nouveaux candidats validateurs. La clé du candidat doit d’abord être enregistrée sur la chaîne, puis son opérateur doit s’enregistrer comme validateur et engager une mise. L’élection suivante peut le sélectionner.

### 1. Accorder les permissions à l’utilisateur {#_1-grant-the-user-permissions}

Le compte qui enregistre le pair doit détenir la `Permission` appropriée.

::: info

L’exécuteur par défaut utilise le jeton de permission `CanManagePeers` pour enregistrer et désenregistrer des pairs. Il n’accepte l’octroi de cette permission que dans la genèse ; décidez donc quel compte gère les pairs avant de créer le réseau.

:::

Les permissions et les rôles sont traités plus en détail dans un [chapitre distinct](/fr/blockchain/permissions.md).

### 2. Configurer un pair {#_2-set-up-a-peer}

Préparez le nouveau nœud comme décrit dans [Ajouter un observateur](#add-an-observer), mais laissez `role` à sa valeur par défaut, `validator`. Le nœud suit la chaîne sans voter jusqu’à ce qu’une élection le sélectionne.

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
