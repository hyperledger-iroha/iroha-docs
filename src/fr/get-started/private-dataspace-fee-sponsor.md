---
translation_locale: fr
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Sponsoriser les frais d’un espace de données privé {#sponsor-fees-for-a-private-dataspace}

Le sponsoring des frais permet aux utilisateurs de soumettre des transactions sans détenir de XOR. L’utilisateur signe toujours la transaction. La section des frais, qui est signée, désigne un programme de sponsoring, et le registre prélève les frais sur le solde que le sponsor a placé dans ce programme.

Un programme de sponsoring est un enregistrement sur la chaîne qui appartient à un seul compte. Il comprend :

1. une révision, c’est-à-dire un ensemble fixe de règles et de plafonds de dépense
2. un coffre, c’est-à-dire un solde réservé à ce seul programme
3. des utilisateurs inscrits, qui peuvent lui imputer leurs frais

Un client sélectionne un programme et une révision exacts :

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Si le sponsor ne peut pas payer, la transaction est rejetée. Le registre ne prélève jamais les frais sur l’utilisateur à la place.

Cette page présente deux modèles courants :

- **Écritures gratuites pour l’utilisateur** : le sponsor paie les XOR et l’utilisateur ne paie rien.
- **Frais en jeton local** : l’utilisateur paie le sponsor dans un jeton de l’application, et le sponsor paie le réseau en XOR.

::: warning Le sponsoring ne fonctionne que sur le registre global
Un espace de données privé qui gère sa propre racine de registre reste rattaché à SORA Nexus, mais il définit sa propre monnaie de frais, qui n’existe que dans cet espace, et rejette les programmes de sponsoring. Ses utilisateurs doivent détenir cette monnaie.
:::

Testez d’abord le sponsoring sur Taira ou sur un réseau de test privé. Un nouvel espace de données privé est une modification de SORA Nexus qui relève des opérateurs et de la gouvernance ; la configuration du client ne le crée pas.

## Valeurs d’exemple {#example-values}

Les commandes ci-dessous utilisent ces valeurs à remplacer :

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

Utilisez des ID de compte I105 canoniques, sauf si votre déploiement dispose d’alias de compte actifs pour les mêmes comptes.

## 1. Préparer l’espace de données {#_1-prepare-the-dataspace}

Commencez par préparer le catalogue et le routage de l’espace de données privé, comme décrit dans [Se connecter aux espaces de données SORA Nexus](/fr/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). Un extrait destiné aux opérateurs ressemble à ceci :

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

Une voie est `public` ou `restricted`. L’ID de l’espace de données est dérivé de `manifest_hash`. Une règle de routage correspond à un compte exact, à un nom d’instruction, ou aux deux.

Une entrée de catalogue d'espaces de données ne crée pas de racine signée indépendamment. Un espace de données doté de sa propre racine reste rattaché à SORA Nexus, mais il possède sa propre devise et sa propre politique de frais inscrites dans l'état validé ; les coffres des sponsors publics ne peuvent pas autoriser les frais de cette racine privée. Définissez la racine d'exécution avant de concevoir la prise en charge des frais.

Avant de passer aux transactions des utilisateurs, vérifiez que :

- la voie privée apparaît dans la réponse `/status` du nœud
- votre parcours d’intégration privé admet les comptes utilisateur
- le compte sponsor existe
- la politique de frais du réseau désigne un compte de garde pour les sponsors (étape 5)

## 2. Enregistrer des actifs dans l’espace de données {#_2-register-assets-in-the-dataspace}

Enregistrez les définitions d’actifs que les utilisateurs détiendront dans l’espace de données privé avant de les intégrer à la logique de l’application. Pour le modèle de frais en jeton local, ce tutoriel utilise `usage#billing.team` :

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Mettez d’abord en place le domaine et le bail SNS auxquels appartient l’espace de noms des actifs. Créez pour `$BILLING_DOMAIN` une intention `AliasSetupPlanRequestV1` sans secret, qui contient l’ID numérique de l’espace de données `team`, le propriétaire canonique, la durée du bail et la garde du devis en cours :

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Enregistrez ensuite la définition d’actif. La valeur canonique de `--id` est l’ID de définition d’actif au niveau du réseau. L’alias est le nom que les développeurs et les utilisateurs finaux doivent employer dans le code de l’espace de données :

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

Émettez ou transférez le jeton local à un utilisateur lors de son intégration :

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Vérifiez le solde de l’utilisateur :

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Suivez le même modèle pour les actifs d’application de l’espace de données. Enregistrez une définition d’actif par jeton, donnez à chacune un alias d’espace de données et utilisez cet alias dans le code du SDK au lieu d’y inscrire en dur les ID canoniques de définition d’actif.

## 3. Enregistrer les alias des utilisateurs {#_3-register-user-aliases}

Les comptes restent des ID de compte I105 canoniques. Les noms présentés aux utilisateurs sont des alias de compte, et ces alias doivent être des noms non sensibles comme `alice@team` ou `alice@members.team`. N’utilisez pas de numéros de téléphone ni d’adresses e-mail comme alias. Ils relèvent du parcours des identifiants privés décrit à la section suivante.

La configuration d’un alias utilise le même planificateur déclaratif que celle d’un domaine. Faites créer par le SDK ou par le service d’intégration une intention `AliasSetupPlanRequestV1` sans secret, dont l’entrée d’alias de compte cible `$USER`, sélectionne le rôle principal, fixe l’ID numérique de l’espace de données et porte la garde du devis de bail en cours. Planifiez-la et appliquez-la ensuite dans une seule transaction atomique :

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

Si l’utilisateur ne doit pas payer de XOR, utilisez le service d’intégration approuvé qui prend en charge le sponsoring pour construire et soumettre la transaction de configuration. Ne séparez pas l’acquisition du bail et la liaison de l’alias en transactions d’application indépendantes.

Une fois l’alias lié, vérifiez-le depuis la CLI :

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Pour créer de nouveaux comptes, préférez un service d’intégration qui construit `NewAccount` avec un `uaid` stable et, si nécessaire, un `label` initial. La simple commande `account register --id` n’enregistre que l’ID de compte canonique.

## 4. Garder privés les numéros de téléphone et les adresses e-mail {#_4-keep-phone-numbers-and-email-addresses-private}

Un alias de compte est un identifiant public et ne doit pas contenir de numéro de téléphone ni d’adresse e-mail privés. Tenez les coordonnées privées à l’écart des métadonnées de transaction, des journaux et de l’état mondial.

Si les utilisateurs doivent pouvoir être trouvés par numéro de téléphone ou adresse e-mail, utilisez une [revendication d’identifiant RAM-LFE](/fr/blockchain/ram-lfe.md#claim-an-identifier). Elle ne stocke dans le registre qu’un identifiant opaque, mais le propriétaire de la politique et le nœud qui traite la requête voient la valeur brute. Les revendications sur une entrée chiffrée ne sont pas disponibles. Le sponsoring des frais ne dépend pas de cette étape.

## 5. Vérifier la politique de frais {#_5-check-the-fee-policy}

Les frais font partie de l’état de la chaîne, pas de la configuration du nœud. La genèse définit un seul paramètre personnalisé, nommé `root_fees_v1` :

| Champ | Signification |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Monnaie des frais. Sur le registre global, il s’agit du XOR du réseau |
| `fee_sink_account_id` | Compte qui reçoit les frais transférés plutôt que détruits |
| `sponsor_vault_custody_account_id` | Compte qui détient les soldes de tous les programmes de sponsoring |
| `successful_claim_fee_exempt_authorities` | Comptes qui ne paient aucuns frais pour une réclamation publique de XOR réussie |
| `base_fee` | Montant dû pour chaque transaction ordinaire |
| `per_byte_fee` | Montant dû pour chaque octet de la transaction signée |
| `per_instruction_fee` | Montant dû pour chaque instruction native |
| `per_gas_unit_fee` | Montant dû pour chaque unité de gaz d’exécution mesurée |

Le modèle de genèse SORA Nexus fixe `per_instruction_fee` à `0.001`, `per_gas_unit_fee` à `0.00005` et les deux autres tarifs à `0`. La gouvernance peut modifier les tarifs et le compte collecteur ; la modification s’applique à partir du bloc suivant. La monnaie et le compte de garde des sponsors ne peuvent plus changer après la genèse.

Les frais de réseau sont détruits. Une transaction réussie paie le travail effectué, sans jamais dépasser la limite qu’elle a signée. Une transaction rejetée pendant son exécution paie elle aussi son travail. Une transaction refusée à l’admission ne paie rien.

## 6. Créer et approvisionner le sponsor {#_6-create-and-fund-the-sponsor}

Générez une paire de clés pour le sponsor si nécessaire :

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Convertissez la clé publique au format de compte de votre réseau :

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Enregistrez le compte sponsor par votre parcours d’intégration privé :

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Envoyez des XOR au sponsor depuis une trésorerie, un compte de réclamation ou un autre compte approvisionné :

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Les actifs du coffre du sponsor doivent utiliser la politique de solde `Global`. Alimenter uniquement le compte ordinaire du sponsor n'alimente pas le coffre isolé du programme ; un programme ne peut pas consommer le solde d'un autre.

Pour les répétitions sur Taira, utilisez le faucet public comme indiqué dans [Obtenir des XOR de test sur Taira](/fr/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### Écrire la révision {#write-the-revision}

Enregistrez les règles et les limites dans `revision.json`. Cette révision paie les transferts du jeton de l’application et les messages de journal, uniquement pour les utilisateurs inscrits :

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- Une règle énumère des opérations exactes. Il n’existe pas de caractère générique, et une règle d’interdiction qui correspond l’emporte sur une règle d’autorisation. Les sélecteurs peuvent aussi désigner un contrat déployé avec son hash de code et ses points d’entrée, le hash exact d’un programme IVM ou des opérations multisignatures.
- `per_transaction` est le coût maximal d’une transaction. Les autres limites s’appliquent à un bloc, à l’ensemble du programme et à un utilisateur au cours d’une époque de `epoch_length_blocks`. Les quatre doivent être supérieures à zéro.
- `reserve_floor` est le solde que le sponsoring ne peut pas utiliser.
- Une révision ne peut pas être modifiée. Pour changer une règle ou une limite, préparez la révision 2.

### Créer, approvisionner et activer le programme {#create-fund-and-activate-the-program}

Le sponsor signe ces cinq instructions, dans cet ordre. La CLI n’a pas de commande dédiée pour elles ; cet exemple utilise donc le SDK Python :

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` est le seul compte qui peut recevoir un retrait du coffre. Il doit être enregistré et ne peut plus changer ensuite. `activate_at_height` est le premier bloc auquel la révision peut prendre effet. L’activation est refusée sauf si le programme a au moins un utilisateur inscrit ou est le programme par défaut d’un espace de données, et si son coffre contient au moins `reserve_floor` plus `per_transaction`.

Un sponsor peut déléguer ce travail. `CanManageFeeSponsorProgram` permet à un autre compte de gérer tous les programmes d’un sponsor. `CanEnrollFeeSponsorProgram` permet à un compte d’inscrire et de retirer des utilisateurs dans un seul programme. Seul le sponsor lui-même peut effectuer un retrait.

## 7. Inscrire un utilisateur {#_7-enroll-a-user}

Inscrivez au programme chaque compte utilisateur supplémentaire, par exemple depuis votre service d’intégration :

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

Vous pouvez inscrire un ID de compte avant que le compte n’existe. Sa première transaction sponsorisée peut alors l’enregistrer, si une règle autorise cette instruction. L’inscription n’accorde la permission d’exécuter aucune instruction.

Pour couvrir tous ceux dont les transactions sont routées vers votre espace de données, réglez le mode d’éligibilité de la révision sur `enrolled_or_route_default` et demandez aux opérateurs d’indiquer le programme dans le catalogue des espaces de données :

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Une règle de refus prime sur une règle d'autorisation. Le `fee_sponsor_program_id` d'un espace de données n'accorde l'admissibilité par défaut de la route que si la révision active le permet ; la transaction doit toujours nommer le programme et la révision exacts. L'activation peut être reportée jusqu'à l'expiration des allocations encore en cours de la révision précédente.

Pour les services d’intégration, journalisez :

- le compte utilisateur
- le programme de sponsoring et la révision
- l’espace de données ou l’application
- le ticket d’approbation ou la décision de gouvernance

## 8. Soumettre une transaction sponsorisée {#_8-submit-a-sponsored-transaction}

Sélectionnez le programme avec les options globales de frais :

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Chaque soumission suit la même séquence. La CLI et les utilitaires du SDK s’en chargent pour vous :

1. Construisez la transaction exacte non signée avec le programme et la révision.
2. Signez `POST /v1/fees/quote` avec la clé de l’utilisateur. Le nœud répond avec les montants dus, la capacité restante du programme et un maximum pour chaque montant.
3. Placez ces maximums dans la transaction, signez-la et soumettez-la.

Un devis ne réserve pas d’argent. Le nœud effectue une nouvelle vérification lorsqu’il admet la transaction, puis réserve le maximum signé jusqu’à ce que le bloc soit définitif.

| SDK | Sélectionner le sponsor | Obtenir le devis et signer | Lire le programme |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Ne placez pas de paramètres de frais dans les métadonnées de transaction. Les clés `fee_sponsor`, `gas_asset_id` et `gas_limit` sont rejetées.

## Modèle 1 : les utilisateurs ne paient aucuns frais {#pattern-1-users-pay-no-fees}

Utilisez ce modèle lorsque l’application ou l’opérateur prend en charge tous les frais de réseau.

Liste de contrôle pour les développeurs :

1. Ne modifiez pas la charge utile normale de la transaction de l’utilisateur.
2. Sélectionnez le programme de sponsoring et la révision comme payeur des frais.
3. Obtenez un devis, puis signez en tant qu’utilisateur.
4. Soumettez la transaction par la route de l’espace de données privé.

Le compte utilisateur n’a pas besoin d’un solde en XOR. Le coffre du programme doit conserver assez de XOR au-dessus de `reserve_floor` pour couvrir les frais.

## Modèle 2 : les utilisateurs paient avec un jeton local {#pattern-2-users-pay-a-local-token}

Utilisez ce modèle lorsque les utilisateurs ne doivent pas détenir de XOR, mais que l’espace de données veut tout de même des frais d’application internes, une dépense de crédits ou un jeton de quota.

Dans ce modèle, le jeton local est un paiement propre à l’application. Ce n’est pas l’actif des frais de réseau. Le sponsor paie toujours les frais de réseau en XOR.

Par exemple, utilisez un jeton local dans l’espace de données privé :

```text
usage#billing.team
```

Approvisionnez les utilisateurs en `usage#billing.team` lors de l’intégration, du renouvellement de l’abonnement ou de l’attribution d’un quota. Rendez ensuite la transaction de l’utilisateur atomique :

1. transférer les jetons locaux de l’utilisateur au sponsor
2. effectuer l’opération d’application demandée
3. sélectionner le programme de sponsoring afin que le sponsor paie les XOR

Un test de fumée minimal avec la CLI se limite au transfert du jeton local, sponsorisé en XOR :

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

Dans une application réelle, ne soumettez pas le paiement en jeton local comme une transaction séparée dont le succès n’est pas garanti. Construisez une seule transaction signée qui contient à la fois le paiement et l’instruction métier, ou exposez un point d’entrée de contrat qui prélève le jeton local avant d’appliquer l’opération métier.

Conservez la politique de conversion dans votre application ou votre contrat :

- quelle opération coûte combien d’unités du jeton local
- comment les entrées de jetons locaux se traduisent en réapprovisionnements du sponsor en XOR
- ce qui se passe lorsque le solde de l’utilisateur est trop bas
- ce qui se passe lorsque le coffre ou le budget du programme est épuisé

Chaque instruction de la transaction doit correspondre à une règle d’autorisation de la révision du programme, y compris le transfert de jetons.

## Déboguer les transactions sponsorisées qui échouent {#debug-failed-sponsored-transactions}

Un rejet indique un code stable, si une nouvelle tentative peut aider, la hauteur du registre, ainsi que le programme et la révision :

| Code | À vérifier |
| --- | --- |
| `program_not_found`, `revision_not_found` | L’ID du programme ou le numéro de révision dans la requête. |
| `program_not_active`, `revision_not_active` | Le programme est préparé, en pause ou en cours de fermeture, ou une autre révision est active. |
| `beneficiary_not_eligible` | L’utilisateur n’est pas inscrit et la route n’a pas de programme par défaut correspondant. |
| `operation_not_allowed`, `operation_denied` | Aucune règle d’autorisation ne correspond à une instruction, ou une règle d’interdiction y correspond. |
| `fee_asset_not_covered` | La révision n’a pas de budget pour la monnaie des frais. |
| `program_transaction_limit_exceeded` | Les frais dépassent `per_transaction`. |
| `program_block_budget_exhausted` | Attendez le bloc suivant. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Attendez l’époque suivante ou activez une révision avec une limite plus élevée. |
| `vault_insufficient` | Approvisionnez le programme. Le solde doit rester au-dessus de `reserve_floor`. |
| `invalid_gas_limit`, `signed_limit_exceeded` | Limite de gas et plafonds signés, comparés à un nouveau devis. |
| `invalid_program_configuration` | L’espace de données gère sa propre racine de registre, ou l’enregistrement du programme n’est pas valide. |

Conservez l'empreinte de la transaction initiale et les détails du rejet des frais lorsque vous examinez une soumission ambiguë. Confirmez son état avant de construire une transaction de remplacement.

Lorsque vous déboguez le modèle 2, vérifiez aussi les XOR disponibles du sponsor, qui servent à réapprovisionner le coffre, et le solde de jetons de l’utilisateur :

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## Exploiter le sponsor {#operate-the-sponsor}

Traitez le sponsor comme un compte de trésorerie :

- utiliser des clés de sponsor distinctes pour le réseau de test, la préproduction et le réseau principal
- déclencher une alerte avant que le solde du coffre n’atteigne `reserve_floor`
- fixer des limites adaptées au trafic mesuré, avec un `per_beneficiary_epoch` bas
- limiter le débit des écritures sponsorisées dans votre application ou votre passerelle
- désinscrire les utilisateurs lorsqu’ils quittent l’espace de données
- rapprocher les hashs de transaction des utilisateurs, les paiements en jetons locaux et le reçu de frais contenu dans chaque résultat de transaction

Arrêtez un utilisateur avec `UnenrollFeeSponsorBeneficiary`. Arrêtez tout le programme avec `PauseFeeSponsorProgram` :

| Instruction | Effet |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Refuse tout nouveau sponsoring. Le coffre peut faire l’objet de retraits |
| `BeginCloseFeeSponsorProgram` | Commence la fermeture d’un programme en pause |
| `WithdrawFeeSponsorProgram` | Envoie le solde du coffre au compte de versement d’un programme en pause ou en cours de fermeture |
| `CloseFeeSponsorProgram` | Ferme définitivement le programme. Son nom ne peut plus être réutilisé |

Le SDK Python fournit un constructeur pour chacune, comme `Instruction.pause_fee_sponsor_program`.

## Pages connexes {#related-pages}

- [Se connecter aux espaces de données SORA Nexus](/fr/get-started/sora-nexus-dataspaces.md)
- [Exploiter Iroha 3 avec la CLI](/fr/get-started/operate-iroha-via-cli.md)
- [Actifs](/fr/blockchain/assets.md)
- [Permissions](/fr/blockchain/permissions.md)
- [Jetons de permission](/fr/reference/permissions.md)
- [Politique de frais, cycle de vie des programmes et protocole de devis](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [Instructions typées des programmes sponsors](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
