---
translation_locale: pt
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Contratos Inteligentes {#smart-contracts}

Iroha transações executam `Executable` cargas úteis. O modelo de dados atual suporta:

- `Executable::Instructions`: um conjunto ordenado de operações de Instrução Iroha
- `Executable::ContractCall`: uma chamada por referência para uma instância de contrato implantada
- `Executable::Ivm`: bytecode da VM Iroha
- `Executable::IvmProved`: Iroha VM bytecode com uma sobreposição de instrução pré-computada e compromissos de prova

Kotodama é a linguagem de contrato inteligente de alto nível de Iroha. Um arquivo fonte `.ko` é compilado em bytecode determinístico IVM, normalmente armazenado como um artefato `.to` para implantação. Kotodama visa apenas IVM. Não visa RISC-V nem WebAssembly.

Cada diagnóstico do compilador tem um código estável, explicado na referência de [diagnósticos do Kotodama](/pt/reference/kotodama-diagnostics.md).

O primeiro lançamento suporta apenas a versão 1 do ABI. A política de syscall e ponteiro-ABI é um único contrato incondicional V1 aplicado pela admissão e execução; não há modo alternativo de tempo de execução de software.

## Trabalhando com registros {#working-with-records}

Mantenha cada entidade armazenada em um registro. Leia-o uma vez em uma vinculação `var`, atualize seus campos e armazene o registro de volta explicitamente.

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` rejeita um valor ausente com esse erro. O campo de uma entrada de mapa não pode ser atribuído no local, portanto `Values[id].value = ...` é rejeitado; em vez disso, copie, altere e armazene o registro. A permissão `CounterAdmin`, com escopo de instância, protege ambas as gravações. A conta proprietária atual ou um detentor dessa permissão exata pode concedê-la aos chamadores como `CanUseContractPermission` com o endereço `contract` implantado e `permission: "CounterAdmin"`.

## Quando Usar Contratos Inteligentes {#when-to-use-smart-contracts}

Use instruções normais quando a transação puder ser expressa diretamente:

- registrar ou cancelar o registro de objetos
- emitir, queimar ou transferir ativos
- atualizar metadados
- conceder ou revogar permissões
- executar um gatilho
- definir parâmetros na blockchain

Use um contrato inteligente quando a transação precisar de lógica empacotada que seja difícil de expressar como uma sequência de instruções estática, ou quando uma instância de contrato implantada deva ser chamada por referência.

## IVM Executáveis {#ivm-executables}

`Executable::Ivm` carrega bytecode bruto IVM. Os nós executam esse bytecode dentro dos limites de tempo de execução do software configurados para a cadeia. Mantenha o bytecode pequeno e determinístico; contratos fazem parte da execução da transação e, portanto, afetam o consenso.

`Executable::IvmProved` destina-se a fluxos que carregam comprovação. Ele transporta:

- IVM bytecode
- uma sobreposição de instrução determinística
- um compromisso com eventos de execução
- um compromisso com a política de gás

A prova vincula a sobreposição ao bytecode executado. Dependendo da política do pipeline de processamento, os validadores podem verificar a prova e reproduzir a execução como uma verificação de segurança adicional.

## Chamadas de sistema da IVM {#ivm-syscalls}

O bytecode da IVM invoca o hospedeiro por meio de chamadas de sistema numeradas. As chamadas de sistema da versão 1 da ABI abaixo são geradas a partir do código-fonte fixado do Iroha.

::: details Chamadas de sistema da versão 1 da ABI

```generated-reference
ivm-syscalls
```

:::

## Chamadas de Contrato Implantado {#deployed-contract-calls}

`Executable::ContractCall` invoca uma instância de contrato implantado pelo endereço. Use isso quando o código do contrato estiver registrado separadamente e as transações devem chamá-lo por referência em vez de carregar o bytecode toda vez.

## Ciclo de Vida e Propriedade do Contrato {#contract-lifecycle-and-ownership}

Todo endereço implantado mantém um registro `ContractLifecycleControlV1`, inclusive enquanto o contrato está inativo. O registro contém a procedência imutável da primeira implantação, o proprietário atual e o pendente, qualquer delegação revogável ao Parlamento, o hash criptográfico do código ativo, uma revisão de comparação e troca diferente de zero e qualquer suspensão de emergência mantida. Uma implantação direta torna a conta implantadora a proprietária e a registra como origem da implantação. Uma implantação pelo Parlamento torna o Parlamento o proprietário e registra como procedência seu proponente, o ID do conteúdo da proposta e o ID da tentativa de governança bem-sucedida.

A implantação bruta em um espaço de nomes protegido é rejeitada. Os endereços nesse espaço são criados apenas pelo caminho certificado de implantação do Parlamento.

O proprietário do ciclo de vida é uma conta ou o Parlamento. Uma conta proprietária usa `OfferContractOwnership` e pode retirar a oferta com `CancelContractOwnershipOffer`. O Parlamento, como proprietário, usa as ações certificadas `OfferOwnership` e `CancelOwnershipOffer`. Uma conta pendente aceita com `AcceptContractOwnership`, e o Parlamento pendente aceita por meio da ação certificada `AcceptParliamentOwnership`. Aceitar uma oferta remove qualquer delegação ao Parlamento. O registro de uma conta não pode ser cancelado enquanto ela for proprietária de um contrato ou for a proprietária pendente de uma oferta em aberto.

Uma conta proprietária pode permitir que o Parlamento ative ou desative o contrato e depois revogar essa delegação, mas a delegação nunca permite que o Parlamento transfira a propriedade nem altere a delegação. As alterações em contratos de propriedade do Parlamento e a aceitação pelo Parlamento são promulgadas por meio de efeitos de governança certificados.

As instruções brutas `ActivateContractInstance` e `DeactivateContractInstance` estão disponíveis apenas para o proprietário da conta atual. Elas devem conter o `expected_revision` exato do registro; revisões antigas ou zeradas falham ao fechar. A ativação bruta não pode criar um registro de ciclo de vida, e ela valida o artefato registrado, o manifesto técnico e ABI antes de alterar `active_code_hash`. A desativação limpa o hash criptográfico do código ativo, mas mantém a propriedade e a proveniência. Cada transição de ciclo de vida bem-sucedida avança a revisão e emite o estado completo posterior.

A ativação também pode preparar um gancho de ciclo de vida declarado no manifesto de estágio um. Uma primeira ativação cujo manifesto técnico contém um ponto de entrada `EntryPointKind::Hajimari` (`hajimari`/`始まり`) prepara `Hajimari`. Reassociar um endereço ativo ao código cujo manifesto técnico contém um ponto de entrada `EntryPointKind::Kaizen` (`kaizen`/`改善`) estágios `Kaizen`. A associação muda imediatamente, mas o contrato não está pronto: toda chamada `Kotoage` e `View` é rejeitada até que o hook em estágio exato seja bem-sucedido. Outra ativação também é rejeitada enquanto um hook está pendente.

Invoque o hook preparado com `Executable::ContractCall` no mesmo endereço de contrato e com o novo hash criptográfico do código, usando exatamente o ponto de entrada `hajimari` ou `kaizen` e os argumentos declarados em seu manifesto. O chamador deve deter a permissão `CanInvokeContractEntrypoint` com escopo de endereço e seletor para esse hook; a propriedade por si só não autoriza a chamada. A conta proprietária atual do ciclo de vida, um detentor dessa permissão exata, um gerenciador de código de contratos inteligentes ou o gênesis podem concedê-la. O marcador pendente contém um `transition_id` determinístico gerado pelo tempo de execução e o novo `code_hash`; um marcador `Kaizen` também contém `previous_code_hash`. Os clientes não calculam nem enviam `transition_id`. Um hook bem-sucedido consome o marcador de forma atômica, enquanto um hook que falha o deixa pendente para uma nova tentativa posterior.

Uma proposta do Parlamento de nível de emergência pode impor uma suspensão por no máximo 3,600 blocos quando vincula a revisão atual, o hash criptográfico do código e um resumo criptográfico de incidente diferente de zero. Seu certificado do Júri de Políticas precisa de votos a favor de pelo menos dois terços dos assentos originais. A suspensão não altera o código, a propriedade nem a delegação. Chamadas diretas e apoiadas por gatilhos ficam bloqueadas desde a altura de imposição até a altura de expiração, sem incluí-la. A expiração restaura a execução, mas não apaga a suspensão. Uma ação certificada `CompleteEmergencyHoldRetrospective` deve posteriormente vincular os IDs exatos das suspensões e o resumo criptográfico, além de uma raiz de constatações diferente de zero, antes que o registro seja liberado; outra suspensão não pode ser imposta enquanto essa retrospectiva permanecer pendente.

Quando o aplicativo API está habilitado, leia o estado retido com `GET /v1/gov/contracts/{contract_address}`. Seu campo `found` significa que existe um registro de ciclo de vida, não que o endereço atualmente tenha código ativo.

## Orientação Operacional {#operational-guidance}

- Mantenha os contratos determinísticos. O comportamento do contrato não deve depender do tempo do relógio local, do estado do sistema de arquivos do host, de chamadas de rede ou de outras entradas locais de pares.
- Mantenha os payloads compactos. Bytecode grande aumenta o tamanho da transação e o custo de propagação do bloco.
- Prefira instruções digitadas para alterações simples no livro-razão da blockchain. Elas são mais fáceis de auditar e mais baratas de executar.
- Trate as permissões de atualização e registro de contrato como controles operacionais de alto risco.

Veja também:

- [Instruções](/pt/blockchain/instructions.md)
- [Gatilhos](/pt/blockchain/triggers.md)
- [Permissões](/pt/blockchain/permissions.md)
- [Esquema do modelo de dados](/pt/reference/data-model-schema.md)
