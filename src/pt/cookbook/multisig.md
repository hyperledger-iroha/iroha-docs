---
translation_locale: pt
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Multisig ponderada {#weighted-multisig}

## Resultado {#outcome}

Crie uma conta que várias pessoas controlam em conjunto. Você registrará uma conta multisig ponderada de três membros em uma rede local, proporá uma alteração de metadados, a aprovará com peso suficiente para atingir o quórum e verificará o resultado no estado da conta multisig.

## Pré-requisitos {#prerequisites}

- Uma rede local gerada em [Iniciar o Iroha](/pt/get-started/launch-iroha.md), com `./localnet/client.toml`, e os binários `iroha` e `kagami`.
- `jq` e `openssl`.

Crie um cliente por membro. Cada membro que propõe ou aprova paga a própria transação; portanto, adicione fundos a A e C. A transferência também registra cada conta:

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

## Passos {#steps}

### 1. Registrar uma política ponderada {#_1-register-a-weighted-policy}

Uma política lista as chaves públicas dos membros, um peso para cada uma e um quórum. O signatário C tem peso 2; A e B têm peso 1 cada. Portanto, um quórum de 3 exige C mais A ou B.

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

O ID da conta é derivado da política; portanto, as mesmas chaves, os mesmos pesos e o mesmo quórum sempre resultam na mesma conta. Não existe uma chave privada controladora: a autoridade multisig vem somente de propostas aprovadas. Os membros que não têm uma conta recebem uma. `--transaction-ttl` limita por quanto tempo uma proposta pode reunir aprovações; o padrão é uma hora.

### 2. Montar uma instrução sem enviá-la {#_2-build-one-instruction-without-submitting-it}

A opção global `--emit-instructions` exibe um array de instruções na saída padrão. Ela não envia uma transação e, portanto, não gasta nenhuma taxa. O valor deve ser [JSON canônico](/pt/blockchain/metadata.md#json-input-for-the-cli); por isso, o comando não envia uma quebra de linha depois dele.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. Propor como signatário A {#_3-propose-as-signer-a}

Quem propõe contribui automaticamente com o próprio peso. O nonce identifica esta proposta: guarde-o e use o mesmo valor se precisar tentar novamente.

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

Uma aprovação indica os dois valores: `proposal_id` seleciona a proposta, e `instructions_hash` se vincula criptograficamente ao conteúdo exato dela. A saída em texto é necessária aqui porque o recibo JSON não os inclui.

Liste a proposta pendente e verifique o conteúdo dela antes de aprová-la:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. Aprovar como signatário C {#_4-approve-as-signer-c}

O peso 1 de A mais o peso 2 de C atingem o quórum 3 e executam a instrução proposta como a conta multisig.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Fazer o mesmo em Rust {#_5-do-the-same-from-rust}

Aqui, `registrar`, `signer_a_client` e `signer_c_client` são valores `iroha::blocking::Client`, e `key_a`, `key_b` e `key_c` são os valores `PublicKey` dos membros:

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

`nonce_bytes` é um `[u8; 32]` aleatório diferente de zero. O registro rejeita um ID de conta que não corresponda à política.

### 6. Fazer o mesmo em JavaScript {#_6-do-the-same-from-javascript}

Este exemplo usa a conexão do [tutorial de JavaScript](/pt/guide/tutorials/javascript.md#connect). `keysA`, `keysB` e `keysC` são os pares de chaves dos três membros, e `registrarKeys` pertence a uma conta com fundos. Em uma aplicação real, cada membro assina no próprio dispositivo:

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

O SDK ainda não tem uma função para montar uma aprovação, portanto o exemplo escreve essa instrução diretamente.

### 7. Calcular o endereço em Python {#_7-calculate-the-address-in-python}

O SDK para Python calcula o endereço de uma conta multisig a partir da política dela. Use-o para verificar um endereço antes de enviar dinheiro a ele. O SDK não pode registrar uma política, propor nem aprovar. Para essas etapas, chame a partir do seu programa os comandos da CLI mostrados acima.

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

O resultado deve ser igual a `$MULTISIG_ACCOUNT`. Portanto, todos os membros devem conhecer as chaves, os pesos e o quórum. Um único valor diferente resulta em uma conta diferente.

## Verificar {#verify}

Leia o estado resultante e confirme que a proposta não está pendente:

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

O valor dos metadados deve ser `"approved"`, a proposta deve estar ausente da lista e a política inspecionada deve mostrar o limiar `3` e o peso total `4`.

## Solução de problemas {#troubleshooting}

- `not qualified to propose multisig` ou `not qualified to approve multisig` significa que a chave do cliente não é membro da política.
- `custom instructions require an executor upgrade` pode significar que o nó não conseguiu ler uma instrução multisig criada pelo seu programa. O log do nó mostra o motivo, por exemplo, a falta de `transaction_ttl_ms`.
- `multisig occurrence already reserved` significa que uma proposta com este nonce chegou ao livro-razão. Procure-a antes de criar outra com um novo nonce.
- Uma aprovação final pode ser rejeitada quando a conta multisig não tem permissão para executar as instruções propostas. Conceda autoridade à conta multisig, não apenas aos signatários individuais dela, e deixe que um signatário restante tente novamente.
- Se uma proposta pendente não aparecer, o quórum pode já ter sido atingido, o TTL pode ter expirado ou a conta errada pode ter sido selecionada. Consulte o estado resultante antes de propor novamente.
- Aprovações duplicadas não acrescentam peso. Cada signatário registrado contribui com o peso configurado no máximo uma vez.
- Para retirar uma proposta, execute `ledger multisig cancel` com o ID e o hash dela e um novo nonce. O cancelamento é, ele próprio, uma proposta e precisa do mesmo quórum.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Testes de integração multisig no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Modelo de dados multisig no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Implementação multisig da CLI no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Transações](/pt/blockchain/transactions.md)
- [Permissões e papéis](./permissions-and-roles.md)
