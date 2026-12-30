---
translation_locale: pt
translation_source: /blockchain/accounts.md
translation_source_hash: 05ab9cf2fa63de6ce76c3dbfbcb818b80873f8bb83845a47f0a5d7d9ebf2ec88
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Contas {#accounts}

Uma conta é uma autoridade que pode assinar transações e possuir estado do livro-razão. `AccountId` é canônico e não contém um domínio: ele é derivado do controlador da conta e codificado canonicamente como [I105](/pt/reference/i105.md). O contexto legível de domínio e espaço de dados pertence a vínculos separados de alias de conta.

## Estrutura {#structure}

Uma `Account` registrada contém:

- `id`: o `AccountId` canônico
- `metadata`: metadados arbitrários da conta
- `label`: um alias estável opcional
- `uaid`: um ID de Conta Universal opcional usado pelos fluxos SORA Nexus
- `opaque_ids`: identificadores opacos vinculados ao UAID da conta

A carga útil de transação usada para criar uma conta é `NewAccount`. Ela contém os mesmos campos de identidade, metadados, rótulo, UAID e ID opaco usados pela conta registrada, além de um `controller` opcional.

`uaid` complementa o `AccountId` canônico; não o substitui. Use-o quando os serviços SORA Nexus precisarem de um identificador estável de usuário ou organização entre espaços de dados, de cadastro com preservação de privacidade ou de consulta de capacidades do serviço. O ambiente de execução mantém um índice de correspondência um a um entre UAID e conta, exige que os identificadores opacos sejam vinculados por meio de um UAID e rejeita identificadores opacos duplicados ou conflitantes. Consulte [FHE e UAID](/pt/blockchain/sora-nexus-services.md#fhe-and-uaid) para conhecer o fluxo da camada de serviços SORA Nexus.

## Controladores de conta {#account-controllers}

O controlador define como a conta autoriza ações. Há dois tipos:

| Controlador | Como assina |
| --- | --- |
| Chave única | Um par de chaves assina pela conta. A configuração padrão do cliente usa Ed25519. |
| Multisig | Várias chaves assinam. Cada chave tem um peso, e uma transação precisa de assinaturas cujos pesos atinjam um limiar. |

O ID da conta é um compromisso com o controlador: um valor de tamanho fixo que identifica a chave ou a política, mas não a revela. A rede registra a chave de uma conta de chave única quando a conta assina pela primeira vez. Uma conta multisig deve declarar sua política ao ser registrada. Consulte [Contas multisig](/pt/cookbook/multisig.md).

A configuração do cliente armazena a autoridade de assinatura separadamente da configuração do nó:

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

Consulte a [configuração do cliente](/pt/guide/configure/client-configuration.md) e a [geração de chaves](/pt/guide/security/generating-cryptographic-keys.md) para conhecer os formatos de chave.

Uma conta também pode mudar a forma como é controlada:

- `AddSignatory`, `RemoveSignatory` e `SetAccountQuorum` alteram uma política multisig. A própria conta as assina.
- `SetAccountRecoveryPolicy` indica guardiões para uma conta que tem um alias. Se o proprietário perder a chave, um número suficiente de guardiões poderá aprovar uma nova. A mudança entra em vigor após um período de espera, durante o qual a conta pode cancelá-la.
- `SetAccountSigningKeyV1` adiciona uma segunda chave que assina requisições de API, mas nunca transações. Uma rede deve ativar esse recurso antes.

Consulte a [referência de instruções](/pt/reference/instructions.md#accounts-and-aliases).

## Experimentar na Taira {#try-it-on-taira}

Liste alguns IDs de conta canônicos da rede de testes pública Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

Para inspecionar os ativos de uma conta, copie um ID de conta da primeira chamada e aplique a codificação de URL a ele antes de colocá-lo no caminho. Este trecho em Python faz isso para a primeira conta listada:

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

Estas são leituras públicas. Criar ou atualizar uma conta é uma transação assinada e requer a configuração de Taira com fundos obtidos pelo faucet descrita em [Desenvolver na SORA Nexus com Taira e Minamoto](/pt/get-started/sora-nexus-dataspaces.md).

## Registro e permissões {#registration-and-permissions}

As contas são registradas e têm o registro cancelado com as instruções genéricas [`Register` e `Unregister`](/pt/blockchain/instructions.md#un-register). Por padrão, qualquer conta registrada pode registrar outra conta.

Somente a própria conta, ou uma conta que tenha `CanUnregisterAccount` para ela, pode cancelar seu registro. Uma conta não pode pagar a taxa da própria remoção, porque a remoção também elimina o saldo que paga a taxa. Use um patrocinador de taxas ou conceda `CanUnregisterAccount` a outra conta e deixe que ela envie a instrução.

O Iroha também pode criar uma conta quando ela recebe um ativo ou um NFT pela primeira vez. O parâmetro da cadeia `iroha:default_account_admission_policy` controla isso:

| Configuração | Significado | Padrão |
| --- | --- | --- |
| `mode` | `ImplicitReceive` cria contas no primeiro recebimento. `ExplicitOnly` exige registro. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | Máximo de contas que uma transação pode criar dessa forma | 16 |
| `max_implicit_creations_per_block` | Máximo de contas que um bloco pode criar dessa forma | Sem limite |
| `implicit_creation_fee` | Taxa por cada conta criada dessa forma | Nenhuma |
| `min_initial_amounts` | Menor valor do primeiro recebimento para cada definição de ativo | Nenhum |
| `default_role_on_create` | Papel que a nova conta recebe | Nenhum |

Após o registro, uma conta pode:

- assinar transações
- possuir ativos e NFTs
- ser proprietária de domínios, definições de ativos, gatilhos e contratos
- receber papéis e tokens de permissão
- armazenar metadados
- participar dos fluxos de alias, troca de chaves, recuperação e identidade do SORA Nexus quando esses recursos estiverem ativados

## Solução de problemas de identidade {#troubleshooting-identity-issues}

Se uma transação for rejeitada inesperadamente, verifique se:

- a chave pública do cliente corresponde à chave privada usada para assinar
- a conta existe: foi registrada ou recebeu um ativo
- a autoridade tem as permissões exigidas pela instrução
- os campos de conta estritos usam o ID de conta I105 canônico, enquanto os nomes legíveis são resolvidos por um vínculo ativo de alias de conta

Consulte também:

- [Permissões](/pt/blockchain/permissions.md)
- [Metadados](/pt/blockchain/metadata.md)
- [Configuração do cliente](/pt/guide/configure/client-configuration.md)
- [Espaços de dados do SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md)
