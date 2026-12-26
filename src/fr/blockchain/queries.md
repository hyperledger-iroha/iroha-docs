---
translation_locale: fr
translation_source: /blockchain/queries.md
translation_source_hash: 167157481c6e0b13b435a8e50a0c31e88f1980f3f9631de43f79325d2bcce9a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Requêtes {#queries}

Les abonnés aux événements et les filtres peuvent suivre les changements de l’état de la blockchain. Utilisez une requête lorsque vous avez besoin d’une vue directe de l’état actuel.

Les requêtes sont de petits objets semblables à des instructions. Envoyez-en une à un pair Iroha pour recevoir des détails tirés de sa vue actuelle de l’état mondial.

Il existe deux façons de lire :

| Méthode | À utiliser pour | Fonctionnement |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Routes de collection | Les listes dans les applications, les tableaux de bord et les scripts | JSON sur des routes `/v1/...`, avec filtres, tri et curseur de page |
| Requêtes signées sur le registre | Un objet précis, ou un résultat typé en Rust ou dans un contrat intelligent | Une requête typée telle que `FindAccountById`, signée par un compte |

Les deux lisent l’état d’un seul pair après le dernier bloc qu’il a appliqué. Une requête ne modifie jamais le registre et n’entraîne aucuns frais.

Un réseau peut exposer d’autres informations. Les informations de l’état mondial accessibles par requête sont les seules dont la disponibilité est garantie sur tous les réseaux Iroha.

Chaque déploiement d’Iroha peut proposer d’autres informations. Par exemple, la disponibilité des données de télémétrie dépend des administrateurs du réseau. Il leur appartient entièrement de décider s’ils veulent consacrer de la puissance de calcul au suivi du travail plutôt qu’au travail lui-même. En revanche, certaines fonctions sont toujours requises, comme l’accès au solde de votre compte.

Les résultats des requêtes peuvent être [triés](#sorting), [paginés](#pagination) et [filtrés](#filters) en une seule fois, côté pair.

Ce qu’une requête renvoie dépend du compte qui la signe. Tout compte enregistré peut lire ses propres données. Certaines requêtes parcourent l’ensemble du registre et exigent la permission `CanReadAllLedgerData`. La [référence des requêtes](/fr/reference/queries.md) indique la règle d’accès de chacune.

## Essayer sur Taira {#try-it-on-taira}

Taira expose, pour les ressources courantes, des utilitaires de requête en lecture seule au format JSON. Utilisez-les pour vous exercer à la pagination et au traitement des réponses avant d’intégrer un SDK :

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

Pour les diagnostics d’application, séparez ces tests de fumée des tests de transactions signées. L’échec d’une requête en lecture seule révèle généralement un problème de disponibilité du point de terminaison, d’accessibilité du réseau ou de compatibilité des routes avant de mettre en cause la configuration du signataire.

## Créer une requête {#create-a-query}

Pour lire une liste, décrivez-la avec une `ListQuery` et indiquez la collection. Cet exemple lit les définitions d’actifs que possède le compte du client :

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;

let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

Pour lire un seul objet, ou pour obtenir une valeur Rust typée, envoyez une requête sur le registre. Une requête _singulière_ renvoie une seule valeur, et une requête _itérable_ en renvoie plusieurs :

```rust
let parameters = client.client().query_single(FindParameters)?;

for domain in client.client().query(FindDomains).execute()? {
    println!("{}", domain?.id());
}
```

Les autres SDK offrent les mêmes lectures de collections ; voir les [guides par langage](/fr/guide/tutorials/index.md). En ligne de commande, utilisez les sous-commandes `list` et `get`, par exemple `iroha ledger asset list`.

## Pagination {#pagination}

Une route de collection renvoie une page à la fois. `limit` fixe la taille de la page. S’il reste des lignes, la réponse contient `next_cursor`. Renvoyez-le tel quel, avec le même filtre et le même ordre de tri, pour obtenir la page suivante. Ne vous arrêtez que lorsque `next_cursor` est absent : une page peut être courte, voire vide, alors que d’autres lignes suivent. En Rust, `client.list(...)` suit le curseur pour vous, et `client.list_page(...)` renvoie une seule page.

La réponse ne contient pas de total, sauf si vous demandez `include_total`. Le comptage lit chaque ligne correspondante ; évitez-le donc pour les grandes collections.

Une requête itérable sur le registre renvoie son résultat par lots, de 100 éléments chacun par défaut. L’itérateur demande le lot suivant lorsqu’il en a besoin. Utilisez `with_fetch_size` pour modifier la taille des lots, jusqu’à 10 000, et `with_pagination` pour définir un décalage et une limite.

## Filtres {#filters}

Lorsque vous créez une requête, vous pouvez utiliser un filtre pour ne renvoyer que les résultats qui lui correspondent.

Un filtre de collection compare des champs et combine les comparaisons avec `and`, `or` et `not`. La forme textuelle se lit comme une clause SQL `WHERE` et fonctionne dans le paramètre `filter` d’une route et dans l’option `--filter` de la CLI :

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| Texte | Rust | Correspond à |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`, `a != 1` | `field("a").eq(1)`, `.ne(1)` | Égal, différent |
| `a < 1`, `a <= 1`, `a > 1`, `a >= 1` | `.lt(1)`, `.lte(1)`, `.gt(1)`, `.gte(1)` | Valeurs inférieures ou supérieures |
| `a in [1, 2]`, `a not in [1, 2]` | `.is_in([1, 2])`, `.not_in([1, 2])` | L’une des valeurs, ou aucune d’elles |
| `a is null`, `a is not null` | `.is_null()`, `.is_not_null()` | Valeurs absentes ou présentes |
| `exists(a)` | `.exists()` | Objets qui possèdent le champ |

Utilisez `metadata.<key>` pour filtrer selon une valeur de [métadonnées](/fr/blockchain/metadata.md).

Une requête itérable sur le registre accepte un prédicat typé avec `filter` ou `filter_with`.

## Tri {#sorting}

Une route de collection trie selon les champs qu’elle prend en charge. Ajoutez plusieurs clés pour départager les égalités, et placez `-` devant une clé pour un ordre décroissant, par exemple `sort=-quantity,id`. Les collections d’historique, comme les transactions, renvoient toujours la ligne la plus récente en premier et n’acceptent pas d’ordre de tri.

Une requête itérable sur le registre trie selon une seule clé de [métadonnées](/fr/blockchain/metadata.md). Un cas typique est un compte doté d’une entrée de métadonnées `registered-on`, qui permet de répertorier les comptes dans l’ordre de leur enregistrement. Utilisez `with_sorting(Sorting::by_metadata_key(key))`.

## Référence {#reference}

Consultez la [liste des requêtes existantes](/fr/reference/queries.md) pour en savoir plus sur chacune.
