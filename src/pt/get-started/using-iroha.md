---
translation_locale: pt
translation_source: /get-started/using-iroha.md
translation_source_hash: abb5c1f8a927357f23c3430de14602a5aa526caa23c0f526f3b98d3480ae6549
translation_status: machine-validated
translation_engine: google-translate
---

# Usando Iroha {#using-iroha}

Iroha registra quem possui um ativo e quais transferências foram bem-sucedidas. Uma carteira permite revisar solicitações e autorizá-las com sua conta. Você pode praticar aqui sem criar uma conta ou movimentar fundos.

## Escolha uma rede {#choose-a-network}

Use Taira para praticar com o teste XOR. Minamoto usa XOR real. Cada rede possui saldos separados. Verifique a rede em ambas as carteiras antes de enviar qualquer coisa.

Em uma carteira compatível com Taira, crie uma conta de teste separada. Caso a carteira ofereça um faucet, utilize-a para solicitar XOR de teste. Verifique a rede e o valor antes de assinar. Aguarde o saldo aparecer.

[Resgatar XOR da rede de testes · CLI](/pt/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Receber um pagamento {#receive-a-payment}

Abra a conta de recebimento em sua carteira e compartilhe seu endereço público I105. Copie exatamente o endereço inteiro, incluindo letras maiúsculas e caracteres japoneses. Nunca compartilhe uma chave privada ou frase de recuperação.

Um alias é um nome legível para uma conta. Peça ao remetente para comparar o endereço que a carteira dele resolve com o seu.

<AddressInspector />

As cores separam o prefixo da rede, o identificador da conta e a soma de verificação. Este diagrama mostra apenas as peças. Use sua carteira para validar o endereço e confirmar o destinatário separadamente.

## Conecte uma carteira e envie {#connect-a-wallet-and-send}

1. Abra um aplicativo confiável. Verifique seu nome e as permissões solicitadas antes de aceitar uma conexão.
2. Escolha o ativo e o valor. Compare o endereço completo do destinatário e a rede na carteira com o destino pretendido.
3. Verifique quem paga a taxa e a cobrança máxima. Recuse qualquer solicitação inesperada. Aprovar uma conexão e aprovar um pagamento são decisões separadas.
4. Aprove uma vez e salve o hash da transação. Desconecte o aplicativo quando terminar.

Uma taxa é paga pelo processamento da solicitação. Se você enviar 1 XOR e pagar uma taxa de 0.01 XOR, gastará 1.01 XOR e o destinatário receberá 1 XOR.

## Pratique uma transferência {#practice-a-transfer}

Escolha um resultado e percorra uma transferência simulada de um token de teste. Os saldos e taxas são exemplos. Nenhum pedido sai desta página.

<PaymentPractice />

## Meu pagamento chegou? {#did-my-payment-arrive}

Procure o hash original na rede correta. Verifique o resultado da transação e o saldo do ativo exato na conta receptora. Se a carteira perder a conexão, verifique o mesmo hash antes de enviar novamente.

[Verifique uma transação de teste](/pt/get-started/explore.md#read-a-block)

[Obtenha ajuda com uma falha no pagamento](/pt/help/overview.md)

[Saiba como funcionam as contas e os aliases](/pt/blockchain/accounts.md)
