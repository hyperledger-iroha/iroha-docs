---
translation_locale: pt
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# FASTPQ {#fastpq}

O FASTPQ produz uma prova compacta de que os saldos de ativos mudaram exatamente como diz uma declaração pública. Quem tem a declaração pode verificar a prova sem executar as transações novamente. A prova usa somente funções de hash e aritmética de corpos, portanto não precisa de uma configuração confiável.

O FASTPQ é um complemento ao consenso, não um substituto. As transações são executadas por ISI ou pela IVM e se tornam definitivas pelo Sumeragi. Um artefato verificado localmente não estabelece a autoridade de origem, a finalidade nem a permissão para gastar.

::: warning Não qualificado para produção

O provador e o verificador estão implementados, mas não passaram por uma revisão criptográfica independente. Não confie em uma prova FASTPQ para proteger valor real.

:::

Há dois tipos de artefato:

| Artefato | O que prova | Quem o produz |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Comum | As transferências, cunhagens, queimas e desativações de ativos de uma entrada do livro-razão, em ordem | Um nó, em segundo plano, depois que o bloco é definitivo |
| AXT | As transferências de uma transação cruzada atômica (AXT), vinculadas ao seu contexto exato | Uma aplicação |

## API para desenvolvedores {#developer-api}

Use `fastpq_prover::offline_compact` para artefatos de quantidade canônicos, comuns ou AXT. A pista comum do nó usa esse mesmo produtor mascarado e o mesmo verificador limitado. Quem chama escolhe a declaração e os limites de recursos; a implementação escolhe o circuito fixo, a transcrição, as máscaras e a geometria da prova.

Este exemplo prova e verifica um artefato AXT:

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

O produtor faz a própria verificação antes de retornar. Um verificador separado deriva `ExpectedStatement::from_statement` da sua própria declaração autenticada, nunca do artefato que está sendo verificado. O contexto AXT também vem dos dados autenticados do próprio chamador. `budget` e `reservation` limitam a memória que o provador pode usar para a árvore de saldos.

Para um artefato comum, use `prove_quantity_ordinary_artifact` e `verify_quantity_ordinary_artifact`. Eles recebem `ExpectedExecutionEffects` em vez de `ExpectedStatement`: o registro de origem da entrada do livro-razão, que o chamador autenticou por meio da finalidade, e os digests esperados de seus efeitos.

## Enunciado e autoridade {#statement-and-authority}

A verificação vincula a declaração ordenada completa, as entradas públicas e a identidade do artefato. A declaração inclui o espaço de dados, o slot, as raízes dos saldos afetados, o contexto de permissões, o compromisso da transação e o compromisso da ordenação. As raízes cobrem a árvore dos saldos afetados, não o estado mundial completo.

Os artefatos comuns cobrem transferências, cunhagens, queimas e a desativação de um ativo cuja oferta é zero. Os artefatos AXT cobrem apenas transferências. Nenhum dos dois prova mudanças de permissão ou atualizações de metadados. Um contêiner opaco de metadados não é uma prova de transferência. A consistência de um AXT, por si só, não autoriza um gasto remoto; a aplicação em volta dele deve impor a finalidade autenticada da origem, a intenção exata, a proteção contra repetição e o tratamento durável de gastos.

## Privacidade e verificação {#privacy-and-verification}

O produtor mascara as colunas privadas do traço, os chunks do quociente e a composição usando entropia criptográfica nova. O verificador verifica as aberturas autenticadas, a relação vinculada completa e o FRI sem reconstruir a testemunha privada. Esta construção ainda precisa de uma revisão independente de solidez, ocultação e oráculo aleatório quântico. Os valores públicos da declaração permanecem públicos.

Cada prova filha fixa usa aritmética de Goldilocks, desafios em extensão quártica, compromissos de seis vias, `65,536` linhas de traço, `8,388,608` linhas de avaliação e `77` consultas distintas. O traço coberto pelo compromisso tem `301` colunas privadas; `41` colunas públicas são reconstruídas. As aplicações não escolhem esses parâmetros.

## Recursos e hardware {#resources-and-hardware}

Gerar provas é um trabalho síncrono e custoso. Execute-o em um worker e trate `ProvingError::Busy` com uma fila limitada ou uma política de novas tentativas. A implementação admite um produtor por processo e constrói os segmentos do pacote sequencialmente.

Os limites padrão incluem `524,288` bytes por prova filha, `2 GiB` de carga útil de trabalho contabilizada por segmento e `2^42` unidades de trabalho estrutural. Os artefatos completos, a decodificação e a preparação da origem têm limites adicionais. Use `quantity_artifact_resources` para planejar sem a testemunha; o produtor real verifica seu plano exato de forma independente. A contabilização da carga útil não é uma medida da memória do processo.

O padrão de `ProvingLimits.digest_execution` é CPU. A seleção explícita de um dispositivo verifica a disponibilidade antes do trabalho privado e falha sem recorrer silenciosamente a uma alternativa. O caminho Metal acelera em massa as folhas e os nós pais inferiores da árvore de Merkle; ele não transfere a prova inteira para a GPU. Os kernels do dispositivo devem preservar o resultado da CPU. A disponibilidade do hardware, por si só, não constitui qualificação.

## Qualificação {#qualification}

O repositório de código-fonte registra uma prova filha completa que foi reproduzida byte a byte na CPU e com Metal e que passou por um verificador separado. Os formatos máximos de aplicação, o comportamento de recursos com várias provas filhas, a integração final com a rede e a revisão criptográfica independente continuam sendo trabalhos de qualificação separados.

Consulte a [especificação da API e do protocolo](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md) da implementação e o [registro de validação vinculado ao código-fonte](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md). Testes locais aprovados não comprovam a preparação para o lançamento.
