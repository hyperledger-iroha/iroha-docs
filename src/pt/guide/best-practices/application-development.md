---
translation_locale: pt
translation_source: /guide/best-practices/application-development.md
translation_source_hash: 20b7e66009dd74a3457bf74d5adc293126779db1ce9751636b9ae0479e4a4e97
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-source-title-amendment
---

# Desenvolvimento de aplicações {#application-development}

As aplicações do Iroha devem tornar explícito o comportamento das transações, manter contido o estado de assinatura e usar consultas e eventos de maneiras fáceis de observar em produção.

## Configuração do cliente {#client-setup}

- Armazene a configuração do cliente fora do código-fonte da aplicação. Carregue o ID da cadeia, o ID da rede, a URL do Torii, a conta de assinatura e as configurações de transação a partir de uma configuração específica do ambiente.
- Mantenha arquivos `client.toml` separados para a rede local, a Taira, a Minamoto e as redes privadas. Um signatário copiado da rede de testes nunca deve se tornar um signatário da rede principal.
- Defina de forma deliberada o tempo de vida das transações e os timeouts de status. Um tempo de vida muito curto pode expirar com a variação normal da rede, enquanto um muito longo pode dificultar a análise de envios duplicados.
- Use `nonce = true` somente quando transações repetidas precisarem ter hashes distintos. Para operações de negócio idempotentes, armazene e reutilize um ID de requisição da aplicação, para que as novas tentativas sejam rastreáveis.

Consulte [Configuração do cliente](/pt/guide/configure/client-configuration.md) para ver os campos TOML atuais.

## Transações {#transactions}

- Sempre que possível, monte transações a partir de instruções tipadas do SDK em vez de JSON bruto ou cargas úteis montadas com strings.
- Escolha quem paga a taxa de cada transação: a autoridade ou um patrocinador.
- Faça a verificação prévia das escritas importantes com consultas somente leitura: existência da conta, saldos de ativos, estado das permissões, disponibilidade do ativo da taxa e estado do objeto de destino.
- Registre o hash da transação, a conta de autoridade, o resumo das instruções e a mudança de estado esperada antes do envio.
- Trate de forma diferente os resultados `Rejected`, `Expired` e de timeout. Um timeout significa que o cliente não observou um status definitivo; ele não prova que a rede ignorou a transação.
- Após uma escrita bem-sucedida, verifique o estado resultante com uma consulta ou um checkpoint de eventos que corresponda à operação de negócio.

Para conhecer a mecânica das transações, consulte [Transações](/pt/blockchain/transactions.md).

## Consultas e eventos {#queries-and-events}

- Use consultas para obter o estado atual e streams de eventos para receber notificações de mudanças. Evite substituir o tratamento de eventos por consultas amplas repetidas.
- Use paginação em consultas iteráveis amplas, como listagens de contas, ativos e blocos.
- Prefira filtros restritos para inscrições e gatilhos. Filtros amplos são úteis para diagnósticos, mas podem acrescentar execução desnecessária e processamento desnecessário no cliente.
- Mantenha as verificações rápidas somente leitura separadas dos testes com transações assinadas, para que seja mais fácil diagnosticar a disponibilidade dos endpoints.

Consulte [Consultas](/pt/blockchain/queries.md), [Eventos](/pt/blockchain/events.md) e [Filtros](/pt/blockchain/filters.md).

## Desenvolvimento assistido por agentes {#agent-assisted-development}

- Deixe que os agentes examinem a documentação, o código do SDK e o estado da rede em modo somente leitura antes de pedir que escrevam código de transações.
- Mantenha os testes em redes ativas como opcionais, habilitados por uma flag de ambiente como `TAIRA_LIVE=1`.
- Não cole em prompts chaves privadas, material de recuperação de contas, tokens de API nem cabeçalhos de autenticação encaminhados.
- Exija um plano de transação antes que qualquer agente envie uma transação real à rede de testes. O plano deve indicar a rede, a autoridade, as instruções, o ativo da taxa, as leituras de verificação prévia, o resultado esperado e o comportamento de novas tentativas.

Para o fluxo de trabalho do Taira MCP, consulte [Desenvolver sobre SORA Nexus: Taira e Minamoto](/pt/get-started/sora-nexus-dataspaces.md#taira-mcp-for-agents).

## Boas práticas com o SDK {#sdk-hygiene}

- Fixe juntas as versões do SDK e dos binários usando a [Matriz de compatibilidade](/pt/reference/compatibility-matrix.md).
- Mantenha o código de cliente gerado, os trechos de código e os exemplos sincronizados com a revisão fixada do workspace upstream.
- Adicione testes de unidade para o código que monta transações e testes de integração para os menores caminhos de leitura e escrita de que sua aplicação depende.
