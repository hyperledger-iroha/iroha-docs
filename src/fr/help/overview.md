---
translation_locale: fr
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Dépannage {#troubleshooting}

Utilisez l’URL et la configuration client du même réseau. Remplacez les valeurs entre `<…>`.

[Mon paiement est-il arrivé ?](/fr/get-started/using-iroha.md#did-my-payment-arrive) · [Lancer Iroha 3](/fr/get-started/launch-iroha.md) · [Procédures d’exploitation](/fr/guide/best-practices/operations.md#runbooks) · [Obtenir de l’aide](./index.md#community)

<DiagnosticGuide />

## Ma transaction reste en attente {#transaction-stuck}

Si la soumission expire après avoir renvoyé un hash, interrogez ce hash avant de construire une autre transaction. Soumettre de nouveau à l’aveugle crée une nouvelle charge utile, avec un nouveau devis et une nouvelle signature.

::: details Vérifications rapides · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

La dernière commande ne réussit qu’une fois que la transaction a atteint l’état final `Applied`. Conservez le hash dans les éléments de preuve du test ; n’y joignez jamais la clé privée ni la configuration de client complète.

:::

Un `202` HTTP ou un statut de mise en file d’attente ne prouve que l’admission. Continuez à interroger le statut typé jusqu’à Applied, Rejected, Expired ou l’expiration du délai fixé.

[Soumettre et vérifier des transactions](/fr/cookbook/submit-and-verify-transactions.md#verify)

## Les transactions sont rejetées {#transaction-rejected}

`Rejected` indique que l’exécution a échoué. Lisez le motif du rejet avant de modifier l’instruction, les permissions, le paiement des frais ou l’état dont dépend l’instruction.

::: details Vérifications rapides · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

Un devis de frais peut être rejeté avant la signature. Vérifiez `--fee-payer authority`, le solde XOR de l’autorité et l’ID de réseau.

:::

**Vérifier**

Corrigez la cause signalée. Si une nouvelle tentative est autorisée, vérifiez que son nouveau hachage atteint l’état `Applied`.

[Les transactions sont rejetées](./integration-issues.md#transactions-are-rejected)

## Mon solde n’a pas changé {#balance-unchanged}

Vérifiez le réseau, le destinataire et l’actif. Après `Applied`, comparez le solde au montant attendu. Cet exemple consulte le solde en XOR.

::: details Vérifications rapides · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Un `404` de l’explorateur juste après Applied peut signifier que le nœud que vous avez atteint est en retard d’un bloc. Réessayez la lecture ; ne soumettez pas à nouveau la transaction.

[Les requêtes renvoient des résultats vides](./integration-issues.md#queries-return-empty-results)

## Le SDK ne se connecte pas {#sdk-connection}

Lancez ces contrôles depuis l’hôte de l’application. Corrigez l’URL, attendez `Ready` et relancez la lecture avec le SDK.

::: details Vérifications rapides · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

N’utilisez `/livez` que pour savoir si le processus répond. Utilisez `/readyz` pour décider d’envoyer du trafic au nœud. Il répond `Ready`, ou `503` avec une erreur `service_unavailable` qui n’en donne pas la raison. Si vous recevez `503`, consultez `/status` et le journal du pair.

:::

Si le pair s’exécute dans Docker ou Kubernetes, utilisez l’adresse d’hôte ou de service joignable depuis le processus client. À l’intérieur d’un conteneur, `127.0.0.1` ne désigne pas la machine hôte.

[Le client ne peut pas se connecter](./integration-issues.md#client-cannot-connect)

## Le robinet de Taira a échoué {#faucet-failed}

Un `503` du faucet avec le code `account_faucet_disabled` signifie que ce déploiement n’a pas de faucet. En cas de `502` ou de dépassement du délai d’expiration, attendez que le service se rétablisse. Si `submit` a été interrompu, poursuivez la réclamation existante avec `taira account faucet resume --journal ./taira-faucet-journal` avant d’en préparer une autre.

::: details Vérifications rapides · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

La politique précise l’émetteur, l’actif et le montant. Après avoir exécuté `prepare` et `submit`, vérifiez que le solde tient compte du montant demandé.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Réclamer des XOR de test](/fr/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Les flux d’événements ou de blocs s’arrêtent prématurément {#event-stream}

Un événement `stream_error` indique que le serveur a détecté un retard ou une autre condition qui met fin au flux. Torii envoie cet événement une seule fois et ferme le flux.

::: details Vérifications rapides · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

Demandez un flux d’événements, avec JSON comme solution de repli pour les réponses d’erreur. Désactivez la mise en mémoire tampon de curl. La commande se termine après 15 secondes ; il est normal de ne recevoir que des commentaires de signal de vie pendant une période calme.

:::

N’envoyez pas `Last-Event-ID`. Le point de terminaison SSE de Torii est un flux en direct diffusé à plusieurs abonnés, et non un journal de rejeu ; il rejette les demandes de rejeu.

Ouvrez un nouveau flux et interrogez l’état actuel du registre pour couvrir la période manquante. Comparez l’événement suivant à une lecture directe du même objet.

[Suivre les événements en continu](/fr/cookbook/stream-events.md#verify)

## Mon nœud ne produit pas de blocs {#no-blocks}

`blocks` est la hauteur du registre, `peers` compte les pairs connectés et `queue_size` compte les transactions en attente. Les validateurs ne créent pas de blocs vides ; il est donc normal que la hauteur ne change pas sur un réseau inactif.

::: details Vérifications rapides · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

Si la file contient des transactions et que la hauteur stagne partout, vérifiez le quorum et rétablissez la connectivité. Alertez l’équipe d’astreinte si les validations ne reprennent pas.

[Consensus arrêté](/fr/guide/best-practices/operations.md#stalled-consensus) · [Saturation de la file d’attente](/fr/guide/best-practices/operations.md#queue-saturation) · [Un nouveau réseau ne crée aucun bloc](./deployment-issues.md#new-network-creates-no-blocks)

## Vérifier les clés {#check-the-keys}

`iroha3d --config <file> --check-config` signale une clé privée qui ne correspond pas à `public_key`.

::: details Vérifications rapides · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Valide la configuration résolue et les éléments de genèse disponibles, puis se termine sans ouvrir de socket réseau. Le démon affiche `Ready` lorsque la configuration et la genèse sont valides, ou `Pending` lorsque la configuration est valide mais que le bloc de genèse n’est pas disponible localement. Comme lors d’un démarrage réel, une identité de transport SoraNet ou de streaming manquante est d’abord créée.

:::

- [`public_key`](/fr/reference/peer-config/params.md#param-public-key) et la clé du fichier `secrets/validator.key` du nœud
- [`trusted_peers`](/fr/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/fr/reference/peer-config/params.md#param-trusted-peers-pop), qui doit contenir une preuve de possession pour chaque validateur

[Résoudre les problèmes de configuration](./configuration-issues.md)
