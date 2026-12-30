---
translation_locale: fr
translation_source: /guide/best-practices/security-and-access.md
translation_source_hash: 55c0fa5e0e1213f2cbace48dcceca0500f51c916f3bede331d587585ec485b06
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Sécurité et accès {#security-and-access}

Dans Iroha, la sécurité doit reposer sur une autorité étroite, une garde contrôlée des clés, une exposition réseau explicite et des changements auditables.

## Garde des clés {#key-custody}

- Générez les clés de production avec une entropie adaptée à la production et stockez les clés privées hors des dépôts, des outils de suivi de tickets, des prompts, des historiques de messagerie et des sorties de CI.
- Utilisez des clés distinctes pour les clients, les pairs, la signature de la genèse, les validateurs, les sponsors des frais et les comptes techniques.
- Effectuez la rotation des clés selon un processus écrit et répétez la récupération avant un incident réel.
- Utilisez un stockage adossé au matériel ou au système d’exploitation pour les clés de signature de grande valeur lorsque le risque du déploiement le justifie.

Voir [Générer des clés cryptographiques](/fr/guide/security/generating-cryptographic-keys.md) et [Stocker des clés cryptographiques](/fr/guide/security/storing-cryptographic-keys.md).

## Permissions {#permissions}

- Accordez le plus petit jeton de permission ou le plus petit rôle qui convient au processus.
- Préférez des comptes techniques dédiés pour les services, les déclencheurs, les agents et l’automatisation. Évitez d’exécuter une automatisation de longue durée avec le compte personnel d’un opérateur.
- Décidez dans la genèse qui détient `CanManagePeers`, `CanManageRoles` et `CanUpgradeExecutor`. L’exécuteur par défaut ne permet à personne de les accorder par la suite.
- Vérifiez les autorisations pour la gestion des pairs réseau, la modification des métadonnées, l'émission, la combustion, l'enregistrement des déclencheurs, les modifications de l'exécuteur et la gouvernance SORA Nexus avant le lancement en production.
- Révoquez les permissions temporaires après la fenêtre de maintenance ou la migration qui les a rendues nécessaires.

Voir [Permissions](/fr/blockchain/permissions.md) et [Jetons de permission](/fr/reference/permissions.md).

## Exposition réseau {#network-exposure}

- Restreignez les routes pair à pair, Torii, de télémétrie et d’opérateur selon l’environnement. Un accès public en lecture n’implique pas un accès public en écriture ou un accès d’opérateur.
- Utilisez des VPN, des pare-feu, des proxys inverses, la terminaison TLS et des limites de débit lorsqu’ils conviennent au déploiement.
- Gardez les identifiants d’accès de l’authentification de base, les jetons de proxy et les en-têtes transférés hors de la configuration versionnée.
- Vérifiez par des tests que les clients non autorisés ne peuvent pas atteindre les routes restreintes.

Voir [Réseaux privés virtuels](/fr/guide/security/vpn.md) et [Points de terminaison Torii](/fr/reference/torii-endpoints.md).

## Surveillance de la fraude et des abus {#fraud-and-abuse-monitoring}

- Surveillez les événements du registre et les signaux opérationnels pour repérer les mouvements d’actifs inattendus, les octrois de permissions, les changements de déclencheurs, les changements de pairs et les rejets répétés de transactions.
- Conservez les éléments de preuve : hashs des transactions, hauteurs de bloc, enregistrements d’événements, journaux et instantanés de statut.
- Dirigez les alertes vers les responsables de la sécurité, de l’exploitation et du métier chargés des actifs ou des processus concernés.

Voir [Surveillance de la fraude](/fr/guide/security/fraud-monitoring.md).

## Garde-fous pour les agents et l’automatisation {#agent-and-automation-guardrails}

- Démarrez l’automatisation avec des permissions en lecture seule et n’ajoutez l’autorité d’écriture qu’après la revue du processus.
- Exigez une approbation humaine explicite pour les changements sur un réseau réel, sauf si l’automatisation est un service de production déployé délibérément.
- N’exposez pas de clés privées dans les prompts des agents. Utilisez du code local qui charge les secrets depuis des variables d’environnement, des trousseaux de clés, des signataires matériels ou des fichiers de configuration ignorés par Git.
- Journalisez les décisions de l’automatisation d’une manière qui facilite les audits sans divulguer de secrets.
