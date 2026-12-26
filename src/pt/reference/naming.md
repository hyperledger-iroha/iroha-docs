---
translation_locale: pt
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Convenções de nomenclatura {#naming-conventions}

Contas, domínios, ativos e outros objetos usam as mesmas regras para nomes. Esta página lista os caracteres que um nome pode conter e mostra como os nomes se combinam em aliases e identificadores.

## Regras para um nome {#rules-for-a-name}

Um nome deve:

- conter no mínimo 1 byte e no máximo 255 bytes em UTF-8
- não conter espaços em branco, caracteres de controle nem caracteres que mudem a direção do texto
- não conter nenhum dos caracteres reservados `@`, `#` e `$`
- já usar a forma Unicode composta, NFC. O Iroha rejeita `e` seguido de um acento combinante e aceita o caractere único `é`. Ele não converte o texto para você.

Os nomes diferenciam maiúsculas de minúsculas.

Os rótulos de domínio e de espaço de dados têm regras mais rígidas, porque seguem as regras de nomes de host da internet. Cada rótulo tem de 1 a 63 caracteres, usa letras minúsculas e contém apenas letras ASCII, dígitos e hífens. Converta antes um nome internacional para sua forma `xn--`.

## Separadores {#separators}

Os separadores unem nomes em um identificador mais longo:

| Separador | Usado para | Forma | Exemplo |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | Domínio em um espaço de dados | `domain.dataspace` | `wonderland.universal` |
| `@` | Alias de conta | `name@dataspace` ou `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | Alias de definição de ativo | `name#dataspace` ou `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | Saldo de um ativo em uma conta | `definition#account`, com `#dataspace:<id>` acrescentado para um saldo de espaço de dados | Consulte [Ativos](/pt/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | Lote de ativo do mundo real | `hash$domain.dataspace` | Consulte [RWAs](/pt/blockchain/rwas.md) |
| `::` | Alias de contrato | `name::dataspace` ou `name::domain.dataspace` | `router::dex.universal` |

Um alias é um rótulo legível que aponta para um objeto. O rótulo pode passar para outro objeto, mas o ID canônico não pode mudar:

- Um ID de conta é um [endereço I105](./i105.md), não um nome.
- Um ID de definição de ativo é uma string Base58.

Armazene o ID canônico quando um pagamento ou uma permissão depender dele e resolva um alias novamente sempre que o receber de uma pessoa.

## Experimentar na Taira {#try-it-on-taira}

Resolva um alias público de ativo para o ID canônico da definição de ativo:

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

Compare-o com a lista de definições de ativo:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

O primeiro comando retorna um erro se a Taira não tiver um ativo com esse alias. Escolha um alias da segunda lista e tente novamente.
