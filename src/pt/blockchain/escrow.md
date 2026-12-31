---
translation_locale: pt
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Escrow nativo de ativos {#native-asset-escrow}

O escrow nativo é um mecanismo de custódia de ativos numéricos gerenciado pelo livro-razão. Em vez de enviar ativos a uma conta pertencente à aplicação e confiar no código da aplicação para proteger essa conta, as ISIs de escrow transferem o valor para uma conta de custódia determinística do protocolo e registram o ciclo de vida do escrow no estado mundial.

Use o escrow nativo para liquidações em mercados, coordenação de pagamentos fora da cadeia no estilo do Aitai, bloqueios por marcos e pagamentos que são liberados quando contas indicadas atestam que as condições foram cumpridas. Todos os registros são estado público do livro-razão.

## Conceitos {#concepts}

| Conceito | Descrição |
| --- | --- |
| `EscrowId` | Identificador escolhido pelo chamador que encapsula um hash. Deve ser único entre todos os escrows e bloqueios da rede. |
| `AssetEscrowRecord` | Registro de um escrow ou bloqueio. Seu tipo é `Marketplace`, `Lock` ou `Conditional`. |
| Conta de custódia | Conta determinística do protocolo, derivada do ID da rede, do ID do escrow e da definição de ativo. Ninguém possui uma chave para ela. |
| Hashes de evidências | Os hashes de evidências podem identificar faturas, decisões, mensagens, manifestos de armazenamento ou outras evidências fora da cadeia. A carga útil da evidência em si não é armazenada no registro do escrow. |

Os registros contêm o vendedor, o comprador opcional, a definição de ativo, o valor total, a conta de custódia, o status do ciclo de vida, o tipo de comportamento, o valor restante, a autoridade de liberação opcional, o carimbo de data e hora de expiração opcional, os hashes de evidências, as condições, os carimbos de data e hora e os detalhes opcionais de resolução.

Os valores de escrow devem ser quantidades numéricas positivas do ativo e corresponder à especificação numérica da definição de ativo. Enquanto um escrow ou bloqueio estiver ativo, transferências genéricas de ativos não podem esvaziar a conta de custódia; os caminhos de saída da custódia são as ISIs de escrow descritas abaixo. O registro de uma definição de ativo não pode ser cancelado enquanto um escrow ativo a usar.

## Escrow de mercado {#marketplace-escrow}

O escrow de mercado coordena a liberação de um ativo na cadeia com um fluxo de trabalho de pagamento ou entrega fora da cadeia.

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | Quem a envia | Efeito |
| --- | --- | --- |
| `OpenAssetEscrow` | Vendedor | Bloqueia o ativo numérico do vendedor na custódia do protocolo e cria um registro de mercado `Open`. |
| `AcceptAssetEscrow` | Comprador | Registra o comprador e muda de `Open` para `Accepted`. O vendedor não pode aceitar o próprio escrow. |
| `MarkEscrowPaymentSent` | Comprador aceito | Muda de `Accepted` para `PaymentSent` depois que o comprador envia o pagamento fora da cadeia. |
| `ReleaseAssetEscrow` | Vendedor | Muda de `PaymentSent` para `Released` e transfere ao comprador o valor total em escrow. |
| `CancelAssetEscrow` | Vendedor | Muda de `Open` ou `Accepted` para `Cancelled` e devolve o valor ao vendedor antes que o pagamento seja marcado. |
| `OpenEscrowDispute` | Vendedor ou comprador aceito | Muda de `Accepted` ou `PaymentSent` para `Disputed` e acrescenta hashes de evidências. |
| `ResolveEscrowDispute` | Conta com `CanResolveEscrowDispute` | Muda de `Disputed` para `Resolved` e divide o valor entre o comprador e o vendedor. |

Os valores da resolução de uma disputa não podem ser negativos, e `buyer_amount + seller_amount` deve ser igual ao valor do escrow. Partes com valor zero são permitidas, mas a divisão completa deve corresponder a todo o saldo bloqueado.

### Exemplo em Rust {#rust-example}

Este exemplo pressupõe que as contas do vendedor e do comprador já existem, que a definição de ativo está registrada como numérica e que o vendedor tem saldo suficiente. Cada conta paga a taxa de sua própria transação. `submit` retorna depois que a transação é definitiva.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

Para ler o resultado, consulte [Consultas e eventos](#queries-and-events).

## Bloqueios genéricos de ativos {#generic-asset-locks}

Os bloqueios de ativos usam o mesmo tipo de registro de custódia, mas não são ofertas entre comprador e vendedor. Eles bloqueiam fundos para uma conta de destino e podem exigir uma autoridade de liberação separada para sacar os fundos.

| ISI | Quem a envia | Efeito |
| --- | --- | --- |
| `OpenAssetLock` | Conta de origem | Bloqueia um valor positivo, registra o destino como o comprador do registro e define o status como `Locked`. |
| `DrawdownAssetLock` | Autoridade de liberação, ou o destino quando nenhuma autoridade de liberação está definida | Transfere ao destino uma parte ou a totalidade da custódia restante. |
| `CancelAssetLock` | Conta que criou o bloqueio | Cancela um bloqueio ativo e devolve o valor restante a essa conta. |
| `ExpireAssetLock` | Qualquer autoridade de transação após o prazo | Expira um bloqueio quando o horário do bloco atinge `expires_at_ms` e devolve o valor restante a quem o criou. Um bloqueio sem `expires_at_ms` não pode expirar. |

`DrawdownAssetLock` e `CancelAssetLock` contêm o valor restante que o signatário espera. Se outra transação tiver alterado o bloqueio antes, os valores divergem e a instrução falha. Portanto, uma nova tentativa não pode pagar duas vezes.

`DrawdownAssetLock` mantém o registro em `Locked` enquanto restar algum valor. Quando o valor restante chega a zero, o status passa a ser `DrawnDown` e o registro é encerrado.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

Para um bloqueio com prazo, passe `Some(expires_at_ms)` ao criá-lo. Depois desse momento, qualquer conta pode enviar `ExpireAssetLock::new(lock_id)`.

## Escrow condicional {#conditional-escrow}

Um escrow condicional bloqueia fundos até que contas indicadas, chamadas de atestadores, confirmem uma lista de condições. Ninguém precisa liberar os fundos manualmente: a última atestação correspondente paga o valor inteiro ao beneficiário.

| ISI | Quem a envia | Efeito |
| --- | --- | --- |
| `OpenConditionalEscrow` | Conta de origem | Bloqueia um valor positivo e registra o beneficiário, as condições e o horário de expiração. O status é `Locked`. |
| `AttestEscrowCondition` | Atestador indicado pela condição | Registra um valor para a próxima condição. A última condição libera o valor total ao beneficiário e define `Released`. |
| `ExpireConditionalEscrow` | Qualquer autoridade de transação após o prazo | Devolve o valor total a quem abriu o escrow e define `Expired`. |

<FlowScene name="conditionalEscrow">

1. Quem abre o escrow bloqueia os fundos em uma conta de custódia pela qual ninguém pode assinar.
2. Cada atestador confirma sua condição, na ordem.
3. A última confirmação paga o valor inteiro ao beneficiário.
4. Se o prazo terminar antes, qualquer pessoa pode acionar o reembolso a quem abriu o escrow.

</FlowScene>

Há dois tipos de condição:

- `Oracle` indica um atestador, um número de sequência e um teste. O teste é `Equals`, que compara um valor booleano, de texto ou de quantidade, ou `QuantityAtMost`, que aceita uma quantidade até um limite.
- `Within` define uma janela de tempo, contada a partir do bloco que abre o escrow. Um escrow pode ter no máximo uma.

Estas regras se aplicam:

- Um escrow tem de 1 a 64 condições com IDs únicos, e pelo menos uma é `Oracle`. Ele pode conter até 64 hashes de evidências.
- Os números de sequência começam em 1 e não têm lacunas. Os atestadores devem agir nessa ordem.
- Uma atestação com um valor que não passa no teste é rejeitada e não altera nada.
- O prazo é `expires_at_ms` ou o fim da janela de `Within`, o que ocorrer primeiro. As atestações são rejeitadas depois dele.
- Quem abriu o escrow não pode cancelá-lo nem alterá-lo.

Neste exemplo, um armazém confirma a entrega e, em seguida, um inspetor informa uma temperatura de no máximo 8 graus:

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

Um escrow condicional também pode ser uma parte de uma liquidação atômica. Consulte [Instrumentos financeiros](/pt/blockchain/financial-instruments.md#settlement).

## Bloqueios controlados por contrato {#contract-controlled-locks}

Um contrato inteligente pode manter um bloqueio que só o contrato pode movimentar. O pagador assina uma chamada ao contrato, e o contrato cria o bloqueio na mesma transação. Depois disso, nem o pagador nem o destino podem sacar valores do bloqueio, cancelá-lo ou expirá-lo diretamente: cada mudança deve vir do mesmo contrato implantado.

Os contratos Kotodama usam estas funções:

| Função | Efeito |
| --- | --- |
| `ledger::asset_lock::open` | Bloqueia um valor sob uma chave escolhida pelo contrato. |
| `ledger::asset_lock::drawdown` | Paga ao destino uma parcela ou a totalidade do valor restante. |
| `ledger::asset_lock::cancel` | Devolve o valor restante ao pagador. |
| `ledger::asset_lock::expire` | Devolve o valor restante depois de `expires_at_ms`. |

`release_until_ms` define o último momento em que o contrato pode pagar. `cancel_not_before_ms` define o primeiro momento em que ele pode cancelar. Os dois são fixados quando o bloqueio é criado. As ISIs correspondentes, como `OpenControlledAssetLockV1`, são rejeitadas quando uma conta as envia fora de uma chamada de contrato.

## Disputas {#disputes}

Um escrow de mercado pode entrar em disputa a partir de `Accepted` ou `PaymentSent`. Somente o vendedor ou o comprador registrado pode abrir a disputa. A resolução exige `CanResolveEscrowDispute`, concedida diretamente à conta que resolve a disputa ou herdada por meio de um papel.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## Uso do SDK {#sdk-usage}

Os SDKs cobrem partes diferentes do escrow nativo. O Rust tem o modelo de dados tipado completo.

| SDK | Use esta interface | Escopo |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Todas as instruções, consultas e eventos de escrow e de bloqueio. |
| [Python](#python-asset-locks) | Métodos de `TransactionDraft` e utilitários `*_and_wait` do cliente | Bloqueios genéricos de ativos e escrow condicional, além de consultas de registros. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | Funções `build*Instruction` e `compileKotodamaProgram` de `@iroha/iroha-js/kotodama-compiler` | Escrow condicional, cancelamento de bloqueios de ativos e chamadas de escrow dentro de contratos Kotodama. |
| [Kotlin / JVM](#kotlin-and-jvm) | Classes `InstructionTemplate` em `org.hyperledger.iroha.sdk.core.model.instructions` | Escrow de mercado. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` e utilitários `IrohaSDK.build*Escrow*` | Escrow de mercado e cancelamento de bloqueios de ativos. |

Os exemplos abaixo se concentram na construção das instruções. A obtenção de fundos para a conta, o gerenciamento de assinaturas e o envio das transações seguem o fluxo normal de cada SDK.

### Rust SDK {#rust-sdk}

Use o SDK para Rust quando precisar de cobertura nativa completa ou de suporte a consultas/eventos. Os exemplos acima mostram a liberação de um escrow de mercado, o saque de um bloqueio genérico, a liberação condicional e a resolução de disputas com `iroha::data_model::isi::escrow`.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` precisa da permissão `CanReadAllLedgerData`. Um vendedor ou comprador que não a tenha pode usar `FindAssetEscrowsBySeller` ou `FindAssetEscrowsByBuyer` para seus próprios registros.

### Bloqueios de ativos em Python {#python-asset-locks}

O SDK para Python oferece utilitários próprios para bloqueios genéricos de ativos. Use-os para pagamentos por marcos, saques por uma autoridade de liberação, cancelamento por quem criou o bloqueio e reembolsos por expiração. A configuração do cliente seleciona a rede, e `fee_payment` define quem paga a taxa.

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

Para um bloqueio entre duas contas, omita `release_authority`; a conta de destino pode então enviar `drawdown_asset_lock`. Se você omitir `expected_remaining_amount` em um saque, o cliente primeiro lê o registro e usa o valor atual. `cancel_asset_lock_and_wait` sempre exige esse argumento.

Para escrow condicional, use `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` e `expire_conditional_escrow_and_wait`. Monte as condições com `OracleCondition` e `DeadlineCondition` de `iroha_python.settlement`.

### Kotodama em JavaScript e TypeScript {#javascript-and-typescript-kotodama}

O SDK para JavaScript monta diretamente as instruções de escrow condicional:

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` monta o reembolso após o prazo, e `buildCancelAssetLockInstruction` cancela um bloqueio genérico de ativo.

Para o escrow de mercado, compile um contrato Kotodama que chame `ledger::escrow`:

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

As outras funções são `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` e `resolve_dispute`. O [exemplo de escrow nativo](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) cobre todo o ciclo de vida do escrow de mercado.

O compilador gera os metadados de acesso de cada ponto de entrada a partir de suas operações, portanto o código-fonte não contém indicações de acesso. Todo ponto de entrada `kotoage` nomeia uma política `authorize(...)`. Invocar o ponto de entrada não concede as permissões do livro-razão de que cada operação de custódia precisa; essas permissões são verificadas separadamente.

### Kotlin e JVM {#kotlin-and-jvm}

O SDK para Kotlin/JVM modela o escrow nativo como modelos de instruções personalizadas. Cada modelo valida os campos obrigatórios e expõe o mapa canônico de argumentos usado pelo construtor de transações.

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Quem usa Java no Android pode chamar os construtores `NativeEscrowInstructions.*` correspondentes do artefato para Android.

### Swift e iOS {#swift-and-ios}

O SDK para Swift monta as instruções de escrow como cargas úteis Norito JSON. Use `NativeEscrowInstructionBuilders` diretamente ou chame o utilitário equivalente `IrohaSDK.build*Escrow*` quando sua aplicação já tiver uma instância de `IrohaSDK`.

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` cancela um bloqueio genérico de ativo. O token de permissão para resolver disputas está disponível como `NativeEscrowPermissions.canResolveEscrowDispute`.

## Consultas e eventos {#queries-and-events}

Use consultas de escrow em páginas de status, rotinas de conciliação e ferramentas de suporte:

| Consulta | Finalidade | Quem pode executá-la |
| --- | --- | --- |
| `FindAssetEscrowById` | Ler um escrow ou bloqueio por `EscrowId`. | Quem tem `CanReadAllLedgerData` |
| `FindAssetEscrows` | Listar registros de escrow e de bloqueio. | Quem tem `CanReadAllLedgerData` |
| `FindAssetEscrowsByStatus` | Listar registros por `AssetEscrowStatus`. | Quem tem `CanReadAllLedgerData` |
| `FindAssetEscrowsBySeller` | Listar registros abertos por um vendedor ou pela conta que criou um bloqueio. | Esse vendedor |
| `FindAssetEscrowsByBuyer` | Listar escrows de mercado aceitos por um comprador, ou bloqueios e escrows condicionais que pagam a um destino. | Esse comprador |
| `FindAssetEscrowsByAssetDefinitionV1` | Listar todos os escrows que contêm uma definição de ativo. | Proprietário da definição de ativo |

Antes da primeira consulta `FindAssetEscrowsByAssetDefinitionV1`, o proprietário envia `InitializeAssetEscrowReadScopeV1` uma vez para essa definição de ativo.

`EscrowEventFilter` pode se inscrever em eventos de escrow e de bloqueio por ID do escrow, vendedor, comprador, status e máscara do conjunto de eventos. A família de eventos inclui `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` e `Resolved`. Um saque de bloqueio emite `Released`.

## Notas operacionais {#operational-notes}

- Armazene faturas grandes, logs de chat, decisões ou pacotes de auditoria fora do registro do escrow e anexe os hashes deles como evidência.
- Use uma derivação estável de `EscrowId` nas aplicações para que novas tentativas não possam criar escrows duplicados para a mesma oferta.
- Conceda `CanResolveEscrowDispute` somente a contas ou papéis que operam o processo de disputa.
- Trate a verificação de pagamentos fora da cadeia como política da aplicação. O Iroha registra a custódia e as transições do ciclo de vida; por si só, ele não verifica moeda fiduciária nem sistemas de pagamento externos.
