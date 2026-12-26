---
translation_locale: kk
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript және TypeScript {#javascript-and-typescript}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

Қазіргі JavaScript SDK — Iroha бастапқы код ағашындағы `@iroha/iroha-js` пакеті. Оны Node.js ортасында тізілім күйін оқу, транзакцияларды құрастыру және оларға қол қою, түпкіліктілікті күту, оқиғаларды ағынмен алу және Kotodama келісімшарттарын компиляциялау үшін пайдаланыңыз. Браузер қолданбалары Torii-ден деректер оқу және әмиян қосу үшін оның модульдерінің шағын жиынын пайдаланады.

## Бастапқы кодтан құрастыру {#build-from-source}

Бұл пакет қазір жалпыға ашық npm тізбесінде жоқ. Оны нысаналы түйініңізбен бірдей, бекітілген Iroha бастапқы код ревизиясынан құрастырыңыз:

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

Сізге Node.js 24 және `rustup` арқылы орнатылған Rust 1.99.1 қажет. Осы айнымалылардың бірі болмаса, нативті құрастыру тоқтайды. `RUSTC_BOOTSTRAP` айнымалысын және барлық `CARGO_PROFILE_*` айнымалыларын орнатпаңыз.

Нативті құрастыру `cargo build -p iroha_js_host` пәрменін орап орындайды және SDK іске қосылғанда пайдаланылатын, платформаға тән бақылау сомасын жазады. Бастапқы кодтан құрастыру осы тексерілген хост модулін `native/` ішіне салады. `IROHA_JS_NATIVE_DIR` айнымалысын бөлек құрастырылған, бақылау сомасы тексерілген хост модулін әдейі бергенде ғана орнатыңыз. Пакет тек ESM пішімінде; CommonJS кодында динамикалық `import()` пайдаланыңыз.

Құрастырылған пакетті қолданбаңызға жолы арқылы қосыңыз:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Жылдам бастау {#quickstart}

Мысалдар орта айнымалыларын [Жергілікті желіні дайындау](/kk/guide/tutorials/index.md#prepare-a-local-network) бөлімінен оқиды.

### Қосылу {#connect}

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

`chainDiscriminant` — желінің мекенжай префиксі: әдепкі бойынша 753, Taira желісінде 369. Соңғы нүкте HTTPS пайдаланса, `allowInsecure` параметрін қоспаңыз. Онсыз клиент тіркелгі деректерін немесе қол қойылған сұраныстарды шифрланбаған HTTP арқылы жіберуден бас тартады.

`generateKeyPair()` жаңа ML-DSA-65 кілтін жасайды. Ed25519 кілті үшін `{ algorithm: "ed25519" }` мәнін беріңіз.

### Оқу {#read}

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

`list` бір бетті оқып, `items`, `nextCursor` және `total` мәндерін қайтарады. `iterate` курсорды сіздің орныңызға өзі жылжытады. Мөлшерлер — ондық жолдар; оларды JavaScript сандарына түрлендірмеңіз.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` және `accountPermissions(id)` дәл осылай жұмыс істейді.

### Жіберу және растау {#submit-and-confirm}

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

`feePayment` комиссияны қол қоятын аккаунт төлейтінін білдіреді. Бос тізім — нобай ғана. `quoteAndSignTransaction` дәл осы мазмұнның нақты комиссиясын Torii-ден сұрап, қайтарылған шектеулерді мазмұнға енгізеді және қол қояды. Желі қол қойылған шектеулерден артық комиссияны ешқашан алмайды.

`privateKeyAlgorithm` әдепкі бойынша Ed25519 болады, сондықтан өз кілтіңіздің алгоритмін беріңіз. `canonicalAuth` алдын ала есеп сұранысына қол қояды және тек Ed25519 кілтін қабылдайды.

`submitTransactionAndWait` транзакция `Applied` болғанда аяқталады. Мәртебені бөлек сұрап тұру үшін `submitTransaction`, содан кейін `waitForTransactionStatus(hash)` әдісін шақырыңыз.

### Оқиғаларды ағынмен алу {#stream-events}

::: warning
Ағын тек нақты уақытта жұмыс істейді және өткен оқиғаларды қайта жібермейді. Оны транзакцияны жібермес бұрын ашыңыз, ал қайта қосылған соң транзакция мәртебесін оқыңыз.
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

### Қателерді өңдеу {#handle-errors}

| Қате | Мағынасы |
| --- | --- |
| `ToriiHttpError` | Torii сұранысты қабылдамады. `status`, `envelopeCode`, `errorMessage` және `rejectCode` мәндерін оқыңыз. |
| `ListQueryError`, `FilterSyntaxError` | Сұрау жарамсыз. SDK оны жіберген жоқ. |
| `TransactionStatusError` | Транзакция `Rejected` немесе `Expired` мәртебесімен аяқталды. |
| `TransactionTimeoutError` | Нәтиже белгісіз. `hashHex` мәнін тексеріңіз; жаңа транзакция жібермеңіз. |

## Taira желісін тек оқу режимінде сынап көру {#try-taira-read-only}

Қол қою мен Norito транзакция кодын қоспас бұрын Node.js 24 ішіндегі кіріктірілген `fetch` арқылы Taira желісін тексеріп көріңіз:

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

Оны `taira-readonly.mjs` атауымен сақтап, іске қосыңыз:

```bash
node taira-readonly.mjs
```

Қол қойылатын SDK шақыруларына осы тек оқу тексерулері жұмыс істегеннен кейін ғана көшіңіз. Жалпыға ашық Taira желісі уақытша кезек толғанын немесе шлюз қатесін қайтаруы мүмкін, сондықтан CI ішінде нақты желідегі тесттер арнайы қосылғанда ғана орындалатын болсын.

Пайдалы ішкі жол импорттары:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Браузер қолданбалары {#browser-applications}

Connect қосылымын тек браузерде бастау үшін алдымен Node ортасына арналған `ToriiClient` интерфейсін импорттаудың орнына `@iroha/iroha-js/connect-browser` модулін пайдаланыңыз. Деректерді оқу және оқиға ағындары үшін `@iroha/iroha-js/torii-browser` модуліндегі `ToriiBrowserClient` клиентін пайдаланыңыз.

Аккаунттарды құру, бастапқы аккаунт деректерін декодтау, I105 мәндерін талдау және ашық кілтті немесе көп қолтаңбалы контроллерді қабылдау үшін тексерілген нативті Rust байланысы қажет. Браузерге арналған экспорттар дәл сол жалпыға ашық атаулар мен TypeScript түрлерін сақтайды, бірақ аккаунтты қабылдайтын әрбір кіру нүктесі кіріс деректерін оқымай тұрып, нативті модульдің қолжетімсіз екенін білдіретін қате шығарады. Мекенжай құрылымының дұрыс болуы оны қабылдау үшін жеткіліксіз. Аккаунтқа тәуелді транзакцияларды құрастыру, сыртқы қол қоюды аяқтау, Connect арқылы аккаунтты қабылдау және орналастыру үшін тексерілген нативті хосты бар Node.js орындау ортасын пайдаланыңыз. Браузердегі тасымалдау қабаты, артефактілерді хэштеу және Connect сеансын бастау аккаунт қабылданбайтын жағдайларда қолжетімді болып қалады.

`javascript/iroha_connect_widget` ішіндегі бөлек `@iroha/connect-widget` пакеті әмиян батырмасын веб-компонент ретінде қосады:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

Ол `iroha-connect-approved` оқиғасын, онымен бірге `event.detail.accountId` ішіндегі әмиян аккаунтын, сондай-ақ `iroha-connect-disconnected` оқиғасын шығарады. Torii түйіні сіздің бетіңіздің бастапқы доменіне (origin) рұқсат беруі тиіс: `torii.cors.enabled = true` мәнін орнатып, сол доменді `torii.cors.allowed_origins` тізіміне қосыңыз. Толық реті [Әмиянды қосу](/kk/cookbook/wallet-connect.md) бөлімінде берілген.

## Кіріктірілген эскроу {#native-escrow}

JavaScript және TypeScript қолданбалары маркетплейс эскроуын Kotodama келісімшарттары арқылы пайдалана алады. Эскроудың хост шақыруларын `@iroha/iroha-js/kotodama-compiler` арқылы компиляциялаңыз. Эскроудың хост шақыруы мысалын [Активтерге арналған кіріктірілген эскроу](/kk/blockchain/escrow.md#javascript-and-typescript-kotodama) бетінен қараңыз.

Шартты эскроудың тікелей нұсқау құрастырушылары бар: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` және `buildExpireConditionalEscrowInstruction`. Актив құлпының күшін жою үшін `buildCancelAssetLockInstruction` функциясын пайдаланыңыз.

## Ағымдағы қамту {#current-coverage}

SDK негізінен мыналарға арналған:

- Torii HTTP, сервер жіберетін оқиғалар және WebSocket көмекші функциялары
- Norito транзакциялары мен нұсқауларын құрастырғыштар
- эскроу хост шақыруларының кіріктірілген функцияларын қоса, Kotodama кодын компиляциялау
- ML-DSA-65 (әдепкі), Ed25519 және басқа алгоритмдермен қол қою және кілт жасау
- беттеу мен қайталап көруге арналған көмекші функциялар
- Connect сеансын браузерде бастауға арналған көмекші функциялар
- құпия Kaigi қоңыраулары; [Kaigi авторизациясы](/kk/guide/tutorials/kaigi.md) бөлімін қараңыз
- Kagemusha әмиянының дәлелдерін оқу: эмиссия, түпкіліктілік және эпоха жазбаларын жүктеу

## Бастапқы жоба сілтемелері {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
