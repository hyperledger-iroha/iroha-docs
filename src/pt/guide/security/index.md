---
translation_locale: pt
translation_source: /guide/security/index.md
translation_source_hash: d9790d9ca7ea3e55f26c523da8e16d05977fe5effd9496d3368788f498d42fd4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Segurança {#security}

Proteja uma implantação do Iroha como você protegeria qualquer sistema que lida com dados sensíveis e valores. Proteja as chaves de assinatura, o acesso à rede, as operações dos nós, o monitoramento e a resposta a incidentes. Um livro-razão não elimina a necessidade desses controles.

## Navegação {#navigation}

Nesta seção, você pode aprender sobre vários aspectos da proteção da sua rede Iroha. Para saber mais, escolha um dos seguintes tópicos:

- [Princípios de segurança](./security-principles.md):

  Princípios fundamentais para proteger dados e reduzir o risco de violações.

- [Redes privadas virtuais](./vpn.md):

  Como usar uma VPN para restringir o acesso peer-to-peer, ao Torii e de operadores em implantações privadas ou de consórcio.

- [Segurança operacional](./operational-security.md):

  Controles do dia a dia para acesso, monitoramento, resposta a incidentes e estações de trabalho de operadores.

- [Monitoramento de fraudes](./fraud-monitoring.md):

  Como usar eventos do livro-razão, consultas, permissões e sinais operacionais para detectar atividade suspeita e preservar evidências da resposta.

- [Segurança de senhas](./password-security.md):

  Entropia das senhas, criação de senhas fortes e modos de falha comuns.

- [Criptografia de chave pública](./public-key-cryptography.md):

  Criptografia de chave pública, assinaturas e comunicação autenticada.

  - [Gerar chaves criptográficas](./generating-cryptographic-keys.md):

    Gere com o `kagami` chaves criptográficas de tipos aceitos.

  - [Armazenar chaves criptográficas](./storing-cryptographic-keys.md):

    Armazene chaves criptográficas com controles em camadas adequados à implantação.
