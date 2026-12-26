---
translation_locale: pt
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Instrumentos financeiros {#financial-instruments}

O Iroha tem instruções incorporadas para fluxos de trabalho financeiros comuns. Você pode trocar dois ativos com segurança, emitir um título de dívida, tomar dinheiro emprestado mediante garantia, cobrar uma assinatura recorrente ou limitar o que uma conta pode enviar. O livro-razão aplica as regras, portanto você não precisa de um contrato inteligente para isso.

| Instrumento | O que faz | No executor padrão |
| --- | --- | --- |
| [Liquidação](#settlement) | Movimenta vários saldos juntos ou nenhum deles | Disponível |
| [Títulos de dívida](#bonds) | Emite dívida e paga cupons e resgate | Disponível |
| [Acordos de recompra](#repurchase-agreements) | Empresta dinheiro mediante garantia até uma data fixa | Disponível |
| [Controles de transferência de ativos](#asset-transfer-controls) | Bloqueia ou limita o uso de um ativo por uma conta | Disponível |
| [Limites diários de varejo](#retail-daily-limits) | Limita o gasto diário de uma pessoa em todas as contas | Disponível |
| [Assinaturas recorrentes](#subscriptions) | Cobra de uma conta conforme um cronograma | Disponível |
| [Ofertas de NFT](#nft-offers) | Vende um NFT por um preço fixo | Rejeitado |
| [Registros DeFi](#defi-records) | Armazena registros de cofres, mercados e intenções | Rejeitado |
| [Trocas privadas](#private-swaps) | Troca duas moedas privadas pelo preço de um pool | Requer ativação |

"Rejeitado" significa que a rede precisa instalar um [executor](/pt/blockchain/permissions.md#runtime-validators) que admita as instruções. "Requer ativação" significa que uma rede precisa selecionar o recurso no gênesis ou habilitá-lo por meio da governança. Para bloquear fundos com um único participante ou até que uma condição seja cumprida, consulte [Escrow nativo de ativos](/pt/blockchain/escrow.md).

## Liquidação {#settlement}

Uma liquidação troca saldos em uma única etapa atômica. Ou todas as movimentações são bem-sucedidas, ou nenhuma é. Nenhum participante precisa enviar primeiro e confiar no outro.

| Instrução | Use-a para |
| --- | --- |
| `DvpIsi` | Entrega contra pagamento (DvP): um ativo, como um título de dívida, contra dinheiro |
| `PvpIsi` | Pagamento contra pagamento (PvP): uma moeda contra outra |
| `SettleAtomic` | Até 255 transferências e 16 [escrows condicionais](/pt/blockchain/escrow.md#conditional-escrow) em uma única etapa |

### Consentimento {#consent}

Uma conta assina a liquidação. Em um DvP ou PvP, é o remetente da primeira parte. Todas as outras contas que pagam algo devem antes concordar com os termos exatos. Elas fazem isso com a permissão `CanExecuteSettlement`, que indica:

- o saldo que a liquidação pode debitar
- o ID da liquidação
- um hash da liquidação completa

Se qualquer valor, conta ou ativo mudar, o hash muda e a permissão deixa de servir. Um ID de liquidação contém uma conta proprietária e uma referência, e só pode ser bem-sucedido uma vez.

### Liquidar uma negociação {#settle-a-trade}

<FlowScene name="settlement">

1. O comprador e o vendedor concordam com os termos. Ambos calculam o mesmo hash a partir deles.
2. O comprador concede `CanExecuteSettlement` para esse hash.
3. O vendedor assina e envia a liquidação.
4. O valor mobiliário e o dinheiro mudam de proprietário na mesma etapa. Se uma parte da liquidação falhar, nenhum dos dois se move.

</FlowScene>

Neste exemplo, um vendedor entrega 10 unidades de um valor mobiliário e recebe 1.000 unidades de dinheiro. O comprador concede o consentimento e, em seguida, o vendedor liquida:

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

O plano padrão executa primeiro a parte de entrega. A atomicidade é sempre tudo ou nada. A CLI tem `iroha app settlement dvp` e `iroha app settlement pvp`. Para ler o recibo depois, use a [consulta](/pt/reference/queries.md) `FindSettlementReceiptById`.

### Corredores FX {#fx-corridors}

Um corredor FX permite que contas troquem duas moedas a uma taxa de câmbio obtida de um feed de preços na cadeia. Um operador define uma política com `SetFxCorridorPolicy`, adiciona fundos a um escrow com `FundFxCorridorEscrow`, e as contas liquidam com `SettleFxCorridor`. O executor padrão admite essas instruções, mas rejeita as instruções de oráculo que publicam a taxa de câmbio. Portanto, uma rede precisa de um executor que admita instruções de oráculo antes de poder usar um corredor.

## Títulos de dívida {#bonds}

Um título de dívida é um ativo numérico com um cronograma de pagamentos. A definição de ativo é o valor mobiliário, e cada unidade inteira é um título individual. `RegisterBond` associa os termos: emissor, agente pagador, ativo de pagamento, valor nominal, taxa do cupom, datas de emissão e de vencimento e até 400 fluxos de caixa.

Para preparar o título, o emissor registra uma definição de ativo com zero casas decimais e saldos globais e cunha a oferta completa em sua própria conta. Depois do registro, ninguém pode cunhar mais unidades.

Cada cupom e o resgate final passam pelas mesmas etapas:

| Etapa | Instrução | Quem | Quando |
| --- | --- | --- | --- |
| Registrar os titulares | `RecordBondCashflow` | Qualquer conta | A partir da data de registro. Cada chamada cobre até 512 entradas; repita até que o status seja `Recorded`. |
| Depositar o dinheiro | `FundBondCashflow` | Agente pagador ou emissor | Após o registro dos titulares. O valor deve ser igual ao total devido. |
| Pagar a um titular | `ClaimBondCashflow` | O titular, ou o agente pagador em nome de um titular | A partir da data de pagamento. |
| Encerrar | `CloseBondCashflow` | Agente pagador | A partir da data de pagamento. Um titular que ainda não resgatou pode fazê-lo depois. |

As unidades não podem ser movimentadas da data de registro até que os titulares sejam registrados. As unidades em escrow contam para a conta que abriu o escrow. As unidades que o emissor possui não rendem nada. O recebimento de um resgate queima as unidades do titular.

Outras instruções tratam de exceções:

- `CallBond` permite que o emissor resgate antecipadamente, se os termos permitirem.
- `DeclareBondDefault` permite que o agente pagador registre um pagamento não efetuado após o período de tolerância.
- `ReplaceBondPayingAgent` permite que o emissor escolha outro agente pagador.
- `RetireBondTreasuryUnits` permite que o emissor destrua unidades que possui.

Os termos também podem conter identificadores, como um ISIN, e um hash do documento jurídico. A convenção de contagem de dias é um rótulo: o livro-razão paga os valores do cronograma e não calcula juros.

Leia os títulos de dívida com `FindBondById` e `FindBonds` ou por meio de `GET /v1/bonds`, `GET /v1/bonds/{bond_id}` e `GET /v1/bonds/{bond_id}/entitlements`.

## Acordos de recompra {#repurchase-agreements}

Em um acordo de recompra (repo), uma conta toma dinheiro emprestado e entrega um ativo como garantia. No vencimento, ela devolve o dinheiro com juros e recebe a garantia de volta. A garantia pode ficar com o credor ou com uma terceira conta, o custodiante.

| Instrução | Quem | Efeito |
| --- | --- | --- |
| `RepoIsi` | Tomador (o *iniciador*) | Movimenta o dinheiro e a garantia juntos e registra o acordo |
| `RepoMarginCallIsi` | Qualquer participante | Registra uma verificação de margem. Não movimenta fundos. |
| `ReverseRepoIsi` | Qualquer participante a partir do vencimento, ou o tomador antes disso se os termos permitirem | Paga o dinheiro com juros e devolve a garantia |

O tomador precisa de duas permissões `CanExecuteSettlement` antes de começar: uma do credor para o dinheiro e uma da conta que ficará com a garantia para a liberação posterior dela.

Os juros usam o número real de dias sobre um ano de 360 dias, até o vencimento, e são arredondados para baixo. O deságio da garantia, a frequência de margem e o pagamento antecipado fazem parte do acordo. Um ID de acordo só pode ser usado uma vez, e a garantia não pode ser trocada durante o prazo.

Os comandos da CLI são `iroha app repo initiate`, `unwind`, `margin`, `list` e `get`. As aplicações podem ler `GET /v1/repo/agreements`.

## Controles de transferência de ativos {#asset-transfer-controls}

O proprietário de uma definição de ativo pode restringir como uma conta usa o ativo:

| Instrução | Efeito | Token para outra conta |
| --- | --- | --- |
| `SetAssetTransferAvailability` | Ativa ou desativa transferências de entrada e de saída | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | Bloqueia ou permite transferências de saída | Nenhum |
| `SetAssetTransferControl` | Limita o valor de saída por dia, semana ou mês | `CanSetAssetTransferDailyLimit`, somente para um limite diário |
| `SetAssetHoldingLimit` | Limita o saldo que a conta pode ter | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` substitui todos os limites da conta; portanto, envie sempre a lista completa. As janelas seguem o UTC: um dia começa à meia-noite e uma semana, na segunda-feira.

`SetAssetTransferAvailability` contém um número de revisão que começa em 0. Se outra mudança tiver ocorrido antes, a revisão será diferente e a instrução falhará. A cunhagem e a queima não são afetadas por essa configuração.

Consulte [Tokens de permissão](/pt/reference/permissions.md) para conhecer as cargas úteis dos tokens.

## Limites diários de varejo {#retail-daily-limits}

Um limite diário para uma conta não detém uma pessoa que tem várias contas. Um limite diário de varejo se aplica à pessoa: todas as contas dela compartilham um único valor por dia UTC.

1. `ActivateRetailDailyLimitV1` registra uma nova definição de ativo com seu limite, o emissor de identidades e a conta que emite dinheiro. A aplicação do limite começa no próximo dia UTC.
2. O emissor de identidades assina uma declaração de que uma conta pertence a uma pessoa. `BindRetailIdentityV1` a registra. O vínculo não pode ser alterado depois.
3. `RetailMonetaryMovementV1` cunha para a reserva, credita uma conta de varejo, recolhe fundos ou queima a reserva.

O ativo deve usar saldos restritos ao espaço de dados e duas casas decimais, e só funciona no espaço de dados privado indicado por sua política.

Um ativo também pode ter uma política para todas as contas de uma pessoa sem as regras de varejo. Consulte `SetAssetUidPolicyV1` na [referência de instruções](/pt/reference/instructions.md#assets).

## Assinaturas recorrentes {#subscriptions}

Uma assinatura recorrente cobra de um assinante conforme um cronograma. Ela é construída com objetos comuns do livro-razão:

- Um *plano* são metadados em uma definição de ativo, sob a chave `subscription_plan`.
- Uma *assinatura recorrente* é um NFT com a chave `subscription` em seu conteúdo.
- Um [gatilho de tempo](/pt/blockchain/triggers.md#time-triggers) executa a cobrança e grava o resultado na chave `subscription_invoice`.

Este plano cobra 120 unidades no início de cada mês:

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

A cadência também pode ser um `fixed_period`. Para preços baseados em uso, defina `pricing.kind` como `usage` com um `unit_price`, uma `unit_key` e uma `asset_definition`. O provedor registra então o uso durante o período.

Uma assinatura recorrente está `active`, `paused`, `past_due`, `canceled` ou `suspended`. Depois de uma cobrança que falha, o Iroha tenta novamente após `retry_backoff_ms`. Quando o número de falhas chega a `max_failures`, ele suspende a assinatura recorrente.

As aplicações usam estas rotas do Torii:

| Rota | Finalidade |
| --- | --- |
| `/v1/subscriptions/plans` | Criar ou listar planos |
| `/v1/subscriptions` | Criar ou listar assinaturas recorrentes |
| `/v1/subscriptions/{subscription_id}` | Ler uma assinatura recorrente |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | Alterar ou cobrar uma assinatura recorrente |

Um `POST` retorna uma transação não assinada. Assine-a no cliente e envie-a. O Torii nunca aceita uma chave privada. Os comandos da CLI ficam em `iroha app subscriptions`.

## Ofertas de NFT {#nft-offers}

Uma oferta de NFT vende um [NFT](/pt/blockchain/nfts.md) por um preço fixo. O executor padrão rejeita estas instruções.

| Instrução | Quem | Efeito |
| --- | --- | --- |
| `OfferNftV1` | Proprietário do NFT | Move o NFT para a custódia do protocolo e publica o preço, uma altura de expiração e, opcionalmente, um comprador reservado. |
| `BuyNftV1` | Comprador | Paga o preço e recebe o NFT em uma única etapa. Os termos devem corresponder exatamente à oferta. |
| `CancelNftOfferV1` | Vendedor, ou qualquer pessoa depois que a oferta expirar | Devolve o NFT ao vendedor. |

O conteúdo do NFT não pode mudar enquanto ele estiver em oferta. O Iroha não tem uma instrução de leilão. `GET /v1/nft-offers/capabilities` informa `qualified: false`, o que significa que esta versão não considera o recurso pronto para produção.

## Registros DeFi {#defi-records}

`DeFiInstructionBox` armazena registros de cofres de empréstimo, mercados de margem, intenções de negociação e produtos semelhantes nos metadados da conta. Os registros não movimentam, não bloqueiam nem cunham ativos, e o executor padrão rejeita a instrução. O Iroha não tem um pool público de troca incorporado. Para criar um, escreva um [contrato inteligente](/pt/blockchain/smart-contracts.md).

## Trocas privadas {#private-swaps}

Uma troca privada permuta duas moedas quando cada uma deve permanecer no espaço de dados privado de seu emissor. O proprietário de um pool fornece as duas moedas e define o preço. O pagador paga em um espaço de dados, e o destinatário recebe a outra moeda no segundo. Os observadores veem que uma troca usou um pool identificado e quais degraus de preço ela atravessou, mas não os valores nem as reservas do pool.

O recurso vem desativado por padrão. Uma rede nova pode selecioná-lo em seu bloco gênesis, e uma rede em execução pode habilitá-lo por meio da governança. Consulte a [especificação de trocas privadas](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md).

## Documentação relacionada {#related-docs}

- [Ativos](/pt/blockchain/assets.md)
- [Escrow nativo de ativos](/pt/blockchain/escrow.md)
- [Referência de instruções](/pt/reference/instructions.md#financial-instruments)
- [Referência de consultas](/pt/reference/queries.md)
- [Tokens de permissão](/pt/reference/permissions.md)
