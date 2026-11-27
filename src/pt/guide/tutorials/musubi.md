---
translation_locale: pt
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama Pacotes {#musubi-kotodama-packages}

O Musubi é o gerenciador de pacotes da primeira versão para pacotes de código-fonte Kotodama. Ele resolve um grafo exato de dependências na cadeia, autentica arquivos de código-fonte do SoraFS, compila e testa o espaço de trabalho selecionado, constrói arquivos CAR canônicos e publica versões imutáveis por meio do Iroha. Ele também implanta alvos de contrato, ativa-os e chama seus pontos de entrada. Consulte o [percurso pela linguagem Kotodama](/pt/guide/tutorials/kotodama.md) para conhecer a própria linguagem.

Use Musubi quando você precisar:

- criar, testar, implantar e chamar um projeto de contrato Kotodama
- gerar clientes tipados em TypeScript, Swift ou Kotlin para um contrato compilado
- publicar bibliotecas Kotodama reutilizáveis
- fixar um grafo transitivo exato em `Musubi.lock`
- reconstruir a fonte de dependência a partir dos compromissos de arquivo finalizados SoraFS
- construir e testar um pacote ou um espaço de trabalho com vários pacotes
- inspecionar, publicar, puxar, manter ou criar alias de pacotes através do registro on-chain

## Nomes de Pacotes {#package-names}

Os seletores de pacotes canônicos usam:

```text
namespace/package
```

Identificadores exatos de lançamento adicionam uma versão:

```text
namespace/package@version
```

Não há `@` à frente de um namespace. Um namespace é ou uma raiz de espaço de dados, como `universal`, ou um namespace qualificado por domínio, como `dex.universal`. O livro-razão vincula esse namespace estrutural a um espaço de dados de origem estável antes que um pacote possa ser reivindicado.

## manifesto técnico e Lockfile {#manifest-and-lockfile}

Um pacote utiliza o esquema fechado da primeira versão `Musubi.toml`. O manifesto técnico deve declarar `manifest-version = 1`, Kotodama edição `"1"`, e IVM ABI versão `1`; não há manifesto técnico alternativo ou modo ABI.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

Dependências podem usar versões exatas, requisitos com caret ou tilde, curingas como `1.*`, e conjuntos de comparadores separados por vírgula como `>=1.0.0,<2.0.0`. A chave da tabela de dependências é o alias de importação local do pai; `package` é sempre o seletor de registro canônico.

`Musubi.lock` vincula o grafo ao `NetworkId` exato derivado da gênese e a um instantâneo finalizado do registro. Ele registra as raízes selecionadas do espaço de trabalho e os nós de lançamento imutáveis, incluindo versão, código-fonte, interface, arquivo, ABI e os compromissos exatos das arestas de dependência. Versões paralelas são permitidas quando o grafo resolvido as exige.

## Criar um projeto de contrato {#create-a-contract-project}

Os exemplos de contrato chamam os executáveis `musubi`, `koto` e `iroha` compilados a partir da mesma revisão do Iroha. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` executa o mesmo CLI do Musubi a partir de qualquer diretório, como fazem os exemplos de pacotes abaixo.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

O modelo de contrato padrão cria:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

O seiyaku `Counter` tem um contador inteiro, um hook de ativação `hajimari`, um ponto de entrada `increment` protegido pela permissão declarada `Increment` e uma visão pública `current`. Quatro testes cobrem a ativação, atualizações bem-sucedidas, um erro nominal do contrato e a rejeição de um chamador não autorizado. A configuração de teste concede explicitamente a permissão da instância e a permissão de ciclo de vida, portanto os testes locais não precisam de carteira, registro nem de uma rede em execução.

Use `musubi init .` para um diretório existente; ele mantém os arquivos de código-fonte existentes. `--name` substitui o nome do pacote inferido a partir do diretório. O manifesto gerado é:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Cada alvo de contrato nomeia um arquivo de código-fonte `.ko` e produz um artefato. Um alvo de teste nomeia um arquivo de teste ou um diretório de arquivos de teste. O módulo de testes do modelo seleciona seu contrato com `koto_test { target: "../contracts/counter.ko" }`, e suas chamadas passam registros de argumentos tipados, como `arguments: { step: 2 }`.

As compilações locais usam o perfil `dev` e gravam o artefato, seu manifesto e sua interface pública em `target/kotodama/local/counter/dev/`. `--profile NAME` seleciona outro diretório de saída; a implantação e as chamadas compilam com `production`. O namespace provisório `local` é para trabalho local: `musubi publish` o recusa até que `[package] namespace` nomeie um namespace do registro no qual você tenha autorização para publicar.

## Verificar, testar e inspecionar {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

Em um espaço de trabalho, `--workspace` seleciona todos os membros e `-p namespace/package` seleciona um pacote. `--manifest-path PATH` nomeia um manifesto explícito em vez de procurá-lo nos diretórios ancestrais. `--format json` grava um único documento versionado; `--format sarif` se aplica a `check`, `build` e `test` e traz os mesmos diagnósticos do Kotodama.

As regras de lint do Kotodama emitem avisos por padrão. Uma tabela `[lints]` define um nível para cada nome de regra:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

Um pacote sem tabela própria usa a tabela da raiz do seu espaço de trabalho. `musubi check`, `build` e `test` aceitam `--deny-warnings` para uma única execução. `koto explain --list` lista os códigos de diagnóstico e as regras de lint, e `koto explain K5013` explica um deles; consulte também [Diagnósticos do Kotodama](/pt/reference/kotodama-diagnostics.md).

Para um editor que fala o protocolo do servidor de linguagem, inicie:

```bash
musubi lsp --manifest-path Musubi.toml
```

O servidor usa as mesmas informações de pacote e de bloqueio que as compilações. Ele atende alvos de contrato e de biblioteca, buffers de código-fonte e de manifesto não salvos, diagnósticos, navegação e lentes de teste. Se um código-fonte compartilhado pertencer a vários contratos, selecione seu alvo semântico com `--contract NAME`. As recargas nunca alteram as dependências: salve as alterações de dependências e execute `musubi check` antes de recarregar o editor.

`check`, `build` e `test` locais usam por padrão o discriminante de cadeia de endereços de conta `753`. Uma vinculação de rede do espaço de trabalho, um perfil integrado como `--network taira`, uma configuração de cliente fornecida com `--config` ou um `--chain-discriminant` explícito podem selecionar outro valor. `--zk` habilita a superfície ZK do Kotodama para os contratos e testes selecionados; o servidor do editor aceita a mesma opção.

## Gerar clientes tipados {#generate-typed-clients}

Gerar um cliente a partir do artefato completo após `musubi build`:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

Use cada arquivo com o SDK do Iroha correspondente. A geração verifica o artefato e lê seus esquemas autenticados de argumentos e de retorno; um manifesto avulso não é aceito. Tipos nominais de pacotes diferentes permanecem distintos. Cada construtor gerado carrega o hash de código exato, o ponto de entrada e os esquemas, e retorna um tipo de solicitação distinto de visão, chamada, ativação (`hajimari`) ou atualização (`kaizen`) com um decodificador de resultado verificado.

Os construtores não assinam, não escolhem taxas nem selecionam um endereço de implantação. Escolha a operação do SDK correspondente e verifique se o hash de código ativo do alvo corresponde ao cliente gerado. Os valores `int`, decimais e de quantidade do Kotodama usam os tipos numéricos sem perdas dos SDKs; não os converta em números de ponto flutuante. O transporte JSON do TypeScript aceita `DataSpaceId` apenas dentro do intervalo de inteiros seguros do JavaScript, enquanto Swift e Kotlin preservam todo o intervalo sem sinal de 64 bits.

Um contrato cujos pontos de entrada públicos podem alcançar `crypto::private_input` precisa de um provador ou de um host de teste local que forneça testemunhas privadas brutas. As compilações informam `W_PROVER_PRIVATE_INPUT` com os pontos de entrada afetados, e o Musubi se recusa a implantar o artefato porque os hosts de consenso de produção não podem fornecer essas testemunhas. `--zk` sozinho não causa isso. Gere as provas fora do host de consenso e implante um contrato que verifique provas públicas. Para prazos determinísticos, sementes de época públicas e um exemplo completo de compromisso, consulte [Determinismo e aleatoriedade](/pt/guide/tutorials/randomness.md).

## Reutilizar bibliotecas de código-fonte {#reuse-source-libraries}

Crie uma biblioteca ao lado do projeto de contrato com uma interface pública explícita:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

O manifesto da biblioteca contém:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

Substitua a função TODO gerada em `arithmetic/src/lib.ko`:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

Uma biblioteca é um `module`. Ela pode exportar funções, constantes, estruturas, enumerações e enumerações de erro; as demais declarações permanecem privadas. As identidades do módulo e do pacote continuam fazendo parte da identidade dos tipos nominais. O estado persistente e os hooks de ciclo de vida pertencem a um alvo de contrato `seiyaku`.

Volte ao projeto de contrato e adicione a dependência local:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

As dependências de caminho devem permanecer sob uma única raiz de espaço de trabalho. Para dois pacotes irmãos independentes, `--create-workspace` grava um `Musubi.toml` pai que lista ambos como membros. Ele recusa pacotes que já tenham vinculações de rede, diários de implantação ou de chamadas, ou estado de publicação, e lista qualquer `Musubi.lock` de membro que o espaço de trabalho não lê mais, para que você possa excluí-lo. Se já existir um espaço de trabalho, liste ambos os pacotes em seu `members` e omita `--create-workspace`.

O alias da dependência disponibiliza os nomes exportados para o contrato, de modo que seu código-fonte pode chamar `arithmetic::twice(3)`. Uma chamada a um nome não exportado é rejeitada. As dependências do registro usam um seletor de pacote canônico e um requisito de versão, como em [Fluxo de trabalho local](#local-workflow).

Uma importação de interface compilada, `import seiyaku "./interfaces/pool.to" as Pool;`, lê o artefato `.to` completo a partir do pacote importador. O Musubi inclui exatamente esses bytes no inventário de código-fonte e no compromisso do pacote; um manifesto JSON avulso não substitui o artefato. O [percurso pela linguagem](/pt/guide/tutorials/kotodama.md#typed-contract-calls-and-events) mostra chamadas tipadas por meio de interfaces importadas.

## Vincular uma rede e implantar {#bind-a-network-and-deploy}

Use uma conta com fundos cuja configuração de cliente fique fora do projeto, e um alias que ela possa gerenciar. O executor exige `CanManageAccountAlias` para o alias exato ou seu escopo pai, conforme descrito em [Compilar e implantar um contrato inteligente](/pt/cookbook/smart-contracts.md#prerequisites). Vincule a rede e o alias do alvo de contrato:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

Substitua `counter::your-domain.universal` por um alias em um domínio que você possui (`name::domain.dataspace`). A vinculação registra a identidade da rede, o perfil de endereços, o pagador de taxas, a referência à configuração do cliente e o alias do alvo, e se torna o padrão do espaço de trabalho. Os namespaces de pacotes e os aliases de implantação são escolhidos de forma independente.

A implantação recompila o código-fonte bloqueado, retém um plano de transações assinado e recuperável e imprime um recibo com o endereço do contrato depois de verificar o artefato armazenado e o alias. Como o modelo declara `hajimari`, a nova instância rejeita qualquer outra chamada e visão até a ativação, e a saída da implantação imprime um comando de ativação ao qual você adiciona as opções de limite de taxa mostradas abaixo.

Antes de chamar `increment`, conceda ao chamador a permissão `Increment` com escopo de instância. Salve este JSON como `increment-permission.json`, substituindo o endereço pelo do recibo de implantação:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

Mantenha o objeto `payload` aninhado compacto, como mostrado; o CLI rejeita uma carga útil de permissão que não esteja na forma JSON canônica.

A conta proprietária atual da instância ou uma conta que já detenha essa permissão exata pode concedê-la; a propriedade pelo Parlamento não confere autoridade de concessão. Use a configuração de cliente desse concedente e o ID de conta canônico do chamador:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

Em seguida, ative e use o contrato:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

Os argumentos JSON `int` são strings decimais canônicas, portanto `step` é `"1"`. `--args-file PATH` lê o mesmo objeto de argumentos nomeados a partir de um arquivo. Quando o chamador configurado ainda não a possui, a chamada de ativação prepara primeiro a autoconcessão exata de `CanInvokeContractEntrypoint` para `hajimari`; o fluxo de chamada nunca concede `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` implanta e ativa em um único comando. Para este modelo, a concessão de `Increment` pode vir depois da ativação.

Chamadas mutáveis exigem uma autorização de taxa agregada finita. A vinculação de rede acima registra um pagador de taxas, mas nenhum máximo de taxas, portanto passe as opções de limite de taxa: defina `FEE_ASSET` como o ID da definição de ativo cobrada e `MAX_FEE` como um limite agregado positivo que cubra a chamada e qualquer autoconcessão de ciclo de vida. `musubi call` simula sobre o estado atual antes de assinar e deriva o limite de gás do gás simulado com uma margem; `--gas-limit` o define explicitamente. Uma chamada que primeiro concede sua própria permissão de ciclo de vida não pode ser simulada antecipadamente e usa 1,500,000 de gás, a menos que `--gas-limit` seja informado.

As permissões do chamador e as permissões de efeito do próprio contrato são separadas. Conceder a um chamador uma permissão declarada não permite que a conta do contrato realize operações no livro-razão; esses efeitos precisam de permissões detidas pelo próprio contrato.

`--prepare` retém um plano de implantação ou de chamada sem enviá-lo e imprime seu diário. `musubi deploy --resume JOURNAL` ou `musubi call --resume JOURNAL` recupera exatamente essas transações assinadas sem recompilá-las nem assiná-las novamente.

## Configurar Taira SoraFS Buscando {#configure-taira-sorafs-fetching}

Taira é a testnet pública deste fluxo de trabalho. Comece com uma configuração de cliente Taira que contenha a cadeia registrada e a identidade de rede atualmente fixada e derivada da gênese; depois, adicione abaixo os vínculos de busca autenticada específicos do provedor. Uma reinicialização da Taira pode alterar o `NetworkId`; atualize-o pelo perfil de implantação assinado, em vez de inferi-lo pelo UUID estável da cadeia. O material de assinatura da conta e as chaves do operador do provedor devem permanecer em arquivos do ambiente de execução acessíveis somente pelo proprietário.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Descubra os provedores admitidos de Taira a partir da raiz da testnet pública:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

O catálogo de provedores fornece identidades de provedores e endpoints anunciados. Obtenha a autorização correspondente do operador junto ao provedor escolhido. O tempo de execução do software usa essa chave para solicitar tokens de stream limitados; os tokens não são argumentos CLI nem conteúdo de arquivo de bloqueio.

Não use um pino de validador Taira URL como `url`. Os validadores registrados têm o armazenamento incorporado SoraFS desativado. Seus pontos de extremidade `https://taira-validator-{1,2,3,4}.sora.org` aceitam registro de pino, enquanto leituras de arquivo usam a origem HTTPS do provedor admitido selecionado.

## Fluxo de Trabalho Local {#local-workflow}

A partir do diretório raiz do workspace Iroha upstream, crie ou entre no diretório do pacote e execute Musubi através do Cargo:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` resolve o gráfico de registro finalizado, atualiza `Musubi.lock` quando permitido e preenche o cache local imutável a partir de locais SoraFS autenticados. `check`, `build`, `test` e `package` realizam as mesmas verificações de gráfico e cache antes do seu próprio trabalho.

Use `--locked` para rejeitar qualquer alteração no arquivo de bloqueio. Use `--offline` apenas quando tanto o índice do registro quanto todos os arquivos necessários já estiverem em cache. `--frozen` combina essas duas restrições. Uma falta de cache offline falha; Musubi nunca escreve um arquivo de bloqueio não resolvido.

As fontes de dependência são vinculadas reescrevendo chamadas qualificadas, como `math::add()`, para nomes internos determinísticos do Kotodama. Uma chamada de dependência a um nome não exportado é rejeitada. Bibliotecas importadas expõem apenas suas exportações declaradas; os alvos locais `[[contract]]` e `[[test]]` permanecem como alvos de pacote explícitos.

## Verificação e Reparação de Cache {#cache-verification-and-repair}

Os comandos de cache público operam em arquivos imutáveis, registrados no registro:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` coloca em quarentena descendentes confiáveis corrompidos e busca novamente arquivos exatos quando as evidências do provedor finalizado o permitem. A poda é deliberadamente projetada para falhar fechada em mutações ativas e não vazias; use `--dry-run` para inspecionar os candidatos classificados.

## Empacotamento e Publicação {#packaging-and-publishing}

Inspecione o conjunto de arquivos positivos limpos antes de escrever um arquivo, e então construa o pacote canônico:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` grava `target/package/<namespace>-<name>-<version>.car`. O CAR vincula o manifesto canônico do pacote, o manifesto de versão semântica, o bloqueio exato de verificação, a árvore de origem, o resumo da interface e o compromisso do arquivo SoraFS. A CLI da primeira versão não oferece comandos separados `pack`, `--car-out`, `--sorafs-manifest-out` ou `--source-plan-out`.

A publicação é um fluxo de trabalho de rede assinado e retomável. O `client.toml` selecionado deve conter as ligações obrigatórias `[musubi.publication]`, bem como a conta e a configuração de rede Taira. Empacote exatamente um membro do espaço de trabalho:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

Use `--detach` para retornar após o diário de operação e o limite de entrada de semente serem duráveis. Continue uma operação durável com `publish --resume <operation-id> --config client.toml`. O caminho mais estreito `--recover <operation-id>` apenas reconstrói faltando registros auxiliares imutáveis para um diário pré-ingresso intacto. Não há publicação `--dry-run` nem fallback genérico de upload público; execute `package --list` e `package` para verificação prévia local.

## Consultas de Registro e Ciclo de Vida {#registry-queries-and-lifecycle}

Pesquisar e inspecionar o registro finalizado com a mesma configuração de cliente Taira:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

Yanking exclui uma versão imutável de novas resoluções enquanto bloqueios exatos existentes permanecem reproduzíveis. Leia a revisão atual do yank primeiro, então envie uma mutação de comparar e definir:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Use `unyank` com o mesmo pacote, versão e revisão recém-lida para reverter esse estado. A propriedade do pacote e os papéis de mantenedor controlam publicação, remoção, metadados, e permissões de localização de arquivo. Alias globais têm seu próprio registro com preço, histórico de retarget e revisões de comparar-e-definir; eles não são atalhos de propriedade de pacote.

## Iroha Superfícies {#iroha-surfaces}

Musubi usa instruções e consultas V1 de primeira versão:

|Superfície|Propósito|
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Vincule um namespace ao seu espaço de dados estável.|
| `RegisterMusubiArchiveV1`                            |Registrar um compromisso de arquivo de origem autenticado imutável.|
| `AddMusubiArchiveLocationV1`                         |Adicionar ou renovar um local de arquivo comprovado SoraFS.|
| `PublishMusubiReleaseV1`                             |Reivindique ou atualize um pacote e publique uma versão imutável.|
| `SetMusubiReleaseYankV1`                             |Compare e defina o estado removido de uma versão exata.|
| `InviteMusubiPackageMaintainerV1`                    |Inicie o fluxo de convite de função de pacote explícito.|
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    |Registrar ou redirecionar um alias global governado.|
| `AssertMusubiReleaseDigestV1`                        |Afirme o valor exato e imutável do resumo criptográfico da versão.|
| `FindMusubiExactPackageV1`                           |Leia um pacote exato e suas revisões.|
| `FindMusubiExactReleaseV1`                           |Leia um instantâneo exato de lançamento.|
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |Resolva ou liste os candidatos a lançamento finalizados.|
| `FindMusubiArchiveLocationsV1`                       |Leia locais de arquivo finalizados suportados pelo provedor.|
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     |Leia o alvo do alias atual ou seu histórico imutável.|

Torii expõe a família de rotas do aplicativo sob `/v1/musubi/*`. As ferramentas MCP usam os nomes atuais de `iroha.musubi.queries.*` e `iroha.musubi.instructions.*`. Veja [Torii pontos de extremidade](/pt/reference/torii-endpoints.md) e o [referência de consulta](/pt/reference/queries.md) para o mapa mais amplo de API.
