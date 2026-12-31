---
translation_locale: pt
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Gerenciamento de nós {#peer-management}

Um nó da rede é um processo `iroha3d` em execução, identificado por sua chave pública. Alguns nós são validadores: eles propõem blocos e votam. Os outros são observadores: eles acompanham a cadeia e atendem consultas. Esta página explica como escolher os validadores de uma nova rede, adicionar observadores e registrar ou remover nós.

## Quem pode votar {#who-can-vote}

| Modo de consenso | Primeiros validadores | Como os validadores mudam |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | Listados no gênesis assinado | Eles não mudam. Para usar outros validadores, crie uma nova rede |
| `npos` | Listados no gênesis assinado | Uma eleição no final de cada época escolhe entre os candidatos registrados e com stake |

Nos dois modos, o grupo de validadores tem exatamente `3f + 1` membros, de 4 a 31, e permanece disponível enquanto no máximo `f` deles estiverem com falha. Cada validador tem um voto.

Registrar um nó na cadeia nunca lhe dá, por si só, direito a voto.

## Criar os primeiros validadores {#create-the-first-validators}

Cada operador cria as chaves em sua própria máquina. As chaves privadas nunca saem dela.

<FlowScene name="networkCreation">

1. Cada host de validador cria suas próprias chaves.
2. Os hosts enviam somente valores públicos ao criador da rede.
3. O criador verifica todas as provas de posse e assina o gênesis.
4. Os mesmos arquivos assinados vão para todos os hosts.
5. Cada host verifica sua configuração e inicia. Os validadores se conectam e confirmam blocos.

</FlowScene>

1. Em cada host de validador, crie o diretório do nó. Use o endereço que os outros validadores conseguem alcançar:

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. Cada operador envia a linha `validator:` exibida à pessoa que cria a rede. A linha contém apenas valores públicos: a chave pública, o endereço e uma prova de posse, que prova que o operador possui a chave privada.

3. O criador da rede executa um único comando com todas as linhas:

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   O Kagami verifica cada prova, confere o tamanho do grupo e assina o gênesis com uma nova chave.

4. Copie `network.toml`, `genesis.signed.nrt`, `genesis.expected_hash` e `nexus-amx-context.v1.bin` de `./network` para o diretório de cada nó. Mantenha `./network/secrets/` privado.

5. Em cada host, verifique a configuração e inicie o nó:

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

Use `--sumeragi-assert-fresh-key` somente na primeira inicialização de uma nova rede. Essa opção declara que a chave do validador nunca assinou nada. Nunca a use depois que um validador perder seus dados: ele poderia assinar dois votos conflitantes.

:::

Para validadores que usam chaves pós-quânticas ML-DSA-65, passe `--validator-algorithm ml-dsa` para `kagami node init` em todos os hosts. Todos os validadores devem usar o mesmo algoritmo.

## Adicionar um observador {#add-an-observer}

Você pode adicionar um observador a uma rede em funcionamento a qualquer momento. Ele não precisa de registro na cadeia. Os quatro arquivos de que ele precisa contêm somente valores públicos.

Em uma rede `permissioned`, os validadores também precisam confiar no observador: adicione-o à lista `trusted_peers` deles e reinicie um validador. Uma rede `npos` aceita qualquer observador.

Nestes exemplos, `./network` é o diretório de saída de `kagami network create`, e `203.0.113.9` é o endereço do novo host. Anote primeiro o estado da rede, para poder compará-lo depois:

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` conta os nós que estão conectados a este validador, sem incluir o próprio validador. Em uma rede de quatro validadores, o valor é `3`.

### Em bare metal {#on-bare-metal}

1. Crie o diretório do nó no novo host e copie os arquivos de rede para ele:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. Defina o papel:

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. Em uma rede `permissioned`, [faça os validadores aceitá-lo](#let-the-validators-accept-it).

4. Verifique a configuração e inicie o nó:

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### Com uma imagem Docker {#with-a-docker-image}

1. Crie o diretório como nas etapas acima, mas faça o Torii escutar em todas as interfaces do contêiner:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   Depois, copie os arquivos de rede, defina o papel e faça os validadores aceitarem o observador da mesma forma.

2. Inicie um contêiner. A imagem deve ter a mesma versão do Iroha que a rede:

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` executa o nó como o proprietário do diretório. O `iroha3d` recusa chaves privadas que pertencem a outro usuário. O observador mantém sua cadeia no diretório montado, portanto você pode substituir o contêiner sem perdê-la.

3. Leia o log:

   ```bash
   docker logs --follow iroha-observer
   ```

### Fazer os validadores aceitá-lo {#let-the-validators-accept-it}

Esta etapa só é necessária em uma rede `permissioned`. `kagami node init` exibiu uma linha `validator:` para o observador. A parte antes de `=` é a chave pública e o endereço dele. Adicione essa parte à lista em `network.toml` em cada validador:

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

Depois, reinicie um validador e espere até que ele tenha a mesma altura que os outros. Ele transmite sua confiança no observador aos outros validadores, que então o aceitam sem reiniciar. Eles guardam isso somente na memória, por isso altere o arquivo em todos. Eles o leem na próxima reinicialização.

Não adicione a prova de posse do observador a `trusted_peers_pop`. Essa lista indica somente validadores. Um nó confiável sem prova é tratado como observador.

Se os validadores não confiarem no observador, os logs deles mostram `Dropping untrusted observer in permissioned network`, e o `/readyz` do observador responde `503`.

### Verificar se ele se sincronizou {#check-that-it-has-caught-up}

O observador baixa e executa a cadeia desde o gênesis. Compare a altura dele com a de um validador:

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Ele se sincronizou quando as duas alturas são iguais e `/readyz` responde `Ready`. Não envie tráfego de aplicações a ele antes disso. Em uma rede ociosa, envie uma transação e verifique se as duas alturas aumentam.

Depois, compare a rede com o estado anterior:

| | Antes | Com o observador | Depois de removê-lo |
| --- | --- | --- | --- |
| Validadores | 4 | 4 | 4 |
| Observadores | 0 | 1 | 0 |
| `peers` em um validador | 3 | 4 | 3 |
| Votos necessários para um bloco | 3 | 3 | 3 |

Um observador não aumenta nem reduz a tolerância a falhas da rede. No próprio `/status`, um observador que não está registrado na cadeia sempre mostra `0` em `peers`.

Para limitar quais nós podem se conectar a um nó, defina `network.allowlist_only = true` e liste as chaves públicas deles em `network.allow_keys`. `network.deny_keys` bloqueia nós individuais.

### Remover o observador {#remove-the-observer}

Pare de enviar tráfego a ele e depois pare o processo ou o contêiner:

```bash
docker stop iroha-observer
docker rm iroha-observer
```

Nada muda na cadeia, porque o observador nunca foi registrado. Mantenha o diretório dele se quiser iniciá-lo novamente mais tarde. Caso contrário, exclua o diretório, porque ele contém chaves privadas. Remova também a linha do observador de `trusted_peers` nos validadores.

## Quantos nós você pode adicionar ou remover {#how-many-nodes-you-can-add-or-remove}

| Nós | Adicionar | Remover ou parar |
| --- | --- | --- |
| Observadores | Qualquer número. Cada um baixa a cadeia inteira, portanto adicione-os um após o outro | Qualquer número, a qualquer momento |
| Validadores em uma rede `permissioned` | Nenhum. O gênesis fixa o grupo | Pare no máximo `f` ao mesmo tempo. Se mais estiverem fora do ar, a rede para até que eles voltem |
| Candidatos em uma rede `npos` | Qualquer número. Somente uma eleição dá a eles um voto | Não enquanto o candidato for um validador. Ele deve primeiro [sair](/pt/blockchain/staking.md) |

Com `n = 3f + 1` validadores, um bloco precisa de `2f + 1` votos:

| Validadores | Podem estar fora do ar (`f`) | Votos necessários |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

Para a manutenção, reinicie um validador por vez. Espere até que a altura dele seja igual à dos outros antes de parar o próximo.

## O que as ferramentas de implantação podem e não podem fazer {#what-deployment-tools-can-and-cannot-do}

O Kagami, o Docker Compose e o Kubernetes criam arquivos e iniciam processos. Eles não decidem quem vota:

| Tarefa | Ferramenta de implantação | Na cadeia |
| --- | --- | --- |
| Criar as chaves, a configuração e o gênesis de uma nova rede | Sim | — |
| Iniciar, parar ou mover um nó | Sim | — |
| Adicionar um observador | Sim | — |
| Registrar um candidato | — | `ledger peer register` |
| Dar um voto a um candidato | — | Uma eleição `npos` |
| Substituir um validador em uma rede `permissioned` | Criar uma nova rede | — |

Se você executar um gerador novamente com um número maior de nós, obterá outra rede com outro gênesis. Isso não amplia a rede em funcionamento.

## Registrar nós {#registering-peers}

Uma rede NPoS aceita novos candidatos a validador. A chave do candidato deve primeiro ser registrada na cadeia, e seu operador deve então registrar-se como validador e colocar tokens em stake. A próxima eleição pode selecioná-lo.

### 1. Conceder as permissões ao usuário {#_1-grant-the-user-permissions}

A conta que registra o nó deve ter a `Permission` apropriada.

::: info

O executor padrão usa o token de permissão `CanManagePeers` para registrar nós e cancelar o registro deles. Ele só aceita concessões dessa permissão no gênesis, portanto decida qual conta gerencia os nós antes de criar a rede.

:::

Tratamos das permissões e dos papéis com mais detalhes em um [capítulo separado](/pt/blockchain/permissions.md).

### 2. Configurar um nó {#_2-set-up-a-peer}

Prepare o novo nó como descrito em [Adicionar um observador](#add-an-observer), mas deixe `role` com o valor padrão, `validator`. O nó acompanha a cadeia sem votar até que uma eleição o selecione. Espere até que ele [tenha se sincronizado](#check-that-it-has-caught-up) antes de registrá-lo.

### 3. Enviar a instrução {#_3-submit-the-instruction}

Registre a chave pública junto com sua prova de posse:

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` exibe os dois valores como `public_key` e `pop_hex`. A chave deve usar BLS-normal ou ML-DSA-65.

::: tip

Enviar uma instrução de registro de nó **não** cria (nem pode criar) um _novo processo de nó_.

:::

Liste os nós registrados com:

```bash
iroha --config client.toml ledger peer list all
```

## Cancelar o registro de nós {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

A rede rejeita esta instrução enquanto o nó for um validador atual ou estiver vinculado a uma conta de validador com stake. Um validador NPoS deve primeiro sair e aguardar sua altura de desativação.

Cancelar o registro de um nó desativa a chave de consenso dele, mas não encerra o processo. Para cortar também a conexão, adicione a chave a `network.deny_keys` nos outros nós e reinicie-os.

Se um validador se comportar mal em uma rede permissionada, não é possível excluí-lo por votação. A rede continua funcionando enquanto houver no máximo `f` validadores com falha. Se precisar substituir esse validador, crie uma nova rede sem ele.
