---
translation_locale: fr
translation_source: /guide/best-practices/operations.md
translation_source_hash: 402b533e2c30c3c61f84e919b46c58996ece04d54a6c93b961af43be23fa485a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Exploitation {#operations}

Être prêt pour l’exploitation signifie que le réseau peut être observé, modifié, sauvegardé et récupéré sans dépendre d’un accès improvisé aux hôtes des validateurs.

## Observabilité {#observability}

- Choisissez délibérément le profil de télémétrie. Le profil par défaut, `operator`, sert `/status`, ainsi que les routes de statut Sumeragi pour les requêtes signées par une clé d’opérateur. Utilisez `extended` lorsque `/metrics` est nécessaire, et `full` pendant les campagnes de test qui ont aussi besoin des routes de développement.
- Affichez dans des tableaux de bord le débit accepté, le débit rejeté, la latence de finalisation, la profondeur et la saturation des files d’attente, les changements de vue, les messages de consensus abandonnés et la pression sur le stockage.
- Gardez les instantanés de statut, les collectes de métriques, les journaux et la configuration du déploiement dans le même jeu d’artefacts d’incident ou de test de performance.
- Déclenchez des alertes en cas de croissance soutenue de la file d’attente, de pics de rejets inattendus, de hauteur de bloc bloquée, de changements de vue à répétition et de changements d’état des pairs.

Voir [Performances et métriques](/fr/guide/advanced/metrics.md).

## Procédures d’exploitation {#runbooks}

- Rédigez des procédures d’exploitation pour le redémarrage d’un pair, la dégradation de Torii, la compromission d’une clé, les erreurs de permissions, l’épuisement du sponsor des frais, les files d’attente bloquées et les symptômes d’une partition du réseau.
- Indiquez les vérifications exactes en lecture seule à effectuer avant les opérations d’écriture, surtout pour l’enregistrement de pairs, l’octroi de permissions et les changements de paramètres.
- Gardez les contacts d’urgence et les règles d’escalade hors du dépôt de documentation s’ils contiennent des données opérationnelles privées.
- Révisez les procédures d’exploitation après chaque incident, répétition ou mise à niveau majeure.

Voir [Sécurité opérationnelle](/fr/guide/security/operational-security.md).

## Sauvegardes et récupération {#backups-and-recovery}

- Sauvegardez le stockage des pairs selon le point de récupération exigé par le déploiement. Arrêtez d’abord le nœud, afin que la copie soit cohérente.
- Excluez `<data_dir>/state/kura-sumeragi-records` de toutes les sauvegardes et images disque. Ce sont les enregistrements de sûreté de signature du validateur, et une ancienne copie ne peut pas l’empêcher de voter deux fois.
- Validez les restaurations sur des hôtes hors production. Le nœud étant arrêté, exécutez `iroha3d --config <file> --check-storage` pour confirmer que les blocs sont lisibles, et `--check-replay` pour les exécuter de nouveau et comparer les résultats à ceux qui ont été certifiés.
- Après avoir restauré ou cloné les données d’un validateur, démarrez-le une fois avec `--sumeragi-storage-restored`. Restaurez au plus `f` validateurs à la fois.
- Assurez-vous que la genèse signée, les métadonnées de version, la configuration des pairs et les registres de garde des clés restent récupérables même si l’hôte d’un validateur est indisponible.
- Documentez si une procédure de récupération se synchronise depuis d’autres pairs, restaure une sauvegarde ou remplace un pair défaillant par une nouvelle identité.
- Ne testez jamais pour la première fois les procédures de restauration pendant un incident de production.

## Gestion des changements {#change-management}

- Considérez les changements de configuration sur la chaîne comme des transactions qui exigent une revue, des lectures préalables, une autorisation et une vérification après le changement.
- Pour changer les paramètres d’un nœud, modifiez son fichier, vérifiez-le avec `--check-config`, puis redémarrez le nœud. Aucune interface distante ne permet de les changer.
- Redémarrez un validateur à la fois, et attendez qu’il ait rattrapé son retard avant de redémarrer le suivant.
- Déployez progressivement les mises à niveau des binaires des pairs, avec un plan de compatibilité et un point de décision pour le retour en arrière.
- Évitez de modifier la topologie des pairs, les paramètres de consensus et la charge applicative dans la même fenêtre de maintenance, sauf si le plan de migration l’exige.
- Consignez les hashs des transactions et les hauteurs de bloc des changements opérationnels.

Voir [Rechargement à chaud](/fr/guide/advanced/hot-reload.md) et [Matrice de compatibilité](/fr/reference/compatibility-matrix.md).

## Revues de capacité {#capacity-reviews}

- Refaites les tests de charge lorsque le nombre de validateurs, le matériel, l’emplacement dans le réseau, la composition de la charge de travail ou les paramètres du consensus changent.
- Mesurez la montée en charge, le régime permanent et la charge de pointe attendue plutôt que de vous fier à un court échantillon de débit dans le meilleur des cas.
- Comparez le débit accepté au débit finalisé et à la profondeur de la file d’attente. Si le TPS soumis dépasse le TPS finalisé et que les files d’attente s’allongent, le réseau a dépassé la charge qu’il peut soutenir.
