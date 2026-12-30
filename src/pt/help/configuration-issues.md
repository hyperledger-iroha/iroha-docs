---
translation_locale: pt
translation_source: /help/configuration-issues.md
translation_source_hash: 18ffd0066b86c3c576516c95d4aac9016bf0527e4ba21aee1cba9e779847e744
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Solução de problemas de configuração {#troubleshooting-configuration-issues}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Primeiro, deixe o daemon verificar a configuração. Ele informa o primeiro problema e não inicia o nó:

```bash
iroha3d --config node/config.toml --check-config
```

Valida a configuração resolvida e o material de gênesis disponível e, em seguida, encerra sem vincular sockets de rede. O daemon exibe `Ready` quando a configuração e o gênesis são válidos, ou `Pending` quando a configuração é válida, mas o bloco gênesis não está disponível localmente. Assim como em uma inicialização real, uma identidade ausente de transporte SoraNet ou de streaming é criada antes.

[Verificar as chaves](./overview.md#check-the-keys)

Uma cadeia ociosa não produz blocos vazios. Se houver trabalho na fila, verifique a carga, os relógios e a conectividade dos validadores. Vale o menor prazo entre a validade assinada e o limite da fila. O cliente pode parar de esperar antes desse prazo. Consulte o hash original antes de tentar de novo.

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## Gênesis desatualizado em uma configuração do Docker Compose {#outdated-genesis-on-a-docker-compose-setup}

Ao usar a versão Docker Compose do Iroha, um dos contêineres de nós pode falhar com o erro `Error occurred while reading genesis block` ou `Signed genesis policy mismatch`. Isso geralmente significa que o nó, o arquivo de gênesis assinado e a configuração gerada foram produzidos por revisões diferentes do Iroha ou por execuções diferentes do Kagami.

Verifique a falha com estas etapas:

1. Use `docker ps` para verificar os contêineres atuais. Dependendo do perfil gerado, você geralmente verá contêineres `hyperledger/iroha:dev`. O perfil padrão do Docker Compose contém quatro contêineres de nós, embora o seu `docker-compose.yml` gerado possa ser diferente.

2. Verifique os logs e procure um desses erros. Se você iniciou o Iroha em modo daemon com `docker compose up -d`, use o comando `docker compose logs`.

A maneira de solucionar esse problema depende de como o Iroha é usado. Se esta for uma demonstração básica e você não precisar preservar os dados dos nós, pare a pilha, exclua o pacote antigo com seu estado e gere um pacote correspondente com o Kagami. Compile a imagem e o Kagami a partir da mesma revisão do Iroha:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

Em seguida, reinicie e use o `./localnet/client.toml` regenerado.

Se você precisar manter o livro-razão, não altere os arquivos de gênesis. Restaure exatamente o `genesis.signed.nrt`, o `genesis.expected_hash` e a configuração do nó com que a rede foi criada e inicie o nó novamente. Não exclua o diretório `state` dele.

Siga o guia [Iniciar Iroha 3](/pt/get-started/launch-iroha.md#docker-kit) para compilar e executar quatro validadores no Docker com binários da mesma revisão.

No diretório do kit, execute `python3 poc.py logs` para consultar os logs dos validadores.

Use `python3 poc.py down` e `python3 poc.py up` para reiniciar a mesma rede. Mantenha `state/` junto aos quatro volumes do Docker.

::: info

Não é possível substituir o gênesis em uma rede ativa. Um gênesis assinado diferente cria uma rede diferente.

:::

## Divergência na política do gênesis assinado {#signed-genesis-policy-mismatch}

Este erro significa que uma configuração de consenso no arquivo do nó difere do valor no gênesis assinado. Pergunte ao nó qual é ela:

```bash
iroha3d --config node/config.toml --check-config
```

Se `nexus-amx-context.v1.bin` estiver ao lado do arquivo de gênesis assinado, o relatório indicará cada campo de `nexus` que difere. Restaure o `network.toml` compartilhado que veio com a rede. Se o relatório não indicar nenhum campo de `nexus`, verifique `chain`, `gov` e `oracle`.

## Parâmetros desconhecidos {#unknown-parameters}

O `iroha3d` rejeita chaves que não conhece. Corrija a grafia ou remova a chave. Para ver qual arquivo forneceu cada valor, adicione `--trace-config`.

## Formato multihash de chaves privadas e públicas {#multihash-format-of-private-and-public-keys}

Se você examinar a [configuração do cliente](/pt/guide/configure/client-configuration.md), notará que as chaves são fornecidas ali no [formato multihash](https://github.com/multiformats/multihash).

Copie uma chave exatamente como o Kagami ou a CLI a exibiu. Os primeiros caracteres indicam o algoritmo e o comprimento da chave, portanto não os remova:

| Prefixo | Algoritmo da chave pública |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

Estes são os erros mais comuns:

- **Decodificar a string por conta própria.** Passe o texto ao analisador de chaves do SDK. Os dígitos hexadecimais depois do prefixo são a chave bruta, mas o analisador precisa do prefixo.
- **Confundir as duas chaves.** Uma chave privada tem um prefixo diferente do prefixo da chave pública do mesmo algoritmo.
- **Usar chaves que não formam um par.** Os clientes e os nós comparam as duas chaves ao carregar a configuração e se recusam a iniciar se elas não corresponderem.

Um analisador aceita qualquer chave bem formada. Ele não pode informar que uma chave pertence a outra conta. Se as chaves forem carregadas, mas as transações forem rejeitadas, verifique se a conta está registrada nesta rede.
