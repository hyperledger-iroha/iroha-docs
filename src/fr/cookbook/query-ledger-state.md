---
translation_locale: fr
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Interroger l'état du grand livre blockchain {#query-ledger-state}

## Résultat {#outcome}

Lisez et projetez les ressources JSON de Taira, puis utilisez les requêtes de collection Torii via HTTP, depuis le CLI et depuis les SDKs, avec des filtres, un tri, une projection côté serveur, des agrégats, des limites de page et une continuation opaque par `next_cursor`. Vous parcourrez aussi page par page l'historique des transactions et les flux de l'Explorer, et vous éviterez de faire passer les listes par des requêtes typées signées, qui ne les filtrent, ne les trient ni ne les projettent.

## Prérequis {#prerequisites}

- `curl`, `jq`, Node.js 24, et le `iroha` CLI actuel.
- Accès en lecture seule Taira.
- Pour les exemples CLI, une configuration client pour Taira ou un réseau local généré.
- Pour l'exemple Rust, un projet épinglé à la même révision source Iroha que le réseau cible.
- Pour les exemples SDK, `@iroha/iroha-js` ou `iroha_python` issus de cette révision.

## Étapes {#steps}

### 1. Parcourez une ressource publique Taira {#_1-page-through-a-public-taira-resource}

Les routes de ressources sont utiles pour les tableaux de bord et les vérifications rapides. Demandez JSON, liez chaque page, et ne projetez que les champs dont l'application a besoin après avoir vérifié la réponse.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'
const seen = new Set()
let cursor = null

do {
  const url = new URL('/v1/domains', root)
  url.search = new URLSearchParams({
    sort: 'id',
    limit: '5',
    ...(cursor ? { cursor } : {}),
  })

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`Taira returned HTTP ${response.status}`)

  const page = await response.json()
  for (const domain of page.items) {
    if (seen.has(domain.id)) throw new Error(`duplicate ${domain.id}`)
    seen.add(domain.id)
    console.log(domain.id)
  }
  cursor = page.next_cursor
} while (cursor)
```

:::

Cette surface HTTP pagine avec `limit` et un `next_cursor` opaque ; renvoyez-le tel quel comme `cursor` jusqu'à ce qu'il soit `null`. `total` n'apparaît que lorsque vous demandez `include_total=true`, ce qui coûte un parcours complet.

### 2. Filtrer une collection avec le CLI {#_2-filter-a-collection-with-the-cli}

Le CLI envoie le filtre, la projection et la taille de page au point de terminaison de la collection et imprime une page, `{items, next_cursor}`. Ajoutez `--all` pour suivre `next_cursor` jusqu'à ce qu'il soit `null`.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Le filtrage se fait avant la pagination. Chaque collection n'accepte que ses propres champs ; un champ inconnu renvoie `invalid_filter` au lieu de ne correspondre à rien.

Les filtres se lisent comme une clause de SQL `WHERE`:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Les comparaisons sont `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` et `not in [...]` ; `exists(field)`, `field is null` et `field is not null` testent la présence. Combinez-les avec `and`, `or`, `not` et des parenthèses. `metadata.<key>` désigne une entrée de métadonnées ; mettez entre accents graves un segment de chemin qui n'est pas un identifiant, comme `display-name`. Les décimaux sont exacts, donc `10.5` et `"10.5"` sont le même littéral. `!=` et `not in` correspondent aussi aux lignes dépourvues du champ.

Chaque commande `list` de collection, y compris `ledger asset list`, `tx list` et les commandes `explorer`, accepte les mêmes options : `--filter` (alias `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` et `--include-total`. Avec `-o jsonl`, `--all` affiche chaque ligne de résultat sur sa propre ligne, à mesure que les pages arrivent :

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Trier par une clé de métadonnées stable {#_3-sort-by-a-stable-metadata-key}

Les clés de tri des collections acceptent les champs déclarés et `metadata.<key>` ; préfixez une clé par `-` pour l'ordre décroissant. Les lignes sans la clé sont triées en premier dans l'ordre croissant et les égalités suivent l'identité de la ligne, donc utilisez une clé remplie de manière cohérente dans toute la collection.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` est une projection côté serveur : `--select id,metadata` ne renvoie que ces champs, et un champ inconnu renvoie `invalid_select`. Chaque champ sélectionné conserve son chemin JSON de la ligne complète ; ainsi `select=id,alias_binding.status` sur les définitions d'actifs produit `{"id": …, "alias_binding": {"status": …}}`, avec `null` pour un champ absent de la ligne. Les requêtes typées signées renvoient toujours des éléments entiers ; projetez donc leurs résultats côté client avec `jq` ou JavaScript comme ci-dessus.

### 4. Laissez l'itérateur Rust suivre les curseurs opaques {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` définit la taille de page. L'itérateur renvoyé par `list` ne demande la page suivante avec le `next_cursor` du serveur qu'après consommation de la page courante, et `take` borne le résultat logique. Ici, `client` est un `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` renvoie une page avec son `next_cursor`. `iroha::collections` réexporte le langage de requête partagé de Torii ; ainsi, un filtre construit comme `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` est rendu et validé exactement comme Torii l'analyse. Le client asynchrone `iroha::client::Client` possède les mêmes méthodes ; son `list` renvoie un flux que vous lisez avec `TryStreamExt::try_next`.

Un `next_cursor` est une position opaque de jeu de clés liée à sa collection, à son chemin, à son filtre, à son tri et à son agrégat. Ne l'analysez ni ne le synthétisez jamais, et ne le réutilisez pas avec un autre filtre ou un autre tri ; Torii le rejette avec `invalid_cursor`. `limit`, `select` et `include_total` peuvent changer d'une page à l'autre. Les lignes insérées ou supprimées entre les pages ne font jamais répéter ni sauter de lignes sans rapport à une page ultérieure.

### 5. Envoyer une requête JSON et agréger des lignes {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` accepte les mêmes contrôles sous forme d'objet JSON. Son `filter` peut aussi utiliser la forme JSON que construisent les programmes : des nœuds avec `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ou `is_null`) et `args`. Dans la forme JSON, les décimaux sont des chaînes exactes telles que `"10.5"`.

```bash
curl -fsS https://taira.sora.org/v1/assets/definitions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": {"op": "eq", "args": ["owned_by", "<I105_ACCOUNT>"]},
        "sort": ["-id"],
        "select": ["id", "alias_binding.alias"],
        "limit": 20
      }' \
  | jq '{items, next_cursor}'
```

Seul `POST` accepte `aggregate`, qui regroupe les lignes filtrées et ne peut pas être combiné avec `select`. `having` filtre les groupes, et `sort` peut utiliser les champs de groupe et les alias de métriques :

```bash
curl -fsS "https://taira.sora.org/v1/assets/${DEFINITION_ID:?Set DEFINITION_ID to a Base58 asset definition ID}/holders/query" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": "quantity > 0",
        "aggregate": {
          "group_by": ["scope"],
          "metrics": [
            {"alias": "holders", "fn": "count"},
            {"alias": "supply", "fn": "sum", "field": "quantity"}
          ],
          "having": "holders >= 10"
        },
        "sort": ["-supply"]
      }' \
  | jq '.items'
```

Les fonctions sont `count`, `sum`, `min`, `max`, `avg` et `distinct_count`. Un agrégat accepte au plus 8 champs `group_by` et 16 métriques. Les agrégats et `include_total` parcourent l'ensemble complet des correspondances ; ne les demandez donc que lorsque vous en avez besoin. `total` et `count` sont exacts ; `avg` arrondit vers zéro à six décimales ou à l'échelle de la somme, selon la valeur la plus grande.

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

Les flux de l'Explorer utilisent `GET /v1/explorer/{collection}` et `POST /v1/explorer/{collection}/query` avec `filter`, `select`, `limit` et `cursor`. Les flux sont `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` et `instructions/latest`. Ils conservent un ordre fixe défini par le serveur, rejettent le tri personnalisé, `include_total=true` et l'agrégation, et renvoient par défaut 25 lignes par page, avec un maximum de 100. Une page filtrée peut être vide tout en comportant une continuation, et le curseur est lié au filtre complet et à la visibilité de l'appelant.

Les sélecteurs d'appartenance, comme `domain` sur les comptes, ne servent qu'au filtrage et acceptent une seule égalité de chaîne dans la conjonction externe :

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

La [référence des points de terminaison](/fr/reference/torii-endpoints.md#collection-queries) liste les sélecteurs d'appartenance de chaque flux.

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

Le filtre de domaine exact ne doit renvoyer que `universal.universal`. Vérifiez le résultat plutôt que de compter uniquement une sortie CLI réussie :

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Pour les requêtes d'application paginées, testez également que les identifiants ne se répètent pas d'une page à l'autre, que la limite logique demandée n'est jamais dépassée, et qu'un curseur rejeté fait reprendre à partir d'un point de contrôle documenté.

## Dépannage {#troubleshooting}

- Une requête singulière n'accepte pas les paramètres filtrables, de tri, de pagination ou de récupération itérables. Utilisez la requête de liste correspondante lorsque ces contrôles sont nécessaires.
- `limit` est la taille de page, pas le résultat total : au moins 1 et au plus le `torii.app_api_max_list_limit` du nœud (500 par défaut) ; la valeur par défaut de Torii est 100. Suivez `next_cursor`, `--all` ou l'itérateur du SDK pour en lire davantage.
- `invalid_cursor` signifie que le curseur est mal formé ou appartient à une autre collection, un autre chemin, un autre filtre, un autre tri ou un autre agrégat. Redémarrez la requête ; n'essayez pas de réparer la valeur opaque.
- Un filtre sélectif peut renvoyer une page courte ou vide avec un `next_cursor` non nul. Continuez à le suivre jusqu'à ce qu'il soit `null`.
- `--filter` et le paramètre HTTP `filter` utilisent la grammaire textuelle de Torii, par exemple `id = "universal.universal"` ou `exists(metadata.tier)`. Un objet prédicat JSON n'est pas un texte de filtre et échoue comme `filter` invalide ; seul un corps `POST …/query` accepte la forme JSON.
- `invalid_filter` accompagné d'une position telle que `(column 17)` indique une erreur de syntaxe. Utilisez `and`, `or` et `not` au lieu de `&&`, `||` et `!`, mettez les valeurs textuelles entre guillemets et entourez d'accents graves les segments de chemin tels que `display-name`.
- Pour un champ de collection inconnu, `details.expected` liste les champs acceptés, et `details.hint`, lorsqu'il est présent, suggère un nom similaire ou un chemin `metadata.<key>`. Pour un paramètre ou un membre de corps inconnu, `invalid_query` liste les noms acceptés. Le CLI affiche ces indications et se termine avec le statut `4` pour les options invalides et les rejets `invalid_*` de Torii.
- `query_scan_limit_exceeded` couvre les limites de lignes, de groupes et de valeurs distinctes, ainsi que les parcours d'historique qui ne peuvent pas produire de continuation sûre. Restreignez le filtre, par exemple avec des bornes `block_height` sur les collections d'historique. `query_capacity_exceeded` peut signifier que la lecture a dépassé son budget d'octets admis ; utilisez une page plus petite ou une requête plus sélective.
- Les lignes peuvent gagner de nouveaux champs ; ignorez les champs que votre client ne connaît pas.
- Les requêtes larges et illimitées augmentent le travail des pairs du réseau et la mémoire du client. Définissez une limite logique et une taille de page appropriées au consommateur.
- Le `/v1/query` signé n'est pas l'API de liste. Il admet les requêtes singulières et quelques démarrages itérables non filtrés, et refuse les autres, comme `FindDomains` ou `FindAssetDefinitions`, avec `signed_query_shape_not_admitted`. Les points de terminaison de collection, les commandes `list` du CLI et les lecteurs de collection du SDK partagent une même grammaire de filtre, de tri et de curseur.

## Source et documents connexes {#source-and-related-docs}

- [Contrat des requêtes de collection Torii au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Langage de requête partagé au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Options de collection du CLI au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Lectures de collection et itérateur de curseur Rust au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Admission des requêtes signées au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Requêtes](/fr/blockchain/queries.md)
- [Référence de requête](/fr/reference/queries.md)
- [Points de terminaison de collection Torii](/fr/reference/torii-endpoints.md#collection-queries)
- [Événements de flux](/fr/cookbook/stream-events.md)
- [JavaScript et TypeScript](/fr/guide/tutorials/javascript.md)
