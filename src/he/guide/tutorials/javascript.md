---
translation_locale: he
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# JavaScript ו-TypeScript {#javascript-and-typescript}

[ביצוע ההעברה](/he/guide/tutorials/index.md#run-the-transfer)

ה-SDK הנוכחי של JavaScript הוא החבילה `@iroha/iroha-js` שבעץ המקור של Iroha. השתמשו בו מתוך Node.js כדי לקרוא את מצב ספר החשבונות, לבנות עסקאות ולחתום עליהן, להמתין לסופיות, להזרים אירועים ולהדר חוזי Kotodama. יישומי דפדפן משתמשים בקבוצה קטנה יותר של המודולים שלו כדי לקרוא מ-Torii ולחבר ארנק.

## בנייה מקוד המקור {#build-from-source}

החבילה אינה זמינה כרגע במרשם npm הציבורי. בנו אותה מאותה גרסת קוד קבועה של Iroha כמו הצומת שאתם פונים אליו:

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

תזדקקו ל-Node.js 24 ול-Rust 1.99.1 שהותקן באמצעות `rustup`. בניית ה-native נעצרת אם אחד מהמשתנים האלה חסר. אל תגדירו את `RUSTC_BOOTSTRAP` ואף אחד ממשתני `CARGO_PROFILE_*`.

בניית ה-native עוטפת את `cargo build -p iroha_js_host` ורושמת את סכום הביקורת הייעודי לפלטפורמה שה-SDK בודק בהפעלה. הבנייה מקוד המקור מציבה את המודול המאומת הזה ב-`native/`. הגדירו את `IROHA_JS_NATIVE_DIR` רק כשאתם מספקים בכוונה מודול שנבנה בנפרד וסכום הביקורת שלו אומת. החבילה היא ESM בלבד; מתוך CommonJS השתמשו ב-`import()` דינמי.

הוסיפו את החבילה שנבנתה ליישום שלכם לפי נתיב הקובץ:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## התחלה מהירה {#quickstart}

הדוגמאות קוראות את משתני הסביבה מתוך [הכנת רשת מקומית](/he/guide/tutorials/index.md#prepare-a-local-network).

### התחברות {#connect}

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

`chainDiscriminant` הוא קידומת הכתובת של הרשת: 753 כברירת מחדל ו-369 ב-Taira. השמיטו את `allowInsecure` כשנקודת הקצה משתמשת ב-HTTPS. בלעדיו הלקוח מסרב לשלוח פרטי אימות או בקשות חתומות ב-HTTP גלוי.

`generateKeyPair()` יוצר מפתח ML-DSA-65 חדש. העבירו `{ algorithm: "ed25519" }` כדי לקבל מפתח Ed25519.

### קריאה {#read}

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

`list` קורא עמוד אחד ומחזיר `items`, `nextCursor` ו-`total`. `iterate` עוקב אחרי הסמן בשבילכם. כמויות הן מחרוזות עשרוניות; אל תמירו אותן למספרים של JavaScript.

`domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `subscriptions`, `contractEvents`, `assetHolders(id)`, `accountTransactions(id)` ו-`accountPermissions(id)` פועלים באותה דרך.

### שליחה ואישור {#submit-and-confirm}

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

`feePayment` קובע שהחשבון החותם משלם את העמלה. הרשימה הריקה היא טיוטה. `quoteAndSignTransaction` מבקש מ-Torii את העמלה המדויקת של המטען הזה, מכניס לתוכו את המגבלות שהתקבלו וחותם. הרשת לעולם אינה גובה יותר מן המגבלות החתומות.

ברירת המחדל של `privateKeyAlgorithm` היא Ed25519, ולכן העבירו את האלגוריתם של המפתח שלכם. `canonicalAuth` חותם על בקשת האומדן ומקבל מפתח Ed25519 בלבד.

`submitTransactionAndWait` מסתיים בהצלחה כשהעסקה מגיעה למצב `Applied`. כדי לבדוק בנפרד, קראו ל-`submitTransaction` ואחר כך ל-`waitForTransactionStatus(hash)`.

### הזרמת אירועים {#stream-events}

::: warning
הזרם פועל בזמן אמת בלבד ואינו שולח שוב אירועים קודמים. פתחו אותו לפני השליחה, וקראו את סטטוס העסקה אחרי התחברות מחדש.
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

### טיפול בשגיאות {#handle-errors}

| שגיאה | משמעות |
| --- | --- |
| `ToriiHttpError` | Torii דחה את הבקשה. קראו את `status`, `envelopeCode`, `errorMessage` ו-`rejectCode`. |
| `ListQueryError`, `FilterSyntaxError` | השאילתה אינה תקינה. ה-SDK לא שלח אותה. |
| `TransactionStatusError` | העסקה הסתיימה בתור `Rejected` או `Expired`. |
| `TransactionTimeoutError` | התוצאה אינה ידועה. בדקו לפי `hashHex`; אל תשלחו עסקה חדשה. |

## ניסוי Taira בקריאה בלבד {#try-taira-read-only}

השתמשו ב-`fetch` המובנה של Node.js 24 כדי לבדוק את Taira לפני שאתם מוסיפים קוד לחתימה ולעסקאות Norito:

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

שמרו את הקובץ בשם `taira-readonly.mjs`, ואז הריצו אותו:

```bash
node taira-readonly.mjs
```

עברו לקריאות SDK חתומות רק אחרי שהבדיקות האלה לקריאה בלבד עובדות. Taira הציבורית עלולה להחזיר באופן זמני שגיאה של תור רווי או שגיאת שער, ולכן השאירו ב-CI את הבדיקות מול רשת חיה בגדר בחירה מפורשת.

נתיבי משנה שימושיים לייבוא:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## יישומי דפדפן {#browser-applications}

לאתחול של Connect בדפדפן בלבד, השתמשו ב-`@iroha/iroha-js/connect-browser` במקום לייבא את הממשק `ToriiClient`, שמיועד קודם כול ל-Node. לקריאות ולזרמי אירועים, השתמשו ב-`ToriiBrowserClient` מתוך `@iroha/iroha-js/torii-browser`.

בניית חשבון, פענוח חשבון גולמי, ניתוח I105 וקליטה של בקר מסוג מפתח ציבורי או מרובה חתימות דורשים את קישור ה-native המאומת של Rust. הייצוא לדפדפן שומר על אותם שמות ציבוריים ועל אותם טיפוסי TypeScript, אבל כל נקודת כניסה לקליטת חשבון זורקת שגיאה על היעדר רכיב ה-native עוד לפני שהיא קוראת את הקלט שלה. כתובת שהמבנה שלה תקין אינה מספיקה לקליטה. השתמשו בסביבת ריצה של Node.js עם מודול ה-native המאומת כדי לבנות עסקאות שתלויות בחשבון, להשלים חתימה חיצונית, לקלוט חשבונות ב-Connect ולבצע פריסה. התעבורה בדפדפן, הגיבוב של ארטיפקטים והאתחול של Connect נשארים זמינים כל עוד הם אינם קולטים חשבון.

החבילה הנפרדת `@iroha/connect-widget` שב-`javascript/iroha_connect_widget` מוסיפה כפתור ארנק כרכיב ווב:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

היא מפעילה את האירוע `iroha-connect-approved`, עם חשבון הארנק ב-`event.detail.accountId`, ואת האירוע `iroha-connect-disconnected`. צומת Torii חייב להתיר את המקור (origin) של הדף שלכם: הגדירו `torii.cors.enabled = true` והוסיפו את המקור ל-`torii.cors.allowed_origins`. התהליך המלא מתואר ב[חיבור ארנק](/he/cookbook/wallet-connect.md).

## נאמנות מובנית {#native-escrow}

יישומי JavaScript ו-TypeScript יכולים להשתמש בנאמנות של זירת המסחר דרך חוזי Kotodama. הדרו קריאות מארח של נאמנות באמצעות `@iroha/iroha-js/kotodama-compiler`. הדוגמה לקריאת מארח של נאמנות נמצאת ב[נאמנות מובנית לנכסים](/he/blockchain/escrow.md#javascript-and-typescript-kotodama).

לנאמנות מותנית יש פונקציות ישירות לבניית הוראות: `buildOpenConditionalEscrowInstruction`, `buildAttestEscrowConditionInstruction` ו-`buildExpireConditionalEscrowInstruction`. כדי לבטל נעילת נכס, השתמשו ב-`buildCancelAssetLockInstruction`.

## הכיסוי הנוכחי {#current-coverage}

ה-SDK מתמקד ב:

- כלי עזר ל-HTTP של Torii, לאירועים שהשרת שולח ול-WebSocket
- פונקציות בנייה לעסקאות ולהוראות של Norito
- הידור של Kotodama, כולל פונקציות מובנות לקריאות מארח של נאמנות
- חתימה ויצירת מפתחות עם ML-DSA-65 (ברירת המחדל), Ed25519 ואלגוריתמים אחרים
- כלי עזר לעימוד ולניסיונות חוזרים
- כלי עזר לאתחול של Connect בדפדפן
- שיחות Kaigi פרטיות; ראו [הרשאת פעולות ב-Kaigi](/he/guide/tutorials/kaigi.md)
- קריאת ראיות ארנק של Kagemusha: טעינת רשומות הנפקה, סופיות ותקופה

## חומר עזר במאגר המקור {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
