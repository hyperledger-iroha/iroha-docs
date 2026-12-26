---
translation_locale: pt
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Validadores e staking {#validators-and-staking}

Os validadores são os nós que propõem, verificam e finalizam os blocos. Em uma rede com prova de participação nomeada (NPoS), as contas se tornam elegíveis para operar um validador ao bloquear XOR. Outras contas podem apoiar um validador delegando a ele o próprio XOR. Esta página explica como participar, como funcionam as eleições e as recompensas, como sacar e o que acontece quando um validador viola as regras.

Esta página trata das redes cujo gênesis assinado seleciona o consenso NPoS, como a SORA Nexus. Em uma rede permissionada, os administradores escolhem os validadores e ninguém coloca tokens em stake. Consulte [Governar uma rede permissionada](/pt/blockchain/governance.md#governing-a-permissioned-network) e [Gerenciamento de nós](/pt/guide/configure/peer-management.md).

::: warning Situação da versão

O registro, o staking, as eleições, as recompensas financiadas e as penalidades estão implementados. A rotação de validadores entre épocas ainda não está qualificada para redes de produção.

:::

## Termos {#terms}

| Termo | Significado |
| --- | --- |
| Conta do validador | A conta proprietária do registro de um validador e do stake próprio dele |
| Identidade do nó | A chave de consenso do nó que vota por esse validador |
| Stake próprio | XOR que a conta do validador vincula a si mesma |
| Nomeação | XOR que outra conta delega a um validador |
| Época | Um número fixo de blocos entre eleições, 3.600 por padrão |
| Comitê | Os validadores que votam durante uma época |
| Escrow | A conta do livro-razão que guarda o XOR vinculado |
| Pista | Uma pista de execução. A pista `0` é a pista global, que elege o comitê principal |

Todo o stake usa o ativo XOR que o gênesis fixou para a rede. Os valores podem ter até nove casas decimais.

## Como as eleições funcionam {#how-elections-work}

<EpochTimeline>

1. O comitê atual vota durante a época `E`.
2. O último bloco da época `E` congela os candidatos e seleciona o próximo comitê.
3. Durante a época `E + 1`, os validadores selecionados preparam suas chaves.
4. Se todos estiverem prontos, eles votam a partir do início da época `E + 2`. Caso contrário, o comitê atual permanece.

</EpochTimeline>

Uma eleição leva duas épocas, para que os novos validadores possam preparar suas chaves antes de votar. Em uma eleição ao final da época `E`:

1. **Congelar os candidatos.** No último bloco da época `E`, o livro-razão lê os validadores registrados a partir do estado anterior a esse bloco.
2. **Filtrar.** Um candidato permanece no pool se seu registro cobrir toda a época de destino, se sua chave e sua prova de posse forem válidas e se seu stake próprio atingir `min_self_bond`.
3. **Classificar.** O livro-razão atribui a cada candidato restante uma posição calculada a partir de um hash da rede, da época, de uma semente aleatória e da identidade do nó. A semente vem do beacon aleatório de limiar da rede.
4. **Selecionar.** Os candidatos mais bem classificados formam o próximo comitê, até o limite de `max_validators`. O tamanho do comitê é sempre `3f + 1`: 4, 7, 10 e assim por diante, até 31.
5. **Preparar.** Durante a época `E + 1`, os validadores selecionados criam suas chaves compartilhadas do beacon e provam que as possuem.
6. **Ativar ou manter.** No final da época `E + 1`, o comitê atual certifica o resultado. Se todos os validadores selecionados estiverem prontos, o novo comitê vota na época `E + 2`. Se faltar algum, o comitê atual permanece.

O stake torna um validador elegível. Ele não compra votos extras nem chances melhores: todos os candidatos elegíveis têm a mesma chance, e cada membro do comitê tem um voto.

Por exemplo, suponha que 12 candidatos sejam elegíveis e que `max_validators` seja 31. O livro-razão seleciona 10, porque 10 é o maior tamanho `3f + 1` que 12 candidatos podem preencher.

Um validador que não apresentou sua prova de prontidão recebe o status `AwaitingReadiness`. As novas eleições o ignoram até que seu proprietário renove o registro com `iroha app staking rebind`.

## Tornar-se validador {#become-a-validator}

Você precisa de um nó sincronizado, da chave privada de consenso dele e de uma conta de validador com XOR suficiente para o stake próprio e as taxas.

### 1. Preparar um plano {#_1-prepare-a-plan}

Todo pagamento de staking precisa de um plano monetário: um pequeno arquivo que fixa as contas exatas, o valor e a altura de expiração. Você o assina junto com a transação, portanto o livro-razão rejeita o pagamento se algum desses dados tiver mudado. Escreva sua solicitação em um arquivo:

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

Em seguida, peça o plano a um nó:

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

A resposta inclui o bloco observado, o seu saldo e o plano. Verifique-os e salve o objeto `plan.value` como `candidate-plan.json`. Esse comando apenas lê o livro-razão.

`valid_for_blocks` pode ser de no máximo uma época. Os outros tipos de operação são `Bond`, `FinalizeUnbond` e `ClaimRewards`.

### 2. Registrar {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

A altura de ativação deve corresponder à do plano. O arquivo de chave deve ser indicado por um caminho absoluto para um arquivo que só você possa ler (modo `0600`). O comando assina o registro com a chave do nó, portanto ninguém pode registrar o seu nó sem o seu consentimento.

`--delegation-limit-xor` e `--operator-commission-bps` definem os seus termos de delegação. O limite restringe a soma de todas as nomeações. A comissão é a sua parcela das recompensas antes do pagamento a quem tem stake, em centésimos de um por cento, portanto `500` equivale a 5%. Esses termos permanecem fixos durante o registro. Omita as duas opções para não aceitar nomeações.

### 3. Preparar-se para o comitê {#_3-prepare-for-the-committee}

O seu registro começa como `PendingActivation` e passa a `Active` na altura de ativação. Quando uma eleição seleciona você, seu nó deve participar da cerimônia de chaves durante a época seguinte. Acompanhe o progresso com:

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

Envie suas credenciais e sua prova de prontidão com `iroha app nexus public-lane committee-submit --file operation.json`. Para um comitê que começa na altura `H`, faça com que suas credenciais entrem em um bloco até `H - 3` e sua prova de prontidão até `H - 2`.

### Status do validador {#validator-statuses}

| Status | Significado |
| --- | --- |
| `PendingActivation` | Registrado, aguardando a altura de ativação |
| `Active` | Elegível para eleição |
| `AwaitingReadiness` | Não apresentou uma prova de prontidão e deve renovar o registro |
| `Exiting` | De saída, aguardando o horário de liberação |
| `Exited` | O horário de liberação passou e não resta nenhuma obrigação no comitê |
| `Slashed` | Penalizado e removido das novas eleições |

## Delegar a um validador {#delegate-to-a-validator}

Primeiro, leia os termos do validador:

```bash
iroha app nexus public-lane validators --lane 0
```

Prepare um plano `Bond` e, em seguida, assine a nomeação com os mesmos termos que o validador registrou:

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

Assinar os termos prova que você concordou com eles. O livro-razão rejeita uma nomeação quando os termos são diferentes, quando ela excederia o limite do validador ou quando o seu stake resultante fica abaixo de `min_nomination_bond`.

Um validador nomeado pode ser penalizado, e o seu stake também pode perder valor nesse caso. Leia [Penalidades](#penalties) antes de delegar.

## Recompensas {#rewards}

Os validadores ganham com as taxas que os usuários pagam. O protocolo não cria novo XOR para recompensas.

1. Segundo a política governada de taxas de validação, a rede cobra pelos pagamentos feitos no ativo de pagamento da política.
2. Um contrato governado converte as taxas coletadas em XOR.
3. O livro-razão coloca o XOR recebido em um pool de recompensas protegido e o divide conforme os blocos que cada validador atendeu em cada mês civil.
4. Para cada validador, a comissão é paga primeiro. O restante é dividido entre o validador e seus nomeadores na proporção do stake vinculado de cada um.

Por exemplo, um validador ganha 100 XOR em um mês. Ele tem 20% do stake vinculado, e dois nomeadores têm 30% e 50%:

| Comissão | Validador | Primeiro nomeador | Segundo nomeador |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

As recompensas se acumulam automaticamente para o stake que você tinha no momento. O stake que você está sacando deixa de render no bloco em que você agenda o saque.

Uma rede só paga recompensas depois que a governança coloca em vigor uma política de taxas de validação e uma configuração de distribuição. Consulte [Parlamento SORA](/pt/blockchain/governance.md#sora-parliament).

### Resgatar recompensas {#claim-rewards}

Verifique o seu saldo pelo Torii em `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>`. O campo `claimable` é verdadeiro quando o valor atinge o limiar de pagamento da política. Valores menores continuam reservados para você e seguem se acumulando.

Prepare um plano `ClaimRewards` e depois faça o resgate:

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

Somente o destinatário pode assinar um resgate. Os resgates não têm prazo.

## Sacar o stake {#withdraw-stake}

O saque exige duas transações, com um período de espera entre elas:

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

Escolha um hash de solicitação único e guarde-o, porque o segundo comando precisa dele. O horário de liberação deve ser pelo menos `unbonding_delay_ms` posterior à primeira transação. O livro-razão só faz o pagamento quando as duas condições são cumpridas:

- o horário de liberação passou
- o stake não pode mais ser penalizado pelos blocos que respaldou

A segunda condição pode demorar mais do que a primeira. Com os parâmetros padrão, ela acrescenta 10.800 blocos após o último bloco que o stake respaldou. Um saque já disponível não tem prazo.

Um saque parcial deve deixar uma nomeação de pelo menos `min_nomination_bond`. Caso contrário, saque tudo.

## Sair do conjunto de validadores {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

Uma saída remove o validador das eleições posteriores. Ela não encerra o serviço que já está agendado. Mantenha o nó em execução até que o comitê atual passe a função adiante: até lá, o validador ainda vota e ainda pode ser penalizado. Se nenhum comitê substituto estiver pronto, o atual permanece.

Em seguida, saque o stake próprio como descrito acima. Sacar o restante do stake próprio também inicia uma saída. O livro-razão só libera a identidade do nó depois que todo o stake do registro tiver sido pago. Para voltar mais tarde, registre-se com uma nova identidade de nó.

## Penalidades {#penalties}

Um validador é penalizado, ou sofre slashing, quando evidências assinadas provam que ele violou as regras de consenso.

| Evidência | O que o validador assinou |
| --- | --- |
| Equivocação de proposta | Duas propostas diferentes para a mesma altura e a mesma visão |
| Equivocação de voto | Dois votos diferentes na mesma rodada |
| Equivocação de timeout | Duas mensagens de timeout conflitantes para a mesma visão |
| Proposta inválida | Uma proposta cujos campos assinados violam o protocolo |
| Certificados conflitantes | Certificados Commit para blocos diferentes na mesma visão |

Dois certificados Commit de visões diferentes também provam uma falha de segurança, mas não mostram quem a causou. O livro-razão os registra sem aplicar penalidade. Estar offline não é evidência e não resulta em slashing.

### Da evidência à penalidade {#from-evidence-to-penalty}

1. Os nós trocam evidências pela rede de consenso. Não há uma transação nem uma API para enviá-las.
2. Um validador inclui a evidência em um bloco, e todos os validadores verificam as assinaturas. O livro-razão a registra com o status `pending`. A evidência é aceita até `evidence_horizon_blocks` após a infração.
3. Depois de `slashing_delay_blocks`, o livro-razão aplica a penalidade no início de um bloco e marca a evidência como `applied`. Nada pode cancelá-la.

A penalidade é `max_slash_bps` do stake que respaldava o validador na altura da infração. A política padrão nos modelos de gênesis é 10.000, ou seja, 100%. O stake próprio do validador paga primeiro. Os nomeadores dividem o que faltar na proporção de seu stake. O stake adicionado depois da infração não é afetado, mas o stake que está sendo sacado ainda pode sofrer slashing. Os fundos retirados pelo slashing vão para a conta de destino definida pela política. A penalidade também remove o validador das eleições posteriores.

Um operador pode ler as evidências registradas:

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

O modelo também define `SlashPublicLaneValidator` para penalidades manuais. O executor incorporado só a aceita no gênesis.

## Parâmetros {#parameters}

Dois parâmetros na cadeia controlam o staking. O gênesis define ambos.

`sumeragi_npos_parameters` controla as eleições e as evidências:

| Campo | Padrão | Significado |
| --- | --- | --- |
| `max_validators` | `31` | Maior tamanho do comitê, um valor `3f + 1` de 4 a 31 |
| `min_self_bond` | `1000` | Menor stake próprio que pode ser eleito |
| `min_nomination_bond` | `1` | Menor nomeação |
| `epoch_length_blocks` | `3600` | Blocos em uma época, fixo após o gênesis |
| `evidence_horizon_blocks` | `7200` | Por quanto tempo as evidências são aceitas, fixo após o gênesis |
| `slashing_delay_blocks` | `3600` | Espera antes de uma penalidade, fixa após o gênesis |

`public_lane_staking_v1` controla os fundos. Os valores abaixo são os padrões que as ferramentas de gênesis gravam:

| Campo | Padrão | Significado |
| --- | --- | --- |
| `min_validator_stake` | `1` | Menor stake inicial. `min_self_bond` também se aplica |
| `unbonding_delay_ms` | `0` | Tempo mínimo antes que um saque possa ser pago |
| `max_slash_bps` | `10000` | Penalidade, em centésimos de um por cento |
| `max_stake_shares_per_validator` | `256` | Contas com stake por validador |
| `max_pending_unbonds_per_share` | `8` | Saques abertos por conta com stake e validador |

As redes escolhem seus próprios valores. Por exemplo, o modelo de gênesis da Taira define `unbonding_delay_ms` como 1.814.400.000, o que equivale a 21 dias. Leia os valores em vigor com `iroha ledger parameter list all`.

A configuração `[nexus.staking]` de cada nó seleciona como as pistas obtêm validadores. As pistas públicas usam `public_validator_mode = "stake_elected"`, e as pistas restritas usam `restricted_validator_mode = "admin_managed"`.

## APIs e monitoramento {#apis-and-monitoring}

| Rota | Retorna |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | Validadores, nós, stake e status |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | Parcelas de stake e saques pendentes |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | Recompensas não resgatadas de uma conta |
| `POST /v1/nexus/staking/prepare` | Um plano exato para um pagamento de staking |
| `GET /v1/sumeragi/evidence` | Evidências registradas, para operadores |

As métricas úteis do Prometheus incluem `nexus_public_lane_validator_total`, `nexus_public_lane_validator_activation_total`, `nexus_public_lane_stake_bonded`, `nexus_public_lane_unbond_pending` e `nexus_public_lane_slash_total`.

As instruções de staking estão listadas no [código-fonte do modelo de dados](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs).

## Tópicos relacionados {#related-topics}

- [Consenso](/pt/blockchain/consensus.md)
- [Governança e atualizações do ambiente de execução](/pt/blockchain/governance.md)
- [Desempenho e métricas](/pt/guide/advanced/metrics.md)
- [Especificação do staking em pistas públicas](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
