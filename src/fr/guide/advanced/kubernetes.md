---
translation_locale: fr
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Exécuter Iroha sur Kubernetes {#run-iroha-on-kubernetes}

Ce guide exécute un réseau de quatre validateurs sur Kubernetes. Chaque validateur a son propre StatefulSet, son volume, ses clés et son nom de réseau.

Il vous faut :

- un cluster avec une StorageClass qui fournit des volumes persistants
- `kubectl`, ainsi que les binaires `kagami` et `iroha` sur votre propre machine
- une image qui contient `iroha3d` issu de la même compilation que `kagami`. Désignez-la par son empreinte (digest), afin qu’une étiquette qui change d’image ne puisse pas modifier un validateur

Si vous voulez seulement essayer Iroha, utilisez un [réseau local](/fr/get-started/launch-iroha.md). Il ne nécessite aucun cluster.

## Ce qui est différent sur Kubernetes {#what-is-different-on-kubernetes}

Un validateur n’est pas un service sans état. Ces règles expliquent les manifestes ci-dessous :

| Règle | Raison |
| --- | --- |
| Un StatefulSet avec un seul réplica pour chaque validateur | Chaque validateur a sa propre clé. Un StatefulSet ne démarre jamais un deuxième pod avant que le premier ait disparu |
| Ne portez jamais un validateur à plus d’un réplica | Deux pods avec la même clé peuvent signer deux votes contradictoires |
| Ne forcez jamais la suppression d’un pod sur un nœud du cluster qui ne répond pas | L’ancien pod peut encore être en cours d’exécution avec la même clé |
| Copiez les fichiers sur le volume avant le démarrage | Kubernetes monte les Secrets et les ConfigMaps sous forme de liens symboliques. `iroha3d` refuse un fichier de nœud ou une clé privée qui est un lien symbolique |
| Ne définissez pas `fsGroup` | Il permet à un groupe d’écrire sur le volume. `iroha3d` refuse une clé privée dans un tel répertoire |
| Publiez les adresses des pods qui ne sont pas prêts | Les validateurs doivent se trouver les uns les autres, même pendant que certains d’entre eux démarrent ou rattrapent leur retard |

Augmenter le nombre de réplicas ne rend pas un réseau plus rapide. Pour changer le nombre de validateurs, il vous faut un nouveau réseau ou, dans un réseau NPoS, une élection. Voir [Gestion des pairs](/fr/guide/configure/peer-management.md).

## 1. Créer les clés et la genèse {#_1-create-the-keys-and-genesis}

Exécutez ces commandes sur votre propre machine. L’adresse publique d’un validateur est le nom DNS qu’aura son Service. Torii doit accepter les connexions d’autres pods ; il écoute donc sur toutes les interfaces :

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Chaque commande affiche une ligne `validator:` qui ne contient que des valeurs publiques. Créez le réseau à partir des quatre lignes :

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Placez les fichiers de réseau à côté du fichier propre à chaque nœud, puis vérifiez le résultat. Pour cette vérification, il vous faut sur votre machine `iroha3d` issu de la même compilation :

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

En production, chaque organisation exécute elle-même `kagami node init` et n’envoie que sa ligne `validator:`. Ses clés ne quittent alors jamais son propre cluster.

## 2. Charger les fichiers dans le cluster {#_2-load-the-files-into-the-cluster}

Créez un Secret pour chaque validateur et un ConfigMap pour ses fichiers publics. La fonction `load_files` remplace aussi un ConfigMap existant ; vous pouvez donc l’appeler de nouveau après une modification :

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Un Secret n’est pas plus privé que votre cluster. Activez le chiffrement au repos et limitez les personnes qui peuvent lire les Secrets et exécuter des commandes dans l’espace de noms. Pour une protection plus forte, laissez un gestionnaire de secrets fournir les mêmes fichiers.

Les répertoires `nodes` et `network` contiennent des clés privées, y compris dans `network/client.toml` et `network/secrets`. Ne les ajoutez pas au système de gestion de versions, et ne chargez dans le cluster que les fichiers indiqués ci-dessus.

:::

## 3. Ajouter les scripts de démarrage {#_3-add-the-start-scripts}

`prepare.sh` s’exécute avant le nœud. Il copie les fichiers sur le volume avec le propriétaire et le mode d’accès qu’`iroha3d` exige. `start.sh` démarre le nœud.

Enregistrez ce fichier sous le nom `scripts.yaml` :

<<< @/public/examples/kubernetes/scripts.yaml

Les scripts traitent le premier démarrage avec prudence. Un nouveau validateur doit déclarer que sa clé n’a jamais rien signé. Un validateur qui a perdu son volume ne doit pas le déclarer, car sa clé peut avoir signé des votes auparavant. Les scripts ne peuvent pas voir la différence ; un pod dont le volume est vide attend donc que vous décidiez.

## 4. Ajouter les validateurs {#_4-add-the-validators}

Enregistrez ce fichier sous le nom `validator.yaml`. C’est un modèle pour un validateur :

<<< @/public/examples/kubernetes/validator.yaml

`prepare` s’exécute en tant que root, car seul root peut attribuer les fichiers à l’utilisateur du nœud. Le nœud lui-même s’exécute en tant qu’utilisateur 1001, sans privilèges supplémentaires. Un espace de noms qui applique le niveau `restricted` de Pod Security refuse ce conteneur d’initialisation. Utilisez le niveau `baseline`.

Appliquez les scripts et les quatre validateurs :

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Démarrer le réseau pour la première fois {#_5-start-the-network-for-the-first-time}

Tous les pods attendent maintenant dans le conteneur `prepare` :

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

Il s’agit d’un nouveau réseau ; aucune clé n’a donc encore rien signé. Créez le jeton de premier démarrage de chaque validateur :

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

Le script de démarrage utilise le jeton une fois, puis le supprime. Attendez que tous les validateurs soient prêts :

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Vérifier le réseau {#_6-check-the-network}

Redirigez le port Torii d’un validateur vers votre machine :

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

Dans un autre terminal, lisez son état :

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

Répétez la commande jusqu’à ce que `peers` vaille `3` : ce validateur est alors connecté aux trois autres. Les connexions peuvent prendre quelques secondes. Envoyez ensuite une première transaction avec le client que `kagami network create` a créé :

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Sondes {#probes}

| Sonde | Chemin | Signification |
| --- | --- | --- |
| Démarrage (startup), vivacité (liveness) | `/livez` | Le processus répond. Cela n’indique rien sur le consensus |
| Disponibilité (readiness) | `/readyz` | Le processus de consensus propre au nœud fonctionne. Sinon, il répond `503`, et le journal du nœud indique la raison |

N’utilisez pas `/readyz` comme sonde de vivacité (liveness). Un nœud qui démarre ou qui rattrape son retard n’est pas prêt pendant un certain temps, et Kubernetes le redémarrerait avant qu’il puisse terminer.

`Ready` ne signifie pas que le réseau progresse. Si deux des quatre validateurs sont arrêtés, les deux autres répondent toujours `Ready`, mais aucune transaction n’est appliquée. Surveillez aussi `blocks` dans `/status`.

## Donner accès aux applications {#give-applications-access}

N’envoyez pas de trafic public aux validateurs. Exécutez un ou plusieurs observateurs pour ce trafic :

1. Créez les fichiers de l’observateur avec `kagami node init`, et copiez les fichiers de réseau comme indiqué ci-dessus.
2. Définissez `role = "observer"` dans la table `[sumeragi]` de son `config.toml` et faites-le accepter par les validateurs. [Ajouter un observateur](/fr/guide/configure/peer-management.md#add-an-observer) explique ces deux points.
3. Créez les mêmes objets que pour un validateur. Un observateur ne vote jamais ; créez donc le jeton `sumeragi-reanchor` au lieu de `sumeragi-first-boot`.
4. Dirigez un Ingress ou un équilibreur de charge avec TLS vers le port 8080 de l’observateur.

N’autorisez le port 1337 qu’entre les nœuds. Une [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) peut imposer cette restriction.

## Validateurs dans des clusters différents {#validators-in-different-clusters}

Un nom qui se termine par `.svc.cluster.local` ne fonctionne qu’à l’intérieur d’un cluster. Si les validateurs se trouvent dans des clusters différents, donnez à chacun un nom ou une adresse publics et stables pour le port 1337, par exemple avec un Service de type `LoadBalancer`. Utilisez ce nom dans `--public-address` avant de créer le réseau.

## Modifier un réseau en service {#change-a-running-network}

Intervenez sur un seul validateur à la fois. Un réseau de quatre validateurs reste disponible avec un validateur arrêté, mais pas avec deux. Le PodDisruptionBudget de `scripts.yaml` vous protège aussi lorsque quelqu’un vide (drain) un nœud du cluster.

**Modifier un paramètre.** Modifiez le fichier, vérifiez-le, remplacez le ConfigMap et redémarrez le pod :

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**Mettre à niveau `iroha3d`.** Vérifiez d’abord que la nouvelle compilation reproduit la chaîne. Suivez [Vérifier vos fichiers avant une mise à niveau](/fr/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade). Définissez ensuite la nouvelle image sur un seul StatefulSet, attendez que le pod soit prêt et que sa hauteur corresponde à celle des autres, puis passez au suivant.

**Ne modifiez pas** les fichiers de genèse ni les clés d’un réseau en service. Un validateur doté d’une autre genèse appartient à un autre réseau.

## Lorsqu’un volume est perdu ou restauré {#when-a-volume-is-lost-or-restored}

Avec un volume vide, le pod attend de nouveau dans `prepare`. Ne créez pas maintenant le jeton `sumeragi-first-boot` : la clé a déjà signé des votes.

- **Le volume est perdu.** Créez le jeton de réancrage. Le nœud télécharge la chaîne et ne signe rien tant que les validateurs en service n’ont pas de nouveau enregistré sa clé :

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **Vous avez restauré un instantané du volume.** L’instantané peut contenir d’anciens enregistrements de sûreté de signature. Créez le jeton de stockage restauré avant le premier démarrage qui suit la restauration :

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  Le pod n’attend une décision que si les enregistrements sont absents. Ramenez le StatefulSet à zéro réplica avant de restaurer et, pour ce démarrage, attribuez à `WAIT_FOR_DECISION` la valeur `always` dans `validator.yaml`.

Réparez au plus un des quatre validateurs à la fois. Voir [Rétablir un validateur](/fr/guide/best-practices/operations.md#validator-recovery).

## Résolution des problèmes {#troubleshooting}

| Ce que vous voyez | Ce qu’il faut vérifier |
| --- | --- |
| Le pod reste à l’état `Init:0/1` | Lisez le journal de `prepare`. Le pod attend votre décision sur le premier démarrage |
| Le journal indique que d’autres utilisateurs peuvent écrire dans un répertoire | Retirez `fsGroup` du pod |
| Le journal indique qu’un fichier est un lien symbolique | Le nœud lit directement un Secret ou un ConfigMap monté. Copiez d’abord le fichier, comme le fait `prepare.sh` |
| Un pod s’exécute, mais n’est jamais prêt | Lisez son journal. Il indique la raison |
| `peers` reste inférieur à `3` | Vérifiez que le nom DNS de chaque Service est résolu, que le port 1337 est ouvert entre les pods et que `genesis.expected_hash` est identique sur tous les validateurs |
| Un validateur est prêt, mais ne vote pas | Il n’a pas de jeton de premier démarrage, ou il a perdu ses données. Voir [Rétablir un validateur](/fr/guide/best-practices/operations.md#validator-recovery) |

## Pages connexes {#related-pages}

- [Gestion des pairs](/fr/guide/configure/peer-management.md)
- [Exécuter directement sur la machine hôte](/fr/guide/advanced/running-iroha-on-bare-metal.md)
- [Performances et métriques](/fr/guide/advanced/metrics.md)
- [`iroha3d` CLI](/fr/reference/iroha3d-cli.md)
