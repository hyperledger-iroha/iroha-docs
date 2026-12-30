---
translation_locale: pt
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# Solução de problemas de implantação {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

[Meu nó não produz blocos](./overview.md#no-blocks) · [Guias de operação (runbooks)](/pt/guide/best-practices/operations.md#runbooks)

## Começar pelos artefatos gerados {#start-with-generated-artifacts}

Para implantações locais e de teste, prefira os artefatos gerados pelo Kagami a arquivos de nó escritos à mão:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

O diretório gerado contém configurações dos nós, material de gênesis, scripts de inicialização e um README da linha de builds do Iroha 3. Para validadores em máquinas separadas, use `kagami node init` e `kagami network create`. Consulte [Chaves para a implantação da rede](/pt/guide/configure/keys-for-network-deployment.md).

## O nó não inicia {#peer-does-not-start}

Primeiro, deixe o daemon verificar a configuração. Ele informa o primeiro problema e não inicia o nó:

```bash
iroha3d --config ./config.toml --check-config
```

Valida a configuração resolvida e o material de gênesis disponível e, em seguida, encerra sem vincular sockets de rede. O daemon exibe `Ready` quando a configuração e o gênesis são válidos, ou `Pending` quando a configuração é válida, mas o bloco gênesis não está disponível localmente. Assim como em uma inicialização real, uma identidade ausente de transporte SoraNet ou de streaming é criada antes.

Em seguida, verifique estes itens:

- `iroha3d --config <path>` aponta para o arquivo TOML do próprio nó.
- `public_key` na configuração do nó pertence à chave privada em `<data_dir>/secrets/validator.key`.
- somente o usuário que executa `iroha3d` pode ler os arquivos em `<data_dir>/secrets/`.
- `genesis.public_key` corresponde à chave usada para assinar a transação de gênesis, e `genesis.expected_hash_file` indica o arquivo de hash criado com ela.
- as identidades dos nós validadores usam chaves BLS-Normal ou ML-DSA-65, e `trusted_peers_pop` contém uma entrada de prova de posse para cada validador. Um observador não tem entrada.
- a configuração não contém chaves desconhecidas.
- as portas do Torii e de P2P ainda não estão em uso por outro processo.
- o diretório de armazenamento do Kura pertence à mesma cadeia e não foi copiado de outro perfil de rede.

Use o rastreamento da configuração quando o daemon ler mais de uma camada TOML:

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## Uma rede nova não cria blocos {#new-network-creates-no-blocks}

`blocks` é a altura do livro-razão, `peers` conta os nós conectados e `queue_size` conta as transações que estão aguardando. Os validadores não criam blocos vazios, então é normal que a altura não mude em uma rede ociosa.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

Se os nós se conectarem, mas a altura do bloco permanecer em 1, procure `this validator key has no safety record for this chain` nos logs. Na primeira inicialização de uma rede nova, cada validador deve ser iniciado uma vez com `--sumeragi-assert-fresh-key`:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

O script de inicialização e o arquivo Compose que o Kagami gera passam essa opção por você.

Nunca use essa opção para um validador que perdeu seus dados. Um validador assim não assina nada até que os nós em execução tenham registrado sua chave novamente. Em um pacote de `kagami localnet generate`, crie o arquivo vazio `nodes/peerN/state/sumeragi-reanchor` para iniciar o validador uma vez dessa maneira.

**Verificar**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Use `/livez` somente para decidir se o processo responde. Use `/readyz` para a admissão de tráfego. Ele responde `Ready`, ou `503` com um erro `service_unavailable` que não informa o motivo. Se você receber `503`, leia `/status` e o log do nó.

[Recuperar um validador](/pt/guide/best-practices/operations.md#validator-recovery)

## Docker e Compose {#docker-and-compose}

Gere o Compose a partir da saída atual da rede local do Kagami, para que os argumentos de linha de comando e os arquivos de configuração correspondam ao código do checkout:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Siga o guia [Iniciar Iroha 3](/pt/get-started/launch-iroha.md#docker-kit) para compilar e executar quatro validadores no Docker com binários da mesma revisão.

No diretório do kit, execute `python3 poc.py logs` para consultar os logs dos validadores.

Se uma implantação do Compose iniciar e depois ficar parada, procure nos logs do daemon:

- um valor de `chain` divergente
- um nó que usa uma transação ou um manifesto de gênesis diferente
- endereços P2P anunciados que só funcionam dentro da rede de contêineres
- reutilização do estado antigo dos nós depois de regenerar o gênesis

O arquivo Compose gerado monta o diretório `nodes/peerN` de cada nó a partir do pacote da rede local. Ao testar um gênesis novo, pare a pilha, exclua o pacote inteiro e gere novamente tanto o pacote quanto o arquivo Compose. Um nó não pode usar um armazenamento de blocos antigo com um gênesis novo.

## Kubernetes {#kubernetes}

[Executar o Iroha no Kubernetes](/pt/guide/advanced/kubernetes.md) contém manifestos e instruções completos. Trate cada validador como infraestrutura com estado:

- dê a cada nó uma chave de identidade estável e um volume persistente estável. Nunca execute dois pods com a mesma chave de validador
- exponha endereços P2P que outros nós possam resolver de dentro do cluster
- copie os arquivos de configuração, de gênesis e de chaves para o volume. O `iroha3d` recusa um arquivo de nó ou uma chave privada que seja um link simbólico, e as montagens do Kubernetes são links simbólicos
- distribua deliberadamente todas as mudanças de gênesis ou de topologia, não como uma atualização automática de config-map

Se um pod reiniciar repetidamente, compare a configuração gerada no pod com o [`peer.template.toml`](/pt/reference/peer-config/index.md#template) esperado e verifique se o nó está reexecutando dados antigos do Kura.

## Perfil da SORA Nexus {#sora-profile}

As implantações privadas ou locais do Iroha 3 que habilitam o SoraFS, pistas personalizadas ou roteamento com várias pistas devem iniciar o daemon padrão com o perfil Sora habilitado. Sem `--sora`, o daemon se recusa a iniciar com uma configuração desse tipo:

```bash
iroha3d --config ./config.toml --sora
```

Use o mesmo perfil de forma consistente em todos os validadores da mesma rede. Não combine `--sora` com um arquivo de nó que contenha uma chave `profile`. Essa chave já seleciona um perfil incorporado completo.

Os validadores públicos da Taira usam o inicializador dedicado, que impõe o perfil exato da Taira: a cadeia, a lista de validadores, o armazenamento SoraFS incorporado desabilitado e o signatário do ambiente de execução. Valide a configuração gerada da Taira antes de iniciar o validador:

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Não inicie um validador público da Taira com o `iroha3d` genérico; consulte a [referência da CLI `iroha3d`](/pt/reference/iroha3d-cli.md) para ver o perfil imposto.
