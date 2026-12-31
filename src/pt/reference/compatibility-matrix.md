---
translation_locale: pt
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Matriz de compatibilidade {#compatibility-matrix}

Esta página mostra o que cada SDK do Iroha contém e quais cenários entre SDKs têm resultados de teste registrados. Use-a para escolher um SDK para a sua aplicação.

## O que cada SDK contém {#what-each-sdk-contains}

Esta tabela descreve as APIs públicas no código-fonte dos SDKs na revisão fixada de [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha). Ela não é um resultado de teste.

| Recurso | Rust | Python | JavaScript / TypeScript | Kotlin e Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| Endereços de conta I105 | Sim | Sim | Sim | Sim | Sim | Sim |
| Requisições de conta assinadas ao Torii | Sim | Sim | Sim | Sim | Sim | Sim |
| Montar, assinar e enviar transações e depois acompanhar o status | Sim | Sim | Sim | Sim | Sim | Sim |
| Listas filtradas de contas, ativos e outros registros | Sim | Sim | Sim | Sim | Sim | Sim |
| Consultas assinadas por `POST /v1/query` | Sim | Sim | Não | Limitado | Limitado | Sim |
| Eventos em tempo real | Sim | Sim | Sim | Sim | Sim | Sim |
| Sessões de carteira do IrohaConnect | Sim | Sim | Sim | Sim | Sim | Não |
| Chamadas do Kaigi | Sim | Sim | Sim | Sim | Sim | Sim |
| Transferência óptica Petal Stream | Sim | Sim | Sim | Sim | Sim | Sim |
| Carteira offline Kagemusha | Não | Não | Somente leitura | Sim | Sim | Não |

Algumas células precisam de mais detalhes:

- **Limitado** significa que o SDK usa `POST /v1/query` para uma única finalidade: verificar se uma transação está em um bloco confirmado. Use as listas filtradas para outras leituras.
- **Somente leitura** significa que o SDK pode obter evidências da carteira no Torii. Ele não pode manter uma carteira nem fazer um pagamento.
- As aplicações Java usam as bibliotecas Kotlin `core-jvm` e `client-android`.
- Petal Stream é um pacote separado para Rust (`iroha_petal`) e Python (`iroha-petal`).

Para instalar um SDK e enviar uma primeira transação, consulte [Tutoriais dos SDKs](/pt/guide/tutorials/index.md).

## Resultados registrados dos cenários {#recorded-scenario-results}

A tabela abaixo carrega o snapshot incluído para a revisão fixada. Ele consiste em:

- **Cenários** na primeira coluna
- **SDKs** nas demais colunas
- **Símbolos de status** para dados cobertos, com falha e ausentes

Somente os resultados verificados pelo fluxo de trabalho de atualização são informados como cobertos ou com falha. Os cenários sem evidências para a revisão fixada são mostrados como dados ausentes, em vez de herdar resultados de outra revisão do código-fonte. Dados ausentes não significam que o SDK não tenha o recurso.

<CompatibilityMatrixTable />

::: info
Defina `VITE_COMPAT_MATRIX_URL` somente para substituir o snapshot incluído por um backend ativo compatível. Sem essa variável, a página carrega `src/public/compat-matrix.json`.
:::
