---
translation_locale: fr
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Se connecter à Taira {#connect-to-taira}

## Résultat {#outcome}

Confirmez que Taira est joignable, dérivez l’ID de compte I105 canonique à partir d’une configuration de client locale, approvisionnez le signataire en XOR de test et soumettez une transaction de test dont les frais ont fait l’objet d’un devis. Cette recette n’envoie jamais d’écriture à Minamoto.

## Prérequis {#prerequisites}

- `curl`, `jq`, Python 3.11 ou ultérieur et les binaires `iroha` et `kagami` de [Installer Iroha 3](/fr/get-started/install-iroha.md).
- Un `taira.client.toml` créé avec la chaîne, l’ID de réseau, le point de terminaison et le profil de compte de Taira, ainsi qu’une clé de test dédiée. Suivez [Créer une configuration de client Taira](/fr/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) et gardez le fichier et sa clé hors de la gestion de versions.

## Étapes {#steps}

### 1. Distinguer la vivacité de la disponibilité {#_1-separate-liveness-from-readiness}

`/livez` et `/readyz` sont des sondes en texte brut, et `/status` renvoie du JSON. Un nœud en cours d’exécution peut légitimement renvoyer `503` sur `/readyz` lorsqu’il ne peut pas encore participer au consensus.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

N’utilisez `/livez` que pour savoir si le processus répond. Utilisez `/readyz` pour décider d’envoyer du trafic au nœud. Il répond `Ready`, ou `503` avec une phrase qui en donne la raison.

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

- `/readyz` peut renvoyer `503` alors que `/livez` et `/status` fonctionnent. Attendez que le nœud soit prêt ; régénérer les clés n’y changera rien.
- Un `404` du faucet signifie que le déploiement n’a pas de faucet. Un `502` ou un dépassement du délai d’expiration est une défaillance du service public ; réessayez plus tard. Si `submit` a été interrompu, exécutez `taira account faucet resume --journal ./taira-faucet-journal` avant de préparer une autre réclamation.
- Une erreur d’ID de réseau signifie que Taira a été réinitialisé ou que la configuration est destinée à un autre réseau. Comparez `network_id` à la valeur que publie l’opérateur.
- Une erreur de préfixe I105 signifie que la clé publique a été encodée avec le mauvais profil. Exécutez de nouveau `iroha tools address convert --profile taira`.
- Le rejet d’un devis de frais signifie en général que l’autorité n’a pas de XOR ou qu’aucun payeur des frais n’a été sélectionné explicitement.
- L’enregistrement, l’émission ou la gestion d’un espace de noms peuvent encore être rejetés après la réussite de ce test. Ces opérations exigent des permissions distinctes à l’exécution ; répétez-les sur le réseau local généré lorsque l’accès correspondant ne vous a pas été accordé sur Taira.

## Sources et documentation connexe {#source-and-related-docs}

- [Diagnostics de la CLI pour Taira et sources du faucet au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [Code source de la sélection explicite des frais et de la soumission par la CLI au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Guide du compte et du faucet Taira](/fr/get-started/sora-nexus-dataspaces.md)
- [Configuration du client](/fr/guide/configure/client-configuration.md)
- [Transactions](/fr/blockchain/transactions.md)
