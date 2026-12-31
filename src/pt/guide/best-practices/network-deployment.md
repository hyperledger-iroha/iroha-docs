---
translation_locale: pt
translation_source: /guide/best-practices/network-deployment.md
translation_source_hash: 580adfdf88155afca4bf11522f21ad785ff4053e8f0c853b6898b707246c8e11
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Implantação de rede {#network-deployment}

Trate uma rede Iroha como um sistema coordenado. Todos os validadores devem usar o mesmo gênesis assinado e o mesmo `network.toml` compartilhado. Um nó se recusa a iniciar quando uma configuração de consenso dele difere do gênesis assinado.

## Separação de ambientes {#environment-separation}

- Mantenha pacotes de configuração separados para desenvolvimento local, rede de testes compartilhada, homologação e produção.
- Gere chaves novas para cada ambiente que não seja descartável. Não reutilize em produção o material de chaves da rede local ou da Taira.
- Mantenha juntos a configuração dos nós, a configuração do cliente, o gênesis assinado, os scripts e as notas de implantação como um artefato de versão versionado.
- Armazene as chaves privadas fora de repositórios e de modelos de implantação.

Consulte [Chaves para a implantação da rede](/pt/guide/configure/keys-for-network-deployment.md).

## Gênesis e topologia {#genesis-and-topology}

- Execute `kagami node init` em cada host de validador e colete apenas as linhas de validador exibidas. `kagami network create` verifica as provas de posse e grava os arquivos que todos os nós compartilham. As chaves privadas nunca saem dos seus hosts.
- Use `3f + 1` validadores. Quatro é o mínimo e tolera um validador com falha.
- Escolha os validadores e as configurações de consenso antes do lançamento. Em uma rede permissionada, o gênesis fixa os validadores.
- Separe os validadores dos observadores no planejamento de capacidade. Os observadores não votam nem propõem, mas ainda consomem armazenamento, sincronização de blocos e largura de banda de rede.
- Não planeje substituir o gênesis em uma rede em operação. Um gênesis assinado diferente cria uma rede diferente.

Siga o [guia de inicialização com quatro validadores](/pt/get-started/launch-iroha.md) para iniciar a rede com Docker e testar a recuperação depois de parar um validador.

Consulte [Gênesis](/pt/reference/genesis.md), [Gerenciamento de nós](/pt/guide/configure/peer-management.md) e [Desempenho e métricas](/pt/guide/advanced/metrics.md#node-count-and-quorum).

## Torii e acesso à rede {#torii-and-network-access}

- Coloque o Torii atrás de um proxy reverso ou de um firewall quando ele for exposto fora do host ou da rede privada.
- Encerre o TLS e aplique autenticação básica, limitação de taxa de requisições e controles de tamanho de requisição na borda quando a implantação os exigir. A CLI e o cliente Rust enviam as credenciais de autenticação básica de `[basic_auth]` em `client.toml`.
- Publique somente os endpoints de que o ambiente precisa. As rotas de operador e de telemetria devem ser mais restritas do que as rotas públicas somente leitura. `/status` e `/metrics` não exigem assinatura; portanto, restrinja-os na borda.
- Vincule os endereços de escuta a interfaces locais do host quando os nós não devam aceitar tráfego remoto diretamente.

Consulte [Endpoints do Torii](/pt/reference/torii-endpoints.md) e [Redes privadas virtuais](/pt/guide/security/vpn.md).

## Consenso e capacidade {#consensus-and-capacity}

- Faça medições na implantação antes de escolher a cadência de blocos. O gênesis assinado fixa a cadência; portanto, teste-a em uma rede com o mesmo número de validadores e o mesmo atraso de rede.
- Mantenha o valor padrão de `sumeragi.view_timeout_base_ms`, a menos que as medições mostrem que ele é curto demais. Ele é local a cada nó e não altera a cadência de blocos.
- Observe a tendência da fila, não apenas amostras curtas de vazão. Uma fila que cresce durante uma carga constante significa que a rede está sobrecarregada.
- Registre os parâmetros efetivos do Sumeragi, o perfil de telemetria, o número de validadores, o RTT da rede, a forma da carga de trabalho e os detalhes de hardware de cada benchmark.
- Altere um único limite de fila ou de recuperação de cargas úteis por vez e guarde as evidências de latência, tráfego, memória e contrapressão de antes e depois.

Consulte [Desempenho e métricas](/pt/guide/advanced/metrics.md).

## Gerenciamento de bare metal e de processos {#bare-metal-and-process-management}

- Mantenha separados o `config.toml`, o diretório de dados e as portas de cada nó. O diretório de dados contém as chaves do nó em `secrets/` e o livro-razão dele em `state/`.
- Execute `iroha3d --config <file> --check-config` antes de cada inicialização com um binário ou uma configuração alterados.
- Use gerenciadores de processos, como o systemd, com políticas explícitas de reinicialização, registro de logs e recursos.
- Preserve o README e os comandos de início gerados dos pacotes de rede local do Kagami ao transferir uma topologia de teste para hosts gerenciados.

Consulte [Executar o Iroha em bare metal](/pt/guide/advanced/running-iroha-on-bare-metal.md).
