---
translation_locale: es
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Permisos y roles {#permissions-and-roles}

## Resultado {#outcome}

Permite que una segunda cuenta actualice los metadatos de tu cuenta y nada más. Concederás directamente un permiso de alcance limitado, comprobarás la escritura delegada y lo revocarás. Después incluirás el mismo permiso en un rol reutilizable.

## Requisitos previos {#prerequisites}

- Una red local generada de [Iniciar Iroha](/es/get-started/launch-iroha.md), con `./localnet/client.toml`, y los binarios `iroha` y `kagami`.
- `jq`.
- Para los pasos del rol, un firmante que tenga `CanManageRoles`. El génesis concede este permiso; una red local generada no incluye esa concesión. Consulta [Configuración del génesis](/es/guide/configure/genesis.md).

La cuenta que compartes es la cuenta de cliente de la red. Crea la cuenta delegada y envíale algo de XOR para las comisiones. La transferencia también registra la cuenta:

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

## Pasos {#steps}

### 1. Conceder un permiso limitado a una cuenta {#_1-grant-a-permission-scoped-to-one-account}

Los tokens de permiso son objetos JSON tipados. Mantén la cuenta dentro de `payload` como un ID I105; un alias no es válido en este campo estricto.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Una cuenta controla sus propios metadatos, por lo que puede dar este permiso a otra cuenta sin ningún administrador.

### 2. Usar el permiso delegado {#_2-exercise-the-delegated-permission}

Usa el firmante y el saldo para comisiones de la cuenta delegada en la escritura. Los valores JSON se leen de la entrada estándar.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Incluir el permiso en un rol {#_3-put-the-permission-in-a-role}

Un rol es un conjunto de permisos con nombre. Usa uno cuando varias cuentas necesiten el mismo acceso. El firmante necesita `CanManageRoles`. `ledger role register` crea un rol vacío y lo asigna al firmante; los comandos siguientes añaden el permiso y asignan el rol a la cuenta delegada:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

El mismo modelo está disponible para los clientes de Rust. Aquí `client` es un `iroha::blocking::Client` que firma como `registrar_account`, que se convierte en el propietario inicial del rol igual que en el proceso con la CLI. Las tres variables de cuenta son valores `AccountId` ya analizados:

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

### 4. Revocar el acceso {#_4-revoke-the-access}

Los permisos y los roles no vencen. Revócalos cuando ya no se necesite el acceso:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Omite el segundo comando si no creaste el rol.

## Verificar {#verify}

Después del paso 2, lee el permiso y el valor exacto que escribió la cuenta delegada:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

La lista de permisos debe contener `CanModifyAccountMetadata` limitado a `TARGET_ACCOUNT`, y la lectura de metadatos debe devolver `"delegated"`.

Después del paso 3, lee ambos lados de la asignación:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

Después del paso 4, repite la escritura del paso 2. La red debe rechazarla.

## Solución de problemas {#troubleshooting}

- `Can't register role` significa que el firmante no tiene `CanManageRoles`. No sustituyas el permiso limitado por uno más amplio; pide la concesión al operador de la red.
- Un error que nombra un permiso mientras lo concedes significa que el firmante no controla el objeto de su carga útil. Solo la cuenta de destino, o una cuenta que ya tenga el permiso, puede transmitirlo.
- Un error al analizar la carga útil suele significar que `account` se puso al lado de `payload`, que se proporcionó un alias en lugar de un ID I105 o que el valor JSON se entrecomilló dos veces.
- Un rechazo por comisión corresponde al firmante que envía ese paso. Añade fondos por separado al administrador y a la cuenta delegada.
- Leer los roles o permisos de otra cuenta requiere `CanReadAccountData` para esa cuenta o `CanReadAllLedgerData`.
- Para limpiar, ejecute `account role revoke`, luego `ledger role permission revoke` y finalmente `ledger role unregister`; cada uno es una escritura separada y debe incluir `--fee-payer authority`.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Pruebas de integración de roles en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Pruebas de integración de permisos en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Modelo de datos de los permisos integrados en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Permisos y roles](/es/blockchain/permissions.md)
- [Referencia de tokens de permiso](/es/reference/permissions.md)
- [Metadatos](./metadata.md)
