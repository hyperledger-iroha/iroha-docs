---
translation_locale: pt
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFTs {#nfts}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Um NFT do Iroha é um objeto único do livro-razão com um só proprietário. Use NFTs quando um registro precisar de identidade própria, metadados, eventos do ciclo de vida e semântica de transferência de propriedade, mas não de um saldo numérico.

Ao contrário de um [ativo](/pt/blockchain/assets.md) numérico, um NFT não tem precisão, política de cunhagem nem quantidades por conta. O NFT existe como um único objeto registrado, e a propriedade é acompanhada diretamente nesse objeto.

## Estrutura {#structure}

Um `Nft` registrado contém:

- `id`: um `NftId`
- `content`: metadados que descrevem o NFT
- `owned_by`: a conta proprietária do NFT

O campo `content` é um mapa `Metadata`. Mantenha-o compacto: guarde nele campos descritivos, referências estáveis, hashes, URIs ou caminhos do SoraFS. Armazene fora da cadeia documentos grandes, mídia ou estado da aplicação que muda com frequência e mantenha no NFT apenas uma referência verificável.

## Experimentar na Taira {#try-it-on-taira}

Verifique se a rede de testes pública Taira tem registros de NFT no momento:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Consulte no documento OpenAPI ativo as rotas de NFT que o nó expõe:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Um array `items` vazio é uma resposta válida em uma rede de testes pública. Significa que não há NFTs na página atual, não que as instruções de NFT estejam indisponíveis.

## NFT IDs {#nft-ids}

`NftId` usa esta forma textual:

```text
name$domain
name$domain.dataspace
```

Por exemplo, `badge$docs.universal` identifica o NFT `badge` no domínio `docs.universal`. Se o espaço de dados for omitido, o analisador usará o espaço de dados `universal`, portanto `badge$docs` é resolvido como `badge$docs.universal`.

Use nomes estáveis para os IDs de NFT. O ID é a identidade do objeto usada por instruções, consultas, permissões, filtros de eventos e referências das aplicações.

## Ciclo de vida {#lifecycle}

As operações do ciclo de vida de um NFT usam Instruções Especiais do Iroha:

- [`Register`](/pt/blockchain/instructions.md#un-register) cria o NFT com o `content` inicial. A conta que assina se torna a proprietária.
- [`Unregister`](/pt/blockchain/instructions.md#un-register) remove o NFT.
- [`Transfer`](/pt/blockchain/instructions.md#transfer) altera `owned_by`.
- [`SetKeyValue` e `RemoveKeyValue`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) atualizam os metadados do NFT.

## Experimentar localmente {#try-it-locally}

Estes exemplos pressupõem que você iniciou uma rede local e tem a configuração de cliente gerada pelo [guia da CLI](/pt/get-started/operate-iroha-via-cli.md). Os comandos que enviam uma transação indicam o pagador da taxa com `--fee-payer authority`:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Uma localnet gerada não registra nenhum domínio de aplicação para seu cliente. Defina `NFT_DOMAIN` para um domínio que a conta de assinatura possua, ou para o qual detenha `CanRegisterNft`. Para criar um, use o fluxo de trabalho declarativo `app alias setup plan` e `app alias setup apply` descrito em [Domínios](/pt/blockchain/domains.md#registration).

Registre um NFT. O registro lê o conteúdo JSON inicial da entrada padrão:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

Inspecione o NFT diretamente e depois liste todos os NFTs:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Adicione uma chave de metadados e leia o NFT novamente:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Remova a chave de metadados:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Opcionalmente, transfira o NFT. Use `ledger nft get` para ler o proprietário atual de `owned_by`, e use `account list --all` para encontrar um ID de conta de destino.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Remova o NFT de exemplo ao terminar o passo a passo. O proprietário do domínio do NFT pode removê-lo, mesmo depois de uma transferência para outra conta:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Consultas e eventos {#queries-and-events}

Use [`FindNfts`](/pt/reference/queries.md#assets-nfts-and-rwas) para listar NFTs, [`FindNftById`](/pt/reference/queries.md#assets-nfts-and-rwas) para ler um deles e [`FindNftsByAccountId`](/pt/reference/queries.md#assets-nfts-and-rwas) para listar os NFTs que pertencem a uma conta.

O registro, a exclusão, a transferência e as atualizações de metadados de um NFT emitem eventos de dados de NFT. Use o filtro de eventos de dados `Nft` ao se inscrever em mudanças do livro-razão ou ao criar gatilhos que reagem a eventos do ciclo de vida de um NFT.

## Permissões {#permissions}

O proprietário do domínio controla os NFTs que estão nele. O proprietário de um NFT pode transferi-lo, mas não pode alterar seu conteúdo nem removê-lo sem um token:

| Ação | Quem pode executá-la por padrão | Token para outra conta |
| --- | --- | --- |
| Registrar um NFT | Proprietário do domínio | `CanRegisterNft` |
| Cancelar o registro de um NFT | Proprietário do domínio | `CanUnregisterNft` |
| Transferir um NFT | Proprietário do NFT ou proprietário do domínio | `CanTransferNft` |
| Alterar o conteúdo de um NFT | Proprietário do domínio | `CanModifyNftMetadata` |

O [executor](/pt/blockchain/permissions.md#runtime-validators) da rede aplica essas regras, portanto uma rede pode personalizar a autorização atualizando-o. Consulte [Tokens de permissão](/pt/reference/permissions.md) para ver a lista padrão de tokens.

## Vender NFTs {#selling-nfts}

Uma transferência simples não cobra um pagamento. O modelo de dados também tem uma venda a preço fixo: o vendedor oferece um NFT por um preço, e um comprador paga e o recebe em uma única etapa. O executor padrão rejeita essas instruções. Consulte [Ofertas de NFT](/pt/blockchain/financial-instruments.md#nft-offers).

## Escolher NFTs {#choosing-nfts}

Use um NFT para registros em que a unicidade e a propriedade importam:

- certificados, distintivos, licenças e atestações
- registros de associação ou de acesso
- registros de aplicação vinculados a uma identidade ou pertencentes a uma conta
- referências a mídia, documentos ou manifestos fora da cadeia

Use um ativo numérico para saldos fungíveis e use [metadados](/pt/blockchain/metadata.md) simples quando os dados forem apenas um atributo compacto de um objeto já existente no livro-razão.

Consulte também:

- [Ativos](/pt/blockchain/assets.md)
- [Metadados](/pt/blockchain/metadata.md)
- [Instruções](/pt/blockchain/instructions.md)
- [Consultas](/pt/blockchain/queries.md)
