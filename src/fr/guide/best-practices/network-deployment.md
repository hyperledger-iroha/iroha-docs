---
translation_locale: fr
translation_source: /guide/best-practices/network-deployment.md
translation_source_hash: 580adfdf88155afca4bf11522f21ad785ff4053e8f0c853b6898b707246c8e11
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Déploiement du réseau {#network-deployment}

Considérez un réseau Iroha comme un système coordonné. Tous les validateurs doivent utiliser la même genèse signée et le même `network.toml` partagé. Un nœud refuse de démarrer lorsqu’un paramètre de consensus de sa configuration diffère de la genèse signée.

## Séparation des environnements {#environment-separation}

- Maintenez des ensembles de configuration distincts pour le développement local, le réseau de test partagé, la préproduction et la production.
- Générez de nouvelles clés pour chaque environnement non jetable. Ne réutilisez pas en production des clés du réseau local ou de Taira.
- Gardez ensemble la configuration des pairs, la configuration du client, la genèse signée, les scripts et les notes de déploiement dans un artefact de version unique et versionné.
- Stockez les clés privées hors des dépôts et des modèles de déploiement.

Voir [Clés pour le déploiement d’un réseau](/fr/guide/configure/keys-for-network-deployment.md).

## Genèse et topologie {#genesis-and-topology}

- Exécutez `kagami node init` sur chaque hôte de validateur et ne recueillez que les lignes de validateur affichées. `kagami network create` vérifie leurs preuves de possession et écrit les fichiers que tous les nœuds partagent. Les clés privées ne quittent jamais leurs hôtes.
- Utilisez `3f + 1` validateurs. Quatre est le minimum et tolère un validateur défaillant.
- Choisissez les validateurs et les paramètres de consensus avant le lancement. Dans un réseau à permissions, la genèse fixe les validateurs.
- Distinguez les validateurs des observateurs dans la planification de la capacité. Les observateurs ne votent pas et ne proposent pas de blocs, mais ils consomment tout de même du stockage, de la synchronisation de blocs et de la bande passante réseau.
- Ne prévoyez pas de remplacer la genèse sur un réseau en service. Une genèse signée différente crée un réseau différent.

Suivez le [guide de démarrage à quatre validateurs](/fr/get-started/launch-iroha.md) pour lancer le réseau avec Docker et tester la reprise après l’arrêt d’un validateur.

Voir [Genèse](/fr/reference/genesis.md), [Gestion des pairs](/fr/guide/configure/peer-management.md) et [Performances et métriques](/fr/guide/advanced/metrics.md#node-count-and-quorum).

## Torii et accès réseau {#torii-and-network-access}

- Placez Torii derrière un proxy inverse ou un pare-feu lorsqu’il est exposé hors de l’hôte ou du réseau privé.
- Terminez TLS et appliquez l’authentification de base, la limitation de débit et le contrôle de la taille des requêtes en périphérie lorsque le déploiement l’exige. La CLI et le client Rust envoient les identifiants d’accès de l’authentification de base définis dans `[basic_auth]` de `client.toml`.
- Ne publiez que les points de terminaison dont l’environnement a besoin. Les routes d’opérateur et de télémétrie doivent être plus restreintes que les routes publiques en lecture seule. `/status` et `/metrics` n’exigent aucune signature ; restreignez-les donc en périphérie.
- Liez les adresses d’écoute aux interfaces locales de l’hôte lorsque les pairs ne doivent pas accepter directement de trafic distant.

Voir [Points de terminaison Torii](/fr/reference/torii-endpoints.md) et [Réseaux privés virtuels](/fr/guide/security/vpn.md).

## Consensus et capacité {#consensus-and-capacity}

- Mesurez le déploiement avant de choisir la cadence des blocs. La genèse signée fixe cette cadence ; testez-la donc sur un réseau ayant le même nombre de validateurs et la même latence réseau.
- Gardez la valeur par défaut de `sumeragi.view_timeout_base_ms`, sauf si des mesures montrent qu’elle est trop courte. Ce paramètre est propre à chaque nœud et ne change pas la cadence des blocs.
- Observez l’évolution de la file d’attente, et pas seulement de courts échantillons de débit. Une file d’attente qui s’allonge sous une charge constante signifie que le réseau est surchargé.
- Consignez pour chaque test de performance les paramètres effectifs de Sumeragi, le profil de télémétrie, le nombre de validateurs, le RTT du réseau, la forme de la charge de travail et les caractéristiques du matériel.
- Modifiez une seule limite de file d’attente ou de récupération des charges utiles à la fois, et conservez les mesures de latence, de trafic, de mémoire et de contre-pression prises avant et après.

Voir [Performances et métriques](/fr/guide/advanced/metrics.md).

## Exécution directe sur l’hôte et gestion des processus {#bare-metal-and-process-management}

- Séparez pour chaque pair le `config.toml`, le répertoire de données et les ports. Le répertoire de données contient les clés du nœud dans `secrets/` et son registre dans `state/`.
- Exécutez `iroha3d --config <file> --check-config` avant chaque démarrage avec un binaire ou une configuration modifiés.
- Utilisez un gestionnaire de processus tel que systemd, avec des politiques explicites de redémarrage, de journalisation et de ressources.
- Conservez le README et les commandes de démarrage générés dans les ensembles de réseau local de Kagami lorsque vous transposez une topologie de test vers des hôtes gérés.

Voir [Exécuter Iroha directement sur la machine hôte](/fr/guide/advanced/running-iroha-on-bare-metal.md).
