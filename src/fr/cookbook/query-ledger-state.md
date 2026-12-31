---
translation_locale: fr
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Interroger l’état du registre {#query-ledger-state}

## Résultat {#outcome}

Lisez des domaines, des comptes, des actifs, des NFT et des transactions avec des filtres, un tri, une sélection de champs et une pagination. Vous utiliserez le même langage de requête en HTTP, dans la CLI et en Rust, et vous lirez des enregistrements individuels avec une requête signée.

## Prérequis {#prerequisites}

- `curl`, `jq`, Node.js 24 et la CLI `iroha` actuelle.
- Un accès en lecture seule à Taira.
- Pour les exemples avec la CLI et en Rust, une configuration de client pour Taira ou pour un [réseau local](/fr/get-started/launch-iroha.md) généré.
- Pour l’exemple Rust, un projet épinglé à la même révision des sources d’Iroha que le réseau cible.
- Pour les exemples SDK, `@iroha/iroha-js` ou `iroha_python` issus de cette révision.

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

Les fonctions sont `count`, `sum`, `min`, `max`, `avg` et `distinct_count`. Un agrégat accepte au plus 8 champs `group_by` et 16 métriques. Les agrégats et `include_total` parcourent l'ensemble complet des correspondances ; ne les demandez donc que lorsque vous en avez besoin. `total` et `count` sont exacts ; `avg` arrondit vers zéro à six décimales ou à l'échelle de la somme, selon la valeur la plus grande.

`POST …/query` accepte les mêmes contrôles sous forme d'objet JSON. Son `filter` peut aussi utiliser la forme JSON que construisent les programmes : des nœuds avec `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ou `is_null`) et `args`. Dans la forme JSON, les décimaux sont des chaînes exactes telles que `"10.5"`.

### 2. Filtrer et traiter par lots avec la CLI {#_2-filter-and-batch-with-the-cli}

Les commandes `list` de la CLI acceptent les mêmes paramètres sous forme d’options :

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Les comparaisons sont `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` et `not in [...]` ; `exists(field)`, `field is null` et `field is not null` testent la présence. Combinez-les avec `and`, `or`, `not` et des parenthèses. `metadata.<key>` désigne une entrée de métadonnées ; mettez entre accents graves un segment de chemin qui n'est pas un identifiant, comme `display-name`. Les décimaux sont exacts, donc `10.5` et `"10.5"` sont le même littéral. `!=` et `not in` correspondent aussi aux lignes dépourvues du champ.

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

Les clés de tri des collections acceptent les champs déclarés et `metadata.<key>` ; préfixez une clé par `-` pour l'ordre décroissant. Les lignes sans la clé sont triées en premier dans l'ordre croissant et les égalités suivent l'identité de la ligne, donc utilisez une clé remplie de manière cohérente dans toute la collection.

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

Un `next_cursor` est une position opaque de jeu de clés liée à sa collection, à son chemin, à son filtre, à son tri et à son agrégat. Ne l'analysez ni ne le synthétisez jamais, et ne le réutilisez pas avec un autre filtre ou un autre tri ; Torii le rejette avec `invalid_cursor`. `limit`, `select` et `include_total` peuvent changer d'une page à l'autre. Les lignes insérées ou supprimées entre les pages ne font jamais répéter ni sauter de lignes sans rapport à une page ultérieure.

### 5. Lire un enregistrement avec une requête signée {#_5-read-one-record-with-a-signed-query}

Des commandes comme `account get` et `ledger asset get` envoient une requête signée pour un seul enregistrement. `ledger query stdin` envoie toute requête prise en charge au format JSON, par exemple les paramètres du réseau :

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

La signature permet au réseau de renvoyer des données que seul votre compte peut lire. La [référence des requêtes](/fr/reference/queries.md) énumère les types de requêtes.

### 6. Parcourir l'historique des transactions page par page {#_6-page-through-transaction-history}

Les transactions (`POST /v1/transactions/query`), les transactions d'un compte (`/v1/accounts/{account_id}/transactions`), les mouvements d'un compte (`/v1/accounts/{account_id}/history`), l'activité des contrats (`/v1/contracts/activity`) et les événements de contrats (`/v1/contracts/events`) sont des collections d'historique. Les lignes arrivent de la plus récente à la plus ancienne et le curseur contient des coordonnées de bloc ; ainsi, les transactions validées pendant que vous paginez ne décalent jamais les pages suivantes. Les collections d'historique rejettent le tri personnalisé, `include_total=true` et l'agrégation. Une borne inférieure sur `block_height` dans le `and` de premier niveau du filtre termine le parcours plus tôt :

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Chaque page dispose d'un budget de parcours borné ; un filtre sélectif peut donc renvoyer une page courte ou vide accompagnée d'un `next_cursor`. Continuez à le suivre jusqu'à ce qu'il soit `null`. Si le parcours épuise son budget avant de pouvoir émettre une continuation sûre, la requête échoue avec `query_scan_limit_exceeded`.

Les lignes de transaction contiennent `block_height` et `block_index`. Un champ de liste correspond dès que l'un de ses éléments correspond ; ainsi `asset_definition_ids = "<DEFINITION_ID>"` conserve les transactions dont les instructions explicites, y compris celles contenues dans une proposition multisignature, font référence à cette définition. Les effets des appels de contrat sur les actifs sont absents de ce champ. Les mouvements de compte ajoutent `movement_index`, de sorte que plusieurs mouvements d'une même transaction sont paginés indépendamment, et contiennent `asset_id` et `asset_definition_id` pour le filtrage. Les événements de contrat sont ordonnés par `block_height`, `output_index` et `emission_index`.

### 7. Lire les flux de l'Explorer {#_7-read-explorer-feeds}

Les flux de l'Explorer utilisent `GET /v1/explorer/{collection}` et `POST /v1/explorer/{collection}/query` avec `filter`, `select`, `limit` et `cursor`. Les flux sont `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` et `instructions/latest`. Ils conservent un ordre fixe défini par le serveur, rejettent le tri personnalisé, `include_total=true` et l'agrégation, et renvoient par défaut 25 lignes par page, avec un maximum de 100, ou de 1 000 pour `blocks`. Une page filtrée peut être vide tout en comportant une continuation, et le curseur est lié au filtre complet et à la visibilité de l'appelant.

Les sélecteurs d'appartenance, comme `domain` sur les comptes, ne servent qu'au filtrage et acceptent une seule égalité de chaîne dans la conjonction externe :

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

La [référence des points de terminaison](/fr/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) liste les sélecteurs d'appartenance de chaque flux.

### 8. Lire les autorisations, les abonnements et les manifestes depuis un SDK {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Les lignes d'autorisations effectives contiennent `name` et `payload`, y compris les octrois hérités des rôles. Les plans d'abonnement contiennent `id`, `provider`, `billing` et `pricing` ; les abonnements sont des lignes plates avec `id`, `owned_by`, un `status` en minuscules, des champs d'état, `invoice` et `plan`. Les enregistrements de manifestes UAID se trouvent dans `items`, limités par l'UAID du chemin. Les SDKs JavaScript, Python, Swift, Kotlin et C# exposent les mêmes contrôles de requête, la même page et le même itérateur de curseur pour les collections.

::: code-group

```js [JavaScript]
import { ToriiClient } from '@iroha/iroha-js/torii'

const client = new ToriiClient('https://taira.sora.org')
const permissions = await client.accountPermissions('<I105_ACCOUNT>').list({
  filter: 'name = "CanRegisterDomain"',
  includeTotal: true,
})
const subscriptions = await client.subscriptions.list({
  filter: 'status = "active"',
})
const manifests = await client.uaidManifests('<UAID>').list({
  filter: 'dataspace_id = 11 and status = "Active"',
})
const blocks = await client.explorerBlocks.list({ limit: 5 })
console.log(permissions.total, blocks.items.map((block) => block.height))
```

```python [Python]
from iroha_python import ToriiClient

with ToriiClient("https://taira.sora.org", chain_discriminant=369) as client:
    permissions = client.accounts.permissions("<I105_ACCOUNT>").list(include_total=True)
    plans = client.subscription_plans.list(limit=10)
    manifests = client.uaid_manifests("<UAID>").list(filter="dataspace_id = 11")
    history = client.accounts.history("<I105_ACCOUNT>")
    for row in history.iter(filter="result_ok = true", limit=50):
        print(row["block_height"], row["movement_index"])
```

:::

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
- `--filter` et le paramètre HTTP `filter` utilisent la grammaire textuelle de Torii, par exemple `id = "universal.universal"` ou `exists(metadata.tier)`. Un objet prédicat JSON n'est pas un texte de filtre et échoue comme `filter` invalide ; seul un corps `POST …/query` accepte la forme JSON.
- `signed_query_shape_not_admitted` signifie qu’une requête signée a demandé une liste. Utilisez plutôt une commande de collection. Les requêtes signées acceptent les types à enregistrement unique et quelques listes d’ID complètes.
- `query_scan_limit_exceeded` couvre les limites de lignes, de groupes et de valeurs distinctes, ainsi que les parcours d'historique qui ne peuvent pas produire de continuation sûre. Restreignez le filtre, par exemple avec des bornes `block_height` sur les collections d'historique. `query_capacity_exceeded` peut signifier que la lecture a dépassé son budget d'octets admis ; utilisez une page plus petite ou une requête plus sélective.
- Les lignes peuvent gagner de nouveaux champs ; ignorez les champs que votre client ne connaît pas.
- Un nœud public ne renvoie que des données publiques à une requête non signée. L’absence d’une ligne peut venir d’une règle de visibilité, et non de l’absence de l’objet.

## Sources et documentation connexe {#source-and-related-docs}

- [Spécification des requêtes de collection au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [JSON des requêtes signées au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Langage de requête partagé au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Options de collection du CLI au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Lectures de collection et itérateur de curseur Rust au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Exemple Rust de requête de collection au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Requêtes](/fr/blockchain/queries.md)
- [Référence des requêtes](/fr/reference/queries.md)
- [Points de terminaison de collection Torii](/fr/reference/torii-endpoints.md#collection-queries)
- [Événements de flux](/fr/cookbook/stream-events.md)
- [JavaScript et TypeScript](/fr/guide/tutorials/javascript.md)
