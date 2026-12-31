---
translation_locale: pt
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Ativos do mundo real {#real-world-assets}

Os ativos do mundo real (RWAs) modelam ativos fora da cadeia cuja propriedade ou cujo controle é acompanhado na cadeia. No Iroha, um RWA é um lote registrado no livro-razão com um identificador gerado, uma conta proprietária, uma quantidade, metadados de negócio, proveniência e controles opcionais do ciclo de vida.

::: warning

O executor padrão rejeita todas as instruções de RWA, inclusive no bloco gênesis. Em uma rede que o usa, você pode ler dados de RWA, mas as consultas não retornam nada, porque ninguém pode registrar um lote. Para usar RWAs, uma rede deve instalar um [executor](/pt/blockchain/permissions.md#runtime-validators) que admita `RwaInstructionBox`. O restante desta página descreve o que as instruções fazem em uma rede desse tipo.

:::

Para representar um ativo fora da cadeia em uma rede com o executor padrão, use um [ativo numérico](/pt/blockchain/assets.md) para uma quantidade divisível, um [NFT](/pt/blockchain/nfts.md) para um item único ou um [título de dívida](/pt/blockchain/financial-instruments.md#bonds) para dívida.

Os RWAs são diferentes dos saldos de ativos numéricos:

- um ativo numérico é um saldo fungível mantido por uma conta
- um NFT é um registro único na cadeia com um só proprietário
- um RWA é um lote que pode conter metadados de negócio, quantidade, retenções, congelamentos, estado de resgate, proveniência e política de controladores

Use RWAs quando o livro-razão precisar representar um lote específico fora da cadeia em vez de apenas um saldo fungível.

## Lote de RWA {#rwa-lot}

Um lote de RWA contém:

- `id`: o identificador de RWA canônico gerado, exibido como `<hash>$<domain>`
- `owned_by`: a conta que é a proprietária atual do lote
- `quantity`: a quantidade em circulação representada pelo lote
- `spec`: a especificação da quantidade, como a escala decimal
- `primary_reference`: a principal referência fora da cadeia: recibo, certificado, fatura ou registro
- `status`: um texto opcional de status de negócio
- `metadata`: campos JSON compactos usados para contexto de negócio e indexação
- `parents`: os lotes de origem usados para derivar este lote
- `controls`: contas controladoras, papéis controladores e operações de controlador habilitadas
- `is_frozen` e `held_quantity`: o estado do ciclo de vida imposto pelo ambiente de execução

Mantenha compacta a carga útil na cadeia. Armazene documentos jurídicos grandes, relatórios de inspeção e pacotes de auditoria fora da WSV e depois coloque um digest, um URI, um caminho do SoraFS ou uma referência de manifesto nos metadados do RWA.

## Identificadores {#identifiers}

`RegisterRwa` não aceita um `id` escolhido pelo chamador nem um campo `owner`. A autoridade da transação se torna a conta `owned_by` inicial, e o ambiente de execução gera o `RwaId` no domínio de destino.

A forma textual de um ID de RWA é:

```text
<generated-hash>$<domain>
```

Por exemplo:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

As aplicações devem armazenar seu identificador de negócio em `primary_reference` ou `metadata` e depois descobrir o `RwaId` gerado a partir de `RwaEvent::Created`, `FindRwas`, `/v1/rwas` ou do conjunto de rotas do explorador, após a confirmação da transação.

## Ciclo de vida {#lifecycle}

Os fluxos de trabalho comuns de RWA incluem:

| Operação | Comportamento |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Cria em um domínio um lote com ID gerado; a autoridade da transação se torna `owned_by`. |
| `TransferRwa` | Move uma quantidade para outra conta. Uma transferência total pode alterar `owned_by`. Uma transferência parcial cria um lote derivado separado com um ID gerado. |
| `HoldRwa` | Reserva uma quantidade. Exige um controlador configurado e `hold_enabled`. |
| `ReleaseRwa` | Remove a retenção de uma quantidade. Exige um controlador configurado e `hold_enabled`. |
| `FreezeRwa` | Bloqueia as operações comuns do proprietário. Exige um controlador configurado e `freeze_enabled`. |
| `UnfreezeRwa` | Reabilita as operações comuns do proprietário. Exige um controlador configurado e `freeze_enabled`. |
| `RedeemRwa` | Subtrai permanentemente uma quantidade da circulação. O proprietário ou um controlador pode enviá-la quando `redeem_enabled` é verdadeiro. |
| `MergeRwas` | Combina quantidades de lotes de origem com o mesmo domínio e a mesma especificação em um lote derivado gerado. O lote derivado não tem controles. |
| `ForceTransferRwa` | Move uma quantidade por um fluxo de controlador. Exige um controlador configurado e `force_transfer_enabled`. |
| `SetRwaControls` | Substitui a política de controle do lote. Exige o proprietário ou um controlador. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Atualiza os metadados do lote. Exige o proprietário ou um controlador; lotes congelados exigem um controlador. |

A quantidade retida não pode ser transferida, mesclada, resgatada nem transferida à força. Enquanto um lote está congelado, somente um controlador pode transferi-lo, mesclá-lo ou resgatá-lo.

Não existe uma instrução `UnregisterRwa`. Desative um lote fora da cadeia com `RedeemRwa` quando a quantidade representada for entregue, consumida, liquidada ou retirada de circulação de outra forma.

## Metadados e controles {#metadata-and-controls}

Use metadados para fatos compactos que ajudem as aplicações a identificar e verificar o lote:

- classe do ativo, emissor, custodiante ou referência de registro
- identificadores de armazém, cofre, ISIN, fatura ou certificado
- hashes de conteúdo de atestações e documentos jurídicos
- caminhos do SoraFS ou referências de manifesto para pacotes de evidências maiores
- marcações de vencimento, jurisdição ou conformidade usadas por serviços fora da cadeia

`RwaControlPolicy` tem estes campos:

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

As contas e os papéis controladores só podem executar as operações habilitadas pelos sinalizadores booleanos correspondentes. A política não tem uma lista de transferências permitidas.

## Consultas, eventos e APIs {#queries-events-and-apis}

Use [`FindRwas`](/pt/reference/queries.md#assets-nfts-and-rwas) para listar os lotes de RWA registrados. As aplicações que precisam de atualizações em tempo real podem se inscrever nos [eventos de dados `Rwa`](/pt/blockchain/filters.md#data-event-filters) de criação, mudança de proprietário, divisão, mesclagem, resgate, congelamento, descongelamento, retenção, liberação, transferência forçada, mudança de controles e metadados.

O Torii expõe rotas do estado da cadeia, como `/v1/rwas` e `/v1/rwas/query`, além de rotas do explorador, como `/v1/explorer/rwas` e `/v1/explorer/rwas/{rwa_id}`, quando essa família de rotas está habilitada. Os clientes gerados devem preferir o documento ativo [`/openapi.json`](/pt/reference/torii-endpoints.md#common-endpoints) para obter o formato exato das respostas expostas por um nó.

### Experimentar na Taira {#try-it-on-taira}

Verifique se a Taira pública tem lotes de RWA registrados no momento:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Liste as rotas de RWA expostas pelo documento OpenAPI ativo da Taira:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Uma saída com `items` vazio é esperada quando a rede não tem lotes. Registro, transferência, retenção, congelamento e resgate são transações assinadas.

## Experimentar {#try-it}

Os exemplos abaixo usam os componentes do SDK para Python de [Configuração compartilhada](/pt/guide/tutorials/python.md#shared-setup). Substitua os IDs de conta, as chaves privadas e os IDs de lote gerados por valores da sua própria rede antes de enviar uma transação. Os exemplos que alteram o livro-razão só funcionam em uma rede cujo executor admita instruções de RWA.

Eles compartilham duas funções auxiliares. `NETWORK_ID` e `CHAIN_DISCRIMINANT` identificam a sua rede, e `authority_fee_payment` faz com que a conta que assina pague a taxa:

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### Descobrir as rotas da API de RWA {#discover-rwa-api-routes}

Este exemplo somente leitura pergunta a um nó do Torii em execução quais rotas de RWA voltadas a aplicações estão habilitadas:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

Se a lista estiver vazia, o nó ainda pode aceitar instruções e consultas de RWA por outras APIs do Torii, mas não está expondo a família opcional de rotas JSON.

### Registrar um recibo de depósito em armazém {#register-a-warehouse-receipt}

Use um rascunho quando uma ação de negócio deve se tornar uma única transação assinada. O número do recibo comercial vai em `primary_reference`; o ID do livro-razão é gerado após a confirmação da transação.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

Depois que a transação for confirmada, liste os lotes que pertencem à conta para encontrar o ID do RWA gerado:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Os nós que habilitam as rotas do explorador também podem retornar a referência comercial:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Verificar a inspeção e dividir as comissões {#verify-an-inspection-and-split-fees}

Use um recibo novo e um nó com o explorador habilitado. Em uma única transação, Alice paga duas unidades de `ROSE_ASSET` ao criador e uma ao intermediário e transfere as 100 unidades do lote para Bob. Reserve fundos separados para as taxas da rede.

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

O exemplo simula o inspetor. Para uma entrega real, guarde o relatório e a declaração assinada fora da cadeia e obtenha a chave pública do inspetor por um canal independente. O cliente verifica a assinatura. O livro-razão registra o resumo criptográfico.

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

Após `Applied`, confira o proprietário, o resumo e os dois créditos da transação. Se o tempo expirar, consulte o hash exibido antes de tentar novamente.

### Transferir com uma retenção temporária {#transfer-with-a-temporary-hold}

Use o ID de RWA gerado que a cadeia retornou. Este exemplo pressupõe que `alice` é a proprietária e também está configurada como controladora com `hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

Envie `ReleaseRwa` depois que o processo fora da cadeia for bem-sucedido:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Adicionar controles e metadados de auditoria {#add-controls-and-audit-metadata}

Os controles e os metadados são separados. Use controles para a política de controladores e metadados para os fatos que as aplicações ou os auditores precisam exibir:

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### Resgatar ou desativar uma quantidade {#redeem-or-retire-quantity}

Envie `RedeemRwa` depois que o ativo fora da cadeia representado for entregue, consumido, desativado ou retirado de circulação de outra forma. Isso subtrai permanentemente do lote a quantidade enviada. O lote deve ter `redeem_enabled`. O signatário deve ser o proprietário ou um controlador.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Congelar durante uma análise de conformidade {#freeze-during-compliance-review}

Envie `FreezeRwa` quando uma análise fora da cadeia precisar bloquear as operações comuns do proprietário. O signatário deve ser um controlador. O lote deve ter `freeze_enabled`.

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

Envie `UnfreezeRwa` depois que a análise for aprovada:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### Fatura a receber {#invoice-receivable}

Represente uma fatura como um lote de RWA armazenando o número da fatura em `primary_reference` e nos metadados. Após o registro, use o ID gerado para a transferência e o resgate.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

Quando o recebível for financiado ou pago, use o ID gerado do lote da fatura:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Resgate o valor representado após a liquidação fora da cadeia:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Cancelamento de créditos de carbono {#carbon-credit-retirement}

Envie `RedeemRwa` para retirar de circulação os créditos de carbono reivindicados. Armazene nos metadados o certificado fora da cadeia ou a prova do registro:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### Mesclar dois lotes {#merge-two-lots}

Mescle lotes quando duas posições fora da cadeia forem consolidadas. Os lotes de origem devem estar no mesmo domínio e usar a mesma especificação de quantidade. O ambiente de execução gera o ID do lote derivado.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

Para ver o exemplo completo de transação em Python, consulte [Ativos do mundo real](/pt/guide/tutorials/python.md#real-world-assets).

## Documentação relacionada {#related-docs}

- [Ativos](/pt/blockchain/assets.md)
- [Metadados](/pt/blockchain/metadata.md)
- [Instruções Especiais do Iroha](/pt/blockchain/instructions.md)
- [Consultas](/pt/reference/queries.md#assets-nfts-and-rwas)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md#app-and-sora-route-families)
