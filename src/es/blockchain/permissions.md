---
translation_locale: es
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Permisos {#permissions}

Las cuentas necesitan tokens de permiso para diversas acciones en una blockchain, por ejemplo para acuñar o quemar activos.

Una blockchain pública y una privada se diferencian en los permisos que se conceden a los usuarios. En una blockchain pública, la mayoría de las cuentas tiene el mismo conjunto de permisos. En una blockchain privada, se supone que la mayoría de las cuentas no puede hacer nada fuera de las atribuciones que tiene concedidas, salvo que se le conceda explícitamente el permiso correspondiente.

Tener permiso para hacer algo significa que la cuenta tiene el `Permission` correspondiente. Los permisos se pueden conceder directamente o mediante un [`Role`](#permission-groups-roles), que agrupa un conjunto de permisos. Los permisos se conceden con la instrucción `Grant`. Los permisos y los roles no vencen; retíralos con la instrucción `Revoke`.

## Tokens de permiso {#permission-tokens}

Los tokens de permiso son objetos tipados que define el ejecutor activo. Algunos tokens son globales, como `CanManagePeers`, y otros se limitan a un objeto concreto del libro mayor, como una cuenta, un activo, una definición de activo, un dominio, un NFT, un rol o un disparador.

Un token tiene un `name` y un `payload`. La carga útil contiene los parámetros. Estos son algunos ejemplos de cargas útiles que usan varios tokens de permiso:

- Un token que concede permiso para modificar los metadatos de una cuenta concreta incluye un campo `account`:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- Un token que concede permiso para transferir activos de una definición de activo concreta incluye un campo `asset_definition`:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- Un token global como `CanManagePeers` no tiene campos, así que su carga útil es `null`:

  ```json
  null
  ```

Cada token se aplica solo al objeto exacto que indica. Un token para una definición de activo no cubre otra definición.

### Tokens de permiso preconfigurados {#pre-configured-permission-tokens}

Encontrarás la lista de tokens de permiso preconfigurados en el capítulo de [referencia](/es/reference/permissions).

### Quién puede conceder un permiso {#who-can-grant-a-permission}

Puedes conceder un permiso en dos casos:

- Eres propietario del objeto que indica el token. Por ejemplo, el propietario de una definición de activo puede permitir que otra cuenta acuñe ese activo, y el propietario de una cuenta puede permitir que otra cuenta cambie sus metadatos.
- Ya tienes el mismo token. La mayoría de los tokens se pueden transmitir de esta manera.

Algunos tokens son más estrictos. El consentimiento para una liquidación, por ejemplo, solo puede proceder del propietario del saldo. Los tokens más poderosos, como `CanManagePeers`, `CanManageRoles` y `CanUpgradeExecutor`, solo se pueden conceder en el bloque génesis. La [referencia](/es/reference/permissions.md#who-can-grant-a-token) enumera estas excepciones.

El propietario de la definición puede autorizar al responsable de nóminas a emitir para un solo destinatario. Compruebe que se rechaza a un segundo destinatario y revise si los roles otorgan permisos más amplios. Si hasta el propietario necesita aprobación, la política del ejecutor debe cubrir todas las vías de emisión.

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

## Grupos de permisos (roles) {#permission-groups-roles}

Un conjunto de permisos se llama **rol**. Igual que los tokens de permiso, los roles se conceden con la instrucción `Grant` y se revocan con la instrucción `Revoke`.

Antes de conceder un rol a una cuenta, hay que registrar el rol.

Los roles son útiles cuando varias cuentas deben recibir el mismo conjunto de permisos. Registra el rol una vez, concede permisos al rol y después concede o revoca el rol a cada cuenta.

Estas reglas se aplican a los roles:

| Acción | Qué necesita el firmante |
| --- | --- |
| Registrar un rol | `CanManageRoles` y el derecho a conceder todos los permisos del rol |
| Dar de baja un rol | `CanManageRoles` |
| Conceder o revocar un rol | El propio rol y el derecho a conceder todos los permisos que contiene |
| Añadir o quitar un permiso de un rol | El propio rol y el derecho a conceder ese permiso |

### Registrar un nuevo rol {#register-a-new-role}

Registremos un rol nuevo que, cuando se conceda, permitirá a otra cuenta acceder a los [metadatos](/es/blockchain/metadata.md) de la cuenta de Mouse. Mouse tiene `CanManageRoles` y firma la instrucción. El segundo argumento de `Role::new` es la primera cuenta que recibe el rol:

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

### Conceder un rol {#grant-a-role}

Una vez registrado el rol, Mouse puede concedérselo a Alice:

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

En ambos ejemplos, `client` es un `Client` del SDK de Rust configurado con la cuenta de Mouse. La [guía de Rust](/es/guide/tutorials/rust.md) muestra cómo crear uno.

## Validadores de permisos {#permission-validators}

Los permisos existen para que solo las cuentas con el token de permiso necesario puedan realizar una acción protegida. El ejecutor predeterminado comprueba los permisos antes de ejecutar una instrucción o una consulta.

Los tokens predeterminados se agrupan por área del libro mayor:

- gestión de nodos
- dominios y cuentas
- activos, NFT y depósitos en garantía
- disparadores
- roles y permisos
- ejecutor/tiempo de ejecución, pruebas, puentes y módulos SORA Nexus

La lista exacta de tokens, extraída del código fuente, está en la [referencia de tokens de permiso](/es/reference/permissions.md).

### Validadores del entorno de ejecución {#runtime-validators}

El ejecutor activo aplica las comprobaciones de permisos. El ejecutor predeterminado proporciona los validadores de permisos y las definiciones de tokens integrados, y una red puede cambiar la política si actualiza el ejecutor que usa.

El ejecutor permite una operación o la deniega con un motivo. Si se deniega una instrucción de una transacción, se rechaza toda la transacción y no se aplica ninguno de sus cambios.

El ejecutor predeterminado admite solo las instrucciones que conoce. La [referencia de instrucciones](/es/reference/instructions.md#availability) muestra qué instrucciones necesitan otro ejecutor.

[Ejecutor y política de permisos](/es/blockchain/executor.md) explica cuándo basta con una concesión, cuándo necesitas un ejecutor nuevo y cómo revisar el cambio.

## Consultas admitidas {#supported-queries}

Los tokens de permiso y los roles se pueden consultar.

Consultas de roles:

- [`FindRoles`](/es/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/es/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/es/reference/queries.md#accounts-and-permissions)

Consultas de tokens de permiso:

- [`FindPermissionsByAccountId`](/es/reference/queries.md#accounts-and-permissions)
