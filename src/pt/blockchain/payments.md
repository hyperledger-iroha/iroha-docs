---
translation_locale: pt
translation_source: /blockchain/payments.md
translation_source_hash: e601f22e36323789e03b7f7e92b442799c33102818b7c9c4af9a5075034277fe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Pagamentos {#payments}

O Iroha pode movimentar dinheiro em uma única etapa atômica, provar aos dois lados que ele foi movimentado e devolvê-lo depois com vínculo ao pagamento original. Esta página aborda a instrução nativa de pagamento, recibos, reembolsos, taxas, códigos QR de pagamento, a ponte ISO 20022 e as carteiras offline.

Escolha a ferramenta adequada à tarefa:

| Você quer | Use |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Mover um ativo uma vez, sem fatura para acompanhar | Uma instrução [`Transfer`](/pt/blockchain/instructions.md) |
| Pagar uma fatura exatamente uma vez e guardar um recibo | `SettleAtomic` com um movimento |
| Pagar a muitas pessoas ou trocar ativos, tudo ou nada | `SettleAtomic` com vários movimentos |
| Reter o dinheiro até que uma condição seja cumprida | `SettleAtomic` com uma parte de escrow ou o [escrow nativo](/pt/blockchain/escrow.md) |
| Ocultar os participantes e os valores | [Liquidação privada atômica](/pt/get-started/atomic-private-settlement.md) |
| Conectar um sistema bancário que usa ISO 20022 | A [ponte ISO 20022](#accept-iso-20022-messages) |
| Pagar de um telefone para outro sem rede | [Carteiras offline](#pay-offline), não qualificadas para produção |

Os pagamentos com `SettleAtomic` são públicos. Qualquer pessoa que possa ler o espaço de dados vê o pagador, o destinatário, o ativo, o valor e a referência comercial.

## Pagar com SettleAtomic {#pay-with-settleatomic}

`SettleAtomic` é uma única instrução que contém uma ordem de pagamento completa:

| Campo | Significado |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id` | A rede que deve executar o pagamento |
| `settlement_id` | A identidade comercial: uma conta `owner` e uma `reference` |
| `movements` | Até 255 movimentos, cada um com um saldo de origem, um destinatário e um valor |
| `escrows` | Até 16 valores a bloquear até que suas condições sejam cumpridas |
| `expires_at_height` | A última altura de bloco em que o pagamento pode ser executado |
| `metadata` | Dados extras cobertos pela assinatura |

Uma ordem precisa de pelo menos um movimento ou escrow. O livro-razão verifica cada parte antes de alterar qualquer saldo, portanto todas são aplicadas ou nenhuma é. Disso decorrem três regras:

- Cada origem deve ser capaz de financiar seus pagamentos com o saldo que tinha antes da ordem. O dinheiro recebido na mesma ordem não pode pagar outro movimento.
- Todas as contas destinatárias já devem existir.
- Os movimentos devem estar ordenados por origem e destinatário, sem duplicatas. O construtor em JavaScript os ordena para você.

Este exemplo em JavaScript monta um pagamento de 12,5 unidades para uma fatura:

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### Dar a cada pagamento uma identidade comercial {#give-each-payment-a-business-identity}

`settlement_id` identifica o evento comercial, como uma fatura ou um pedido. Seu `owner` deve ser uma conta que paga nesta ordem e, em um pagamento único, é o pagador. Dois pagadores podem usar a mesma `reference` sem conflito.

Um pagamento bem-sucedido consome sua identidade permanentemente. É isso que torna segura uma nova tentativa:

- Se você enviar o mesmo pagamento de novo, o livro-razão rejeita a cópia como `AlreadySettled` e aponta para o bloco do original.
- Se você reutilizar a identidade com outro valor, destinatário ou expiração, ela é rejeitada como `ConflictingIntent`.

Uma cópia rejeitada não movimenta dinheiro. Em um pagamento com um só movimento e sem escrow, assinado pelo pagador, a cópia também não custa taxa.

Não monte a referência a partir do valor ou do destinatário. Uma ordem alterada receberia então uma nova identidade, e o cliente poderia pagar duas vezes.

### Pagar com mais de uma conta {#pay-from-more-than-one-account}

O signatário só pode debitar seus próprios saldos. Todos os outros pagadores devem concordar antes, concedendo ao signatário uma permissão `CanExecuteSettlement`. A permissão indica o saldo exato, a identidade da liquidação e um hash da ordem completa. Se algum termo mudar, o hash muda e a permissão não se aplica. Um pagador pode revogá-la até que a ordem seja executada.

Em JavaScript, `settleAtomicIntentHash` retorna o hash a ser aprovado.

### Bloquear dinheiro até que uma condição seja cumprida {#lock-money-until-a-condition-is-met}

Uma parte de escrow debita uma origem e mantém o valor sob custódia do livro-razão. O beneficiário o recebe quando os atestadores indicados confirmam as condições. Se eles não confirmarem antes de `expires_at_ms`, o livro-razão devolve o valor à origem. Quanto ao resto, o escrow se comporta como qualquer [escrow condicional](/pt/blockchain/escrow.md).

## Obter e verificar um recibo {#get-and-verify-a-receipt}

Uma ordem bem-sucedida grava um `SettlementReceipt` permanente com os movimentos resolvidos, o hash da ordem e os escrows que ela abriu. Uma ordem que falha não grava nenhum. Leia um recibo com a consulta `FindSettlementReceiptById`. O proprietário indicado na identidade da liquidação pode lê-lo. Qualquer outra pessoa precisa de `CanReadAccountData` para essa conta ou de `CanReadAllLedgerData`.

A resposta de uma consulta é o relato de um único nó. Antes de enviar mercadorias ou creditar um cliente, verifique o pagamento você mesmo. Os clientes de pagamento dos SDKs verificam os certificados dos blocos desde o seu gênesis de confiança até o pagamento e, depois, a transação assinada, seu resultado e sua taxa. Somente uma verificação aprovada retorna um `VerifiedPaymentReceipt`.

`NativePaymentSession` cuida desse fluxo em Rust, JavaScript para Node.js, Swift, Kotlin e Java. Ela funciona para um único movimento de um saldo global, assinado por seu pagador. Mantém um diário criptografado em disco, para que uma falha não perca nem repita um pagamento:

| Operação | O que faz |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit` | Procura um sucesso anterior. Se não houver nenhum, assina e envia no máximo uma nova transação |
| `resume` | Continua com a transação que já foi assinada. Nunca assina uma nova |
| `recover` | Apenas verifica o resultado. Não assina nem envia nada |

Depois de um timeout, chame `resume` ou `recover`, não um novo pagamento. A CLI oferece as mesmas operações:

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

A [referência da CLI](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments) descreve os arquivos de entrada e os comandos `workflow-id`, `resume`, `recover` e `credit`.

### Creditar um cliente uma única vez {#credit-a-customer-once}

Um banco ou uma loja que recebe pagamentos para muitos clientes pode passar um recibo verificado para `PaymentInbox`. Ele armazena um crédito por identidade de pagamento, mesmo que a mesma evidência chegue várias vezes ou que o serviço reinicie. Trate esse registro armazenado como o crédito. Não aumente também um saldo separado.

## Reembolsar um pagamento {#refund-a-payment}

Quem recebeu o pagamento assina o reembolso. Ele é um novo pagamento `SettleAtomic` no sentido oposto, vinculado ao original por seus metadados:

| Tipo | Chave de metadados | Valor |
| ------- | ------------------------------- | ------------------------------------------------------- |
| Total | `native_payment_full_return` | Todo o valor original |
| Parcial | `native_payment_partial_return` | Menos do que o original, com um número de parcela que você atribui |

O livro-razão controla quanto do original ainda pode ser devolvido. A soma de todos os reembolsos vinculados nunca pode excedê-lo, mesmo quando vários entram em um mesmo bloco. Cada reembolso recebe seu próprio recibo, e o recibo original não muda.

Somente um pagamento de um único saldo global, assinado diretamente pelo pagador, pode ter reembolsos vinculados. Lotes, escrows e pagamentos feitos por contratos inteligentes não podem. Uma transferência normal de volta ao pagador funciona, mas o livro-razão não a vincula ao original.

JavaScript, Swift, Kotlin e Java montam reembolsos totais com `fullReturn`. O SDK para Rust monta os dois tipos, com `NativePaymentFullReturnRequest` e `NativePaymentPartialReturnRequest`.

## Pagar as taxas {#pay-the-fees}

Uma rede pode cobrar uma taxa por transação. O signatário declara quem paga e o máximo que pode ser cobrado:

1. Envie a transação não assinada para `POST /v1/fees/quote`. O nó retorna a taxa de cada cobrança.
2. Copie a cotação para a transação como valores máximos assinados. O livro-razão nunca cobra mais do que você assinou.
3. Assine e envie. A taxa efetiva aparece no resultado da transação.

O pagador é o signatário ou um patrocinador. Um patrocinador financia um cofre com um orçamento e regras, e os usuários inscritos deixam então de pagar taxa. Consulte [Patrocinar taxas para um espaço de dados privado](/pt/get-started/private-dataspace-fee-sponsor.md).

Uma rede também pode cobrar uma taxa de validação separada sobre pagamentos em um único ativo de varejo. O [Parlamento SORA](/pt/blockchain/governance.md) deve primeiro colocar em vigor a política dessa taxa. A política define quantos pagamentos cada carteira inscrita pode fazer de graça por mês, o preço de cada pagamento adicional e uma cobrança mensal de manutenção que depende do saldo médio. Obtenha a taxa exata em `POST /v1/validation-fee/quote`.

## Solicitar um pagamento com um código QR {#request-a-payment-with-a-qr-code}

O código QR de uma solicitação de pagamento contém o destinatário, a rede e, opcionalmente, um ativo, um valor e uma descrição curta. Os SDKs para Rust, JavaScript, Kotlin e Swift leem e gravam o mesmo formato. Em JavaScript, as funções são `encodePaymentQrV1` e `decodePaymentQrV1`.

Uma solicitação não é assinada. Ela não prova nada sobre quem a criou. A carteira deve verificar se a rede corresponde à sua, mostrar ao usuário o destinatário, o ativo, o valor e as taxas e tratar a descrição como texto não confiável.

## Aceitar mensagens ISO 20022 {#accept-iso-20022-messages}

ISO 20022 é o formato de mensagens que os bancos usam para pagamentos. Um nó pode executar uma ponte que transforma duas dessas mensagens em pagamentos nativos:

| Mensagem | Significado | Resultado no livro-razão |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | Transferência de crédito de clientes entre bancos | Um `SettleAtomic` |
| `pacs.009` | Transferência entre instituições financeiras | Um `SettleAtomic` |
| Outras | Status, devolução, cancelamento, valores mobiliários, garantia | Registradas, sem movimentação de dinheiro |

A ponte fica desligada por padrão. Ative-a em `[torii.iso_bridge]`. O operador mapeia IBANs para contas e moedas para ativos, define um valor máximo por moeda e lista as instituições participantes com suas chaves de assinatura. Perfis incorporados verificam as mensagens segundo as regras de `generic-iso20022`, `swift-cbpr-plus`, `fedwire-funds`, `sepa-sct-inst` ou `securities-csd`.

Três pontos são os mais importantes na prática:

- **Aceito não significa pago.** A ponte responde `202 Accepted` quando armazenou a mensagem. Consulte a mensagem periodicamente até que sua transação seja confirmada e verifique o recibo antes de creditar alguém.
- **A ponte não pode retirar dinheiro sem consentimento.** Ela assina com sua própria conta. Se o devedor for uma conta diferente, essa conta deve primeiro conceder `CanExecuteSettlement` para a ordem exata.
- **Uma devolução `pacs.004` é apenas um relato.** Ela não reembolsa o pagador. Envie também um reembolso vinculado.

Um perfil valida mensagens. Ele não conecta o nó a Swift, Fedwire ou SEPA. Consulte a [referência de ISO 20022](/pt/reference/torii-endpoints.md#iso-20022-bridge) para ver as rotas e os campos obrigatórios.

## Liquidar negociações {#settle-trades}

Estas instruções liquidam juntos os dois lados de uma negociação. Cada uma precisa do consentimento exato de todas as contas que debita:

| Negociação | Instrução | CLI |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| Entrega contra pagamento | `DvpIsi` | `iroha app settlement dvp` |
| Pagamento contra pagamento | `PvpIsi` | `iroha app settlement pvp` |
| Câmbio a uma taxa de oráculo | `SettleFxCorridor` | `iroha app settlement settle-fx-corridor` |
| Acordo de recompra | `RepoIsi`, `ReverseRepoIsi` | `iroha app repo` |
| Cupons e resgate de títulos de dívida | `RegisterBond`, `RecordBondCashflow` e outras | Nenhum |

Uma operação de câmbio passa por um corredor: uma política governada que indica os dois ativos, a fonte da taxa de câmbio, o proprietário da reserva e os limites por pagamento e por janela de tempo. Uma conta precisa de `CanSetFxCorridorPolicy` para alterar um corredor.

As especificações de [acordos de recompra](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md) e de [títulos de dívida](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md) apresentam as regras completas.

## Pagar offline {#pay-offline}

Kagemusha é um protocolo de carteira para pagar de um telefone para outro sem rede. Ele funciona como dinheiro em espécie carregado a partir de uma conta.

::: warning
O Kagemusha está implementado no nó e nos SDKs para Kotlin e Swift, mas não está qualificado para produção. O fluxo completo ainda precisa ser qualificado com provas reais em telefones físicos, e seu sistema de provas não concluiu a revisão independente. Não carregue valores reais.
:::

<FlowScene name="offlinePayment">

1. O pagador carrega um valor de uma conta enquanto está online.
2. O telefone do recebedor mostra uma solicitação de pagamento.
3. O telefone do pagador devolve um pagamento com uma prova. O telefone do recebedor a verifica sem rede.
4. O recebedor fica online mais tarde e descarrega o valor em uma conta.

</FlowScene>

1. **Inscrever.** Enquanto está online, o telefone cria uma chave de pagamento em seu hardware seguro. O emissor verifica a atestação de hardware do fabricante e assina uma credencial para a carteira. Um operador ativa esse serviço com `torii.kagemusha_enrollment`.
2. **Carregar.** O livro-razão move o valor da conta para uma reserva e grava um recibo de carregamento. A carteira pode então gastar esse valor offline.
3. **Pagar.** O telefone do recebedor cria uma solicitação para esse pagador e esse valor. O pagador a aprova, e seu telefone devolve um pagamento com uma prova de conhecimento zero de que o valor veio de carregamentos genuínos e não foi gasto antes. O próprio telefone do recebedor verifica a prova e responde com um recibo de crédito. Nenhum servidor participa.
4. **Descarregar.** Qualquer titular pode ficar online e transformar o valor de volta em saldo de conta. A reserva paga cada descarregamento uma única vez.

O valor recebido pode ser gasto novamente offline depois que o telefone conclui uma etapa local de prova. Não há limite para o número de repasses.

Entenda estes limites:

- **Um pagamento é definitivo quando o telefone do pagador o confirma.** Não há cancelamento, timeout nem reembolso. Se a conexão cair, o pagador só poderá reenviar o mesmo pagamento ao mesmo recebedor.
- **A segurança depende do telefone.** A proteção contra gasto duplo pressupõe um sistema operacional do fabricante sem root nem jailbreak, com hardware seguro em funcionamento. A atestação é verificada na inscrição. Ela não protege um telefone que seja comprometido depois.
- **Cada ativo precisa primeiro de uma conta de reserva.** Essa conta se registra como a reserva e precisa de `CanManageKagemushaWallet` para o ativo. O registro é permanente.

Os carregamentos e descarregamentos são registros comuns do livro-razão: a conta, o ativo e o valor são públicos. Um pagamento entre telefones não é enviado ao livro-razão, mas não é anônimo. Os telefones trocam IDs de carteira e um hash de cada ID de conta, portanto cada lado pode reconhecer uma conta que já conhece.

### Transferir dados entre telefones {#move-data-between-phones}

Os telefones podem trocar essas mensagens por código QR, NFC ou uma conexão de proximidade. O Petal Stream é mais uma opção: um código animado de pétalas de cerejeira que uma tela exibe e a câmera de outro telefone lê. A câmera pode começar em qualquer quadro e pular quadros, porque o stream continua enviando dados de reparo. Nenhuma resposta do recebedor é necessária.

O Petal Stream transporta qualquer carga útil pequena, de até 65.536 bytes com as configurações padrão do receptor. Ele verifica apenas erros de transmissão. Não criptografa nem assina, portanto qualquer pessoa que filme a tela pode ler a carga útil.

As bibliotecas para Rust, Kotlin, Swift, JavaScript, Python e C# o implementam. Experimente-o com a CLI:

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## Páginas relacionadas {#related-pages}

- [Escrow nativo de ativos](/pt/blockchain/escrow.md)
- [Liquidação privada atômica](/pt/get-started/atomic-private-settlement.md)
- [Interoperabilidade](/pt/blockchain/interoperability.md)
- [Monitoramento de fraudes](/pt/guide/security/fraud-monitoring.md)
- [Especificação da liquidação nativa](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [Especificação do QR de pagamento](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Especificação do Petal Stream](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
