---
translation_locale: pt
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Percurso pela linguagem Kotodama {#kotodama-language-tour}

O Kotodama compila código-fonte `.ko` em bytecode `.to` para a Máquina Virtual do Iroha (IVM). Um `seiyaku` é um contrato implantado com pontos de entrada públicos nomeados, estado durável e regras de acesso explícitas. Um `module` contém declarações de código-fonte reutilizáveis que um pacote pode exportar.

Use o compilador `koto` para unidades de código-fonte individuais e o [Musubi](./musubi.md) para projetos com `Musubi.toml`, dependências e vários alvos. Compile o compilador, o SDK e o nó a partir da mesma revisão do código-fonte para que suas regras de ABI V1 e de gás coincidam. Em uma cópia de trabalho do Iroha, execute o compilador como `cargo run -p kotodama_toolchain --bin koto --` ou coloque o binário `koto` compilado no seu `PATH`, como os comandos abaixo pressupõem.

## Um contrato completo {#a-complete-contract}

Salvar isto como `counter.ko`:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

Verificar, formatar, compilar e inspecionar a sua interface pública:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

O perfil de compilação padrão é `dev`, e as saídas ficam em `target/kotodama/dev`: `counter.to`, `counter.manifest.json` e arquivos auxiliares indexados por hash que incluem o mapa de código-fonte. O artefato `.to` vincula a interface que o nó admite. Seu manifesto e seu mapa de código-fonte permitem que as ferramentas codifiquem chamadas e expliquem falhas em relação a esse artefato exato.

A instância implantada permanece pendente até que seu gancho `hajimari` seja concluído; a conta que executa o gancho precisa, para isso, da permissão [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) para o endereço implantado e o seletor exato do gancho. A conta proprietária atual da instância pode conceder `Increment` como `CanUseContractPermission` para o endereço implantado às contas que possam chamar `increment`. Quem já detém essa mesma permissão também pode delegá-la. Qualquer pessoa pode invocar `current`, porque sua declaração diz explicitamente `authorize(anyone)`. Uma concessão para um endereço implantado não abre outro endereço, mesmo que ambos executem bytecode idêntico.

## As palavras-chave da marca {#the-branded-keywords}

Cada par de romaji e kanji é uma palavra-chave. Misture as ortografias livremente; a formatação preserva a ortografia que você escreveu.

|Romaji |Kanji |Significação num contrato |
| ---------- | -------- | ------------------------------- |
|`seiyaku` |`誓約` |Declaração de contrato |
|`kotoage` |`言挙げ` |Ponto de entrada público de mutação |
|`hajimari` |`始まり` |Gancho de ativação inicial |
|`kaizen` |`改善` |Gancho de migração do código de substituição |

Use `view fn` para uma leitura pública e `fn` para uma função auxiliar privada. A pureza das visões também é verificada através das chamadas a funções auxiliares. Os ganchos de ciclo de vida usam autorização controlada pelo ambiente de execução e não têm cláusula `authorize` no código-fonte.

O editor explica as duas ortografias e o terminal fornece o mesmo glossário:

```sh
koto explain kotoage
koto explain 言挙げ
```

## Declarações e chamadas {#declarations-and-calls}

As declarações colocam o tipo primeiro: `int amount`. As chamadas nomeiam cada argumento com o rótulo do parâmetro declarado: `amount: 30`. Chamadas a funções privadas também aceitam argumentos posicionais; chamadas a outro contrato exigem todos os rótulos. A cláusula de autorização vem antes do tipo de retorno, como em `authorize(anyone) -> int`.

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` cria uma vinculação imutável; `var` permite atribuição. Atualizar um registro local lido do estado não o salva automaticamente. Grave o registro atualizado de volta em sua posição de estado escalar ou em sua entrada `StateMap`.

Use `int` para inteiros verificados, `decimal` para valores decimais com sinal e `quantity` para quantidades não negativas. A aritmética nunca transborda silenciosamente nem muda para ponto flutuante. A divisão de `int` trunca em direção a zero. Uma divisão de `decimal` ou `quantity` cujo resultado exato não pode ser representado termina com uma falha numérica tipada; use uma operação de arredondamento explícita quando o arredondamento fizer parte da regra da aplicação. Nas fronteiras de uma API JSON, esses valores numéricos são strings decimais.

## Enumerações nominais {#nominal-enums}

Use um `enum` comum para um valor de aplicação finito. Cada variante tem um código não zero explícito; a ordem da declaração não determina sua identidade. Uma correspondência deve cobrir cada variante exatamente uma vez.

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

Tipos de declarações diferentes permanecem distintos mesmo que os nomes e códigos de suas variantes coincidam. Valores de enumeração podem aparecer em registros, opções, resultados, listas limitadas e estado armazenado. As chamadas JSON usam o nome exato da variante, por exemplo `{"status":"Paused"}`, e rejeitam um código numérico ou uma expressão qualificada do código-fonte. O manifesto assinado registra as enumerações comuns em `enum_types`; os erros de aplicação têm seu próprio catálogo.

## Valores ausentes e erros de aplicação {#missing-values-and-application-errors}

`Option<T>` torna a ausência explícita. `StateMap.get(key)` retorna uma opção; use uma correspondência de padrões, um valor padrão explícito ou `.expect(Error::Variant)` de acordo com a regra da aplicação. `Option::none` é diferente de um valor unitário presente. O argumento padrão de `.unwrap_or(value)` é avaliado antecipadamente; `.expect(error)` avalia sua expressão de erro apenas em caso de falha.

Um `error enum` declara falhas nominais da aplicação com códigos explícitos diferentes de zero. `require(condition, Error::Variant)` aborta se a condição for falsa. A rejeição identifica o tipo de erro e a variante exatos. `Result<T, E>` permite que um ponto de entrada retorne um erro de aplicação recuperável. Sua carga útil de erro pode ser qualquer tipo de valor suportado, incluindo uma enumeração comum. Gerar uma rejeição com `require` ou `.expect` exige uma variante de `error enum`.

Retornar um `Result::err` externo a partir de uma mutação pública reverte o estado dessa invocação e seus efeitos enfileirados, incluindo chamadas aninhadas bem-sucedidas. O valor de erro, o gás consumido e as dependências de leitura permanecem. Um `Result` dentro de outro valor retornado é um dado comum. As funções auxiliares privadas mantêm a semântica de valores comum.

## Autoridade e Custódia {#authority-and-custody}

Uma permissão de ponto de entrada controla quem pode invocar o ponto de entrada. As operações do livro-razão também verificam suas próprias permissões sobre o sujeito do contrato em execução. Conceder `Increment` não concede permissão para transferir fundos nem para alterar os metadados de outra pessoa.

`context::authority()` identifica o chamador imediato. Em uma chamada aninhada entre contratos, ele é o sujeito do contrato chamador. Use `context::seiyaku_subject()` para obter o próprio sujeito do contrato atual. O ambiente de execução rejeita chamadas a um endereço de contrato que já está ativo, incluindo visões, e limita o aninhamento a 32 chamadas.

Use permissões de instância declaradas para as funções da aplicação. Um `import permission` explícito vincula uma permissão compartilhada da cadeia quando a aplicação precisa de uma; uma string arbitrária não é uma política de autorização.

## Chamadas tipadas de contrato e eventos {#typed-contract-calls-and-events}

Importe o artefato `.to` completo do contrato que você pretende chamar. O caminho de importação é relativo ao arquivo de código-fonte e permanece no inventário de código-fonte pertencente ao pacote. Por exemplo, com `pool.to` capturado ao lado do código-fonte, declare `import seiyaku "pool.to" as Pool;` dentro do `seiyaku` chamador. Dentro de uma função que altera o estado, vincule o endereço e chame o método importado:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

O compilador verifica os nomes dos métodos, os rótulos, os tipos dos argumentos e os tipos de retorno em relação a esse artefato admitido. Em tempo de execução, o endereço deve resolver para o mesmo hash de código e o mesmo ponto de entrada. Portanto, substituir o código do contrato chamado exige recompilar os chamadores com o novo artefato. A referência é opaca; use seus métodos admitidos em vez de um seletor sem tipo ou de uma carga útil JSON.

Uma visão pode chamar outra visão. Um ponto de entrada que altera o estado pode chamar uma visão ou uma mutação. Cada chamada aninhada aplica as regras de ciclo de vida e de permissão do contrato chamado. Os tipos de usuário mantêm sua identidade nominal completa através da fronteira. Use `Pool::Receipt` para um tipo público declarado pelo próprio `Pool` e `Pool::Data::Receipt` para um tipo público inequívoco declarado por seu módulo `Data`. Para versões de dependência conflitantes, vincule explicitamente a identidade exata:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

O contador acima declara `Incremented` e o emite após uma atualização bem-sucedida. A interface assinada fixa o esquema do evento. Cada emissão confirmada registra o endereço do contrato, o hash de código, o ponto de entrada, o chamador e a carga útil vinculada ao esquema, em ordem de emissão. Uma invocação que falha ou é revertida não publica nenhuma de suas emissões.

## Teste o contrato {#test-the-contract}

Salve isto ao lado de `counter.ko` como `counter.test.ko`:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

Os argumentos de teste são valores tipados comuns: `step: 3` é um inteiro, e um cursor ou um registro nominal mantém seu tipo ao longo da chamada. O compilador rejeita argumentos ausentes, extras, com tipo incorreto ou com grafia incorreta antes de executar os testes. Funções auxiliares privadas no módulo de testes também podem chamar funções integradas `test::`, de modo que a preparação pode ser compartilhada; as funções auxiliares do próprio contrato não podem.

Cada teste começa a partir do seu próprio ambiente de teste. `actor("owner")` deriva uma conta de teste de forma determinística a partir do seu alias e do discriminante de cadeia selecionado. Essas contas são dados de teste locais. A ativação é explícita: chamadas comuns antes da conclusão de `hajimari` informam uma rejeição do ciclo de vida. Os relatórios de teste incluem contagens de gás e de ciclos e as localizações no código-fonte. Um `test::assert_eq` que falha também informa os valores real e esperado quando eles podem ser exibidos. Os rastros mostram os registradores alterados e as localizações das instruções, incluindo as origens das funções auxiliares após a expansão em linha.

Os controles do ambiente de teste são:

|Ação |Propósito |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
|`actor(alias[, account[, seed]])` |Registrar um ator de teste determinístico ou identificado explicitamente. |
|`caller(account)` |Selecionar o chamador inicial; um alias de ator é aceito. |
|`register_account(account)` |Semear uma identidade de conta canônica.|
| `register_account_alias(alias, account[, dataspace])` | Vincular um alias à conta, criando sua conta de teste se necessário. |
|`register_domain(domain)` |Semear um domínio. |
|`register_asset_definition(asset_definition[, mintability])` |Semear uma definição de ativo. |
|`set_balance(account, asset_definition, amount)` |Financiar uma conta no ambiente de teste. |
|`set_account_metadata(account, key, value)` |Semear metadados de conta. |
|`grant_permission([account,] permission)` |Conceder uma permissão do livro-razão à conta ou ao chamador inicial. |
|`grant_seiyaku_permission(account, permission)` |Conceder uma permissão declarada da instância-alvo. |
|`grant_seiyaku_lifecycle_permission(account, hook)` |Conceder acesso a um gancho de ciclo de vida declarado. |
|`grant_seiyaku_effect_permission(permission)` |Dar ao sujeito do contrato-alvo uma permissão do livro-razão. |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | Permitir que o sujeito-alvo transfira esse saldo de ativo; omita `dataspace` para o saldo global. |
|`state_set(path, value)` |Semear um valor durável codificado na instância-alvo. |
|`upgrade_from("previous.to")` |Validar o estado anterior semeado e preparar o alvo atual como código de substituição. |
| `vrf_epoch_seed(epoch, seed)` | Semear a semente VRF de 32 bytes de uma época exata; épocas sem semente permanecem ausentes. |
|`public_input(name, value)` |Fornecer um envelope de entrada pública codificado. |

Para um teste de migração, semeie os valores escalares antigos antes de `upgrade_from` e capture o artefato completo anterior no inventário de código-fonte do teste. Em seguida, chame `kaizen` no código de substituição. Esquemas armazenados incompatíveis são rejeitados; migrações que falham mantêm a transição pendente e revertem seus efeitos, para que o teste possa verificar uma nova tentativa corrigida.

## Mudanças duradouras e diagnósticos {#durable-changes-and-diagnostics}

Substituir o código preserva o estado armazenado. A verificação de atualização rejeita campos armazenados removidos ou com tipo alterado. Os mapas recém-adicionados começam vazios; o estado escalar recém-adicionado exige `kaizen` e um valor inicializado válido antes que a migração possa ser concluída. Uma migração que falha mantém a transição pendente para uma nova tentativa. Verifique uma substituição em relação ao artefato completo anterior antes da implantação:

```sh
koto build --upgrade-from previous.to counter.ko
```

O compilador informa um código de diagnóstico com seu intervalo no código-fonte e uma correção quando há uma disponível. Use `koto explain CODE` para obter uma explicação. Os diagnósticos LSP, as verificações de linha de comando e a compilação de testes compartilham o compilador.

As falhas em tempo de execução trazem um tipo de falha fechado, o hash de código, a identidade do ponto de entrada e a posição de execução. Um mapa de código-fonte correspondente resolve um deslocamento de instrução para o código-fonte. As falhas aninhadas mantêm a localização do contrato de origem. As rejeições nominais da aplicação permanecem separadas das falhas da VM.

A referência normativa é a [especificação da linguagem Kotodama V1](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md) fixada; `koto --help` e `koto <command> --help` listam todas as opções. Continue com os [pacotes do Musubi](./musubi.md), o [tutorial de determinismo e aleatoriedade](./randomness.md) e o [ciclo de vida de contratos inteligentes](../../blockchain/smart-contracts.md).
