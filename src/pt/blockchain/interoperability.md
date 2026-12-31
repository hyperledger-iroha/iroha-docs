---
translation_locale: pt
translation_source: /blockchain/interoperability.md
translation_source_hash: f5c05637d8f0c83256bb4a5d606dec6ece652172189c5510d82a333a5c44bf19
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Interoperabilidade {#interoperability}

O Iroha pode provar seus blocos a outros sistemas e pode mover valor de e para outras blockchains. Há duas camadas:

- As **provas de finalidade** permitem que qualquer programa verifique que um bloco do Iroha é definitivo, sem confiar no nó que o forneceu. Use-as para pontes, clientes leves, corretoras e auditores.
- O **SCCP**, o SORA Cross-Chain Protocol, usa essa prova para mover ativos entre a rede SORA Taira e Ethereum, BNB Smart Chain e TON. Nenhum operador de ponte guarda o dinheiro nem assina transferências.

::: warning
O SCCP está implementado, mas não está qualificado para produção, e não movimenta nenhum valor por padrão. Uma rede começa sem rotas. O Parlamento deve registrar uma rota antes que alguém possa fazer transferências, e esta versão não contém o sistema de votação aprovado de que o Parlamento precisa para isso. Consulte [O que a governança deve ativar](#what-governance-must-activate).
:::

## Verificar a finalidade do Iroha {#verify-iroha-finality}

Um bloco é definitivo quando mais de dois terços dos validadores o assinam. O Iroha combina essas assinaturas em um único certificado Commit. Um cliente leve é um programa que verifica certificados em vez de operar um nó.

### Obter uma prova {#get-a-proof}

| Rota | Retorna |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}` | A prova de finalidade de um bloco |
| `GET /v1/bridge/finality/interval/{from}/{to}` | As provas de até 64 blocos consecutivos |
| `GET /v1/bridge/finality/bundle/{height}` | Uma prova junto com o ID da rede |
| `GET /v1/bridge/finality/attestation/{height}` | Uma declaração sobre o bloco mais recente, assinada por este nó |
| `GET /v1/bridge/finality/attestation/latest` | O mesmo, para o bloco que for o mais recente |

Uma `SumeragiFinalityProof` tem três componentes: o cabeçalho do bloco, o bloco assinado completo com seu certificado Commit e seus resultados, e o comitê de validadores dessa altura com a prova de posse da chave de cada validador. As respostas vêm em Norito por padrão, ou em JSON se você solicitar com o cabeçalho `Accept`.

Uma atestação precisa de um desafio novo de 32 bytes, em hexadecimal minúsculo, no cabeçalho `X-Iroha-Finality-Challenge`. Ela informa o que um nó vê. Não substitui uma prova de finalidade.

::: warning
Essas provas contêm blocos completos. Em uma rede pública, qualquer pessoa pode lê-las sem uma conta, inclusive as entradas que pertencem a espaços de dados restritos. Defina `torii.require_api_token` nos nós em que isso não for aceitável. Um espaço de dados privado com finalidade local sempre exige seu token.
:::

### Verificar a prova {#check-the-proof}

Uma prova indica o seu próprio comitê, portanto uma prova isolada não basta. Comece por algo em que você confia e avance:

1. Obtenha o bloco gênesis assinado de uma fonte em que você confia, não do nó que está verificando. Passe-o para `SumeragiFinalityVerifier::new` junto com o ID da cadeia e os validadores do gênesis.
2. Verifique a prova do bloco 1, depois a do bloco 2, e assim por diante. O verificador aceita apenas a altura seguinte. Para cada bloco, ele verifica o vínculo com o bloco anterior, o comitê que o bloco anterior agendou e a assinatura combinada.
3. Use `verify_committed_transaction` para confirmar que uma transação e seu resultado bem-sucedido estão dentro de um bloco verificado.

O cliente em Rust busca e verifica a próxima prova em uma única chamada. Aqui, `client` é um `iroha::blocking::Client`, e `verifier` é o `SumeragiFinalityVerifier` da etapa 1:

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` verifica apenas a estrutura da prova. Ela não autentica o comitê.

Para não começar sempre do gênesis, salve um checkpoint com `export_checkpoint` e carregue-o com `from_trusted_checkpoint`. Um checkpoint é um novo ponto de partida de confiança. Carregue somente um que você tenha criado ou obtido de forma independente, nunca um que venha do nó que está verificando.

## Mover ativos com o SCCP {#move-assets-with-sccp}

O SCCP conecta a Taira a estas redes:

| Nome da rede | Cadeia | Ativo | Token nessa cadeia |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum, ID da cadeia 1 | XOR | ERC-20, ponte integrada |
| `bsc-mainnet` | BNB Smart Chain, ID 56 | XOR | BEP-20, ponte integrada |
| `ton-mainnet` | TON | XOR | Jetton, ponte integrada |
| `ton-testnet` | Rede de testes TON | XOR | Jetton, ponte integrada |
| `ton-testnet-kusd` | Rede de testes TON | KUSD | Jetton, ponte integrada |

Nenhuma outra rede e nenhum outro ativo são aceitos.

O SCCP bloqueia e cunha. O livro-razão bloqueia o ativo original em uma conta de escrow que só o protocolo pode debitar, e o contrato na outra cadeia cunha a mesma quantidade de um token encapsulado. No sentido inverso, o contrato queima o token, e o livro-razão libera o original. Cada contrato tem um teto de oferta fixo e não tem proprietário nem chave de administrador.

### Enviar da Taira para outra cadeia {#send-from-taira-to-another-chain}

<FlowScene name="bridge">

1. O remetente assina `RecordSccpMessage`, e o livro-razão bloqueia o valor.
2. O bloco é confirmado. Seu certificado cobre a raiz de todas as mensagens entre cadeias.
3. Qualquer pessoa pode buscar a prova no Torii.
4. Essa pessoa envia a prova ao contrato na outra cadeia. O contrato verifica a assinatura dos validadores, o caminho da mensagem, o nonce e o prazo.
5. O contrato cunha a mesma quantidade para o destinatário.

</FlowScene>

1. O remetente assina `RecordSccpMessage` com a rede, a revisão da rota, o valor e o endereço do destinatário. O livro-razão bloqueia o valor e registra uma mensagem com um nonce único e um prazo.
2. O bloco é confirmado. Seu certificado cobre um cabeçalho pequeno que inclui a raiz de todas as mensagens entre cadeias, portanto a prova passa a existir imediatamente.
3. Qualquer pessoa lê a prova em `GET /v1/sccp/messages/{message_id}/proof` e a envia ao contrato.
4. O contrato verifica a assinatura combinada dos validadores, o caminho da mensagem até a raiz assinada e se o nonce ainda não foi usado. Em seguida, cunha para o destinatário.

O destinatário e o valor fazem parte da mensagem assinada, portanto quem envia a prova não pode alterá-los.

Se ninguém enviar a prova antes do prazo, que é de 7 dias por padrão, o contrato não poderá mais cunhá-la. Qualquer pessoa poderá então invalidar o nonce na outra cadeia e provar a invalidação na Taira com `SubmitSccpOutboundVoidV1`. O livro-razão devolve o valor ao remetente.

Uma transferência já cunhada não pode ser desfeita. Verifique com atenção o endereço do destinatário.

### Trazer ativos de volta para a Taira {#bring-assets-back-to-taira}

1. O titular chama `transferToTaira` no contrato da Ethereum ou da BNB Smart Chain, ou queima o Jetton na TON, e indica o destinatário na Taira.
2. A outra cadeia torna a queima definitiva.
3. Qualquer pessoa reúne as evidências e envia `SubmitSccpInboundMessageV1` na Taira.
4. Cada validador da Taira verifica as evidências com um cliente leve da outra cadeia, armazenado pelo próprio livro-razão. Se elas forem válidas, o livro-razão libera o ativo para o destinatário.

Se uma rota estiver pausada, um resgate já provado aguarda como `Pending`. Qualquer pessoa pode tentar novamente mais tarde com `SettleSccpV1`, sem uma nova prova. Envie as evidências da queima sem demora: cada cliente leve só aceita evidências por tempo limitado.

Um destinatário sem XOR para as taxas pode fazer o resgate sozinho. Um resgate válido feito pelo próprio destinatário não paga taxa de transação. O livro-razão desconta do valor liberado uma pequena taxa, de 0,01 do ativo por padrão.

### Como a Taira verifica as outras cadeias {#how-taira-checks-the-other-chains}

O livro-razão armazena um cliente leve para cada cadeia de origem:

| Cadeia | O que o cliente leve verifica |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum | Assinaturas de pelo menos dois terços do comitê de sincronização sobre um bloco finalizado |
| BNB Smart Chain | Votos de finalidade rápida de pelo menos dois terços do conjunto de validadores |
| TON | Assinaturas de mais de dois terços do peso dos validadores sobre um bloco da masterchain |

A partir do bloco definitivo, um caminho de Merkle leva ao próprio evento de queima. Os clientes leves ficam desatualizados se ninguém os atualizar. Qualquer pessoa pode avançar um deles com `AdvanceSccpLightClientV1`, que contém sua própria prova.

### O que os retransmissores fazem {#what-relayers-do}

Um retransmissor é qualquer pessoa que leva uma prova de uma cadeia para a outra: o remetente, o destinatário ou um serviço. Os retransmissores não precisam de permissão, de stake nem de uma chave especial. Eles pagam a taxa na cadeia em que fazem o envio. Um retransmissor pode ser lento ou estar ausente, mas não pode forjar, redirecionar nem repetir uma transferência.

Os nós validadores também executam um serviço de manutenção por padrão. Ele atualiza os clientes leves, faz com que redes ociosas continuem produzindo os blocos de que o SCCP precisa e vigia os contratos em busca de certificados que a Taira nunca emitiu. Ele usa endpoints públicos das outras cadeias e uma chave que não precisa de fundos. Ele não entrega as suas transferências. Configure-o em `[sccp.keeper]` e `[sccp.light_client_keeper]`.

### Em que você confia {#what-you-trust}

- **Da Taira:** o contrato confia nos validadores da Taira. Um validador que saiu ainda tem sua chave antiga, portanto seu stake permanece bloqueado e pode sofrer slashing enquanto algum contrato puder aceitar essa chave. Qualquer pessoa pode denunciar um certificado forjado com `SubmitSccpForgeryEvidenceV1`. Cada contrato confia em um comitê por 14 dias, por padrão. Se ninguém lhe trouxer um comitê mais novo a tempo, ele para de cunhar, e as transferências em espera podem ser invalidadas e reembolsadas.
- **Para a Taira:** o livro-razão confia na finalidade da cadeia de origem, nos próprios validadores da Taira e no ponto de partida do cliente leve que o Parlamento aprovou.
- **Governança:** o Parlamento controla as rotas e os clientes leves.

Se um certificado forjado for usado em um contrato, o Parlamento pode colocar essa rota em quarentena. Os resgates passam então a ser pagos com o que restar, o que pode ser menos do que seu valor total.

### O que a governança deve ativar {#what-governance-must-activate}

O SCCP só existe em uma rede se o gênesis dela contiver `InitializeSccpV1`. Essa instrução define os parâmetros e cria as contas de escrow, mas nenhuma rota. O [Parlamento SORA](/pt/blockchain/governance.md) deve então colocar em vigor cada uma destas etapas por meio de uma proposta de rota do SCCP:

| Etapa | Ação |
| -------------------------------- | ---------------------------- |
| Instalar o cliente leve da cadeia de origem | `InitializeLightClient` |
| Registrar o contrato implantado | `RegisterRoute` |
| Abrir a rota para transferências | `ActivateRevision` |

Uma rota nova começa como `Staged` e não pode movimentar valor até ser ativada. O Parlamento também pode pausar, substituir ou desativar uma rota, interromper novas transferências de saída ou congelar um cliente leve. Um painel menor de cidadãos pode pausar uma rede rapidamente. Ele não pode fazer mais nada, e a pausa termina sozinha, após 10 dias por padrão.

`RegisterRoute` tem mais duas condições: um sistema de votação pós-quântico qualificado para o Parlamento e uma contabilidade qualificada para rotas em quarentena. Esta versão não contém aprovação para nenhum dos dois, portanto o livro-razão se recusa a registrar uma rota em uma rede de produção. A única exceção é uma rede de testes cujo gênesis indique um operador em `sccp_test_network_operator`. Essa única conta assume então o lugar do Parlamento, portanto uma rede assim não tem a proteção descrita nesta página. Ativar uma rota nela também exige que a contabilidade de risco do SCCP seja selecionada no gênesis.

Verifique o estado de uma rede antes de desenvolver sobre ela:

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### Transferir com a CLI {#transfer-with-the-cli}

`iroha sccp` cobre todo o fluxo: `send`, `finalize`, `burn`, `claim`, `void`, `refund` e `status`. O comando verifica a rede com base em um gênesis assinado e em uma cópia certificada do estado do livro-razão que você fornece, não no que um nó diz. Salve essa cópia com `iroha sccp export-cut`. Cada transferência tem um ID de fluxo. Reutilize-o depois de uma falha para continuar a mesma transferência.

As rotas de leitura ficam em `/v1/sccp/*` e não precisam de conta. Consulte [Endpoints do Torii](/pt/reference/torii-endpoints.md#nexus-bridges-and-storage).

## Instruções genéricas de ponte {#generic-bridge-instructions}

O modelo de dados também define `SubmitBridgeProof` e `RecordBridgeReceipt` para outros projetos de ponte. O livro-razão não tem um verificador para os formatos de prova dessas instruções e rejeita todos os envios. Não desenvolva com base nelas. Para conectar outra cadeia, use provas de finalidade no lado do Iroha da sua ponte.

## Páginas relacionadas {#related-pages}

- [Consenso](/pt/blockchain/consensus.md)
- [Governança](/pt/blockchain/governance.md)
- [Pagamentos](/pt/blockchain/payments.md)
- [Especificação da finalidade para pontes](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/bridge_finality.md)
- [Especificação do SCCP](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sccp.md)
- [Contrato EVM](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/contracts/evm/sccp/SccpTairaXor.sol)
