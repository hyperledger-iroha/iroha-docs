---
translation_locale: fr
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex+reviewed-source-amendment
---

# Résoudre les problèmes de déploiement {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

[Mon nœud ne produit pas de blocs](./overview.md#no-blocks) · [Procédures d’exploitation](/fr/guide/best-practices/operations.md#runbooks)

## Commencer par les artefacts générés {#start-with-generated-artifacts}

Pour les déploiements locaux et de test, préférez les artefacts générés par Kagami aux fichiers de pair écrits à la main :

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Le répertoire généré contient les configurations des pairs, les éléments de genèse, les scripts de démarrage et un README pour la ligne de build Iroha 3. Pour des validateurs répartis sur plusieurs machines, utilisez `kagami node init` et `kagami network create`. Voir [Clés pour le déploiement d’un réseau](/fr/guide/configure/keys-for-network-deployment.md).

## Le pair ne démarre pas {#peer-does-not-start}

Laissez d’abord le démon vérifier la configuration. Il signale le premier problème et ne démarre pas le nœud :

```bash
iroha3d --config ./config.toml --check-config
```

Valide la configuration résolue et les éléments de genèse disponibles, puis se termine sans ouvrir de socket réseau. Le démon affiche `Ready` lorsque la configuration et la genèse sont valides, ou `Pending` lorsque la configuration est valide mais que le bloc de genèse n’est pas disponible localement. Comme lors d’un démarrage réel, une identité de transport SoraNet ou de streaming manquante est d’abord créée.

Vérifiez ensuite les points suivants :

- `iroha3d --config <path>` désigne le fichier TOML propre au pair.
- `public_key` dans la configuration du pair correspond à la clé privée de `<data_dir>/secrets/validator.key`.
- seul l’utilisateur qui exécute `iroha3d` peut lire les fichiers de `<data_dir>/secrets/`.
- `genesis.public_key` correspond à la clé utilisée pour signer la transaction de genèse, et `genesis.expected_hash_file` désigne le fichier de hash créé avec elle.
- les identités de pair des validateurs utilisent des clés BLS-Normal ou ML-DSA-65, et `trusted_peers_pop` contient une entrée de preuve de possession pour chaque validateur. Un observateur n’a pas d’entrée.
- la configuration ne contient aucune clé inconnue.
- les ports de Torii et du P2P ne sont pas déjà utilisés par un autre processus.
- le répertoire de stockage Kura appartient à la même chaîne et n’a pas été copié depuis un autre profil de réseau.

Utilisez le traçage de la configuration lorsque le démon lit plusieurs couches TOML :

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## Un nouveau réseau ne crée aucun bloc {#new-network-creates-no-blocks}

`blocks` est la hauteur du registre, `peers` compte les pairs connectés et `queue_size` compte les transactions en attente. Les validateurs ne créent pas de blocs vides ; il est donc normal que la hauteur ne change pas sur un réseau inactif.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

Si les pairs se connectent mais que la hauteur de bloc reste à 1, cherchez `this validator key has no safety record for this chain` dans les journaux. Au premier démarrage d’un nouveau réseau, chaque validateur doit être lancé une fois avec `--sumeragi-assert-fresh-key` :

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Le script de démarrage et le fichier Compose générés par Kagami passent cette option à votre place.

N’utilisez jamais cette option pour un validateur qui a perdu ses données. Un tel validateur ne signe rien tant que les pairs en service n’ont pas de nouveau enregistré sa clé. Dans un ensemble généré par `kagami localnet generate`, créez le fichier vide `nodes/peerN/state/sumeragi-reanchor` pour démarrer une fois le validateur de cette façon.

**Vérifier**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

N’utilisez `/livez` que pour savoir si le processus répond. Utilisez `/readyz` pour décider d’envoyer du trafic au nœud. Il répond `Ready`, ou `503` avec une erreur `service_unavailable` qui n’en donne pas la raison. Si vous recevez `503`, consultez `/status` et le journal du pair.

[Rétablir un validateur](/fr/guide/best-practices/operations.md#validator-recovery)

## Docker et Compose {#docker-and-compose}

Générez le fichier Compose à partir de la sortie actuelle du réseau local de Kagami, afin que les arguments de ligne de commande et les fichiers de configuration correspondent au code de votre copie de travail :

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Suivez le guide [Lancer Iroha 3](/fr/get-started/launch-iroha.md#docker-kit) pour compiler et lancer quatre validateurs dans Docker avec des binaires issus de la même révision.

Depuis le répertoire du kit, exécutez `python3 poc.py logs` pour consulter les journaux des validateurs.

Si un déploiement Compose démarre puis se bloque, cherchez dans les journaux du démon :

- une valeur `chain` qui ne correspond pas
- un pair qui utilise une transaction ou un manifeste de genèse différent
- des adresses P2P annoncées qui ne fonctionnent qu’à l’intérieur du réseau de conteneurs
- réutilisation de l’ancien état des pairs après la régénération de la genèse

Le fichier Compose généré monte le répertoire `nodes/peerN` de chaque pair à partir de l’ensemble généré du réseau local. Lorsque vous testez une nouvelle genèse, arrêtez la pile, supprimez l’ensemble entier, puis générez de nouveau cet ensemble et le fichier Compose. Un pair ne peut pas utiliser un ancien stockage de blocs avec une nouvelle genèse.

## Kubernetes {#kubernetes}

[Exécuter Iroha sur Kubernetes](/fr/guide/advanced/kubernetes.md) contient des manifestes et des instructions complets. Traitez chaque validateur comme une infrastructure à état :

- donnez à chaque pair une clé d’identité stable et un volume persistant stable. N’exécutez jamais deux pods avec la même clé de validateur
- exposez des adresses P2P que les autres pairs peuvent résoudre depuis l’intérieur du cluster
- copiez les fichiers de configuration, de genèse et de clés sur le volume. `iroha3d` refuse un fichier de nœud ou une clé privée qui est un lien symbolique, et les montages Kubernetes sont des liens symboliques
- déployez délibérément tous les changements de genèse ou de topologie, et non par une actualisation automatique de la config-map

Si un pod redémarre à répétition, comparez la configuration produite dans le pod au [`peer.template.toml`](/fr/reference/peer-config/index.md#template) attendu et vérifiez si le pair rejoue d’anciennes données Kura.

## Profil SORA Nexus {#sora-profile}

Les déploiements privés ou locaux d’Iroha 3 qui activent SoraFS, des voies personnalisées ou le routage à plusieurs voies doivent lancer le démon standard avec le profil Sora activé. Sans `--sora`, le démon refuse de démarrer avec une telle configuration :

```bash
iroha3d --config ./config.toml --sora
```

Utilisez le même profil sur tous les validateurs d’un même réseau. Ne combinez pas `--sora` avec un fichier de nœud qui contient une clé `profile`. Cette clé sélectionne déjà un profil intégré complet.

Les validateurs publics de Taira utilisent le lanceur dédié, qui impose exactement la chaîne, la liste des validateurs, la désactivation du stockage SoraFS intégré et le profil de signataire d’exécution de Taira. Validez la configuration Taira produite avant de la démarrer :

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Ne démarrez pas un validateur public de Taira avec le `iroha3d` générique ; voir la [référence de la CLI `iroha3d`](/fr/reference/iroha3d-cli.md) pour le profil imposé.
