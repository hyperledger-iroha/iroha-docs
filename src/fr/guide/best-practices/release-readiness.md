---
translation_locale: fr
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: fb3f80c6b9e1cbc036cfa5b8603e697f9af2c911a98b46583e163de7a7640c91
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-source-title-amendment+reviewed-delta
---
# Préparation à la mise en production {#release-readiness}

Avant de promouvoir une application Iroha ou une modification de réseau, mettez-la à l'épreuve dans le plus petit environnement capable de révéler le risque concerné. Pour Taira et pour la production, la répétition à quatre validateurs et les tests de panne à durée fixe, comme un test de 24 heures, sont facultatifs. Consultez la version épinglée de la [spécification de déploiement du réseau](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/network_deployment.md).

Aucune vérification de régression n’est exigée pour déployer sur Taira ou en production. Taira exige des sources signées et la garde des artefacts issus de la compilation. Le processus de déploiement exécute toujours les vérifications préalables, l’amorçage authentifié et les vérifications de finalité et de disponibilité. Consultez la version épinglée du [contrat de préparation des versions Taira](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_release.md).

## Diagnostics facultatifs sur réseau local {#optional-localnet-diagnostics}

- Lancer un réseau local jetable avec la même piste Iroha et le nombre de validateurs praticable le plus proche.
- Exécutez des tests unitaires pour les constructeurs de transactions, l'analyse des requêtes, la gestion des rejets et le chargement de la configuration.
- Exercez les plus petits chemins de lecture et d'écriture réussis à travers la même forme SDK ou CLI que l'application utilisera plus tard.
- Capturer les hachages cryptographiques des transactions attendues, les statuts, les événements et les lectures d'état dans les artefacts de test.

Voir [Lancer Iroha 3](/fr/get-started/launch-iroha.md) et [SDK Tutoriels](/fr/guide/tutorials/).

## Diagnostics facultatifs sur réseau de test partagé {#optional-shared-testnet-diagnostics}

- Utilisez Taira ou un autre testnet partagé pour le comportement du point de terminaison , les frais, le financement des comptes, la latence et les répétitions opérationnelles.
- Gardez les écritures sur le testnet en direct optionnelles afin que les tests ordinaires ne dépendent pas de la disponibilité du réseau ou ne dépensent des fonds du testnet.
- Vérifiez le financement du signataire cryptographique, les métadonnées de l'actif de frais, les autorisations du principal d'autorisation et l'état attendu avant de soumettre chaque transaction de test en direct.
- Attendez un état terminal, puis vérifiez l'état résultant avec une requête en lecture seule.

Consultez [Développer sur SORA Nexus : Taira et Minamoto](/fr/get-started/sora-nexus-dataspaces.md).

## Déploiement sur le réseau principal ou en production {#mainnet-or-production-deployment}

- Séparez en production les signataires, fonds, domaines et chemins de configuration. Ne réutilisez ni les clés de test ni les hypothèses relatives au distributeur.
- Fixez précisément la CLI, le binaire du nœud, la configuration et le code source signé utilisés pour le déploiement. Utilisez la [Matrice de compatibilité](/fr/reference/compatibility-matrix.md) pour des diagnostics facultatifs entre SDK.
- Vérifiez les autorisations, le parrainage des frais, les limites de débit, la surveillance, l'état des sauvegardes et les critères de rétablissement avant la fenêtre de publication.
- Exiger un plan écrit de transaction ou de migration pour les écritures à fort impact.

## Restauration et récupération {#rollback-and-recovery}

- Définissez quels changements peuvent être annulés par le déploiement de code, lesquels nécessitent une transaction en chaîne, et lesquels ne peuvent pas être annulés directement.
- Pour les modifications de données sur la chaîne, préparez des transactions compensatoires ou des scripts de migration avant la première écriture en production.
- Pour les changements de réseau, gardez l'ancien binaire, le bundle de configuration, le bloc genesis de la blockchain signé et le manuel opérationnel disponibles pendant la mise en production.
- Définissez un point de décision pour interrompre le déploiement en fonction de signaux objectifs tels que le taux de rejet, la croissance de la file d'attente, la latence ou l'état de santé des pairs réseau.

## Liste de contrôle finale {#final-checklist}

- La configuration est spécifique à l'environnement et ne contient pas de secrets réservés aux tests.
- Le comportement de réessai des transactions est idempotent ou explicitement limité.
- L’application peut distinguer le rejet, l’expiration, le dépassement du délai d’attente et les défaillances de disponibilité du point d’accès.
- La surveillance couvre le débit, la latence, la profondeur de la file d'attente, les rejets, les changements de vue et les événements commerciaux pertinents.
- Les opérateurs ont des guides d'exploitation pour les modes de défaillance prévus.
- La revue de sécurité a couvert la garde des clés, les permissions, l'exposition du réseau et le principe d'autorisation de l'automatisation.
