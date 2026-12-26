---
translation_locale: fr
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Interroger l’état du registre {#query-ledger-state}

## Résultat {#outcome}

Lisez des domaines, des comptes, des actifs, des NFT et des transactions avec des filtres, un tri, une sélection de champs et une pagination. Vous utiliserez le même langage de requête en HTTP, dans la CLI et en Rust, et vous lirez des enregistrements individuels avec une requête signée.

## Prérequis {#prerequisites}

- `curl`, `jq`, Node.js 24 et la CLI `iroha` actuelle.
- Un accès en lecture seule à Taira.
- Pour les exemples avec la CLI et en Rust, une configuration de client pour Taira ou pour un [réseau local](/fr/get-started/launch-iroha.md) généré.
- Pour l’exemple Rust, un projet épinglé à la même révision des sources d’Iroha que le réseau cible.

## Étapes {#steps}

### 1. Parcourir une ressource publique de Taira page par page {#_1-page-through-a-public-taira-resource}

Toutes les collections acceptent les mêmes paramètres de contrôle :

| Paramètre | Exemple | Signification |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | lignes à conserver, écrit comme une clause SQL `WHERE` |
| `sort` | `-quantity,id` | clés de tri ; `-` signifie décroissant |
| `select` | `id,name` | champs à renvoyer |
| `limit` | `50` | lignes par page ; la valeur par défaut est 100, et les nœuds autorisent jusqu’à 500 par défaut |
| `cursor` | le `next_cursor` précédent | continuer après une page |
| `include_total` | `true` | renvoyer aussi le nombre exact de lignes correspondantes |

Une page contient `items` et `next_cursor`. Lisez les pages jusqu’à ce que `next_cursor` soit `null`. Une page peut être courte, voire vide, et avoir tout de même un curseur.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'select=id,owned_by' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'

async function* domains() {
  let cursor = null
  do {
    const url = new URL('/v1/domains', root)
    url.search = new URLSearchParams({
      sort: 'id',
      select: 'id',
      limit: '50',
      ...(cursor ? { cursor } : {}),
    })

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok)
      throw new Error(`Taira returned HTTP ${response.status}`)

    const page = await response.json()
    yield* page.items
    cursor = page.next_cursor
  } while (cursor)
}

for await (const domain of domains()) console.log(domain.id)
```

:::

Un total nécessite un parcours complet ; ne le demandez donc que si vous l’affichez.

Les filtres longs conviennent mieux à un corps `POST`. `POST` peut aussi regrouper des lignes et calculer des totaux par groupe. Cet exemple compte les domaines de chaque propriétaire :

```bash
curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "aggregate": {
      "group_by": ["owned_by"],
      "metrics": [{"alias": "domains", "fn": "count"}]
    },
    "sort": ["-domains"],
    "limit": 5
  }' \
  https://taira.sora.org/v1/domains/query | jq '.items'
```

### 2. Filtrer et traiter par lots avec la CLI {#_2-filter-and-batch-with-the-cli}

Les commandes `list` de la CLI acceptent les mêmes paramètres sous forme d’options :

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Les filtres prennent en charge `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` et `is null`, combinés avec `and`, `or` et `not`. Les chaînes utilisent des guillemets doubles.

`--all` suit tous les curseurs. Avec `-o jsonl`, cette option affiche une ligne de sortie par enregistrement à mesure que les pages arrivent :

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Filtrer par métadonnées et sélectionner des champs {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` désigne une entrée de métadonnées. Vous pouvez filtrer ou trier selon cette entrée, ou la renvoyer. Placez entre accents graves une clé qui n’est pas un identifiant simple :

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. Paginer en Rust {#_4-page-from-rust}

Le client Rust construit la même requête à partir d’éléments typés. `list_page` lit une page, et `list` renvoie un itérateur qui récupère les pages suivantes lorsqu’il en a besoin :

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;

// Asset definitions owned by this account, by id, 25 per page
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;
let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);
let first_page = client.list_page(&Collection::AssetDefinitions, &query)?;
println!(
    "{} definitions on the first page; more pages: {}",
    first_page.items.len(),
    first_page.has_more()
);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

### 5. Lire un enregistrement avec une requête signée {#_5-read-one-record-with-a-signed-query}

Des commandes comme `account get` et `ledger asset get` envoient une requête signée pour un seul enregistrement. `ledger query stdin` envoie toute requête prise en charge au format JSON, par exemple les paramètres du réseau :

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

La signature permet au réseau de renvoyer des données que seul votre compte peut lire. La [référence des requêtes](/fr/reference/queries.md) énumère les types de requêtes.

## Vérifier {#verify}

Le filtre exact sur le domaine ne doit renvoyer que `universal.universal`. Vérifiez le résultat au lieu de vous fier au seul code de réussite de la CLI :

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Pour les requêtes paginées d’une application, vérifiez aussi que les ID ne se répètent pas d’une page à l’autre et que votre code s’arrête lorsque `next_cursor` est `null`.

## Dépannage {#troubleshooting}

- `400 invalid_query` énumère les noms de paramètres acceptés. Chaque paramètre de contrôle ne peut apparaître qu’une seule fois.
- `400 invalid_filter` donne la colonne d’une erreur de syntaxe, ou le nom de champ le plus proche lorsqu’un champ est inconnu. Dans un shell, placez tout le filtre entre guillemets simples.
- `400 invalid_cursor` signifie que le filtre, le tri ou le chemin a changé d’une page à l’autre. Recommencez à partir de la première page. `limit` et `select` peuvent changer.
- `signed_query_shape_not_admitted` signifie qu’une requête signée a demandé une liste. Utilisez plutôt une commande de collection. Les requêtes signées acceptent les types à enregistrement unique et quelques listes d’ID complètes.
- `query_scan_limit_exceeded` signifie que la requête lit trop de lignes. Ajoutez un filtre `id` ou supprimez `include_total`.
- Un nœud public ne renvoie que des données publiques à une requête non signée. L’absence d’une ligne peut venir d’une règle de visibilité, et non de l’absence de l’objet.

## Sources et documentation connexe {#source-and-related-docs}

- [Spécification des requêtes de collection au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [JSON des requêtes signées au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Exemple Rust de requête de collection au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Requêtes](/fr/blockchain/queries.md)
- [Référence des requêtes](/fr/reference/queries.md)
- [JavaScript et TypeScript](/fr/guide/tutorials/javascript.md)
