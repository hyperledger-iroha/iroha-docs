---
translation_locale: pt
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Patrocinar taxas para um espaço de dados privado {#sponsor-fees-for-a-private-dataspace}

O patrocínio de taxas permite que os usuários enviem transações sem ter XOR. O usuário continua assinando a transação. A seção de taxas assinada indica um programa de patrocínio, e o livro-razão retira a taxa do saldo que o patrocinador colocou nesse programa.

Um programa de patrocínio é um registro na cadeia que pertence a uma conta. Ele tem:

1. uma revisão, que é um conjunto fixo de regras e limites de gasto
2. um cofre, que é um saldo reservado somente para esse programa
3. usuários inscritos, que podem debitar taxas dele

Um cliente seleciona um programa e uma revisão exatos:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Se o patrocinador não puder pagar, a transação será rejeitada. O livro-razão nunca cobra do usuário no lugar dele.

Esta página mostra dois padrões comuns:

- **Escritas gratuitas para o usuário**: o patrocinador paga XOR e o usuário não paga nada.
- **Taxas em token local**: o usuário paga ao patrocinador em um token da aplicação, e o patrocinador paga à rede em XOR.

::: warning O patrocínio funciona apenas no livro-razão global
Um espaço de dados privado que executa sua própria raiz de livro-razão continua vinculado à SORA Nexus, mas define sua própria moeda de taxas, que só existe dentro desse espaço de dados, e rejeita programas de patrocínio. Os usuários dele precisam ter essa moeda.
:::

Teste primeiro o patrocínio na Taira ou em uma rede de testes privada. Um novo espaço de dados privado é uma mudança na SORA Nexus que cabe aos operadores e à governança; ele não é criado pela configuração do cliente.

## Valores de exemplo {#example-values}

Os comandos abaixo usam estes marcadores:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

Use IDs de conta I105 canônicos, a menos que sua implantação tenha aliases de conta ativos para as mesmas contas.

## 1. Preparar o espaço de dados {#_1-prepare-the-dataspace}

Comece pelo catálogo do espaço de dados privado e pelo roteamento descritos em [Conectar-se aos espaços de dados da SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). Um trecho destinado ao operador tem esta aparência:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

Uma pista é `public` ou `restricted`. O ID do espaço de dados é derivado de `manifest_hash`. Uma regra de roteamento corresponde a uma conta exata, a um nome de instrução ou a ambos.

Uma entrada no catálogo de espaços de dados não cria uma raiz com assinatura independente. Um espaço de dados com sua própria raiz continua vinculado à SORA Nexus, mas tem sua própria moeda de taxas e política confirmadas; os cofres públicos de patrocínio não podem autorizar as taxas dessa raiz privada. Estabeleça a raiz de execução antes de projetar o patrocínio.

Antes de passar às transações de usuários, verifique se:

- a pista privada aparece na resposta `/status` do nó
- as contas de usuário são admitidas pelo seu fluxo de cadastro privado
- a conta do patrocinador existe
- a política de taxas da rede indica uma conta de custódia de patrocinadores (etapa 5)

## 2. Registrar ativos no espaço de dados {#_2-register-assets-in-the-dataspace}

Registre as definições de ativos que os usuários terão no espaço de dados privado antes de integrá-las à lógica da aplicação. Para o padrão de taxa em token local, o tutorial usa `usage#billing.team`:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Primeiro, configure o domínio e o arrendamento SNS que detêm o namespace do ativo. Crie uma intenção `AliasSetupPlanRequestV1` sem segredos para `$BILLING_DOMAIN`, incluindo o ID numérico do espaço de dados `team`, o proprietário canônico, o prazo do arrendamento e a proteção da cotação atual:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Em seguida, registre a definição de ativo. O `--id` canônico é o ID da definição de ativo no nível da rede. O alias é o que os desenvolvedores e os usuários finais devem usar no código do espaço de dados:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

Cunhe ou transfira o token local para um usuário durante o cadastro:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Verifique o saldo do usuário:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Use o mesmo padrão para os ativos de aplicação no espaço de dados. Registre uma definição de ativo por token, dê a cada uma um alias do espaço de dados e refira-se ao alias no código do SDK em vez de fixar no código os IDs canônicos das definições de ativos.

## 3. Registrar aliases de usuários {#_3-register-user-aliases}

As contas continuam sendo IDs de conta I105 canônicos. Os nomes exibidos aos usuários são aliases de conta, e os aliases devem ser handles não confidenciais, como `alice@team` ou `alice@members.team`. Não use números de telefone nem endereços de e-mail como aliases. Eles pertencem ao fluxo de identificadores privados da próxima seção.

A configuração de aliases usa o mesmo planejador declarativo da configuração de domínios. Faça com que o SDK ou o serviço de cadastro crie uma intenção `AliasSetupPlanRequestV1` sem segredos cuja entrada de alias de conta aponte para `$USER`, selecione o papel principal, fixe o ID numérico do espaço de dados e contenha a proteção da cotação atual do arrendamento. Depois, planeje-a e aplique-a como uma única transação atômica:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

Se o usuário não deve pagar XOR, use o serviço de cadastro aprovado que dá suporte a patrocinadores para montar e enviar a transação de configuração. Não divida a aquisição do arrendamento e o vínculo do alias em transações de aplicação independentes.

Depois que o alias for vinculado, verifique-o pela CLI:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Para criar contas novas, prefira um serviço de cadastro que monte `NewAccount` com um `uaid` estável e, se necessário, um `label` inicial. O comando simples `account register --id` registra apenas o ID canônico da conta.

## 4. Manter números de telefone e endereços de e-mail privados {#_4-keep-phone-numbers-and-email-addresses-private}

Um alias de conta é um handle público e não deve conter um número de telefone ou endereço de e-mail privado. Mantenha os dados de contato privados fora dos metadados de transações, dos logs e do estado mundial.

Se os usuários precisarem ser encontrados por número de telefone ou endereço de e-mail, use uma [declaração de identificador RAM-LFE](/pt/blockchain/ram-lfe.md#claim-an-identifier). Ela armazena no livro-razão apenas um identificador opaco, mas o proprietário da política e o nó que atende a requisição veem o valor bruto. Declarações sobre entradas criptografadas não estão disponíveis. O patrocínio de taxas não depende desta etapa.

## 5. Verificar a política de taxas {#_5-check-the-fee-policy}

As taxas são estado da cadeia, não configuração do nó. O gênesis define um parâmetro personalizado chamado `root_fees_v1`:

| Campo | Significado |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Moeda das taxas. No livro-razão global, é o XOR da rede |
| `fee_sink_account_id` | Conta que recebe as taxas que são transferidas em vez de queimadas |
| `sponsor_vault_custody_account_id` | Conta que guarda os saldos de todos os programas de patrocínio |
| `successful_claim_fee_exempt_authorities` | Contas que não pagam taxa por um resgate público de XOR bem-sucedido |
| `base_fee` | Cobrança por cada transação comum |
| `per_byte_fee` | Cobrança por cada byte da transação assinada |
| `per_instruction_fee` | Cobrança por cada instrução nativa |
| `per_gas_unit_fee` | Cobrança por cada unidade medida de gás de execução |

O modelo de gênesis do SORA Nexus define `per_instruction_fee` como `0.001`, `per_gas_unit_fee` como `0.00005` e as outras duas tarifas como `0`. A governança pode alterar as tarifas e a conta de destino das taxas; a mudança vale a partir do próximo bloco. A moeda e a conta de custódia dos patrocinadores não podem mudar depois do gênesis.

A taxa de rede é queimada. Uma transação bem-sucedida paga pelo trabalho que realizou, nunca mais do que o limite que assinou. Uma transação rejeitada durante a execução também paga pelo seu trabalho. Uma transação recusada na admissão não paga nada.

## 6. Criar e financiar o patrocinador {#_6-create-and-fund-the-sponsor}

Gere um par de chaves para o patrocinador, se necessário:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Converta a chave pública no formato de conta da sua rede:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Registre a conta do patrocinador pelo seu fluxo de cadastro privado:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Envie XOR ao patrocinador a partir de uma tesouraria, de uma conta de resgate ou de outra conta com fundos:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Os ativos do cofre do patrocinador devem usar a política de saldo `Global`. Financiar apenas a conta comum do patrocinador não financia o cofre isolado do programa, e um programa não pode consumir o saldo de outro programa.

Para ensaios na Taira, use o faucet público como mostrado em [Obter XOR da rede de testes na Taira](/pt/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### Escrever a revisão {#write-the-revision}

Salve as regras e os limites como `revision.json`. Esta revisão paga por transferências do token da aplicação e por mensagens de log, e somente para usuários inscritos:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- Uma regra lista operações exatas. Não há curinga, e uma regra de negação correspondente prevalece sobre uma regra de permissão. Os seletores também podem indicar um contrato implantado com seu hash de código e seus pontos de entrada, o hash exato de um programa IVM ou operações multisig.
- `per_transaction` é o máximo que uma transação pode custar. Os outros limites se aplicam a um bloco, ao programa inteiro e a um usuário em uma época de `epoch_length_blocks`. Os quatro devem ser maiores que zero.
- `reserve_floor` é o saldo que o patrocínio não pode usar.
- Uma revisão não pode ser editada. Para mudar uma regra ou um limite, prepare a revisão 2.

### Criar, financiar e ativar o programa {#create-fund-and-activate-the-program}

O patrocinador assina estas cinco instruções, nesta ordem. A CLI não tem um comando específico para elas, por isso este exemplo usa o SDK para Python:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` é a única conta que pode receber um saque do cofre. Ela deve estar registrada e não pode ser alterada depois. `activate_at_height` é o primeiro bloco em que a revisão pode entrar em vigor. A ativação é recusada, a menos que o programa tenha pelo menos um usuário inscrito ou seja o padrão de um espaço de dados e que seu cofre tenha pelo menos `reserve_floor` mais `per_transaction`.

Um patrocinador pode delegar esse trabalho. `CanManageFeeSponsorProgram` permite que outra conta gerencie todos os programas de um patrocinador. `CanEnrollFeeSponsorProgram` permite que uma conta inscreva e remova usuários em um programa. Somente o próprio patrocinador pode sacar.

## 7. Inscrever um usuário {#_7-enroll-a-user}

Inscreva no programa cada nova conta de usuário, por exemplo a partir do seu serviço de cadastro:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

Você pode inscrever um ID de conta antes que a conta exista. A primeira transação patrocinada dela pode então registrá-la, se uma regra permitir essa instrução. A inscrição não concede permissão para executar nenhuma instrução.

Para cobrir todos os usuários cujas transações são roteadas para o seu espaço de dados, defina o modo de elegibilidade da revisão como `enrolled_or_route_default` e peça aos operadores que indiquem o programa no catálogo de espaços de dados:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Uma regra de negação prevalece sobre uma regra de permissão. O `fee_sponsor_program_id` de um espaço de dados concede elegibilidade por padrão de rota somente se a revisão ativa permitir; a transação ainda precisa identificar o programa e a revisão exatos. A ativação pode ser adiada até expirarem as alocações pendentes da revisão anterior.

Em serviços de cadastro, registre em log:

- conta do usuário
- o programa de patrocínio e a revisão
- espaço de dados ou aplicação
- chamado de aprovação ou decisão de governança

## 8. Enviar uma transação patrocinada {#_8-submit-a-sponsored-transaction}

Selecione o programa com as opções globais de taxa:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Todo envio segue a mesma sequência. A CLI e os utilitários do SDK a executam para você:

1. Monte a transação exata, ainda não assinada, com o programa e a revisão.
2. Assine `POST /v1/fees/quote` com a chave do usuário. O nó responde com as cobranças, a capacidade restante do programa e um máximo para cada cobrança.
3. Coloque esses máximos na transação, assine-a e envie-a.

Uma cotação não reserva dinheiro. O nó verifica novamente quando admite a transação e então reserva o máximo assinado até que o bloco seja definitivo.

| SDK | Selecionar o patrocinador | Cotar e assinar | Ler o programa |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Não coloque configurações de taxa nos metadados da transação. As chaves `fee_sponsor`, `gas_asset_id` e `gas_limit` são rejeitadas.

## Padrão 1: usuários não pagam taxas {#pattern-1-users-pay-no-fees}

Use este padrão quando a aplicação ou o operador absorver todas as taxas de rede.

Lista de verificação para desenvolvedores:

1. Mantenha inalterada a carga útil normal da transação do usuário.
2. Selecione o programa de patrocínio e a revisão como pagador da taxa.
3. Faça a cotação e depois assine como o usuário.
4. Envie pela rota do espaço de dados privado.

A conta do usuário não precisa de saldo de XOR. O cofre do programa deve manter XOR suficiente acima de `reserve_floor` para cobrir as taxas.

## Padrão 2: usuários pagam com um token local {#pattern-2-users-pay-a-local-token}

Use este padrão quando os usuários não devem ter XOR, mas o espaço de dados ainda quer uma taxa interna da aplicação, um gasto de créditos ou um token de cota.

Neste padrão, o token local é um pagamento da aplicação. Ele não é o ativo da taxa de rede. O patrocinador continua pagando a taxa de rede em XOR.

Por exemplo, use um token local no espaço de dados privado:

```text
usage#billing.team
```

Forneça `usage#billing.team` aos usuários durante o cadastro, a renovação da assinatura recorrente ou a alocação de cotas. Em seguida, torne atômica a transação do usuário:

1. transferir tokens locais do usuário para o patrocinador
2. executar a operação solicitada da aplicação
3. selecionar o programa de patrocínio para que o patrocinador pague em XOR

Um teste rápido mínimo pela CLI é apenas a transferência do token local patrocinada em XOR:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

Em uma aplicação real, não envie o pagamento em token local como uma transação separada sem garantia de execução. Monte uma única transação assinada que contenha tanto o pagamento quanto a instrução de negócio, ou exponha um ponto de entrada de contrato que cobre o token local antes de aplicar a operação de negócio.

Mantenha a política de conversão na sua aplicação ou no seu contrato:

- quantas unidades do token local cada operação custa
- como a entrada de tokens locais se traduz em recargas de XOR do patrocinador
- o que acontece quando o saldo do usuário é baixo demais
- o que acontece quando o cofre ou o orçamento do programa se esgota

Cada instrução da transação deve corresponder a uma regra de permissão da revisão do programa, inclusive a transferência do token.

## Depurar transações patrocinadas com falha {#debug-failed-sponsored-transactions}

Uma rejeição traz um código estável, se uma nova tentativa pode ajudar, a altura do livro-razão e o programa e a revisão:

| Código | O que verificar |
| --- | --- |
| `program_not_found`, `revision_not_found` | O ID do programa ou o número da revisão na requisição. |
| `program_not_active`, `revision_not_active` | O programa está em preparação, pausado ou em encerramento, ou outra revisão está ativa. |
| `beneficiary_not_eligible` | O usuário não está inscrito, e a rota não tem um programa padrão correspondente. |
| `operation_not_allowed`, `operation_denied` | Nenhuma regra de permissão corresponde a uma instrução, ou uma regra de negação corresponde. |
| `fee_asset_not_covered` | A revisão não tem orçamento para a moeda da taxa. |
| `program_transaction_limit_exceeded` | A taxa está acima de `per_transaction`. |
| `program_block_budget_exhausted` | Aguarde o próximo bloco. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Aguarde a próxima época ou ative uma revisão com um limite maior. |
| `vault_insufficient` | Adicione fundos ao programa. O saldo deve ficar acima de `reserve_floor`. |
| `invalid_gas_limit`, `signed_limit_exceeded` | Limite de gas e valores máximos assinados, comparados com uma nova cotação. |
| `invalid_program_configuration` | O espaço de dados executa sua própria raiz de livro-razão, ou o registro do programa é inválido. |

Guarde o hash da transação original e os detalhes da rejeição de taxas ao investigar um envio de resultado ambíguo. Confirme o status antes de criar uma transação substituta.

Ao depurar o padrão 2, verifique também o XOR livre do patrocinador, que você usa para reabastecer o cofre, e o saldo de tokens do usuário:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## Operar o patrocinador {#operate-the-sponsor}

Trate o patrocinador como uma conta de tesouraria:

- manter chaves de patrocinador separadas para a rede de testes, a homologação e a rede principal
- emitir um alerta antes que o saldo do cofre chegue a `reserve_floor`
- definir limites compatíveis com o tráfego medido, com um `per_beneficiary_epoch` baixo
- limitar a frequência das escritas patrocinadas na sua aplicação ou no seu gateway
- cancelar a inscrição dos usuários quando eles saírem do espaço de dados
- conciliar os hashes das transações dos usuários, os pagamentos em tokens locais e o recibo de taxa em cada resultado de transação

Interrompa um usuário com `UnenrollFeeSponsorBeneficiary`. Interrompa o programa inteiro com `PauseFeeSponsorProgram`:

| Instrução | Efeito |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Rejeita novos patrocínios. O saldo do cofre pode ser sacado |
| `BeginCloseFeeSponsorProgram` | Começa a encerrar um programa pausado |
| `WithdrawFeeSponsorProgram` | Envia saldo do cofre para a conta de pagamento de um programa pausado ou em encerramento |
| `CloseFeeSponsorProgram` | Encerra o programa definitivamente. O nome dele não pode ser usado novamente |

O SDK para Python tem um construtor para cada uma, como `Instruction.pause_fee_sponsor_program`.

## Páginas relacionadas {#related-pages}

- [Conectar-se aos espaços de dados da SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md)
- [Operar o Iroha 3 pela CLI](/pt/get-started/operate-iroha-via-cli.md)
- [Ativos](/pt/blockchain/assets.md)
- [Permissões](/pt/blockchain/permissions.md)
- [Tokens de permissão](/pt/reference/permissions.md)
- [Política de taxas, ciclo de vida do programa e protocolo de cotação](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [Instruções tipadas do programa de patrocínio](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
