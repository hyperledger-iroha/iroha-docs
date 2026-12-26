---
translation_locale: fr
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 5acf21c5fb677817a8e22382148ff9ebb5bf84eca95ddcae0f05d0e96346f5a7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Préparation à la mise en production {#release-readiness}

Avant de promouvoir une application Iroha ou un changement de réseau, validez son comportement dans le plus petit environnement capable de révéler le risque en question, puis franchissez délibérément les étapes du réseau de test partagé et de la production.

## Critères du réseau local {#localnet-gate}

- Lancez un réseau local jetable avec la même ligne de version d’Iroha et un nombre de validateurs aussi proche que possible du réseau cible.
- Exécutez des tests unitaires pour les constructeurs de transactions, l’analyse des requêtes, le traitement des rejets et le chargement de la configuration.
- Exercez les plus petits parcours de lecture et d’écriture réussis avec la forme de SDK ou de CLI que l’application utilisera ensuite.
- Enregistrez dans les artefacts de test les hashs de transaction, les statuts, les événements et les lectures d’état attendus.

Voir [Lancer Iroha 3](/fr/get-started/launch-iroha.md) et [Tutoriels des SDK](/fr/guide/tutorials/).

## Critères du réseau de test partagé {#shared-testnet-gate}

- Utilisez Taira ou un autre réseau de test partagé pour vérifier le comportement des points de terminaison, les frais, l’approvisionnement des comptes et la latence, et pour répéter les opérations.
- Gardez facultatives les écritures réelles sur le réseau de test, afin que les exécutions ordinaires des tests ne dépendent pas de la disponibilité du réseau et ne dépensent pas de fonds de test.
- Vérifiez l’approvisionnement du signataire, les métadonnées de l’actif des frais, les permissions de l’autorité et l’état attendu avant de soumettre chaque transaction de test réelle.
- Attendez un statut définitif, puis vérifiez l’état obtenu avec une requête en lecture seule.

Voir [Développer sur SORA 3 : Taira et Minamoto](/fr/get-started/sora-nexus-dataspaces.md).

## Critères du réseau principal ou de production {#mainnet-or-production-gate}

- Utilisez des signataires, des fonds, des domaines et des chemins de configuration distincts pour la production. Ne reprenez pas les clés du réseau de test ni les hypothèses liées au faucet.
- Confirmez les scénarios inter-SDK requis avec la [Matrice de compatibilité](/fr/reference/compatibility-matrix.md). Épinglez et testez séparément la CLI, le binaire de pair, la configuration et la version du réseau exacts qu’utilise le déploiement.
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
