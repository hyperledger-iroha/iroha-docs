---
translation_locale: pt
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

`iroha3d` é o daemon de nó padrão do Iroha 3. O pacote Cargo se chama `irohad`; portanto, invoque o binário a partir de um checkout do código-fonte com:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

Esta página lista as opções que os operadores usam para iniciar, verificar e recuperar um nó.

Para a rede de testes pública Taira, a imagem da versão usa `iroha3d_taira`. Ele aceita a mesma CLI, mas também impõe o perfil canônico de cadeia, de validador, de armazenamento e de signatário do ambiente de execução da Taira. Valide uma configuração da Taira sem abrir as credenciais do ambiente de execução desta forma:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Use a versão do perfil canônico do Taira preenchida pelo operador; o modelo incluído no repositório ainda contém campos reservados para a implantação. Não a substitua pelas configurações genéricas do SORA Nexus ou de produção do SoraFS ao testar no Taira.

## `--config` {#arg-config}

- **Tipo:** caminho de arquivo
- **Alias:** `-c`

Caminho da [configuração do nó](/pt/reference/peer-config/index.md).

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **Tipo:** caminho de arquivo

Manifesto de gênesis opcional em JSON, usado para a validação do consenso.

## `--check-config` {#arg-check-config}

Valida a configuração resolvida e o material de gênesis disponível e, em seguida, encerra sem vincular sockets de rede. O daemon exibe `Ready` quando a configuração e o gênesis são válidos, ou `Pending` quando a configuração é válida, mas o bloco gênesis não está disponível localmente. Assim como em uma inicialização real, uma identidade ausente de transporte SoraNet ou de streaming é criada antes.

Adicione `--json` para exibir os valores de compatibilidade do build e da configuração como um único objeto JSON.

## `--check-storage` {#arg-check-storage}

- **Tipo:** flag
- **Conflita com:** `--check-config`

Lê o armazenamento de blocos de um nó parado sem alterá-lo, exibe o bloco armazenado mais recente como um único objeto JSON e encerra com erro quando um bloco não pode ser lido. A verificação recusa um armazenamento em uso por um nó em execução.

## `--check-replay` {#arg-check-replay}

- **Tipo:** flag
- **Conflita com:** `--check-config`, `--check-storage`

Copia o armazenamento de um nó parado para um diretório temporário, restaura ali o snapshot mais recente e executa novamente todos os blocos posteriores. O comando exibe o resultado como um único objeto JSON e encerra com erro quando um bloco não reproduz seu resultado certificado. Execute-o com um novo build do `iroha3d` antes de atualizar um nó.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **Tipo:** flag

Declara que as chaves de consenso deste nó nunca assinaram para esta cadeia. O Sumeragi mantém um registro de segurança para cada chave e não assina nada até saber que o registro não foi perdido. Passe esta opção uma única vez, na primeira inicialização de uma chave nova. Nunca a passe depois de uma perda de dados.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **Tipo:** flag
- **Conflita com:** `--sumeragi-assert-fresh-key` e as opções de verificação

Põe de lado os registros de segurança restaurados, para que o nó confira seu histórico com outros validadores antes de assinar. Passe esta opção uma única vez depois de restaurar ou clonar uma imagem de disco que contenha os registros, ou quando não tiver certeza. Restaure no máximo `f` validadores de um comitê de `3f + 1` por vez.

## Checkpoints do ambiente de execução {#runtime-checkpoints}

Um pacote de checkpoint permite que um novo nó comece a partir de um estado recente em vez de executar a cadeia inteira.

- `--receive-runtime-checkpoint-from <URL>` baixa um pacote do endereço Torii de outro nó, verifica-o e reexecuta o bloco seguinte em uma cópia.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` seleciona um novo diretório privado para o pacote.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` fornece o token de API quando o outro nó exige um.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` cria um pacote a partir de um checkpoint que este nó reteve.

Esses comandos não iniciam o nó.

## `--trace-config` {#arg-trace-config}

- **Tipo:** flag
- **Variável de ambiente:** `TRACE_CONFIG`

Habilita logs de rastreamento enquanto as camadas de configuração são lidas e analisadas.

## `--config-blake3` {#arg-config-blake3}

- **Tipo:** digest BLAKE3 hexadecimal de 64 dígitos
- **Exige:** `--config`

Exige que os bytes do arquivo de configuração correspondam ao digest fornecido. Um arquivo com integridade vinculada deve estar consolidado em um único arquivo; ele não pode conter `extends`.

## `--terminal-colors` {#arg-terminal-colors}

- **Tipo:** booleano, passado como `--terminal-colors=true` ou `--terminal-colors=false`
- **Padrão:** detecção dos recursos do terminal
- **Variável de ambiente:** `TERMINAL_COLORS`

Controla a saída com cores ANSI.

## `--language` {#arg-language}

- **Tipo:** string

Substitui o idioma do sistema usado nas mensagens do daemon.

## `--sora` {#arg-sora}

- **Tipo:** flag
- **Variável de ambiente:** `IROHA_SORA_PROFILE`

Habilita o perfil SORA Nexus usado pelo SoraFS, pelo handshake da SoraNet e pelo consenso com várias pistas. Uma topologia do SORA Nexus que você configurar explicitamente é mantida. O inicializador da Taira é sempre invocado com esta opção.

## Substituições da configuração do FastPQ {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` e `--fastpq-poseidon-mode <MODE>` aceitam somente `cpu` ou `gpu`. As demais opções substituem rótulos de telemetria:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

Por exemplo:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## Exportações e ensaios offline {#offline-exports-and-rehearsals}

Estas opções atendem a operadores de rede e auditores. Nenhuma delas inicia o nó. Exceto onde a tabela indicar o contrário, elas são executadas com `--check-replay`, que trabalha em uma cópia do armazenamento de um nó parado.

| Opção | Resultado |
| --- | --- |
| `--export-taira-history` | o índice de reexecução da Taira e os blocos originais, em um novo diretório privado |
| `--attest-runtime-floor <HEIGHT>` | uma declaração assinada sobre um checkpoint retido; é uma ação separada e não pode ser executada com `--check-replay` |
| `--rehearse-sorafs-repair`, `--repair-execution-time-ms` | a execução de uma transação assinada de reparo do SoraFS sobre o estado temporário |
| `--rehearse-taira-activation`, `--rehearse-taira-sponsor-stage`, `--rehearse-taira-keyed-state` | a execução de mudanças agendadas da Taira sobre o estado temporário, com chaves descartáveis |
| `--recover-stock-row`, `--stock-row-output` | a prova pública de uma sessão Stock |
| `--runtime-addition-review-request`, `--runtime-addition-review-output` | um pacote de inspeção para uma atualização de autoridade do SoraFS |
| `--world-payout-export-request`, `--world-payout-export-output` | um registro de taxa existente com as provas de estado e de finalidade que o sustentam |
| `--ironwood-context-export-request`, `--ironwood-context-export-output` | os registros de estado originais do Ironwood, somente para o operador |
| `--fee-evidence-anchor-range`, `--fee-evidence-anchor`, `--fee-evidence-anchor-sha256`, `--fee-evidence-output` | uma âncora de confiança ou uma prova feita a partir de registros de taxas certificados |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | com `--check-config`, a verificação de que a conta pode implantar serviços do SoraCloud depois do gênesis |

Um ensaio descarta suas mudanças. Ele não assina nenhum bloco e não publica nada.

## Ajuda gerada {#generated-help}

Esta é a ajuda completa do build fixado do `iroha3d`:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

Para consultar a ajuda do seu próprio checkout, execute:

```shell
iroha3d --help
```
