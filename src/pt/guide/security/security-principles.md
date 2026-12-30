---
translation_locale: pt
translation_source: /guide/security/security-principles.md
translation_source_hash: 20139011c663a0bca6f9e486ef81f698370c34f8f02319317805b0d1dfb049c7
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Princípios de segurança {#security-principles}

Um livro-razão do Iroha verifica instruções assinadas e aplica permissões. Ele não protege chaves privadas, hosts, aplicações, estações de trabalho de operadores nem procedimentos de governança. A implantação deve proteger esses sistemas.

Use estes princípios ao projetar e operar uma rede Iroha.

## Tratar a autoridade como uma fronteira de segurança {#treat-authority-as-a-security-boundary}

- Uma pessoa ou um processo que controla uma chave privada pode agir com a autoridade atribuída a essa chave.
- Dê a cada ambiente e a cada função operacional uma autoridade separada.
- Mantenha as chaves de produção e as chaves de recuperação separadas das credenciais rotineiras de desenvolvimento e de teste.
- Registre quem é o proprietário de cada autoridade, onde seu signatário é mantido e como ele pode ser substituído ou revogado.

Consulte [Criptografia de chave pública](./public-key-cryptography.md) e [Armazenar chaves criptográficas](./storing-cryptographic-keys.md).

## Aplicar o princípio do menor privilégio {#apply-least-privilege}

- Conceda somente as permissões do Iroha, o acesso a hosts e o acesso à rede necessários para uma função.
- Separe a assinatura rotineira de transações da autoridade de governança, de implantação e de recuperação.
- Exija aprovação independente para mudanças que possam afetar a composição do grupo de validadores, permissões privilegiadas ou ativos de alto valor.
- Revise os acessos após mudanças de função e remova os que não forem mais necessários.

## Usar camadas de proteção {#use-layers-of-protection}

- Proteja signatários, aplicações, sistemas operacionais, redes e o acesso físico. Não dependa de um único controle.
- Exponha somente as rotas do Torii, dos nós, de monitoramento e de aplicações exigidas pela implantação.
- Use canais autenticados e criptografados para acesso administrativo e dados sensíveis.
- Mantenha os sistemas atualizados com correções e desabilite os serviços que a implantação não usa.
- Mantenha segredos fora do controle de versão, de linhas de comando, logs, chamados, chats e documentação pública.

## Tornar as implantações revisáveis {#make-deployments-reviewable}

- Mantenha a configuração não secreta e a automação de implantação no controle de versão.
- Revise as mudanças em binários, configuração, material do gênesis, composição do grupo de validadores, permissões e rotas públicas.
- Verifique os artefatos de versão antes da implantação. Registre as versões aprovadas e seus hashes.
- Teste a combinação exata de binário e configuração que será executada em produção.
- Preserve o comportamento determinístico da rede. A aceleração por hardware não deve alterar resultados visíveis para os nós.

## Monitorar e preservar evidências {#monitor-and-preserve-evidence}

- Monitore a integridade dos nós, o progresso do consenso, as mudanças de permissões, as instruções privilegiadas, as falhas de autenticação e as mudanças inesperadas de configuração.
- Envie os alertas importantes a um sistema que não dependa do host afetado.
- Preserve os logs relevantes, as referências do livro-razão, os snapshots de configuração e os hashes de transações com carimbos de data e hora confiáveis.
- Trate a ausência de dados de monitoramento como um problema operacional que exige investigação.

## Preparar a recuperação antes do lançamento {#prepare-recovery-before-launch}

- Defina quem pode declarar um incidente e quem pode aprovar ações de recuperação.
- Teste os procedimentos de backup, restauração, substituição de chaves, revogação de permissões e recuperação de nós.
- Mantenha disponíveis, durante um incidente, os artefatos de versão confiáveis, a configuração, os registros do gênesis e os inventários.
- Restaure primeiro as leituras e o monitoramento. Retome as escritas somente depois que a rede recuperada e as aplicações dependentes passarem nas respectivas verificações.
- Analise cada incidente e atualize os controles, a automação e os exercícios.

::: warning

As ações no livro-razão podem ser irreversíveis. Use procedimentos revisados previamente e as aprovações exigidas antes de enviar uma transação de recuperação ou de governança.

:::

Continue com [Segurança operacional](./operational-security.md) e [Preparação para o lançamento](../best-practices/release-readiness.md).
