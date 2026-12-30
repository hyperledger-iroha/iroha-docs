---
translation_locale: pt
translation_source: /guide/security/storing-cryptographic-keys.md
translation_source_hash: 4427ad8f07fc3a87eae1ee5a48a142a6bbc8c4998cb4344c22637aa32d7241e0
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Armazenar chaves criptográficas {#storing-cryptographic-keys}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Uma chave privada pode autorizar todas as ações permitidas à sua autoridade. Nunca compartilhe uma chave privada. Proteja com o mesmo cuidado o material de semente, os segredos de recuperação, os tokens de portador e os arquivos de chaves exportados.

Escolha o modelo de custódia antes do lançamento em produção. O modelo deve corresponder ao valor em risco, à política do controlador da conta e ao processo de recuperação da implantação.

## Definir a fronteira de custódia {#define-the-custody-boundary}

- Mantenha um inventário de cada autoridade, chave pública, algoritmo, ambiente, finalidade, custodiante, local de armazenamento, backup e procedimento de substituição.
- Use chaves separadas para desenvolvimento, teste, produção, transações rotineiras, governança, implantação e recuperação.
- Dê às pessoas e aos processos acesso somente às chaves exigidas por sua função.
- Exija aprovação independente para assinaturas de alto valor ou de governança quando o modelo de risco assim exigir.
- Registre a rede e a autoridade que um signatário pode usar. Um serviço de assinatura deve rejeitar solicitações fora desse escopo.

## Escolher um método de armazenamento apropriado {#choose-an-appropriate-storage-method}

Para desenvolvimento local, testes controlados ou uma entrega segura para custódia, uma chave pode ser exportada para um arquivo com permissões restritas. Em uma plataforma Unix compatível, gere um novo diretório de chaves com `kagami`:

```bash
kagami keys --algorithm ed25519 --out-dir ./client-key
```

O diretório superior deve existir, e o diretório de destino não. O Kagami o cria de forma que somente você possa abri-lo. O Kagami grava `public.key` e `private.key` com o modo `0600`; `--pop` também grava `pop.hex`. O comando falha em plataformas nas quais o Kagami não consegue impor as regras do sistema de arquivos que restringem o acesso ao proprietário.

O arquivo de chave privada é uma exportação não criptografada. Mantenha-o fora do controle de versão, de pastas compartilhadas, logs, chamados, chats e artefatos de compilação. Importe uma chave de produção para o ambiente de custódia aprovado e, em seguida, remova a exportação de acordo com o procedimento da implantação. Não reutilize uma chave de desenvolvimento em produção.

Para produção, prefira um ambiente de custódia auditado, como:

- um módulo de segurança de hardware ou um repositório de chaves protegido por hardware
- um repositório de chaves do sistema operacional ou de dispositivo móvel
- um serviço de assinatura isolado
- um gerenciador de segredos que libere uma chave somente para uma carga de trabalho autorizada

Mantenha o material de chaves não exportável quando a integração escolhida oferecer suporte a essa propriedade. Confirme que o sistema de custódia oferece suporte ao algoritmo e à operação de assinatura exigidos pela autoridade do Iroha.

A criptografia em repouso protege uma cópia armazenada. Ela não protege uma chave depois que um processo ou operador não autorizado obtém os bytes descriptografados. Reforce a segurança do host, restrinja o acesso em tempo de execução e monitore a atividade de assinatura.

## Arquivos de chaves do nó {#node-key-files}

`iroha3d` lê as chaves privadas de um nó em arquivos fixos em `<data_dir>/secrets/`:

| Arquivo | Finalidade | Se o arquivo estiver ausente |
| --------------- | ---------------------------------------------------- | ---------------------------------- |
| `validator.key` | Identifica o nó e assina seus votos de consenso | O nó se recusa a iniciar |
| `transport.key` | Identifica o nó em conexões criptografadas entre nós | O nó cria uma nova chave |
| `streaming.key` | Criptografa os snapshots das sessões de streaming do próprio nó | O nó cria uma nova chave |

O nó recusa um arquivo de chave que outros usuários possam ler, que seja um link simbólico ou que tenha mais de um hard link. Os diretórios acima dele não devem permitir escrita por outros usuários.

Crie `validator.key` no host que o utiliza, com `kagami node init`. Nunca execute dois nós com a mesma chave de validador. Se ambos assinarem, a rede pode registrar os votos conflitantes como evidência de conduta indevida.

Faça backup de `validator.key` separadamente do estado do nó. Não inclua os registros de segurança do consenso, `<data_dir>/state/kura-sumeragi-records`, em nenhum backup ou imagem de disco. Eles impedem que o validador vote duas vezes, e uma cópia antiga não consegue fazer isso.

## Proteger os fluxos de trabalho de assinatura {#protect-signing-workflows}

- Use identidades nominais de operadores, autenticação forte e acesso auditado aos sistemas de assinatura.
- Mantenha as chaves brutas fora de argumentos de linha de comando, histórico do shell, dumps de ambiente, listagens de processos, relatórios de falhas e logs de aplicações.
- Desbloqueie um signatário somente para a operação necessária. Encerre a sessão ou faça com que ela expire após o uso.
- Mostre a autoridade, a rede, as instruções, os ativos e as taxas antes da aprovação.
- Exija confirmação explícita para transações privilegiadas ou de alto valor.
- Mantenha as chaves privadas brutas fora de páginas do navegador e de processos de aplicação de uso geral quando uma integração personalizada do cliente puder delegar a assinatura.

A configuração de cliente em texto simples é adequada somente para desenvolvimento local e testes controlados. Uma integração de produção deve obter assinaturas por meio do seu ambiente de custódia aprovado. A CLI padrão do Iroha lê uma chave privada da configuração do cliente ou do arquivo, acessível somente ao proprietário, que `private_key_file` indica. Ela não fornece um adaptador genérico para signatários externos. Clientes personalizados podem construir o hash da carga útil da transação e anexar uma assinatura produzida por um signatário externo.

## Fazer backup e recuperar chaves {#back-up-and-recover-keys}

- Faça backup somente das chaves cuja política de recuperação exija um backup.
- Criptografe os backups e mantenha-os separados do signatário em uso.
- Aplique a um backup os mesmos controles de acesso e de aprovação que à chave em uso.
- Mantenha as credenciais de recuperação sob custódia independente quando a separação de funções for exigida.
- Teste a restauração sem expor material de chaves de produção.
- Registre e revise cada criação, acesso, restauração e destruição de backup.

Não presuma que o formato mnemônico de uma carteira não relacionada possa representar uma chave privada do Iroha. Use somente um formato de recuperação aceito e testado pelo sistema de custódia escolhido.

## Substituir chaves expostas ou desativadas {#replace-exposed-or-retired-keys}

Prepare a substituição antes de um incidente. O procedimento deve identificar:

1. quem pode declarar que uma chave foi exposta ou desativada
2. como o signatário afetado é isolado
3. como uma nova chave é gerada e colocada sob custódia aprovada
4. para uma conta, como a substituição autorizada do controlador ou a recuperação social cria o `AccountId` canônico substituto e migra o estado vinculado
5. para um nó, como uma rotação ou desativação autorizada da chave de consenso na cadeia é coordenada com a PoP da nova chave, a política de ativação e sobreposição, a configuração local de chaves, `trusted_peers_pop` e a topologia da implantação. Em uma rede permissionada, os validadores são fixados no gênesis; portanto, substituir uma chave de validador exposta significa criar uma nova rede
6. como as configurações, aplicações e operadores dependentes adotam o novo `AccountId`, a nova chave pública ou a nova identidade do nó
7. como a autoridade da chave antiga é removida e suas cópias são arquivadas ou destruídas
8. como a rede e as aplicações dependentes são verificadas depois

::: warning

Criptografar ou definir uma nova senha não torna segura novamente uma chave privada copiada. Quando houver suspeita de exposição, pare de usar a chave e siga o procedimento aprovado de substituição ou revogação.

:::

Consulte [Gerar chaves criptográficas](./generating-cryptographic-keys.md), [Segurança operacional](./operational-security.md) e [Princípios de segurança](./security-principles.md).
