---
translation_locale: fr
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 1a4aee64764b440d75ad711741888fc8cbc988fd8cd10cc3ba9f391642d95e99
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-title-amendment
---

# Préparation à la mise en production {#release-readiness}

Avant de promouvoir une application Iroha ou une modification de réseau, mettez-la à l'épreuve dans le plus petit environnement capable de révéler le risque concerné. Pour Taira et pour la production, la répétition à quatre validateurs et les tests de panne à durée fixe, comme un test de 24 heures, sont facultatifs. Consultez la version épinglée de la [spécification de déploiement du réseau](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/network_deployment.md).

Aucune vérification de régression n’est exigée pour déployer sur Taira ou en production. Taira exige des sources signées et la garde des artefacts issus de la compilation. Le processus de déploiement exécute toujours les vérifications préalables, l’amorçage authentifié et les vérifications de finalité et de disponibilité. Consultez la version épinglée du [contrat de préparation des versions Taira](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_release.md).

## Diagnostics facultatifs sur réseau local {#optional-localnet-diagnostics}

- Lancez un réseau local jetable avec la même ligne de version d’Iroha et un nombre de validateurs aussi proche que possible du réseau cible.
- Exécutez des tests unitaires pour les constructeurs de transactions, l’analyse des requêtes, le traitement des rejets et le chargement de la configuration.
- Exercez les plus petits parcours de lecture et d’écriture réussis avec la forme de SDK ou de CLI que l’application utilisera ensuite.
- Enregistrez dans les artefacts de test les hashs de transaction, les statuts, les événements et les lectures d’état attendus.

Voir [Lancer Iroha 3](/fr/get-started/launch-iroha.md) et [Tutoriels des SDK](/fr/guide/tutorials/).

## Diagnostics facultatifs sur réseau de test partagé {#optional-shared-testnet-diagnostics}

- Utilisez Taira ou un autre réseau de test partagé pour vérifier le comportement des points de terminaison, les frais, l’approvisionnement des comptes et la latence, et pour répéter les opérations.
- Gardez facultatives les écritures réelles sur le réseau de test, afin que les exécutions ordinaires des tests ne dépendent pas de la disponibilité du réseau et ne dépensent pas de fonds de test.
- Vérifiez l’approvisionnement du signataire, les métadonnées de l’actif des frais, les permissions de l’autorité et l’état attendu avant de soumettre chaque transaction de test réelle.
- Attendez un statut définitif, puis vérifiez l’état obtenu avec une requête en lecture seule.

Consultez [Développer sur SORA Nexus : Taira et Minamoto](/fr/get-started/sora-nexus-dataspaces.md).

## Déploiement sur le réseau principal ou en production {#mainnet-or-production-deployment}

- Utilisez des signataires, des fonds, des domaines et des chemins de configuration distincts pour la production. Ne reprenez pas les clés du réseau de test ni les hypothèses liées au faucet.
- Fixez précisément la CLI, le binaire du nœud, la configuration et le code source signé utilisés pour le déploiement. Utilisez la [Matrice de compatibilité](/fr/reference/compatibility-matrix.md) pour des diagnostics facultatifs entre SDK.
- Passez en revue les permissions, le sponsoring des frais, les limites de débit, la supervision, l’état des sauvegardes et les critères de retour en arrière avant la fenêtre de mise en production.
- Exigez un plan écrit de transaction ou de migration pour les écritures à fort impact.

## Retour en arrière et récupération {#rollback-and-recovery}

- Définissez quels changements peuvent être annulés par un déploiement de code, lesquels exigent une transaction sur la chaîne et lesquels ne peuvent pas être annulés directement.
- Pour les changements de données sur la chaîne, préparez des transactions compensatoires ou des scripts de migration avant la première écriture en production.
- Pour les changements de réseau, gardez à disposition pendant la mise en production le binaire précédent, l’ensemble de configuration, la genèse signée et la procédure d’exploitation.
- Avant de mettre un nœud à niveau, arrêtez-le et exécutez le nouveau binaire avec `--check-config`, `--check-storage` et `--check-replay`. Ces vérifications ne modifient pas le registre stocké.
- Fixez un point de décision pour interrompre le déploiement progressif selon des signaux objectifs, comme le taux de rejet, la croissance de la file d’attente, la latence ou l’état des pairs.

## Liste de contrôle finale {#final-checklist}

- La configuration est propre à l’environnement et ne contient aucun secret réservé aux tests.
- Le comportement des nouvelles tentatives de transaction est idempotent ou explicitement borné.
- L’application sait distinguer le rejet, l’expiration de la transaction, le dépassement du délai d’attente et l’indisponibilité du point de terminaison.
- La supervision couvre le débit, la latence, la profondeur de la file d’attente, les rejets, les changements de vue et les événements métier pertinents.
- Les opérateurs disposent de procédures d’exploitation pour les modes de défaillance prévus.
- La revue de sécurité a couvert la garde des clés, les permissions, l’exposition réseau et l’autorité de l’automatisation.
