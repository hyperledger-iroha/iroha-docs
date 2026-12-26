---
translation_locale: he
translation_source: /blockchain/assets.md
translation_source_hash: 2ed64cf36a3d8b4ba0fbe7523de6954ab76aac2f30f2632842430af44583defe
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# נכסים {#assets}

נכס ב-Iroha הוא יתרה מספרית שחשבון מחזיק. כל יתרה מוחשית מצביעה על `AssetDefinition`, וההגדרה מתארת איך אפשר לתת לנכס שם, להנפיק אותו, להציג אותו ולחלק אותו.

## הגדרת נכס {#asset-definition}

`AssetDefinition` מכילה:

- `id`: הכתובת הקנונית של הגדרת הנכס
- `name`: שם תצוגה קריא
- `description`: תיאור קריא אופציונלי
- `alias`: כינוי אופציונלי בצורה `<name>#<domain>.<dataspace>` או `<name>#<dataspace>`
- `spec`: הדיוק המספרי והאילוצים של היתרות
- `mintable`: מדיניות ההנפקה
- `logo`: כתובת URI אופציונלית של `SoraFS`
- `metadata`: מטא-נתונים שרירותיים מסוג מפתח-ערך
- `balance_scope_policy`: אם היתרות גלובליות או מוגבלות למרחב נתונים
- `owning_domain`: הדומיין שההגדרה שייכת אליו, אם יש כזה
- `owned_by`: החשבון שרשם את ההגדרה או שהיא בבעלותו
- `total_quantity`: הכמות הכוללת שהונפקה
- `confidential_policy`: המדיניות לפעולות של נכסים מוגנים

מזהים של הגדרות נכסים הם כתובות קנוניות אטומות. כשהגדרה נבנית מדומיין ומשם, Iroha יכולה לשמור את התצוגה הזאת של דומיין ושם לצורכי UX ולשאילתות, אבל צורת הטקסט הקנונית היא הכתובת שנוצרה.

## יתרת נכס {#asset-balance}

`Asset` מכיל:

- `id`: מזהה מסוג `AssetId`, שמשלב את הגדרת הנכס, את החשבון המחזיק ותחום יתרה אופציונלי
- `value`: יתרה מסוג `Quantity`, שאינה יכולה להיות שלילית

החשבון המחזיק הוא קנוני וללא דומיין. אפשר להציג את הגדרת הנכס תחת דומיין שמציין את מרחב הנתונים, למשל `payments.universal`.

## אפשרות ההנפקה {#mintability}

הגדרות נכסים תומכות במצבי ההנפקה האלה:

| מצב | משמעות |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | היצע גמיש. אפשר להנפיק ולשרוף את הנכס שוב ושוב. |
| `Once` | אסימון בהיצע קבוע. אפשר להנפיק אותו פעם אחת ואחר כך לשרוף אותו. |
| `Not` | אסימון בהיצע קבוע שאפשר לשרוף אבל אי אפשר להנפיק שוב. |
| `Limited(n)` | המדיניות מתירה להנפיק יחידות חדשות של הנכס במספר מוגבל של פעולות נוספות. |

השתמשו ב-`Infinitely` לנכסים רגילים בהיצע גמיש, וב-`Once` או ב-`Limited(n)` לנכסים בהיצע קבוע או חסום. אל תשתמשו ב-`Not` כמדיניות התחלתית, אלא אם היצע הנכס כבר נקבע.

## תחום היתרה {#balance-scope}

`balance_scope_policy` קובעת איך היתרות מחולקות:

- `Global`: יתרה אחת לכל צירוף של חשבון והגדרת נכס
- `DataspaceRestricted`: היתרות מחולקות לפי ההקשר של מרחב הנתונים

יתרות שמוגבלות למרחב נתונים שימושיות כשמשתמשים באותה הגדרת נכס בכמה מרחבי נתונים של Nexus, אבל היתרות חייבות להישאר מבודדות.

## ניסוי ב-Taira {#try-it-on-taira}

הקריאות האלה, לקריאה בלבד, מציגות הגדרות נכסים אמיתיות ברשת הבדיקות הציבורית Taira:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

מצאו את ההגדרה הנוכחית של XOR, נכס העמלה של Taira:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

חפשו הגדרות שנושאות מטא-נתונים:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

כל שלוש הדוגמאות הן פעולות קריאה. כדי להנפיק, לשרוף או להעביר נכסים ב-Taira, השתמשו בחשבון שקיבל כספים מהברז ובתהליך המוגן שמתואר ב[התחברות למרחבי הנתונים של SORA Nexus](/he/get-started/sora-nexus-dataspaces.md).

כל פקודת `ledger asset mint`, `burn` ו-`transfer` זקוקה למשלם עמלה. השתמשו ב-`--fee-payer authority` כדי לשלם מהחשבון החותם.

## הוראות {#instructions}

אפשר לרשום, להנפיק, לשרוף ולהעביר נכסים באמצעות ההוראות המיוחדות של Iroha:

- [`Register` ו-`Unregister`](/he/blockchain/instructions.md#un-register)
- [`Mint` ו-`Burn`](/he/blockchain/instructions.md#mint-burn)
- [`Transfer`](/he/blockchain/instructions.md#transfer)
- [`SetKeyValue` ו-`RemoveKeyValue`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue)

הכללים האלה חלים כברירת מחדל:

| פעולה | מי יכול לבצע אותה | אסימונים לחשבונות אחרים |
| --- | --- | --- |
| רישום הגדרה בדומיין | בעל הדומיין | אין |
| הנפקה | בעל ההגדרה | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| שריפה | מחזיק היתרה או בעל ההגדרה | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| העברת יתרה | מחזיק היתרה | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

בעל ההגדרה יכול גם להגביל חשבונות: לחסום העברות, להגביל את הסכום היוצא בפרק זמן או להגביל את היתרה. ראו [בקרות על העברת נכסים](/he/blockchain/financial-instruments.md#asset-transfer-controls).

ראו גם:

- [מדריך ה-CLI](/he/get-started/operate-iroha-via-cli.md)
- [המדריך המעשי ל-Rust](/he/guide/tutorials/rust.md)
- [המדריך המעשי ל-Python](/he/guide/tutorials/python.md)
- [המדריך המעשי ל-JavaScript/TypeScript](/he/guide/tutorials/javascript.md)
- [מודל נתונים](/he/blockchain/data-model.md)
- [NFT](/he/blockchain/nfts.md)
- [נאמנות מובנית לנכסים](/he/blockchain/escrow.md)
- [מכשירים פיננסיים](/he/blockchain/financial-instruments.md)
