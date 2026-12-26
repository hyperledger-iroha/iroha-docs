---
translation_locale: uz
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript va TypeScript {#javascript-and-typescript}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

Joriy JavaScript SDK — Iroha manba kodi daraxtidagi `@iroha/iroha-js` paketi. Undan Node.js muhitida reyestr holatini o‘qish, tranzaksiyalarni tuzish va imzolash, yakuniylikni kutish, hodisalar oqimini o‘qish va Kotodama shartnomalarini kompilyatsiya qilish uchun foydalaning. Brauzer ilovalari Torii ma’lumotlarini o‘qish va hamyonni ulash uchun uning modullaridan kichikroq to‘plamini ishlatadi.

## Manba kodidan yig‘ish {#build-from-source}

Paket hozircha ommaviy npm registrida mavjud emas. Uni maqsadli tuguningiz bilan bir xil, qat’iy belgilangan Iroha manba kodi reviziyasidan yig‘ing:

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

Sizga Node.js 24 va `rustup` orqali o‘rnatilgan Rust 1.99.1 kerak. Quyidagi o‘zgaruvchilardan biri bo‘lmasa, nativ yig‘ish to‘xtaydi. `RUSTC_BOOTSTRAP` va barcha `CARGO_PROFILE_*` o‘zgaruvchilarini belgilamang.

Nativ yig‘ish `cargo build -p iroha_js_host` buyrug‘ini o‘rab ishlatadi va SDK ishga tushganda qo‘llanadigan platformaga xos tekshiruv summasini yozib qo‘yadi. Manba kodidan yig‘ish shu tekshirilgan xost modulini `native/` katalogiga joylaydi. `IROHA_JS_NATIVE_DIR` ni faqat alohida yig‘ilgan va tekshiruv summasi tasdiqlangan xost modulini ataylab berayotganda belgilang. Paket faqat ESM formatida; CommonJS muhitidan dinamik `import()` orqali foydalaning.

Yig‘ilgan paketni ilovangizga yo‘li orqali qo‘shing:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Tezkor boshlash {#quickstart}

Misollar [Mahalliy tarmoqni tayyorlash](/uz/guide/tutorials/index.md#prepare-a-local-network) bo‘limidagi muhit o‘zgaruvchilarini o‘qiydi.

### Ulanish {#connect}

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

`chainDiscriminant` — tarmoqning manzil prefiksi: standart holatda 753, Taira tarmog‘ida 369. So‘nggi nuqta HTTPS ishlatsa, `allowInsecure` ni ko‘rsatmang. Usiz mijoz hisobga kirish ma’lumotlarini yoki imzolangan so‘rovlarni oddiy HTTP orqali yuborishni rad etadi.

`generateKeyPair()` yangi ML-DSA-65 kalitini yaratadi. Ed25519 kaliti uchun `{ algorithm: "ed25519" }` ni bering.

### O‘qish {#read}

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

`list` bitta sahifani o‘qiydi va `items`, `nextCursor` hamda `total` ni qaytaradi. `iterate` kursorni o‘zi kuzatib boradi. Miqdorlar o‘nlik sonli satrlar ko‘rinishida keladi; ularni JavaScript sonlariga aylantirmang.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` va `accountPermissions(id)` ham xuddi shunday ishlaydi.

### Yuborish va tasdiqlash {#submit-and-confirm}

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

`feePayment` komissiyani imzolovchi hisob to‘lashini bildiradi. Bo‘sh ro‘yxat — qoralama. `quoteAndSignTransaction` Torii xizmatidan aynan shu foydali yukning aniq komissiyasini so‘raydi, qaytgan cheklovlarni unga joylaydi va imzolaydi. Tarmoq hech qachon imzolangan cheklovlardan ortiq undirmaydi.

`privateKeyAlgorithm` ning standart qiymati Ed25519, shuning uchun kalitingiz algoritmini ko‘rsating. `canonicalAuth` smeta so‘rovini imzolaydi va faqat Ed25519 kalitini qabul qiladi.

`submitTransactionAndWait` tranzaksiya `Applied` holatiga o‘tganda yakunlanadi. Holatni alohida so‘rab turish uchun `submitTransaction`, keyin esa `waitForTransactionStatus(hash)` ni chaqiring.

### Hodisalar oqimini o‘qish {#stream-events}

::: warning
Oqim faqat jonli uzatiladi va o‘tgan hodisalarni qayta yubormaydi. Uni tranzaksiyani yuborishdan oldin oching, qayta ulangandan keyin esa tranzaksiya holatini o‘qing.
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

### Xatolarni qayta ishlash {#handle-errors}

| Xato | Ma’nosi |
| --- | --- |
| `ToriiHttpError` | Torii so‘rovni rad etdi. `status`, `envelopeCode`, `errorMessage` va `rejectCode` ni o‘qing. |
| `ListQueryError`, `FilterSyntaxError` | So‘rov yaroqsiz. SDK uni yubormadi. |
| `TransactionStatusError` | Tranzaksiya `Rejected` yoki `Expired` holatida tugadi. |
| `TransactionTimeoutError` | Natija noma’lum. `hashHex` ni tekshiring; yangi tranzaksiya yubormang. |

## Taira tarmog‘ini faqat o‘qish rejimida sinab ko‘rish {#try-taira-read-only}

Imzolash va Norito tranzaksiya kodini qo‘shishdan oldin Taira tarmog‘ini Node.js 24 ichida o‘rnatilgan `fetch` bilan tekshirib ko‘ring:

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

Uni `taira-readonly.mjs` nomida saqlang, keyin ishga tushiring:

```bash
node taira-readonly.mjs
```

Imzolangan SDK chaqiruvlariga faqat o‘qish uchun mo‘ljallangan shu tekshiruvlar ishlagandan keyingina o‘ting. Ommaviy Taira vaqtincha navbat to‘lgani yoki shlyuz xatosini qaytarishi mumkin, shuning uchun CI muhitida jonli tarmoq testlari faqat ataylab yoqilganda ishlasin.

Foydali ichki yo‘l importlari:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Brauzer ilovalari {#browser-applications}

Faqat brauzerda Connect seansini boshlash uchun avvalo Node muhitiga mo‘ljallangan `ToriiClient` interfeysini import qilish o‘rniga `@iroha/iroha-js/connect-browser` dan foydalaning. O‘qish va hodisalar oqimi uchun `@iroha/iroha-js/torii-browser` ichidagi `ToriiBrowserClient` dan foydalaning.

Hisoblarni yaratish, hisoblarning xom kodini ochish, I105 manzillarini tahlil qilish hamda ochiq kalit yoki ko‘p imzoli kontrollerni qabul qilish uchun tekshirilgan nativ Rust moduli kerak. Brauzer eksportlarida o‘sha ochiq nomlar va TypeScript turlari saqlanadi, ammo hisobni qabul qiladigan har bir kirish nuqtasi kirish ma’lumotlarini o‘qishdan oldin nativ modul mavjud emasligi haqida xato qaytaradi. Manzil tuzilishi to‘g‘ri bo‘lishining o‘zi uni qabul qilish uchun yetarli emas. Hisobga bog‘liq tranzaksiyalarni tuzish, tashqi imzolashni yakunlash, Connect orqali hisobni qabul qilish va joylashtirish uchun tekshirilgan nativ modulga ega Node.js muhitidan foydalaning. Brauzer transporti, artefaktlarni xeshlash va Connect seansini boshlash hisobni qabul qilmaydigan joylarda ishlayveradi.

`javascript/iroha_connect_widget` katalogidagi alohida `@iroha/connect-widget` paketi hamyon tugmasini veb-komponent sifatida qo‘shadi:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

U `iroha-connect-approved` hodisasini (hamyon hisobi `event.detail.accountId` ichida bo‘ladi) va `iroha-connect-disconnected` hodisasini yuboradi. Torii tuguni sahifangiz manbasiga ruxsat berishi kerak: `torii.cors.enabled = true` ni belgilang va manbani `torii.cors.allowed_origins` ro‘yxatiga qo‘shing. To‘liq jarayon uchun [Hamyonni ulash](/uz/cookbook/wallet-connect.md) sahifasiga qarang.

## O‘rnatilgan eskrou {#native-escrow}

JavaScript va TypeScript ilovalari Kotodama shartnomalari orqali savdo maydonchasi eskrousidan foydalanishi mumkin. Eskrou xost chaqiruvlarini `@iroha/iroha-js/kotodama-compiler` bilan kompilyatsiya qiling. Eskrou xost chaqiruvi misoli uchun [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md#javascript-and-typescript-kotodama) sahifasiga qarang.

Shartli eskrou uchun ko‘rsatmalarni bevosita tuzuvchi funksiyalar bor: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` va `buildExpireConditionalEscrowInstruction`. Aktiv qulfini bekor qilish uchun `buildCancelAssetLockInstruction` dan foydalaning.

## Hozirgi qamrov {#current-coverage}

SDK asosan quyidagilarni taqdim etadi:

- Torii HTTP, server yuboradigan hodisalar va WebSocket uchun yordamchi funksiyalar
- Norito tranzaksiya va ko‘rsatma tuzuvchilari
- Kotodama kompilyatsiyasi, jumladan eskrou xost chaqiruvlari uchun o‘rnatilgan funksiyalar
- ML-DSA-65 (standart), Ed25519 va boshqa algoritmlar bilan imzolash hamda kalit yaratish
- sahifalash va qayta urinish yordamchilari
- Connect seansini brauzerda boshlash yordamchilari
- maxfiy Kaigi qo‘ng‘iroqlari; [Kaigi avtorizatsiyasi](/uz/guide/tutorials/kaigi.md) bo‘limiga qarang
- Kagemusha hamyon dalillarini o‘qish: chiqarish, yakuniylik va epoxa yozuvlarini yuklash

## Asosiy repozitoriydagi ma’lumotnomalar {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
