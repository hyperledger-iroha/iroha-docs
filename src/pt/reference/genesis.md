---
translation_locale: pt
translation_source: /reference/genesis.md
translation_source_hash: fb7cbad1e213e189266d3ed34a21fe60677d1c10c9b892cb3d985044b1e48d61
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Referência do gênesis {#genesis-reference}

No fluxo de trabalho atual do Iroha 3, um manifesto `genesis.json` descreve as primeiras transações e os primeiros parâmetros que serão aplicados quando a rede for iniciada.

O artefato assinado distribuído aos nós é um arquivo `.nrt` codificado em Norito, produzido por `kagami genesis sign`.

Esta página lista os campos do manifesto e mostra como gerar, assinar e distribuir um bloco gênesis manualmente. Para uma rede de desenvolvimento, `kagami localnet up` faz tudo isso por você. Para validadores em máquinas separadas, use `kagami node init` e `kagami network create`, como descreve o [guia do gênesis](/pt/guide/configure/genesis.md).

## Campos principais {#main-fields}

Um manifesto de gênesis pode definir:

- `chain` para o identificador da cadeia
- `chain_discriminant` para o [prefixo de rede I105](/pt/reference/i105.md) dos IDs de conta no manifesto
- `executor` para um caminho opcional do bytecode de atualização do executor
- `ivm_dir` para as bibliotecas da IVM usadas por gatilhos e atualizações
- `consensus_mode` para o modo de consenso que a rede usa, `Permissioned` ou `Npos`
- `wire_protocol_version` para a versão do protocolo de consenso, que é `1`
- `consensus_fingerprint` para uma impressão digital opcional dos parâmetros de consenso
- `sumeragi_context` para as configurações de consenso que todos os nós devem compartilhar, como o layout de disponibilidade de dados e os hashes das políticas
- `transactions` para atualizações de parâmetros, instruções, gatilhos e topologia, em ordem
- `crypto_admission_policy` para os algoritmos de assinatura que as contas podem usar; este campo é obrigatório

Em `transactions`, as entradas de topologia associam os IDs dos nós às respectivas PoPs:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

Uma PoP, ou prova de posse, mostra que o nó detém a chave privada de sua identidade de validador. Ela pode faltar enquanto você edita o manifesto, mas deve estar presente antes da assinatura. A topologia deve conter exatamente `3f + 1` validadores, de 4 a 31.

## Gerar um manifesto {#generate-a-manifest}

Use o Kagami para gerar um modelo:

```bash
cargo run -p iroha_kagami -- genesis generate \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

Repita `--allowed-signing` para cada algoritmo da política. O Kagami não acrescenta nada que você tenha omitido. Use `--profile` com `iroha3-dev`, `iroha3-taira` ou `iroha3-nexus` para selecionar o ID da cadeia, os tempos de bloco e o modo de consenso de uma rede conhecida.

Para o espaço de dados público da SORA Nexus, `npos` é o modo de consenso esperado. Outras implantações do Iroha 3 podem usar o modo permissionado ou NPoS, dependendo do perfil de destino.

## Assinar o manifesto {#sign-the-manifest}

Depois de editar e validar o JSON, assine-o para gerar um bloco `.nrt` implantável:

```bash
cargo run -p iroha_kagami -- genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` lê a chave pública do gênesis no manifesto e usa a chave privada de um arquivo regular, pertencente ao proprietário e com um único link, para produzir o bloco assinado implantável. O arquivo deve conter um único multihash canônico de chave privada seguido de uma quebra de linha; o Kagami rejeita links simbólicos e modos diferentes de `0600`. Chaves privadas brutas não são aceitas na linha de comando. O resultado é o arquivo que os nós devem referenciar em sua configuração.

`genesis.expected_hash` contém o ID da rede: o hash do bloco gênesis assinado, com soma de verificação. Envie-o aos operadores de nós e aos usuários dos clientes por um canal em que eles confiem. Assim, cada um pode confirmar que um bloco gênesis pertence à rede pretendida.

## Configurar `iroha3d` {#configure-iroha3d}

Aponte o daemon para o bloco gênesis assinado:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

O hash esperado é obrigatório, mesmo quando o nó tem o arquivo assinado. Defina `expected_hash_file` ou `expected_hash`. Os clientes usam o mesmo arquivo como seu `network_id_file`.

## Ferramentas relacionadas {#related-tools}

| Comando | Finalidade |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | Verifica um manifesto e informa identificadores inválidos |
| `kagami genesis validate-prepared` | Verifica se um manifesto, um bloco assinado, um signatário e um ID de rede correspondem entre si |
| `kagami genesis normalize` | Expande um manifesto e mostra as transações finais ordenadas |
| `kagami genesis embed-pop` | Adiciona provas de posse a um manifesto |
| `kagami genesis materialize` | Completa um modelo de origem com o ativo que os validadores NPoS colocam em stake |
| `kagami verify` | Verifica um manifesto em relação a um perfil nomeado |
| `kagami localnet generate` | Gera um pacote local completo com um gênesis assinado |
| `cargo xtask kagami-profiles` | Gera os pacotes dos perfis nomeados |

Para ver a implementação do gerador e os detalhes dos comandos, consulte o [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami/README.md).
