---
translation_locale: pt
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Executar o Iroha no Kubernetes {#run-iroha-on-kubernetes}

Este guia executa uma rede de quatro validadores no Kubernetes. Cada validador tem seu próprio StatefulSet, volume, chaves e nome de rede.

Você precisa de:

- um cluster com uma StorageClass que forneça volumes persistentes
- `kubectl`, e os binários `kagami` e `iroha` na sua própria máquina
- uma imagem que contenha o `iroha3d` da mesma compilação que o `kagami`. Faça referência a ela pelo digest, para que uma tag que muda de imagem não possa mudar um validador

Se você só quer experimentar o Iroha, use uma [rede local](/pt/get-started/launch-iroha.md). Ela não precisa de cluster.

## O que é diferente no Kubernetes {#what-is-different-on-kubernetes}

Um validador não é um serviço sem estado. Estas regras explicam os manifestos abaixo:

| Regra | Motivo |
| --- | --- |
| Um StatefulSet com uma única réplica para cada validador | Cada validador tem sua própria chave. Um StatefulSet nunca inicia um segundo pod antes que o primeiro tenha desaparecido |
| Nunca escale um validador para mais de uma réplica | Dois pods com a mesma chave podem assinar dois votos conflitantes |
| Nunca force a exclusão de um pod em um nó do cluster que não responde | O pod antigo ainda pode estar em execução com a mesma chave |
| Copie os arquivos para o volume antes do início | O Kubernetes monta os Secrets e os ConfigMaps como links simbólicos. O `iroha3d` recusa um arquivo de nó ou uma chave privada que seja um link simbólico |
| Não defina `fsGroup` | Ele permite que um grupo grave no volume. O `iroha3d` recusa uma chave privada em um diretório assim |
| Publique os endereços dos pods que não estão prontos | Os validadores devem encontrar uns aos outros, mesmo enquanto alguns deles iniciam ou se sincronizam |

Mais réplicas não tornam uma rede mais rápida. Para mudar o número de validadores, você precisa de uma nova rede ou, em uma rede NPoS, de uma eleição. Consulte [Gerenciamento de nós](/pt/guide/configure/peer-management.md).

## 1. Criar as chaves e o gênesis {#_1-create-the-keys-and-genesis}

Execute estes comandos na sua própria máquina. O endereço público de um validador é o nome DNS que o Service dele terá. O Torii deve aceitar conexões de outros pods, portanto escuta em todas as interfaces:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

Cada comando exibe uma linha `validator:` que contém apenas valores públicos. Crie a rede a partir das quatro linhas:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

Coloque os arquivos de rede ao lado do arquivo próprio de cada nó e verifique o resultado. Para a verificação, você precisa ter na sua máquina o `iroha3d` da mesma compilação:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

Em produção, cada organização executa `kagami node init` por conta própria e envia somente sua linha `validator:`. Assim, as chaves dela nunca saem do próprio cluster.

## 2. Carregar os arquivos no cluster {#_2-load-the-files-into-the-cluster}

Crie um Secret para cada validador e um ConfigMap para os arquivos públicos dele. A função `load_files` também substitui um ConfigMap existente, portanto você pode chamá-la novamente depois de uma mudança:

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Um Secret só é tão privado quanto o seu cluster. Ative a criptografia em repouso e limite quem pode ler os Secrets e executar comandos no namespace. Para uma proteção maior, deixe que um gerenciador de segredos entregue os mesmos arquivos.

Os diretórios `nodes` e `network` contêm chaves privadas, também em `network/client.toml` e `network/secrets`. Não os adicione ao controle de versão e carregue no cluster somente os arquivos indicados acima.

:::

## 3. Adicionar os scripts de início {#_3-add-the-start-scripts}

`prepare.sh` é executado antes do nó. Ele copia os arquivos para o volume com o proprietário e o modo de permissão que o `iroha3d` exige. `start.sh` inicia o nó.

Salve este arquivo como `scripts.yaml`:

<<< @/public/examples/kubernetes/scripts.yaml

Os scripts tratam a primeira inicialização com cuidado. Um novo validador deve declarar que sua chave nunca assinou nada. Um validador que perdeu seu volume não deve declarar isso, porque sua chave pode ter assinado votos antes. Os scripts não conseguem ver a diferença, portanto um pod com um volume vazio espera até que você decida.

## 4. Adicionar os validadores {#_4-add-the-validators}

Salve este arquivo como `validator.yaml`. Ele é um modelo para um validador:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` é executado como root porque somente o root pode atribuir os arquivos ao usuário do nó. O próprio nó é executado como o usuário 1001, sem privilégios adicionais. Um namespace que aplica o nível `restricted` do Pod Security recusa este contêiner de inicialização. Use o nível `baseline`.

Aplique os scripts e os quatro validadores:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. Iniciar a rede pela primeira vez {#_5-start-the-network-for-the-first-time}

Agora todos os pods esperam no contêiner `prepare`:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

Esta é uma rede nova, portanto nenhuma chave assinou nada. Crie o token de primeira inicialização de cada validador:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

O script de início usa o token uma vez e o exclui. Espere até que todos os validadores estejam prontos:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. Verificar a rede {#_6-check-the-network}

Encaminhe a porta do Torii de um validador para a sua máquina:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

Em outro terminal, leia o estado dele:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

Repita o comando até que `peers` seja `3`: este validador está então conectado aos outros três. As conexões podem levar alguns segundos. Depois, envie uma primeira transação com o cliente que `kagami network create` criou:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## Sondas {#probes}

| Sonda | Caminho | Significado |
| --- | --- | --- |
| Inicialização (startup), atividade (liveness) | `/livez` | O processo responde. Isso não diz nada sobre o consenso |
| Prontidão (readiness) | `/readyz` | O processo de consenso do próprio nó está em execução. Caso contrário, responde `503`, e o log do nó mostra o motivo |

Não use `/readyz` como sonda de atividade (liveness). Um nó que está iniciando ou se sincronizando não fica pronto por algum tempo, e o Kubernetes o reiniciaria antes que ele pudesse terminar.

`Ready` não significa que a rede avança. Se dois dos quatro validadores estiverem fora do ar, os outros dois ainda responderão `Ready`, mas nenhuma transação será aplicada. Acompanhe também `blocks` em `/status`.

## Dar acesso às aplicações {#give-applications-access}

Não envie tráfego público aos validadores. Execute um ou mais observadores para esse tráfego:

1. Crie os arquivos do observador com `kagami node init` e copie os arquivos de rede como indicado acima.
2. Defina `role = "observer"` na tabela `[sumeragi]` do `config.toml` dele e faça os validadores aceitá-lo. [Adicionar um observador](/pt/guide/configure/peer-management.md#add-an-observer) explica as duas coisas.
3. Crie os mesmos objetos que para um validador. Um observador nunca vota, portanto crie o token `sumeragi-reanchor` em vez de `sumeragi-first-boot`.
4. Aponte um Ingress ou um balanceador de carga com TLS para a porta 8080 do observador.

Permita a porta 1337 somente entre os nós. Uma [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) pode impor essa restrição.

## Validadores em clusters diferentes {#validators-in-different-clusters}

Um nome que termina em `.svc.cluster.local` funciona somente dentro de um cluster. Se os validadores estiverem em clusters diferentes, dê a cada um deles um nome ou endereço público e estável para a porta 1337, por exemplo com um Service do tipo `LoadBalancer`. Use esse nome em `--public-address` antes de criar a rede.

## Mudar uma rede em funcionamento {#change-a-running-network}

Trabalhe em um validador por vez. Uma rede de quatro permanece disponível com um validador fora do ar, mas não com dois. O PodDisruptionBudget em `scripts.yaml` também protege você quando alguém esvazia (drain) um nó do cluster.

**Mudar uma configuração.** Edite o arquivo, verifique-o, substitua o ConfigMap e reinicie o pod:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**Atualizar o `iroha3d`.** Verifique primeiro se a nova compilação reproduz a cadeia. Siga [Verificar os arquivos antes de uma atualização](/pt/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade). Depois, defina a nova imagem em um único StatefulSet, espere até que o pod esteja pronto e que sua altura seja igual à dos outros, e continue com o próximo.

**Não mude** os arquivos de gênesis nem as chaves de uma rede em funcionamento. Um validador com outro gênesis pertence a outra rede.

## Quando um volume é perdido ou restaurado {#when-a-volume-is-lost-or-restored}

Um volume vazio faz o pod esperar novamente em `prepare`. Não crie agora o token `sumeragi-first-boot`: a chave já assinou votos.

- **O volume foi perdido.** Crie o token de reancoragem. O nó baixa a cadeia e não assina nada até que os validadores em execução tenham registrado sua chave novamente:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **Você restaurou um snapshot do volume.** O snapshot pode conter registros antigos de segurança de assinatura. Crie o token de armazenamento restaurado antes da primeira inicialização após a restauração:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  O pod espera por uma decisão somente se os registros estiverem ausentes. Escale o StatefulSet para zero antes de restaurar e, para esta inicialização, defina `WAIT_FOR_DECISION` como `always` em `validator.yaml`.

Repare no máximo um dos quatro validadores por vez. Consulte [Recuperar um validador](/pt/guide/best-practices/operations.md#validator-recovery).

## Solução de problemas {#troubleshooting}

| O que você vê | O que verificar |
| --- | --- |
| O pod permanece em `Init:0/1` | Leia o log de `prepare`. O pod espera sua decisão sobre a primeira inicialização |
| O log diz que outros usuários podem gravar em um diretório | Remova `fsGroup` do pod |
| O log diz que um arquivo é um link simbólico | O nó lê diretamente um Secret ou ConfigMap montado. Copie antes o arquivo, como faz `prepare.sh` |
| Um pod é executado, mas nunca fica pronto | Leia o log dele. O log mostra o motivo |
| `peers` permanece abaixo de `3` | Verifique se o nome DNS de cada Service é resolvido, se a porta 1337 está aberta entre os pods e se `genesis.expected_hash` é igual em todos os validadores |
| Um validador está pronto, mas não vota | Ele não tem um token de primeira inicialização ou perdeu seus dados. Consulte [Recuperar um validador](/pt/guide/best-practices/operations.md#validator-recovery) |

## Páginas relacionadas {#related-pages}

- [Gerenciamento de nós](/pt/guide/configure/peer-management.md)
- [Executar em bare metal](/pt/guide/advanced/running-iroha-on-bare-metal.md)
- [Desempenho e métricas](/pt/guide/advanced/metrics.md)
- [`iroha3d` CLI](/pt/reference/iroha3d-cli.md)
