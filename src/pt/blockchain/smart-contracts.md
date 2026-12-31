---
translation_locale: pt
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 40c15ec03014623f020cfd24cfaa42a381f60300eab90e18f51bac6d1046f20d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Contratos inteligentes {#smart-contracts}

Um contrato inteligente é um programa que é executado na Iroha Virtual Machine (IVM) e altera o estado do livro-razão em uma transação. Você pode escrever um em Kotodama, implantá-lo e chamar suas funções, que são chamadas de *pontos de entrada*. Para implantar e chamar um contrato passo a passo, consulte [Compilar e implantar um contrato inteligente](/pt/cookbook/smart-contracts.md).

<FlowScene name="contract">

1. Você compila o código-fonte Kotodama para bytecode da IVM.
2. Uma transação de implantação armazena o bytecode no livro-razão e lhe atribui um endereço.
3. Um cliente assina uma transação que chama um ponto de entrada nesse endereço.
4. Cada validador executa o programa na IVM e obtém as mesmas mudanças de estado.
5. A chamada emite eventos que as aplicações podem acompanhar.

</FlowScene>

Uma transação contém uma única carga útil `Executable`:

- `Executable::Instructions`: um conjunto ordenado de Instruções Especiais do Iroha
- `Executable::ContractCall`: uma chamada por referência a uma instância de contrato implantada
- `Executable::Batch`: uma combinação ordenada de instruções e chamadas de contrato que têm sucesso ou falham juntas
- `Executable::Ivm`: bytecode da VM do Iroha

O modelo de dados também define `Executable::IvmProved`, para bytecode com uma prova de suas saídas. Nenhuma rede o aceita: o Torii rejeita uma transação desse tipo com `PRTRY:PROVED_EXECUTION_UNAVAILABLE`.

Kotodama é a linguagem de alto nível do Iroha para contratos inteligentes. Um arquivo-fonte `.ko` é compilado para bytecode determinístico da IVM, normalmente armazenado como um artefato `.to` para implantação. A Kotodama gera código somente para a IVM. Ela não gera código para RISC-V nem para WebAssembly.

Cada diagnóstico do compilador tem um código estável, explicado na referência de [diagnósticos do Kotodama](/pt/reference/kotodama-diagnostics.md).

A IVM é a única máquina virtual, e a versão 1 é a única interface binária de aplicação (ABI). A ABI define as chamadas de sistema e os formatos de dados que um programa pode usar. Os nós a verificam quando aceitam um programa e novamente quando o executam.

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

## Quando usar contratos inteligentes {#when-to-use-smart-contracts}

Use instruções normais quando a transação puder ser expressa diretamente:

- registrar objetos ou cancelar o registro deles
- cunhar, queimar ou transferir ativos
- atualizar metadados
- conceder ou revogar permissões
- executar um gatilho
- definir parâmetros na cadeia

Use um contrato inteligente quando a transação precisar de uma lógica empacotada que seja difícil de expressar como uma sequência estática de instruções, ou quando uma instância de contrato implantada deva ser chamada por referência.

## Executáveis da IVM {#ivm-executables}

`Executable::Ivm` contém bytecode bruto da IVM. Os nós executam esse bytecode dentro dos limites do ambiente de execução configurados para a cadeia. Mantenha o bytecode pequeno e determinístico; os contratos fazem parte da execução das transações e, portanto, afetam o consenso.

Um programa compilado começa com um cabeçalho de 48 bytes. Ele informa a versão do cabeçalho, os limites de execução, a versão da ABI e o hash da ABI para a qual o programa foi compilado.

<ByteLayout name="ivm">

1. Os primeiros quatro bytes formam `IVM` seguido de um byte zero.
2. A versão principal do cabeçalho é `1`.
3. A versão secundária do cabeçalho é `1`.
4. O modo é `00`, ou `01` para um programa executado com um traço de conhecimento zero.
5. O limite de ciclos se aplica a um traço de conhecimento zero. Ele é zero para os outros programas.
6. A versão da ABI é `1`.
7. O hash da ABI identifica o conjunto exato de chamadas de sistema que o programa espera.

</ByteLayout>

As instruções têm 32 bits de largura e usam 32 registradores de uso geral de 64 bits. O registrador `r0` é sempre lido como zero. Consulte a [especificação do cabeçalho](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md) e o [README da IVM](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md).

Estes limites se aplicam a cada execução. Uma rede pode alterar os valores:

| Limite | Padrão |
| --- | --- |
| Gás | O limite de gás que o signatário define na transação, dentro do limite de gás do bloco |
| Memória | 1 MiB |
| Saída | 4.096 itens e 8 MiB |
| Tamanho do bytecode de um contrato implantado | 16 MiB |

O gás mede o trabalho de um programa. Um programa que fica sem gás para, e todas as suas mudanças são desfeitas.

## Chamadas de sistema da IVM {#ivm-syscalls}

O bytecode da IVM invoca o hospedeiro por meio de chamadas de sistema numeradas. As chamadas de sistema da versão 1 da ABI abaixo são geradas a partir do código-fonte fixado do Iroha.

::: details Chamadas de sistema da versão 1 da ABI

```generated-reference
ivm-syscalls
```

:::

## Chamadas de contratos implantados {#deployed-contract-calls}

`Executable::ContractCall` invoca uma instância de contrato implantada pelo endereço. Use-a quando o código do contrato estiver registrado separadamente e as transações deverem chamá-lo por referência em vez de carregar o bytecode todas as vezes. A chamada indica o endereço do contrato, o hash de código esperado, o ponto de entrada e seus argumentos. Se o contrato tiver outro código nesse momento, a chamada falhará.

Um endereço de contrato começa com `irohac`. Ele é derivado do ID da rede, do espaço de dados, da conta que faz a implantação e de um número de implantação, portanto o mesmo contrato tem um endereço diferente em cada rede.

A linguagem Kotodama tem quatro tipos de ponto de entrada:

| Declaração | Finalidade |
| --- | --- |
| `kotoage fn` (`言挙げ fn`) | Função pública que pode alterar o estado |
| `view fn` | Função pública que apenas lê o estado |
| `hajimari` (`始まり`) | É executado uma vez após a primeira ativação, para configurar o estado |
| `kaizen` (`改善`) | É executado uma vez após uma atualização, para migrar o estado |

Cada função pública declara quem pode chamá-la. `authorize(anyone)` admite todas as contas. `authorize(Name)` admite somente as contas que têm a permissão `Name` do contrato. O proprietário do contrato a concede com [`CanUseContractPermission`](/pt/reference/permissions.md).

## Ciclo de vida e propriedade do contrato {#contract-lifecycle-and-ownership}

Cada endereço implantado mantém um registro `ContractLifecycleControlV1`, inclusive enquanto o contrato está inativo. O registro contém a proveniência imutável da primeira implantação, o proprietário atual e o pendente, qualquer delegação revogável do Parlamento, o hash do código ativo, o hash do código que esteve ativo por último, uma revisão de comparação e troca diferente de zero e qualquer suspensão emergencial mantida. Uma implantação direta atribui a propriedade à conta que faz o envio e a registra como origem da implantação. Uma implantação do Parlamento atribui a propriedade ao Parlamento e registra o proponente, o ID do conteúdo da proposta e o ID da tentativa de governança bem-sucedida somente como proveniência.

Qualquer conta registrada pode registrar um artefato de contrato e implantá-lo se pagar as taxas. Os namespaces protegidos configurados são a exceção: neles, somente o caminho certificado de implantação do Parlamento pode criar o primeiro registro de ciclo de vida.

O proprietário do ciclo de vida é uma conta ou o Parlamento. As mudanças de propriedade entre contas usam `OfferContractOwnership`, seguida de `AcceptContractOwnership` pelo proprietário pendente; o proprietário atual pode retirar uma oferta ainda não aceita com `CancelContractOwnershipOffer`. A aceitação elimina qualquer delegação ao Parlamento. A remoção de uma conta é rejeitada enquanto ela for proprietária de um contrato ou for a proprietária pendente em uma oferta em aberto.

Uma conta proprietária pode permitir que o Parlamento atualize, ative ou desative o contrato e depois revogar essa delegação. A delegação nunca permite que o Parlamento transfira a propriedade nem altere a própria delegação. As mudanças em contratos do Parlamento e a aceitação pelo Parlamento entram em vigor por meio de efeitos de governança certificados.

As instruções brutas `ActivateContractInstance` e `DeactivateContractInstance` estão disponíveis somente para a conta proprietária atual. Elas devem conter a `expected_revision` exata do registro; revisões desatualizadas ou iguais a zero são recusadas por segurança. A ativação bruta não pode criar um registro de ciclo de vida e valida o artefato registrado, o manifesto e a ABI antes de alterar `active_code_hash`. O novo código deve manter legível o estado do contrato: ele não pode remover, renomear nem alterar o tipo de uma chave de estado existente. Se adicionar um valor único, deve ter um hook `kaizen` para definir esse valor. A desativação limpa o hash do código ativo, mas mantém a propriedade e a proveniência. Cada transição de ciclo de vida bem-sucedida avança a revisão e emite o estado posterior completo.

A ativação também pode preparar um hook de ciclo de vida declarado no manifesto. Uma primeira ativação cujo manifesto contém um ponto de entrada `EntryPointKind::Hajimari` (`hajimari`/`始まり`) prepara `Hajimari`. Vincular novamente um endereço ativo a um código cujo manifesto contém um ponto de entrada `EntryPointKind::Kaizen` (`kaizen`/`改善`) prepara `Kaizen`. O vínculo muda imediatamente, mas o contrato não está pronto: todas as chamadas `Kotoage` e `View` são rejeitadas até que o hook exato preparado seja executado com sucesso. Outra ativação também é rejeitada enquanto houver um hook pendente.

Invoque o hook preparado com `Executable::ContractCall` no mesmo endereço de contrato e com o novo hash de código, usando exatamente o ponto de entrada `hajimari` ou `kaizen` e os argumentos declarados em seu manifesto. O chamador precisa da permissão `CanInvokeContractEntrypoint` para esse endereço e esse hook exatos. A conta proprietária do contrato pode concedê-la, inclusive a si mesma. O marcador pendente contém um `transition_id` determinístico gerado pelo ambiente de execução e o novo `code_hash`; um marcador `Kaizen` também contém `previous_code_hash`. Os clientes não calculam nem enviam `transition_id`. Um hook bem-sucedido consome o marcador atomicamente, enquanto um hook que falha o deixa pendente para uma nova tentativa posterior.

Uma proposta de emergência do Parlamento só pode impor uma suspensão por meio do pipeline completo do Parlamento e com votos Sim de pelo menos dois terços dos assentos originais do Júri de Políticas. A suspensão fica vinculada à revisão atual, ao hash do código e a um digest de incidente diferente de zero, e dura no máximo 3.600 blocos. Ela só pode suspender chamadas e a execução de gatilhos: não pode ser prorrogada nem alterar o código, a propriedade ou a delegação. As chamadas e as execuções de gatilhos correspondentes ficam bloqueadas desde a altura de imposição até a altura de expiração, sem incluir esta última. A expiração restabelece automaticamente a execução, mas não apaga a suspensão. Uma ação `CompleteEmergencyHoldRetrospective` certificada deve vincular depois os IDs e o digest exatos da suspensão, além de uma raiz de conclusões diferente de zero, antes que o registro seja limpo; outra suspensão não pode ser imposta até que essa retrospectiva seja concluída.

Quando a API de aplicações está habilitada, um cliente autenticado pode ler o estado mantido com `GET /v1/gov/contracts/{contract_address}`. O campo `found` significa que existe um registro de ciclo de vida, não que o endereço tenha código ativo no momento.

## Orientações operacionais {#operational-guidance}

- Mantenha os contratos determinísticos. O comportamento de um contrato não deve depender da hora do sistema local, do estado do sistema de arquivos do host, de chamadas de rede nem de outras entradas locais do nó.
- Mantenha as cargas úteis compactas. Um bytecode grande aumenta o tamanho da transação e o custo de propagação dos blocos.
- Prefira instruções tipadas para mudanças simples no livro-razão. Elas são mais fáceis de auditar e mais baratas de executar.
- Trate a propriedade do contrato e as permissões de hooks como controles operacionais de alto risco. O proprietário pode substituir o código do contrato.

Consulte também:

- [Compilar e implantar um contrato inteligente](/pt/cookbook/smart-contracts.md)
- [Instruções](/pt/blockchain/instructions.md)
- [Gatilhos](/pt/blockchain/triggers.md)
- [Permissões](/pt/blockchain/permissions.md)
- [Esquema do modelo de dados](/pt/reference/data-model-schema.md)
