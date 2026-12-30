---
translation_locale: fr
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Multisignature pondérée {#weighted-multisig}

## Résultat {#outcome}

Créez un compte que plusieurs personnes contrôlent ensemble. Vous enregistrerez un compte multisignature pondéré à trois membres sur un réseau local, proposerez une modification de métadonnées, l’approuverez avec un poids suffisant pour atteindre le quorum et vérifierez le résultat dans l’état du compte multisignature.

## Prérequis {#prerequisites}

- Un réseau local généré avec [Lancer Iroha](/fr/get-started/launch-iroha.md), son `./localnet/client.toml` et les binaires `iroha` et `kagami`.
- `jq` et `openssl`.

Créez un client par membre. Chaque membre qui propose ou approuve paie sa propre transaction ; approvisionnez donc A et C. Le transfert enregistre aussi chaque compte :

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

## Étapes {#steps}

### 1. Enregistrer une politique pondérée {#_1-register-a-weighted-policy}

Une politique énumère les clés publiques des membres, le poids de chacun et un quorum. Le signataire C a un poids de 2 ; A et B ont chacun un poids de 1. Un quorum de 3 exige donc C et soit A, soit B.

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

L’ID de compte est dérivé de la politique ; les mêmes clés, les mêmes poids et le même quorum donnent donc toujours le même compte. Il n’existe pas de clé privée du contrôleur : le compte multisignature n’agit que par des propositions approuvées. Les membres qui n’ont pas de compte en reçoivent un. `--transaction-ttl` limite la durée pendant laquelle une proposition peut recueillir des approbations ; la valeur par défaut est d’une heure.

### 2. Construire une instruction sans la soumettre {#_2-build-one-instruction-without-submitting-it}

L’option globale `--emit-instructions` affiche un tableau d’instructions sur la sortie standard. Elle ne soumet pas de transaction et ne dépense donc aucuns frais. La valeur doit être du [JSON canonique](/fr/blockchain/metadata.md#json-input-for-the-cli) ; la commande n’envoie donc pas de saut de ligne après elle.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. Proposer en tant que signataire A {#_3-propose-as-signer-a}

L’auteur de la proposition apporte automatiquement son propre poids. Le nonce identifie cette proposition : conservez-le, et utilisez la même valeur si vous devez réessayer.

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

Une approbation indique les deux valeurs : `proposal_id` sélectionne la proposition, et `instructions_hash` engage son contenu exact. La sortie texte est nécessaire ici, car le reçu JSON ne les contient pas.

Listez la proposition en attente et vérifiez son contenu avant de l’approuver :

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. Approuver en tant que signataire C {#_4-approve-as-signer-c}

Le poids 1 de A et le poids 2 de C atteignent le quorum de 3 et exécutent l’instruction proposée en tant que compte multisignature.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Faire la même chose en Rust {#_5-do-the-same-from-rust}

Ici, `registrar`, `signer_a_client` et `signer_c_client` sont des valeurs `iroha::blocking::Client`, et `key_a`, `key_b` et `key_c` sont les valeurs `PublicKey` des membres :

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

`nonce_bytes` est un `[u8; 32]` aléatoire non nul. L’enregistrement rejette un ID de compte qui ne correspond pas à la politique.

### 6. Faire la même chose en JavaScript {#_6-do-the-same-from-javascript}

Cet exemple utilise la connexion du [tutoriel JavaScript](/fr/guide/tutorials/javascript.md#connect). `keysA`, `keysB` et `keysC` sont les paires de clés des trois membres, et `registrarKeys` appartient à un compte approvisionné. Dans une application réelle, chaque membre signe sur son propre appareil :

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

Le SDK n’a pas encore de fonction pour construire une approbation ; l’exemple écrit donc cette instruction directement.

### 7. Calculer l’adresse en Python {#_7-calculate-the-address-in-python}

Le SDK Python calcule l’adresse d’un compte multisignature à partir de sa politique. Utilisez-le pour vérifier une adresse avant d’y envoyer de l’argent. Le SDK ne peut ni enregistrer une politique, ni proposer, ni approuver. Pour ces étapes, appelez depuis votre programme les commandes CLI ci-dessus.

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

Le résultat doit être identique à `$MULTISIG_ACCOUNT`. Chaque membre doit donc connaître les clés, les poids et le quorum. Une seule valeur différente donne un compte différent.

## Vérifier {#verify}

Lisez l’état obtenu et confirmez que la proposition n’est plus en attente :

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

La valeur de métadonnées doit être `"approved"`, la proposition doit être absente de la liste, et la politique examinée doit indiquer un seuil de `3` et un poids total de `4`.

## Dépannage {#troubleshooting}

- `not qualified to propose multisig` ou `not qualified to approve multisig` signifie que la clé du client n’appartient pas à un membre de la politique.
- `custom instructions require an executor upgrade` peut signifier que le nœud n’a pas pu lire une instruction multisignature créée par votre programme. Le journal du nœud indique la raison, par exemple l’absence de `transaction_ttl_ms`.
- `multisig occurrence already reserved` signifie qu’une proposition avec ce nonce a atteint le registre. Recherchez-la avant d’en créer une autre avec un nouveau nonce.
- Une approbation finale peut être rejetée lorsque le compte multisignature n’a pas la permission d’exécuter les instructions proposées. Accordez l’autorité au compte multisignature, et pas seulement à ses signataires individuels, puis laissez un signataire restant réessayer.
- L’absence d’une proposition en attente peut signifier que le quorum était déjà atteint, que le TTL a expiré ou que le mauvais compte a été sélectionné. Interrogez l’état obtenu avant de faire une nouvelle proposition.
- Les approbations en double n’ajoutent pas de poids. Chaque signataire enregistré apporte son poids configuré une seule fois au maximum.
- Pour retirer une proposition, exécutez `ledger multisig cancel` avec son ID, son hash et un nouveau nonce. L’annulation est elle-même une proposition et exige le même quorum.

## Sources et documentation connexe {#source-and-related-docs}

- [Tests d’intégration de la multisignature au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Modèle de données de la multisignature au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Implémentation de la multisignature dans la CLI au commit épinglé](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Transactions](/fr/blockchain/transactions.md)
- [Permissions et rôles](./permissions-and-roles.md)
