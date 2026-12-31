---
translation_locale: pt
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Liquidação entre CSD e RTGS {#csd-and-rtgs-settlement}

Uma central depositária de valores mobiliários (CSD) registra quem possui um valor mobiliário. Um sistema de liquidação bruta em tempo real (RTGS) movimenta o dinheiro que paga por ele. Se os dois sistemas atuarem em momentos diferentes, um dos participantes assume um risco: pode entregar o valor mobiliário e não receber o dinheiro ou pagar e não receber o valor mobiliário.

O Iroha elimina esse risco ao movimentar os dois lados em uma única etapa. A abordagem foi testada em uma prova de conceito com o Banco Asiático de Desenvolvimento e a Fujitsu que interligou sistemas CSD e RTGS. Esta página descreve como construir essa ligação com o Iroha 3.

## Modelar os dois sistemas {#model-the-two-systems}

| Papel no mercado | No livro-razão |
| --- | --- |
| Valor mobiliário | Uma definição de ativo que pertence à central depositária. Use um [título de dívida](/pt/blockchain/financial-instruments.md#bonds) se o livro-razão também precisar pagar cupons. |
| Dinheiro | Uma definição de ativo que pertence ao banco central ou ao seu agente |
| Participante | Uma conta que mantém os dois ativos |
| Identificador, como um ISIN | Metadados na definição de ativo do valor mobiliário |
| Regras sobre quem pode manter ou enviar | [Permissões](/pt/blockchain/permissions.md) e [controles de transferência](/pt/blockchain/financial-instruments.md#asset-transfer-controls) |

## Liquidar uma negociação {#settle-a-trade}

A entrega contra pagamento (DvP) usa uma única instrução, `DvpIsi`, com duas partes da liquidação:

<FlowScene name="settlement">

1. O comprador e o vendedor concordam com os termos. Ambos calculam o mesmo hash a partir deles.
2. O comprador concede `CanExecuteSettlement` para esse hash.
3. O vendedor assina e envia a liquidação.
4. O valor mobiliário e o dinheiro mudam de proprietário na mesma etapa. Se uma parte da liquidação falhar, nenhum dos dois se move.

</FlowScene>

Consulte [Liquidação](/pt/blockchain/financial-instruments.md#settlement) para ver um exemplo completo em Rust. Na linha de comando, o vendedor liquida com:

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

O ID da liquidação une a sua referência e a conta do proprietário com um `$`. Ele só pode ser bem-sucedido uma vez; portanto, um envio repetido não pode liquidar a negociação duas vezes. As duas últimas opções gravam uma prévia `sese.023` da liquidação para sistemas que usam mensagens ISO 20022. Elas não alteram o que o livro-razão faz.

Para trocar duas moedas, use pagamento contra pagamento (PvP) com `iroha app settlement pvp`.

## Manter os dois sistemas separados {#keep-the-two-systems-apart}

Muitas vezes, uma central depositária e um banco central não podem compartilhar um único livro-razão. Dê a cada um seu próprio [espaço de dados](/pt/blockchain/lanes-and-dataspaces.md) na SORA Nexus, com regras e saldos próprios. Uma liquidação ainda pode abranger os dois:

- [Liquidação privada atômica](/pt/get-started/atomic-private-settlement.md) liquida partes que estão em espaços de dados privados diferentes e mantém os valores privados.
- [Pistas e espaços de dados](/pt/blockchain/lanes-and-dataspaces.md) explica como uma transação pode alterar vários espaços de dados em conjunto.

## Conectar sistemas existentes {#connect-existing-systems}

O Torii tem uma ponte ISO 20022 com um perfil `securities-csd`. Ela aceita estas mensagens de valores mobiliários:

| Mensagem | Finalidade |
| --- | --- |
| `sese.023` | Instrução de liquidação |
| `sese.024` | Status da liquidação |
| `sese.025` | Confirmação da liquidação |
| `colr.012` | Substituição de garantia |

A ponte verifica cada mensagem em relação aos dados de referência que o operador fornece, como o instrumento financeiro, o local de negociação e as contas de liquidação. Ela registra a mensagem e o status dela, mas não se conecta sozinha a uma rede CSD ou RTGS. Um operador deve manter essa conexão. Consulte [Ponte ISO 20022](/pt/reference/torii-endpoints.md#iso-20022-bridge).

## Antes de entrar em produção {#before-you-go-live}

- Teste uma falha na parte de pagamento e verifique se o valor mobiliário não foi movimentado.
- Teste um consentimento ausente e um valor alterado. Ambos devem fazer a liquidação falhar.
- Reconcilie os dois ativos com os registros da CSD e do sistema RTGS.
- Decida quem pode bloquear uma conta e teste esse controle.
- Conclua a [Preparação para o lançamento](/pt/guide/best-practices/release-readiness.md).
