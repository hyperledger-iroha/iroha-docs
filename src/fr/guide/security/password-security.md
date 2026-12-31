---
translation_locale: fr
translation_source: /guide/security/password-security.md
translation_source_hash: 093be5b91700b9a6f85b45dc873c8c29d90397d5c9e3c842a77bfb03e97b37da
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Sécurité des mots de passe {#password-security}

Les mots de passe peuvent protéger les consoles d’opérateur, les coffres de secrets, les sauvegardes et les fichiers de clés locaux. Un mot de passe n’est qu’une mesure parmi d’autres. Associez-le à une garde sécurisée des clés, à des contrôles d’accès et, lorsqu’elle est disponible, à l’authentification multifacteur.

## Utiliser des mots de passe uniques et générés {#use-unique-generated-passwords}

- Générez un mot de passe différent pour chaque compte et chaque environnement.
- Utilisez un gestionnaire de mots de passe pour créer et stocker de longs mots de passe aléatoires.
- N’utilisez une phrase secrète de plusieurs mots que si ces mots sont tirés au hasard d’une liste suffisamment longue.
- N’utilisez pas de noms, de dates, d’adresses, de citations, de suites de touches du clavier ni de fragments déjà employés dans les mots de passe.
- Utilisez un jeton généré par le service ou une clé cryptographique plutôt qu’un mot de passe saisi par une personne lorsque le service prend en charge cette méthode.

La longueur et l’imprévisibilité comptent plus que les substitutions décoratives. Ajouter un symbole à un mot prévisible ne rend pas le résultat sûr.

## Protéger les comptes à mot de passe {#protect-password-based-accounts}

- Activez l’authentification multifacteur résistante à l’hameçonnage lorsqu’elle est disponible.
- Appliquez des limites de débit, une politique de verrouillage et des alertes aux échecs d’authentification répétés.
- N’envoyez les mots de passe que par des canaux authentifiés et chiffrés.
- Ne placez jamais de mots de passe ni de codes de récupération dans les journaux, les lignes de commande, les dépôts de code source, les fichiers de configuration, les tickets ou les messageries.
- Stockez les vérificateurs de mots de passe côté serveur avec une fonction de hachage de mots de passe salée et coûteuse en mémoire, et avec des paramètres adaptés au déploiement.

## Stockage, récupération et remplacement {#storage-recovery-and-replacement}

- Utilisez un gestionnaire de mots de passe audité, avec des sauvegardes chiffrées et testées.
- Stockez les codes de récupération séparément de l’appareil qu’ils permettent de récupérer. Une copie papier protégée et hors ligne peut convenir aux éléments de récupération.
- Limitez l’accès aux exports du gestionnaire de mots de passe et aux supports de sauvegarde.
- Remplacez un mot de passe après une exposition présumée, une réutilisation non autorisée ou un événement pour lequel la politique impose ce remplacement.
- Testez les procédures de récupération de compte avant le lancement en production.

::: warning

Un mot de passe qui déverrouille une clé privée ne peut pas rendre sûre une copie exposée de cette clé. En cas d’exposition présumée d’une clé privée, suivez la procédure de remplacement ou de révocation des clés du déploiement.

:::

Voir [Sécurité opérationnelle](./operational-security.md) et [Stocker des clés cryptographiques](./storing-cryptographic-keys.md).
