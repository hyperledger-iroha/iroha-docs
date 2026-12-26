---
translation_locale: pt
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Gerar chaves criptográficas {#generating-cryptographic-keys}

Use `kagami keys` para gerar material de chaves de clientes, nós e validadores para o Iroha 3. Para preparar um nó completo, use `kagami node init`. Esse comando cria as chaves de validador, de transporte e de streaming junto com uma configuração inicial. Consulte [Chaves para a implantação da rede](/pt/guide/configure/keys-for-network-deployment.md).

## Uso básico {#basic-usage}

A partir do checkout do código-fonte do Iroha:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

O diretório superior já deve existir, e o diretório de destino não. O Kagami o cria de forma que somente você possa abri-lo. `kagami` grava `public.key` e `private.key` com o modo `0600` e não exibe o material de chaves. Com `--pop`, também grava `pop.hex`.

`--out-dir` recusa por segurança a operação em plataformas nas quais o Kagami não consegue impor essas regras do sistema de arquivos que restringem o acesso ao proprietário. O arquivo da chave privada é uma exportação não criptografada, não um signatário de produção em hardware ou não exportável. Importe-a para o ambiente de custódia aprovado e remova a exportação de acordo com o procedimento da implantação.

## Algoritmos {#algorithms}

Sem `--algorithm`, o Kagami cria uma chave ML-DSA-65. As opções mais comuns são:

| `--algorithm` | Nome | Quando usar |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | Contas e validadores que precisam resistir a ataques de computadores quânticos. As chaves e as assinaturas são muito maiores |
| `ed25519` | Ed25519 | Contas de cliente e as identidades de transporte e de streaming de todos os nós |
| `secp256k1` | secp256k1 | Contas de cliente que precisam desta curva, por exemplo, para reutilizar carteiras existentes |
| `bls_normal` | BLS-normal | Validadores. Este é o padrão de `kagami node init` |

O Kagami também oferece `ml-dsa-87`, `aigis-sig2-sm3`, `bls_small` e conjuntos de parâmetros GOST R 34.10-2012. Ele não gera chaves SM2.

Uma chave só funciona em uma rede que permita o algoritmo dela. A lista de algoritmos permitidos para contas é um parâmetro na cadeia, `crypto_admission_policy_v1`, definido no gênesis. Leia-o em qualquer nó. A resposta lista os algoritmos em `allowed_signing`:

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

Verifique os algoritmos exatos aceitos pelo seu build com:

```bash
cargo run --bin kagami -- keys --help
```

## Chaves determinísticas de desenvolvimento {#deterministic-development-keys}

Para dados de teste reproduzíveis, passe uma semente de 32 bytes codificada como 64 caracteres hexadecimais. O prefixo `0x` é opcional:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

A semente é material de chave privada. Use sementes determinísticas somente para desenvolvimento local e testes. Omita `--seed-hex` para gerar uma chave de produção com a aleatoriedade do sistema operacional.

## Chaves de consenso BLS e provas de posse {#bls-consensus-keys-and-proofs-of-possession}

Os validadores usam chaves BLS-normal ou ML-DSA-65, e todos os validadores de uma rede usam o mesmo algoritmo. Uma prova de posse (PoP) demonstra que o operador possui a chave privada. Gere uma chave BLS-normal e sua PoP com:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` só é válido com `bls_normal` e `ml-dsa`; ele adiciona `pop.hex` ao diretório de custódia. O gênesis assinado exige uma PoP correspondente para cada validador votante. Na configuração do nó, `trusted_peers_pop` lista os validadores e suas PoPs. Os nós confiáveis que não estão nessa lista são observadores. Uma lista vazia não define nenhum validador, e um nó rejeita uma PoP inválida, repetida ou referente a um nó que não é confiável.

## Saída para custódia {#custody-output}

`kagami keys` exige `--out-dir` e nunca grava material de chave privada na saída padrão. Leia `public.key`, `private.key` e, se existir, `pop.hex` no diretório gerado. Cada arquivo contém um único valor canônico seguido de uma quebra de linha, o que simplifica a automação explícita baseada em arquivos:

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

Para obter a ajuda completa do Kagami em Markdown:

```bash
cargo run --bin kagami -- advanced markdown-help
```
