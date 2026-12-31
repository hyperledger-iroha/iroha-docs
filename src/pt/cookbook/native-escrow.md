---
translation_locale: pt
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Escrow nativo de ativos {#native-asset-escrow}

## Resultado {#outcome}

Escolha entre um escrow de mercado e um bloqueio de ativo vinculado a um destino, execute o ciclo de vida tipado atual com Rust ou Python, vincule cada nova tentativa de um bloqueio ao valor restante que você realmente observou e compile a interface de escrow nativo da Kotodama a partir de JavaScript.

## Pré-requisitos {#prerequisites}

- Uma definição de ativo numérico e uma conta que abra o bloqueio ou venda e que possua uma quantidade suficiente.
- Uma conta I105 de chave única e com fundos para cada participante que envia uma etapa. Cada participante paga a taxa de rede das próprias transações.
- O SDK atual para Rust ou Python do commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` do Iroha.
- Para o exemplo do compilador JavaScript, Node.js 24 e um pacote `@iroha/iroha-js` compilado localmente com seu `iroha_js_host` nativo; siga a [configuração de compilação do SDK para JavaScript a partir do código-fonte](/pt/guide/tutorials/javascript.md#build-from-source). Os builds para navegador devem fornecer `compilerUrl` em vez de carregar o host nativo.
- Uma rede local gerada em [Iniciar o Iroha](/pt/get-started/launch-iroha.md) ou outra rede na qual os participantes possuam o ativo. Os proprietários de ativos podem usar o ciclo de vida comum quando a política do ativo permitir. Resolver uma disputa exige a permissão global `CanResolveEscrowDispute`.

O escrow de mercado modela o vendedor, o comprador, o pagamento fora da cadeia e a liberação. Os bloqueios genéricos indicam um destino e, opcionalmente, uma autoridade de liberação distinta; eles aceitam saque parcial, cancelamento e expiração.

## Passos {#steps}

### 1. Concluir um escrow de mercado com Rust {#_1-complete-a-marketplace-escrow-with-rust}

Esta função recebe IDs tipados e clientes reais. Ela abre um escrow de 40 unidades, permite que o comprador aceite e marque o pagamento fora da cadeia e, em seguida, permite que o vendedor libere a custódia. Cada envio indica a autoridade como pagadora da taxa por meio de `FeePaymentIntent`, e `submit` retorna depois que a transação está Applied.

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` deriva um ID de escrow a partir de um nome. A conta de custódia é gerenciada pelo livro-razão. Conceder um token comum de transferência de ativo não permite esvaziar uma custódia ativa fora do ciclo de vida do escrow.

### 2. Criar um bloqueio genérico e fazer um saque parcial com Python {#_2-open-and-partially-draw-a-generic-lock-with-python}

A autoridade de liberação consulta o registro nativo com uma consulta assinada antes de sacar. Passar esse `remaining_amount` exato fornece concorrência otimista: uma solicitação paralela desatualizada é rejeitada em vez de debitar a custódia duas vezes.

Crie o cliente para uma rede exata, como no [tutorial de Python](/pt/guide/tutorials/python.md):

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

A função recebe esse cliente, os IDs de conta dos participantes e os bytes brutos das chaves privadas deles. O SDK deriva o ID do escrow no livro-razão calculando o hash do texto de `escrow_id`.

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

A conta que assina paga a taxa, a menos que você passe um `fee_payment`.

O SDK para Python pode fazer a consulta automaticamente quando `expected_remaining_amount` é omitido, mas passar o valor observado torna visível, no código da aplicação, a precondição econômica assinada.

Para fluxos de bloqueio em Rust, os construtores atuais também exigem o valor observado:

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` recebe três valores; `CancelAssetLock::new` recebe dois. Ambos rejeitam a solicitação quando o bloqueio contém um valor diferente.

### 3. Compilar a interface de escrow em Kotodama a partir do JavaScript {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript não precisa inventar instruções nativas não tipadas. O compilador atual expõe os componentes integrados de escrows do livro-razão da blockchain para Kotodama; a implantação então segue [Construir e implantar um contrato inteligente](./smart-contracts.md). O ponto de entrada `open_offer` é `authorize(Admin)`, então o executor exige que quem o chama tenha `CanUseContractPermission` para o endereço implantado e `permission: "Admin"`.

Salve este código como `native_escrow.ko`:

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

Salve o código a seguir como `compile-native-escrow.mjs` e use-o para compilar esse código-fonte exato no Node.js:

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

Execute-o no ambiente do pacote compilado a partir do código-fonte, descrito nos pré-requisitos:

```bash
node ./compile-native-escrow.mjs
```

## Verificar {#verify}

Para o escrow de mercado, consulte `FindAssetEscrowById` e os ativos mantidos pelos dois participantes após a liberação. O registro deve estar `Released`, indicar o comprador que aceitou e não mostrar custódia restante. Para o bloqueio em Python acima, guarde o ID retornado e repita a consulta assinada:

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

Consulte também o saldo do ativo no destino e confirme que ele aumentou em quatro unidades. Um recibo de transação sem o registro do escrow e sem o estado posterior do destino é uma verificação incompleta.

## Solução de problemas {#troubleshooting}

- `Not permitted` durante a abertura geralmente significa que a autoridade não pode transferir o ativo selecionado para a custódia. A resolução de disputas tem um controle global separado, `CanResolveEscrowDispute`.
- `asset lock remaining amount changed since the drawdown was prepared` (ou `...since the cancellation was prepared`) é um conflito de concorrência otimista. Reconsulte o registro, decida se a outra retirada/cancelamento foi intencional e assine uma nova instrução apenas se o novo estado for aceitável.
- Somente a autoridade de liberação configurada pode sacar de um bloqueio com autoridade de confiança. O destino não pode liberá-lo apenas porque receberá os fundos.
- A liberação de um escrow de mercado só é válida após a aceitação e o estado de pagamento enviado; o cancelamento é limitado aos estados anteriores do ciclo de vida.
- A expiração usa a hora autoritativa do livro-razão. Não trate um timeout local pela hora do sistema como prova de que `ExpireAssetLock` será aceito.
- Uma falha de taxa diz respeito ao participante que envia essa etapa do ciclo de vida. Adicione fundos separadamente ao comprador, ao vendedor ou a quem abre o escrow e à autoridade de liberação.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Modelo de instruções de escrow nativo no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Testes de integração de escrow nativo no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Métodos de escrow do cliente Python no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Exemplo de escrow nativo em Kotodama no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Escrow nativo de ativos](/pt/blockchain/escrow.md)
- [Ativos fungíveis](./fungible-assets.md)
- [Permissões e papéis](./permissions-and-roles.md)
