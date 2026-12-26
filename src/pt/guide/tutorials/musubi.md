---
translation_locale: pt
translation_source: /guide/tutorials/musubi.md
translation_source_hash: f707ebae6f79dcffd092d676f830ccd07cb4793a4ccfb2f2e2be2d923213f4f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Pacotes Kotodama do Musubi {#musubi-kotodama-packages}

O Musubi é o gerenciador de pacotes e a ferramenta de contratos da Kotodama, a linguagem de contratos inteligentes do Iroha. Ele cria, compila e testa um contrato no seu computador, implanta-o em uma rede e o chama.

O Musubi também gerencia bibliotecas compartilhadas. Ele resolve um grafo exato de dependências na cadeia, autentica arquivos de código-fonte do SoraFS, monta arquivos CAR canônicos e publica versões imutáveis por meio do Iroha.

Use o Musubi quando precisar:

- criar, testar, implantar e chamar um contrato Kotodama
- publicar bibliotecas reutilizáveis de funções Kotodama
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

Para executar um único teste, use `musubi test --filter owner_raises_the_count --exact`. Para criar um pacote em um diretório que já existe, use `musubi init`.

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

### Recuperar uma implantação interrompida {#recover-an-interrupted-deployment}

`deploy` e `call` salvam as transações assinadas em um diário em `target/` antes de enviá-las. Se o comando parar, continue com o caminho desse diário:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

O Musubi então acompanha as mesmas transações; ele não assina novas. `--prepare` cria o diário sem enviar nada, e `--cancel <JOURNAL>` descarta um plano que nunca foi enviado.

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

Uma tabela `[lints]` define um nível para cada lint do compilador, por exemplo, `unused-local = "deny"`. `koto explain --list` lista os lints. Para compilar vários pacotes juntos, coloque-os em um diretório cujo `Musubi.toml` tenha uma tabela `[workspace]` com `members`.

As dependências podem usar versões exatas, requisitos com circunflexo ou til, curingas como `1.*` e conjuntos de comparadores separados por vírgulas, como `>=1.0.0,<2.0.0`. A chave da tabela de dependências é o alias de importação local do pacote que a declara; `package` é sempre o seletor canônico do registro.

`Musubi.lock` vincula o grafo ao `NetworkId` exato, derivado do gênesis, e a um snapshot finalizado do registro. Ele registra as raízes selecionadas do workspace e as entradas imutáveis das versões no grafo, incluindo os compromissos exatos da versão, do código-fonte, da interface, do arquivo do pacote, da ABI e das arestas de dependência. Versões paralelas são permitidas quando o grafo resolvido as exige.

## Configurar a busca do SoraFS na Taira {#configure-taira-sorafs-fetching}

Você só precisa desta seção quando um pacote depende de uma biblioteca do registro.

A Taira é a rede de testes pública para este fluxo de trabalho. Comece com uma configuração de cliente da Taira que tenha a cadeia incluída no repositório e a identidade de rede fixada atual, derivada do gênesis; em seguida, adicione os vínculos de busca autenticada específicos do provedor mostrados abaixo. Uma reinicialização da Taira pode alterar o `NetworkId`; atualize-o a partir do perfil de implantação assinado em vez de deduzi-lo do UUID estável da cadeia. O material de assinatura da conta e as chaves de operador do provedor devem permanecer em arquivos de execução acessíveis somente ao proprietário.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"

[musubi.fetch]
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Antes de usar este `network_id`, compare-o com o que o nó informa e com o anúncio do operador:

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

Os códigos-fonte das dependências são vinculados pela reescrita de chamadas qualificadas, como `math::add()`, para nomes internos determinísticos de Kotodama. Uma chamada de dependência a uma função não exportada é rejeitada. As bibliotecas importadas expõem funções; os alvos locais `[[contract]]` e `[[test]]` continuam sendo alvos explícitos do pacote.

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

## Gerar código de cliente {#generate-client-code}

`musubi bindgen` lê um contrato compilado e grava construtores de requisições e decodificadores de resultados tipados para uma aplicação:

```bash
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out counter.ts
```

`--language` aceita `typescript`, `swift` e `kotlin`. O código gerado não assina transações nem escolhe taxas; use-o com o [SDK](/pt/guide/tutorials/index.md) correspondente.

## Editores e scripts {#editors-and-scripts}

`musubi lsp` é um servidor de linguagem para editores. Ele oferece diagnósticos e navegação para os contratos e as bibliotecas do workspace.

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
| `RegisterMusubiNamespaceBindingV1` | Vincula um namespace ao seu espaço de dados de origem estável. |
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
