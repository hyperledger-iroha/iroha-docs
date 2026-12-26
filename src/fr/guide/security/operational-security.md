---
translation_locale: fr
translation_source: /guide/security/operational-security.md
translation_source_hash: 042673aca63962b4b3f91e59c29bc5030ada7d63f082991899951301cb1f6887
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Sécurité opérationnelle {#operational-security}

La sécurité opérationnelle protège les personnes, les hôtes, les identifiants d’accès et les procédures qui entourent un déploiement Iroha. Le registre consigne les changements d’état acceptés. Les opérateurs doivent sécuriser séparément leurs postes de travail, leurs clés de signature et leur processus de réponse aux incidents.

Utilisez les contrôles ci-dessous comme base de référence du déploiement. Adaptez-les à la valeur exposée et aux exigences de votre organisation.

## Établir une base de référence opérationnelle {#establish-an-operational-baseline}

- Tenez un inventaire des hôtes de validateur, des identités de pair, des comptes autorités, des appareils de signature, des points de terminaison publics et des personnes responsables.
- Utilisez des identifiants d’accès distincts pour le développement, les tests et la production. Affectez chaque signataire, jeton d’accès et clé privée à un seul environnement.
- Conservez la configuration et l’automatisation du déploiement dans un système de gestion de versions qui permet la relecture. Injectez les secrets à l’exécution depuis un coffre à secrets ou un appareil de signature approuvé.
- Consignez les hashs ou les signatures attendus des artefacts de version. Vérifiez-les avant le déploiement. Limitez le nombre de personnes qui peuvent remplacer les binaires, les fichiers de genèse, la configuration ou les définitions de service.
- Appliquez le principe du moindre privilège aux comptes du système d’exploitation, aux permissions Iroha et à l’administration du réseau. N’accordez à chaque rôle que les droits nécessaires à son travail.
- Testez les procédures de sauvegarde, de restauration, de remplacement de clé et de récupération de pair avant la mise en production.

Consultez [Principes de sécurité](./security-principles.md) et [Préparation à la mise en production](../best-practices/release-readiness.md) lorsque vous définissez cette base de référence.

## Protéger les clés et les signataires {#protect-keys-and-signers}

- Gardez les clés privées, les graines, les jetons d’accès, les en-têtes d’autorisation et les secrets de récupération hors de la gestion de versions, des outils de suivi de tickets, des historiques de discussion, des captures d’écran et de la documentation publique.
- Utilisez une signature matérielle ou isolée pour les autorités à forte valeur. Gardez les clés brutes hors des navigateurs et des processus d’application généralistes lorsqu’un client peut déléguer la signature.
- Utilisez des autorités distinctes pour les transactions courantes, la gouvernance, le déploiement et la récupération.
- Chiffrez le stockage des secrets et ses sauvegardes. Appliquez à la sauvegarde d’une clé privée les mêmes contrôles d’accès qu’à la clé en service.
- Maintenez une procédure de remplacement ou de révocation éprouvée. Remplacez une clé lorsque la politique l’exige ou en cas de soupçon d’exposition.
- Exigez un examen indépendant pour tout changement de la composition des validateurs, des rôles privilégiés ou des actifs de forte valeur.

Voir [Générer des clés cryptographiques](./generating-cryptographic-keys.md) et [Stocker des clés cryptographiques](./storing-cryptographic-keys.md) pour les recommandations propres aux clés.

## Renforcer la sécurité des nœuds et de l’accès des opérateurs {#harden-nodes-and-operator-access}

- Exécutez les nœuds et les outils d’opérateur sur des systèmes à jour de correctifs et encore pris en charge par leur éditeur. Désactivez les services inutiles.
- N’accordez un accès d’administration à des opérateurs nommés que par des canaux audités et chiffrés.
- Placez les interfaces non publiques sur un réseau privé ou un [VPN](./vpn.md).
- N’exposez que les routes Torii, de supervision et d’application nécessaires au déploiement.
- Protégez chaque entrée publique par des limites de débit et une sécurité du transport adaptées à l’environnement.
- Protégez les fichiers de configuration et les identifiants d’accès des services par des permissions de fichier restrictives. Gardez les secrets hors des lignes de commande, des listes de processus et de l’historique du shell.
- Séparez les fonctions de validateur, de client, de supervision et de sauvegarde lorsque le modèle de risque exige un contrôle indépendant.
- Synchronisez l’heure à partir de sources de confiance. Conservez assez de journaux du système, des services et du réseau pour une enquête.

## Sécuriser le navigateur et les tâches d’administration {#secure-browser-and-admin-workflows}

Pour un opérateur qui utilise une interface web :

- Utilisez un navigateur entièrement à jour et encore pris en charge par son éditeur, sur un poste de travail géré.
- Utilisez un profil ou un appareil réservé à l’opérateur, avec les seules extensions nécessaires.
- Vérifiez l’origine et le certificat avant d’approuver une demande.
- Traitez comme des incidents les domaines ressemblants, les redirections inattendues et les demandes de clés brutes.
- Bloquez les sites et les extensions sans rapport avec la session active de l’opérateur.
- Utilisez des sessions de courte durée. Exigez une nouvelle authentification pour les actions privilégiées.
- Montrez les détails de la transaction au signataire. L’opérateur doit pouvoir vérifier l’autorité, le réseau, les instructions, les actifs et les frais avant l’approbation.

L’isolation du navigateur réduit l’exposition. Les opérateurs doivent tout de même examiner les transactions et utiliser une signature sûre.

## Surveiller et répondre {#monitor-and-respond}

Surveillez ces signaux :

- changements de composition des validateurs et des pairs
- échecs d’autorisation répétés ou instructions privilégiées inhabituelles
- changements inattendus de logiciel, de configuration ou de route
- échecs de signature, de requête et de transaction en dehors du niveau normal
- épuisement des ressources, consensus bloqué ou perte de pairs attendus
- changements d’actifs, de permissions et de comptes qui correspondent aux règles antifraude

Envoyez les alertes sur un canal indépendant de l’hôte concerné. Conservez avec leur horodatage les journaux utiles, les instantanés de configuration, les événements du registre et les hashs de transaction. Voir [Surveillance de la fraude](./fraud-monitoring.md) et [Performances et métriques](../advanced/metrics.md).

## Plan de reprise {#recovery-plan}

Préparez le plan de récupération avant la mise en production. Il doit indiquer :

- qui peut déclarer et coordonner un incident
- comment joindre les validateurs, les opérateurs d’infrastructure, les responsables d’application et les utilisateurs touchés
- quelles autorités peuvent révoquer des permissions, remplacer des clés ou modifier la composition des pairs
- où sont stockés les binaires de confiance, la configuration, les enregistrements de genèse, les sauvegardes et les inventaires de clés
- comment valider le réseau et les applications qui en dépendent après la récupération

Lorsqu’un incident se produit :

1. Isolez l’hôte, l’identifiant d’accès, la route ou l’autorité concernés. Conservez les éléments de preuve.
2. Conservez les journaux et les références au registre. Consignez chaque action de récupération.
3. Révoquez ou remplacez les identifiants d’accès et les permissions exposés selon le processus de gouvernance approuvé.
4. Restaurez les logiciels et la configuration à partir d’artefacts vérifiés.
5. Confirmez la composition du réseau de pairs, l’état du consensus, les routes publiques, la supervision et les lectures des applications. Ne reprenez les écritures qu’une fois ces vérifications réussies.
6. Documentez la cause première. Mettez à jour les contrôles, l’automatisation et les exercices.

::: warning

Suivez des procédures révisées à l’avance pour les actions irréversibles sur le registre. Exigez les approbations adaptées à l’autorité et aux actifs concernés.

:::
