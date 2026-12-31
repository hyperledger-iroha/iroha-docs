---
translation_locale: pt
translation_source: /get-started/atomic-private-settlement.md
translation_source_hash: 5cb2e2eaea0d52498fb4c5cfc0059d61c2e90dbe43fcf2f5617e8cdb7764b548
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Executar liquidação privada atômica entre espaços de dados {#run-atomic-private-cross-dataspace-settlement}

`AtomicPrivateSettlementV1` coordena um componente confidencial de liquidação em cada um de 2 a 255 espaços de dados do SORA Nexus e finaliza todos os componentes em uma única transação de estado global. Um pacote rejeitado, expirado ou abortado não aplica nenhum componente. Native AMX DvP/PvP transparente permanece como um caminho de protocolo separado.

Use esta página para entender o que o protocolo mantém privado, definir a política da cadeia e os limites de nó necessários e acompanhar um pacote da prova ao recibo.

::: warning Não qualificado para produção
O protocolo é compilado em todos os nós e não tem uma opção de ativação no nó. Ele não faz nada até que a governança ative um pool de liquidação em cada espaço de dados. Não passou por uma revisão criptográfica independente e não está qualificado para produção. Não o use para valores reais de CBDC.
:::

## O que o protocolo oculta {#what-the-protocol-hides}

Cada parte usa uma prova fixa de nota privada com duas entradas e três saídas. Os validadores do comitê verificam a prova e uma transição de estado opaca; eles não recebem em texto simples os participantes, o ativo, o valor, o memorando nem o resultado de negócio. Um auditor local autorizado descriptografa a cápsula de auditoria com preenchimento, confere esse conteúdo e assina uma aprovação com finalidade própria e separada. A política padrão aceita uma aprovação do conjunto governado de auditores.

A transação portadora pública e o recibo revelam deliberadamente:

- os identificadores da rede e do pacote
- rotas dos espaços de dados participantes e número de participantes
- os horários e as alturas de expiração
- identificadores opacos e estáveis de pools, raízes, anuladores, compromissos e posições fixas de texto cifrado
- as autoridades dos comitês e os certificados exatos de 3 de 4 de disponibilidade, Prepare e Commit
- digests das políticas de auditoria de cada pool, com suas épocas de chave e alturas de ativação
- patrocinador, taxa pública da rede, um compromisso com os termos de ressarcimento e o status terminal

Isso oferece confidencialidade do conteúdo, não anonimato do fluxo de tráfego. Os tempos, o número de participantes, a identidade dos espaços de dados e a atividade dos pools estáveis permanecem públicos. Um espaço de dados que hospeda apenas uma CBDC também pode permitir que o ativo seja inferido pela rota, mesmo sem a publicação de um identificador literal do ativo.

Quem pode ler o quê:

| Leitor | O que vê |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| Qualquer pessoa que possa ler o livro-razão | A lista pública acima |
| Os quatro validadores do comitê de uma parte | A prova, a cápsula criptografada, a mudança de estado opaca e as aprovações de auditoria dessa parte |
| Um auditor indicado na política da parte | Os participantes, o ativo, os valores e o memorando dessa parte, já descriptografados, mas não os das outras partes |
| A carteira que monta o pacote | Tudo de que precisa para provar cada parte que controla |

### O financiamento a partir de contas comuns é público {#funding-from-ordinary-accounts-is-public}

Um pacote pode retirar seu principal de saldos normais de contas em vez de notas privadas. Cada pagador assina um bloqueio de escrow, e as transações de registro e de finalização contêm o plano de pagamentos completo. Nesse modo, o próprio pagamento é público: pagador, destinatário, ativo, valor e horário de cada transferência ficam no livro-razão. O registro publica esses dados mesmo que o pacote seja abortado depois. Só permanecem confidenciais o mapeamento de ativos para espaços de dados e pools e os valores de taxa, ressarcimento e troco dentro dos pools.

Mais dois limites se aplicam a todos os pacotes:

- O patrocinador pode abortar a qualquer momento antes da finalização, inclusive depois que os certificados Commit existirem. Não aceite um patrocinador que possa agir em conluio com uma contraparte.
- Um pool de liquidação não tem saída para um saldo normal de conta. A oferta do pool é definida quando a governança o ativa.

## Requisitos de implantação {#deployment-requirements}

Antes de liquidar um pacote, os operadores precisam de tudo o que segue:

1. exatamente quatro validadores para cada espaço de dados participante, com chaves de consenso BLS distintas e provas de posse
2. um registro de pista confirmado para cada rota participante, resolvido na altura que o pacote indica
3. um pool de liquidação confidencial governado em cada espaço de dados, ativado com `ActivatePrivateSettlementPoolV1`
4. a implementação de prova de notas privadas que o pool usa, permitida pela política de privacidade confirmada
5. pelo menos uma `PrivateSettlementAuditPolicyV1` local governada, incluindo chaves distintas de assinatura e de criptografia híbrida dos auditores, uma época de chave, validade por altura, uma classe de preenchimento da cápsula e um limiar de aprovação
6. armazenamento privado de sidecar suficiente para o período de retenção governado
7. uma conta patrocinadora neutra que envie as transações de registro e de finalização e pague as respectivas taxas de rede

Um auditor também pode operar um validador, mas deve usar chaves separadas para consenso, assinatura de auditor e criptografia de auditor. Guarde as chaves de descriptografia desativadas durante o período de retenção regulatório, ou governe e teste o reencapsulamento das cápsulas antes de desativá-las.

A autoridade dos quatro validadores é ancorada no estado, não fornecida pelo cliente. No `authority_context_height` do manifesto, cada validador obtém do estado de consenso a lista ordenada exata de faixas de execução e espaços de dados e a encarnação ativa da faixa de execução, exige que a altura obtida corresponda e verifica as quatro chaves BLS e suas provas de posse. O upload, Prepare e a admissão do recibo final usam essa mesma autoridade histórica.

Ativar ou rotacionar um pool exige a permissão `CanEnactGovernance`. Nenhuma das duas operações pode ser executada no bloco gênesis, porque a rota é resolvida no bloco anterior.

## Definir a política da cadeia {#set-the-chain-policy}

Os limites de admissão são estado da cadeia, não configuração do nó. Eles ficam no parâmetro personalizado `private_settlement_policy_v1`. Se o parâmetro estiver ausente, todos os nós usam estes limites V1 incorporados:

| Limite | Valor incorporado | Significado |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants` | 255 | Máximo de partes em um pacote |
| `max_expiry_blocks` | 7.200 | Maior intervalo entre a altura de contexto do pacote e sua expiração |
| `audit_timeout_blocks` | 1.200 | Blocos permitidos para a aprovação da auditoria |
| `prepare_timeout_blocks` | 1.200 | Blocos permitidos para Prepare |
| `commit_timeout_blocks` | 1.200 | Blocos permitidos para Commit |
| `capsule_padding_classes` | `0b1111` | Tamanhos de cápsula permitidos: 4, 16, 64 e 256 KiB |
| `max_proof_bytes` | 8 MiB | Maior prova |
| `max_capsule_bytes` | 1 MiB | Maior cápsula de auditoria codificada completa |
| `max_carrier_bytes` | 4 MiB | Maior transação completa assinada pelo patrocinador |
| `sidecar_retention_blocks` | 1.000.000 | Blocos durante os quais os validadores guardam o material criptografado |
| `min_auditor_approvals` | 1 | Menor limiar de aprovação que uma política de auditoria pode usar |

A governança altera um limite com `SetParameter`. Os limites atuais continuam em vigor até a altura agendada, que deve ser posterior à última expiração permitida por eles. Um pacote já registrado ainda pode ser finalizado ou abortado sob os limites com os quais começou.

`max_capsule_bytes` limita a codificação Norito canônica de toda a `PrivateSettlementAuditCapsuleV1`: AAD, nonce, texto cifrado, enquadramento de vetores, identidades dos auditores e cada linha de DEK encapsulada. Não é um limite apenas do texto cifrado. `max_carrier_bytes` limita a transação canônica completa assinada pelo patrocinador, não apenas o pacote certificado. Os limites comuns de transação da rede continuam valendo como um teto independente.

Cada política de auditoria fixa uma classe de preenchimento. A carteira preenche todas as cápsulas dessa política até o mesmo tamanho, de modo que o tamanho não depende do valor nem do memorando. Uma parte cujos dados de auditoria não cabem na classe é recusada antes que a carteira reserve qualquer nota.

## Definir a capacidade do nó {#set-node-capacity}

`[nexus.atomic_private_settlement]` contém apenas limites locais de armazenamento e de requisições. Eles não mudam o que a cadeia aceita:

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

Estes são os valores padrão, não uma recomendação de desempenho. Os dois valores por patrocinador limitam os registros que um patrocinador pode manter antes que exista um certificado Prepare. `max_inflight_requests` se aplica separadamente às requisições de patrocinadores, às requisições de validadores e auditores e às leituras públicas de status. Um nó que atingiu o limite responde `503 private_settlement_overloaded`, ou `429 private_settlement_account_busy` para uma conta ocupada específica, com `Retry-After: 1`. Nenhuma das duas respostas diz algo sobre o resultado de um pacote.

## Fluxo de trabalho de liquidação {#settlement-workflow}

<FlowScene name="privateSettlement">

1. A carteira envia a prova e os detalhes criptografados de cada parte aos quatro validadores dessa parte.
2. Um auditor descriptografa os detalhes da parte, confere-os e aprova.
3. Cada comitê certifica Prepare. O patrocinador registra o pacote, e a cadeia global o bloqueia.
4. Cada comitê vê os bloqueios no livro-razão e certifica Commit.
5. Uma única transação global aplica todas as partes ou nenhuma.

</FlowScene>

O cliente constrói localmente as provas e as cápsulas criptografadas. Os dados secretos da testemunha devem permanecer na carteira nativa ou no worker nativo; não os serialize em logs da aplicação, objetos Python, requisições HTTP nem registros duráveis de coordenação.

Os dados autenticados da cápsula e do encapsulamento da DEK de cada auditor incluem o digest do comitê exato ancorado no estado e a `authority_context_height`, além da rede, da rota/encarnação, do pacote, da parte, da política, da época de chave e do compromisso com o texto simples. Uma chave encapsulada não pode ser transferida para outra lista de membros nem para outro contexto histórico de autoridade.

Para cada parte canônica, o coordenador executa então esta sequência:

1. Envie o material criptografado provisório aos quatro validadores, combine as contribuições deles em um certificado de disponibilidade de exatamente 3 de 4 e envie a parte certificada.
2. Peça que um auditor autorizado busque e descriptografe a cápsula dele, recalcule os vínculos públicos, aplique a política local e envie uma aprovação.
3. Solicite votos Prepare aos quatro validadores. Cada validador verifica a mudança de forma independente e a prepara de forma durável antes de votar. Persista o certificado Prepare canônico de 3 de 4 em todos os validadores que responderam e a prepararam.
4. Depois que todas as partes tiverem um certificado Prepare, monte a barreira Prepare completa e imutável. O patrocinador a envia ao livro-razão global com `RegisterAtomicPrivateSettlementPrepareV1`. Essa transação bloqueia todos os anuladores, saídas e destinatários do pacote até que ele seja finalizado, abortado ou expire. Aguarde até que ela seja aplicada.
5. Solicite e persista os certificados Commit canônicos de 3 de 4. Um validador só vota depois que o estado do seu próprio livro-razão contém os bloqueios registrados.
6. Peça ao patrocinador que assine e envie uma transação com exatamente uma instrução `FinalizeAtomicPrivateSettlementV1` e o pacote certificado completo. Todas as partes são aplicadas nessa transação ou nenhuma é. Antes da finalização, o patrocinador pode enviar `AbortAtomicPrivateSettlementV1` em vez disso.
7. Consulte o status público e o recibo do pacote até a finalidade global. Trate o estado local do sidecar como provisório até que ele seja reconciliado com esse registro terminal global e imutável.

O registro e a finalização são duas transações comuns, portanto o patrocinador paga a taxa de rede de cada uma. Uma parte designada pode ressarcir o patrocinador de forma privada, e somente se o pacote for liquidado.

Se o coordenador reiniciar, ele lê novamente os certificados Prepare e Commit duráveis a partir dos membros do comitê. Ele nunca reconstrói um certificado a partir de um cache local não autenticado.

O cliente em Rust expõe esse fluxo por métodos que incluem `certify_and_upload_private_settlement_legs_v1`, `prepare_private_settlement_bundle_v1`, `register_private_settlement_prepare_and_wait_v1`, `commit_private_settlement_bundle_v1` e `submit_private_settlement_bundle_v1`. A coordenação resistente a reinicializações usa `recover_or_prepare_private_settlement_bundle_v1` e `recover_or_commit_private_settlement_bundle_v1`. As chamadas de comitê e de auditor exigem credenciais explícitas do papel; elas não reutilizam o signatário comum da conta.

`AccountClient::private_settlement` executa a mesma sequência para partes já preparadas e mantém um diário durável, de modo que um processo reiniciado retoma o mesmo pacote. O crate [`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_private_settlement/README.md) acrescenta antes disso a geração nativa de provas, o armazenamento criptografado de notas e a recuperação. Sua `OneCallPrivateSettlementOperation` só devolve uma liquidação depois de verificar o bloco de finalização em relação ao gênesis fixado.

## Rotacionar uma política de auditor com segurança {#rotate-an-auditor-policy-safely}

Use a instrução `RotatePrivateSettlementPoolPolicyV1`, que requer autorização da governança de privacidade. Ela deve indicar o digest de governança atual exato, manter a mesma rota, o mesmo pool e o mesmo compromisso de vínculo do ativo, avançar a revisão de governança em uma unidade, usar uma época de chave estritamente mais recente e digests de política/governança diferentes e ser ativada no bloco que contém a rotação. Uma rotação é recusada enquanto algum pacote registrado ainda usar o pool. A fronteira, as raízes, os anuladores, as saídas, os conjuntos de proteção contra repetição e os recibos finalizados do pool são preservados. Não inclua um recibo que envolva essa mesma rota/pool na altura de ativação da rotação; a instrução rejeita essa situação limítrofe.

A projeção do conjunto público mantém toda a linhagem completa de revisões de políticas substituídas. Um registro de resultado de protocolo finalizado antes da rotação, portanto, permanece válido após a reinicialização, e uma reprodução exata desse registro de resultado de protocolo é rejeitada sem alterar o estado. A linhagem não autoriza trabalho inacabado: qualquer pacote de política antiga que atravesse o limite de ativação falha fechado antes de alterações no estado global. Retenha todas as chaves de descriptografia antigas necessárias para abrir cápsulas armazenadas, ou complete um reembrulho de cápsula governado e testado antes de destruí-la.

## Família de rotas do Torii {#torii-route-family}

Estas rotas usam objetos Norito canônicos de requisição e de resposta. As respostas autenticadas e restritas usam o comportamento de cache privado `no-store`.

| Operação | Método e caminho | Quem tem acesso |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| Ler o contexto do pool | `POST /v1/nexus/private-settlements/context/{height}` | assinatura canônica da conta |
| Enviar uma parte | `POST /v1/nexus/private-settlements/legs` | assinatura canônica da conta |
| Contribuição de disponibilidade | `POST /v1/nexus/private-settlements/legs/availability-shares` | assinatura canônica da conta |
| Voto Prepare | `POST /v1/nexus/private-settlements/phases/prepare-votes` | assinatura canônica da conta |
| Voto Commit | `POST /v1/nexus/private-settlements/phases/commit-votes` | assinatura canônica da conta |
| Persistir o QC de uma fase | `POST /v1/nexus/private-settlements/phases/certificates` | assinatura canônica da conta |
| Recuperar os QCs das fases | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | patrocinador do manifesto |
| Status de uma parte | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status` | assinatura canônica da conta |
| Prova do comitê | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof` | validador da lista exata |
| Prova retida | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof` | validador da lista exata |
| Cápsula de auditoria | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule` | auditor governado |
| Cápsula retida | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | auditor governado |
| Aprovação do auditor | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | auditor governado |
| Enviar a transação | `POST /v1/nexus/private-settlements/bundles` | patrocinador do manifesto |
| Status do pacote | `GET /v1/nexus/private-settlements/bundles/{bundle_id}` | público |
| Recibo ou pacote abortado | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt` | público |

As APIs públicas de status e de recibo expõem apenas os campos públicos documentados. Em particular, o status comum de uma parte não revela a contagem de aprovações nem o limiar governado de auditores. As leituras restritas reúnem intencionalmente o material ausente, não autorizado e com retenção expirada na mesma classe de resposta de indisponibilidade. A rota de envio aceita exatamente uma instrução direta para registrar, finalizar ou abortar, assinada pelo patrocinador. Sua resposta `202` contém apenas o ID do pacote, a altura de admissão observada e o hash da transação portadora; ela não afirma que uma instrução para abortar que está na fila já é definitiva. Os SDKs exigem que os dois identificadores sejam literais JSON canônicos de `Hash` Norito com soma de verificação e que a altura seja um inteiro exato de 64 bits sem sinal; campos ausentes, adicionais, de tipo errado, não canônicos, com soma de verificação inválida, negativos, com zero negativo, fracionários ou com estouro são recusados por segurança. Use o status ou o recibo do pacote para obter o estado terminal autoritativo. A rota de recibo responde `Pending` com status 200 quando este nó não tem um registro terminal; isso não mostra que o pacote existe. O código de status também é exato: esta rota de admissão da transação portadora exige `202`, enquanto todas as outras respostas de sucesso V1 de liquidação privada exigem `200`. Os clientes rejeitam outros códigos `2xx` de sucesso como desvio do contrato, sem repetir o corpo inesperado da resposta nos erros do cliente. Eles só expõem um código de rejeição do servidor quando ele corresponde a `[A-Za-z0-9_.:-]{1,128}` e descartam as causas do analisador e da validação da resposta, o que impede que o conteúdo do corpo ou nomes de campos JSON escolhidos por um invasor reapareçam em logs que registram as causas.

## Falhas e recuperação {#failure-and-recovery}

Aprovações de auditor ausentes ou obsoletas, menos de três votos de validadores, raízes ou épocas incorretas, anuladores duplicados, provas ou cápsulas substituídas, partes em ordem não canônica, pacotes expirados e termos de ressarcimento divergentes falham todos antes de qualquer mudança global. Os certificados Commit nunca alteram o estado privado.

Os validadores fazem o fsync de registros auxiliares, deltas em estágio e certificados de fase antes de reconhecê-los. Ao reiniciar, eles reconstruem reservas a partir de registros duráveis canônicos e, em seguida, conciliam registros imutáveis de resultados do protocolo global, marcadores de aborto ou expiração. O reconciliador supervisionado também executa a poda de retenção terminal na altura autorizada observada de forma síncrona, mesmo quando não há candidato terminal para reconciliar, e ele falha fechado em um erro de poda. Apenas um registro terminal global autoritário libera bloqueios em estágio. Uma reprodução exata de um registro de resultado de protocolo finalizado é rejeitada sem alterar o estado; uma reprodução conflitante falha de forma determinística.

A identidade da reserva inclui a rota completa. Os anuladores usam `(route, pool_id, nullifier)`, e as saídas usam `(route, pool_id, commitment)`. Valores opacos iguais em outra rota são independentes; uma colisão na rota exata permanece bloqueada após reinicializações. Um pacote não reserva o topo do pool. Uma parte é provada em relação a uma raiz retida com no máximo 1.024 épocas de idade, e os validadores acrescentam suas saídas à árvore atual quando o pacote é finalizado, de modo que outros pacotes podem ser liquidados no mesmo pool nesse intervalo.

Os alertas operacionais devem usar apenas campos opacos de pacote, rota, fase, digest, altura e classe de motivo. Nunca coloque cápsulas descriptografadas, identificadores de conta ou de ativo, valores, memorandos, dados de chaves de visualização, testemunhas de prova nem cargas úteis do analisador em logs, eventos, rótulos de métricas ou spans de rastreamento.

## Liquidar a um preço {#settle-at-a-price}

Uma liquidação com preço troca duas moedas a uma cotação do livro de ofertas de um provedor de liquidez. Cada moeda permanece em seu próprio espaço de dados. A declaração pública indica o pool, a direção e quantas faixas de preço a negociação atravessou. Ela omite os dois valores e as reservas do provedor.

Trata-se de um conjunto separado de instruções e rotas em `/v1/nexus/private-swaps/`. Ele fica inativo até que a governança ative a adição `iroha.private_swap.v1` ao ambiente de execução ou que o gênesis assinado da rede a selecione. Não está qualificado para produção.

## Qualificação antes de usar valor real {#qualification-before-real-value}

Os testes do repositório não fazem disto um sistema de liquidação de CBDC qualificado para produção. Para a compilação e a configuração exatas que você pretende implantar, reúna pelo menos:

- casos adversariais de prova, cápsula, política, rotação de chaves, ressarcimento e repetição
- comitês reais de quatro validadores para cada número de participantes que você planeja usar, com reinicializações de validadores e do coordenador, perda de mensagens e partições
- análise de vazamento em Torii, tráfego entre nós, blocos, armazenamento, snapshots, eventos, logs e telemetria
- latência e uso de recursos medidos no hardware pretendido
- revisão independente da relação de prova, dos vínculos da cápsula de auditoria e do ressarcimento e da máquina de estados entre espaços de dados

A [especificação do protocolo](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement.md) e o [modelo de ameaças](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement_threat_model.md) descrevem as premissas e os requisitos de lançamento ainda em aberto.
