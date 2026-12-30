---
translation_locale: fr
translation_source: /guide/security/index.md
translation_source_hash: d9790d9ca7ea3e55f26c523da8e16d05977fe5effd9496d3368788f498d42fd4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Sécurité {#security}

Sécurisez un déploiement Iroha comme tout système qui traite des données sensibles et de la valeur. Protégez les clés de signature, l’accès au réseau, l’exploitation des nœuds, la supervision et la réponse aux incidents. Un registre ne supprime pas le besoin de ces contrôles.

## Navigation {#navigation}

Cette section présente les différents aspects de la sécurité de votre réseau Iroha. Pour en savoir plus, choisissez l’un des sujets suivants :

- [Principes de sécurité](./security-principles.md) :

  Principes essentiels pour protéger les données et réduire le risque de violation.

- [Réseaux privés virtuels](./vpn.md) :

  Comment utiliser un VPN pour restreindre l’accès entre pairs, à Torii et des opérateurs dans les déploiements privés ou de consortium.

- [Sécurité opérationnelle](./operational-security.md) :

  Contrôles quotidiens pour les accès, la supervision, la réponse aux incidents et les postes de travail des opérateurs.

- [Surveillance de la fraude](./fraud-monitoring.md) :

  Comment utiliser les événements du registre, les requêtes, les permissions et les signaux d’exploitation pour détecter une activité suspecte et conserver les éléments de preuve de la réponse.

- [Sécurité des mots de passe](./password-security.md) :

  Entropie des mots de passe, construction de mots de passe forts et défaillances courantes.

- [Cryptographie à clé publique](./public-key-cryptography.md) :

  Chiffrement à clé publique, signatures et communication authentifiée.

  - [Générer des clés cryptographiques](./generating-cryptographic-keys.md) :

    Générer des clés cryptographiques prises en charge avec `kagami`.

  - [Stocker des clés cryptographiques](./storing-cryptographic-keys.md) :

    Stocker des clés cryptographiques avec des contrôles en couches adaptés au déploiement.
