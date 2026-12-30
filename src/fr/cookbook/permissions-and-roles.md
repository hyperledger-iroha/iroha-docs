---
translation_locale: fr
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Permissions et rôles {#permissions-and-roles}

## Résultat {#outcome}

Permettez à un second compte de mettre à jour les métadonnées de votre compte, et rien d’autre. Vous accorderez directement une permission à portée limitée, prouverez l’écriture déléguée, puis révoquerez cette permission. Vous placerez ensuite la même permission dans un rôle réutilisable.

## Prérequis {#prerequisites}

- Un réseau local généré avec [Lancer Iroha](/fr/get-started/launch-iroha.md), son `./localnet/client.toml` et les binaires `iroha` et `kagami`.
- `jq`.
- Pour les étapes sur les rôles, un signataire qui détient `CanManageRoles`. La genèse accorde cette permission ; un réseau local généré ne comprend pas cet octroi. Voir [Configuration de la genèse](/fr/guide/configure/genesis.md).

Le compte que vous partagez est le compte client du réseau. Créez le délégué et envoyez-lui des XOR pour les frais. Le transfert enregistre aussi le compte :

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## Étapes {#steps}

### 1. Accorder une permission limitée à un seul compte {#_1-grant-a-permission-scoped-to-one-account}

Les jetons de permission sont des objets JSON typés. Gardez le compte dans `payload` sous forme d’ID I105 ; un alias n’est pas valide dans ce champ strict.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Un compte contrôle ses propres métadonnées ; il peut donc donner cette permission à un autre compte sans aucun administrateur.

### 2. Utiliser la permission déléguée {#_2-exercise-the-delegated-permission}

Utilisez le signataire et le solde de frais du délégué pour l’écriture. Les valeurs JSON sont lues sur l’entrée standard.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Placer la permission dans un rôle {#_3-put-the-permission-in-a-role}

Un rôle est un ensemble nommé de permissions. Utilisez-en un lorsque plusieurs comptes ont besoin du même accès. Le signataire doit avoir `CanManageRoles`. `ledger role register` crée un rôle vide et l’attribue au signataire ; les commandes suivantes ajoutent la permission et attribuent le rôle au délégué :

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Le même modèle est disponible pour les clients Rust. Ici, `client` est un `iroha::blocking::Client` qui signe en tant que `registrar_account`, lequel devient le propriétaire initial du rôle, comme dans la procédure avec la CLI. Les trois variables de compte sont des valeurs `AccountId` déjà analysées :

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. Révoquer l’accès {#_4-revoke-the-access}

Les permissions et les rôles n’expirent pas. Révoquez-les lorsque l’accès n’est plus nécessaire :

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Ignorez la seconde commande si vous n’avez pas créé le rôle.

## Vérifier {#verify}

Après l’étape 2, lisez la permission et la valeur exacte écrite par le délégué :

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

La liste des permissions doit contenir `CanModifyAccountMetadata` limitée à `TARGET_ACCOUNT`, et la lecture des métadonnées doit renvoyer `"delegated"`.

Après l’étape 3, lisez les deux côtés de l’attribution :

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

Après l’étape 4, répétez l’écriture de l’étape 2. Le réseau doit la rejeter.

## Dépannage {#troubleshooting}

- `Can't register role` signifie que le signataire n’a pas `CanManageRoles`. Ne remplacez pas la permission à portée limitée par une permission plus large ; demandez l’octroi à l’opérateur du réseau.
- Une erreur qui mentionne une permission au moment où vous l’accordez signifie que le signataire ne contrôle pas l’objet de sa charge utile. Seul le compte cible, ou un compte qui détient déjà la permission, peut la transmettre.
- Une erreur d’analyse de la charge utile signifie généralement que `account` a été placé à côté de `payload`, qu’un alias a été fourni au lieu d’un ID I105 ou que la valeur JSON a été mise deux fois entre guillemets.
- Un rejet lié aux frais concerne le signataire qui soumet cette étape. Approvisionnez séparément le gestionnaire et le délégué.
- La lecture des rôles ou des permissions d’un autre compte exige `CanReadAccountData` pour ce compte ou `CanReadAllLedgerData`.
- Pour nettoyer, exécutez `account role revoke`, puis `ledger role permission revoke`, et enfin `ledger role unregister` ; chacune est une écriture séparée et doit inclure `--fee-payer authority`.

## Sources et documentation connexe {#source-and-related-docs}

- [Tests d’intégration des rôles au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Tests d’intégration des permissions au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Modèle de données des permissions intégrées au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Permissions et rôles](/fr/blockchain/permissions.md)
- [Référence des jetons de permission](/fr/reference/permissions.md)
- [Métadonnées](./metadata.md)
