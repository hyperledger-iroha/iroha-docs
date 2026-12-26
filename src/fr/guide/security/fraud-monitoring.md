---
translation_locale: fr
translation_source: /guide/security/fraud-monitoring.md
translation_source_hash: a60dc24e2586e0b4fa379c52c25ed0f0ec2cb9a830a1c64a529f0b69284a1c7b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Surveillance de la fraude {#fraud-monitoring}

La surveillance de la fraude dans un déploiement Iroha est un contrôle opérationnel fondé sur les événements du registre, les requêtes, les permissions et le contexte de l’application. Iroha enregistre ce qui a été soumis, accepté, rejeté et finalisé. Votre système de surveillance décide quels schémas sont suspects pour votre processus métier et transmet ces cas à des examinateurs ou à des contrôles de réponse automatisés.

Traitez la surveillance de la fraude comme un service distinct, et non comme une logique intégrée à un validateur. Ce service doit s’abonner à l’activité du registre, l’enrichir avec un contexte de risque hors chaîne, conserver les éléments de preuve et ne soumettre des transactions de réponse que par des comptes dotés de permissions explicites.

Le registre dispose d’un contrôle intégré : la gouvernance peut exiger que chaque transaction porte une évaluation du risque émise par un moteur de notation approuvé. Ce contrôle est désactivé par défaut. Voir [Exiger une évaluation du risque](#require-a-risk-assessment).

## Modèle de surveillance {#monitoring-model}

Un pipeline de surveillance utile comporte quatre étapes :

1. **Collecter** les signaux du registre et des opérateurs à partir des flux d’événements Torii, des requêtes et des métriques.
2. **Enrichir** les événements avec un contexte hors chaîne, comme le statut du client, les listes de contreparties, les identifiants de session de l’application, les limites attendues et les ID de dossier.
3. **Détecter** les comportements suspects au moyen de règles déterministes, de files d’examen ou d’une notation du risque.
4. **Répondre** en alertant les opérateurs, en suspendant des processus côté application, en révoquant des permissions inutiles ou en soumettant des transactions compensatoires lorsque votre processus de gouvernance le permet.

Gardez les décisions de politique en dehors du consensus, sauf si chaque validateur doit rejouer la même décision. La validation à l’exécution doit faire respecter les permissions et la validité des transactions. La surveillance de la fraude doit expliquer le risque, conserver les éléments de preuve et aider les opérateurs à agir vite.

## Signaux à collecter {#signals-to-collect}

Commencez par des abonnements étroits et n’ajoutez des flux plus larges que pour les enquêtes :

| Signal | Source | Utilisation |
| --- | --- | --- |
| Statut des transactions | Événements de pipeline | Détecter les rejets répétés, les échecs d’autorisation et les schémas de soumission inhabituels |
| Cycle de vie et métadonnées des comptes | Événements de données et requêtes sur les comptes | Détecter les nouveaux comptes, les changements d’alias, les mises à jour d’identité et les modifications inattendues de métadonnées |
| Soldes et transferts d’actifs | Événements de données et requêtes sur les actifs | Détecter les mouvements de valeur élevée, la dispersion rapide, le vidage de soldes et les contreparties inhabituelles |
| Rôles et permissions | Requêtes sur les rôles et les permissions, événements de données sur les rôles | Détecter l’élévation de privilèges, les octrois d’urgence et les accès à haut risque devenus inutiles |
| Changements de déclencheurs et de contrats | Événements de déclencheur, de contrat et d’exécuteur | Détecter les nouvelles automatisations, les chemins d’exécution modifiés et les mises à niveau suspectes |
| Changements de configuration et de pairs | Événements de configuration et de pair | Détecter les changements de gouvernance qui touchent la validation, le réseau ou la visibilité des opérateurs |
| État de santé côté opérateur | `/metrics` et routes de statut Sumeragi | Distinguer un comportement suspect d’un utilisateur d’une surcharge de nœud, d’une pression sur les files d’attente ou d’une panne de réseau |

Utilisez des [filtres d’événements](/fr/blockchain/filters.md) pour éviter de traiter tout le flux d’événements lorsqu’une règle ne concerne que les comptes, les actifs, les rôles ou les changements de configuration. Pour un rapprochement périodique, combinez le flux avec des [requêtes](/fr/blockchain/queries.md) paginées, afin que l’outil de surveillance puisse se rétablir après une interruption.

Les flux d’événements sont uniquement en direct. Ils n’ont pas de curseur de rejeu ; un outil de supervision qui se déconnecte manque donc les événements survenus entre-temps. Enregistrez la hauteur du dernier bloc traité. Après une reconnexion, lisez les blocs manquants dans le flux de blocs à `/v1/blocks/stream`, ou effectuez un rapprochement à l’aide de requêtes. Le flux de blocs exige la permission `CanReadAllLedgerData`. De plus, un outil de supervision ne voit les événements d’un espace de données restreint que si son compte a un accès en lecture à cet espace.

## Règles de détection {#detection-rules}

Les familles de règles courantes comprennent :

| Famille de règles | Exemple de condition | Réponse type |
| --- | --- | --- |
| Vélocité | Un compte transfère plus que le montant ou le nombre attendu dans une courte fenêtre | Alerter les examinateurs et suspendre les retraits de ce compte côté application |
| Dispersion | Des fonds passent d’un compte à de nombreux comptes nouvellement apparus | Exiger une approbation manuelle avant d’autoriser d’autres transferts |
| Vidage du solde | Une grande partie du solde d’un compte part peu après un changement de clé, d’alias ou de métadonnées | Signaler une possible prise de contrôle du compte |
| Élévation de privilèges | Une permission ou un rôle à haut risque est accordé en dehors d’une fenêtre de changement | Alerter les opérateurs et examiner la transaction d’octroi |
| Rafale de rejets | Un signataire ou un client produit des rejets de transaction répétés | Rechercher un abus d’identifiants d’accès, des erreurs d’intégration ou des tentatives de sondage |
| Changement d’automatisation | Un déclencheur, un contrat ou un objet lié à l’exécuteur change de façon inattendue | Suspendre les processus dépendants jusqu’à l’examen du changement |
| Changement sensible pour la gouvernance | L’état des pairs, de la configuration ou de l’environnement d’exécution change sans ticket approuvé | Comparer avec l’enregistrement de gouvernance et le processus de gestion des incidents |

Les règles doivent indiquer explicitement les éléments de preuve dont elles ont besoin, la fenêtre de temps qu’elles évaluent, l’action qu’elles déclenchent et la personne ou le système qui peut clore le dossier. Les seuils qui dépendent du risque client, du type d’actif ou de la juridiction ont leur place dans la configuration de votre service de surveillance, pas dans des scripts improvisés.

## Exiger une évaluation du risque {#require-a-risk-assessment}

La gouvernance peut activer un contrôle à l’admission avec le paramètre personnalisé `fraud_admission_policy_v1`. Chaque nœud applique alors la même règle à chaque transaction, à partir du bloc suivant :

| Champ | Signification |
| ------------------------------ | ------------------------------------------------------------------- |
| `version` | Toujours `1` |
| `enabled` | Active le contrôle. Il est désactivé par défaut |
| `required_minimum_band` | Niveau le plus bas accepté. S’il est absent, rien n’est vérifié |
| `missing_assessment_permitted` | Indique si une transaction sans évaluation est tout de même acceptée |
| `attesters` | Jusqu’à 256 moteurs de notation, chacun avec un `engine_id` et une clé publique |

Le client obtient une évaluation du service de notation avant de signer, puis place le résultat dans les métadonnées de la transaction :

| Clé de métadonnées | Valeur |
| ---------------------------- | ---------------------------------------------------------------- |
| `fraud_assessment_band` | `low`, `medium`, `high` ou `critical` |
| `fraud_assessment_tenant` | Nom du prestataire de paiement qui a demandé la note |
| `fraud_assessment_score_bps` | La note, jusqu’à 10 000. Elle doit correspondre au niveau |
| `fraud_assessment_envelope` | La `FraudAssessment` signée, encodée en Norito, au format base64 |
| `fraud_assessment_digest` | Hash de l’évaluation sans sa signature, en hexadécimal |

Le nœud déduit de la note le niveau attendu, selon l’une de ces deux échelles :

| Note | `low` | `medium` | `high` | `critical` |
| ------------- | ----------- | ----------- | ----------- | ------------ |
| 1 000 ou moins | 0-249 | 250-549 | 550-749 | 750-1 000 |
| Plus de 1 000 | 1 001-2 499 | 2 500-5 499 | 5 500-7 499 | 7 500-10 000 |

Utilisez une seule échelle dans votre moteur de notation. Sur une échelle de 0 à 10 000, évitez les notes de 1 000 ou moins, car le nœud les lit sur la plus petite échelle : une note de 900 est `critical`.

L’enveloppe et l’empreinte sont obligatoires lorsque la politique énumère des attestateurs. Le nœud vérifie alors la signature du moteur, l’égalité entre la note signée et celle des métadonnées, ainsi que l’empreinte.

Prenez connaissance des limites de ce contrôle avant de vous y fier :

- Il rejette un niveau **inférieur** au minimum. Si `required_minimum_band` vaut `low`, toute évaluation valide est acceptée, y compris `critical`. Le contrôle prouve qu’un moteur a attribué une note. Il ne bloque pas les paiements risqués.
- Le nœud ne lit pas la `decision` du moteur et ne compare pas l’évaluation à la transaction. Une évaluation signée peut être jointe à une autre transaction. Votre service doit rejeter toute réutilisation.
- Sans attestateurs, la note n’est qu’une affirmation de l’expéditeur.
- Les métadonnées sont publiques. Utilisez un pseudonyme pour le prestataire et n’incluez jamais de données de clients.
- Les opérations intégrées de paiement et de règlement privé n’envoient pas de métadonnées ; une politique qui exige une évaluation les rejette donc.

Dans la configuration du nœud, `[fraud_monitoring]` ne contient que les paramètres du service de notation : `service_endpoints`, `connect_timeout_ms` (500) et `request_timeout_ms` (1500). Ces paramètres ne peuvent ni accepter ni rejeter une transaction.

Lorsque la télémétrie est activée, `/metrics` rend compte du contrôle :

| Métrique | Ce qu’elle compte |
| ------------------------------------ | -------------------------------------------------------------- |
| `fraud_psp_assessments_total` | Évaluations, par prestataire et par niveau |
| `fraud_psp_missing_assessment_total` | Transactions sans évaluation, avec la cause `missing` ou `permitted` |
| `fraud_psp_invalid_metadata_total` | Métadonnées mal formées, par champ |
| `fraud_psp_attestation_total` | Résultats des vérifications de signature et d’empreinte, par moteur |
| `fraud_psp_score_bps` | Distribution des notes |

## Enregistrements de risque des comptes {#account-risk-records}

Le registre peut aussi stocker une politique de multiplicateur de frais et une valeur de risque pour chaque compte. Cette partie s’appelle Hijiri. Une mise à jour exige la permission `CanSetHijiriParameters`.

Ces enregistrements n’ont aucun effet sur les paiements. Aucun calcul de frais ne les lit ; ils ne bloquent pas de transactions et n’ont pas d’incidence sur les validateurs. Ne comptez pas sur eux comme contrôle antifraude.

## Mesures de réponse {#response-controls}

Concevez les actions de réponse avant d’activer les alertes. Un cas de fraude grave doit avoir un parcours documenté, de la détection au confinement :

- avertir les responsables de la sécurité, de l’exploitation et du métier dont relève le domaine ou la définition d’actif concernés
- conserver la hauteur de bloc, le hash de bloc, le hash de transaction, l’autorité, la charge utile et l’instantané de requête utilisés par la règle de détection
- suspendre les actions côté application extérieures au registre, comme les processus de paiement, de retrait, de signature, de pont ou de règlement
- révoquer les rôles ou les permissions que le plan de réponse aux incidents ne justifie plus
- ne soumettre des transactions de suivi au registre que lorsque la politique de gouvernance active et le modèle de permissions le permettent
- renouveler les clés lorsque les éléments de preuve suggèrent la compromission d’un signataire

Évitez de donner au service de surveillance un large accès en écriture. Utilisez un compte technique dédié, doté du plus petit ensemble de permissions nécessaire aux actions de réponse qu’il est autorisé à effectuer. Une approbation humaine doit rester présente dans tout processus qui peut déplacer des actifs, changer des permissions ou modifier la configuration destinée aux validateurs.

## Éléments de preuve et conservation {#evidence-and-retention}

Stockez les éléments de preuve de la surveillance dans un système en ajout seul, distinct du répertoire de données du validateur. Chaque alerte doit comprendre :

- nom et filtre du flux d’événements
- hauteur et hash du bloc
- hash et autorité de la transaction
- ID du compte, du domaine, de l’actif, du rôle, du déclencheur ou de la configuration concernés
- charge utile brute de l’événement ou son hash canonique
- instantanés de requête utilisés pour enrichir l’alerte
- nom, version, seuil et note de la règle, et décision de l’examinateur

Ne stockez pas de notes d’enquête sensibles sous forme de métadonnées publiques du registre, sauf si la politique de gouvernance des données du réseau l’autorise explicitement. Si vous devez relier un dossier hors chaîne à un état sur la chaîne, préférez un identifiant de dossier, une attestation signée ou un engagement par hash qui ne révèle pas de détails privés.

## Liste de contrôle de mise en œuvre {#implementation-checklist}

- Activez le profil de télémétrie nécessaire à `/metrics` et aux routes d’opérateur.
- Abonnez-vous aux flux d’événements Torii avec des filtres étroits pour les objets que vous surveillez.
- Conservez de façon persistante la hauteur du dernier bloc traité et comblez les lacunes après une reconnexion.
- Rapprochez les flux et les requêtes paginées à intervalles réguliers.
- Conservez les seuils de risque et les listes d’autorisation dans une configuration sous gestion de versions.
- Testez les règles d’alerte sur des blocs historiques avant d’activer des actions automatisées.
- Utilisez des comptes techniques dédiés pour les actions de réponse.
- Examinez régulièrement les octrois de rôles et de permissions.
- Intégrez les alertes de surveillance de la fraude au processus de réponse aux incidents.

## Pages connexes {#related-pages}

- [Événements](/fr/blockchain/events.md)
- [Suivre les événements en continu](/fr/cookbook/stream-events.md)
- [Filtres](/fr/blockchain/filters.md)
- [Requêtes](/fr/blockchain/queries.md)
- [Permissions](/fr/blockchain/permissions.md)
- [Performances et métriques](/fr/guide/advanced/metrics.md)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
- [Sécurité opérationnelle](/fr/guide/security/operational-security.md)
