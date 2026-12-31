---
translation_locale: fr
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Suivre les événements en continu {#stream-events}

## Résultat {#outcome}

Consommez en direct les événements de pipeline de Taira au moyen d’événements envoyés par le serveur (SSE), reconnectez-vous avec une temporisation croissante et bornée, et actualisez l’état durable une fois le flux de remplacement ouvert. Les événements de pipeline indiquent ce qui arrive aux transactions et aux blocs. Comme le point de terminaison n’a pas de curseur de rejeu, traitez les événements comme des notifications et non comme un historique complet.

## Prérequis {#prerequisites}

- `curl` pour un test de fumée public.
- Node.js 24 pour le consommateur JavaScript.
- Aucun signataire n’est nécessaire. `https://taira.sora.org/v1/events/sse` est un flux public en lecture seule ; cette recette n’effectue aucune écriture sur Minamoto ni sur Taira. Un abonnement anonyme reçoit les événements des espaces de données publics.

Pour suivre plutôt un réseau local, utilisez `http://127.0.0.1:8080`.

## Étapes {#steps}

### 1. Confirmer la réponse SSE {#_1-confirm-the-sse-response}

Demandez le flux d'événements avec un repli JSON : Torii diffuse `text/event-stream` et signale une requête rejetée, comme un filtre invalide, sous forme d'erreur JSON. Désactivez le tamponnage curl. La commande se termine après 20 secondes. Torii envoie un commentaire de battement de cœur après 15 secondes d'inactivité ; recevoir uniquement des commentaires de battement de cœur pendant une période de calme est donc valide.

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

N’envoyez pas `Last-Event-ID`. Le point de terminaison SSE de Torii est un flux en direct diffusé à plusieurs abonnés, et non un journal de rejeu ; il rejette les demandes de rejeu.

Chaque ligne `data` est un objet JSON. `category` vaut `Pipeline`, `Data` ou `Other`, et `event` indique le type :

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

Ajoutez un `filter` pour recevoir moins d’événements. Il utilise la même grammaire textuelle que les [requêtes sur les collections](./query-ledger-state.md) :

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| Champ de filtre | Valeurs |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | Une transaction, un bloc, une voie ou un espace de données |
| `block_height` | Un numéro de bloc |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | Événements de vérification de preuve |

Utilisez `=` et `in [...]`, reliés par `and` et `or`. `not` ne fonctionne qu’avec `tx_status = ...` ou `block_status = ...`, et `is null` qu’avec `tx_block_height`. Tout le reste échoue avec `invalid_filter`.

### 2. Ajouter un consommateur JavaScript filtré {#_2-add-a-filtered-javascript-consumer}

Enregistrez le code suivant sous `stream-taira.mjs`. Il utilise directement Fetch et n’a donc aucune dépendance. Le filtre sélectionne les événements de transaction approuvée, et l’analyseur consomme les trames SSE sans curseur de rejeu.

```js
const baseUrl = 'https://taira.sora.org'
const shutdown = new AbortController()
const filter = 'tx_status = "Approved"'

process.once('SIGINT', () => shutdown.abort())
process.once('SIGTERM', () => shutdown.abort())

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds))

async function reconcile() {
  const response = await fetch(
    `${baseUrl}/v1/explorer/transactions?limit=25`,
    { headers: { Accept: 'application/json' } },
  )
  if (!response.ok) {
    throw new Error(`reconciliation failed: HTTP ${response.status}`)
  }
  console.log('recent transaction diagnostic', await response.json())
}

async function* streamOnce() {
  const url = new URL('/v1/events/sse', baseUrl)
  url.searchParams.set('filter', filter)
  const response = await fetch(url, {
    headers: { Accept: 'text/event-stream, application/json' },
    signal: shutdown.signal,
  })
  if (!response.ok) {
    throw new Error(
      `SSE request failed: HTTP ${response.status}: ${await response.text()}`,
    )
  }
  if (
    !response.headers.get('content-type')?.startsWith('text/event-stream')
  ) {
    throw new Error('Torii did not return an event stream')
  }
  if (!response.body) throw new Error('SSE response has no body')

  // Establish the replacement stream first. Events that arrive while the
  // durable-state query runs remain buffered on this live response.
  try {
    await reconcile()
  } catch (error) {
    console.error(error)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (!shutdown.signal.aborted) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    for (;;) {
      const boundary = buffer.match(/\r?\n\r?\n/)
      if (!boundary || boundary.index === undefined) break
      const block = buffer.slice(0, boundary.index)
      buffer = buffer.slice(boundary.index + boundary[0].length)

      let event = 'message'
      const dataLines = []
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith(':')) continue
        if (line.startsWith('event:')) event = line.slice(6).trim()
        if (line.startsWith('data:'))
          dataLines.push(line.slice(5).trimStart())
      }
      if (dataLines.length === 0) continue
      const rawData = dataLines.join('\n')
      let data
      try {
        data = JSON.parse(rawData)
      } catch {
        data = rawData
      }
      yield { event, data }
    }
  }
}

async function follow() {
  let backoffMs = 250

  while (!shutdown.signal.aborted) {
    try {
      for await (const event of streamOnce()) {
        if (event.event === 'stream_error') {
          throw new Error(
            `server closed stream: ${JSON.stringify(event.data)}`,
          )
        }

        console.log(event)
        backoffMs = 250
      }
    } catch (error) {
      if (shutdown.signal.aborted) break
      console.error(error)
    }

    // The disconnected interval cannot be replayed. Back off, then establish
    // a new stream; streamOnce refreshes state after the response is open.
    await delay(backoffMs)
    backoffMs = Math.min(backoffMs * 2, 10_000)
  }
}

await follow()
```

Exécutez-le jusqu’à ce qu’au moins une transaction atteigne `Approved` sur Taira :

```bash
node ./stream-taira.mjs
```

Les commentaires de signal de vie SSE maintiennent ouvertes les connexions inactives, mais n’établissent pas l’ordre du registre. Utilisez les hauteurs de bloc, les hashs des transactions et les requêtes sur le registre lorsque l’ordre ou l’exhaustivité compte.

La requête à l’explorateur pour les 25 dernières transactions n’est qu’un diagnostic public. Un consommateur de production doit remplacer ou étendre `reconcile()` avec des requêtes sur les ressources durables de son application et une borne de récupération assez grande pour son point de contrôle. L’instantané borné ne peut pas prouver à lui seul qu’aucun événement n’a été manqué.

### 3. Utiliser une bibliothèque client ou la CLI {#_3-use-a-client-library-or-the-cli}

Le SDK JavaScript analyse les trames pour vous. Votre code gère toujours `stream_error` et la reconnexion :

```js
import { ToriiClient, field } from '@iroha/iroha-js'

const torii = new ToriiClient('https://taira.sora.org')

for await (const event of torii.streamEvents({
  filter: field('tx_status').eq('Approved'),
})) {
  if (event.event === 'stream_error') break
  console.log(event.data.hash, event.data.status)
}
```

La CLI suit les mêmes événements avec n’importe quelle configuration de client :

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

Elle affiche chaque événement sous forme de texte Base64 qui contient l’encodage Norito ; elle convient donc aux outils qui décodent Norito. Utilisez la route SSE lorsque vous voulez lire les événements en JSON.

## Vérifier {#verify}

Dans un terminal, exécutez le consommateur JavaScript. Dans un autre, lisez l’instantané public des transactions :

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

Pour chaque événement de transaction qui vous intéresse, trouvez son hash dans l’instantané ou interrogez-le directement. La page bornée peut omettre des transactions plus anciennes. Arrêtez ensuite le consommateur et redémarrez-le : il doit se reconnecter sans fournir d’ID d’événement et afficher un nouveau diagnostic après l’ouverture du flux de remplacement.

## Dépannage {#troubleshooting}

- Une connexion qui reçoit des commentaires de signal de vie mais aucun événement de données est saine ; il se peut simplement que rien ne se passe pour le statut de pipeline sélectionné.
- `400` avec `invalid_filter` signifie que le filtre désigne un champ, une valeur ou un opérateur que les flux d’événements ne prennent pas en charge.
- `400` avec `stream_resume_unsupported` signifie que le client a envoyé `Last-Event-ID`. La classe `EventSource` du navigateur ne le fait que lorsqu’un serveur envoie des ID d’événement, ce que Torii ne fait pas.
- Un événement `stream_error` indique que le serveur a détecté un retard ou une autre condition de flux terminal. Torii envoie cet événement une fois et ferme le flux ; ouvrez un flux de remplacement, puis réconciliez.
- Un proxy peut mettre SSE en mémoire tampon même si Torii ne le fait pas. Désactivez la mise en mémoire tampon et la compression des réponses dans le proxy, et gardez `curl -N` pour les diagnostics.
- Ne comblez jamais une lacune due à une déconnexion en supposant que l’événement suivant succède directement au précédent. Le point de terminaison n’a pas de curseur de rejeu ; interrogez plutôt l’état actuel du registre.

## Sources et documentation connexe {#source-and-related-docs}

- [Recette JavaScript de suivi en continu au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [Tests d’intégration SSE au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [Grammaire textuelle des filtres Torii au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [Spécification des flux d’événements au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [Routage des événements Torii au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [Événements](/fr/blockchain/events.md)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
- [Interroger l’état du registre](./query-ledger-state.md)
