---
translation_locale: pt
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Executar a transferência](/pt/guide/tutorials/index.md#run-the-transfer)

`iroha-python` é o SDK para Python. Use-o para ler o estado do livro-razão, montar e assinar transações, aguardar o resultado definitivo e receber eventos em tempo real. Ele exige o Python 3.10 ou posterior. Compile-o a partir da mesma revisão do código-fonte que o nó, para que ambos usem o mesmo formato de transmissão.

O [Início rápido](#quickstart) é executado em uma rede local. Os exemplos posteriores têm como alvo a Taira pública em `https://taira.sora.org`. Uma rota pode ser somente leitura e ainda assim exigir uma assinatura canônica de conta ou uma assinatura de operador vinculada à rede exata; esses exemplos são marcados separadamente. Os exemplos que alteram o estado são modelos de transação e exigem uma autoridade real na Taira, uma chave privada, uma intenção de pagamento de taxa tipada, XOR da rede de testes suficiente e a autenticação exigida pela rota de destino antes de poderem ser enviados.

Use os exemplos nesta ordem:

| Etapa | Executar na Taira pública? | O que é necessário |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Chamadas de leitura anônimas | Sim | Wheels do SDK instalados e acesso à rede |
| Leituras autenticadas por conta ou por operador | Somente com sua própria identidade admitida | `NetworkId` exato da Taira e a chave de conta ou de operador correspondente |
| Assinatura local e construtores de instruções | Nenhuma chamada de rede até `submit()` | Extensão nativa e seu material de chaves |
| Transações e chamadas de serviço que alteram o estado | Somente com sua própria conta com fundos | Conta de autoridade, chave privada, `NetworkId` exato da Taira, intenção de taxa tipada, saldo do ativo da taxa e tokens de rota |
| Codecs de frames do Connect, criptografia e utilitários de GPU | Somente local | Extensão nativa; os utilitários de GPU também precisam de um backend compatível com CUDA |

## Instalar {#install}

Compile os dois wheels a partir da raiz do repositório do Iroha, na revisão que o seu nó executa. Você precisa do toolchain Rust fixado para o wheel nativo:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

O streaming por WebSockets também precisa do pacote `websocket-client`, que o extra `ws` instala. Verifique se as exportações nativas são carregadas:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Os construtores de conta, os analisadores I105 exatos, os construtores de instruções, a assinatura, a criptografia, os utilitários nativos do SoraFS, os utilitários de GPU e os codecs de frames do Connect exigem o wheel nativo. A validação de contas aceita todos os algoritmos de chave desta versão e políticas multisig ponderadas completas; ela rejeita espaços em branco ao redor e chaves malformadas. A ausência da validação nativa causa uma falha explícita. O pacote separado `iroha-torii-client` pode fazer requisições HTTP anônimas sem o wheel nativo, mas suas operações de conta ainda precisam dele.

## Início rápido {#quickstart}

Este programa usa as variáveis de [Preparar uma rede local](/pt/guide/tutorials/index.md#prepare-a-local-network).

### Conectar {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` é o número que os IDs de conta contêm como prefixo de endereço. Ele é 753 em uma rede local gerada e 369 na Taira.

### Ler {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Enviar e confirmar {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` exige HTTPS. Nesta rede HTTP local, `charge_limits` limita a taxa a 1 XOR. Use `draft.sign` com a chave privada Ed25519 para assinar esse limite.

`submit_transaction_envelope_and_wait` retorna quando a transação está `Applied`. Salve o hash antes de enviar. Se a conexão cair ou a espera atingir o timeout, leia o status novamente em vez de enviar uma nova transação:

```python
print(client.get_transaction_status(tx_hash))
```

### Receber eventos em tempo real {#stream-events}

::: warning
O stream é apenas em tempo real. Ele não envia eventos que ocorreram antes da sua abertura; portanto, abra-o em outra thread antes de enviar.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Tratar erros {#handle-errors}

| Exceção | Significado |
| --- | --- |
| `ToriiError` | O Torii rejeitou a requisição. Leia `status`, `code`, `message` e `reject_code`. |
| `ToriiQueryError`, `ListQueryError` | A consulta da coleção é inválida. |
| `TransactionStatusError` | A transação foi rejeitada ou expirou. Leia `hash_hex` e `status`. |
| `SseStreamError` | O stream de eventos terminou com um erro. Leia `code` e `dropped_messages`. |

Um erro lançado depois que uma transação assinada foi enviada tem o atributo `signed_transaction_hash_hex`. Use-o para consultar o resultado.

## Configuração compartilhada {#shared-setup}

Use esta configuração para os modelos que alteram o estado. Substitua cada marcador por uma autoridade da Taira, uma chave privada, um token e IDs de ativos ou contas da sua implantação antes de enviar.

`authority` é a conta que assina a transação, e `private_key` deve corresponder a ela. Os exemplos derivam o ID da conta da chave. As transações se vinculam ao `NetworkId` exato da Taira, derivado do gênesis; o UUID da cadeia é um rótulo de implantação, não uma identidade de transação. As taxas usam uma intenção de pagamento tipada e uma cotação exata em tempo real, independentemente dos metadados da aplicação. Os valores de exemplo abaixo são intencionalmente inválidos para que não sejam enviados por acidente.

Uma reinicialização completa da Taira muda o ID da rede. Compare o seu valor com o que a rede informa e com o anúncio do operador:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

As chamadas `Instruction.*` somente constroem cargas úteis de instruções. `submit()` é o ponto em que o SDK obtém a cotação da taxa em tempo real, assina a carga útil exata que foi cotada, envia-a ao Torii e aguarda um status.

## Taxas e gás {#fees-and-gas}

As transações de escrita precisam de um `FeePaymentIntent` tipado e de um saldo com fundos no ativo da taxa. Na Taira, o faucet público fornece XOR da rede de testes. O SDK para Python envia ao Torii a carga útil fixa e não assinada para obter uma cotação exata da taxa, valida que a cotação não substituiu o pagador nem a carga útil e assina a intenção cotada. Não coloque a seleção da taxa nos metadados da transação.

O utilitário `submit()` acima começa com uma intenção paga pela autoridade cujos limites de cobrança estão intencionalmente vazios. `quote_and_sign()` os preenche com a cotação em tempo real antes de assinar:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

Antes de enviar escritas, verifique se a conta de autoridade possui o suficiente do ativo da taxa. O ID do ativo é específico da rede; este é o XOR na Taira:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Verifique se a cotação em tempo real cobra `FEE_ASSET_DEFINITION`; a transação não seleciona esse ativo por meio dos metadados.

Os metadados da aplicação são opcionais e não têm semântica de taxas:

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

Se você omitir a intenção de taxa, aceitar uma cotação em um ativo inesperado, alterar a carga útil após a cotação ou assinar com uma conta sem fundos, a transação não deve ser enviada.

## Leituras anônimas na Taira {#anonymous-taira-reads}

Estas chamadas usam rotas da Taira cujo limite no catálogo admite leituras anônimas:

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

Uma página só tem um `total` quando a requisição define `include_total=True`.

`/v1/time/status` e todos os snapshots de operador `/v1/sumeragi/*` exigem uma assinatura de operador vinculada à rede exata, embora não alterem o estado. Use `request_json("GET", "/status")` para obter a carga útil anônima de status do nó e a configuração de operador abaixo para diagnósticos do consenso ou do relógio local do nó. O status da sessão do Connect é uma rota de protocolo separada e exige o token de gerenciamento dessa sessão.

## Construtores de instruções {#instruction-builders}

O SDK expõe construtores tipados para as famílias de instruções mais comuns. Outras instruções podem ser [importadas](#json-escape-hatch) da CLI ou de outro SDK. Os trechos a seguir são modelos de transação que alteram o livro-razão. Eles não foram enviados à rede de testes pública Taira, porque isso exige uma conta de assinatura.

Prefira os utilitários tipados quando existirem: eles normalizam os valores Python e falham cedo em caso de formatos inválidos. Use `Instruction.from_json` somente quando precisar de uma variante de instrução que não tenha um utilitário Python.

| Família de instruções | Interface Python |
| --- | --- |
| Registro | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` é reservado para ferramentas de gênesis/inicialização |
| Cancelamento de registro | `unregister_trigger` |
| Cunhagem/queima | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Transferência | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Metadados e controles | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Permissões | `grant_account_permission`, `revoke_account_permission` |
| Ciclo de vida de RWA | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Extensões de repo/liquidação | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Bloqueios de ativos nativos | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, além dos utilitários `*_and_wait` do cliente |
| Escrow condicional | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, além dos utilitários `*_and_wait` do cliente |
| Chamadas de contrato | `TransactionDraft.add_contract_call` |
| Papéis, registro de NFT, parâmetros e outras variantes | `Instruction.from_json` com uma instrução codificada |

Para pagamentos condicionais no estilo escrow, consulte [Escrow nativo de ativos](/pt/blockchain/escrow.md#python-asset-locks). Python tem utilitários para bloqueios genéricos de ativos e para escrow condicional, mas não para escrow de mercado.

### Configurar domínios e depois registrar contas e ativos {#set-up-domains-then-register-accounts-and-assets}

A criação comum de domínios passa pelo planejador declarativo de aliases para que o arrendamento SNS, as capacidades do proprietário, a proteção da cotação e o estado do domínio sejam verificados em conjunto. Crie uma intenção `AliasSetupPlanRequestV1` sem segredos com o seu SDK ou serviço de cadastro e, em seguida, use `iroha app alias setup plan` e `iroha app alias setup apply`. O executor padrão rejeita `Instruction.register_domain` após o gênesis.

Depois que o plano de configuração do domínio for confirmado, registre os objetos pertencentes ao domínio. Em uma rede compartilhada como a Taira, use um domínio e um namespace de contas atribuídos a você.

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

A autoridade da transação é proprietária da nova definição. `balance_scope_policy` é `Global` ou `DataspaceRestricted`. `mintable` aceita os valores `Infinitely`, `Once`, `Not` ou `Limited(n)` que o modelo de dados aceita. Omita `scale` para um ativo numérico sem restrições.

### Cunhar, queimar e transferir ativos {#mint-burn-and-transfer-assets}

Estas chamadas usam um ID de ativo existente. Primeiro, registre a definição de ativo; depois, monte o ID de ativo concreto para a conta que possui o ativo: `<definition-id>#<account-id>`, seguido de `#dataspace:<id>` para um saldo restrito a um único espaço de dados.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Transferir a propriedade {#transfer-ownership}

As transferências de propriedade alteram quem controla o domínio, a definição de ativo ou o NFT. Use o proprietário atual como autoridade da transação.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Definir e remover metadados {#set-and-remove-metadata}

Os valores de metadados devem ser serializáveis em JSON. Quando você usa `TransactionDraft`, a autoridade em `TransactionConfig` torna-se a conta de destino padrão.

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

Por padrão, o utilitário de rascunho de alto nível tem como alvo a autoridade da transação:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### Ativos do mundo real {#real-world-assets}

O executor padrão rejeita as instruções de RWA; portanto, estes exemplos precisam de uma rede cujo executor as admita. Consulte [Ativos do mundo real](/pt/blockchain/rwas.md).

Os utilitários de RWA usam cargas úteis serializáveis em JSON para metadados específicos do ativo, proveniência e política do controlador. `register_rwa` não aceita `id` nem `owner`: o ambiente de execução gera o `RwaId`, e a autoridade da transação torna-se a proprietária inicial.

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

Depois que a transação de registro for confirmada, use `FindRwas`, `/v1/rwas`, um evento de RWA ou o conjunto de rotas do explorador para descobrir o ID gerado:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

As operações seguintes usam o ID `hash$domain` gerado:

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

Transferências totais podem alterar `owned_by` no lote existente. Transferências parciais e mesclagens criam lotes derivados com ID gerado.

### Gatilhos {#triggers}

Use os utilitários de registro de gatilhos quando o executável for outra sequência de instruções:

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` executa somente um gatilho por chamada. O livro-razão a recusa para gatilhos de tempo e de pré-confirmação. Python não tem um utilitário que registre um gatilho por chamada; portanto, registre-o com a CLI, como mostrado na [receita de gatilhos](/pt/cookbook/triggers.md).

O Torii não tem uma rota que liste os gatilhos registrados. Um operador de nó pode ler o histórico das execuções concluídas com um [cliente de operador](#governance-runtime-and-admin-surfaces):

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` é `Success` ou `Failure`. Use a CLI ou o SDK para Rust para consultar os gatilhos registrados.

### Instruções de recompra e de liquidação {#repo-and-settlement-instructions}

Os utilitários de repo e de liquidação bilateral acrescentam variantes de instrução específicas do domínio de negócio sem que seja preciso criar manualmente cargas úteis Norito:

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Um ID de liquidação tem a forma `<reference>$<account>`, em que a conta é uma das que a liquidação debita. Antes de você enviar, cada uma das outras contas debitadas deve conceder à autoridade uma permissão `CanExecuteSettlement` para os termos exatos.

### Alternativa com JSON {#json-escape-hatch}

Quando não houver um utilitário Python disponível, monte a instrução com outra ferramenta e importe-a. `Instruction.from_json` aceita a forma codificada que a CLI exibe com `--emit-instructions`: uma string JSON que contém o Base64 da instrução codificada. Ele não aceita um objeto JSON escrito manualmente para `Grant`, `Register` ou `SetParameter`.

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` aceita a mesma instrução codificada em bytes. Importe instruções somente de uma ferramenta em que você confie: a forma codificada não mostra o que a instrução faz.

Mantenha o caminho de rascunho tipado no limite da transação: ele preserva o `NetworkId` exato, a intenção de pagamento da taxa e a invariante de cotar antes de assinar. O uso direto de `TransactionBuilder` exige os mesmos valores, além da validação explícita de uma cotação em tempo real; portanto, não é um atalho para código de aplicação.

Para instruções geradas ou opacas, faça a conversão de ida e volta por JSON antes de armazenar dados de teste:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Fluxos de trabalho de transações {#transaction-workflows}

Use `TransactionDraft` para aplicações que montam várias instruções antes de assinar. Um rascunho permite manter em um só lugar as configurações no nível da transação, como `ttl_ms`, `nonce` e metadados, e depois assinar uma única vez:

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

Exporte um manifesto determinístico para revisão, auditoria ou entrega à carteira:

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

Anexe uma prova de privacidade da pista antes de assinar quando a pista de destino a exigir:

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## Consultas {#queries}

As coleções retornam dataclasses em vez de dicionários JSON brutos. Todas têm os mesmos métodos:

| Método | Resultado |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | uma página, com `items` e `next_cursor` |
| `iter(...)` | todas as linhas correspondentes, página por página |
| `rows(select=, aggregate=, ...)` | uma página de objetos JSON com os campos selecionados ou agregados |
| `count(filter)` | o número de linhas correspondentes |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

O cliente tem as coleções `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` e `contract_events`. As coleções de histórico, como `transactions`, têm uma ordem fixa, da mais recente para a mais antiga, e rejeitam `sort` e `include_total`.

Use os utilitários genéricos de requisição quando um endpoint do Torii não tiver um wrapper tipado:

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

Cada conta tem suas próprias coleções. Passe um ID de conta I105 canônico:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` lista as contas que possuem um ativo.

## Eventos {#events}

`stream_events` retorna um registro tipado para cada evento, como `TransactionEvent`, `BlockEvent` ou `ProofVerifiedEvent`. Os outros tipos chegam como `GenericEvent`. Passe `with_metadata=True` quando precisar do nome do evento SSE, do id, da indicação de nova tentativa e da carga útil bruta. O feed canônico `/v1/events/sse` é apenas em tempo real: ele não emite IDs de reenvio nem mantém um log para reenvio; por isso, esses utilitários não expõem nenhum argumento de cursor nem de retomada. Uma reconexão inicia uma nova inscrição e pode deixar uma lacuna; use `/v1/blocks/stream` a partir de uma altura conhecida quando o histórico completo do livro-razão for necessário.

Um filtro pode usar os campos `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` e `proof_envelope_hash`. Não há filtro para eventos de gatilho. Estes exemplos esperam por eventos em tempo real; portanto, execute-os em um nó no qual o stream esteja habilitado e ativo.

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## Chaves e endereços {#keys-and-addresses}

O SDK expõe utilitários de assinatura local para todos os algoritmos de assinatura compilados na extensão nativa. Esses utilitários não chamam a Taira, mas exigem a extensão nativa:

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`, `derive_keypair_from_seed()` e `AccountAddress.from_account()` usam ML-DSA-65 (`ml-dsa`), a menos que você indique outro algoritmo. `draft.quote_and_sign()` e `draft.sign()` aceitam somente chaves Ed25519.

Use `supported_crypto_algorithms()` para ver o que o seu wheel aceita. Os utilitários genéricos usam rótulos canônicos de algoritmos e funcionam com Ed25519, secp256k1, ML-DSA, GOST, BLS e SM2 quando esses algoritmos estão incluídos na compilação:

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### Criptografia chinesa SM {#chinese-sm-cryptography}

O SDK para Python expõe tanto utilitários genéricos para SM2 quanto utilitários de conveniência específicos de SM2. Use o anúncio de capacidades do nó para escolher o identificador distintivo SM2 esperado pela rede de destino:

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` informa se o nó aceita algoritmos da família SM em sua política atual. O mesmo anúncio inclui a política de hash SM e o status da aceleração, o que é útil para decidir se convém habilitar fluxos específicos de SM2:

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

Trate a carga útil autenticada de capacidades como autoritativa para o nó implantado. Não envie uma transação assinada com SM2, a menos que `crypto.sm.enabled` seja verdadeiro e que a política de assinatura anunciada a admita.

### Chaves GOST e pós-quânticas {#gost-and-post-quantum-keys}

Use a API de criptografia genérica para conjuntos de parâmetros GOST R 34.10-2012 e assinaturas pós-quânticas ML-DSA (`ml-dsa`). O mesmo objeto de par de chaves trata da assinatura, da verificação e da exportação em multihash:

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

Condicione os fluxos GOST e pós-quânticos ao anúncio de capacidades autenticado e tipado do nó:

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

Se um nó não anunciar o algoritmo de que você precisa, use a chave somente em fluxos de trabalho locais ou offline. Não envie a esse nó transações assinadas com esse algoritmo.

## Criação de cliente com base na configuração {#config-aware-client-creation}

Use `resolve_torii_client_config` quando sua aplicação ler as configurações do nó de um arquivo, mas ainda precisar de substituições específicas do ambiente ou de testes:

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## Assinaturas recorrentes {#subscriptions}

As leituras de assinaturas recorrentes e os construtores de rascunhos são herdados do cliente Torii compartilhado que `iroha_python.ToriiClient` usa. Toda alteração de estado é admitida com uma assinatura canônica de conta vinculada ao corpo da requisição e retorna um rascunho não assinado. O Torii nunca aceita uma chave privada e não envia o rascunho para você.

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

Para um rascunho de plano ou de uso, entregue a carga útil exata e a mensagem de assinatura à carteira local da conta correspondente, verifique nela a operação solicitada, monte a transação assinada e envie-a pelo pipeline normal de transações. O SDK para Python valida se a mensagem de assinatura é o hash canônico da carga útil retornada, mas a carteira continua responsável por decodificar e aprovar a transação antes de assinar. O SDK para Python não tem um utilitário que adicione as `tx_instructions` dos outros rascunhos a uma transação.

## Conectar {#connect-1}

Construa e analise URIs do Connect localmente. Uma identidade do Connect vincula o SID ao `NetworkId` exato, à chave pública da aplicação e ao nonce:

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

Registre essa prévia exata somente quando o nó de destino expuser o Connect. A criação da sessão retorna quatro tokens de portador, cada um específico de um papel. A rota de status por sessão exige o token de gerenciamento; o status agregado é uma rota de operador.

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

A carteira responde com um frame `ConnectControlApprove` que contém um texto cifrado ML-KEM-768. Primeiro, verifique a assinatura da carteira. Em seguida, recupere as chaves de sessão com a chave privada da prévia e criptografe as mensagens com uma sessão com estado:

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## Interfaces de governança, ambiente de execução e administração {#governance-runtime-and-admin-surfaces}

As leituras de governança são autenticadas por conta. Usando a autoridade e o par de chaves de [Configuração compartilhada](#shared-setup), vincule cada chamada de utilitário ao `NetworkId` exato da Taira, derivado do gênesis:

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

Crie um cliente separado para as leituras de operador. Carregue em tempo de execução a chave de operador incluída na lista de permissões e vincule-a ao `NetworkId` exato da Taira; tokens de portador e `x-api-token` não substituem essa assinatura:

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

Uma rede altera seu tempo de execução por meio de conjuntos de alterações que o Parlamento da SORA agenda. O cliente assina essas solicitações de operador com seu `OperatorSigningContext`. As chamadas de listagem e de versão retornam relatórios. As chamadas de proposta, cancelamento e atestação apenas preparam instruções: assine e envie as `tx_instructions` retornadas em uma transação separada.

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

A assinatura do operador não concede nenhuma permissão na cadeia. A conta que envia uma proposta precisa de `CanProposeRuntimeChangeSet`. O nó atesta somente uma seleção sucessora que a versão dele executa, e somente enquanto a chave dele for de um membro do comitê. Não há chamada de ativação: a própria rede ativa um conjunto de mudanças aprovado. Para o período de aviso, os endossos e as regras de ativação, consulte [Etapas de um conjunto de mudanças](/pt/blockchain/governance.md#stages-of-a-change-set).

## Status, consenso e telemetria de rede {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## Utilitários de SoraFS, UAID e Kaigi {#sorafs-uaid-and-kaigi-helpers}

Esses auxiliares estão disponíveis quando o nó de destino expõe os endpoints correspondentes do SORA Nexus. Trate listas vazias como respostas válidas: a rede pública Taira pode ter a rota habilitada sem dados para o manifesto ou UAID do exemplo.

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Utilitários de Norito RPC e GPU {#norito-rpc-and-gpu-helpers}

Use `NoritoRpcClient` quando você já tiver bytes Norito e precisar chamar um endpoint binário do Torii. O exemplo exige um envelope assinado de um modelo de transação anterior:

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

Os utilitários CUDA retornam `None` quando o backend não está disponível, para que as aplicações possam usar implementações escalares como alternativa:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Cobertura atual {#current-coverage}

O SDK para Python inclui utilitários para:

- fluxos de envio, status, consulta e administração do Torii
- construtores tipados de instruções para ISI comuns e extensões específicas do domínio de negócio
- fluxos de trabalho de rascunhos, manifestos, assinatura e envelopes de transações assinadas
- streams de eventos em tempo real e filtros tipados; os streams de blocos confirmados fornecem o histórico completo
- leituras de assinaturas recorrentes e rascunhos não assinados de assinaturas recorrentes
- construtores de chamadas privadas e tipadas do Kaigi; consulte [Kaigi](/pt/guide/tutorials/kaigi.md)
- endereços de contas, utilitários de assinatura para todos os algoritmos, conversão de ida e volta em multihash, SM2, GOST, ML-DSA, BLS e tratamento de chaves confidenciais
- URIs, sessões, frames, utilitários de criptografia e administração do registro do Connect
- wrappers de endpoints de governança, atualização do ambiente de execução, Sumeragi, administração do nó, SoraFS, UAID e Kaigi quando o nó expõe esses recursos

Ele não tem uma carteira de dinheiro offline Kagemusha, nem construtores de escrow de mercado, nem um utilitário que cote e assine com uma chave que não seja Ed25519.

## Referências do repositório upstream {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Esses arquivos são a fonte da verdade para a interface Python na revisão fixada do workspace.
