---
translation_locale: fr
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Permissions {#permissions}

Les comptes ont besoin de jetons de permission pour diverses actions sur une blockchain, par exemple pour émettre ou détruire des actifs.

Les permissions accordées aux utilisateurs diffèrent entre une blockchain publique et une blockchain privée. Dans une blockchain publique, la plupart des comptes ont le même ensemble de permissions. Dans une blockchain privée, la plupart des comptes sont censés ne rien pouvoir faire en dehors de ce qui leur a été confié, sauf si la permission correspondante leur est explicitement accordée.

Avoir la permission de faire quelque chose signifie que le compte possède la `Permission` correspondante. Les permissions peuvent être accordées directement ou au moyen d’un [`Role`](#permission-groups-roles), qui regroupe un ensemble de permissions. Elles sont accordées avec l’instruction `Grant`. Les permissions et les rôles n’expirent pas ; retirez-les avec l’instruction `Revoke`.

## Jetons de permission {#permission-tokens}

Les jetons de permission sont des objets typés définis par l’exécuteur actif. Certains jetons sont globaux, comme `CanManagePeers`, et d’autres sont limités à un objet précis du registre, comme un compte, un actif, une définition d’actif, un domaine, un NFT, un rôle ou un déclencheur.

Un jeton a un `name` et un `payload`. Ce dernier champ contient les paramètres. Voici quelques exemples de charges utiles utilisées pour différents jetons de permission :

- Un jeton qui accorde la permission de modifier les métadonnées d’un compte précis porte un champ `account` :

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- Un jeton qui accorde la permission de transférer les actifs d’une définition d’actif précise porte un champ `asset_definition` :

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- Un jeton global tel que `CanManagePeers` n’a aucun champ ; sa charge utile est donc `null` :

  ```json
  null
  ```

Chaque jeton ne s’applique qu’à l’objet exact qu’il désigne. Un jeton portant sur une définition d’actif ne couvre pas une autre définition.

### Jetons de permission préconfigurés {#pre-configured-permission-tokens}

La liste des jetons de permission préconfigurés se trouve dans le chapitre [Référence](/fr/reference/permissions).

### Qui peut accorder une permission {#who-can-grant-a-permission}

Vous pouvez accorder une permission dans deux cas :

- Vous possédez l’objet que le jeton désigne. Par exemple, le propriétaire d’une définition d’actif peut autoriser un autre compte à émettre cet actif, et le propriétaire d’un compte peut autoriser un autre compte à modifier ses métadonnées.
- Vous détenez déjà le même jeton. La plupart des jetons peuvent être transmis de cette façon.

Certains jetons sont plus stricts. Un consentement à un règlement, par exemple, ne peut venir que du propriétaire du solde. Les jetons les plus puissants, comme `CanManagePeers`, `CanManageRoles` et `CanUpgradeExecutor`, ne peuvent être accordés que dans le bloc de genèse. La [référence](/fr/reference/permissions.md#who-can-grant-a-token) énumère ces exceptions.

Le propriétaire de la définition peut autoriser le service de paie à émettre pour un seul destinataire. Vérifiez le rejet d’un deuxième destinataire et recherchez les droits plus étendus accordés par les rôles. Si même le propriétaire doit obtenir une approbation, la politique de l’exécuteur doit couvrir toutes les voies d’émission.

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## Groupes de permissions (rôles) {#permission-groups-roles}

Un ensemble de permissions s’appelle un **rôle**. Comme les jetons de permission, les rôles s’accordent avec l’instruction `Grant` et se révoquent avec l’instruction `Revoke`.

Un rôle doit être enregistré avant d’être accordé à un compte.

Les rôles sont utiles lorsque plusieurs comptes doivent recevoir le même ensemble de permissions. Enregistrez le rôle une seule fois, accordez-lui des permissions, puis accordez ou révoquez le rôle pour chaque compte.

Les règles suivantes s’appliquent aux rôles :

| Action | Ce dont le signataire a besoin |
| --- | --- |
| Enregistrer un rôle | `CanManageRoles`, et le droit d’accorder chaque permission du rôle |
| Désenregistrer un rôle | `CanManageRoles` |
| Accorder ou révoquer un rôle | Le rôle lui-même, et le droit d’accorder chacune de ses permissions |
| Ajouter une permission à un rôle ou la retirer | Le rôle lui-même, et le droit d’accorder cette permission |

### Enregistrer un nouveau rôle {#register-a-new-role}

Enregistrons un nouveau rôle qui, une fois accordé, donnera à un autre compte l’accès aux [métadonnées](/fr/blockchain/metadata.md) du compte de Mouse. Mouse détient `CanManageRoles` et signe l’instruction. Le deuxième argument de `Role::new` est le premier compte à recevoir le rôle :

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### Accorder un rôle {#grant-a-role}

Une fois le rôle enregistré, Mouse peut l’accorder à Alice :

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

Dans les deux exemples, `client` est un `Client` du SDK Rust configuré avec le compte de Mouse. Le [guide Rust](/fr/guide/tutorials/rust.md) montre comment en créer un.

## Validateurs de permissions {#permission-validators}

Les permissions garantissent que seuls les comptes dotés du jeton de permission requis peuvent effectuer une action protégée. L’exécuteur par défaut vérifie les permissions avant d’exécuter une instruction ou une requête.

Les jetons par défaut sont regroupés par domaine fonctionnel du registre :

- gestion des pairs
- domaines et comptes
- actifs, NFT et séquestres
- déclencheurs
- rôles et permissions
- exécuteur et environnement d’exécution, preuves, passerelles et modules SORA Nexus

La liste exacte des jetons, établie à partir du code source, se trouve dans la [référence des jetons de permission](/fr/reference/permissions.md).

### Validateurs de l’environnement d’exécution {#runtime-validators}

L’exécuteur actif applique les contrôles de permission. L’exécuteur par défaut fournit les validateurs de permission et les définitions de jetons intégrés, et un réseau peut changer de politique en mettant à niveau l’exécuteur qu’il utilise.

L’exécuteur autorise une opération ou la refuse en indiquant une raison. Si une instruction d’une transaction est refusée, toute la transaction est rejetée et aucune de ses modifications ne s’applique.

L’exécuteur par défaut n’admet que les instructions qu’il connaît. La [référence des instructions](/fr/reference/instructions.md#availability) indique celles qui nécessitent un autre exécuteur.

[Exécuteur et politique de permissions](/fr/blockchain/executor.md) explique quand un octroi suffit, quand il vous faut un nouvel exécuteur et comment examiner la modification.

## Requêtes prises en charge {#supported-queries}

Les jetons de permission et les rôles peuvent être interrogés.

Requêtes sur les rôles :

- [`FindRoles`](/fr/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/fr/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/fr/reference/queries.md#accounts-and-permissions)

Requêtes sur les jetons de permission :

- [`FindPermissionsByAccountId`](/fr/reference/queries.md#accounts-and-permissions)
