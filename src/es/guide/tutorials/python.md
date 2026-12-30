---
translation_locale: es
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Ejecutar la transferencia](/es/guide/tutorials/index.md#run-the-transfer)

`iroha-python` es el SDK de Python. Úsalo para leer el estado del libro mayor, construir y firmar transacciones, esperar la finalidad y recibir eventos en tiempo real. Necesita Python 3.10 o posterior. Compílalo desde la misma revisión del código fuente que el nodo, para que ambos usen el mismo formato de transmisión.

El [inicio rápido](#quickstart) se ejecuta en una red local. Los ejemplos posteriores usan la red pública Taira en `https://taira.sora.org`. Una ruta puede ser de solo lectura y aun así exigir una firma canónica de cuenta o una firma de operador para la red exacta; esos ejemplos se indican por separado. Los ejemplos que modifican el estado son plantillas de transacción y requieren una autoridad real de Taira, una clave privada, una intención de pago de comisión tipada, suficiente XOR de la red de pruebas y la autenticación que exija la ruta de destino antes de poder enviarse.

Usa los ejemplos en este orden:

| Etapa | ¿Se ejecuta en la red pública Taira? | Qué necesitas |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Llamadas de lectura anónimas | Sí | Wheels del SDK instalados y acceso a la red |
| Lecturas autenticadas por cuenta u operador | Solo con tu propia identidad admitida | `NetworkId` exacto de Taira y la clave de cuenta u operador correspondiente |
| Firma local y constructores de instrucciones | Sin llamadas a la red hasta `submit()` | Extensión nativa y tu material de claves |
| Transacciones y llamadas a servicios que modifican el estado | Solo con tu propia cuenta con fondos | Cuenta autoridad, clave privada, `NetworkId` exacto de Taira, intención de comisión tipada, saldo del activo de comisión y tokens de ruta |
| Códecs de tramas de Connect, criptografía y utilidades de GPU | Solo en local | Extensión nativa; las utilidades de GPU también necesitan un backend compatible con CUDA |

## Instalar {#install}

Compila ambos wheels desde la raíz del repositorio de Iroha, en la revisión que ejecuta tu nodo. Para el wheel nativo necesitas la cadena de herramientas de Rust fijada:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

La transmisión por WebSockets también necesita el paquete `websocket-client`, que instala el extra `ws`. Comprueba que las exportaciones nativas se cargan:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Los constructores de cuentas, los analizadores exactos de I105, los constructores de instrucciones, la firma, la criptografía, las utilidades nativas de SoraFS, las utilidades de GPU y los códecs de tramas de Connect requieren el wheel nativo. La validación de cuentas acepta todos los algoritmos de clave de esta versión y las políticas multifirma ponderadas completas; rechaza los espacios en blanco alrededor y las claves con formato incorrecto. Si falta la validación nativa, se produce un fallo explícito. El paquete independiente `iroha-torii-client` puede hacer solicitudes HTTP anónimas sin el wheel nativo, pero sus operaciones con cuentas sí lo necesitan.

## Inicio rápido {#quickstart}

Este programa usa las variables de [Preparar una red local](/es/guide/tutorials/index.md#prepare-a-local-network).

### Conectarse {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` es el número que los ID de cuenta llevan como prefijo de dirección. Es 753 en una red local generada y 369 en Taira.

### Leer {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Enviar y confirmar {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` requiere HTTPS. En esta red local con HTTP, `charge_limits` limita la comisión a 1 XOR. Use `draft.sign` con la clave privada Ed25519 para firmar ese límite.

`submit_transaction_envelope_and_wait` devuelve el control cuando la transacción está en `Applied`. Guarda el hash antes de enviar. Si la conexión se interrumpe o se agota el tiempo de espera, vuelve a leer el estado en lugar de enviar una transacción nueva:

```python
print(client.get_transaction_status(tx_hash))
```

### Recibir eventos en tiempo real {#stream-events}

::: warning
El flujo es solo en vivo. No envía los eventos anteriores a su apertura, así que ábrelo en otro hilo antes de enviar.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Gestionar errores {#handle-errors}

| Excepción | Significado |
| --- | --- |
| `ToriiError` | Torii rechazó la solicitud. Lee `status`, `code`, `message` y `reject_code`. |
| `ToriiQueryError`, `ListQueryError` | La consulta de la colección no es válida. |
| `TransactionStatusError` | La transacción se rechazó o venció. Lee `hash_hex` y `status`. |
| `SseStreamError` | El flujo de eventos terminó con un error. Lee `code` y `dropped_messages`. |

Un error que se lanza después de enviar una transacción firmada tiene el atributo `signed_transaction_hash_hex`. Úsalo para consultar el resultado.

## Configuración compartida {#shared-setup}

Usa esta configuración para las plantillas que modifican el estado. Antes de enviar, sustituye cada marcador por una autoridad de Taira, una clave privada, un token y los ID de activo y de cuenta de tu despliegue.

`authority` es la cuenta que firma la transacción, y `private_key` debe corresponder a ella. Los ejemplos derivan el ID de cuenta de la clave. Las transacciones se vinculan al `NetworkId` exacto de Taira derivado del génesis; el UUID de la cadena es una etiqueta de despliegue, no una identidad de transacción. Las comisiones usan una intención de pago tipada y una cotización exacta en vivo, con independencia de los metadatos de la aplicación. Los marcadores de posición siguientes no son válidos a propósito, para que no se envíen por accidente.

Un reinicio de Taira cambia el ID de red. Compara tu valor con el que informa la red y con el anuncio del operador:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

Las llamadas `Instruction.*` solo construyen cargas útiles de instrucciones. En `submit()` es donde el SDK obtiene la cotización de la comisión en vivo, firma la carga útil exacta cotizada, la envía a Torii y espera un estado.

## Comisiones y gas {#fees-and-gas}

Las transacciones de escritura necesitan un `FeePaymentIntent` tipado y saldo suficiente del activo de comisión. En Taira, el faucet público proporciona XOR de la red de pruebas. El SDK de Python envía a Torii la carga útil fija sin firmar para obtener una cotización exacta de la comisión, valida que la cotización no haya sustituido al pagador ni la carga útil, y firma la intención cotizada. No pongas la selección de la comisión en los metadatos de la transacción.

La función auxiliar `submit()` anterior parte de una intención pagada por la autoridad cuyos límites de cobro están vacíos a propósito. `quote_and_sign()` los rellena con la cotización en vivo antes de firmar:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

Antes de enviar escrituras, asegúrate de que la cuenta autoridad tenga suficiente cantidad del activo de comisión. El ID del activo es específico de cada red; este es XOR en Taira:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Comprueba que la cotización en vivo cobra `FEE_ASSET_DEFINITION`; la transacción no selecciona ese activo mediante metadatos.

Los metadatos de la aplicación son opcionales y no tienen ningún significado para las comisiones:

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

Si omites la intención de comisión, aceptas una cotización en un activo inesperado, alteras la carga útil después de cotizarla o firmas con una cuenta sin fondos, la transacción no debe enviarse.

## Lecturas anónimas en Taira {#anonymous-taira-reads}

Estas llamadas usan rutas de Taira cuyo límite en el catálogo admite lecturas anónimas:

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

Una página solo tiene `total` cuando la solicitud define `include_total=True`.

`/v1/time/status` y todas las instantáneas de operador en `/v1/sumeragi/*` requieren una firma de operador para la red exacta aunque no modifiquen el estado. Usa `request_json("GET", "/status")` para la carga útil anónima del estado del nodo, y la configuración de operador que aparece más abajo para los diagnósticos del consenso o del reloj local del nodo. El estado de la sesión de Connect es una ruta de protocolo aparte y requiere el token de administración de esa sesión.

## Constructores de instrucciones {#instruction-builders}

El SDK ofrece constructores tipados para las familias de instrucciones más habituales. Otras instrucciones se pueden [importar](#json-escape-hatch) desde la CLI u otro SDK. Los fragmentos siguientes son plantillas de transacciones que modifican el libro mayor. No se han enviado a la red de pruebas pública Taira, porque para eso hace falta una cuenta firmante.

Usa preferentemente las utilidades tipadas cuando existan: normalizan los valores de Python y fallan pronto si la estructura no es válida. Usa `Instruction.from_json` solo cuando necesites una variante de instrucción que no tenga una utilidad de Python.

| Familia de instrucciones | Interfaz de Python |
| --- | --- |
| Registrar | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` está reservado para las herramientas de génesis e inicialización |
| Anular el registro | `unregister_trigger` |
| Acuñar y quemar | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Transferir | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Metadatos y controles | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Permisos | `grant_account_permission`, `revoke_account_permission` |
| Ciclo de vida de un RWA | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Extensiones de repo y liquidación | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Bloqueos nativos de activos | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, además de las utilidades de cliente `*_and_wait` |
| Depósito en garantía condicional | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, además de las utilidades de cliente `*_and_wait` |
| Llamadas a contratos | `TransactionDraft.add_contract_call` |
| Roles, registro de NFT, parámetros y otras variantes | `Instruction.from_json` con una instrucción codificada |

Para los pagos condicionales con depósito en garantía, consulta [Depósito en garantía nativo de activos](/es/blockchain/escrow.md#python-asset-locks). Python tiene utilidades para los bloqueos genéricos de activos y el depósito en garantía condicional, pero no para el depósito en garantía de mercado.

### Configurar dominios y después registrar cuentas y activos {#set-up-domains-then-register-accounts-and-assets}

La creación ordinaria de dominios pasa por el planificador declarativo de alias, de modo que el arrendamiento de SNS, las capacidades del propietario, la protección de la cotización y el estado del dominio se comprueban juntos. Crea una intención `AliasSetupPlanRequestV1` sin secretos con tu SDK o tu servicio de incorporación, y después usa `iroha app alias setup plan` e `iroha app alias setup apply`. El ejecutor predeterminado rechaza `Instruction.register_domain` después del génesis.

Cuando se confirme el plan de configuración del dominio, registra los objetos que pertenecen al dominio. En una red compartida como Taira, usa un dominio y un espacio de nombres de cuentas que tengas asignados.

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

La autoridad de la transacción es propietaria de la definición nueva. `balance_scope_policy` es `Global` o `DataspaceRestricted`. `mintable` acepta los valores `Infinitely`, `Once`, `Not` o `Limited(n)` que admite el modelo de datos. Omite `scale` para un activo numérico sin restricciones.

### Acuñar, quemar y transferir activos {#mint-burn-and-transfer-assets}

Estas llamadas usan un ID de activo existente. Registra primero la definición de activo y después construye el ID de activo concreto para la cuenta propietaria del activo: `<definition-id>#<account-id>`, seguido de `#dataspace:<id>` para un saldo restringido a un solo espacio de datos.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Transferir la propiedad {#transfer-ownership}

Las transferencias de propiedad cambian quién controla el dominio, la definición de activo o el NFT. Usa el propietario actual como autoridad de la transacción.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Establecer y eliminar metadatos {#set-and-remove-metadata}

Los valores de los metadatos deben poder serializarse como JSON. Cuando usas `TransactionDraft`, la autoridad de `TransactionConfig` pasa a ser la cuenta de destino predeterminada.

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

La función auxiliar de alto nivel del borrador se dirige de forma predeterminada a la autoridad de la transacción:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### Activos del mundo real {#real-world-assets}

El ejecutor predeterminado rechaza las instrucciones de RWA, por lo que estos ejemplos necesitan una red cuyo ejecutor las admita. Consulta [Activos del mundo real](/es/blockchain/rwas.md).

Las utilidades de RWA usan cargas útiles que pueden serializarse como JSON para los metadatos específicos del activo, la procedencia y la política del controlador. `register_rwa` no acepta `id` ni `owner`: el entorno de ejecución genera el `RwaId`, y la autoridad de la transacción se convierte en el propietario inicial.

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

Cuando se confirme la transacción de registro, usa `FindRwas`, `/v1/rwas`, un evento de RWA o el conjunto de rutas del explorador para descubrir el ID generado:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

Las operaciones posteriores usan el ID `hash$domain` generado:

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

Las transferencias completas pueden cambiar `owned_by` en el lote existente. Las transferencias parciales y las fusiones crean lotes hijos generados.

### Disparadores {#triggers}

Usa las utilidades de registro de disparadores cuando el ejecutable sea otra secuencia de instrucciones:

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` solo ejecuta un disparador por llamada. El libro mayor la rechaza para los disparadores de tiempo y de preconfirmación. Python no tiene ninguna utilidad que registre un disparador por llamada, así que regístralo con la CLI como se muestra en la [receta de disparadores](/es/cookbook/triggers.md).

Torii no tiene ninguna ruta que enumere los disparadores registrados. Un operador de nodo puede leer el historial de ejecuciones completadas con un [cliente de operador](#governance-runtime-and-admin-surfaces):

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` es `Success` o `Failure`. Usa la CLI o el SDK de Rust para consultar los disparadores registrados.

### Instrucciones de recompra y liquidación {#repo-and-settlement-instructions}

Las utilidades de recompra y de liquidación bilateral añaden variantes de instrucciones específicas del dominio sin necesidad de crear a mano cargas útiles Norito:

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Un ID de liquidación es `<reference>$<account>`, donde la cuenta es una de las que debita la liquidación. Antes del envío, cada una de las demás cuentas que se debitan debe conceder a la autoridad un permiso `CanExecuteSettlement` para las condiciones exactas.

### Alternativa con JSON {#json-escape-hatch}

Cuando no haya una utilidad de Python disponible, construye la instrucción con otra herramienta e impórtala. `Instruction.from_json` acepta la forma codificada que la CLI muestra con `--emit-instructions`: una cadena JSON que contiene el Base64 de la instrucción codificada. No acepta un objeto JSON escrito a mano para `Grant`, `Register` o `SetParameter`.

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` acepta la misma instrucción codificada en forma de bytes. Importa instrucciones solo de una herramienta en la que confíes: la forma codificada no muestra lo que hace.

Mantén la vía del borrador tipado en el límite de la transacción: conserva el `NetworkId` exacto, la intención de pago de la comisión y el invariante de cotizar antes de firmar. El uso directo de `TransactionBuilder` requiere los mismos valores y, además, la validación explícita de una cotización en vivo, así que no es un atajo para el código de la aplicación.

En el caso de instrucciones generadas u opacas, haz una conversión de ida y vuelta por JSON antes de guardar los datos de prueba:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Flujos de trabajo de transacciones {#transaction-workflows}

Usa `TransactionDraft` en aplicaciones que construyan varias instrucciones antes de firmar. Un borrador permite mantener en un solo lugar los ajustes de la transacción, como `ttl_ms`, `nonce` y los metadatos, y después firmar una sola vez:

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

Exporta un manifiesto determinista para revisarlo, auditarlo o entregarlo a una billetera:

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

Adjunta una prueba de privacidad del carril antes de firmar cuando el carril de destino la requiera:

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## Consultas {#queries}

Las colecciones devuelven dataclasses en lugar de diccionarios JSON sin procesar. Todas tienen los mismos métodos:

| Método | Resultado |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | una página, con `items` y `next_cursor` |
| `iter(...)` | todas las filas que coinciden, página a página |
| `rows(select=, aggregate=, ...)` | una página de objetos JSON con campos seleccionados o agregados |
| `count(filter)` | el número de filas que coinciden |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

El cliente tiene las colecciones `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` y `contract_events`. Las colecciones de historial, como `transactions`, tienen un orden fijo de más reciente a más antiguo y rechazan `sort` e `include_total`.

Usa las utilidades genéricas de solicitud cuando un endpoint de Torii no tenga un envoltorio tipado:

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

Cada cuenta tiene sus propias colecciones. Pasa un ID de cuenta I105 canónico:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` enumera las cuentas que tienen un activo.

## Eventos {#events}

`stream_events` devuelve un registro tipado para cada evento, como `TransactionEvent`, `BlockEvent` o `ProofVerifiedEvent`. Los demás tipos llegan como `GenericEvent`. Pasa `with_metadata=True` cuando necesites el nombre del evento SSE, el ID, la sugerencia de reintento y la carga útil sin procesar. El flujo canónico `/v1/events/sse` es solo en vivo: no emite ID de reproducción ni conserva un registro de reproducción, por lo que estas utilidades no ofrecen ningún argumento de cursor ni de reanudación. Una reconexión inicia una suscripción nueva y puede dejar un hueco; usa `/v1/blocks/stream` desde una altura conocida cuando necesites el historial completo del libro mayor.

Un filtro puede usar los campos `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` y `proof_envelope_hash`. No hay ningún filtro para los eventos de disparador. Estos ejemplos esperan eventos en vivo, así que ejecútalos con un nodo en el que el flujo esté habilitado y activo.

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## Claves y direcciones {#keys-and-addresses}

El SDK expone utilidades de firma local para todos los algoritmos de firma compilados en la extensión nativa. Estas utilidades no llaman a Taira, pero sí requieren la extensión nativa:

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`, `derive_keypair_from_seed()` y `AccountAddress.from_account()` usan ML-DSA-65 (`ml-dsa`) salvo que indiques otro algoritmo. `draft.quote_and_sign()` y `draft.sign()` solo aceptan claves Ed25519.

Usa `supported_crypto_algorithms()` para ver qué admite tu wheel. Las utilidades genéricas usan etiquetas canónicas de algoritmo y funcionan con Ed25519, secp256k1, ML-DSA, GOST, BLS y SM2 cuando esos algoritmos están compilados:

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### Criptografía SM china {#chinese-sm-cryptography}

El SDK de Python expone tanto utilidades genéricas de SM2 como utilidades específicas de SM2 para mayor comodidad. Usa el anuncio de capacidades del nodo para elegir el identificador distintivo de SM2 que espera la red de destino:

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` indica si el nodo acepta los algoritmos de la familia SM en su política actual. El mismo anuncio incluye la política de hash de SM y el estado de la aceleración, lo que resulta útil para decidir si conviene habilitar flujos específicos de SM2:

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

Trata la carga útil autenticada de capacidades como la fuente autoritativa sobre el nodo desplegado. No envíes una transacción firmada con SM2 a menos que `crypto.sm.enabled` sea verdadero y la política de firma anunciada la admita.

### Claves GOST y poscuánticas {#gost-and-post-quantum-keys}

Usa la API criptográfica genérica para los conjuntos de parámetros de GOST R 34.10-2012 y las firmas poscuánticas ML-DSA (`ml-dsa`). El mismo objeto de par de claves se encarga de la firma, la verificación y la exportación multihash:

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

Condiciona los flujos de GOST y poscuánticos al anuncio de capacidades autenticado y tipado del nodo:

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

Si un nodo no anuncia el algoritmo que necesitas, usa la clave solo para procesos locales o sin conexión. No envíes a ese nodo transacciones firmadas con ese algoritmo.

## Crear un cliente a partir de la configuración {#config-aware-client-creation}

Usa `resolve_torii_client_config` cuando tu aplicación lea los ajustes del nodo de un archivo pero siga necesitando valores que los sustituyan según el entorno o la prueba:

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## Suscripciones {#subscriptions}

Las lecturas de suscripciones y los constructores de borradores se heredan del cliente compartido de Torii que usa `iroha_python.ToriiClient`. Cada modificación se admite con una firma canónica de cuenta vinculada al cuerpo y devuelve un borrador sin firmar. Torii nunca acepta una clave privada y no envía el borrador por ti.

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

En un borrador de plan o de uso, entrega la carga útil exacta y el mensaje que se debe firmar a la billetera local de la cuenta correspondiente, verifica allí la operación solicitada, ensambla la transacción firmada y envíala por el flujo normal de procesamiento de transacciones. El SDK de Python valida que el mensaje que se firma es el hash canónico de la carga útil devuelta, pero la billetera sigue siendo responsable de decodificar y aprobar la transacción antes de firmarla. El SDK de Python no tiene ninguna utilidad que añada a una transacción las `tx_instructions` de los demás borradores.

## Connect {#connect-1}

Construye y analiza las URI de Connect en local. Una identidad de Connect vincula el SID al `NetworkId` exacto, la clave pública de la aplicación y el nonce:

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

Registra esa vista previa exacta solo cuando el nodo de destino exponga Connect. La creación de una sesión devuelve cuatro tokens de portador específicos de cada rol. La ruta de estado por sesión requiere el token de administración; el estado agregado es una ruta de operador.

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

La billetera responde con una trama `ConnectControlApprove` que lleva un texto cifrado ML-KEM-768. Verifica primero la firma de la billetera. Después, recupera las claves de sesión con la clave privada de la vista previa y cifra los mensajes con una sesión con estado:

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## Interfaces de gobernanza, entorno de ejecución y administración {#governance-runtime-and-admin-surfaces}

Las lecturas de gobernanza se autentican con una cuenta. Con la autoridad y el par de claves de [Configuración compartida](#shared-setup), vincula cada llamada auxiliar al `NetworkId` exacto de Taira derivado del génesis:

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

Crea un cliente independiente para las lecturas de operador. Carga en tiempo de ejecución la clave de operador incluida en la lista de permitidos y vincúlala al `NetworkId` exacto de Taira; los tokens de portador y `x-api-token` no sustituyen esta firma:

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

Una red cambia su tiempo de ejecución mediante conjuntos de cambios que programa el Parlamento de SORA. El cliente firma estas solicitudes de operador con su `OperatorSigningContext`. Las llamadas de listado y de versión devuelven informes. Las llamadas de propuesta, cancelación y atestación solo preparan instrucciones: firme y envíe las `tx_instructions` devueltas en una transacción independiente.

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

La firma del operador no concede ningún permiso en la cadena. La cuenta que envía una propuesta necesita `CanProposeRuntimeChangeSet`. El nodo solo atesta una selección sucesora que su versión ejecuta, y solo mientras su clave pertenezca a un miembro del comité. No hay ninguna llamada de activación: la propia red activa un conjunto de cambios aprobado. Para conocer el plazo de aviso, los avales y las reglas de activación, consulta [Etapas de un conjunto de cambios](/es/blockchain/governance.md#stages-of-a-change-set).

## Estado, consenso y telemetría de la red {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## Funciones auxiliares para SoraFS, UAID y Kaigi {#sorafs-uaid-and-kaigi-helpers}

Estas funciones auxiliares están disponibles cuando el nodo de destino expone los puntos de acceso correspondientes de SORA Nexus. Considere las listas vacías una respuesta válida: la red pública Taira puede tener la ruta habilitada sin datos para el manifiesto de ejemplo o el UAID.

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Funciones auxiliares para Norito RPC y GPU {#norito-rpc-and-gpu-helpers}

Usa `NoritoRpcClient` cuando ya tengas bytes Norito y necesites llamar a un endpoint binario de Torii. El ejemplo requiere un sobre firmado de una plantilla de transacción anterior:

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

Las utilidades de CUDA devuelven `None` cuando el backend no está disponible, de modo que las aplicaciones pueden recurrir a las implementaciones escalares:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Cobertura actual {#current-coverage}

El SDK de Python incluye utilidades para:

- flujos de envío, estado, consulta y administración de Torii
- constructores de instrucciones tipados para las ISI habituales y las extensiones específicas de un dominio
- flujos de trabajo con borradores de transacciones, manifiestos, firma y sobres de transacciones firmadas
- flujos de eventos en vivo y filtros tipados; los flujos de bloques confirmados proporcionan el historial completo
- lecturas de suscripciones y borradores de suscripción sin firmar
- constructores de llamadas de Kaigi privadas y tipadas; consulta [Kaigi](/es/guide/tutorials/kaigi.md)
- direcciones de cuenta, utilidades de firma para todos los algoritmos, conversiones multihash de ida y vuelta, SM2, GOST, ML-DSA, BLS y manejo de claves confidenciales
- URI, sesiones, tramas, utilidades de cifrado y administración del registro de Connect
- envoltorios de los endpoints de gobernanza, actualización del entorno de ejecución, Sumeragi, administración del nodo, SoraFS, UAID y Kaigi cuando el nodo expone esas funciones

No tiene billetera de efectivo sin conexión de Kagemusha, ni constructores de depósito en garantía de mercado, ni ninguna utilidad que cotice y firme con una clave que no sea Ed25519.

## Referencias del repositorio original {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Esos archivos son la fuente de verdad de la interfaz de Python en la revisión fijada del espacio de trabajo.
