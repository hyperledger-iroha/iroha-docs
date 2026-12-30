---
translation_locale: fr
translation_source: /guide/best-practices/data-modeling.md
translation_source_hash: 0d75717181cf9b5931d9330e9b774c4909ea9a3dd90d56d23854fa22aea5f02a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Modélisation des données {#data-modeling}

Modélisez les données du registre en fonction de la propriété, du comportement de transfert, des limites de permissions et des schémas de requête. Choisissez la plus petite représentation sur la chaîne qui permette l’auditabilité et une exécution déterministe.

## Domaines et comptes {#domains-and-accounts}

- Utilisez les domaines pour représenter les frontières administratives et les frontières de politique. Gardez des noms de domaine stables, car ils apparaissent dans les alias de comptes et d’actifs. Les ID de compte ne contiennent pas de domaine.
- Évitez de confier à un seul compte des responsabilités sans rapport entre elles. Utilisez des comptes distincts pour les utilisateurs, les services, les déclencheurs, les opérateurs et les sponsors des frais.
- Utilisez les identifiants canoniques de compte et de domaine dans la configuration et les tests. Les noms Iroha sont sensibles à la casse après l’analyse canonique.
- Gardez les identités de test et de production visiblement distinctes dans les noms, les domaines et les chemins des fichiers de configuration.

Voir [Domaines](/fr/blockchain/domains.md), [Comptes](/fr/blockchain/accounts.md) et [Conventions de nommage](/fr/reference/naming.md).

## Actifs et NFT {#assets-and-nfts}

- Utilisez des actifs numériques pour les soldes fongibles et les quantités transférables.
- Utilisez des NFT ou des objets propres au domaine métier pour les enregistrements à propriétaire unique.
- Évitez d’encoder uniquement dans les métadonnées un état porteur de valeur. Les actifs et les NFT fournissent des événements de cycle de vie, une sémantique de transfert et des contrôles de permission que les métadonnées n’offrent pas.
- Définissez la précision, la politique d’offre, la responsabilité de l’émetteur et l’autorité d’émission et de destruction avant d’exposer un actif aux applications.

Voir [Actifs](/fr/blockchain/assets.md), [NFT](/fr/blockchain/nfts.md) et [RWA](/fr/blockchain/rwas.md).

## Métadonnées {#metadata}

- Utilisez les métadonnées pour des attributs compacts des objets du registre, comme des libellés, des ID d’intégration, des indicateurs de politique, des hashs, des URI ou des références adressées par leur contenu.
- Gardez des clés de métadonnées stables et documentées. Changer le nom d’une clé alors que des clients en dépendent crée un problème de migration.
- Ne stockez pas directement dans les métadonnées de gros documents, des journaux, des données privées d’utilisateurs ou un état d’application qui change très souvent.
- Lorsque les métadonnées pointent vers des données hors chaîne, stockez une référence vérifiable, comme un hash du contenu, une URI, un chemin SoraFS, une référence de manifeste ou un engagement compact.

Voir [Choix de stockage : métadonnées et registre](/fr/guide/configure/metadata-and-store-assets.md) et [Métadonnées](/fr/blockchain/metadata.md).

## Permissions selon le modèle {#permissions-by-model}

- Concevez les rôles autour des opérations métier, et non selon des commodités de mise en œuvre. Un rôle qui porte le nom d’une fonction ou d’un service est plus facile à auditer qu’un rôle qui porte le nom d’une capacité technique étendue.
- Limitez la portée des jetons de permission au plus petit objet qui convient au processus.
- Considérez comme des permissions à fort impact celles qui portent sur l’émission, la destruction, la gestion des pairs, les changements d’exécuteur, la gestion des déclencheurs et la modification des métadonnées.
- Décidez avant le lancement qui détient les permissions valables pour tout le réseau. Avec l’exécuteur par défaut, seule la genèse peut accorder certaines d’entre elles, dont `CanManagePeers`, `CanManageRoles` et `CanUpgradeExecutor`.
- Ajoutez des procédures explicites de révocation et de rotation pour les permissions temporaires.

Voir [Permissions](/fr/blockchain/permissions.md) et [Jetons de permission](/fr/reference/permissions.md).

## Forme des requêtes {#query-shape}

- Choisissez des identifiants et des clés de métadonnées adaptés aux requêtes dont votre application aura le plus souvent besoin.
- Paginez les grands ensembles de résultats et évitez les interfaces utilisateur qui exigent un parcours illimité de tout le registre pour des actions ordinaires.
- Gardez les index hors chaîne reconstructibles à partir des données et des événements du registre lorsqu’ils servent à un comportement critique de l’application.
