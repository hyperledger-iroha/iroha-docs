---
translation_locale: pt
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Compilar e implantar um contrato inteligente {#build-and-deploy-a-smart-contract}

## Resultado {#outcome}

Escreva um pequeno contrato Kotodama, teste-o no seu computador, implante-o em uma rede local e chame-o. O contrato conta saudações no estado do livro-razão.

## Pré-requisitos {#prerequisites}

- Um checkout do código-fonte do Iroha no commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, com `kagami`, `iroha3d` e `iroha` da mesma compilação no seu `PATH`. Consulte [Instalar o Iroha](/pt/get-started/install-iroha.md).
- O compilador `koto`, da mesma página.
- `jq`.

Você não precisa de uma conta com fundos. `kagami` cria uma rede local com uma conta de desenvolvedor com fundos quando você implanta.

Estas ferramentas dividem o trabalho:

| Ferramenta | Use-a para |
| --- | --- |
| `koto` | verificar, testar, formatar e compilar arquivos Kotodama individuais |
| `kagami contract` | implantar e chamar contratos em uma rede local |
| `musubi` | gerenciar um contrato como pacote e implantá-lo na Taira ou em outra rede |
| `iroha contract` | depurar bytecode localmente e ler contratos em qualquer rede |

## Passos {#steps}

### 1. Escrever o contrato {#_1-write-the-contract}

Crie um diretório no seu repositório Git e salve este arquivo como `contracts/hello.ko`. Ele é o [exemplo `hello`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) do repositório do Iroha:

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Palavra-chave | Significado |
| --- | --- |
| `seiyaku` | um contrato |
| `state` | um valor que o livro-razão mantém entre as chamadas |
| `hajimari` | a função que define o primeiro estado; é executada uma vez |
| `kotoage fn` | uma função pública que uma transação chama; pode alterar o estado |
| `view fn` | uma função pública que apenas lê o estado; não precisa de transação |
| `authorize(anyone)` | quem pode chamar a função; toda função pública deve declarar isso |

A Kotodama é compilada para bytecode da Iroha Virtual Machine (IVM). Ela não é uma linguagem de código-fonte para WASM nem para EVM.

### 2. Testar o contrato {#_2-test-it}

Os testes ficam em um módulo separado que indica o contrato. Salve este arquivo como `tests/hello.test.ko`:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Verifique o contrato e, em seguida, execute o teste. O teste executa o contrato compilado em uma IVM local, sem uma rede:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Compilar e inspecionar o bytecode {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` compila para você. Compile o arquivo por conta própria quando quiser revisar o artefato exato ou executar um único ponto de entrada no depurador:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

O arquivo `.to` é o bytecode. O manifesto lista os pontos de entrada, os argumentos deles e quem pode chamá-los. Para confirmar mais tarde que os dois arquivos ainda correspondem ao código-fonte, repita o comando com `--verify`; ele não grava nada.

### 4. Implantar o contrato em uma rede local {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` compila o código-fonte, envia o bytecode, registra o manifesto e cria a instância do contrato. Ele assina cada transação no seu computador e aguarda até que ela esteja Applied. O contrato recebe o alias `Hello::universal`: o nome dele no espaço de dados `universal`.

Se uma implantação parar no meio, `kagami contract saved` lista o diário dela. Execute `kagami contract deploy --resume <JOURNAL>` para continuar com as mesmas transações assinadas.

### 5. Inicializar e chamar o contrato {#_5-initialize-and-call-it}

A implantação não executa `hajimari`. O contrato recusa qualquer outra chamada até que você o execute:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Cada chamada é uma transação que paga uma taxa. `--max-fee` define o máximo que você concorda em pagar; o padrão é 1.000 unidades do ativo da taxa da rede. `--readback` executa uma função de leitura depois que a chamada está Applied e exibe o resultado dela.

Passe os argumentos como um único objeto JSON. Escreva os valores `int` como strings decimais, por exemplo, `--args '{"step":"2"}'`.

### 6. Implantar na Taira {#_6-deploy-to-taira}

`kagami` gerencia as suas próprias redes. Para a Taira, coloque o contrato em um pacote Musubi, que o vincula a uma carteira e a um alias de contrato em um domínio de sua propriedade:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Uma conta comum com fundos pode implantar; nenhuma concessão do operador é necessária. Um domínio custa um aluguel anual; portanto, leia a cotação. Consulte [Pacotes do Musubi](/pt/guide/tutorials/musubi.md) para ver chamadas, leituras e atualizações.

## Verificar {#verify}

Leia o contador sem uma transação:

```bash
kagami contract view Hello::universal --entrypoint count
```

O resultado é `"1"` após uma saudação. Em seguida, leia o mesmo contrato pela CLI `iroha`, que funciona com qualquer rede e qualquer configuração de cliente:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

O alias deve ser resolvido para o endereço em `build/deployment.json`. Pare a rede com `kagami localnet down`; esse comando mantém o livro-razão.

## Solução de problemas {#troubleshooting}

- `koto` informa um código com cada erro do compilador. `koto explain <CODE>` mostra o que ele significa e como corrigi-lo.
- Uma chamada recusada antes da inicialização significa que `hajimari` não foi executado. A saída da implantação exibe o comando exato.
- Um chamador sem permissão é recusado quando o ponto de entrada declara uma, como `authorize(Increment)`. O proprietário do contrato a concede com `CanUseContractPermission`; consulte [Contratos inteligentes](/pt/blockchain/smart-contracts.md).
- Um contrato que movimenta ativos ou altera outros objetos do livro-razão atua como sua própria conta. Conceda a essa conta, e não ao chamador, as permissões e os saldos de que ela precisa.
- `kagami` e `iroha3d` devem vir da mesma compilação. Se `localnet up` recusar o livro-razão armazenado após uma recompilação, execute `kagami localnet reset local`.
- `deployment authority lacks CanManageAccountAlias`, ou a mensagem do executor `authority is not permitted to manage contract alias`, significa que a conta não pode vincular esse alias. Use um alias em um domínio seu, ou obtenha do proprietário desse escopo a concessão exata do alias ou a concessão do seu domínio ou espaço de dados; na rede local, conceda-a na gênese.
- Uma incompatibilidade de manifesto ou de ABI significa que o bytecode, o manifesto e o ambiente de execução do nó não descrevem o mesmo artefato. Recompile no commit fixado e depois execute de novo a compilação com `--verify`.
- Uma rede pode proteger um namespace. Os contratos nele são implantados por uma proposta de governança aprovada, e uma implantação direta é recusada.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Exemplos de contratos no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Comando do toolchain Kotodama no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Guia do Kagami no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Especificação de implantação de contratos no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Testes de integração de contratos no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Contratos inteligentes](/pt/blockchain/smart-contracts.md)
- [Referência da CLI](/pt/get-started/operate-iroha-via-cli.md)
