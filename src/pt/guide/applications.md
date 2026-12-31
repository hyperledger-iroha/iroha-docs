---
translation_locale: pt
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# Crie um aplicativo {#build-an-application}

Execute seis pequenos aplicativos com Node.js 24. Cada um começa com dados de exemplo locais e verifica seu resultado. Em seguida, siga as receitas vinculadas para substituir os dados de exemplo por operações contábeis. Comece cada exercício de gravação em uma nova rede local.

[Iniciar uma rede local](/pt/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">Baixe os exemplos</a>

## Pontos de fidelidade {#loyalty-points}

Execute o primeiro exemplo no diretório de download. Emita 100 pontos, conceda 25 a um cliente e resgate 10. O emissor fica com 75 e o cliente fica com 15. O estoque restante é 90.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[Registre-se e crie um ativo de pontos](/pt/cookbook/fungible-assets.md)

Use uma conta de cliente separada. Após a premiação, deixe o cliente autorizar o resgate. Compare os saldos e o fornecimento total após a queima. Verifique quem pode emitir pontos com uma segunda conta sem permissão do Mint.

[Conceder permissões com escopo definido](/pt/cookbook/permissions-and-roles.md)

## Ingressos digitais {#digital-tickets}

Emitir um bilhete numerado e transferi-lo ao hóspede. Na porta, verifique o atual proprietário e registre a admissão uma vez. A segunda verificação deve falhar.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[Registre-se e transfira um ingresso](/pt/cookbook/nfts.md)

Mantenha a decisão de admissão em uma única operação atômica. Serialize varreduras em um portão ou aplique a regra em um contrato para vários portões. Aguarde a admissão registrada antes de abrir o portão.

[Crie e teste um contrato](/pt/cookbook/smart-contracts.md)

## Mercado {#marketplace}

Reserve 12 tokens para um pedido. Libere-os ao vendedor após a entrega ou devolva-os ao comprador no cancelamento. Experimente os dois caminhos e verifique se o depósito não pode pagar duas vezes.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[Abra e inspecione um depósito](/pt/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

Armazene a referência do pedido com o identificador de garantia. Após a liberação, verifique o estado final e o saldo do vendedor. Um reembolso após liquidação é um pagamento separado vinculado ao recibo original.

[Emitir um reembolso](/pt/blockchain/payments.md)

## Aprovações do Tesouro {#treasury-approvals}

Crie três signatários com pesos 1, 1 e 2. Exija um total de 3. Os dois primeiros não podem autorizar um pagamento sozinhos. Repetir uma assinatura não acrescenta peso.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[Registre uma política e aprove uma proposta](/pt/cookbook/multisig.md)

Financie o tesouro, substitua a instrução de metadados de exemplo por uma transferência e revise o hash exato da instrução antes da aprovação. Verifique o saldo do destinatário quando o limite for atingido.

## Check-out da carteira {#wallet-checkout}

Emparelhe a carteira com uma sessão de checkout. Mostre a quantidade e o destino. A recusa deve deixar o pedido sem pagamento. Após a aprovação, armazene o hash da transação com o pedido.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[Conecte um navegador e uma carteira](/pt/cookbook/wallet-connect.md)

Tente recusar primeiro. Em seguida, envie um pagamento aprovado e compare seu recibo com o valor solicitado e o destino antes de finalizar o pedido.

## Monitor de pagamento {#payment-monitor}

Assista a dois pagamentos. Desconecte após o primeiro, reproduza uma duplicata e recupere o segundo dos registros armazenados. Conte cada pagamento bem-sucedido uma vez.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[Inscreva-se em eventos ao vivo](/pt/cookbook/stream-events.md)

Abra o stream antes do envio. Persista o último bloco processado e o hash da transação. Após reconectar, reconcilie todos os blocos ausentes e ignore hashes duplicados. Confirme o resultado antes de creditar um pedido.

[Verifique a transação armazenada](/pt/cookbook/submit-and-verify-transactions.md)
