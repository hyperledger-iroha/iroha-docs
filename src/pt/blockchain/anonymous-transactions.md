---
translation_locale: pt
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Transações anônimas {#anonymous-transactions}

O Iroha pode manter detalhes de pagamentos fora do livro-razão público com pools privados. Um pool guarda notas criptografadas em vez de saldos de contas, e cada transferência traz uma prova de conhecimento zero de que as entradas e saídas das notas ocultas se equilibram. Use esta página para ver quais pools existem, o que cada um oculta e o que permanece público.

::: warning Não qualificado para produção
Um pool só existe em uma rede depois que a governança dela o cria. Os protocolos abaixo estão implementados no nó, mas a disponibilidade em um build não é uma auditoria de segurança nem uma declaração de que uma implantação está pronta. Não os use para valores reais com base nisso.
:::

## Pools privados {#private-pools}

Uma carteira prova uma transferência localmente e a envia com `SubmitPrivacyProofV1`. O nó escolhe o verificador compilado para o protocolo indicado, aplica os limites que a governança tiver confirmado, verifica a prova e então atualiza o pool: registra os anuladores das notas gastas e acrescenta os compromissos das novas notas. Um anulador é uma marca de uso único que impede que uma nota seja gasta duas vezes, sem mostrar qual nota era.

| Identificador do protocolo | Como o valor entra e sai | Projetado para ocultar |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | Depósito e saque públicos por meio da reserva do pool | Valor, remetente e destinatário dentro do pool |
| `iroha-ivm-private-note-stark-v1` | Depósito e saque públicos por meio da reserva do pool | Valor, remetente e destinatário dentro do pool |
| `monero-fcmp-plus-plus-v1` | Não entra nem sai. A governança define as notas na criação | Remetente |
| `pq-masp-stark-v1` | Não entra nem sai. A governança define as notas na criação | Valor, remetente e destinatário |
| `anonymous-pgc-k-out-of-n-v1` | Não entra nem sai. A governança define contas criptografadas na criação | Remetente e destinatário dentro de um conjunto de contas publicado |

`ironwood-halo2-actions-v1` é mais um pool do tipo Orchard. Ele usa sua própria instrução, `SubmitPrivacyIronwoodProofV1`, e fica inativo até que uma atualização governada do ambiente de execução, com suporte de todos os validadores, o ative.

Um pool com reserva movimenta valor de três maneiras:

1. **Depósito**: a conta que envia a transação paga à reserva uma quantia de um ativo normal e recebe notas privadas. O valor é público.
2. **Transferência privada**: notas são gastas e criadas dentro do pool. Nenhum valor é publicado.
3. **Saque**: notas são gastas e a reserva paga a conta que envia a transação. O valor é público.

A reserva começa vazia, portanto um pool nunca pode pagar mais do que foi depositado.

Criar um pool exige a permissão `CanEnactGovernance`. As instruções são `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyIronwoodPoolV1`, `BootstrapPrivacyPgcAccountsV1` e, para os outros três protocolos, `BootstrapPrivacyProofManagedPoolV1`.

`SubmitPrivacyProofV1` também transporta provas que não alteram nenhum saldo: provas de intervalo, compromissos polinomiais e apresentações de credenciais anônimas.

### O que permanece público {#what-stays-public}

Estes fatos ficam no livro-razão para toda transação de pool privado:

- a conta que assina e envia a transação e a taxa de rede dela
- o protocolo, o pool e a definição de ativo
- o horário da transação e a raiz do pool em relação à qual ela foi provada
- o número de entradas e saídas e, quando o protocolo os usa, os anuladores, os compromissos das novas notas e as notas criptografadas
- o valor e a direção de um depósito ou saque e o saldo da reserva

Alguns protocolos publicam mais:

- Os pools de notas privadas, FCMP++ e PQ-MASP publicam uma chave de destinatário com cada nota criptografada. Um destinatário que reutiliza uma chave vincula esses pagamentos entre si.
- PQ-MASP publica um digest da chave de autorização. Reutilizar essa chave vincula entre si os gastos feitos com ela.
- PGC publica o conjunto completo de contas candidatas e o número de destinatários. O remetente e os destinatários ficam ocultos apenas entre essas contas.

Todos os que podem ler o livro-razão veem esses fatos, inclusive validadores e auditores. Enviar várias transações a partir de uma mesma conta as vincula entre si, e o mesmo acontece com valores de depósito e saque coincidentes. Os protocolos não ocultam o tráfego de rede: um nó que aceita uma requisição ainda pode observar de onde ela veio.

### Verificar o que um nó oferece {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` retorna os protocolos exatos do build em execução e marca cada um como disponível ou indisponível, com um motivo. A requisição deve ser assinada por uma conta. `Available` descreve o verificador compilado. Isso não mostra que um pool existe nem que o protocolo foi auditado.

Métodos do SDK:

| SDK | Método |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

Para a liquidação privada entre espaços de dados, consulte [liquidação privada atômica](/pt/get-started/atomic-private-settlement).

## Provas da carteira {#wallet-proofs}

Os SDKs também contêm um provador local separado para notas confidenciais. O modelo de dados não tem instruções `Shield`, `ZkTransfer` nem `Unshield`, portanto essas provas não autorizam mudanças no livro-razão. As definições de ativos podem conter um modo de política confidencial (`TransparentOnly`, `Convertible` ou `ShieldedOnly`), mas nenhuma instrução cria ou gasta notas nesse modo.

Crie `iroha_core_zk::confidential::ConfidentialProver` com um `NetworkId` tipado, um `AssetDefinitionId` e uma chave de gasto `Zeroizing<[u8; 32]>` própria. Mova uma ou duas aberturas de notas reais para `prove_transfer` ou `prove_unshield`.

Use `ConfidentialTree::Paths` com uma raiz autenticada e exatamente um caminho de pertencimento por entrada real. Não é necessária nenhuma nota fictícia nem nenhum caminho fictício. As direções do caminho devem corresponder ao índice da folha de entrada.

Em `prove_unshield`, `None` seleciona o resgate total; `Some(change)` fornece o restante privado exato. O provador seleciona os circuitos e as chaves canônicos e verifica a prova localmente. A chave de gasto e as aberturas próprias são apagadas quando o objeto é descartado. Trate as falhas por meio de `ConfidentialProverError`.

Para JavaScript, consulte o [exemplo de carteira do SDK](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge), que usa `ConfidentialProver`, `proveTransfer()` e `proveRedemption()` para criar provas locais.

Para Python, consulte o [exemplo de carteira](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py): `ConfidentialProver` oferece `prove_transfer` e `prove_unshield` para provas locais sem enviar uma transação.

Salve com segurança a abertura do troco privado antes de gerar a prova. Depois de autenticar o novo índice de folha dela, reconstrua a abertura salva e use um destes utilitários: `ConfidentialUnshieldOutputV3::into_input` (Rust), `ConfidentialChange.to_input` (Python), `ConfidentialChange.asInput` (Swift), `ConfidentialChangeNote.toInput` (Kotlin), `ConfidentialChangeNote.ToInput` ([C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)), `confidentialChangeToInput` (JavaScript). Eles usam o diversificador padrão da carteira, que pode ser diferente do diversificador da entrada consumida.

## Exemplo local {#local-example}

Execute o exemplo a partir do repositório da implementação. Ele usa a aleatoriedade do sistema operacional e cria uma prova local sem enviar uma transação:

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## Limites de privacidade {#privacy-limits}

Esta seção se aplica às provas locais da carteira. Os compromissos de entrada são públicos e vinculam um gasto às notas consumidas por ele. As provas ocultam valores de notas, nonces, chaves de gasto e caminhos de Merkle; os valores públicos de resgate continuam visíveis. Elas não oferecem desvinculação entre transações, anonimato de conta nem anonimato de rede.

Uma aplicação deve usar uma operação do livro-razão implementada e pertencente ao protocolo, com autorização e verificações de estado próprias. Uma prova verificada localmente não aprova, por si só, um gasto nem cria um registro no livro-razão.
