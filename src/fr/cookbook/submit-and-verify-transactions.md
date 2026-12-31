---
translation_locale: fr
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Soumettre et vérifier des transactions {#submit-and-verify-transactions}

## Résultat {#outcome}

Contrôlez au préalable une transaction Taira, acceptez un devis de frais exact, signez et soumettez la transaction, attendez la finalité Applied et vérifiez par son hash la transaction finalisée.

<FlowScene name="feeQuote">

1. Le client envoie la transaction non signée à Torii et demande un devis de frais.
2. Torii renvoie les frais exacts.
3. Le client ajoute le devis à la transaction et la signe.
4. Le client soumet la transaction signée une seule fois.
5. Les validateurs la finalisent dans un bloc.
6. Le client demande le statut jusqu’à lire `Applied`.

</FlowScene>

## Prérequis {#prerequisites}

- Un `taira.client.toml` approvisionné et le `TAIRA_ACCOUNT_ID` obtenu avec [Se connecter à Taira](./connect-to-taira.md).
- La CLI `iroha` actuelle et `jq`.
- Un signataire Taira jetable. Ne réutilisez ni sa clé ni ces commandes d’écriture sur Minamoto.

## Étapes {#steps}

### 1. Vérifier au préalable le point de terminaison, l’autorité et le solde pour les frais {#_1-preflight-the-endpoint-authority-and-fee-balance}

Lisez d’abord l’instantané de la file d’attente, puis prouvez que le solde de l’autorité destiné aux frais est visible.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Arrêtez-vous si le compte ou le solde pour les frais est absent. Une instruction valide ne peut pas être admise au contrôle des frais lorsque son autorité ne peut pas payer.

### 2. Obtenir un devis, signer et soumettre une seule fois {#_2-quote-sign-and-submit-once}

La CLI envoie la charge utile exacte non signée pour obtenir un devis de frais, lie l’intention de paiement acceptée à la transaction, signe et soumet. Le mode JSON renvoie ensemble le hash de la transaction, la transaction signée et le devis accepté.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

N’utilisez pas `--no-wait` dans cette recette. La commande attend la confirmation avant d’écrire un reçu de réussite.

### 3. Attendre l’état final du pipeline {#_3-wait-for-terminal-pipeline-state}

Utilisez la commande de statut typée au lieu de déduire la réussite de l’acceptation HTTP ou de l’admission dans la file d’attente. Avec `--wait`, la commande interroge l’ensemble du réseau et ne réussit que lorsque la transaction est Applied.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` et `Expired` sont des échecs définitifs, et non des états de réussite à réessayer. Consignez leur motif avant de modifier ou de reconstruire la transaction.

### 4. Lire la transaction enregistrée {#_4-read-the-stored-transaction}

Le statut de pipeline indique si le traitement est terminé. Une requête sur la transaction vérifie que la transaction admise est stockée sous le même hash.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

L’explorateur est une seconde vue, en lecture seule, de la même transaction. Il écrit le hash en majuscules avec une somme de contrôle, sous la forme `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Pour envoyer vos propres instructions, transmettez-en un tableau JSON à `tx stdin` par un tube. Toute commande d’écriture de la CLI affiche ses instructions au lieu de les soumettre lorsque vous ajoutez `--emit-instructions`, et `--stdin-instructions` place les instructions reçues par le tube avant celles de la commande. Cet exemple envoie deux instructions dans une seule transaction atomique :

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Pour une instruction qui modifie l’état, terminez par une requête sur l’objet modifié. Les recettes [Métadonnées](./metadata.md), [Actifs fongibles](./fungible-assets.md) et [NFT](./nfts.md) comprennent ces lectures de l’état obtenu.

## Vérifier {#verify}

Vérifiez que les trois enregistrements correspondent au même hachage cryptographique et que l'explorateur signale `Committed` plutôt que `Rejected` :

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Conservez le reçu de soumission et le statut définitif comme preuves de test. Ils contiennent des données publiques de transaction, pas la clé de signature.

## Dépannage {#troubleshooting}

- Un `202` HTTP ou un statut de mise en file d’attente ne prouve que l’admission. Continuez à interroger le statut typé jusqu’à Applied, Rejected, Expired ou l’expiration du délai fixé.
- Si la soumission expire après avoir renvoyé un hash, interrogez ce hash avant de construire une autre transaction. Soumettre de nouveau à l’aveugle crée une nouvelle charge utile, avec un nouveau devis et une nouvelle signature.
- Pour un paiement qui ne doit pas être envoyé deux fois, signez-le avec `tx prepare --journal <DIR> < instructions.json`, puis envoyez-le avec `tx submit --journal <DIR>`. Après une interruption, `tx resume` suit la même transaction signée et n’en envoie jamais de nouvelle.
- Un devis de frais peut être rejeté avant la signature. Vérifiez `--fee-payer authority`, le solde XOR de l’autorité et l’ID de réseau.
- `Rejected` indique généralement un problème de validation des instructions, de permissions, de frais ou d’état périmé. C’est la preuve, inscrite au registre, d’une exécution échouée ; ne la requalifiez pas en nouvelle tentative de transport.
- Un `404` de l’explorateur juste après Applied peut signifier que le nœud que vous avez atteint est en retard d’un bloc. Réessayez la lecture ; ne soumettez pas à nouveau la transaction.
- Si une instruction privilégiée fonctionne sur un réseau local généré mais que Taira la rejette, obtenez la permission Taira exacte ou l’attribution d’un espace de noms par la gouvernance. Le résultat local n’accorde aucune autorité sur le réseau public.

## Sources et documentation connexe {#source-and-related-docs}

- [Implémentation de la soumission des transactions et du devis de frais au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Implémentation et tests de la confirmation des transactions au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Transactions](/fr/blockchain/transactions.md)
- [Guide de la CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
