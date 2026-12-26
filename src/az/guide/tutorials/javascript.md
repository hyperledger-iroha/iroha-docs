---
translation_locale: az
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript və TypeScript {#javascript-and-typescript}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

Cari JavaScript SDK-sı Iroha mənbə kodundakı `@iroha/iroha-js` paketidir. Ondan Node.js mühitində reyestrin vəziyyətini oxumaq, tranzaksiyaları qurmaq və imzalamaq, yekunluğu gözləmək, hadisələri axınla oxumaq və Kotodama müqavilələrini kompilyasiya etmək üçün istifadə edin. Brauzer tətbiqləri Torii-dən oxumaq və pulqabını qoşmaq üçün onun modullarının daha kiçik dəstindən istifadə edir.

## Mənbə kodundan yığma {#build-from-source}

Paket hazırda ictimai npm reyestrində mövcud deyil. Onu hədəf qovşağınızla eyni, bərkidilmiş Iroha mənbə reviziyasından yığın:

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

Sizə Node.js 24 və `rustup` ilə quraşdırılmış Rust 1.99.1 lazımdır. Bu dəyişənlərdən biri çatışmırsa, nativ yığma dayanır. `RUSTC_BOOTSTRAP` və bütün `CARGO_PROFILE_*` dəyişənlərini təyin etməyin.

Nativ yığma `cargo build -p iroha_js_host` əmrini icra edir və SDK işə düşərkən istifadə olunan, platformaya xas yoxlama cəmini qeyd edir. Mənbədən yığma həmin yoxlanmış nativ modulu `native/` qovluğuna yerləşdirir. `IROHA_JS_NATIVE_DIR` dəyişənini yalnız ayrıca yığılmış və yoxlama cəmi təsdiqlənmiş modulu qəsdən təqdim edəndə təyin edin. Paket yalnız ESM formatındadır; CommonJS-dən dinamik `import()` istifadə edin.

Yığılmış paketi tətbiqinizə fayl yolu ilə əlavə edin:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## Sürətli başlanğıc {#quickstart}

Nümunələr mühit dəyişənlərini [Lokal şəbəkənin hazırlanması](/az/guide/tutorials/index.md#prepare-a-local-network) bölməsindən oxuyur.

### Qoşulma {#connect}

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

`chainDiscriminant` şəbəkənin ünvan prefiksidir: standart olaraq 753, Taira şəbəkəsində isə 369. Son nöqtə HTTPS ilə işləyirsə, `allowInsecure` seçimini yazmayın. Bu seçim olmadan müştəri giriş məlumatlarını və ya imzalanmış sorğuları şifrələnməmiş HTTP ilə göndərməkdən imtina edir.

`generateKeyPair()` yeni ML-DSA-65 açarı yaradır. Ed25519 açarı üçün `{ algorithm: "ed25519" }` ötürün.

### Oxuma {#read}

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

`list` bir səhifə oxuyur və `items`, `nextCursor` və `total` qaytarır. `iterate` kursoru sizin üçün izləyir. Miqdarlar onluq sətirlərdir; onları JavaScript ədədlərinə çevirməyin.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` və `accountPermissions(id)` eyni şəkildə işləyir.

### Göndərmə və nəticənin yoxlanması {#submit-and-confirm}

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

`feePayment` komissiyanın imzalayan hesab tərəfindən ödənildiyini bildirir. Boş siyahı qaralamadır. `quoteAndSignTransaction` Torii-dən bu məzmun üçün dəqiq komissiyanı soruşur, qaytarılan limitləri məzmuna yazır və imzalayır. Şəbəkə heç vaxt imzalanmış limitlərdən artıq tutmur.

`privateKeyAlgorithm` seçiminin standart dəyəri Ed25519-dur, ona görə də öz açarınızın alqoritmini ötürün. `canonicalAuth` komissiya təxmini sorğusunu imzalayır və yalnız Ed25519 açarını qəbul edir.

`submitTransactionAndWait` tranzaksiya `Applied` olanda tamamlanır. Statusu ayrıca yoxlamaq üçün `submitTransaction`, sonra isə `waitForTransactionStatus(hash)` çağırın.

### Hadisələrin axınla oxunması {#stream-events}

::: warning
Axın yalnız canlıdır və keçmiş hadisələri təkrar göndərmir. Onu tranzaksiyanı göndərməzdən əvvəl açın, yenidən qoşulduqdan sonra isə tranzaksiyanın statusunu oxuyun.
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

### Xətaların emalı {#handle-errors}

| Xəta | Mənası |
| --- | --- |
| `ToriiHttpError` | Torii sorğunu rədd edib. `status`, `envelopeCode`, `errorMessage` və `rejectCode` dəyərlərini oxuyun. |
| `ListQueryError`, `FilterSyntaxError` | Sorğu yanlışdır. SDK onu göndərməyib. |
| `TransactionStatusError` | Tranzaksiya `Rejected` və ya `Expired` ilə bitib. |
| `TransactionTimeoutError` | Nəticə məlum deyil. `hashHex` dəyərini yoxlayın; yeni tranzaksiya göndərməyin. |

## Taira-nı yalnız oxuma rejimində sınayın {#try-taira-read-only}

İmzalama və Norito tranzaksiya kodu əlavə etməzdən əvvəl Taira-nı yoxlamaq üçün Node.js 24-dəki daxili `fetch` funksiyasından istifadə edin:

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

Onu `taira-readonly.mjs` adı ilə saxlayın, sonra icra edin:

```bash
node taira-readonly.mjs
```

İmzalanmış SDK çağırışlarına yalnız bu yalnız oxuyan yoxlamalar işlədikdən sonra keçin. İctimai Taira müvəqqəti olaraq növbənin dolması və ya şlüz xətası qaytara bilər, ona görə də canlı şəbəkə testlərini CI-də standart olaraq söndürülmüş saxlayın.

Faydalı alt modul idxalları:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## Brauzer tətbiqləri {#browser-applications}

Yalnız brauzerdə Connect-in ilkin qurulması üçün Node mühitinə yönəlmiş `ToriiClient` interfeysini idxal etmək əvəzinə `@iroha/iroha-js/connect-browser` modulundan istifadə edin. Oxunuşlar və hadisə axınları üçün `@iroha/iroha-js/torii-browser` modulundakı `ToriiBrowserClient` sinfindən istifadə edin.

Hesabın qurulması, xam hesab verilənlərinin dekodlaşdırılması, I105 təhlili, açıq açarın və ya çoximzalı kontrollerin qəbulu yoxlanmış nativ Rust modulunu tələb edir. Brauzer ixracları eyni ictimai adları və TypeScript tiplərini saxlayır, lakin hesab qəbul edən hər giriş nöqtəsi giriş verilənlərini oxumazdan əvvəl nativ modulun əlçatan olmadığını bildirən xəta verir. Ünvanın quruluşca düzgün olması qəbul üçün kifayət deyil. Hesabdan asılı tranzaksiyaların qurulması, xarici imzalamanın yekunlaşdırılması, Connect hesabının qəbulu və yerləşdirmə üçün yoxlanmış nativ hostu olan Node.js icra mühitindən istifadə edin. Brauzer nəqliyyatı, artefaktların heşlənməsi və Connect-in ilkin qurulması hesab qəbulu tələb etmədikləri yerdə əlçatan qalır.

`javascript/iroha_connect_widget` qovluğundakı ayrıca `@iroha/connect-widget` paketi pulqabı düyməsini veb komponent kimi əlavə edir:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

O, pulqabının hesabı `event.detail.accountId` sahəsində olmaqla `iroha-connect-approved` hadisəsini, həmçinin `iroha-connect-disconnected` hadisəsini yaradır. Torii qovşağı səhifənizin mənbəyinə (origin) icazə verməlidir: `torii.cors.enabled = true` təyin edin və həmin mənbəyi `torii.cors.allowed_origins` siyahısına əlavə edin. Tam axın üçün [Pulqabının qoşulması](/az/cookbook/wallet-connect.md) səhifəsinə baxın.

## Daxili eskrou {#native-escrow}

JavaScript və TypeScript tətbiqləri ticarət meydançası eskrousundan Kotodama müqavilələri vasitəsilə istifadə edə bilər. Eskrou host çağırışlarını `@iroha/iroha-js/kotodama-compiler` ilə kompilyasiya edin. Eskrou host çağırışının nümunəsi üçün [Daxili aktiv eskrousu](/az/blockchain/escrow.md#javascript-and-typescript-kotodama) səhifəsinə baxın.

Şərti eskrou üçün birbaşa təlimat qurucuları var: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` və `buildExpireConditionalEscrowInstruction`. Aktiv kilidini ləğv etmək üçün `buildCancelAssetLockInstruction` funksiyasından istifadə edin.

## Cari imkanlar {#current-coverage}

SDK-nın əsas imkanları:

- Torii HTTP, serverin göndərdiyi hadisələr və WebSocket köməkçiləri
- Norito tranzaksiya və təlimat qurucuları
- eskrou host çağırışlarının daxili funksiyaları da daxil olmaqla Kotodama kompilyasiyası
- ML-DSA-65 (standart), Ed25519 və digər alqoritmlərlə imzalama və açar yaradılması
- səhifələmə və təkrar cəhd köməkçiləri
- brauzerdə Connect-in ilkin qurulması üçün köməkçilər
- məxfi Kaigi zəngləri; [Kaigi avtorizasiyası](/az/guide/tutorials/kaigi.md) səhifəsinə baxın
- Kagemusha pulqabı dəlillərinin oxunması: vəsait yüklənməsinin verilməsi, yekunluğu və epoxası üzrə qeydlər

## Əsas repozitoriyaya istinadlar {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
