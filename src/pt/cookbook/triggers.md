---
translation_locale: pt
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Gatilhos {#triggers}

## Resultado {#outcome}

Armazene um pequeno programa no livro-razão e execute-o depois. Você registrará um gatilho que pode ser executado três vezes, o executará uma vez, aguardará a finalidade Applied e confirmará a conclusão bem-sucedida dele no histórico de blocos confirmados.

## Pré-requisitos {#prerequisites}

- Uma rede local gerada em [Iniciar o Iroha](/pt/get-started/launch-iroha.md), com `./localnet/client.toml`, e a CLI `iroha` atual.
- A chave de operador da rede, para o histórico de conclusões. A rede gerada a armazena em `./localnet/runtime/operator-signer.key`.

Uma conta pode registrar, executar e remover os próprios gatilhos sem uma permissão especial. Para executar a receita na Taira, use `taira.client.toml` e leia a conclusão como descrito na etapa 3.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Passos {#steps}

### 1. Registrar um gatilho baseado em instruções {#_1-register-an-instruction-backed-trigger}

Um gatilho tem uma ação, um filtro que indica quando ele é executado, um número de repetições e uma autoridade. `--emit-instructions` exibe as instruções de um comando em vez de enviá-las; assim, você pode usar qualquer gravação da CLI como ação. Uma mensagem de log mantém este exemplo pequeno:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` cria um gatilho que só é executado quando alguém o chama. Os outros filtros são `time`, para um horário de início e um período opcional, e `data`, para eventos do livro-razão, como uma alteração em uma conta ou em um ativo.

A autoridade do gatilho autoriza as instruções dentro da ação. Ela é o signatário, a menos que você passe `--authority`.

### 2. Inspecionar a declaração antes da execução {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Confirme o principal de autorização I105, o filtro de execução, as repetições restantes e a instrução codificada única em `executable` antes de gastar outra taxa.

### 3. Executar e aguardar as duas camadas {#_3-execute-and-wait-for-both-layers}

A transação e a ação do gatilho têm resultados separados. `--wait` aguarda até que a transação esteja Applied. `--trace` também lê a conclusão do gatilho no histórico de blocos, o que exige a chave de operador:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Em uma rede na qual você não é operador, omita a chave e `--trace`. Inicie este comando em um segundo terminal antes de executar o gatilho:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Os clientes Rust montam as mesmas duas instruções tipadas. Aqui, `client` é um `iroha::blocking::Client` que assina como o `AccountId` em `authority`:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Verificar {#verify}

Leia a conclusão no histórico de blocos confirmados e inspecione o número de repetições já reduzido:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Pelo menos uma conclusão deve informar sucesso. O gatilho deve permanecer ativo, com duas execuções restantes. Um envio bem-sucedido sem uma conclusão bem-sucedida do gatilho não é verificação suficiente.

Remova o gatilho quando terminar:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Solução de problemas {#troubleshooting}

- `Can't register trigger owned by another account` significa que `--authority` indica uma conta diferente da do signatário. Isso exige `CanRegisterTrigger` para a conta indicada. Outra conta precisa de `CanExecuteTrigger` para executar o seu gatilho e de `CanUnregisterTrigger` para removê-lo.
- Uma transação pode atingir Applied enquanto a ação do gatilho informa uma falha. Leia o resultado e o erro da conclusão; em seguida, verifique as permissões da autoridade do gatilho para cada instrução incorporada.
- Um gatilho que não pode ser encontrado significa que o registro foi rejeitado ou que você está usando uma rede diferente.
- Um erro sobre a autoridade de operador significa que o arquivo da chave está ausente, que o caminho dele não é absoluto ou que o nó não aceita a chave.
- Quando as repetições chegam a zero, a rede remove o gatilho. Adicione mais antes disso com `trigger mint --id "$TRIGGER_ID" --repetitions 3` ou registre o gatilho novamente.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Testes de integração de gatilhos por chamada no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Testes de integração de eventos e gatilhos no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Execução de instruções de gatilhos no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Gatilhos](/pt/blockchain/triggers.md)
- [Exemplos de gatilhos](/pt/blockchain/trigger-examples.md)
- [Eventos](./stream-events.md)
