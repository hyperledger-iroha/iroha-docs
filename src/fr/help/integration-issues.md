---
translation_locale: fr
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Résoudre les problèmes d’intégration {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

[Ma transaction reste en attente](./overview.md#transaction-stuck) · [Mon solde n’a pas changé](./overview.md#balance-unchanged) · [Le robinet de Taira a échoué](./overview.md#faucet-failed)

## Le client ne peut pas se connecter {#client-cannot-connect}

Vérifiez que la configuration du client désigne l’adresse Torii du pair :

```toml
torii_url = "http://127.0.0.1:8080/"
```

Pour les vérifications avec la CLI, passez explicitement le même fichier :

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Si le pair s’exécute dans Docker ou Kubernetes, utilisez l’adresse d’hôte ou de service joignable depuis le processus client. À l’intérieur d’un conteneur, `127.0.0.1` ne désigne pas la machine hôte.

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

Pour les tests publics sur Taira, commencez par une vérification non signée des points de terminaison :

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

Si ces commandes échouent avec `502` ou des erreurs TLS, DNS ou d’expiration, rétablissez l’accès réseau ou attendez que le point de terminaison du réseau de test public soit disponible avant de déboguer les clés de compte ou les charges utiles des transactions.

**Vérifier**

Lancez ces contrôles depuis l’hôte de l’application. Corrigez l’URL, attendez `Ready` et relancez la lecture avec le SDK.

## Les transactions sont rejetées {#transactions-are-rejected}

La plupart des échecs de transaction viennent d’une identité ou d’une autorisation qui ne correspond pas :

- le client utilise le `chain` ou le `network_id` d’un autre réseau, par exemple après que vous avez généré un nouveau réseau local
- le compte n’est enregistré ni dans la genèse ni par une transaction antérieure
- le compte ne possède pas le jeton de permission ou le rôle que l’exécuteur exige
- le compte ne peut pas payer les frais de transaction
- un ID de domaine ne comporte pas sa qualification d’espace de données, comme dans `domain.dataspace`

[Les transactions sont rejetées](./overview.md#transaction-rejected)

## Les requêtes renvoient des résultats vides {#queries-return-empty-results}

Des résultats de requête vides ne signifient pas toujours que la requête a échoué. Vérifiez les points suivants :

- la transaction qui doit créer l’objet a été finalisée
- l’ID de domaine, de définition d’actif ou de compte interrogé est canonique
- la pagination ou les filtres n’excluent pas la ligne attendue
- le client est connecté au réseau voulu, et non à un autre réseau local

Pour vérifier les domaines, commencez par la requête la plus large :

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[Mon solde n’a pas changé](./overview.md#balance-unchanged)

## Les flux d’événements ou de blocs s’arrêtent prématurément {#event-or-block-streams-stop-early}

Les exemples de flux de blocs et d’événements reposent sur les points de terminaison de diffusion en continu de Torii. Vérifiez que le pair est toujours en cours d’exécution, puis testez avec un délai d’expiration :

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` met fin à l’abonnement entier après ce délai, même lorsque des événements continuent d’arriver. `ledger blocks` exige un compte doté de la permission `CanReadAllLedgerData`. Le client du réseau local généré la possède.

[Les flux d’événements ou de blocs s’arrêtent prématurément](./overview.md#event-stream)

Pour les intégrations HTTP, comparez les chemins de vos points de terminaison avec la [référence des points de terminaison Torii](/fr/reference/torii-endpoints.md) actuelle.
