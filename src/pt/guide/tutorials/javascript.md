---
translation_locale: pt
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript e TypeScript {#javascript-and-typescript}

[Executar a transferência](/pt/guide/tutorials/index.md#run-the-transfer)

O SDK para JavaScript atual é o pacote `@iroha/iroha-js` na árvore de código-fonte do Iroha. Use-o no Node.js para ler o estado do livro-razão, montar e assinar transações, aguardar o resultado definitivo, receber eventos em tempo real e compilar contratos Kotodama. Aplicações de navegador usam um conjunto menor dos módulos dele para ler dados do Torii e conectar uma carteira.

## Compilar a partir do código-fonte {#build-from-source}

O pacote não está disponível atualmente no registro público do npm. Compile-o a partir da mesma revisão fixada do código-fonte do Iroha que o nó de destino:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd javascript/iroha_js
npm ci --ignore-scripts
export IROHA_ROOT="$(cd ../.. && pwd -P)"
(cd "$IROHA_ROOT" && cargo fetch --locked)

CARGO_BUILD_JOBS=1 CARGO_INCREMENTAL=0 CARGO_NET_OFFLINE=true \
CARGO_TARGET_DIR="$IROHA_ROOT/target" \
IROHA_JS_CARGO_LOCKFILE_PATH="$IROHA_ROOT/Cargo.lock" \
IROHA_JS_CARGO_PATH="$(rustup which --toolchain 1.99.1 cargo)" \
RUSTC="$(rustup which --toolchain 1.99.1 rustc)" \
RUSTDOC="$(rustup which --toolchain 1.99.1 rustdoc)" \
npm run build:native

npm run build:dist
```

Você precisa do Node.js 24 e do Rust 1.99.1 instalado por meio de `rustup`. A compilação nativa é interrompida se uma destas variáveis estiver ausente. Deixe `RUSTC_BOOTSTRAP` e todas as variáveis `CARGO_PROFILE_*` sem definir.

A compilação nativa encapsula `cargo build -p iroha_js_host` e registra a soma de verificação específica da plataforma usada na inicialização do SDK. A compilação a partir do código-fonte coloca esse host verificado em `native/`. Defina `IROHA_JS_NATIVE_DIR` somente quando fornecer intencionalmente um host compilado separadamente e com a soma de verificação conferida. O pacote é somente ESM; em CommonJS, use `import()` dinâmico.

Adicione o pacote compilado à sua aplicação pelo caminho:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Início rápido {#quickstart}

Os exemplos leem as variáveis de ambiente de [Preparar uma rede local](/pt/guide/tutorials/index.md#prepare-a-local-network).

### Conectar {#connect}

```js
import {
  AccountAddress,
  LocalSigningContext,
  NetworkId,
  ToriiClient,
  buildTransferAssetInstruction,
  field,
  loadKeyPair,
  quoteAndSignTransaction,
} from "@iroha/iroha-js";

const networkId = NetworkId.parse(process.env.IROHA_NETWORK_ID);
const chainDiscriminant = 753;

const keys = loadKeyPair(Buffer.from(process.env.IROHA_PRIVATE_KEY_HEX, "hex"), {
  algorithm: "ed25519",
});
const accountId = AccountAddress.fromAccount({
  publicKey: keys.publicKey,
  algorithm: keys.algorithm,
}).toI105(chainDiscriminant);

const torii = new ToriiClient(process.env.IROHA_TORII_URL, {
  localSigningContext: new LocalSigningContext(networkId, chainDiscriminant),
  allowInsecure: true, // Only for http:// on your own machine.
});
```

`chainDiscriminant` é o prefixo de endereço da rede: 753 por padrão e 369 na Taira. Omita `allowInsecure` quando o endpoint usar HTTPS. Sem essa opção, o cliente se recusa a enviar credenciais ou requisições assinadas por HTTP simples.

`generateKeyPair()` cria uma nova chave ML-DSA-65. Passe `{ algorithm: "ed25519" }` para obter uma chave Ed25519.

### Ler {#read}

```js
const { status } = await torii.getStatusSnapshot();
console.log(status.peers, status.queue_size);

for await (const balance of torii.accountAssets(accountId).iterate({ limit: 100 })) {
  console.log(balance.asset, balance.quantity);
}

const xor = await torii.accountAssets(accountId).list({
  filter: field("asset").eq(process.env.IROHA_ASSET_DEFINITION),
  limit: 10,
});
console.log(xor.items[0]?.quantity);
```

`list` lê uma página e retorna `items`, `nextCursor` e `total`. `iterate` segue o cursor para você. As quantidades são strings decimais; não as converta em números JavaScript.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` e `accountPermissions(id)` funcionam da mesma forma.

### Enviar e confirmar {#submit-and-confirm}

```js
const definition = process.env.IROHA_ASSET_DEFINITION;

const signed = await quoteAndSignTransaction(
  torii,
  {
    networkId,
    authority: accountId,
    instructions: [
      buildTransferAssetInstruction({
        sourceAssetHoldingId: `${definition}#${accountId}`,
        quantity: "1",
        destinationAccountId: process.env.IROHA_RECIPIENT,
      }),
    ],
    feePayment: { payer: "authority", chargeLimits: [] },
    privateKey: keys.privateKey,
    privateKeyAlgorithm: keys.algorithm,
  },
  { canonicalAuth: { accountId, privateKey: keys.privateKey } },
);
const hash = signed.hash.toString("hex");
console.log("Submitting", hash);

const result = await torii.submitTransactionAndWait(signed.signedTransaction, {
  timeoutMs: 60_000,
});
console.log(result.status.kind, result.status.block_height);
```

`feePayment` indica que a conta que assina paga a taxa. A lista vazia é um rascunho. `quoteAndSignTransaction` pede ao Torii a taxa exata desta carga útil, coloca nela os limites retornados e assina. A rede nunca cobra mais do que os limites assinados.

O valor padrão de `privateKeyAlgorithm` é Ed25519; portanto, passe o algoritmo da sua chave. `canonicalAuth` assina a requisição de cotação e aceita somente uma chave Ed25519.

`submitTransactionAndWait` é resolvida quando a transação está `Applied`. Para consultar o status separadamente, chame `submitTransaction` e depois `waitForTransactionStatus(hash)`.

### Receber eventos em tempo real {#stream-events}

::: warning
O stream é apenas em tempo real e não reproduz eventos passados. Abra-o antes de enviar e leia o status da transação após uma reconexão.
:::

```js
const signal = AbortSignal.timeout(60_000);
const filter = field("tx_hash")
  .eq(hash)
  .and(field("tx_status").in(["Approved", "Rejected"]));

for await (const event of torii.streamEvents({ filter, signal })) {
  if (event.event === "stream_error") throw new Error("event stream ended");
  console.log(event.data.status, event.data.rejection_code);
  break;
}
```

### Tratar erros {#handle-errors}

| Erro | Significado |
| --- | --- |
| `ToriiHttpError` | O Torii rejeitou a requisição. Leia `status`, `envelopeCode`, `errorMessage` e `rejectCode`. |
| `ListQueryError`, `FilterSyntaxError` | A consulta é inválida. O SDK não a enviou. |
| `TransactionStatusError` | A transação terminou como `Rejected` ou `Expired`. |
| `TransactionTimeoutError` | O resultado é desconhecido. Verifique `hashHex`; não envie uma nova transação. |

## Experimentar a Taira em modo somente leitura {#try-taira-read-only}

Use o `fetch` incorporado do Node.js 24 para sondar a Taira antes de adicionar código de assinatura e de transações Norito:

```js
const root = "https://taira.sora.org";

const status = await fetch(`${root}/status`, {
  headers: { Accept: "application/json" },
}).then((res) => res.json());
console.log({
  blocks: status.blocks,
  queueSize: status.queue_size,
  peers: status.peers,
});

const domains = await fetch(`${root}/v1/domains?limit=5`).then((res) =>
  res.json(),
);
console.log(domains.items.map((domain) => domain.id));

const assets = await fetch(`${root}/v1/assets/definitions?limit=5`).then((res) =>
  res.json(),
);
for (const asset of assets.items) {
  console.log(asset.id, asset.name, asset.mintable);
}
```

Salve-o como `taira-readonly.mjs` e, em seguida, execute-o:

```bash
node taira-readonly.mjs
```

Passe para chamadas assinadas do SDK somente depois que essas verificações somente leitura funcionarem. A Taira pública pode retornar temporariamente uma fila saturada ou um erro de gateway; portanto, mantenha opcionais na CI os testes em redes ativas.

Importações úteis de subcaminhos:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Aplicações de navegador {#browser-applications}

Para inicializar o Connect somente no navegador, use `@iroha/iroha-js/connect-browser` em vez de importar a interface `ToriiClient`, voltada primeiro para Node. Para leituras e streams de eventos, use `ToriiBrowserClient` de `@iroha/iroha-js/torii-browser`.

A construção de contas, a decodificação de contas brutas, a análise de I105 e a admissão de controladores de chave pública ou de multiassinatura exigem o binding nativo em Rust verificado. As exportações para navegador mantêm os mesmos nomes públicos e tipos de TypeScript, mas todo ponto de entrada de admissão de contas lança um erro de componente nativo indisponível antes de ler a entrada. Um endereço estruturalmente bem formado não é suficiente para a admissão. Use um ambiente de execução Node.js com o host nativo verificado para a construção de transações que dependem de contas, a finalização da assinatura externa, a admissão de contas no Connect e a implantação. O transporte no navegador, o cálculo de hash de artefatos e a inicialização do Connect continuam disponíveis quando não admitem uma conta.

O pacote separado `@iroha/connect-widget`, em `javascript/iroha_connect_widget`, adiciona um botão de carteira como um componente web:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Ele dispara `iroha-connect-approved`, com a conta da carteira em `event.detail.accountId`, e `iroha-connect-disconnected`. O nó Torii deve permitir a origem da sua página: defina `torii.cors.enabled = true` e adicione a origem a `torii.cors.allowed_origins`. Consulte [Conectar uma carteira](/pt/cookbook/wallet-connect.md) para ver o fluxo completo.

## Escrow nativo {#native-escrow}

Aplicações JavaScript e TypeScript podem usar o escrow de mercado por meio de contratos Kotodama. Compile as chamadas de host de escrow com `@iroha/iroha-js/kotodama-compiler`. Consulte [Escrow nativo de ativos](/pt/blockchain/escrow.md#javascript-and-typescript-kotodama) para ver o exemplo de chamada de host de escrow.

O escrow condicional tem construtores de instruções diretos: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` e `buildExpireConditionalEscrowInstruction`. Use `buildCancelAssetLockInstruction` para cancelar um bloqueio de ativo.

## Cobertura atual {#current-coverage}

O SDK se concentra em:

- utilitários do Torii para HTTP, eventos enviados pelo servidor e WebSocket
- construtores de transações e de instruções Norito
- compilação de Kotodama, incluindo as funções incorporadas de chamada ao host para escrow
- assinatura e geração de chaves com ML-DSA-65 (o padrão), Ed25519 e outros algoritmos
- utilitários de paginação e de novas tentativas
- utilitários de inicialização do Connect no navegador
- chamadas privadas do Kaigi; consulte [Autorização do Kaigi](/pt/guide/tutorials/kaigi.md)
- leituras de evidências da carteira Kagemusha: carregamento de registros de emissão, finalidade e época

## Referências do repositório upstream {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
