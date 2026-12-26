---
translation_locale: pt
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Adicionar chamadas do Kaigi a uma aplicação {#add-kaigi-calls-to-an-application}

O Kaigi registra uma chamada no Iroha: quem a organiza, quem participa dela, quanto tempo o serviço durou e quando ela terminou. Use-o para controlar quem pode entrar em uma reunião, provar a participação e informar o uso. O livro-razão nunca transporta áudio nem vídeo.

Uma chamada tem um de dois modos de privacidade. Em uma chamada `Transparent`, uma assinatura basta para cada ação. O modo `ZkRosterV1` também exige uma prova para cada ação do ciclo de vida e cada registro de uso. Uma assinatura da carteira autentica a transação, e a prova mostra que o signatário conhece o segredo que pertence a este membro e a esta chamada.

Os signatários das transações, as contas originais dos participantes, os compromissos da lista de membros, o momento das ações, a duração e o gás cobrado permanecem visíveis no livro-razão. Essas provas não tornam anônimo o envio de transações, não ocultam a participação nem os valores cobrados e não atestam que determinado stream de áudio ou vídeo tenha ocorrido.

## Como funciona uma chamada {#how-a-call-works}

<FlowScene name="kaigiCall">

1. O organizador cria a chamada no livro-razão.
2. O organizador convida um participante.
3. O participante entra.
4. O organizador informa quanto tempo a chamada durou.
5. O participante sai.
6. O organizador encerra a chamada.

</FlowScene>

| Etapa | Quem assina | Instrução | Resultado |
| --- | --- | --- | --- |
| Criar | Organizador | `CreateKaigi` | A chamada existe por no máximo 24 horas |
| Convidar | Organizador | `JoinKaigi` que indica o participante | Uma permissão para entrar |
| Entrar | Participante | `JoinKaigi` | O participante é membro |
| Informar o uso | Organizador | `RecordKaigiUsage` | A duração e o gás são somados aos totais |
| Sair | Participante | `LeaveKaigi` | O participante deixa de ser membro |
| Remover | Organizador | `LeaveKaigi` que indica o participante | O membro ou o convite é removido |
| Encerrar | Organizador | `EndKaigi` | A chamada é encerrada |

Uma sala `Authenticated`, o padrão, exige o convite. Em uma sala `Public`, qualquer pessoa pode entrar, e uma conta removida permanece banida até que o organizador a convide. Após 24 horas, qualquer conta registrada pode encerrar a chamada.

O organizador deve ser proprietário do domínio da chamada ou ter `CanModifyDomainMetadata` para esse domínio.

## Experimentar uma chamada privada com a CLI {#try-a-private-call-with-the-cli}

Em uma [rede local](/pt/guide/tutorials/index.md#prepare-a-local-network) gerada, as chamadas privadas funcionam sem configuração adicional, e a conta de cliente dela pode organizar chamadas em `universal.universal`. Primeiro, crie a configuração de cliente do participante e envie a ele algum XOR. Uma etapa privada contém uma prova de conhecimento zero e custa cerca de 20 XOR em uma rede local; portanto, 100 XOR bastam para uma chamada:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

O organizador cria a chamada e convida o participante:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

O participante entra e sai com sua própria configuração de cliente e seu próprio arquivo de segredo:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

O organizador informa o uso e encerra a chamada. O tempo informado não pode ser maior do que a duração da chamada até o momento:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

A CLI cria o arquivo de segredo no primeiro uso. Guarde-o: você precisa do mesmo segredo para sair da chamada ou encerrá-la. `app kaigi show` exibe a chamada, e `app kaigi standing` exibe a sua própria participação.

`scripts/kaigi_demo.sh`, no repositório do Iroha, executa uma chamada privada completa em uma rede temporária.

## Preparar a integração {#prepare-the-integration}

O restante desta página usa o SDK para JavaScript. Python, Swift, Kotlin, Java, C# e Rust têm as mesmas funções de prova e de instrução. Em Rust, comece pelo módulo `iroha::kaigi`. Nos demais, comece por `KaigiPrivateCallsV1`, `KaigiBlindingV1` e `KaigiSessionCallsV1`.

Use o SDK para JavaScript e o addon nativo da mesma revisão do código-fonte que o nó. Primeiro, [compile o pacote](/pt/guide/tutorials/javascript.md) com o addon nativo dele.

`buildKaigiAuthorizationProofV1` e `buildKaigiUsageProofV1` exigem o binding nativo para Node. O código do navegador deve chamar um componente de aplicação local confiável, responsável pela geração de provas e pela assinatura. O ponto de entrada para navegador não gera essas provas.

Uma rede que aceita chamadas privadas tem duas chaves de verificação: uma para as ações do ciclo de vida e outra para o uso. O parâmetro na cadeia `zk_validity_policy_v1` as indica em `proofs.kaigi_authorization_vk` e `proofs.kaigi_usage_vk`. Instale as duas chaves no bloco gênesis. Elas não fazem parte da configuração do nó.

## Ler o contexto autoritativo {#read-the-authoritative-context}

Uma prova só é válida para o estado exato da chamada. Leia esse estado no Torii imediatamente antes de criar a prova:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` é a forma textual `<domain>:<call-name>`, como `universal.universal:standup`. A requisição é assinada, e a resposta abrange somente a conta que a assina. O método retorna `null` para uma chamada desconhecida.

| Campo | Uso |
| --- | --- |
| `admission_granted` | Se a chamada permite que esta conta entre |
| `original_account_id` | O `subjectId` da prova |
| `sequence` | O `participationSequence` da prova |
| `active_commitment_hex` | Seu compromisso armazenado, necessário para sair ou encerrar |
| `roster_root_hex` | O `preRosterRoot` das provas de encerramento e de uso do organizador |

`host_account_id` só está presente para o organizador e para os membros. Quem entra pela primeira vez obtém do convite o ID da conta do organizador.

Cada ação vincula uma parte diferente do estado:

| Ação | Estado vinculado | Quando a prova fica obsoleta |
| --- | --- | --- |
| `hostCreate` | Sequência zero e a raiz da lista de membros vazia `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Outra chamada ocupa o nome |
| `join` | A sequência do participante, sem compromisso armazenado | Sua própria situação muda |
| `leave` | A sequência e o compromisso armazenado do participante | Sua própria situação muda |
| `hostEnd` | Sequência zero, o compromisso armazenado do organizador e a raiz da lista de membros | A raiz da lista de membros muda |

Um participante começa na sequência um. Sair consome essa sequência, e entrar novamente usa a sequência seguinte. A troca de chaves da conta preserva o sujeito e a sequência originais. A conta sucessora ativa assina a transação e passa o ID da sua primeira conta como `originalAccountId`.

## Gerar e anexar uma prova de entrada {#generate-and-attach-a-join-proof}

A função a seguir monta a instrução de entrada. A camada da carteira assina a transação com o pagamento da taxa, envia-a e aguarda o resultado definitivo.

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` é o segredo do membro. `generateKaigiBlindingV1()` cria um. Guarde-o no armazenamento protegido da carteira, porque o mesmo segredo é necessário para sair da chamada. A função de prova limpa o array que recebe; por isso, o exemplo passa uma cópia.

O compromisso, o anulador e a autorização retornados são bytes canônicos de escalares Pasta. Os wrappers de compromisso contêm somente `commitment`; os wrappers de anulador contêm somente `digest`. JSON representa cada escalar como um array exato de 32 bytes. Preserve todos os bits e rejeite valores não canônicos. Não converta as saídas escalares por meio do tipo `Hash` do livro-razão, não reduza bytes arbitrários módulo o corpo e não anexe dicas de identidade a esses wrappers.

## Concluir o ciclo de vida {#complete-the-lifecycle}

As instruções privadas `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` e `EndKaigi` exigem, cada uma, o quarteto completo de compromisso, anulador, raiz da lista de membros e prova. Use a ação correspondente em `buildKaigiAuthorizationProofV1` e anexe os artefatos retornados ao construtor de instruções correspondente:

- Criar usa `privacyMode: { mode: "ZkRosterV1" }`.
- Sair também precisa de `activeCommitment`, os bytes de `active_commitment_hex`.
- O encerramento pelo organizador também precisa de `hostCommitment`, os bytes do `active_commitment_hex` do organizador, e de `preRosterRoot`. Assinar uma instrução de encerramento sem a prova dela não é suficiente.

Um convite e uma remoção feitos pelo organizador não contêm prova.

Se a chamada mudou depois que você criou uma prova, a rede rejeita a transação e ainda assim cobra a taxa dela. `kaigiStaleStateV1(error)` retorna um valor para uma prova obsoleta do organizador: leia o contexto novamente e gere uma nova prova. Em caso de envio incerto, obtenha o resultado definitivo da transação original e o estado resultante antes de decidir se outra ação é necessária.

`torii.streamKaigiCallEvents(callId)` informa `roster_updated`, `ended`, `relay_manifest_updated` e `usage_updated`. Use-o para atualizar sua visualização da chamada.

## Registrar o uso com a abertura do organizador {#record-usage-with-the-host-opening}

O uso privado exige uma prova separada do circuito de uso. Ela vincula a mesma abertura armazenada do organizador à rede, à chamada, ao organizador original, à raiz atual, ao índice de segmento mantido pelo livro-razão, à duração positiva, ao gás cobrado e ao compromisso de uso. Leia no estado autenticado o compromisso armazenado do organizador e o próximo índice de segmento. Use valores `bigint` exatos para a duração pública e a cobrança de gás:

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

O organizador fornece a abertura original protegida por meio de `context.blinding`; a função consome e limpa essa visualização mutável a cada invocação. O gerador nativo rejeita uma abertura que não corresponda a `context.hostCommitment` e verifica a prova completa antes de retorná-la. Envie com a identidade de assinatura ativa do organizador e as mesmas métricas públicas. A admissão no livro-razão determina se a raiz atual, o segmento, a política do verificador e as regras de cobrança permitem o registro.

O uso informado é uma estatística do organizador. Ele não movimenta dinheiro.

## Chamadas tipadas: chaves de mídia e pagamento {#typed-calls-media-keys-and-payment}

Uma rede pode adotar a adição `iroha.kaigi.sessions.v1` por decisão da governança. Ela não vem ativa por padrão. As chamadas criadas depois disso são chamadas tipadas. Para uma chamada tipada, `getKaigiCall` retorna `instance_hex`. Uma chamada tipada acrescenta:

| Recurso | O que faz |
| --- | --- |
| Chave de mídia | Cada membro registra o hash de uma chave separada para mídia criptografada |
| Tarifa | O organizador define um preço por minuto, que não pode mudar |
| Depósito | Um membro paga antecipadamente; esse é o máximo que o membro pode perder |
| Voucher | O membro assina quantos milissegundos de serviço recebeu |
| Resgate | O organizador é pago pelo tempo reconhecido, até o limite do tempo na chamada |
| Reembolso | O restante do depósito volta para o membro |
| Remoção | Uma chamada encerrada permanece legível por sete dias; depois, qualquer pessoa pode removê-la |

Um membro abre um depósito exatamente com a tarifa e a instância que o Torii informa e, em seguida, assina vouchers para ele:

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

Mostre a tarifa à pessoa antes de enviar o depósito. `call.tariff` fica ausente até que o organizador defina um preço. `cumulativeMs` é o tempo total de serviço desde o depósito; portanto, cada novo voucher substitui o anterior. Entregue o voucher ao organizador, que o envia com `buildClaimKaigiUsageInstruction`.

## Transportar áudio e vídeo {#carry-audio-and-video}

Sua aplicação fornece o codec de áudio e vídeo. A conexão de mídia criptografada depende do SDK:

- O SDK para Rust a oferece. `iroha::kaigi::live::KaigiLive` acompanha os membros de uma chamada tipada, cria e substitui chaves e criptografa cada frame. Com o recurso `kaigi-soranet`, a mídia passa por um nó de retransmissão da SoraNet até um hub do crate `iroha_kaigi_route`. O hub nunca possui uma chave de mídia.
- Os outros SDKs não a oferecem. Eles criam as instruções e as provas do livro-razão, e sua aplicação fornece a conexão de mídia e de sinalização.

A troca de chaves usa X25519, que não protege contra um futuro computador quântico.

O registro de nós de retransmissão (`RegisterKaigiRelay`, `SetKaigiRelayManifest` e `ReportKaigiRelayHealth`) registra os operadores desses nós e rotas de três a oito nós de retransmissão. O SDK não envia mídia por uma rota desse tipo.

## Limites e qualificação da implantação {#limits-and-deployment-qualification}

Uma chamada em uma rede sem a adição de chamadas tipadas tem estes limites:

| Recurso | Máximo |
| --- | --- |
| Participantes simultâneos | `4096` |
| Sujeitos privados retidos | `4096` |
| Anuladores de ações | `8194` |
| Compromissos de uso | `4096` |
| Registro codificado | `1 MiB` |
| Duração | 24 horas |

O registro codificado também deve caber no limite de metadados configurado. A admissão reserva espaço e anuladores para todas as saídas de participantes ativos e para o encerramento pelo organizador. O histórico retido não é descartado para permitir mais ações. O nome de uma chamada desse tipo nunca pode ser usado novamente.

Uma chamada tipada também permite 4.096 membros ao mesmo tempo e dura no máximo 24 horas. Ela não mantém uma lista de anuladores e retém até 65.536 entradas de participação.

Cada circuito tem exatamente uma coluna de entradas públicas:

| Circuito | Esquema | Tamanho do domínio | Linhas |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Os nós comparam cada linha pública com o contexto autoritativo e aplicam a política governada do verificador.

As chamadas privadas do Kaigi não estão qualificadas para produção. As provas ainda precisam de uma auditoria criptográfica independente, e o ciclo de vida completo precisa de uma execução em implantação com quatro validadores.
