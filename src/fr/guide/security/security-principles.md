---
translation_locale: fr
translation_source: /guide/security/security-principles.md
translation_source_hash: 20139011c663a0bca6f9e486ef81f698370c34f8f02319317805b0d1dfb049c7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Principes de sécurité {#security-principles}

Un registre Iroha vérifie les instructions signées et applique les permissions. Il ne sécurise ni les clés privées, ni les hôtes, ni les applications, ni les postes de travail des opérateurs, ni les procédures de gouvernance. C’est au déploiement de protéger ces systèmes.

Appliquez ces principes lorsque vous concevez et exploitez un réseau Iroha.

## Traiter l’autorité comme une frontière de sécurité {#treat-authority-as-a-security-boundary}

- Une personne ou un processus qui contrôle une clé privée peut agir avec l’autorité attribuée à cette clé.
- Donnez à chaque environnement et à chaque rôle opérationnel une autorité distincte.
- Gardez les clés de production et les clés de récupération séparées des identifiants d’accès courants de développement et de test.
- Consignez qui est responsable de chaque autorité, où se trouve son signataire et comment elle peut être remplacée ou révoquée.

Voir [Cryptographie à clé publique](./public-key-cryptography.md) et [Stocker des clés cryptographiques](./storing-cryptographic-keys.md).

## Appliquer le principe du moindre privilège {#apply-least-privilege}

- N’accordez que les permissions Iroha, l’accès aux hôtes et l’accès réseau nécessaires à un rôle.
- Séparez la signature courante des transactions des autorités de gouvernance, de déploiement et de récupération.
- Exigez une approbation indépendante pour les changements susceptibles d’affecter la composition des validateurs, les permissions privilégiées ou les actifs de grande valeur.
- Réexaminez les accès après un changement de rôle et supprimez ceux qui ne sont plus nécessaires.

## Superposer les protections {#use-layers-of-protection}

- Protégez les signataires, les applications, les systèmes d’exploitation, les réseaux et l’accès physique. Ne vous reposez pas sur une seule mesure.
- N’exposez que les routes Torii, de pairs, de supervision et d’application nécessaires au déploiement.
- Utilisez des canaux authentifiés et chiffrés pour l’accès d’administration et les données sensibles.
- Appliquez les correctifs aux systèmes et désactivez les services que le déploiement n’utilise pas.
- Ne placez jamais de secrets dans la gestion de versions, les lignes de commande, les journaux, les tickets, les messageries ou la documentation publique.

## Rendre les déploiements vérifiables {#make-deployments-reviewable}

- Gardez sous gestion de versions la configuration non secrète et l’automatisation du déploiement.
- Passez en revue les changements apportés aux binaires, à la configuration, aux éléments de la genèse, à la composition des validateurs, aux permissions et aux routes publiques.
- Vérifiez les artefacts de version avant le déploiement. Consignez les versions et les hashs approuvés.
- Testez la combinaison exacte de binaire et de configuration qui s’exécutera en production.
- Préservez le comportement déterministe du réseau. L’accélération matérielle ne doit pas modifier les résultats visibles par les pairs.

## Surveiller et conserver les éléments de preuve {#monitor-and-preserve-evidence}

- Surveillez l’état des pairs, la progression du consensus, les changements de permissions, les instructions privilégiées, les échecs d’authentification et les changements de configuration inattendus.
- Envoyez les alertes importantes à un système qui ne dépend pas de l’hôte concerné.
- Conservez les journaux utiles, les références au registre, les instantanés de configuration et les hashs des transactions avec des horodatages fiables.
- Considérez l’absence de données de supervision comme un problème opérationnel qui nécessite une investigation.

## Préparer la reprise avant le lancement {#prepare-recovery-before-launch}

- Définissez qui peut déclarer un incident et qui peut approuver les actions de récupération.
- Testez les procédures de sauvegarde, de restauration, de remplacement de clés, de révocation de permissions et de récupération des pairs.
- Gardez à disposition pendant un incident les artefacts de version, la configuration, les enregistrements de genèse et les inventaires de confiance.
- Restaurez d’abord les lectures et la supervision. Ne reprenez les écritures qu’une fois que le réseau récupéré et les applications dépendantes ont passé leurs vérifications.
- Analysez chaque incident et mettez à jour les contrôles, l’automatisation et les exercices.

::: warning

Les actions sur le registre peuvent être irréversibles. Utilisez des procédures révisées à l’avance et obtenez les approbations requises avant de soumettre une transaction de récupération ou de gouvernance.

:::

Poursuivez avec [Sécurité opérationnelle](./operational-security.md) et [Préparation à la mise en production](../best-practices/release-readiness.md).
