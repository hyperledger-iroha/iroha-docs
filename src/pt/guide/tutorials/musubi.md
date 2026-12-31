---
translation_locale: pt
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Pacotes Kotodama do Musubi {#musubi-kotodama-packages}

O Musubi é o gerenciador de pacotes e a ferramenta de contratos da Kotodama, a linguagem de contratos inteligentes do Iroha. Ele cria, compila e testa um contrato no seu computador, implanta-o em uma rede e o chama.

O Musubi também gerencia bibliotecas compartilhadas. Ele resolve um grafo exato de dependências na cadeia, autentica arquivos de código-fonte do SoraFS, monta arquivos CAR canônicos e publica versões imutáveis por meio do Iroha.

Use o Musubi quando precisar:

- criar, testar, implantar e chamar um contrato Kotodama
- gerar clientes tipados em TypeScript, Swift ou Kotlin para um contrato compilado
- publicar bibliotecas Kotodama reutilizáveis
- fixar um grafo transitivo exato em `Musubi.lock`
- reconstruir o código-fonte das dependências a partir de compromissos finalizados de arquivos do SoraFS
- compilar e testar um único pacote ou um workspace com vários pacotes
- inspecionar, publicar, retirar com yank e manter pacotes ou criar aliases para eles por meio do registro na cadeia

## Instalar o Musubi {#install-musubi}

Compile o comando a partir da raiz do repositório do Iroha:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## Criar e testar um contrato {#create-and-test-a-contract}

`musubi new` cria um pacote que já funciona: um contrato de contador, quatro testes, um README e um `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` encontra erros, `test` executa os testes na Iroha Virtual Machine no seu computador e `build` grava o bytecode em `target/kotodama/local/counter/dev/counter.to`. Nenhum desses comandos precisa de uma rede ou de uma carteira.

O seiyaku `Counter` tem um contador inteiro, um hook de ativação `hajimari`, um ponto de entrada `increment` protegido pela permissão declarada `Increment` e uma visão pública `current`. Quatro testes cobrem a ativação, atualizações bem-sucedidas, um erro nominal do contrato e a rejeição de um chamador não autorizado. A configuração de teste concede explicitamente a permissão da instância e a permissão de ciclo de vida, portanto os testes locais não precisam de carteira, registro nem de uma rede em execução.

Para executar um único teste, use `musubi test --filter owner_raises_the_count --exact`. Para criar um pacote em um diretório que já existe, use `musubi init`.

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

`check`, `build` e `test` locais usam por padrão o discriminante de cadeia de endereços de conta `753`. Uma vinculação de rede do espaço de trabalho, um perfil integrado como `--network taira`, uma configuração de cliente fornecida com `--config` ou um `--chain-discriminant` explícito podem selecionar outro valor. `--zk` habilita a superfície ZK do Kotodama para os contratos e testes selecionados; o servidor do editor aceita a mesma opção.

Um contrato cujos pontos de entrada públicos podem alcançar `crypto::private_input` precisa de um provador ou de um host de teste local que forneça testemunhas privadas brutas. As compilações informam `W_PROVER_PRIVATE_INPUT` com os pontos de entrada afetados, e o Musubi se recusa a implantar o artefato porque os hosts de consenso de produção não podem fornecer essas testemunhas. `--zk` sozinho não causa isso. Gere as provas fora do host de consenso e implante um contrato que verifique provas públicas. Para prazos determinísticos, sementes de época públicas e um exemplo completo de compromisso, consulte [Determinismo e aleatoriedade](/pt/guide/tutorials/randomness.md).

## Gerar código de cliente {#generate-client-code}

`musubi bindgen` lê um contrato compilado e grava construtores de requisições e decodificadores de resultados tipados para uma aplicação:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

Use cada arquivo com o SDK do Iroha correspondente. A geração verifica o artefato e lê seus esquemas autenticados de argumentos e de retorno; um manifesto avulso não é aceito. Tipos nominais de pacotes diferentes permanecem distintos. Cada construtor gerado carrega o hash de código exato, o ponto de entrada e os esquemas, e retorna um tipo de solicitação distinto de visão, chamada, ativação (`hajimari`) ou atualização (`kaizen`) com um decodificador de resultado verificado.

Os construtores não assinam, não escolhem taxas nem selecionam um endereço de implantação. Escolha a operação do SDK correspondente e verifique se o hash de código ativo do alvo corresponde ao cliente gerado. Os valores `int`, decimais e de quantidade do Kotodama usam os tipos numéricos sem perdas dos SDKs; não os converta em números de ponto flutuante. O transporte JSON do TypeScript aceita `DataSpaceId` apenas dentro do intervalo de inteiros seguros do JavaScript, enquanto Swift e Kotlin preservam todo o intervalo sem sinal de 64 bits.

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

## Implantar e chamar um contrato {#deploy-and-call-a-contract}

Estas etapas usam uma [rede local](/pt/guide/tutorials/index.md#prepare-a-local-network) em `../localnet`. Primeiro, forneça uma carteira ao Musubi e obtenha um domínio para o nome do contrato:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

O Musubi mantém as carteiras em um diretório privado fora do seu projeto. Para a rede de testes pública, use `musubi wallet create` e `musubi wallet fund`: eles criam uma conta na Taira e colocam fundos nela a partir do faucet.

Vincule o pacote à rede e dê ao contrato um nome na cadeia. Em seguida, implante-o:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` grava `Musubi.networks.toml`. Esse arquivo armazena o ID da rede e o caminho da configuração da carteira, nunca uma chave.

`deploy` recompila o contrato com o perfil `production`, mostra as taxas, envia as transações e aguarda até que estejam `Applied`. O contador declara um hook `hajimari`, que define seu primeiro estado. O contrato rejeita qualquer outra chamada até que esse hook tenha sido executado. `--activate` o executa após a implantação.

`--max-fee` é o máximo que você concorda em pagar pelo hook, no ativo que `--max-fee-asset` indica. O ID acima é XOR em uma rede local gerada. Uma chamada de contrato primeiro reserva a taxa de todo o seu limite de gás, cerca de 75 XOR nessa rede, e depois paga apenas pelo gás que usou, o que é menos de 1 XOR para este contrato.

O contador permite que somente os titulares da permissão `Increment` dele o alterem. Salve este arquivo como `increment.json`, com o endereço do contrato que `deploy` exibiu:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

Mantenha o `payload` em uma única linha, sem espaços. A CLI só o aceita como [JSON canônico](/pt/blockchain/metadata.md#json-input-for-the-cli).

Conceda a permissão à sua conta, chame o contrato e leia o resultado:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

Escreva os argumentos `int` como strings decimais, como `"1"`. `call` simula a chamada antes de assiná-la e para quando a simulação falha. `view` lê o estado e não tem custo.

As permissões do chamador e as permissões de efeito do próprio contrato são separadas. Conceder a um chamador uma permissão declarada não permite que a conta do contrato realize operações no livro-razão; esses efeitos precisam de permissões detidas pelo próprio contrato.

### Recuperar uma implantação interrompida {#recover-an-interrupted-deployment}

`deploy` e `call` salvam as transações assinadas em um diário em `target/` antes de enviá-las. Se o comando parar, continue com o caminho desse diário:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

O Musubi então acompanha as mesmas transações; ele não assina novas. `--prepare` cria o diário sem enviar nada, e `--cancel <JOURNAL>` descarta um plano que nunca foi enviado.

## Vincular uma rede e implantar {#bind-a-network-and-deploy}

Use uma conta com fundos cuja configuração de cliente fique fora do projeto, e um alias que ela possa gerenciar. O executor exige `CanManageAccountAlias` para o alias exato ou seu escopo pai, conforme descrito em [Compilar e implantar um contrato inteligente](/pt/cookbook/smart-contracts.md#troubleshooting). Vincule a rede e o alias do alvo de contrato:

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

Chamadas mutáveis exigem uma autorização de taxa agregada finita. A vinculação de rede acima registra um pagador de taxas, mas nenhum máximo de taxas, portanto passe as opções de limite de taxa: defina `FEE_ASSET` como o ID da definição de ativo cobrada e `MAX_FEE` como um limite agregado positivo que cubra a chamada e qualquer autoconcessão de ciclo de vida. `musubi call` simula sobre o estado atual antes de assinar e deriva o limite de gás do gás simulado com uma margem; `--gas-limit` o define explicitamente. Uma chamada que primeiro concede sua própria permissão de ciclo de vida não pode ser simulada antecipadamente e usa 1,500,000 de gás, a menos que `--gas-limit` seja informado.

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

Os argumentos JSON `int` são strings decimais canônicas, portanto `step` é `"1"`. `--args-file PATH` lê o mesmo objeto de argumentos nomeados a partir de um arquivo. Quando o chamador configurado ainda não a possui, a chamada de ativação prepara primeiro a autoconcessão exata de `CanInvokeContractEntrypoint` para `hajimari`; o fluxo de chamada nunca concede `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` implanta e ativa em um único comando. Para este modelo, a concessão de `Increment` pode vir depois da ativação.

## Nomes de pacotes {#package-names}

Os seletores canônicos de pacotes usam:

```text
namespace/package
```

Os identificadores exatos de versões publicadas acrescentam o número da versão:

```text
namespace/package@version
```

Não há `@` inicial antes de um namespace. Um namespace é uma raiz de espaço de dados, como `universal`, ou um espaço de dados qualificado por domínio, como `dex.universal`. O livro-razão vincula esse namespace estrutural a um único espaço de dados de origem estável antes que um pacote possa ser reivindicado.

## Manifesto e lockfile {#manifest-and-lockfile}

Um pacote usa o esquema fechado de `Musubi.toml` da primeira versão. O manifesto deve declarar `manifest-version = 1`, a edição `"1"` de Kotodama e a versão `1` da ABI da IVM; não há um modo alternativo de manifesto nem de ABI.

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

Este exemplo é uma biblioteca. Um pacote também pode declarar contratos e testes:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Cada alvo de contrato nomeia um arquivo de código-fonte `.ko` e produz um artefato. Um alvo de teste nomeia um arquivo de teste ou um diretório de arquivos de teste. O módulo de testes do modelo seleciona seu contrato com `koto_test { target: "../contracts/counter.ko" }`, e suas chamadas passam registros de argumentos tipados, como `arguments: { step: 2 }`.

Uma tabela `[lints]` define um nível para cada lint do compilador, por exemplo, `unused-local = "deny"`. `koto explain --list` lista os lints. Para compilar vários pacotes juntos, coloque-os em um diretório cujo `Musubi.toml` tenha uma tabela `[workspace]` com `members`.

As dependências podem usar versões exatas, requisitos com circunflexo ou til, curingas como `1.*` e conjuntos de comparadores separados por vírgulas, como `>=1.0.0,<2.0.0`. A chave da tabela de dependências é o alias de importação local do pacote que a declara; `package` é sempre o seletor canônico do registro.

`Musubi.lock` vincula o grafo ao `NetworkId` exato, derivado do gênesis, e a um snapshot finalizado do registro. Ele registra as raízes selecionadas do workspace e as entradas imutáveis das versões no grafo, incluindo os compromissos exatos da versão, do código-fonte, da interface, do arquivo do pacote, da ABI e das arestas de dependência. Versões paralelas são permitidas quando o grafo resolvido as exige.

## Configurar a busca do SoraFS na Taira {#configure-taira-sorafs-fetching}

Você só precisa desta seção quando um pacote depende de uma biblioteca do registro.

A Taira é a rede de testes pública para este fluxo de trabalho. Comece com uma configuração de cliente da Taira que tenha a cadeia incluída no repositório e a identidade de rede fixada atual, derivada do gênesis; em seguida, adicione os vínculos de busca autenticada específicos do provedor mostrados abaixo. Uma reinicialização da Taira pode alterar o `NetworkId`; atualize-o a partir do perfil de implantação assinado em vez de deduzi-lo do UUID estável da cadeia. O material de assinatura da conta e as chaves de operador do provedor devem permanecer em arquivos de execução acessíveis somente ao proprietário.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Uma reinicialização completa da Taira muda o ID da rede. Compare o seu valor com o que a rede informa e com o anúncio do operador:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Descubra os provedores admitidos da Taira a partir da raiz pública da rede de testes:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

O catálogo de provedores fornece as identidades dos provedores e os endpoints anunciados. Obtenha a autorização de operador correspondente com o provedor escolhido. O ambiente de execução usa essa chave para solicitar tokens de stream limitados; os tokens não são argumentos da CLI nem conteúdo do arquivo de lock.

Não use uma URL de pin de um validador da Taira como `url`. Os validadores incluídos no repositório têm o armazenamento SoraFS incorporado desabilitado. Os endpoints `https://taira-validator-{1,2,3,4}.sora.org` deles aceitam o registro de pins, enquanto as leituras de arquivos usam a origem HTTPS do provedor admitido selecionado.

## Fluxo de trabalho local {#local-workflow}

Crie um pacote de biblioteca, adicione uma dependência e execute cada etapa com a configuração de cliente da seção acima:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` resolve o grafo finalizado do registro, atualiza `Musubi.lock` quando permitido e preenche o cache local imutável a partir de localizações autenticadas do SoraFS. `check`, `build`, `test` e `package` executam as mesmas verificações de grafo e de cache antes do próprio trabalho.

Use `--locked` para rejeitar qualquer mudança no arquivo de lock. Use `--offline` somente quando o índice do registro e todos os arquivos de pacotes necessários já estiverem em cache. `--frozen` combina essas duas restrições. A ausência de um item no cache offline causa uma falha; o Musubi nunca grava um arquivo de lock não resolvido.

As fontes de dependência são vinculadas reescrevendo chamadas qualificadas, como `math::add()`, para nomes internos determinísticos do Kotodama. Uma chamada de dependência a um nome não exportado é rejeitada. Bibliotecas importadas expõem apenas suas exportações declaradas; os alvos locais `[[contract]]` e `[[test]]` permanecem como alvos de pacote explícitos.

## Verificação e reparo do cache {#cache-verification-and-repair}

Os comandos públicos de cache operam em arquivos de pacotes imutáveis, com compromisso no registro:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` coloca em quarentena os descendentes confiáveis corrompidos e busca novamente os arquivos de pacotes exatos quando as evidências finalizadas dos provedores o permitem. A limpeza recusa deliberadamente, por segurança, qualquer mudança real que não seja vazia; use `--dry-run` para inspecionar os candidatos classificados.

## Empacotamento e publicação {#packaging-and-publishing}

Inspecione o conjunto limpo de arquivos a incluir antes de gravar um arquivo de pacote e, em seguida, monte o pacote canônico:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` grava `target/package/<namespace>-<name>-<version>.car`. O CAR vincula o manifesto canônico do pacote, o manifesto semântico da versão, o lock exato de verificação, a árvore de código-fonte, o digest da interface e o compromisso do arquivo do SoraFS. Não há comandos separados `pack`, `--car-out`, `--sorafs-manifest-out` nem `--source-plan-out` na CLI da primeira versão.

A publicação é um fluxo de trabalho de rede assinado e que pode ser retomado. O `client.toml` selecionado deve conter os vínculos obrigatórios de `[musubi.publication]`, além da configuração da conta e da rede Taira:

| Chave | Valor |
| --- | --- |
| `seed_ingress_url` | Endereço HTTPS do serviço que recebe o arquivo do pacote |
| `storage_coordinator_url` | Endereço HTTPS do serviço que fixa e replica esse arquivo |
| `ingress_broker` | ID da conta do serviço de ingresso admitido |
| `seed_provider` | ID do primeiro provedor de armazenamento do SoraFS |
| `expected_policy_revision` | Revisão da política do registro que você espera |
| `provider_gateways` | Para cada provedor: `provider_id`, `url` e `attestation_url` |
| `request_timeout_ms` | Timeout de requisição opcional |
| `namespace_delegation_file` | Prova opcional de que o proprietário de um namespace permite que você publique |

Obtenha esses valores com o operador do registro. O namespace do pacote deve estar registrado no livro-razão, e `musubi publish` recusa o namespace provisório `local`. Empacote exatamente um membro do workspace:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

Use `--detach` para retornar depois que o diário da operação e a etapa de ingresso inicial estiverem gravados de forma durável. Continue uma operação durável com `publish --resume <operation-id> --config client.toml`. O caminho mais restrito `--recover <operation-id>` apenas reconstrói sidecars imutáveis ausentes para um diário intacto, anterior ao ingresso. Não há `--dry-run` para publicação nem uma alternativa genérica de upload público; execute `package --list` e `package` para a verificação prévia local.

## Consultas e ciclo de vida do registro {#registry-queries-and-lifecycle}

Pesquise e inspecione o registro finalizado com a mesma configuração de cliente da Taira:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

Retirar uma versão com yank exclui essa versão imutável das novas resoluções, enquanto os locks exatos existentes continuam reproduzíveis. Primeiro, leia a revisão atual do yank; depois, envie uma alteração de comparação e troca (compare-and-set). A revisão é `revisions.yank` no resultado da consulta `/v1/musubi/queries/exact-release`:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Use `unyank` com o mesmo pacote, a mesma versão e uma revisão recém-lida para reverter esse estado. A propriedade do pacote e os papéis de mantenedor controlam as permissões de publicação, yank, metadados e localização de arquivos do pacote. Os aliases globais têm seus próprios registros pagos, histórico de redirecionamentos e revisões de comparação e troca (compare-and-set); eles não são atalhos para a propriedade de pacotes.

`musubi owner` gerencia as pessoas de um pacote. `invite` oferece um papel, `accept` o aceita, e `list`, `set-role` e `remove` gerenciam os membros. Um proprietário controla tudo. Um mantenedor recebe qualquer uma de quatro permissões: `--publish`, `--yank`, `--metadata` e `--archive-locations`.

## Editores e scripts {#editors-and-scripts}

Para um editor que fala o protocolo do servidor de linguagem, inicie:

```bash
musubi lsp --manifest-path Musubi.toml
```

O servidor usa as mesmas informações de pacote e de bloqueio que as compilações. Ele atende alvos de contrato e de biblioteca, buffers de código-fonte e de manifesto não salvos, diagnósticos, navegação e lentes de teste. Se um código-fonte compartilhado pertencer a vários contratos, selecione seu alvo semântico com `--contract NAME`. As recargas nunca alteram as dependências: salve as alterações de dependências e execute `musubi check` antes de recarregar o editor.

Para scripts, `--format json` grava um documento JSON na saída padrão. `check`, `build` e `test` também aceitam `--format sarif` para ferramentas de análise de código. O status de saída indica o tipo de falha:

| Status | Significado |
| --- | --- |
| 0 | Sucesso |
| 2 | Uso, manifesto ou workspace incorreto |
| 3 | Problema no arquivo de lock |
| 4 | Problema de dependência ou arquivo ausente no modo offline |
| 5 | Falha do registro ou da rede |
| 6 | Não autorizado |
| 7 | Pacote, arquivo ou cache inválido |
| 8 | Erro do compilador |
| 9 | Falha na publicação |
| 10 | Erro de arquivo |
| 11 | Um teste falhou |
| 70 | Erro interno |

## Interfaces do Iroha {#iroha-surfaces}

O Musubi usa instruções e consultas V1 da primeira versão:

| Interface | Finalidade |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Vincule um namespace ao seu espaço de dados estável.|
| `RegisterMusubiArchiveV1` | Registra o compromisso imutável de um arquivo de código-fonte autenticado. |
| `RegisterMusubiProviderBundleAttestationV1` | Registra a prova de que um provedor de armazenamento guarda um arquivo de pacote. |
| `AddMusubiArchiveLocationV1` | Adiciona ou renova uma localização comprovada de arquivo no SoraFS. |
| `RetireMusubiArchiveLocationV1` | Desativa uma localização de arquivo de pacote. |
| `PublishMusubiReleaseV1` | Reivindica ou atualiza um pacote e publica uma versão imutável. |
| `SetMusubiReleaseYankV1` | Define, por comparação e troca (compare-and-set), o estado de yank de uma versão exata. |
| `SetMusubiPackageMetadataV1` | Altera os metadados mutáveis do pacote. |
| `InviteMusubiPackageMaintainerV1` | Inicia o fluxo explícito de convite para um papel no pacote. |
| `RecoverMusubiPackageV1` | Restaura o controle de um pacote por meio da governança. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | Registra ou redireciona um alias global governado. |
| `SetMusubiArtifactTakedownV1` | Bloqueia ou restaura um artefato por meio da governança. |
| `AssertMusubiReleaseDigestV1` | Assegura que o digest imutável da versão é exatamente o esperado. |
| `FindMusubiExactPackageV1` | Lê um pacote exato e suas revisões. |
| `FindMusubiExactReleaseV1` | Lê o snapshot de uma versão exata. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Resolve ou lista as versões candidatas finalizadas. |
| `FindMusubiMaintainersV1` | Lista os membros de um pacote. |
| `FindMusubiArchiveLocationsV1` | Lê as localizações finalizadas de arquivos mantidas por provedores. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | Lê o destino atual do alias ou seu histórico imutável. |
| `FindMusubiOrderedPrefixV1` | Lista os pacotes pelo início do nome. |

O Torii expõe a família de rotas da aplicação em `/v1/musubi/*`. As ferramentas MCP usam os nomes atuais `iroha.musubi.queries.*` e `iroha.musubi.instructions.*`. Consulte [Endpoints do Torii](/pt/reference/torii-endpoints.md) e a [referência de consultas](/pt/reference/queries.md) para ver o mapa mais amplo da API.
