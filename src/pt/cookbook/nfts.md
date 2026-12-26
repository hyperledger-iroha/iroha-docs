---
translation_locale: pt
translation_source: /cookbook/nfts.md
translation_source_hash: a182a3797a6f65ec418ce89aec4e854685150513ab12847f5a524bf24b7ced93
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# NFTs {#nfts}

## Resultado {#outcome}

Inspecione o estado dos NFTs na Taira e, em seguida, registre, atualize, transfira e consulte um NFT único em uma rede local gerada. O fluxo de trabalho usa um ID de NFT `name$domain.dataspace` totalmente qualificado e IDs de proprietário I105 canônicos.

## Pré-requisitos {#prerequisites}

- `curl`, `jq` e os binários atuais `iroha`, `kagami` e `musubi`.
- Acesso somente leitura à Taira.
- Para gravações, uma rede local gerada em [Iniciar o Iroha](/pt/get-started/launch-iroha.md), com `./localnet/client.toml` e o Torii em `http://127.0.0.1:8080`.

## Passos {#steps}

### 1. Inspecionar a coleção pública da Taira {#_1-inspect-the-public-taira-collection}

Uma página vazia é uma leitura bem-sucedida: significa que não há NFTs visíveis na página solicitada.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFTs são registros únicos, não saldos numéricos. Eles têm um ID, um proprietário e um mapa compacto de valores JSON. A coleção chama esse mapa de `metadata`; o registro do NFT e a CLI `iroha` o chamam de `content`.

### 2. Preparar os IDs dos proprietários locais {#_2-prepare-local-owner-ids}

Um NFT pertence a um domínio, e o proprietário do domínio pode registrar NFTs nele. Adquira um domínio para a conta de cliente local:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Derive o ID da conta do cliente sem expor a chave privada dele e, em seguida, crie uma segunda conta que recebe o NFT:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

Se você já executou outra receita nesta rede, pule os comandos `musubi`, `kagami` e `account register` e defina apenas as variáveis.

O separador `$` faz parte da forma textual do NFT. Mantenha o sufixo completo de domínio e espaço de dados `docs.universal`.

### 3. Registrar o NFT com conteúdo inicial {#_3-register-the-nft-with-initial-content}

A CLI lê o objeto JSON inicial na entrada padrão. A autoridade atual torna-se a proprietária.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Atualizar o mapa de conteúdo {#_4-update-the-content-map}

Os valores de metadados são JSON. Definir uma chave insere ou substitui essa única entrada; não substitui o registro inteiro do NFT.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Transferir a propriedade {#_5-transfer-ownership}

Forneça os dois IDs de conta I105 canônicos. Um alias deve ser resolvido antes de ser usado como `--from` ou `--to`.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Limite de permissão

Os mesmos comandos funcionam na Taira com `taira.client.toml` e um domínio que a sua conta arrende nela. Uma conta que não é proprietária do domínio ou do NFT precisa de uma permissão exata: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` ou `CanModifyNftMetadata`.

:::

### 6. Usar NFTs em um contrato {#_6-use-nfts-in-a-contract}

Para fluxos de trabalho que pertencem a um contrato, a Kotodama expõe chamadas de host tipadas para NFT. Este exemplo registra um NFT, transfere-o, atualiza o conteúdo dele e o remove:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

Os dois IDs de conta fixos são valores de teste. Eles não são `CURRENT_OWNER` e `NEW_OWNER` do passo a passo da CLI. Em um contrato de aplicação, receba as contas como argumentos e, em seguida, compile, teste, implante e chame o contrato conforme [Contratos inteligentes](./smart-contracts.md). Um contrato atua como sua própria conta no livro-razão; portanto, essa conta precisa de autoridade sobre o domínio e o NFT.

## Verificar {#verify}

Leia o NFT diretamente e confirme que o proprietário dele mudou e que o conteúdo permaneceu anexado:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Para encontrar todos os NFTs que uma conta possui, filtre a coleção:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Solução de problemas {#troubleshooting}

- Sempre escreva a forma completa `name$domain.dataspace` de um ID de NFT. Em um shell, coloque-o entre aspas simples para que `$` não seja expandido.
- Um registro repetido do mesmo ID de NFT é rejeitado. Use uma nova rede local ou escolha um novo ID estável para um registro distinto.
- A entrada de metadados deve ser JSON válido na entrada padrão. Uma string do shell sem as aspas do JSON não é um valor de metadados.
- Uma transferência assinada por uma conta que não seja a proprietária atual precisa de uma permissão exata; alterar `--from` não altera o signatário.
- Após a transferência, o cliente original pode não ter mais permissão para alterar o NFT nem para cancelar o registro dele. Use o signatário do novo proprietário ou um controlador autorizado.
- A Taira pode retornar uma coleção de NFTs vazia. Não trate `items: []` como prova de que as instruções de NFT não estão disponíveis.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Testes de integração de NFT no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/nft.rs)
- [Testes de chamadas de host para NFT em Kotodama no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Dados de teste exatos do ciclo de vida de NFT em Kotodama no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/ivm/docs/examples/12_nft_flow.ko)
- [NFTs](/pt/blockchain/nfts.md)
- [Metadados](/pt/blockchain/metadata.md)
- [Instruções](/pt/blockchain/instructions.md)
- [Tokens de permissão](/pt/reference/permissions.md)
