---
translation_locale: he
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# הוראות מיוחדות של Iroha {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

כשדיברנו על [האופן שבו Iroha פועלת](/he/blockchain/iroha-explained), אמרנו שההוראות המיוחדות של Iroha (ISI) משנות את מצב העולם. חוזים חכמים משנים אותו באמצעות אותן הוראות. אם קראתם את המדריכים לשפות השונות שבמדריך המעשי הזה, כבר ראיתם כמה הוראות: `Register<Account>` ו-`Mint<Quantity, Asset>`.

הדף הזה מסביר את ההוראות שרוב היישומים משתמשים בהן. [חומר העזר להוראות](/he/reference/instructions.md) מפרט את כל ההוראות ומציין אילו מהן הרשת מקבלת כברירת מחדל.

| הוראה | תיאור |
| --------------------------------------------------------- | ------------------------------------------------ |
| [רישום וביטול רישום](#un-register) | מתן מזהה לישות חדשה בבלוקצ'יין. |
| [Mint/Burn](#mint-burn) | הנפקה או שריפה של נכסים מספריים או של חזרות של טריגר. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | עדכון מטא-נתונים של אובייקטים בבלוקצ'יין. |
| [SetParameter](#setparameter) | קביעת פרמטר שחל על כל השרשרת. |
| [Grant/Revoke](#grant-revoke) | מתן או הסרה של הרשאות ותפקידים. |
| [Transfer](#transfer) | העברת בעלות או ערך של נכס. |
| [נאמנות מובנית ונעילות נכסים](#native-escrow-and-asset-locks) | נעילת נכסים מספריים במשמורת הפרוטוקול. |
| [הוראות פיננסיות](#financial-instructions) | סליקת עסקאות מסחר, ניהול איגרות חוב והסכמי ריפו, קביעת מגבלות. |
| [סליקה פרטית אטומית](#atomic-private-settlement) | ממשל של מאגרים חסויים ושל חבילות אטומיות. |
| [ExecuteTrigger](#executetrigger) | הרצת טריגרים. |
| [Log/Custom/Upgrade](#other-instructions) | רישום ביומן, הרחבה או שדרוג של התנהגות סביבת הריצה. |

נתחיל בסיכום של ההוראות המיוחדות של Iroha: על אילו אובייקטים אפשר להפעיל כל הוראה, ואילו הוראות זמינות לכל אובייקט.

## סיכום {#summary}

לכל הוראה יש רשימה של אובייקטים שאפשר להפעיל אותה עליהם. לדוגמה, הווריאנטים של העברה חלים על אובייקטים של ספר החשבונות שיש להם בעלים ועל נכסים מספריים, ואילו הנפקה חלה על נכסים מספריים ועל חזרות של טריגרים.

יש הוראות שדורשות לציין יעד. לדוגמה, כשמעבירים נכסים, צריך תמיד לציין לאיזה חשבון מעבירים אותם. לעומת זאת, כשרושמים משהו, צריך רק את האובייקט שרוצים לרשום.

| הוראה | אובייקטים | יעד |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | הגדרה של דומיינים רגילים, של כינויי מרחבי נתונים ושל כינויי חשבונות | |
| [רישום וביטול רישום](#un-register) | חשבונות, הגדרות נכסים, NFT, תפקידים, טריגרים, עמיתים; הסרת דומיינים | |
| [Mint/Burn](#mint-burn) | נכסים מספריים, חזרות של טריגר | חשבונות או טריגרים |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | אובייקטים שיש להם [מטא-נתונים](./metadata.md): דומיינים, חשבונות, הגדרות נכסים, NFT, RWA, טריגרים | |
| [SetParameter](#setparameter) | פרמטרים של השרשרת | |
| [Grant/Revoke](#grant-revoke) | [תפקידים, אסימוני הרשאה](/he/blockchain/permissions.md) | חשבונות או תפקידים |
| [Transfer](#transfer) | דומיינים, הגדרות נכסים, נכסים מספריים, NFT | חשבונות |
| [נאמנות מובנית ונעילות נכסים](#native-escrow-and-asset-locks) | נאמנויות של נכסים מספריים, נעילות נכסים, נאמנויות מותנות | קונים, יעדים או חלוקות במחלוקת |
| [הוראות פיננסיות](#financial-instructions) | חלקי סליקה, איגרות חוב, הסכמי ריפו, בקרות על העברת נכסים | חשבונות |
| [סליקה פרטית אטומית](#atomic-private-settlement) | מאגרים חסויים בתחום של מסלול, החלפות מדיניות, חבילות סופיות וסימוני ביטול | |
| [ExecuteTrigger](#executetrigger) | טריגרים | |
| [Log/Custom/Upgrade](#other-instructions) | רשומות יומן, מטענים ייחודיים לרכיב הביצוע, שדרוגים של רכיב הביצוע | |

אפשר להסתכל על ISI גם מזווית אחרת, לפי אובייקט ספר החשבונות שההוראות פועלות עליו:

| יעד | הוראות |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| חשבון | רישום וביטול רישום של חשבונות, קבלת נכסים, עדכון מטא-נתונים של חשבון, הענקה ושלילה של הרשאות ותפקידים |
| דומיין | הבטחת הגדרת הדומיין, ביטול רישום של דומיינים, העברת הבעלות על דומיין, עדכון מטא-נתונים של דומיין |
| הגדרת נכס | רישום וביטול רישום של הגדרות, העברת בעלות, עדכון מטא-נתונים |
| נכס | הנפקה ושריפה של כמות מספרית, העברה של כמות מספרית |
| נאמנות | פתיחה, קבלה, סימון שהתשלום נשלח, שחרור, ביטול, פתיחת מחלוקת, הכרעה, הצהרה, משיכה או סיום בתפוגה של רשומות משמורת מובנות |
| NFT | רישום וביטול רישום של NFT, העברת בעלות, עדכון מטא-נתונים |
| RWA | רישום מנות, העברת כמות, עיכוב ושחרור, הקפאה וביטול הקפאה, פדיון, מיזוג, עדכון מטא-נתונים ובקרות |
| טריגר | רישום וביטול רישום, הנפקה ושריפה של חזרות טריגר, הרצת הטריגר, עדכון מטא-נתונים של הטריגר |
| העולם | רישום וביטול רישום של עמיתים ותפקידים, קביעת פרמטרים, שדרוג רכיב הביצוע |

## דוגמאות ל-CLI {#cli-examples}

הדוגמאות בדף הזה משתמשות בקובץ ההרצה `iroha` ובתצורת הלקוח של [רשת מקומית](/he/get-started/launch-iroha.md):

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

כל פקודה ששולחת עסקה צריכה `--fee-payer`. הערך `authority` פירושו שהחשבון החותם משלם את העמלה. החליפו את מצייני המיקום שלהלן בערכים מהרשת שלכם:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

כדי להריץ את הדוגמאות ברשת הבדיקות הציבורית Taira, השתמשו בתצורת לקוח של Taira ובקשו קודם XOR לבדיקות. ראו [קבלת XOR לבדיקות ב-Taira](/he/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

`EnsureAlias` יוצרת דומיינים ואת החכירות שלהם ב-Sora Name Service (SNS). היא קושרת באופן הצהרתי את מרחב הנתונים המדויק, הבעלים, תקופת החכירה ותנאי האומדן, ואז יוצרת או מתקנת באופן אטומי את כל המצב הדרוש. השתמשו בנקודת הקצה המאומתת `POST /v1/aliases/setup/plan` או בתהליך המקביל ב-CLI:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

הצהרת הכוונה והתוכנית אינן מכילות סודות, אבל שלב ההחלה חותם על עסקה רגילה עם החשבון המוגדר ושולח אותה. תוכנית קשורה לרשת, לחשבון החותם, לעוגן המצב החי ולמועד האחרון שלה; לעולם אל תשתמשו בה שוב ברשת אחרת.

## רישום וביטול רישום {#un-register}

הרישום וביטול הרישום הם ההוראות שנותנות מזהה לישות חדשה בבלוקצ'יין.

כל מה שאפשר לרשום הוא גם `Registrable` וגם `Identifiable`, אבל לא כל מה שהוא `Identifiable` הוא `Registrable`. את רוב הדברים רושמים ישירות, אבל במקרים מסוימים הייצוג בבלוקצ'יין מכיל הרבה יותר נתונים. מטעמי אבטחה וביצועים, אנחנו משתמשים בבונים למבני נתונים כאלה (למשל `NewAccount`), ולרישום עמיתים יש הוראה ייעודית עם הוכחת החזקה. ככלל, כל מה שאפשר לרשום אפשר גם לבטל את הרישום שלו, אבל הכלל הזה אינו מוחלט.

אפשר לרשום חשבונות, הגדרות נכסים, NFT, עמיתים, תפקידים וטריגרים. הגדרת דומיין משתמשת ב-`EnsureAlias`; המטען הגולמי `Register::Domain` שמור לבלוק הבראשית ולאתחול. רישום עמיתים משתמש ב-`RegisterPeerWithPop`, שנושאת הוכחת החזקה של מפתח העמית. עיינו ב[מוסכמות למתן שמות](/he/reference/naming.md) כדי ללמוד על המגבלות שחלות על שמות של ישויות.

מנות RWA נוצרות באמצעות ההוראה הייעודית `RegisterRwa`. אין הוראה `UnregisterRwa`; השתמשו ב-`RedeemRwa` כדי להוציא משימוש כמות מיוצגת. רכיב הביצוע של ברירת המחדל דוחה הוראות RWA, ולכן הרשת חייבת להתקין רכיב ביצוע שמקבל אותן. ראו [נכסים מהעולם האמיתי](/he/blockchain/rwas.md).

::: info

כל חשבון רשום יכול לרשום חשבון אחר. Iroha יכולה גם ליצור חשבון כשהוא מקבל נכס בפעם הראשונה. מדיניות קליטת החשבונות של הרשת קובעת אם זה קורה, כמה חשבונות עסקה אחת יכולה ליצור ואיזו עמלה חלה. ראו [חשבונות](/he/blockchain/accounts.md).

:::

::: info

כדי להוסיף עמית שלא היה חלק מקבוצת העמיתים המהימנים המקורית, רשמו אותו.

:::

השתמשו במדריך הייעודי לכל שפה כדי לרשום אובייקטים בבלוקצ׳יין:

| שפה | מדריך |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | השתמשו ב-[Iroha CLI](/he/get-started/operate-iroha-via-cli.md) כדי להגדיר דומיינים ולרשום חשבונות ונכסים. |
| Rust | השתמשו ב[מדריך המעשי ל-Rust](/he/guide/tutorials/rust.md). |
| Kotlin/Java | השתמשו ב[מדריך המעשי ל-Kotlin/Java](/he/guide/tutorials/kotlin-java.md). |
| Python | השתמשו ב[מדריך המעשי ל-Python](/he/guide/tutorials/python.md). |
| JavaScript/TypeScript | השתמשו ב[מדריך המעשי ל-JavaScript/TypeScript](/he/guide/tutorials/javascript.md). |

תכננו והחילו הגדרה של דומיין רגיל, ובטלו את רישום הדומיין כשאין בו עוד צורך:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

רישום חשבונות וביטול הרישום שלהם. כדי לבטל את הרישום של `BOB`, החותם צריך את ההרשאה `CanUnregisterAccount` לחשבון הזה, ו-`BOB` יכול להעניק אותה; ראו [רישום והרשאות](/he/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

רישום הגדרות נכסים וביטול הרישום שלהן. רק הבעלים של הדומיין יכול לרשום בו הגדרה:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

רשמו NFT ובטלו את הרישום שלהם. רישום NFT קורא את תוכן ה-JSON שלו מהקלט הסטנדרטי:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

רשמו תפקידים ובטלו את הרישום שלהם:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

רישום טריגרים וביטול הרישום שלהם. רישום טריגר דורש בייטקוד IVM מהודר או רשימת הוראות שעברה סריאליזציה. הדוגמה הזאת בונה הוראת `Log` באמצעות ה-CLI ומעבירה אותה לרישום הטריגר. הטריגר פועל בכל שעה, 24 פעמים:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

רישום עמיתים וביטול הרישום שלהם. החותם צריך את ההרשאה `CanManagePeers`, שרק בלוק הבראשית יכול להעניק; רשת מקומית שנוצרה אוטומטית אינה כוללת אותה. צרו את מפתח BLS ואת PoP באמצעות `kagami` אם עדיין אין לכם אותם:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## הנפקה ושריפה {#mint-burn}

הנפקה ושריפה יכולות להתייחס לנכסים מספריים ולטריגרים עם מספר חזרות מוגבל. הגדרת הנכס קובעת כמה פעמים אפשר להנפיק את הנכס: ללא הגבלה, פעם אחת, מספר קבוע של פעמים או אף פעם.

הבעלים של הגדרת הנכס יכול להנפיק לכל חשבון, וכך גם חשבון שמחזיק ב[הרשאת הנפקה](/he/reference/permissions.md). החשבון שמחזיק ביתרה, הבעלים של ההגדרה או חשבון עם הרשאת שריפה יכולים לשרוף אותה. כמויות של נכסים אינן שליליות, ולכן לעולם לא יהיו לכם `$-1.0` של נכס, ואי אפשר לשרוף כמות שלילית ולקבל הנפקה.

כדי להנפיק נכסים בבלוקצ'יין, השתמשו במדריך לשפה שלכם:

- [CLI](/he/get-started/operate-iroha-via-cli.md)
- [Rust](/he/guide/tutorials/rust.md)
- [Kotlin/Java](/he/guide/tutorials/kotlin-java.md)
- [Python](/he/guide/tutorials/python.md)
- [JavaScript/TypeScript](/he/guide/tutorials/javascript.md)

אלה דוגמאות לשריפת נכסים:

- [CLI](/he/get-started/operate-iroha-via-cli.md)
- [Rust](/he/guide/tutorials/rust.md)

הנפיקו ושרפו נכסים מספריים:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

הנפיקו ושרפו חזרות של טריגר:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## העברה {#transfer}

העברות מעבירות בעלות או ערך בין חשבונות. הווריאנטים הכלליים של העברה מכסים דומיינים, הגדרות נכסים, נכסים מספריים ו-NFT. העברה של כמות RWA משתמשת בהוראות הייעודיות `TransferRwa` ו-`ForceTransferRwa`, שמתוארות ב[נכסים מהעולם האמיתי](/he/blockchain/rwas.md).

חשבון יכול להעביר את היתרות שלו. כדי להעביר יתרה שחשבון אחר מחזיק, הוא צריך [הרשאת העברה](/he/reference/permissions.md). ראו דוגמה להעברת נכסים באמצעות [CLI](/he/get-started/operate-iroha-via-cli.md) או [Rust](/he/guide/tutorials/rust.md).

העבירו נכסים מספריים:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

העבירו בעלות על דומיין, על הגדרת נכס ועל NFT:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## נאמנות מובנית ונעילות נכסים {#native-escrow-and-asset-locks}

הוראות של נאמנות מובנית נועלות נכסים מספריים במשמורת של הפרוטוקול, שספר החשבונות מנהל. הן משמשות לסליקה בסגנון זירת מסחר, לנעילות נכסים כלליות ולתשלומים מותנים.

נאמנות לזירת מסחר משתמשת ב-`OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` ו-`ResolveEscrowDispute`. נעילות נכסים כלליות משתמשות ב-`OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` ו-`ExpireAssetLock`. נאמנות מותנית משתמשת ב-`OpenConditionalEscrow`, `AttestEscrowCondition` ו-`ExpireConditionalEscrow`.

ל-CLI אין פקודות עם טיפוסים ל-ISI האלה. השתמשו בפונקציות הבנייה עם הטיפוסים שב-SDK או במטעני הוראות שעברו סריאליזציה, וראו [נאמנות מובנית לנכסים](/he/blockchain/escrow.md) לפרטים על מחזור החיים, ההרשאות, השאילתות והאירועים ולדוגמאות ב-Rust.

## הוראות פיננסיות {#financial-instructions}

ב-Iroha יש הוראות מובנות לתהליכים פיננסיים נפוצים:

- `DvpIsi`, `PvpIsi` ו-`SettleAtomic` מחליפות כמה יתרות בצעד אחד: או שכל החלקים עוברים, או שאף אחד מהם אינו עובר.
- `RepoIsi` וההוראות הנלוות לה פותחות, בודקות וסוגרות הסכמי רכישה חוזרת.
- `RegisterBond` וההוראות הנלוות לה מנפיקות איגרת חוב ומשלמות את הקופונים ואת הפדיון שלה.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` ו-`SetAssetHoldingLimit` מאפשרות למנפיק נכס להשהות את ההעברות של חשבון, להגביל את הסכום היוצא שלו ליום, לשבוע או לחודש, או להגביל את היתרה שלו.

ראו [מכשירים פיננסיים](/he/blockchain/financial-instruments.md) למחזור החיים ולהרשאות של כל אחת מהן.

## סליקה פרטית אטומית {#atomic-private-settlement}

משפחת ההוראות לסליקה פרטית אטומית בפיקוח הממשל נפרדת מ-Native AMX הגלוי. `ActivatePrivateSettlementPoolV1` מקימה מאגר חסוי אחד בתחום של מסלול יחיד, מתוך תצוגת ממשל מצונזרת והתחייבויות מקור קנוניות. `RegisterAtomicPrivateSettlementPrepareV1` נועלת את המצב שחבילה מוכנה משתמשת בו, לפני שהוועדות מצביעות על אישורה הסופי. `FinalizeAtomicPrivateSettlementV1` מחילה באופן אטומי חבילה שלמה אחת שהוועדות אישרו בתעודה, ואילו `AbortAtomicPrivateSettlementV1` מפרסמת רק את סמן הסיום הציבורי שהמממן אישר.

`RotatePrivateSettlementPoolPolicyV1` מוגבלת לממשל הפרטיות. היא דורשת את תקציר הממשל הנוכחי המדויק, שומרת על המסלול, המאגר, ההתחייבות של קישור הנכס, חזית המצב, הקבוצות שמונעות שימוש חוזר והקבלות הסופיות, מקדמת את המהדורה הציבורית באחת ומשתמשת בתקופת מפתח חדשה יותר של המבקר. ההחלפה נכנסת לתוקף בגובה שבו היא נכללת, ואינה יכולה לחלוק את הגובה הזה עם קבלה של אותו מסלול/מאגר. שושלת המהדורות הציבורית שומרת על הקבלות שנעשו סופיות לפני ההחלפה תקפות אחרי הפעלה מחדש, והרצה חוזרת מדויקת של קבלה כזאת נדחית מבלי לשנות את המצב. החלפה נדחית כל עוד חבילה מוכנה רשומה במאגר. המפעילים חייבים לשמור מפתחות פענוח ישנים עבור קפסולות מאוחסנות, או להסדיר בממשל ולבדוק עטיפה מחדש של הקפסולות לפני שהם משמידים את המפתחות.

המסלול הזה אינו עושה דבר עד שהממשל מפעיל מאגר סליקה בכל מרחב נתונים, והוא אינו כשיר לסביבת ייצור. לדרישות התצורה, הסמכות, הביקורת, השחזור ושחרור הגרסה, ראו [הרצת סליקה פרטית אטומית בין מרחבי נתונים](/he/get-started/atomic-private-settlement).

## הענקה ושלילה {#grant-revoke}

הוראות ההענקה והשלילה משמשות עבור [הרשאות ותפקידים](permissions.md) של חשבונות.

`Grant` מעניקה לחשבון הרשאה יחידה או קבוצת הרשאות ("תפקיד"). ההענקה נשארת בתוקף עד שהוראת `Revoke` מסירה אותה, או עד שמתבטל הרישום של האובייקט שההרשאה נוקבת בשמו. העניקו הרשאות בזהירות.

העניקו תפקיד לחשבון ושללו אותו:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

העניקו ושללו אסימוני הרשאה. פקודות ההרשאה קוראות אובייקט הרשאה מהקלט הסטנדרטי:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

העניקו הרשאות לתפקיד ושללו אותן:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

ההוראות האלה מעדכנות את ה[מטא-נתונים](/he/blockchain/metadata.md) של אובייקטים. השתמשו ב-`SetKeyValue` כדי להוסיף או להחליף רשומת מטא-נתונים, וב-`RemoveKeyValue` כדי למחוק אותה.

פקודות `set` של מטא-נתונים קוראות את ערך ה-JSON מהקלט הסטנדרטי:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

אותו דפוס זמין לחשבונות, להגדרות נכסים, ל-NFT, ל-RWA ולטריגרים:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` משנה פרמטרים שחלים על כל השרשרת, שמודל הנתונים ורכיב הביצוע הפעילים חושפים.

כדי להגדיר פרמטר, העבירו אובייקט JSON של פרמטר יחיד בקלט הסטנדרטי. האובייקט נוקב בקבוצת הפרמטרים ובפרמטר אחד מתוכה. הדוגמה הזאת מגבילה בלוק ל-512 עסקאות:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

ההוראה הזאת משמשת להרצת [טריגרים](./triggers.md).

רק טריגר שפועל לפי קריאה, כלומר טריגר עם מסנן `ExecuteTrigger`, אפשר להפעיל כך. אפשר להעביר אובייקט JSON כארגומנטים:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## הוראות אחרות {#other-instructions}

Iroha חושפת גם הוראות ברמה נמוכה יותר, לשילוב עם סביבת הריצה ועם רכיב הביצוע:

- `Log`: פולטת רשומת יומן במהלך ההרצה
- `CustomInstruction`: נושאת מטעני JSON ייחודיים לרכיב הביצוע. רכיב הביצוע של ברירת המחדל מקבל רק את המטענים שלו לחשבונות מרובי חתימות.
- `Upgrade`: מתקינה [רכיב ביצוע](/he/blockchain/permissions.md#runtime-validators) שהודר לבייטקוד IVM. החשבון צריך את ההרשאה `CanUpgradeExecutor`.

שלחו הוראת `Log` באמצעות כלי העזר ping:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

שלחו הוראה מותאמת אישית לרכיב ביצוע שהתקנתם בתור `InstructionBox` שעברה סריאליזציה. מבנה המטען ייחודי לרכיב הביצוע, ולכן צרו את ההוראה באמצעות ה-SDK המתאים או הכלים של רכיב הביצוע:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

שדרגו את רכיב הביצוע מקובץ בייטקוד IVM מהודר:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
