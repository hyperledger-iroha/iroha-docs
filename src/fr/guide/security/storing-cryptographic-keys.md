---
translation_locale: fr
translation_source: /guide/security/storing-cryptographic-keys.md
translation_source_hash: 4427ad8f07fc3a87eae1ee5a48a142a6bbc8c4998cb4344c22637aa32d7241e0
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Stocker des clés cryptographiques {#storing-cryptographic-keys}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Une clé privée peut autoriser toutes les actions permises à son autorité. Ne partagez jamais une clé privée. Protégez avec le même soin les graines, les secrets de récupération, les jetons d’accès et les fichiers de clés exportés.

Choisissez le dispositif de garde avant le lancement en production. Il doit correspondre à la valeur exposée au risque, à la politique du contrôleur du compte et au processus de récupération du déploiement.

## Définir le périmètre de garde {#define-the-custody-boundary}

- Tenez un inventaire de chaque autorité, avec sa clé publique, son algorithme, son environnement, son usage, son responsable de la garde, son emplacement de stockage, sa sauvegarde et sa procédure de remplacement.
- Utilisez des clés distinctes pour le développement, les tests, la production, les transactions courantes, la gouvernance, le déploiement et la récupération.
- Ne donnez aux personnes et aux processus l’accès qu’aux clés nécessaires à leur rôle.
- Exigez une approbation indépendante pour les signatures de grande valeur ou de gouvernance lorsque le modèle de risque l’impose.
- Consignez le réseau et l’autorité qu’un signataire peut utiliser. Un service de signature doit rejeter les requêtes hors de ce périmètre.

## Choisir une méthode de stockage appropriée {#choose-an-appropriate-storage-method}

Pour le développement local, des tests contrôlés ou une remise sécurisée de la garde, une clé peut être exportée dans un fichier aux permissions restreintes. Sur une plateforme Unix prise en charge, générez un nouveau répertoire de clés avec `kagami` :

```bash
kagami keys --algorithm ed25519 --out-dir ./client-key
```

Le répertoire parent doit exister, mais pas le répertoire cible. Kagami crée ce dernier de sorte que vous seul puissiez l’ouvrir. Kagami écrit `public.key` et `private.key` avec le mode `0600` ; `--pop` écrit aussi `pop.hex`. La commande échoue sur les plateformes où Kagami ne peut pas appliquer les règles du système de fichiers qui réservent l’accès au propriétaire.

Le fichier de clé privée est un export non chiffré. Ne le placez jamais dans la gestion de versions, les dossiers partagés, les journaux, les tickets, les messageries ou les artefacts de compilation. Importez une clé de production dans son périmètre de garde approuvé, puis supprimez l’export selon la procédure du déploiement. Ne réutilisez pas une clé de développement en production.

En production, préférez un périmètre de garde audité, par exemple :

- un module matériel de sécurité ou un magasin de clés adossé au matériel
- un magasin de clés du système d’exploitation ou de l’appareil mobile
- un service de signature isolé
- un gestionnaire de secrets qui ne remet une clé qu’à une charge de travail autorisée

Gardez les clés non exportables lorsque l’intégration choisie prend en charge cette propriété. Confirmez que le système de garde prend en charge l’algorithme et l’opération de signature exigés par l’autorité Iroha.

Le chiffrement au repos protège une copie stockée. Il ne protège plus une clé dès lors qu’un processus ou un opérateur non autorisé obtient les octets déchiffrés. Renforcez la sécurité de l’hôte, restreignez l’accès à l’exécution et surveillez l’activité de signature.

## Fichiers de clés du nœud {#node-key-files}

`iroha3d` lit les clés privées d’un nœud dans des fichiers fixes sous `<data_dir>/secrets/` :

| Fichier | Rôle | Si le fichier est absent |
| --------------- | ---------------------------------------------------- | ---------------------------------- |
| `validator.key` | Identifie le nœud et signe ses votes de consensus | Le nœud refuse de démarrer |
| `transport.key` | Identifie le nœud dans les connexions chiffrées entre pairs | Le nœud crée une nouvelle clé |
| `streaming.key` | Chiffre les instantanés des sessions de streaming du nœud | Le nœud crée une nouvelle clé |

Le nœud refuse un fichier de clé que d’autres utilisateurs peuvent lire, qui est un lien symbolique ou qui a plus d’un lien physique. Les répertoires situés au-dessus ne doivent pas être accessibles en écriture à d’autres utilisateurs.

Créez `validator.key` sur l’hôte qui l’utilise, avec `kagami node init`. N’exécutez jamais deux nœuds avec la même clé de validateur. Si les deux signent, le réseau peut enregistrer les votes contradictoires comme éléments de preuve d’un comportement fautif.

Sauvegardez `validator.key` séparément de l’état du nœud. N’incluez les enregistrements de sûreté du consensus, `<data_dir>/state/kura-sumeragi-records`, dans aucune sauvegarde ni image disque. Ils empêchent le validateur de voter deux fois, ce qu’une ancienne copie ne peut pas faire.

## Protéger les opérations de signature {#protect-signing-workflows}

- Utilisez des identités d’opérateur nominatives, une authentification forte et un accès audité aux systèmes de signature.
- Ne laissez jamais de clés brutes dans les arguments de ligne de commande, l’historique du shell, les vidages de l’environnement, les listes de processus, les rapports de plantage ou les journaux d’application.
- Ne déverrouillez un signataire que pour l’opération requise. Fermez la session ou faites-la expirer après usage.
- Affichez l’autorité, le réseau, les instructions, les actifs et les frais avant l’approbation.
- Exigez une confirmation explicite pour les transactions privilégiées ou de grande valeur.
- Gardez les clés privées brutes hors des pages de navigateur et des processus d’application à usage général lorsqu’une intégration client personnalisée peut déléguer la signature.

Une configuration de client en texte clair ne convient qu’au développement local et aux tests contrôlés. Une intégration de production doit obtenir les signatures à travers son périmètre de garde approuvé. La CLI standard d’Iroha lit une clé privée dans la configuration du client, ou dans le fichier réservé au propriétaire que désigne `private_key_file`. Elle ne fournit pas d’adaptateur générique pour un signataire externe. Des clients personnalisés peuvent construire le hash de la charge utile de la transaction et y joindre une signature produite par un signataire externe.

## Sauvegarder et récupérer les clés {#back-up-and-recover-keys}

- Ne sauvegardez que les clés dont la politique de récupération exige une sauvegarde.
- Chiffrez les sauvegardes et gardez-les séparées du signataire en service.
- Appliquez à une sauvegarde les mêmes contrôles d’accès et d’approbation qu’à la clé en service.
- Confiez les identifiants d’accès de récupération à une garde indépendante lorsque la séparation des tâches est requise.
- Testez la restauration sans exposer de clés de production.
- Consignez et passez en revue chaque création, consultation, restauration et destruction de sauvegarde.

Ne supposez pas qu’un format mnémonique issu d’un portefeuille sans rapport peut représenter une clé privée Iroha. N’utilisez qu’un format de récupération pris en charge et testé par le système de garde choisi.

## Remplacer les clés exposées ou retirées {#replace-exposed-or-retired-keys}

Préparez le remplacement avant tout incident. La procédure doit indiquer :

1. qui peut déclarer une clé exposée ou retirée
2. comment isoler le signataire concerné
3. comment une nouvelle clé est générée et placée sous une garde approuvée
4. pour un compte, comment le remplacement autorisé du contrôleur ou la récupération sociale crée le nouvel `AccountId` canonique et migre l’état lié
5. pour un nœud ou un pair, la façon dont une rotation ou une désactivation autorisée de la clé de consensus sur la chaîne est coordonnée avec la PoP de la nouvelle clé, la politique d’activation et de chevauchement, la configuration locale des clés, `trusted_peers_pop` et la topologie de déploiement. Dans un réseau à permissions, les validateurs sont fixés dans la genèse ; remplacer une clé de validateur exposée implique donc de créer un nouveau réseau
6. comment les configurations, les applications et les opérateurs dépendants adoptent le nouvel `AccountId`, la nouvelle clé publique ou la nouvelle identité de pair
7. comment l’autorité de l’ancienne clé est supprimée et comment ses copies sont archivées ou détruites
8. comment le réseau et les applications dépendantes sont vérifiés ensuite

::: warning

Ni le chiffrement ni un nouveau mot de passe ne peuvent rendre de nouveau sûre une clé privée copiée. En cas d’exposition présumée, cessez d’utiliser la clé et suivez la procédure approuvée de remplacement ou de révocation.

:::

Voir [Générer des clés cryptographiques](./generating-cryptographic-keys.md), [Sécurité opérationnelle](./operational-security.md) et [Principes de sécurité](./security-principles.md).
