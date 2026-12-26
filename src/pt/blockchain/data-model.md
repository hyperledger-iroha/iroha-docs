---
translation_locale: pt
translation_source: /blockchain/data-model.md
translation_source_hash: be003770b5613f83003fafc6e31fa3bb9c33538c1e01cca72c228aa49404ea48
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Modelo de dados {#data-model}

O Iroha armazena o estado do livro-razão no `World`. Esta página mostra quais objetos o livro-razão contém, como eles se referem uns aos outros e como os aliases legíveis se relacionam com os identificadores exatos. O modelo de dados da primeira versão usa as seguintes identidades e entidades canônicas:

- os domínios são qualificados pelo espaço de dados, por exemplo `payments.universal`
- as contas são canônicas e sem domínio; o ID da conta é derivado do controlador da conta
- as definições de ativos têm um nome e podem ter um domínio proprietário, mas seu endereço textual canônico é um identificador Base58 opaco
- os ativos são saldos que as contas possuem de uma definição de ativo específica, seja para o livro-razão inteiro ou separadamente para cada espaço de dados
- os NFTs são registros de propriedade única com IDs qualificados pelo domínio e conteúdo de metadados
- os RWAs são lotes com ID gerado que representam ativos fora da cadeia, com proprietário atual, quantidade, proveniência, metadados, retenções, congelamentos e controles do ciclo de vida

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## Exemplo {#example}

Em uma rede Iroha 3, `wonderland.universal` é um domínio dentro do espaço de dados `universal`. As contas canônicas deste exemplo são controladas por suas chaves ou políticas e codificadas como IDs de conta I105 sem domínio. Rótulos legíveis como `alice@wonderland.universal` são aliases separados, vinculados a esses IDs. A definição de ativo chamada `rose` pertence a `wonderland.universal`. Seu ID canônico é um endereço Base58, e é esse endereço que as transações contêm.

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## Aliases {#aliases}

Os aliases são nomes destinados às pessoas, sobrepostos aos identificadores canônicos do livro-razão. Eles são úteis nas fronteiras da API, da CLI, da carteira e do explorador, mas os IDs canônicos continuam sendo os identificadores estáveis armazenados nos campos estritos do livro-razão.

| Destino | Destino canônico | Literal do alias | Modelo subjacente |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Conta de usuário | `AccountId` sem domínio codificado como endereço I105 | `name@domain.dataspace` ou `name@dataspace` | `AccountAlias`; o alias principal é `Account.label`, e os aliases adicionais são vínculos |
| Definição de ativo | endereço Base58 canônico `AssetDefinitionId` | `name#domain.dataspace` ou `name#dataspace` | `AssetDefinitionAlias` vinculado a uma definição de ativo |
| Contrato | `ContractAddress` Bech32m canônico | `name::domain.dataspace` ou `name::dataspace` | `ContractAlias` vinculado ao endereço de um contrato implantado |
| Nome de domínio | `DomainId` na forma `domain.dataspace` | `domain.dataspace` | Registro do namespace `domain` do SNS |
| Nome de espaço de dados | `DataSpaceId` numérico do catálogo ativo do Nexus | alias de espaço de dados, como `universal`, `paynet` ou `zk` | Registro do namespace `dataspace` do SNS e o catálogo ativo de espaços de dados |

Os aliases de conta são os nomes de conta visíveis ao usuário. Eles sobrevivem à troca de chaves da conta porque o alias aponta para o ID de conta ativo por meio de índices do estado mundial e de registros de troca de chaves da conta. Um alias de conta é arrendado do SNS, o SORA Name Service, por tempo limitado. Estas instruções o gerenciam:

| Instrução | Use-a para |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Arrendar um alias e vinculá-lo a uma conta em uma única etapa, por um preço que você aceitou |
| `RenewAliasLease` | Prorrogar o arrendamento antes que termine |
| `ConfigureAliasAutoRenew` | Deixar que o livro-razão renove o arrendamento automaticamente |
| `RebindAccountAlias` | Apontar um alias que você possui para outra conta |
| `CompareAndSetPrimaryAccountAlias` | Escolher o alias principal da conta, se ele ainda tiver o valor que você espera |

Leia os aliases com `FindAccountByAlias` ou `FindAliasesByAccountId`.

Os aliases de ativos nomeiam definições de ativos, não saldos de contas individuais. Os aliases de ativos e os aliases de contratos são vínculos diretos de um nome legível com um destino canônico existente. Os aliases de ativos são definidos com `SetAssetDefinitionAlias`; o segmento de nome do alias deve corresponder ao `name` da definição de ativo. Os aliases de contratos são definidos com `SetContractAlias`; o espaço de dados do alias deve corresponder ao espaço de dados codificado no endereço do contrato. Os dois vínculos podem conter `lease_expiry_ms`; após a expiração, eles deixam de ser resolvidos quando decorre o período de tolerância de 369 horas e são eliminados dos índices do estado mundial.

Os domínios não têm um objeto `DomainAlias` separado. Um identificador de domínio já é um nome qualificado pelo espaço de dados, como `payments.universal`. O SNS acompanha a titularidade dos arrendamentos de nomes de domínio no namespace `domain` e de aliases de espaços de dados no namespace `dataspace`. O alias de espaço de dados reservado `universal` deve permanecer definido.

## Documentação relacionada {#related-docs}

| Tópico | Onde consultar |
| -------------------------------------- | ------------------------------------------- |
| Domínios | [Domínios](/pt/blockchain/domains.md) |
| Contas | [Contas](/pt/blockchain/accounts.md) |
| Ativos | [Ativos](/pt/blockchain/assets.md) |
| NFTs                                   | [NFTs](/pt/blockchain/nfts.md)                 |
| Ativos do mundo real | [Ativos do mundo real](/pt/blockchain/rwas.md) |
| Metadados | [Metadados](/pt/blockchain/metadata.md) |
| Instruções de registro e de transferência | [Instruções](/pt/blockchain/instructions.md) |
| Permissões do ambiente de execução | [Permissões](/pt/blockchain/permissions.md) |
| Regras de nomenclatura | [Regras de nomenclatura](/pt/reference/naming.md) |
