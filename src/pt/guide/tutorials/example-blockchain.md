---
translation_locale: pt
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Rede de exemplo: um clube e seus membros {#example-network-a-members-club}

Este tutorial cria uma aplicação pequena e completa em uma rede local. Um clube tem membros que pagam mensalidades, uma tesouraria controlada por duas pessoas e sua própria regra sobre quem pode se tornar membro.

Você usará estas partes do Iroha em conjunto:

| Necessidade do clube | Parte do Iroha |
| --- | --- |
| Alguém põe o clube em funcionamento | [Uma conta de administrador](#_1-start-the-network) |
| Nenhuma pessoa sozinha pode gastar o dinheiro | [Uma tesouraria multisig](#_3-create-the-treasury) |
| Os membros pagam todo mês sem lembrete | [Um contrato com um gatilho de tempo](#_4-collect-the-dues) |
| Os membros fazem trocas entre si sem precisar confiar uns nos outros | [Uma troca atômica](#_5-exchange-two-assets) |
| O clube tem sua própria regra de acesso | [Uma permissão de contrato](#_6-add-your-own-access-rule) |

Este vídeo mostra as etapas 1 a 5 em dois minutos e meio. Ele não tem som, e seu texto está em inglês:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

Você precisa dos binários `iroha`, `iroha3d`, `kagami` e `musubi`, além do `jq`. Consulte [Instalar o Iroha](/pt/get-started/install-iroha.md). Execute todos os comandos em um único terminal e em um único diretório novo.

## 1. Iniciar a rede {#_1-start-the-network}

O Kagami cria quatro validadores e uma conta que já tem fundos. Essa conta é a administradora do clube:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

Se um computador lento precisar de mais tempo, use `kagami localnet up --timeout 600`.

::: tip Onde ficam as chaves

O livro-razão nunca contém uma chave privada. Cada chave permanece no arquivo ou no dispositivo de seu proprietário, e a rede vê somente assinaturas. Não coloque uma chave, uma senha nem um documento pessoal nos [metadados](/pt/blockchain/metadata.md): todos os nós os armazenam, e você não pode removê-los do histórico. Consulte [Armazenar chaves criptográficas](/pt/guide/security/storing-cryptographic-keys.md).

:::

## 2. Criar as pessoas {#_2-create-the-people}

Crie um arquivo de cliente para cada pessoa. A transferência dá a elas fundos para as taxas e registra suas contas:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice e Bob são membros. Carol e Dan cuidam da tesouraria.

## 3. Criar a tesouraria {#_3-create-the-treasury}

A tesouraria é uma [conta multisig](/pt/cookbook/multisig.md). Ela não tem chave privada. O dinheiro só sai dela quando os dois custodiantes concordam:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

Um papel é outra forma de dividir o trabalho. Cada detentor de um papel pode agir **sozinho**. Use um papel para as tarefas diárias e uma conta multisig para as ações que exigem várias pessoas.

## 4. Cobrar as mensalidades {#_4-collect-the-dues}

Este contrato mantém a lista de membros. Um gatilho de tempo chama `collect` a cada minuto, para que você possa vê-lo funcionar. Um clube real usaria 30 dias:

<<< @/public/examples/contracts/dues.ko{kotodama}

Um gatilho de tempo só é executado dentro de um bloco, e uma rede ociosa não produz blocos. Com `native_progress_attempts`, os validadores produzem um bloco quando chega a hora de uma cobrança. Consulte [Agendamentos em uma rede ociosa](/pt/blockchain/triggers.md#schedules-on-an-idle-network).

No Iroha 3, uma conta não tem domínio, portanto não existe "todas as contas de um domínio". Em vez disso, o contrato mantém sua própria lista. Isso também é mais seguro: uma pessoa se torna membro somente com sua própria assinatura.

Salve o contrato como `dues.ko`. O [Musubi](/pt/guide/tutorials/musubi.md) o compila, o implanta e envia chamadas a ele. O nome de um contrato pertence a um domínio, portanto o administrador arrenda um primeiro. As duas funções poupam digitação mais adiante:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

Cada chamada reserva primeiro a taxa referente a todo o seu limite de gás, cerca de 75 XOR aqui. Depois, ela paga somente pelo gás que usou, que custa menos de 1 XOR.

Implante o contrato e defina seu estado inicial:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` também cria um teste para seu próprio exemplo. Substitua esse teste antes de executar `musubi test`.

O contrato atua como sua própria conta. Ele precisa de dois direitos, e cada um é concedido pela pessoa a quem pertence o objeto em questão:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

Aqui, todas as pessoas compartilham um terminal. Em um clube real, cada membro tem sua própria cópia do pacote e somente seu próprio arquivo de cliente.

Espere mais de um minuto e leia o resultado:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` mostra dois membros e o número de cobranças, que inclui as anteriores à entrada do primeiro membro. Com dois membros, a tesouraria cresce 10 XOR a cada vez. Um membro que quer parar de pagar chama `leave` e revoga a permissão.

::: warning Uma permissão sem limite

`CanTransferAsset` não tem um valor máximo. Os membros confiam no código do contrato, e o proprietário dele pode substituir esse código. Atribua a propriedade de um contrato como este a uma conta multisig e publique o código-fonte.

:::

## 5. Trocar dois ativos {#_5-exchange-two-assets}

Alice e Bob querem fazer uma troca sem que uma terceira pessoa fique com os dois ativos. Neste contrato, `accept` faz as duas transferências em uma única transação. Se uma delas falhar, nenhuma acontece:

<<< @/public/examples/contracts/exchange.ko{kotodama}

Primeiro, o administrador cria um segundo ativo, os pontos do clube, e dá 10 deles a Alice:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

Salve o contrato como `exchange.ko` e implante-o. Ele não tem uma função `hajimari`, portanto você pode usá-lo imediatamente. Alice vende 3 pontos por 6 XOR. Cada parte permite que o contrato mova somente o ativo que essa parte entrega:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

Agora Bob tem 3 pontos, e Alice tem 7:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

Para ver a proteção, faça Alice oferecer mais pontos do que tem. A rede rejeita o `accept` de Bob. Bob mantém seus 6 XOR e paga apenas a taxa. Para negociações entre instituições, use as [instruções de liquidação](/pt/blockchain/payments.md#settle-trades). Elas não precisam de contrato.

## 6. Adicionar sua própria regra de acesso {#_6-add-your-own-access-rule}

O clube quer sua própria regra: somente os membros podem entrar. Você não precisa mudar a rede para isso. Basta um contrato com sua própria permissão:

<<< @/public/examples/contracts/club.ko{kotodama}

[Deixar um contrato gerenciar o acesso](/pt/blockchain/executor.md#let-a-contract-manage-access) explica como o contrato concede `Member`. Já uma regra para **todas** as transações da rede precisa de um novo executor. [Substituir o executor](/pt/blockchain/executor.md#replace-the-executor) mostra o comando, os riscos e a revisão.

## Metadados ou chaves {#metadata-or-keys}

O clube armazena três tipos de dados em três lugares:

| Dados | Lugar | Motivo |
| --- | --- | --- |
| Chaves privadas | O dispositivo ou o arquivo de cada pessoa | Quem tem a chave controla a conta |
| A lista de membros, as ofertas abertas | O estado de um contrato | As regras do contrato devem proteger cada mudança |
| Um nome de exibição, um link para as regras do clube | [Metadados](/pt/blockchain/metadata.md) de uma conta ou de um domínio | Eles descrevem um objeto, e qualquer pessoa com acesso de leitura pode vê-los |

## Parar a rede {#stop-the-network}

```bash
kagami localnet down
```

O livro-razão permanece no disco. `kagami localnet up` continua de onde você parou, e `kagami localnet reset local` desativa este livro-razão.

## Páginas relacionadas {#related-pages}

- [Multisig ponderada](/pt/cookbook/multisig.md)
- [Compilar e implantar um contrato inteligente](/pt/cookbook/smart-contracts.md)
- [Gatilhos](/pt/blockchain/triggers.md)
- [Permissões e papéis](/pt/cookbook/permissions-and-roles.md)
