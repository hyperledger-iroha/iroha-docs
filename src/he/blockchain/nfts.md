---
translation_locale: he
translation_source: /blockchain/nfts.md
translation_source_hash: 33d116a70ad1471d2d8813c8117e28bd0b657fe065ff71f698709f02844a5556
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# NFT {#nfts}

NFT ב-Iroha הוא אובייקט ייחודי בספר החשבונות עם בעלים אחד. השתמשו ב-NFT כשרשומה זקוקה לזהות משלה, למטא-נתונים, לאירועי מחזור חיים ולהעברת בעלות, אבל אינה זקוקה ליתרה מספרית.

שלא כמו [נכס](/he/blockchain/assets.md) מספרי, ל-NFT אין דיוק, אפשרות הנפקה או כמויות לכל חשבון. ה-NFT קיים כאובייקט רשום אחד, והבעלות נרשמת ישירות על האובייקט הזה.

## מבנה {#structure}

`Nft` רשום מכיל:

- `id`: מזהה מסוג `NftId`
- `content`: מטא-נתונים שמתארים את ה-NFT
- `owned_by`: החשבון שה-NFT בבעלותו

השדה `content` הוא מפת `Metadata`. שמרו עליו קומפקטי: אחסנו בו שדות תיאוריים, הפניות יציבות, ערכי גיבוב, URI או נתיבי SoraFS. אחסנו מחוץ לשרשרת מסמכים גדולים, מדיה או מצב יישום שמשתנה לעיתים קרובות, ושמרו ב-NFT רק הפניה שאפשר לאמת.

## ניסוי ב-Taira {#try-it-on-taira}

בדקו אם ברשת הבדיקות הציבורית Taira יש כעת רשומות NFT:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{total, nft_ids: [.items[].id]}'
```

בדקו במסמך OpenAPI החי אילו נקודות קצה של NFT הצומת חושף:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

מערך `items` ריק הוא תגובה תקינה ברשת בדיקות ציבורית. פירושו שאין NFT בעמוד הנוכחי, לא שהוראות NFT אינן זמינות.

## NFT ID {#nft-ids}

`NftId` משתמש בצורת הטקסט הזאת:

```text
name$domain
name$domain.dataspace
```

לדוגמה, `badge$docs.universal` מזהה את ה-NFT בשם `badge` בדומיין `docs.universal`. אם משמיטים את מרחב הנתונים, המנתח משתמש במרחב הנתונים `universal`, ולכן `badge$docs` מתפרש כ-`badge$docs.universal`.

השתמשו בשמות יציבים למזהי NFT. המזהה הוא זהות האובייקט שמשמשת בהוראות, בשאילתות, בהרשאות, במסנני אירועים ובהפניות של יישומים.

## מחזור החיים {#lifecycle}

פעולות במחזור החיים של NFT משתמשות בהוראות המיוחדות של Iroha:

- [`Register`](/he/blockchain/instructions.md#un-register) יוצרת את ה-NFT עם `content` התחלתי. החשבון החותם נעשה הבעלים.
- [`Unregister`](/he/blockchain/instructions.md#un-register) מסירה את ה-NFT.
- [`Transfer`](/he/blockchain/instructions.md#transfer) משנה את `owned_by`.
- [`SetKeyValue` ו-`RemoveKeyValue`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue) מעדכנות את המטא-נתונים של ה-NFT.

## ניסוי מקומי {#try-it-locally}

הדוגמאות האלה מניחות שהפעלתם רשת מקומית ושיש לכם תצורת הלקוח שנוצרה לפי [מדריך ה-CLI](/he/get-started/operate-iroha-via-cli.md). פקודות ששולחות עסקה נוקבות במשלם העמלה באמצעות `--fee-payer authority`:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN=wonderland.universal
export NFT_ID='badge_intro$wonderland.universal'
```

ברשת המקומית שנוצרה כבר מוגדרים `wonderland.universal` וחכירת SNS שלו. כדי להשתמש בדומיין אחר, צרו אותו קודם בתהליך ההצהרתי של `app alias setup plan` ו-`app alias setup apply`, שמתואר ב[דומיינים](/he/blockchain/domains.md#registration).

רשמו NFT. הרישום קורא את תוכן ה-JSON ההתחלתי מהקלט הסטנדרטי:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

בדקו את ה-NFT ישירות, ואז הציגו רשימה של כל ה-NFT:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list
```

הוסיפו מפתח מטא-נתונים וקראו שוב את ה-NFT:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

הסירו את מפתח המטא-נתונים:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

אם תרצו, העבירו את ה-NFT. השתמשו ב-`ledger nft get` כדי לקרוא את הבעלים הנוכחי מ-`owned_by`, וב-`account list` כדי למצוא מזהה חשבון יעד.

```bash
iroha --config "$IROHA_CONFIG" \
  account list

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

הסירו את ה-NFT לדוגמה בסוף ההדגמה. הבעלים של הדומיין שה-NFT נמצא בו יכול להסיר אותו, גם אחרי העברה לחשבון אחר:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## שאילתות ואירועים {#queries-and-events}

השתמשו ב-[`FindNfts`](/he/reference/queries.md#assets-nfts-and-rwas) כדי לקבל רשימה של NFT, ב-[`FindNftById`](/he/reference/queries.md#assets-nfts-and-rwas) כדי לקרוא אחד מהם, וב-[`FindNftsByAccountId`](/he/reference/queries.md#assets-nfts-and-rwas) כדי לקבל רשימה של NFT שבבעלות חשבון.

רישום, מחיקה, העברה ועדכוני מטא-נתונים של NFT פולטים אירועי נתונים של NFT. השתמשו במסנן אירועי הנתונים `Nft` כשאתם נרשמים לשינויים בספר החשבונות או בונים טריגרים שמגיבים לאירועים במחזור החיים של NFT.

## הרשאות {#permissions}

הבעלים של הדומיין שולט ב-NFT שבו. הבעלים של NFT יכול להעביר אותו, אבל אינו יכול לשנות את התוכן שלו או להסיר אותו בלי אסימון:

| פעולה | מי יכול לבצע אותה כברירת מחדל | אסימון לחשבון אחר |
| --- | --- | --- |
| רישום NFT | הבעלים של הדומיין | `CanRegisterNft` |
| ביטול רישום של NFT | הבעלים של הדומיין | `CanUnregisterNft` |
| העברת NFT | הבעלים של ה-NFT או הבעלים של הדומיין | `CanTransferNft` |
| שינוי התוכן של NFT | הבעלים של הדומיין | `CanModifyNftMetadata` |

[רכיב הביצוע](/he/blockchain/permissions.md#runtime-validators) של הרשת אוכף את הכללים האלה, ולכן רשת יכולה להתאים את ההרשאות באמצעות שדרוג שלו. ראו [אסימוני הרשאה](/he/reference/permissions.md) לרשימת האסימונים של ברירת המחדל.

## מכירת NFT {#selling-nfts}

העברה רגילה אינה גובה תשלום. במודל הנתונים יש גם מכירה במחיר קבוע: המוכר מציע NFT במחיר מסוים, והקונה משלם ומקבל אותו בצעד אחד. רכיב הביצוע של ברירת המחדל דוחה את ההוראות האלה. ראו [הצעות מכירה של NFT](/he/blockchain/financial-instruments.md#nft-offers).

## בחירה ב-NFT {#choosing-nfts}

השתמשו ב-NFT לרשומות שהייחודיות והבעלות חשובות בהן:

- תעודות, תגים, רישיונות והצהרות
- רשומות של חברות או גישה
- רשומות יישום שקשורות לזהות או שבבעלות חשבון
- הפניות למדיה, למסמכים או למניפסטים מחוץ לשרשרת

השתמשו בנכס מספרי ליתרות חליפיות, והשתמשו ב[מטא-נתונים](/he/blockchain/metadata.md) רגילים כשהנתונים הם רק מאפיין קומפקטי של אובייקט קיים בספר החשבונות.

ראו גם:

- [נכסים](/he/blockchain/assets.md)
- [מטא-נתונים](/he/blockchain/metadata.md)
- [הוראות](/he/blockchain/instructions.md)
- [שאילתות](/he/blockchain/queries.md)
