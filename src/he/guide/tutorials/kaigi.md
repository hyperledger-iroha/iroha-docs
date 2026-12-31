---
translation_locale: he
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# הוספת שיחות Kaigi ליישום {#add-kaigi-calls-to-an-application}

Kaigi מתעד שיחה ב-Iroha: מי מארח אותה, מי משתתף בה, כמה זמן נמשך השירות ומתי היא הסתיימה. השתמשו בו כדי לקבוע מי רשאי להצטרף לפגישה, להוכיח חברות ולדווח על שימוש. ספר החשבונות לעולם אינו נושא אודיו או וידאו.

לשיחה יש אחד משני מצבי פרטיות. בשיחת `Transparent`, חתימה מספיקה לכל פעולה. המצב `ZkRosterV1` דורש גם הוכחה לכל פעולה במחזור החיים ולכל רשומת שימוש. חתימת הארנק מאמתת את העסקה, וההוכחה מראה שהחותם יודע את הסוד ששייך לחבר הזה ולשיחה הזאת.

חותמי העסקאות, חשבונות המשתתפים המקוריים, ההתחייבויות של רשימת המשתתפים, תזמון הפעולות, משך השיחה והגז שחויב נשארים גלויים בספר החשבונות. ההוכחות האלה אינן הופכות את שליחת העסקאות לאנונימית, אינן מסתירות את החברות או את סכומי החיוב, ואינן מעידות שזרם אודיו או וידאו מסוים אכן התקיים.

## איך שיחה פועלת {#how-a-call-works}

<FlowScene name="kaigiCall">

1. המארח יוצר את השיחה בספר החשבונות.
2. המארח מזמין משתתף.
3. המשתתף מצטרף.
4. המארח מדווח כמה זמן השיחה נמשכה.
5. המשתתף עוזב.
6. המארח מסיים את השיחה.

</FlowScene>

| שלב | מי חותם | הוראה | תוצאה |
| --- | --- | --- | --- |
| יצירה | המארח | `CreateKaigi` | השיחה קיימת לכל היותר 24 שעות |
| הזמנה | המארח | `JoinKaigi` שנוקבת בשם המשתתף | הרשאה אחת להצטרף |
| הצטרפות | המשתתף | `JoinKaigi` | המשתתף הוא חבר |
| דיווח על שימוש | המארח | `RecordKaigiUsage` | משך השיחה והגז מתווספים לסכומים המצטברים |
| עזיבה | המשתתף | `LeaveKaigi` | המשתתף אינו חבר עוד |
| הסרה | המארח | `LeaveKaigi` שנוקבת בשם המשתתף | החבר או ההזמנה מוסרים |
| סיום | המארח | `EndKaigi` | השיחה סגורה |

חדר `Authenticated`, שהוא ברירת המחדל, מחייב הזמנה. בחדר `Public` כל אחד יכול להצטרף, וחשבון שהוסר נשאר חסום עד שהמארח מזמין אותו. אחרי 24 שעות כל חשבון רשום יכול לסיים את השיחה.

המארח חייב להיות הבעלים של הדומיין של השיחה, או להחזיק ב-`CanModifyDomainMetadata` עבורו.

## ניסוי שיחה פרטית עם ה-CLI {#try-a-private-call-with-the-cli}

ב[רשת מקומית](/he/guide/tutorials/index.md#prepare-a-local-network) שנוצרה בכלי, שיחות פרטיות עובדות בלי הגדרה נוספת, וחשבון הלקוח שלה רשאי לארח שיחות ב-`universal.universal`. צרו קודם את תצורת הלקוח של המשתתף ושלחו לו XOR. שלב פרטי נושא הוכחה באפס ידיעה ועולה בערך 20 XOR ברשת מקומית, ולכן 100 XOR מספיקים לשיחה אחת:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

המארח יוצר את השיחה ומזמין את המשתתף:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

המשתתף מצטרף ועוזב עם תצורת הלקוח וקובץ הסוד שלו:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

המארח מדווח על שימוש ומסיים את השיחה. הזמן המדווח אינו יכול להיות ארוך ממשך השיחה עד כה:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

ה-CLI יוצר את קובץ הסוד בשימוש הראשון. שמרו אותו: אותו סוד נחוץ לכם כדי לעזוב את השיחה או לסיים אותה. `app kaigi show` מדפיס את השיחה, ו-`app kaigi standing` מדפיס את החברות שלכם.

`scripts/kaigi_demo.sh` שבמאגר Iroha מריץ שיחה פרטית שלמה ברשת זמנית.

## הכנת השילוב {#prepare-the-integration}

שאר הדף משתמש ב-SDK של JavaScript. ל-Python, Swift, Kotlin, Java, C# ו-Rust יש אותן פונקציות הוכחה והוראה. ב-Rust, התחילו מהמודול `iroha::kaigi`. בשאר השפות, התחילו מ-`KaigiPrivateCallsV1`, מ-`KaigiBlindingV1` ומ-`KaigiSessionCallsV1`.

השתמשו ב-SDK של JavaScript ובתוסף ה-native מאותה גרסת קוד כמו הצומת. קודם [בנו את החבילה](/he/guide/tutorials/javascript.md) עם תוסף ה-native שלה.

`buildKaigiAuthorizationProofV1` ו-`buildKaigiUsageProofV1` דורשות את קישור ה-native ל-Node. קוד בדפדפן חייב לקרוא לרכיב יישום מקומי ומהימן שאחראי ליצירת ההוכחות ולחתימה. נקודת הכניסה לדפדפן אינה יוצרת את ההוכחות האלה.

ברשת שמקבלת שיחות פרטיות יש שני מפתחות אימות: אחד לפעולות במחזור החיים ואחד לשימוש. הפרמטר בשרשרת `zk_validity_policy_v1` נוקב בשמם ב-`proofs.kaigi_authorization_vk` וב-`proofs.kaigi_usage_vk`. התקינו את שני המפתחות בבלוק הבראשית. הם אינם חלק מתצורת הצומת.

## קריאת ההקשר המוסמך {#read-the-authoritative-context}

הוכחה תקפה רק למצב המדויק של השיחה. קראו את המצב הזה מ-Torii ממש לפני שאתם יוצרים את ההוכחה:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` הוא צורת הטקסט `<domain>:<call-name>`, כגון `universal.universal:standup`. הבקשה חתומה, והתשובה מתייחסת רק לחשבון שחותם עליה. השיטה מחזירה `null` לשיחה לא מוכרת.

| שדה | שימוש |
| --- | --- |
| `admission_granted` | האם השיחה מאפשרת לחשבון הזה להצטרף |
| `original_account_id` | ה-`subjectId` של ההוכחה |
| `sequence` | ה-`participationSequence` של ההוכחה |
| `active_commitment_hex` | ההתחייבות השמורה שלכם, הדרושה לעזיבה או לסיום |
| `roster_root_hex` | ה-`preRosterRoot` של הוכחות הסיום והשימוש של המארח |

`host_account_id` מופיע רק למארח ולחברים. מי שמצטרף בפעם הראשונה לוקח את מזהה החשבון של המארח מן ההזמנה.

כל פעולה קושרת חלק אחר של המצב:

| פעולה | המצב הקשור | מתי ההוכחה מתיישנת |
| --- | --- | --- |
| `hostCreate` | מספר רצף אפס ושורש הרשימה הריקה `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | שיחה אחרת תופסת את השם |
| `join` | מספר הרצף של המשתתף, ללא התחייבות שמורה | המעמד שלכם משתנה |
| `leave` | מספר הרצף וההתחייבות השמורה של המשתתף | המעמד שלכם משתנה |
| `hostEnd` | מספר רצף אפס, ההתחייבות השמורה של המארח ושורש רשימת המשתתפים | שורש רשימת המשתתפים משתנה |

משתתף מתחיל במספר רצף אחד. עזיבה צורכת את המספר הזה, והצטרפות מחדש משתמשת במספר הבא. החלפת המפתחות של חשבון שומרת על הנושא המקורי ועל מספר הרצף. היורש הפעיל חותם על העסקה ומעביר את מזהה החשבון הראשון שלו בתור `originalAccountId`.

## יצירת הוכחת הצטרפות וצירופה {#generate-and-attach-a-join-proof}

הפונקציה הבאה בונה את הוראת ההצטרפות. שכבת הארנק חותמת על העסקה עם תשלום העמלה שלה, שולחת אותה וממתינה לסופיות.

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` הוא הסוד של החבר. `generateKaigiBlindingV1()` יוצרת סוד כזה. שמרו אותו באחסון המוגן של הארנק, מפני שאותו סוד נחוץ כדי לעזוב את השיחה. פונקציית ההוכחה מאפסת את המערך שהיא מקבלת, ולכן הדוגמה מעבירה עותק.

ההתחייבות, המאיין וההרשאה שמוחזרים הם בתים קנוניים של סקלרים ב-Pasta. עטיפות של התחייבות מכילות רק `commitment`; עטיפות של מאיין מכילות רק `digest`. ב-JSON כל סקלר מיוצג כמערך של 32 בתים בדיוק. שמרו על כל הביטים ודחו ערכים לא קנוניים. אל תמירו פלטים סקלריים דרך הטיפוס `Hash` של ספר החשבונות, אל תצמצמו בתים שרירותיים מודולו השדה, ואל תצרפו רמזי זהות לעטיפות האלה.

## השלמת מחזור החיים {#complete-the-lifecycle}

כל אחת מן ההוראות הפרטיות `CreateKaigi`, `JoinKaigi`, `LeaveKaigi` ו-`EndKaigi` דורשת את הרביעייה המלאה: התחייבות, מאיין, שורש רשימת המשתתפים והוכחה. השתמשו בפעולה התואמת ב-`buildKaigiAuthorizationProofV1` וצרפו את הארטיפקטים שהתקבלו לפונקציית הבנייה של ההוראה המתאימה:

- יצירה משתמשת ב-`privacyMode: { mode: "ZkRosterV1" }`.
- עזיבה זקוקה גם ל-`activeCommitment`, הבתים של `active_commitment_hex`.
- סיום בידי המארח זקוק גם ל-`hostCommitment`, הבתים של `active_commitment_hex` של המארח, ול-`preRosterRoot`. חתימה על הוראת סיום בלי ההוכחה שלה אינה מספיקה.

הזמנה והסרה בידי המארח אינן נושאות הוכחה.

אם השיחה השתנתה אחרי שיצרתם הוכחה, הרשת דוחה את העסקה ועדיין גובה את העמלה שלה. `kaigiStaleStateV1(error)` מחזירה ערך להוכחת מארח שהתיישנה: קראו שוב את ההקשר וצרו הוכחה חדשה. אם לא ברור מה עלה בגורל השליחה, בררו את הסופיות של העסקה המקורית ואת המצב שנוצר ממנה לפני שאתם מחליטים אם נדרשת פעולה נוספת.

`torii.streamKaigiCallEvents(callId)` מדווחת על `roster_updated`, `ended`, `relay_manifest_updated` ו-`usage_updated`. השתמשו בה כדי לרענן את תצוגת השיחה אצלכם.

## רישום השימוש עם הפתיחה של המארח {#record-usage-with-the-host-opening}

שימוש פרטי דורש הוכחה נפרדת ממעגל השימוש. היא קושרת את אותה פתיחה שמורה של המארח לרשת, לשיחה, למארח המקורי, לשורש הנוכחי, לאינדקס המקטע שספר החשבונות קובע, למשך חיובי, לגז שחויב ולהתחייבות השימוש. קראו מתוך מצב מאומת את התחייבות המארח השמורה ואת אינדקס המקטע הבא. השתמשו בערכי `bigint` מדויקים למשך הציבורי ולחיוב הגז:

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

המארח מספק את הפתיחה המוגנת המקורית דרך `context.blinding`; הפונקציה צורכת ומנקה את התצוגה הניתנת לשינוי הזאת בכל קריאה. מחולל ה-native דוחה פתיחה שאינה תואמת ל-`context.hostCommitment` ומאמת את ההוכחה המלאה לפני שהוא מחזיר אותה. שלחו עם זהות החתימה הפעילה של המארח ועם אותם מדדים ציבוריים. הקליטה בספר החשבונות קובעת אם השורש הנוכחי, המקטע, מדיניות מאמת ההוכחות וכללי החיוב מתירים את הרשומה.

השימוש המדווח הוא נתון סטטיסטי של המארח. הוא אינו מעביר כסף.

## שיחות מסוג מוגדר: מפתחות מדיה ותשלום {#typed-calls-media-keys-and-payment}

רשת יכולה לאמץ את התוספת `iroha.kaigi.sessions.v1` בהחלטת ממשל. התוספת אינה פעילה כברירת מחדל. שיחות שנוצרות אחרי האימוץ הן שיחות מסוג מוגדר. לשיחה כזאת, `getKaigiCall` מחזירה `instance_hex`. שיחה מסוג מוגדר מוסיפה:

| תכונה | מה היא עושה |
| --- | --- |
| מפתח מדיה | כל חבר רושם את הגיבוב של מפתח נפרד למדיה מוצפנת |
| תעריף | המארח קובע מחיר אחד לדקה, שאינו ניתן לשינוי |
| הפקדה | חבר משלם מראש; זה הסכום המרבי שהחבר יכול להפסיד |
| שובר | החבר חותם על מספר אלפיות השנייה של שירות שהתקבלו |
| דרישת תשלום | המארח מקבל תשלום על הזמן שאושר, עד הזמן שחלף בשיחה |
| החזר | יתרת ההפקדה חוזרת לחבר |
| הסרה | שיחה סגורה נשארת קריאה במשך שבעה ימים, ואחר כך כל אחד יכול להסיר אותה |

חבר פותח הפקדה עם התעריף והמופע המדויקים ש-Torii מדווח עליהם, ואז חותם על שוברים עבורה:

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

הציגו את התעריף לאדם לפני שאתם שולחים את ההפקדה. `call.tariff` חסר עד שהמארח קובע מחיר. `cumulativeMs` הוא זמן השירות הכולל מאז ההפקדה, ולכן כל שובר חדש מחליף את הקודם. שלחו את השובר למארח; המארח שולח אותו לרשת באמצעות `buildClaimKaigiUsageInstruction`.

## העברת אודיו ווידאו {#carry-audio-and-video}

היישום שלכם מספק את מקודד האודיו והווידאו. חיבור המדיה המוצפן תלוי ב-SDK:

- ב-SDK של Rust הוא קיים. `iroha::kaigi::live::KaigiLive` עוקב אחרי החברים בשיחה מסוג מוגדר, יוצר ומחליף מפתחות ומצפין כל מסגרת. עם התכונה `kaigi-soranet`, המדיה עוברת דרך ממסר SoraNet אל רכזת מה-crate `iroha_kaigi_route`. הרכזת לעולם אינה מחזיקה מפתח מדיה.
- ב-SDK האחרים הוא אינו קיים. הם יוצרים את ההוראות וההוכחות לספר החשבונות, והיישום שלכם מספק את חיבור המדיה והאיתות.

החלפת המפתחות משתמשת ב-X25519, שאינו מגן מפני מחשב קוונטי עתידי.

מרשם הממסרים (`RegisterKaigiRelay`, `SetKaigiRelayManifest` ו-`ReportKaigiRelayHealth`) מתעד מפעילי ממסרים ומסלולים של שלושה עד שמונה ממסרים. ה-SDK אינו שולח מדיה במסלול כזה.

## מגבלות וכשירות לפריסה {#limits-and-deployment-qualification}

לשיחה ברשת בלי התוספת של שיחות מסוג מוגדר יש המגבלות האלה:

| משאב | מרבי |
| --- | --- |
| משתתפים בו-זמנית | `4096` |
| נושאים פרטיים שמורים | `4096` |
| מאייני פעולות | `8194` |
| התחייבויות שימוש | `4096` |
| רשומה מקודדת | `1 MiB` |
| משך חיים | 24 שעות |

הרשומה המקודדת חייבת גם לעמוד במגבלת המטא-נתונים שהוגדרה. הקליטה שומרת מקום ומאיינים לכל עזיבה של משתתף פעיל ולסיום בידי המארח. היסטוריה שנשמרה אינה מפונה כדי לאפשר פעולות נוספות. אי אפשר להשתמש שוב לעולם בשם של שיחה כזאת.

שיחה מסוג מוגדר מאפשרת גם 4,096 חברים בו-זמנית ונמשכת לכל היותר 24 שעות. היא אינה מחזיקה רשימה של מאיינים, ושומרת עד 65,536 רשומות חברות.

לכל מעגל יש בדיוק עמודה אחת של קלט ציבורי:

| מעגל | סכמה | גודל התחום | שורות |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

הצמתים משווים כל שורה ציבורית להקשר המוסמך ואוכפים את מדיניות מאמת ההוכחות שקבע הממשל.

שיחות Kaigi פרטיות אינן כשירות לסביבת ייצור. ההוכחות עדיין זקוקות לביקורת קריפטוגרפית עצמאית, ומחזור החיים המלא זקוק להרצת פריסה עם ארבעה מאמתים.
