---
translation_locale: fr
translation_source: /guide/best-practices/application-development.md
translation_source_hash: 20b7e66009dd74a3457bf74d5adc293126779db1ce9751636b9ae0479e4a4e97
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-source-title-amendment
---

# Développement d’applications {#application-development}

Les applications Iroha doivent rendre explicite le comportement des transactions, confiner l’état de signature et utiliser les requêtes et les événements d’une façon facile à observer en production.

## Configuration du client {#client-setup}

- Conservez la configuration du client en dehors du code source de l’application. Chargez l’ID de chaîne, l’ID de réseau, l’URL Torii, le compte signataire et les paramètres de transaction depuis une configuration propre à l’environnement.
- Gardez des fichiers `client.toml` distincts pour le réseau local, Taira, Minamoto et les réseaux privés. Un signataire copié d’un réseau de test ne doit jamais devenir un signataire du réseau principal.
- Choisissez délibérément la durée de vie des transactions et les délais d’expiration du statut. Une durée de vie très courte peut expirer sous l’effet de la gigue normale du réseau, tandis qu’une durée très longue peut rendre les soumissions en double plus difficiles à analyser.
- N’utilisez `nonce = true` que si des transactions répétées doivent avoir des hashs distincts. Pour les opérations métier idempotentes, stockez et réutilisez un ID de requête propre à l’application afin que les nouvelles tentatives soient traçables.

Voir [Configuration du client](/fr/guide/configure/client-configuration.md) pour les champs TOML actuels.

## Transactions {#transactions}

- Construisez si possible les transactions à partir des instructions typées du SDK plutôt qu’à partir de JSON brut ou de charges utiles assemblées par concaténation de chaînes.
- Choisissez qui paie les frais de chaque transaction : l’autorité ou un sponsor.
- Faites précéder les écritures importantes d’un contrôle préalable par des requêtes en lecture seule : existence du compte, soldes d’actifs, état des permissions, disponibilité de l’actif des frais et état de l’objet cible.
- Consignez le hash de la transaction, le compte autorité, le résumé des instructions et le changement d’état attendu avant la soumission.
- Traitez différemment les résultats `Rejected`, `Expired` et l’expiration du délai d’attente. Une expiration du délai signifie que le client n’a pas observé de statut définitif ; elle ne prouve pas que le réseau a ignoré la transaction.
- Après une écriture réussie, vérifiez l’état obtenu avec une requête ou un point de contrôle d’événements qui correspond à l’opération métier.

Pour le fonctionnement des transactions, voir [Transactions](/fr/blockchain/transactions.md).

## Requêtes et événements {#queries-and-events}

- Utilisez les requêtes pour l’état actuel et les flux d’événements pour les notifications de changement. Évitez de remplacer le traitement des événements par des requêtes larges et répétées.
- Paginez les requêtes itérables larges, comme les listes de comptes, d’actifs et de blocs.
- Préférez des filtres étroits pour les abonnements et les déclencheurs. Les filtres larges sont utiles au diagnostic, mais peuvent ajouter des exécutions et des traitements inutiles côté client.
- Séparez les tests de fumée en lecture seule des tests de transactions signées, afin de diagnostiquer plus facilement la disponibilité des points de terminaison.

Voir [Requêtes](/fr/blockchain/queries.md), [Événements](/fr/blockchain/events.md) et [Filtres](/fr/blockchain/filters.md).

## Développement assisté par des agents {#agent-assisted-development}

- Laissez les agents consulter la documentation, le code du SDK et l’état du réseau en lecture seule avant de leur demander d’écrire du code de transaction.
- Gardez les tests sur un réseau réel facultatifs, activés par une variable d’environnement telle que `TAIRA_LIVE=1`.
- Ne collez pas de clés privées, d’éléments de récupération de compte, de jetons d’API ni d’en-têtes d’authentification transférés dans les prompts.
- Exigez un plan de transaction avant qu’un agent ne soumette une transaction réelle sur un réseau de test. Le plan doit indiquer le réseau, l’autorité, les instructions, l’actif des frais, les lectures préalables, le résultat attendu et le comportement en cas de nouvelle tentative.

Pour le flux de travail Taira MCP, consultez [Développer sur SORA Nexus : Taira et Minamoto](/fr/get-started/sora-nexus-dataspaces.md#taira-mcp-for-agents).

## Bonnes pratiques pour le SDK {#sdk-hygiene}

- Épinglez ensemble les versions du SDK et des binaires à l’aide de la [Matrice de compatibilité](/fr/reference/compatibility-matrix.md).
- Gardez le code client généré, les extraits de code et les exemples synchronisés avec la révision épinglée de l’espace de travail en amont.
- Ajoutez des tests unitaires pour le code qui construit les transactions et des tests d’intégration pour les plus petits parcours de lecture et d’écriture dont dépend votre application.
