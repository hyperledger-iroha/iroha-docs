---
translation_locale: fr
translation_source: /blockchain/events.md
translation_source_hash: 0880ca917faaaff76072fa722ba3a7ee515f806d3497b06fad17b7466026f520
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Événements {#events}

Des événements sont émis lorsque certaines choses se produisent dans la blockchain, par exemple lorsqu’un compte est créé ou qu’un bloc est finalisé. Les applications s’y abonnent pour apprendre les changements sans interrogation répétée, et les [déclencheurs](./triggers.md) s’en servent pour lancer un traitement sur la chaîne. Il existe différents types d’événements :

- événements de pipeline
- événements de données
- événements temporels
- événements d’exécution de déclencheur

## Événements de pipeline {#pipeline-events}

Les événements de pipeline indiquent comment une transaction ou un bloc progresse dans le réseau. Un pair envoie un événement à chaque changement de statut :

| Entité | Statut | Signification |
| ----------- | ----------- | ------------------------------------------------------------ |
| Transaction | `Queued` | Le pair a accepté la transaction, qui attend un bloc |
| Transaction | `Expired` | La transaction a attendu trop longtemps et ne s’exécutera pas |
| Transaction | `Approved` | La transaction s’est exécutée avec succès dans un bloc |
| Transaction | `Rejected` | La transaction s’est exécutée et a échoué ; l’événement en indique la raison |
| Bloc | `Created` | Ce pair, en tant que leader, a construit le bloc |
| Bloc | `Approved` | Le pair a vérifié le bloc et l’a jugé valide |
| Bloc | `Rejected` | Le pair a jugé le bloc non valide ; l’événement en donne la raison |
| Bloc | `Committed` | Un quorum s’est mis d’accord sur le bloc ; il est définitif |
| Bloc | `Applied` | Le pair a mis à jour son état mondial ; les requêtes voient le résultat |

Un événement de transaction contient aussi le hash de la transaction, la hauteur du bloc dès qu’il y en a une, et les ID de voie et d’espace de données. Pour savoir qu’un paiement est définitif et visible par les requêtes, attendez l’événement `Applied` de son bloc.

Deux autres types existent pour les outils : `Warning` signale un problème constaté pendant l’exécution d’un bloc, et `Witness` transporte le témoin d’exécution d’un bloc.

### Essayer sur Taira {#try-it-on-taira}

Vérifiez que le flux public d’événements de pipeline est exposé :

```bash
curl -fsSI https://taira.sora.org/v1/events/sse \
  | sed -n '1,12p'
```

Pour obtenir un instantané que vous pouvez examiner sans garder un flux ouvert, lisez les transactions récentes de l’explorateur :

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

Ouvrez la route SSE dans un terminal lorsque vous avez besoin des événements en direct :

```bash
curl -fsS -N https://taira.sora.org/v1/events/sse
```

Si aucune transaction n’est soumise pendant que le flux est ouvert, la commande peut rester muette même si la route fonctionne correctement.

### Façons de s’abonner {#ways-to-subscribe}

| Interface | À utiliser pour |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /v1/events/sse` | Les événements envoyés par le serveur, pour les navigateurs et les scripts. Le paramètre `filter` les restreint |
| `/v1/events/ws` | Un flux WebSocket d’événements typés avec n’importe quel [filtre d’événements](./filters.md) |
| `/v1/blocks/stream` | Un flux WebSocket de blocs complets à partir de la hauteur de votre choix |
| `GET /v1/contracts/events/sse` | Les événements émis par les contrats intelligents |
| `GET /v1/accounts/{account_id}/history/sse` | Les changements qui concernent un seul compte |
| `iroha ledger events <kind>` | La CLI, par exemple `transaction`, `block` ou `state` |

Le `filter` SSE est une expression JSON portant sur des champs tels que `tx_status`, `tx_hash`, `tx_lane_id`, `block_status` et `block_height`. Cet exemple n’affiche que les transactions approuvées :

```bash
curl -fsS -N -G https://taira.sora.org/v1/events/sse \
  --data-urlencode 'filter={"op":"eq","args":["tx_status","Approved"]}'
```

Un flux d’événements n’a pas d’historique. Après une coupure de connexion, lisez l’état actuel avec une requête avant de continuer. Le flux de blocs peut commencer à une hauteur antérieure ; utilisez-le donc lorsque vous ne devez rien manquer. La [recette de diffusion d’événements](/fr/cookbook/stream-events.md) montre les deux étapes.

## Événements de données {#data-events}

Des événements de données sont émis lorsqu’un changement touche les données du registre : pairs, domaines, comptes, actifs, définitions d’actifs, NFT, RWA, déclencheurs, rôles, configuration de la chaîne, état de l’exécuteur, preuves, séquestres, ponts ou objets propres à SORA Nexus. Ces types d’événements sont utilisés dans les [filtres d’événements de données](./filters.md#data-event-filters).

Une transaction rejetée n’applique aucune de ses instructions ; elle n’émet donc aucun de leurs événements de données. Un événement de données peut lancer un [déclencheur de données](./triggers.md), dont les propres modifications émettent d’autres événements de données dans le même bloc.

## Événements temporels {#time-events}

Chaque bloc produit un événement temporel. Il couvre l’intervalle entre l’heure du bloc précédent et celle de ce bloc, et lance les [déclencheurs temporels](./triggers.md#time-triggers) arrivés à échéance dans cet intervalle.

Un déclencheur temporel s’exécute soit à chaque bloc (`PreCommit`), soit selon un calendrier avec une heure de début et une période facultative. Les heures proviennent des blocs, et non de l’horloge d’un pair.

::: info Calendriers sur un réseau inactif

Iroha ne crée pas de blocs vides ; un déclencheur planifié attend donc le bloc suivant. Si le déclencheur doit s’exécuter à l’heure sur un réseau inactif, enregistrez-le avec la clé de métadonnées `native_progress_attempts`, un nombre de 1 à 1 024. Le réseau crée alors un bloc pour lui à l’échéance, dans la limite de ce nombre de fois.

:::

## Événements d’exécution de déclencheur {#trigger-execution-events}

Des événements d’exécution de déclencheur sont émis lorsque l’instruction [`ExecuteTrigger`](./instructions.md#executetrigger) est exécutée. Ils contiennent l’ID du déclencheur, le compte appelant et les arguments. Des événements de fin de déclencheur sont émis une fois l’action d’un déclencheur terminée. Ils contiennent l’issue : un succès, ou un message d’échec.
