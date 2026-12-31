---
translation_locale: pt
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Expressões, condicionais e lógica {#expressions-conditionals-logic}

As [Instruções Especiais do Iroha](./instructions.md) contêm valores exatos, não expressões. Uma `Transfer` indica uma origem, um destino e um valor, e ela é bem-sucedida ou falha. Quando você precisar de um cálculo, de uma condição ou de uma decisão que dependa do estado do livro-razão, escolha uma das ferramentas desta página.

| Você quer | Use |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Executar várias etapas de modo que todas sejam aplicadas ou nenhuma seja | Uma transação com várias instruções ou um `Batch` |
| Calcular um valor ou seguir um desvio condicional na cadeia | Um [contrato inteligente](./smart-contracts.md) escrito em Kotodama |
| Reagir quando algo acontece | Um [gatilho](./triggers.md) com um [filtro de eventos](./filters.md) |
| Reter um ativo até que uma condição seja cumprida | [Escrow nativo de ativos](./escrow.md) |
| Permitir uma ação somente a certas contas | [Permissões e papéis](./permissions.md) |
| Decidir com dados de fora do livro-razão | Calcule na sua aplicação e depois envie instruções com os valores exatos |

## Condições sem um contrato {#conditions-without-a-contract}

Uma instrução verifica suas próprias precondições. Um `Mint` para uma definição de ativo que não existe falha, assim como uma `Transfer` de mais do que o saldo. Uma instrução que falha rejeita a transação inteira; por isso, coloque na mesma transação as instruções que dependem umas das outras.

Não leia o estado com uma [consulta](./queries.md) supondo que ele permanecerá igual. Outra transação pode alterá-lo antes que a sua seja executada. Deixe que a instrução ou o contrato verifique a condição no momento da execução.

## Condições em um contrato {#conditions-in-a-contract}

A Kotodama tem operadores aritméticos, de comparação e lógicos, `if` e laços. Este contrato retorna 10 pontos por café e se recusa a contar um número negativo:

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` é um ponto de entrada somente leitura: qualquer pessoa pode chamá-lo, e ele não altera nada. Todos os validadores executam o mesmo bytecode com as mesmas entradas, portanto todos chegam ao mesmo resultado. Consulte [Contratos inteligentes](./smart-contracts.md) para saber como compilar, implantar e chamar um contrato.
