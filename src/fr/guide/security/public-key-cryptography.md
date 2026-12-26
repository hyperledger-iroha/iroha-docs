---
translation_locale: fr
translation_source: /guide/security/public-key-cryptography.md
translation_source_hash: c1cb678143fd2ccb8acb38549dfa34d3f09156bc99a11ee41dffef10849f585b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Cryptographie à clé publique {#public-key-cryptography}

La cryptographie à clé publique utilise une clé publique et une clé privée liées entre elles. La clé publique peut être partagée. La clé privée doit rester sous le contrôle de l’autorité. La sécurité repose sur l’utilisation d’un algorithme pris en charge, la génération des clés avec un aléa sûr et la protection de la clé privée.

## Signatures numériques {#digital-signatures}

Un signataire crée une signature numérique avec une clé privée. Un vérificateur contrôle la signature avec la clé publique correspondante.

Une signature valide montre que les octets signés n’ont pas été modifiés et que le détenteur de la clé privée les a approuvés. Elle n’identifie pas une personne à elle seule. L’identité dépend de la façon dont la clé publique ou le contrôleur du compte a été enregistré et administré.

Les signatures attestent l’intégrité et l’autorisation. Elles ne chiffrent pas le contenu signé.

Iroha prend en charge plusieurs algorithmes de signature, dont Ed25519, secp256k1 et ML-DSA-65. ML-DSA-65 est conçu pour résister aux attaques par ordinateur quantique. Chaque réseau décide des algorithmes que ses comptes peuvent utiliser. Voir [Algorithmes](./generating-cryptographic-keys.md#algorithms).

## Chiffrement à clé publique {#public-key-encryption}

Certains schémas à clé publique chiffrent des données pour la clé publique d’un destinataire. Le destinataire déchiffre ces données avec la clé privée correspondante. Le chiffrement et la signature sont des opérations distinctes, qui peuvent utiliser des clés ou des algorithmes différents.

La signature des transactions Iroha ne rend pas confidentielles les données publiques du registre. Utilisez le mécanisme de confidentialité approuvé pour le déploiement lorsque le contenu de la charge utile doit rester privé.

## Clés côté client {#keys-on-the-client-side}

Chaque transaction doit satisfaire à la politique configurée du contrôleur du compte. Un compte simple peut utiliser une seule clé de signature. Un compte soumis à la gouvernance peut utiliser une politique de contrôleur plus complexe.

Le logiciel client doit protéger les clés privées et les autres éléments du contrôleur. Une configuration client en clair ne convient qu’au développement local et aux tests contrôlés. Les intégrations de production doivent utiliser un gestionnaire de secrets, un stockage de clés adossé au matériel, un service de signature isolé ou un autre périmètre de signature audité.

Utilisez des clés distinctes pour des environnements et des usages distincts. Réutiliser une même clé relie ces usages entre eux et aggrave les conséquences d’une exposition.

Voir [Générer des clés cryptographiques](./generating-cryptographic-keys.md), [Stocker des clés cryptographiques](./storing-cryptographic-keys.md) et [Sécurité opérationnelle](./operational-security.md).
