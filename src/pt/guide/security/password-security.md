---
translation_locale: pt
translation_source: /guide/security/password-security.md
translation_source_hash: 093be5b91700b9a6f85b45dc873c8c29d90397d5c9e3c842a77bfb03e97b37da
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Segurança de senhas {#password-security}

As senhas podem proteger consoles de operador, repositórios de segredos, backups e arquivos de chaves locais. Uma senha é apenas um dos controles. Use-a junto com a custódia segura de chaves, controles de acesso e autenticação multifator, quando disponível.

## Usar senhas únicas e geradas {#use-unique-generated-passwords}

- Gere uma senha diferente para cada conta e ambiente.
- Use um gerenciador de senhas para criar e armazenar senhas aleatórias longas.
- Use uma frase-senha com várias palavras somente quando elas forem escolhidas aleatoriamente em uma lista suficientemente grande.
- Não use em senhas nomes, datas, endereços, citações, padrões de teclado nem trechos reutilizados.
- Use um token gerado pelo serviço ou uma chave criptográfica em vez de uma senha digitada por uma pessoa quando o serviço oferecer suporte a esse método.

O comprimento e a imprevisibilidade importam mais do que substituições decorativas. Adicionar um símbolo a uma palavra previsível não torna o resultado seguro.

## Proteger contas baseadas em senha {#protect-password-based-accounts}

- Habilite a autenticação multifator resistente a phishing onde ela estiver disponível.
- Aplique limites de taxa de requisições, uma política de bloqueio e alertas a falhas de autenticação repetidas.
- Envie senhas somente por canais autenticados e criptografados.
- Mantenha senhas e códigos de recuperação fora de logs, linhas de comando, repositórios de código-fonte, arquivos de configuração, chamados e chats.
- Armazene os verificadores de senha do lado do servidor com uma função de hash de senhas com salt e uso intensivo de memória, com parâmetros adequados à implantação.

## Armazenamento, recuperação e substituição {#storage-recovery-and-replacement}

- Use um gerenciador de senhas auditado, com backups criptografados e testados.
- Guarde os códigos de recuperação separados do dispositivo que eles recuperam. Uma cópia offline protegida, em papel, pode ser adequada para o material de recuperação.
- Limite o acesso às exportações do gerenciador de senhas e às mídias de backup.
- Substitua uma senha após suspeita de exposição, reutilização não autorizada ou um evento de política que exija a substituição.
- Teste os procedimentos de recuperação de conta antes do lançamento em produção.

::: warning

Uma senha que desbloqueia uma chave privada não pode tornar segura uma cópia exposta dessa chave. Se houver suspeita de exposição da chave privada, siga o procedimento de substituição ou revogação de chaves da implantação.

:::

Consulte [Segurança operacional](./operational-security.md) e [Armazenar chaves criptográficas](./storing-cryptographic-keys.md).
