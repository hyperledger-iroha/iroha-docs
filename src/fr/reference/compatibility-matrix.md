---
translation_locale: fr
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Matrice de compatibilité {#compatibility-matrix}

Cette page montre ce que contient chaque SDK Iroha et quels scénarios communs aux SDK ont des résultats de test enregistrés. Utilisez-la pour choisir le SDK de votre application.

## Contenu de chaque SDK {#what-each-sdk-contains}

Ce tableau décrit les API publiques des sources des SDK à la révision épinglée de [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha). Ce n’est pas un résultat de test.

| Fonctionnalité | Rust | Python | JavaScript / TypeScript | Kotlin et Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| Adresses de compte I105 | Oui | Oui | Oui | Oui | Oui | Oui |
| Requêtes de compte signées vers Torii | Oui | Oui | Oui | Oui | Oui | Oui |
| Construire, signer et soumettre des transactions, puis suivre leur statut | Oui | Oui | Oui | Oui | Oui | Oui |
| Listes filtrées de comptes, d’actifs et d’autres enregistrements | Oui | Oui | Oui | Oui | Oui | Oui |
| Requêtes signées avec `POST /v1/query` | Oui | Oui | Non | Limité | Limité | Oui |
| Événements en direct | Oui | Oui | Oui | Oui | Oui | Oui |
| Sessions de portefeuille IrohaConnect | Oui | Oui | Oui | Oui | Oui | Non |
| Appels Kaigi | Oui | Oui | Oui | Oui | Oui | Oui |
| Transfert optique Petal Stream | Oui | Oui | Oui | Oui | Oui | Oui |
| Portefeuille hors ligne Kagemusha | Non | Non | Lecture seule | Oui | Oui | Non |

Certaines cellules demandent des précisions :

- **Limité** signifie que le SDK n’utilise `POST /v1/query` que dans un seul but : vérifier qu’une transaction se trouve dans un bloc finalisé. Utilisez les listes filtrées pour les autres lectures.
- **Lecture seule** signifie que le SDK peut récupérer les éléments de preuve du portefeuille auprès de Torii. Il ne peut ni contenir un portefeuille ni effectuer un paiement.
- Les applications Java utilisent les bibliothèques Kotlin `core-jvm` et `client-android`.
- Petal Stream est un paquet distinct pour Rust (`iroha_petal`) et Python (`iroha-petal`).

Pour installer un SDK et envoyer une première transaction, consultez les [tutoriels des SDK](/fr/guide/tutorials/index.md).

## Résultats enregistrés des scénarios {#recorded-scenario-results}

Le tableau ci-dessous charge l’instantané intégré pour la révision épinglée. Il comprend :

- Les **scénarios** dans la première colonne
- Les **SDK** dans les autres colonnes
- Des **symboles de statut** pour les données couvertes, en échec et manquantes

Seuls les résultats vérifiés par le processus d’actualisation sont signalés comme couverts ou en échec. Les scénarios sans élément de preuve pour la révision épinglée apparaissent comme des données manquantes, au lieu d’hériter des résultats d’une autre révision des sources. Une donnée manquante ne signifie pas que la fonctionnalité est absente du SDK.

<CompatibilityMatrixTable />

::: info
Ne définissez `VITE_COMPAT_MATRIX_URL` que pour remplacer l’instantané fourni par un backend réel compatible. Sans cette variable, la page charge `src/public/compat-matrix.json`.
:::
