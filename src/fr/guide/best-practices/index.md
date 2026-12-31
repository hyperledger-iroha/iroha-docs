---
translation_locale: fr
translation_source: /guide/best-practices/index.md
translation_source_hash: b668a6053f9c34cc6c801d29cb627fcd4d5bdd81a99f2374df2f8192f21edf4b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Bonnes pratiques {#best-practices}

Cette section rassemble des recommandations orientées vers la production pour les applications et les réseaux Iroha. Elle est organisée selon la décision que vous devez prendre, et non selon la fonctionnalité qui la met en œuvre.

Utilisez-la comme liste de contrôle avant une répétition sur un réseau de test partagé, un lancement en production ou une version majeure du client.

## Catégories {#categories}

| Catégorie | Contenu |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Développement d’applications](./application-development.md) | Configuration du client, soumission des transactions, nouvelles tentatives, événements, requêtes et développement assisté par des agents |
| [Modélisation des données](./data-modeling.md) | Domaines, comptes, actifs, NFT, métadonnées, données hors chaîne et conventions de nommage |
| [Déploiement du réseau](./network-deployment.md) | Genèse, topologie, clés des pairs, exposition de Torii, paramètres du consensus et séparation des environnements |
| [Exploitation](./operations.md) | Observabilité, procédures d’exploitation, sauvegardes, gestion des changements, contrôles de capacité et traitement des incidents |
| [Sécurité et accès](./security-and-access.md) | Gestion des secrets, permissions, comptes techniques, accès réseau et pistes d’audit |
| [Préparation à la mise en production](./release-readiness.md) | Réseau local, Taira, Minamoto, contrôles de compatibilité, protections sur les réseaux réels et planification du retour en arrière |

## Règles transversales {#cross-cutting-rules}

- Séparez les configurations de développement local, de réseau de test partagé et de production.
- Considérez la genèse, la topologie des pairs, la politique de l’exécuteur et les clés comme des artefacts de déploiement contrôlés.
- Modélisez délibérément l’état durable du registre. N’utilisez pas les métadonnées comme un fourre-tout pour des données volumineuses, privées ou qui changent très souvent.
- Soumettez les transactions par des processus idempotents capables de gérer le rejet, l’expiration, les nouvelles tentatives et un statut tardif.
- Préférez des permissions étroites, des comptes techniques dédiés et des procédures d’exploitation explicites à un accès administrateur étendu.
- Utilisez des réseaux locaux jetables et des réseaux de test partagés pour des diagnostics facultatifs. Les exécutions complètes de régression, les répétitions et les durées d'endurance ne sont pas des prérequis au déploiement ; la garde des sources signées et les propres vérifications du flux de déploiement continuent de s'appliquer.

## Références connexes {#related-references}

- [Configuration et gestion](/fr/guide/configure/overview.md)
- [Sécurité](/fr/guide/security/)
- [Performances et métriques](/fr/guide/advanced/metrics.md)
- [Matrice de compatibilité](/fr/reference/compatibility-matrix.md)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
- [Jetons de permission](/fr/reference/permissions.md)
