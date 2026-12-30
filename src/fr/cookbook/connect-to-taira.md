---
translation_locale: fr
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+claude-opus-5-5
---

# Se connecter à Taira {#connect-to-taira}

## Résultat {#outcome}

Confirmez que Taira est joignable, dérivez l’ID de compte I105 canonique à partir d’une configuration de client locale, approvisionnez le signataire en XOR de test et soumettez une transaction de test dont les frais ont fait l’objet d’un devis. Cette recette n’envoie jamais d’écriture à Minamoto.

## Prérequis {#prerequisites}

- `curl`, `jq` et les binaires `iroha` et `kagami` de [Installer Iroha 3](/fr/get-started/install-iroha.md).
- Un `taira.client.toml` créé avec la chaîne, l’ID de réseau, le point de terminaison et le profil de compte de Taira, ainsi qu’une clé de test dédiée. Suivez [Créer une configuration de client Taira](/fr/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) et gardez le fichier et sa clé hors de la gestion de versions.

## Étapes {#steps}

### 1. Distinguer la vivacité de la disponibilité {#_1-separate-liveness-from-readiness}

`/livez` et `/readyz` sont des sondes en texte brut, et `/status` renvoie du JSON. Un nœud en cours d’exécution peut légitimement renvoyer `503` sur `/readyz` lorsqu’il ne peut pas encore participer au consensus.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

Utilisez `/livez` uniquement pour décider si le processus répond. Utilisez `/readyz` pour l'admission du trafic. Son `503` est une enveloppe d'erreur `service_unavailable` sans détails de bloqueur ; exécutez donc les diagnostics ci-dessous avant de le traiter comme une panne.

### 2. Exécuter les diagnostics publics {#_2-run-the-public-diagnostics}

Cette vérification est en lecture seule et ne charge pas la configuration du signataire :

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Ne passez pas à une écriture lorsque la commande doctor signale un échec bloquant de DNS, de TLS, de chaîne ou de point de terminaison. Une file d’attente publique saturée est un état passager ; attendez et réessayez selon une politique limitée.

### 3. Dériver l’ID de compte Taira sans afficher de secret {#_3-derive-the-taira-account-id-without-printing-a-secret}

Ne lisez que la clé publique dans la configuration, puis encodez-la avec le profil I105 de Taira. Un ID de compte ne contient pas de domaine.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

La sortie est une adresse I105 canonique sans domaine. Les noms comme `wallet@payments.universal` sont des alias et doivent être résolus avant d’être utilisés dans des champs de compte stricts.

### 4. Réclamer des XOR de test {#_4-claim-testnet-xor}

Taira prélève les frais en XOR (`xor#universal`). Lisez la politique du faucet, préparez une réclamation signée et soumettez-la. Le faucet crée votre compte s’il n’existe pas et paie les frais de la réclamation.

La politique du service de financement du testnet indique la définition actuelle de l'actif de frais. Conservez son ID Base58 au lieu de copier un ID d'un autre réseau ou d'une ancienne exécution. La politique est une donnée de découverte non signée : l'automatisation doit donc épingler l'émetteur, la définition d'actif et le montant qu'elle attend au lieu de faire confiance à chaque réponse.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` résout l’énigme de preuve de travail du faucet et enregistre la réclamation signée dans un nouveau répertoire. `submit` l’envoie et attend le résultat. Lisez ensuite le solde :

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` suivi de `musubi wallet fund` effectue le même travail en deux commandes, avec une clé gérée par Musubi.

## Vérifier {#verify}

Soumettez une instruction de journalisation, conservez le reçu JSON et attendez la finalité Applied. Le choix explicite `--fee-payer authority` fait partie de ce que vous signez, et la CLI obtient un devis de frais exact avant de signer. Sans `--no-wait`, la soumission attend la confirmation ; la lecture explicite du statut prouve l’état final du pipeline.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

La dernière commande ne réussit qu’une fois que la transaction a atteint l’état final `Applied`. Conservez le hash dans les éléments de preuve du test ; n’y joignez jamais la clé privée ni la configuration de client complète.

## Dépannage {#troubleshooting}

- `/livez`, `/health` et `/readyz` renvoient `406` lorsqu'on leur demande uniquement du JSON, car ils répondent en `text/plain`. Envoyez les en-têtes `Accept` indiqués ci-dessus.
- `/readyz` peut renvoyer `503` alors que `/livez` et `/status` fonctionnent. Attendez que le nœud soit prêt ; régénérer les clés n’y changera rien.
- Un `502` ou un délai d’attente du distributeur pendant `submit` laisse le résultat de la réclamation inconnu : exécutez `taira account faucet resume` avec la même configuration et le même journal au lieu de préparer une autre réclamation. Une ancre de preuve de travail obsolète fait échouer `prepare` ; préparez à nouveau dans un nouveau répertoire de journal.
- Une erreur d’ID de réseau signifie que Taira a été réinitialisé ou que la configuration est destinée à un autre réseau. Comparez `network_id` à la valeur que publie l’opérateur.
- Une erreur de préfixe I105 signifie que la clé publique a été encodée avec le mauvais profil. Exécutez de nouveau `iroha tools address convert --profile taira`.
- Un rejet de devis de frais signifie généralement que le principal d'autorisation n'est pas financé ou que le `network_id` configuré n'est pas celui de Taira. L'absence de `--fee-payer`, ou une clé de frais telle que `gas_asset_id` dans `--metadata`, échoue localement avant le devis.
- L’enregistrement, l’émission ou la gestion d’un espace de noms peuvent encore être rejetés après la réussite de ce test. Ces opérations exigent des permissions distinctes à l’exécution ; répétez-les sur le réseau local généré lorsque l’accès correspondant ne vous a pas été accordé sur Taira.

## Sources et documentation connexe {#source-and-related-docs}

- [Diagnostics CLI de Taira et source canari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) et [commandes du service de financement du testnet](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs) au commit épinglé
- [Code source de la sélection explicite des frais et de la soumission par la CLI au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Guide du compte et du faucet Taira](/fr/get-started/sora-nexus-dataspaces.md)
- [Configuration du client](/fr/guide/configure/client-configuration.md)
- [Transactions](/fr/blockchain/transactions.md)
