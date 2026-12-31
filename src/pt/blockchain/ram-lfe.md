---
translation_locale: pt
translation_source: /blockchain/ram-lfe.md
translation_source_hash: bd60a7643aef0f29ab77b909feca12c3235c7e255ea6cc7581492b3f69a03ce5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# RAM-LFE {#ram-lfe}

RAM-LFE é a camada de políticas e recibos do Iroha para a avaliação de funções ocultas. O proprietário de uma política registra um programa no livro-razão, um nó que guarda o segredo do programa avalia uma entrada, e o chamador obtém uma saída com um recibo assinado. O principal uso é uma declaração de identificador: vincular um número de telefone ou endereço de e-mail a uma conta sem gravar o valor bruto no livro-razão.

O caminho que funciona hoje não é cego. O proprietário da política e o nó que atende a requisição veem a entrada bruta. A execução sobre entradas criptografadas não está disponível em produção porque o perfil de criptografia BFV é inseguro e a relação de prova completa do programa oculto não está implementada.

## Disponibilidade atual {#current-availability}

| Backend | Comportamento atual |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | Disponível com recibos `signed`. O nó avalia um hash com chave da entrada que recebe. Não oferece privacidade para entradas criptografadas. |
| `bfv-affine-v1` | O registro, a ativação, a restauração, a execução e a admissão de recibos em produção rejeitam este perfil. |
| `bfv-programmed-v1` | O registro, a ativação, a restauração, a execução e a admissão de recibos em produção rejeitam este perfil. |

Os nomes dos backends são valores exatos do protocolo. Os metadados da política podem descrever um backend indisponível. Decodificá-los não habilita a execução. A Taira permite apenas a execução BFV `signed`. O modo `proof` continua indisponível.

## Declarar um identificador {#claim-an-identifier}

Uma política de identificadores indica um namespace, como `phone#retail` ou `email#retail`, uma regra de normalização e o programa RAM-LFE que transforma o valor normalizado em um identificador opaco. As regras de normalização são `Exact`, `LowercaseTrimmed`, `PhoneE164`, `EmailAddress` e `AccountNumber`.

1. O proprietário registra um programa com `RegisterRamLfeProgramPolicy` e uma política de identificadores com `RegisterIdentifierPolicy` e depois ativa cada um deles com `ActivateRamLfeProgramPolicy` e `ActivateIdentifierPolicy`.
2. O proprietário assina `POST /v1/accounts/{account_id}/identifiers/claim-receipt` para a conta que terá o identificador. O corpo contém o valor normalizado e um nonce privado novo. Uma primeira chamada prepara uma abertura da saída; uma segunda chamada com essa abertura retorna o recibo da declaração.
3. O proprietário ou a conta envia `ClaimIdentifier` com o recibo antes que ele expire. A conta deve ter um ID de conta universal (UAID).
4. Mais tarde, o proprietário chama `POST /v1/identifiers/resolve` para procurar a conta correspondente a um valor. `RevokeIdentifier` remove uma declaração.

Um recibo vale por no máximo 120 segundos. As declarações de telefone em `phone#retail` precisam de uma declaração assinada adicional, de um atestador separado, de que o número está no formato E.164 canônico.

Em Python, use `prepare_identifier_claim`, `issue_identifier_claim_receipt` e `resolve_identifier` em `ToriiClient`, além de `TransactionDraft.claim_identifier`. Em JavaScript, use `issueIdentifierClaimReceipt` e `resolveIdentifier`.

### Quem vê o quê {#who-sees-what}

| Leitor | O que vê |
| --- | --- |
| Qualquer pessoa que possa ler o livro-razão | A política, o identificador opaco, a conta e seu UAID, o hash do recibo e os horários de verificação e de expiração. Não vê o número de telefone nem o endereço de e-mail. |
| O proprietário da política | O valor bruto, que ele próprio envia |
| O nó que executa o programa | O valor bruto e o segredo do programa |
| Qualquer pessoa que obtenha o segredo do programa | O suficiente para testar palpites. Números de telefone e endereços de e-mail são fáceis de enumerar, portanto trate o segredo como trataria a própria lista. |

### Executar o serviço {#run-the-service}

Um nó só atende um programa quando `[torii.ram_lfe]` o lista. Cada entrada em `programs` tem um `program_id`, o segredo de derivação `secret_hex`, o `hidden_program_hex`, a `signer_private_key` ML-DSA-87 que assina os recibos e `receipt_ttl_ms`. Mantenha esse arquivo privado.

O proprietário da política também pode executar um programa diretamente. `POST /v1/ram-lfe/programs/{program_id}/execute` recebe `normalized_input` (no máximo 512 caracteres) e `input_nonce` (64 caracteres hexadecimais minúsculos) em uma requisição assinada pelo proprietário. `GET /v1/ram-lfe/program-policies` e `GET /v1/identifier-policies` listam as políticas, e `POST /v1/ram-lfe/receipts/verify` verifica um recibo.

## Rotas do Torii {#torii-routes}

Na Taira, o proprietário de um programa BFV registrado e ativo pode chamar `Client::execute_taira_bfv_program(policy, input)` em Rust com uma política verificada de forma independente. O cliente criptografa a entrada, assina `POST /v1/ram-lfe/programs/{program_id}/execute` e verifica o recibo do resolvedor.

Use apenas dados sintéticos públicos. Os trabalhos FHE do SoraCloud na Taira exigem permissão e uma chave de teste fixa que qualquer pessoa pode usar para descriptografar os dados. Esses testes não oferecem nenhuma qualificação de segurança.

**Desafio RNS-BGV assinado separado**

Na Taira, uma conta registrada pode testar a multiplicação RNS-BGV e a avaliação afim de RAM-LFE em `POST /v1/ram-lfe/taira/affine`. Use apenas dados de teste públicos. O nó vê todos os 32 bytes de entrada e não emite recibo. A CLI verifica o resultado localmente.

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**Restrições de produção**

O Torii não aceita entradas criptografadas para o programa HKDF. As recusas conhecidas por perfil inseguro retornam HTTP 503 com `ram_lfe_encryption_unavailable`. Os utilitários locais do SDK para criptografar texto simples também recusam a operação antes de processar a entrada. Sementes, parâmetros de ruído, modos de recibo e a configuração do nó não podem habilitar o perfil.

Os modelos tipados de política, de requisição com texto cifrado e de recibo continuam disponíveis. Os decodificadores rejeitam nomes de backend e modos desconhecidos. Construir uma requisição com texto cifrado não estabelece sua segurança nem sua admissibilidade. Trate a disponibilidade de um recurso separadamente do êxito na decodificação do JSON.

A configuração de contas, aliases e patrocínio de taxas pode prosseguir sem declarações de identificador. Nunca coloque, como substituto, dados de contato privados em aliases públicos, metadados de transações ou no estado mundial.

## Texto cifrado, aberturas e recibos {#ciphertext-openings-and-receipts}

Uma resposta de execução contém a saída e um recibo de execução. Para o programa HKDF, a saída é um material opaco de hash com chave. Para um programa BFV, ela é texto cifrado, sem abertura do texto simples. O hash de um texto cifrado não é o hash de um texto simples. A assinatura de um resolvedor autentica a afirmação dele; ela não prova a execução criptografada correta nem a saída em texto simples.

A validação do identificador verifica uma abertura fornecida separadamente em relação a valores fixados de forma independente: autoridade, assinatura, identidade do programa, textos cifrados, digests dos parâmetros e da chave de avaliação e prazo de validade. Obtenha as âncoras de confiança da rede, do proprietário da política, do programa e da autoridade de forma independente das respostas de política não confiáveis.

As declarações de telefone também exigem a atestação, por uma autoridade de canonicidade fixada, de que a entrada está no formato E.164 canônico e um anulador com chave e escopo de rede. Uma abertura, por si só, não prova a normalização nem a unicidade entre textos cifrados aleatorizados. Essas verificações não podem corrigir uma criptografia insegura.

## Por que a criptografia de produção não está disponível {#why-encryption-is-unavailable}

A construção de diagnóstico torna tanto o módulo do texto cifrado quanto os erros da chave pública divisíveis pelo módulo do texto simples. A redução ao anel do texto simples elimina o erro da equação da chave pública. Assinaturas e provas de execução não podem restaurar a privacidade. Dados de teste aritméticos determinísticos não são evidência de segurança e não devem ser usados para criptografar dados de aplicações.

## Requisitos para ativação {#requirements-for-activation}

Um substituto precisa de garantias explícitas de privacidade da entrada e da função, de admissão de chaves/textos cifrados, comportamento de descriptografia, limites de correção/ruído e limites de programa que tenham sido revisados. Sua prova deve restringir o interpretador completo e vincular a entrada, a saída, o programa e o contexto autoritativo da política.

A ativação exige provas positivas e adversariais reais dentro dos mesmos limites de recursos, revisão criptográfica independente e qualificação dos SDKs e do nó distribuídos. A API para desenvolvedores deve escolher automaticamente o perfil qualificado, a aleatoriedade segura e a titularidade dos segredos; as aplicações fornecem seu programa e sua entrada, não detalhes internos da transcrição nem sementes de criptografia.
