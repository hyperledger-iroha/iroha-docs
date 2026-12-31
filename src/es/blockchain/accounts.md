---
translation_locale: es
translation_source: /blockchain/accounts.md
translation_source_hash: 05ab9cf2fa63de6ce76c3dbfbcb818b80873f8bb83845a47f0a5d7d9ebf2ec88
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Cuentas {#accounts}

Una cuenta es una autoridad que puede firmar transacciones y poseer estado del libro mayor. `AccountId` es canónico y no contiene un dominio: se deriva del controlador de la cuenta y se codifica de forma canónica como [I105](/es/reference/i105.md). El contexto legible de dominio y espacio de datos pertenece a vinculaciones de alias de cuenta independientes.

## Estructura {#structure}

Una `Account` registrada contiene:

- `id`: el `AccountId` canónico
- `metadata`: metadatos arbitrarios de la cuenta
- `label`: un alias estable opcional
- `uaid`: un identificador universal de cuenta opcional que utilizan los flujos de SORA Nexus
- `opaque_ids`: identificadores opacos vinculados al UAID de la cuenta

La carga útil de la transacción que se usa para crear una cuenta es `NewAccount`. Contiene los mismos campos de identidad, metadatos, etiqueta, UAID e ID opaco que usa la cuenta registrada, y un `controller` opcional.

`uaid` complementa al `AccountId` canónico; no lo sustituye. Utilícelo cuando los servicios de SORA Nexus necesiten un identificador estable de usuario u organización entre espacios de datos, un registro que preserve la privacidad o la consulta de capacidades de servicio. El entorno de ejecución mantiene un índice uno a uno entre UAID y cuentas, exige que los identificadores opacos se adjunten mediante un UAID y rechaza los identificadores opacos duplicados o que colisionen. Consulte [FHE y UAID](/es/blockchain/sora-nexus-services.md#fhe-and-uaid) para conocer el flujo de la capa de servicios de SORA Nexus.

## Controladores de cuenta {#account-controllers}

El controlador define cómo autoriza acciones la cuenta. Hay dos tipos:

| Controlador | Cómo firma |
| --- | --- |
| Clave única | Un par de claves firma por la cuenta. La configuración predeterminada del cliente usa Ed25519. |
| Multifirma | Firman varias claves. Cada clave tiene un peso, y una transacción necesita firmas cuyos pesos alcancen un umbral. |

El ID de cuenta es un compromiso con el controlador: un valor de longitud fija que identifica la clave o la política, pero no la revela. La red registra la clave de una cuenta de clave única cuando la cuenta firma por primera vez. Una cuenta multifirma debe declarar su política al registrarse. Consulta [Cuentas multifirma](/es/cookbook/multisig.md).

La configuración del cliente guarda la autoridad firmante por separado de la configuración del nodo:

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

Consulta la [configuración del cliente](/es/guide/configure/client-configuration.md) y la [generación de claves](/es/guide/security/generating-cryptographic-keys.md) para conocer los formatos de clave.

Una cuenta también puede cambiar la forma en que se controla:

- `AddSignatory`, `RemoveSignatory` y `SetAccountQuorum` cambian una política multifirma. Las firma la propia cuenta.
- `SetAccountRecoveryPolicy` designa guardianes para una cuenta que tiene un alias. Si el propietario pierde la clave, un número suficiente de guardianes puede aprobar una nueva. El cambio entra en vigor tras un período de espera, durante el cual la cuenta puede cancelarlo.
- `SetAccountSigningKeyV1` añade una segunda clave que firma solicitudes de la API, pero nunca transacciones. La red debe activar antes esta función.

Consulta la [referencia de instrucciones](/es/reference/instructions.md#accounts-and-aliases).

## Pruébalo en Taira {#try-it-on-taira}

Muestra algunos ID de cuenta canónicos de la red de pruebas pública Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

Para inspeccionar los activos de una cuenta, copia un ID de cuenta de la primera llamada y codifícalo para URL antes de ponerlo en la ruta. Este fragmento de Python lo hace con la primera cuenta de la lista:

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

Estas operaciones son lecturas públicas. Crear o actualizar una cuenta es una transacción firmada y requiere la configuración de Taira con fondos obtenidos del servicio de fondos de prueba descrita en [Desarrollar sobre SORA Nexus con Taira y Minamoto](/es/get-started/sora-nexus-dataspaces.md).

## Registro y permisos {#registration-and-permissions}

Las cuentas se registran y se dan de baja con las instrucciones genéricas [`Register` y `Unregister`](/es/blockchain/instructions.md#un-register). De forma predeterminada, cualquier cuenta registrada puede registrar otra cuenta.

Solo la propia cuenta, o una cuenta que tenga `CanUnregisterAccount` sobre ella, puede darla de baja. Una cuenta no puede pagar la comisión de su propia eliminación, porque la eliminación también se lleva el saldo que paga la comisión. Usa un patrocinador de comisiones, o concede `CanUnregisterAccount` a otra cuenta y deja que esa cuenta envíe la instrucción.

Iroha también puede crear una cuenta cuando esta recibe por primera vez un activo o un NFT. El parámetro de cadena `iroha:default_account_admission_policy` controla este comportamiento:

| Ajuste | Significado | Valor predeterminado |
| --- | --- | --- |
| `mode` | `ImplicitReceive` crea las cuentas la primera vez que reciben algo. `ExplicitOnly` exige el registro. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | Máximo de cuentas que una transacción puede crear de este modo | 16 |
| `max_implicit_creations_per_block` | Máximo de cuentas que un bloque puede crear de este modo | Sin límite |
| `implicit_creation_fee` | Comisión por cada cuenta creada de este modo | Ninguna |
| `min_initial_amounts` | Importe mínimo que debe recibirse la primera vez para cada definición de activo | Ninguno |
| `default_role_on_create` | Rol que recibe la cuenta nueva | Ninguno |

Después del registro, una cuenta puede:

- firmar transacciones
- tener activos y NFT
- poseer dominios, definiciones de activos, disparadores y contratos
- recibir roles y tokens de permiso
- guardar metadatos
- participar en los flujos de alias, cambio de claves, recuperación e identidad de SORA Nexus cuando esas funciones estén habilitadas

## Solución de problemas de identidad {#troubleshooting-identity-issues}

Si una transacción se rechaza de forma inesperada, comprueba que:

- la clave pública del cliente corresponde a la clave privada usada para firmar
- la cuenta existe: se registró o ha recibido un activo
- la autoridad tiene los permisos que exige la instrucción
- los campos de cuenta estrictos usan el ID de cuenta I105 canónico, mientras que los nombres legibles se resuelven mediante una vinculación activa de alias de cuenta

Consulta también:

- [Permisos](/es/blockchain/permissions.md)
- [Metadatos](/es/blockchain/metadata.md)
- [Configuración del cliente](/es/guide/configure/client-configuration.md)
- [Espacios de datos de SORA Nexus](/es/get-started/sora-nexus-dataspaces.md)
