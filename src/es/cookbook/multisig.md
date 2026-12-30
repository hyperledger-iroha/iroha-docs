---
translation_locale: es
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Multifirma ponderada {#weighted-multisig}

## Resultado {#outcome}

Crea una cuenta que varias personas controlen en conjunto. Registrarás en una red local una cuenta multifirma ponderada de tres miembros, propondrás un cambio de metadatos, lo aprobarás con el peso suficiente para alcanzar el quórum y verificarás el resultado en el estado de la cuenta multifirma.

## Requisitos previos {#prerequisites}

- Una red local generada de [Iniciar Iroha](/es/get-started/launch-iroha.md), con `./localnet/client.toml`, y los binarios `iroha` y `kagami`.
- `jq` y `openssl`.

Crea un cliente por miembro. Cada miembro que propone o aprueba paga su propia transacción, así que añade fondos a A y C. La transferencia también registra cada cuenta:

```bash
CONFIG=./localnet/client.toml
SIGNERS=./localnet/signers

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir "$SIGNERS" --names signer-a,signer-b,signer-c

member_key() { awk -F'"' '/^public_key/ {print $2}' "$SIGNERS/$1.toml"; }
KEY_A="$(member_key signer-a)"
KEY_B="$(member_key signer-b)"
KEY_C="$(member_key signer-c)"

FUNDER="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")")"
for KEY in "$KEY_A" "$KEY_C"; do
  iroha --config "$CONFIG" --fee-payer authority \
    ledger asset transfer --definition-alias xor#universal \
    --account "$FUNDER" \
    --to "$(iroha tools address convert --network-prefix 753 "$KEY")" \
    --quantity 100
done
```

## Pasos {#steps}

### 1. Registrar una política ponderada {#_1-register-a-weighted-policy}

Una política enumera las claves públicas de los miembros, un peso para cada una y un quórum. El firmante C tiene peso 2; A y B tienen peso 1 cada uno. Por tanto, un quórum de 3 requiere a C más A o B.

```bash
iroha --config "$CONFIG" --output-format text --fee-payer authority \
  ledger multisig register \
  --signatories "$KEY_A" "$KEY_B" "$KEY_C" \
  --weights 1 1 2 \
  --quorum 3 \
  --transaction-ttl 1h |
  tee multisig-register.txt

MULTISIG_ACCOUNT="$(sed -n 's/^multisig account id: //p' multisig-register.txt)"
test -n "$MULTISIG_ACCOUNT"
```

El ID de cuenta se deriva de la política, por lo que las mismas claves, los mismos pesos y el mismo quórum siempre dan la misma cuenta. No existe una clave privada controladora: la autoridad multifirma procede solo de las propuestas aprobadas. Los miembros que no tienen una cuenta reciben una. `--transaction-ttl` limita cuánto tiempo puede reunir aprobaciones una propuesta; el valor predeterminado es una hora.

### 2. Construir una instrucción sin enviarla {#_2-build-one-instruction-without-submitting-it}

La opción global `--emit-instructions` escribe un array de instrucciones en la salida estándar. No envía una transacción y, por tanto, no gasta ninguna comisión. El valor debe ser [JSON canónico](/es/blockchain/metadata.md#json-input-for-the-cli), por lo que el comando no envía un salto de línea detrás de él.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. Proponer como firmante A {#_3-propose-as-signer-a}

Quien propone aporta automáticamente su propio peso. El nonce identifica esta propuesta: consérvalo y usa el mismo valor si tienes que reintentar.

```bash
NONCE="$(openssl rand -hex 32)"

iroha --config "$SIGNERS/signer-a.toml" \
  --output-format text \
  --fee-payer authority \
  ledger multisig propose \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-nonce "$NONCE" \
  < multisig-instructions.json |
  tee multisig-propose.txt

PROPOSAL_ID="$(sed -n 's/^proposal_id: //p' multisig-propose.txt)"
INSTRUCTIONS_HASH="$(sed -n 's/^instructions_hash: //p' multisig-propose.txt)"
test -n "$PROPOSAL_ID" && test -n "$INSTRUCTIONS_HASH"
```

Una aprobación indica ambos valores: `proposal_id` selecciona la propuesta e `instructions_hash` fija criptográficamente su contenido exacto. Aquí se necesita la salida de texto porque el recibo JSON no los incluye.

Muestra la propuesta pendiente y comprueba su contenido antes de aprobarla:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. Aprobar como firmante C {#_4-approve-as-signer-c}

El peso 1 de A más el peso 2 de C alcanza el quórum de 3 y ejecuta la instrucción propuesta como la cuenta multifirma.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Hacer lo mismo desde Rust {#_5-do-the-same-from-rust}

Aquí `registrar`, `signer_a_client` y `signer_c_client` son valores `iroha::blocking::Client`, y `key_a`, `key_b` y `key_c` son los valores `PublicKey` de los miembros:

```rust
use std::num::NonZeroU64;
use iroha::{
    data_model::{
        account::{MultisigMember, MultisigPolicy},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::isi::multisig::{
        MultisigApprove, MultisigProposalId, MultisigProposalNonce, MultisigPropose,
        MultisigRegister, MultisigSpec,
    },
};

let fee = FeePaymentIntent::authority(Vec::new(), None);
let policy = MultisigPolicy::new(
    3,
    vec![
        MultisigMember::new(key_a, 1)?,
        MultisigMember::new(key_b, 1)?,
        MultisigMember::new(key_c, 2)?,
    ],
)?;
let multisig_account = AccountId::new_multisig(policy.clone());
let spec = MultisigSpec::new(policy, NonZeroU64::new(3_600_000).unwrap());
registrar.submit::<InstructionBox>(
    MultisigRegister::with_account(
        multisig_account.clone(),
        None,
        spec,
    )
    .into(),
    fee.clone(),
)?;

let instructions = vec![SetKeyValue::account(
    multisig_account.clone(),
    "cookbook_quorum".parse()?,
    Json::from("approved"),
)
.into()];
let instructions_hash = HashOf::new(&instructions);
let nonce = MultisigProposalNonce::new(nonce_bytes)?;
let proposal_id = MultisigProposalId::derive(
    signer_a_client.client().network_id(),
    &multisig_account,
    &nonce,
);
signer_a_client.submit::<InstructionBox>(
    MultisigPropose::new(multisig_account.clone(), nonce, instructions, None).into(),
    fee.clone(),
)?;
signer_c_client.submit::<InstructionBox>(
    MultisigApprove::new(multisig_account, proposal_id, instructions_hash).into(),
    fee,
)?;
```

`nonce_bytes` es un `[u8; 32]` aleatorio distinto de cero. El registro rechaza un ID de cuenta que no coincida con la política.

### 6. Hacer lo mismo desde JavaScript {#_6-do-the-same-from-javascript}

Este ejemplo usa la conexión del [tutorial de JavaScript](/es/guide/tutorials/javascript.md#connect). `keysA`, `keysB` y `keysC` son los pares de claves de los tres miembros, y `registrarKeys` pertenece a una cuenta con fondos. En una aplicación real, cada miembro firma en su propio dispositivo:

```js
import { randomBytes } from "node:crypto";
import {
  AccountAddress,
  MultisigSpecBuilder,
  buildProposeMultisigInstruction,
  buildRegisterMultisigInstruction,
  buildSetAccountKeyValueInstruction,
  noritoEncodeInstruction,
  publicKeyMultihash,
  quoteAndSignTransaction,
} from "@iroha/iroha-js";

const accountOf = ({ publicKey, algorithm }) =>
  AccountAddress.fromAccount({ publicKey, algorithm }).toI105(chainDiscriminant);
const memberKey = (keys) =>
  publicKeyMultihash(keys.publicKey, { algorithm: keys.algorithm });

async function submit(keys, instruction) {
  const authority = accountOf(keys);
  const signed = await quoteAndSignTransaction(
    torii,
    {
      networkId,
      authority,
      instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
      privateKey: keys.privateKey,
      privateKeyAlgorithm: keys.algorithm,
    },
    { canonicalAuth: { accountId: authority, privateKey: keys.privateKey } },
  );
  return torii.submitTransactionAndWait(signed.signedTransaction);
}

// The API returns a hash as plain hex. An instruction needs `hash:<HEX>#<CRC-16>`.
function hashLiteral(hex) {
  const body = hex.toUpperCase();
  let crc = 0xffff;
  for (const byte of Buffer.from(`hash:${body}`)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
  }
  return `hash:${body}#${crc.toString(16).toUpperCase().padStart(4, "0")}`;
}

// 1. Register the policy: C and one other member must agree.
const spec = new MultisigSpecBuilder()
  .setThreshold(3)
  .setTransactionTtlMs(3_600_000)
  .addMember(memberKey(keysA), 1)
  .addMember(memberKey(keysB), 1)
  .addMember(memberKey(keysC), 2)
  .build();
const multisigAccountId = spec.accountAddress().toI105(chainDiscriminant);
await submit(
  registrarKeys,
  buildRegisterMultisigInstruction({ accountId: multisigAccountId, spec }),
);

// 2. A proposes. Store the nonce first, so that a retry uses the same one.
const proposalNonce = randomBytes(32).toString("hex");
const change = buildSetAccountKeyValueInstruction({
  accountId: multisigAccountId,
  key: "cookbook_quorum",
  value: "approved",
});
await submit(
  keysA,
  // In TypeScript, add `as any` to these options: the SDK types lack `proposalNonce`
  // and do not accept encoded instructions.
  buildProposeMultisigInstruction({
    accountId: multisigAccountId,
    spec,
    proposalNonce,
    // The node needs this value. It can be at most the limit of the policy.
    transactionTtlMs: 3_600_000,
    // The node reads a proposed instruction only in its encoded form.
    instructions: [
      noritoEncodeInstruction(change, chainDiscriminant).toString("base64"),
    ],
  }),
);

// 3. C reads the proposal, checks its instructions, and approves it.
const { proposals } = await torii.queryMultisigProposals(
  // Without the status, the answer also contains finished proposals.
  { multisigAccountId, status: ["COLLECTING_SIGNATURES"] },
  { canonicalAuth: { accountId: accountOf(keysC), privateKey: keysC.privateKey } },
);
const [proposal] = proposals;
console.log(JSON.stringify(proposal, null, 2));

await submit(keysC, {
  Custom: {
    payload: {
      Approve: {
        account: multisigAccountId,
        proposal_id: proposal.proposal_id,
        instructions_hash: hashLiteral(proposal.instructions_hash),
      },
    },
  },
});
```

El SDK todavía no tiene una función para construir una aprobación, así que el ejemplo escribe esta instrucción directamente.

### 7. Calcular la dirección en Python {#_7-calculate-the-address-in-python}

El SDK de Python calcula la dirección de una cuenta multifirma a partir de su política. Úsalo para comprobar una dirección antes de enviarle dinero. El SDK no puede registrar una política, proponer ni aprobar. Para estos pasos, llama desde tu programa a los comandos de la CLI anteriores.

```bash
export KEY_A KEY_B KEY_C
```

```python
import os

from iroha_python import AccountAddress, CurveId, MultisigMember


def member(variable: str, weight: int) -> MultisigMember:
    # `client-configs` creates Ed25519 keys. The first 3 bytes are the type and the length.
    public_key = bytes.fromhex(os.environ[variable])[3:]
    return MultisigMember(CurveId.ED25519, public_key, weight)


address = AccountAddress.from_multisig_policy(
    threshold=3,
    members=[member("KEY_A", 1), member("KEY_B", 1), member("KEY_C", 2)],
)
print(address.to_i105(753))
```

El resultado debe ser igual a `$MULTISIG_ACCOUNT`. Por tanto, todos los miembros deben conocer las claves, los pesos y el quórum. Un solo valor distinto da una cuenta distinta.

## Verificar {#verify}

Lee el estado resultante y confirma que la propuesta no está pendiente:

```bash
iroha --config "$CONFIG" account meta get \
  --id "$MULTISIG_ACCOUNT" \
  --key cookbook_quorum

iroha --config "$SIGNERS/signer-a.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"

iroha --config "$CONFIG" ledger multisig inspect \
  --account "$MULTISIG_ACCOUNT" \
  --json |
  jq '{threshold, total_weight, weights: [.members[].weight]}'
```

El valor de los metadatos debe ser `"approved"`, la propuesta no debe aparecer en la lista y la política examinada debe mostrar el umbral `3` y el peso total `4`.

## Solución de problemas {#troubleshooting}

- `not qualified to propose multisig` o `not qualified to approve multisig` significa que la clave del cliente no es miembro de la política.
- `custom instructions require an executor upgrade` puede significar que el nodo no pudo leer una instrucción multifirma creada por tu programa. El registro del nodo muestra el motivo, por ejemplo, que falta `transaction_ttl_ms`.
- `multisig occurrence already reserved` significa que una propuesta con este nonce llegó al libro mayor. Búscala antes de crear otra con un nonce nuevo.
- La última aprobación puede rechazarse cuando la cuenta multifirma no tiene permiso para ejecutar las instrucciones propuestas. Concede la autoridad a la cuenta multifirma, no solo a sus firmantes individuales, y después haz que un firmante restante lo reintente.
- Si falta una propuesta pendiente, puede ser que ya se haya alcanzado el quórum, que haya vencido el TTL o que se haya seleccionado una cuenta equivocada. Consulta el estado resultante antes de volver a proponer.
- Las aprobaciones duplicadas no suman peso. Cada firmante registrado aporta su peso configurado una sola vez como máximo.
- Para retirar una propuesta, ejecuta `ledger multisig cancel` con su ID, su hash y un nonce nuevo. La cancelación es a su vez una propuesta y necesita el mismo quórum.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Pruebas de integración de multifirma en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Modelo de datos de multifirma en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Implementación de multifirma en la CLI en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Transacciones](/es/blockchain/transactions.md)
- [Permisos y roles](./permissions-and-roles.md)
