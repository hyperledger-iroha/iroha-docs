---
translation_locale: pt
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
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

Um observador não precisa de registro nem de voto:

1. Execute `kagami node init` no novo host.
2. Copie os mesmos quatro arquivos de rede para o diretório do nó.
3. Defina o papel no `config.toml` do nó:

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. Inicie-o com `iroha3d --config node/config.toml`.

Não adicione a prova de posse do observador a `trusted_peers_pop`. Essa lista indica somente validadores. Um nó confiável sem prova é tratado como observador.

Para limitar quais nós podem se conectar a um nó, defina `network.allowlist_only = true` e liste as chaves públicas deles em `network.allow_keys`. `network.deny_keys` bloqueia nós individuais.

## Registrar nós {#registering-peers}

Uma rede NPoS aceita novos candidatos a validador. A chave do candidato deve primeiro ser registrada na cadeia, e seu operador deve então registrar-se como validador e colocar tokens em stake. A próxima eleição pode selecioná-lo.

### 1. Conceder as permissões ao usuário {#_1-grant-the-user-permissions}

A conta que registra o nó deve ter a `Permission` apropriada.

::: info

O executor padrão usa o token de permissão `CanManagePeers` para registrar nós e cancelar o registro deles. Ele só aceita concessões dessa permissão no gênesis, portanto decida qual conta gerencia os nós antes de criar a rede.

:::

Tratamos das permissões e dos papéis com mais detalhes em um [capítulo separado](/pt/blockchain/permissions.md).

### 2. Configurar um nó {#_2-set-up-a-peer}

Prepare o novo nó como descrito em [Adicionar um observador](#add-an-observer), mas deixe `role` com o valor padrão, `validator`. O nó acompanha a cadeia sem votar até que uma eleição o selecione.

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
