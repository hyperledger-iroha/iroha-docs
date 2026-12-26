---
translation_locale: pt
translation_source: /guide/security/operational-security.md
translation_source_hash: 042673aca63962b4b3f91e59c29bc5030ada7d63f082991899951301cb1f6887
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Segurança operacional {#operational-security}

A segurança operacional protege as pessoas, os hosts, as credenciais e os procedimentos em torno de uma implantação do Iroha. O livro-razão registra as mudanças de estado aceitas. Os operadores devem proteger separadamente suas estações de trabalho, suas chaves de assinatura e seu processo de resposta a incidentes.

Use os controles abaixo como nível básico para a implantação. Ajuste-os ao valor em risco e aos requisitos da sua organização.

## Estabelecer uma linha de base operacional {#establish-an-operational-baseline}

- Mantenha um inventário dos hosts de validadores, das identidades dos nós, das autoridades de conta, dos dispositivos de assinatura, dos endpoints públicos e das pessoas responsáveis.
- Use credenciais separadas para desenvolvimento, teste e produção. Atribua cada signatário, token de portador e chave privada a um único ambiente.
- Mantenha a configuração e a automação da implantação em um controle de versão que permita revisão. Injete os segredos em tempo de execução a partir de um repositório de segredos ou de um dispositivo de assinatura aprovado.
- Registre os hashes ou as assinaturas esperados dos artefatos de versão. Verifique-os antes da implantação. Limite quem pode substituir binários, material do gênesis, configuração ou definições de serviço.
- Aplique o princípio do menor privilégio às contas do sistema operacional, às permissões do Iroha e à administração da rede. Conceda a cada papel somente a autoridade de que seu trabalho precisa.
- Teste os procedimentos de backup, restauração, substituição de chaves e recuperação de nós antes do lançamento em produção.

Consulte [Princípios de segurança](./security-principles.md) e [Preparação para o lançamento](../best-practices/release-readiness.md) ao definir o nível básico.

## Proteger chaves e signatários {#protect-keys-and-signers}

- Mantenha chaves privadas, material de sementes, tokens de portador, cabeçalhos de autorização e segredos de recuperação fora do controle de versão, dos sistemas de chamados, das transcrições de chat, das capturas de tela e da documentação pública.
- Use assinatura isolada ou protegida por hardware para autoridades de alto valor. Mantenha o material bruto das chaves fora de navegadores e de processos de aplicação de uso geral quando um cliente puder delegar a assinatura.
- Use autoridades separadas para transações rotineiras, governança, implantação e recuperação.
- Criptografe o armazenamento de segredos e seus backups. Aplique a um backup de chave privada os mesmos controles de acesso aplicados à chave em uso.
- Mantenha um procedimento testado de substituição ou de revogação. Substitua uma chave quando a política exigir ou quando houver suspeita de exposição.
- Exija uma revisão independente das mudanças no conjunto de validadores, em papéis privilegiados ou em ativos de alto valor.

Consulte [Gerar chaves criptográficas](./generating-cryptographic-keys.md) e [Armazenar chaves criptográficas](./storing-cryptographic-keys.md) para orientações específicas sobre chaves.

## Reforçar a segurança dos nós e do acesso de operador {#harden-nodes-and-operator-access}

- Execute os nós e as ferramentas de operador em sistemas atualizados com as correções e que ainda tenham suporte do fornecedor. Desabilite os serviços desnecessários.
- Dê acesso administrativo a operadores identificados nominalmente somente por canais auditados e criptografados.
- Coloque as interfaces não públicas em uma rede privada ou em uma [VPN](./vpn.md).
- Exponha somente as rotas do Torii, de monitoramento e de aplicação exigidas pela implantação.
- Proteja todas as entradas públicas com limites de taxa de requisições e segurança de transporte adequados ao ambiente.
- Proteja os arquivos de configuração e as credenciais de serviço com permissões de arquivo restritivas. Mantenha os segredos fora das linhas de comando, das listagens de processos e do histórico do shell.
- Separe as funções de validador, cliente, monitoramento e backup quando o modelo de risco exigir um controle independente.
- Sincronize a hora com fontes confiáveis. Preserve logs suficientes do sistema, dos serviços e da rede para investigação.

## Proteger os fluxos de trabalho no navegador e de administração {#secure-browser-and-admin-workflows}

Para um operador que usa uma interface web:

- Use em uma estação de trabalho gerenciada um navegador totalmente atualizado e que ainda tenha suporte do fornecedor.
- Use um perfil ou um dispositivo dedicado ao operador, somente com as extensões necessárias.
- Verifique a origem e o certificado antes de aprovar uma solicitação.
- Trate como incidentes os domínios parecidos com o legítimo, os redirecionamentos inesperados e os pedidos de material bruto de chaves.
- Bloqueie sites e extensões não relacionados na sessão ativa do operador.
- Use sessões de curta duração. Exija uma nova autenticação para ações privilegiadas.
- Mostre os detalhes da transação a quem assina. O operador deve poder verificar a autoridade, a rede, as instruções, os ativos e as taxas antes da aprovação.

O isolamento do navegador reduz a exposição. Os operadores ainda precisam revisar as transações e usar uma forma segura de assinatura.

## Monitorar e responder {#monitor-and-respond}

Monitore estes sinais:

- mudanças no conjunto de validadores e de nós
- falhas repetidas de autorização ou instruções privilegiadas incomuns
- mudanças inesperadas de software, de configuração ou de rotas
- falhas de assinatura, de consulta e de transação fora da linha de base normal
- esgotamento de recursos, consenso paralisado ou perda de nós esperados
- mudanças em ativos, permissões e contas que correspondam a regras de fraude

Envie os alertas para um canal independente do host afetado. Preserve os logs relevantes, os snapshots da configuração, os eventos do livro-razão e os hashes das transações com carimbos de data e hora. Consulte [Monitoramento de fraudes](./fraud-monitoring.md) e [Desempenho e métricas](../advanced/metrics.md).

## Plano de recuperação {#recovery-plan}

Prepare o plano de recuperação antes do lançamento em produção. O plano de recuperação deve identificar:

- quem pode declarar e coordenar um incidente
- como entrar em contato com os validadores, os operadores da infraestrutura, os responsáveis pelas aplicações e os usuários afetados
- quais autoridades podem revogar permissões, substituir chaves ou mudar o conjunto de nós
- onde ficam armazenados os binários confiáveis, a configuração, os registros do gênesis, os backups e os inventários de chaves
- como validar a rede e as aplicações dependentes após a recuperação

Quando ocorrer um incidente:

1. Isole o host, a credencial, a rota ou a autoridade afetados. Preserve as evidências.
2. Preserve os logs e as referências do livro-razão. Registre todas as ações de recuperação.
3. Revogue ou substitua as credenciais e as permissões expostas por meio do processo de governança aprovado.
4. Restaure o software e a configuração a partir de artefatos verificados.
5. Confirme o conjunto de nós, a integridade do consenso, as rotas públicas, o monitoramento e as leituras das aplicações. Retome as escritas somente depois que essas verificações forem aprovadas.
6. Documente a causa raiz. Atualize os controles, a automação e os exercícios.

::: warning

Siga procedimentos previamente revisados para ações irreversíveis no livro-razão. Exija as aprovações adequadas à autoridade e aos ativos afetados.

:::
