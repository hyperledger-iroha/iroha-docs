---
translation_locale: pt
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: 6f023150bc7e1b726eb3ce865e3216600bd70e9521060ec1762cf656c9548a55
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Chaves para a implantação da rede {#keys-for-network-deployment}

Toda rede precisa de material de chaves distinto para clientes, validadores, conexões entre nós e assinatura do gênesis. Esta página lista as chaves, onde cada uma fica e como criá-las.

## Onde as chaves são usadas {#where-keys-are-used}

| Chave | Algoritmo | Local da chave privada | Local da chave pública |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Identidade do validador | BLS-normal ou ML-DSA-65 | `<data_dir>/secrets/validator.key` | `public_key` no arquivo do nó e `trusted_peers` em `network.toml` |
| Identidade de transporte | Ed25519 | `<data_dir>/secrets/transport.key` | Derivada da chave privada |
| Identidade de streaming | Ed25519 | `<data_dir>/secrets/streaming.key` | Derivada da chave privada |
| Chave de assinatura do gênesis | ML-DSA-65 ou Ed25519 | `secrets/genesis.private_key` da rede criada | `[genesis].public_key` em `network.toml` |
| Chave da conta de cliente | Qualquer algoritmo que a rede permita | `private_key_file` ou `private_key` em `client.toml` | `[account].public_key` e a conta registrada na cadeia |

Um arquivo do nó não contém chaves privadas. `iroha3d` só aceita um arquivo de chave se ele for um arquivo regular com um único link, legível apenas por seu proprietário. Ele cria uma chave de transporte ou de streaming ausente na primeira inicialização. Nunca cria nem substitui `validator.key`.

Cada validador também tem uma prova de posse em `trusted_peers_pop`. Ela prova que o operador possui a chave privada do validador. Os dois modos de consenso precisam de uma para cada validador:

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

Um nó confiável sem prova é um observador. Se a lista estiver vazia, não há validadores.

## Redes locais {#local-networks}

Para implantações locais ou de teste, deixe que o Kagami gere todos esses arquivos juntos:

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

## Redes em máquinas separadas {#networks-on-separate-machines}

Crie as chaves de cada validador na máquina que as usará. Em cada host:

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

Isso grava as três chaves do nó em `./node/secrets/` e um `./node/config.toml` inicial. O comando se recusa a substituir chaves existentes. As últimas linhas da saída incluem uma linha `validator:` que contém apenas valores públicos. Envie essa linha à pessoa que cria a rede, que então executa:

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

Esse comando cria a chave de assinatura do gênesis e a chave de uma conta de operador em `./network/secrets/`. Nunca distribua esse diretório. Os arquivos de que todos os nós precisam não contêm chaves privadas. Consulte [Gerenciamento de nós](/pt/guide/configure/peer-management.md#create-the-first-validators) para ver o procedimento completo, incluindo a primeira inicialização.

Para preparar um observador para a rede Sora Nexus existente, use o fluxo guiado:

```bash
cargo run --bin kagami -- wizard
```

## Gerar pares de chaves individuais {#generate-individual-key-pairs}

Use `kagami keys` para material de chaves avulso:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --out-dir ./client-key
```

Sem `--algorithm`, o comando cria uma chave ML-DSA-65.

Para o material de um validador, inclua uma prova de posse. `--pop` funciona com `bls_normal` e `ml-dsa`:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

Use `--seed-hex` somente com um segredo hexadecimal de exatamente 32 bytes para dados de teste reproduzíveis no desenvolvimento. Em uma implantação de produção, omita essa opção para que o Kagami use a aleatoriedade do sistema operacional e depois mova a exportação não criptografada da chave privada para o ambiente de custódia aprovado. O comando nunca exibe chaves privadas.

## Consistência entre os nós {#peer-consistency}

Todos os validadores devem concordar quanto ao mesmo gênesis assinado, às chaves públicas dos nós confiáveis e às provas de posse dos validadores. Fornecer o mesmo `network.toml` a todos os nós garante isso. Uma única chave de nó ausente ou divergente pode impedir que a rede inicie ou alcance consenso.

Uma rede precisa de pelo menos quatro validadores, e o número deve ser `3f + 1`: 4, 7, 10 e assim por diante, até 31. Cada nó deve ter sua própria chave privada, mas a configuração de todos os nós precisa do mesmo conjunto de nós confiáveis.

## Contas de clientes {#client-accounts}

A conta de cliente em `client.toml` já deve existir na cadeia. Ela pode ser registrada pelo manifesto do gênesis ou por uma transação posterior. Evite usar a identidade de assinatura do gênesis como uma conta de aplicação de longa duração; os privilégios do gênesis só se aplicam durante a rodada do gênesis, e os clientes de produção devem usar suas próprias contas e seus próprios papéis.
