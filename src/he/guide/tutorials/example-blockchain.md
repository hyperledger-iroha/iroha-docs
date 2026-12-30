---
translation_locale: he
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# רשת לדוגמה: מועדון חברים {#example-network-a-members-club}

המדריך הזה בונה יישום אחד קטן ושלם ברשת מקומית. במועדון יש חברים שמשלמים דמי חבר, קופה ששני אנשים שולטים בה, וכלל משלו שקובע מי יכול להיות חבר.

תשתמשו יחד בחלקים האלה של Iroha:

| מה המועדון צריך | החלק של Iroha |
| --- | --- |
| מישהו מקים את המועדון | [חשבון מנהל](#_1-start-the-network) |
| אף אדם אינו יכול להוציא את הכסף לבדו | [קופה מרובת חתימות](#_3-create-the-treasury) |
| חברים משלמים בכל חודש בלי תזכורת | [חוזה עם טריגר זמן](#_4-collect-the-dues) |
| חברים סוחרים זה עם זה בלי לתת אמון זה בזה | [החלפה אטומית](#_5-exchange-two-assets) |
| למועדון יש כלל גישה משלו | [הרשאה של חוזה](#_6-add-your-own-access-rule) |

הסרטון הזה מציג את שלבים 1 עד 5 בשתי דקות וחצי. אין בו קול, והטקסט שלו באנגלית:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

תזדקקו לקבצים הבינאריים `iroha`, `iroha3d`, `kagami` ו-`musubi`, וכן ל-`jq`. ראו [התקנת Iroha](/he/get-started/install-iroha.md). הריצו את כל הפקודות בחלון מסוף אחד ובתיקייה חדשה אחת.

## 1. הפעלת הרשת {#_1-start-the-network}

Kagami יוצר ארבעה מאמתים וחשבון שכבר יש בו כספים. החשבון הזה הוא המנהל של המועדון:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

אם מחשב איטי צריך יותר זמן, השתמשו ב-`kagami localnet up --timeout 600`.

::: tip היכן נמצאים המפתחות

ספר החשבונות לעולם אינו מכיל מפתח פרטי. כל מפתח נשאר בקובץ או במכשיר של הבעלים שלו, והרשת רואה רק חתימות. אל תשימו מפתח, סיסמה או מסמך אישי ב[מטא-נתונים](/he/blockchain/metadata.md): כל צומת שומר אותם, ואי אפשר להסיר אותם מההיסטוריה. ראו [אחסון מפתחות קריפטוגרפיים](/he/guide/security/storing-cryptographic-keys.md).

:::

## 2. יצירת החשבונות של האנשים {#_2-create-the-people}

צרו קובץ לקוח לכל אדם. ההעברה נותנת להם כספים לעמלות ורושמת את החשבונות שלהם:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice ו-Bob הם חברים. Carol ו-Dan אחראים על הקופה.

## 3. יצירת הקופה {#_3-create-the-treasury}

הקופה היא [חשבון מרובה חתימות](/he/cookbook/multisig.md). אין לה מפתח פרטי. כסף יוצא ממנה רק כששני האחראים על הקופה מסכימים:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

תפקיד הוא דרך אחרת לחלק את העבודה. כל מי שמחזיק בתפקיד יכול לפעול **לבדו**. השתמשו בתפקיד למשימות יומיומיות, ובחשבון מרובה חתימות לפעולות שדורשות כמה אנשים.

## 4. גביית דמי החבר {#_4-collect-the-dues}

החוזה הזה שומר את רשימת החברים. טריגר זמן קורא ל-`collect` בכל דקה, כדי שתוכלו לראות אותו פועל. מועדון אמיתי ישתמש ב-30 יום:

<<< @/public/examples/contracts/dues.ko{kotodama}

טיימר רץ רק בתוך בלוק, ורשת לא פעילה אינה יוצרת בלוקים. עם `native_progress_attempts`, המאמתים יוצרים בלוק כשמגיע מועד הגבייה. ראו [לוחות זמנים ברשת לא פעילה](/he/blockchain/triggers.md#schedules-on-an-idle-network).

ב-Iroha 3 לחשבון אין דומיין, ולכן אין דבר כזה "כל החשבונות של דומיין". במקום זאת החוזה מחזיק רשימה משלו. זה גם בטוח יותר: אדם נעשה חבר רק בחתימה שלו עצמו.

שמרו את החוזה בשם `dues.ko`. [Musubi](/he/guide/tutorials/musubi.md) בונה אותו, פורס אותו ושולח אליו קריאות. שם של חוזה שייך לדומיין, ולכן המנהל חוכר תחילה דומיין. שתי הפונקציות חוסכות הקלדה בהמשך:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

כל קריאה משריינת תחילה את העמלה עבור כל מגבלת הגז שלה, כ-75 XOR כאן. אחר כך היא משלמת רק על הגז שהשתמשה בו, פחות מ-1 XOR.

פרסו את החוזה והגדירו את המצב הראשון שלו:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` יוצר גם בדיקה לדוגמה שלו עצמו. החליפו את הבדיקה הזאת לפני שאתם מריצים `musubi test`.

החוזה פועל בשם החשבון שלו עצמו. הוא צריך שתי זכויות, וכל אחת מהן ניתנת בידי מי שהדבר שייך לו:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

כאן כל האנשים חולקים חלון מסוף אחד. במועדון אמיתי יש לכל חבר עותק משלו של החבילה, ורק קובץ הלקוח שלו.

המתינו יותר מדקה וקראו את התוצאה:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` מציג שני חברים ואת מספר הגביות, כולל אלה שנעשו לפני שהחבר הראשון הצטרף. עם שני חברים, הקופה גדלה ב-10 XOR בכל פעם. חבר שרוצה להפסיק קורא ל-`leave` ושולל את ההרשאה.

::: warning הרשאה בלי הגבלה

ל-`CanTransferAsset` אין סכום מרבי. החברים נותנים אמון בקוד של החוזה, והבעלים שלו יכול להחליף את הקוד הזה. תנו את הבעלות על חוזה כזה לחשבון מרובה חתימות, ופרסמו את קוד המקור.

:::

## 5. החלפת שני נכסים {#_5-exchange-two-assets}

Alice ו-Bob רוצים לסחור בלי אדם שלישי שמחזיק בשני הנכסים. בחוזה הזה `accept` מבצעת את שתי ההעברות בעסקה אחת. אם אחת מהן נכשלת, אף אחת מהן אינה מתבצעת:

<<< @/public/examples/contracts/exchange.ko{kotodama}

תחילה המנהל יוצר נכס שני, הנקודות של המועדון, ונותן 10 מהן ל-Alice:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

שמרו את החוזה בשם `exchange.ko` ופרסו אותו. אין בו פונקציית `hajimari`, ולכן אפשר להשתמש בו מיד. Alice מוכרת 3 נקודות תמורת 6 XOR. כל צד מתיר לחוזה להעביר רק את הנכס שהצד הזה נותן:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

ל-Bob יש עכשיו 3 נקודות, ול-Alice יש 7:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

כדי לראות את ההגנה, תנו ל-Alice להציע יותר נקודות משיש לה. הרשת דוחה את הקריאה של Bob ל-`accept`. הוא שומר על 6 ה-XOR שלו ומשלם רק את העמלה. למסחר בין מוסדות, השתמשו ב[הוראות הסליקה](/he/blockchain/payments.md#settle-trades). הן אינן דורשות חוזה.

## 6. הוספת כלל גישה משלכם {#_6-add-your-own-access-rule}

המועדון רוצה כלל משלו: רק חברים רשאים להיכנס. אין צורך לשנות את הרשת לשם כך. די בחוזה עם הרשאה משלו:

<<< @/public/examples/contracts/club.ko{kotodama}

הסעיף [ניהול גישה באמצעות חוזה](/he/blockchain/executor.md#let-a-contract-manage-access) מסביר איך החוזה מעניק את `Member`. לעומת זאת, כלל שחל על **כל** עסקה ברשת דורש רכיב ביצוע חדש. הסעיף [החלפת רכיב הביצוע](/he/blockchain/executor.md#replace-the-executor) מציג את הפקודה, את הסיכונים ואת הסקירה.

## מטא-נתונים או מפתחות {#metadata-or-keys}

המועדון שומר שלושה סוגי נתונים בשלושה מקומות:

| נתונים | מקום | סיבה |
| --- | --- | --- |
| מפתחות פרטיים | המכשיר או הקובץ של כל אדם | מי שיש לו המפתח שולט בחשבון |
| רשימת החברים, הצעות פתוחות | המצב של חוזה | כללי החוזה חייבים להגן על כל שינוי |
| שם תצוגה, קישור לתקנון המועדון | [מטא-נתונים](/he/blockchain/metadata.md) של חשבון או של דומיין | הם מתארים אובייקט, וכל מי שיש לו גישת קריאה יכול לראות אותם |

## עצירת הרשת {#stop-the-network}

```bash
kagami localnet down
```

ספר החשבונות נשאר בדיסק. `kagami localnet up` ממשיך מהמקום שבו עצרתם, ו-`kagami localnet reset local` מוציא את ספר החשבונות הזה משימוש.

## דפים קשורים {#related-pages}

- [ריבוי חתימות משוקלל](/he/cookbook/multisig.md)
- [בנייה ופריסה של חוזה חכם](/he/cookbook/smart-contracts.md)
- [טריגרים](/he/blockchain/triggers.md)
- [הרשאות ותפקידים](/he/cookbook/permissions-and-roles.md)
