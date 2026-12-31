---
translation_locale: he
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# חשבונות וכינויים {#accounts-and-aliases}

## תוצאה {#outcome}

עבדו בבטחה עם מזהי חשבון I105 קנוניים ללא דומיין ועם כינויים קריאים לאדם שנקשרים בנפרד, כגון `treasury@payments.universal`. תבדקו חשבונות ב-Taira, תגזרו מזהה קנוני משלכם ותפענחו כינויים. ברשת מקומית גם תרשמו חשבון שני ותתנו כינוי לחשבון שלכם.

## דרישות מוקדמות {#prerequisites}

- `curl`, `jq`, Python 3.11 ואילך וה-CLI הנוכחי `iroha`.
- קובץ `taira.client.toml` מתוך [התחברות ל-Taira](./connect-to-taira.md), כשבודקים את החשבון שלכם.
- חשבון שהוקצה דרך הברז של Taira או דרך תהליך ההצטרפות שקבע הממשל ברשת, לפני שמצפים שקריאה של חשבון מסוים תצליח.
- לשלבי הכתיבה, הרשת המקומית מתוך [הפעלת Iroha](/he/get-started/launch-iroha.md) והקבצים הבינאריים `kagami` ו-`musubi`.

## שלבים {#steps}

### 1. בחינת חשבונות קנוניים ב-Taira {#_1-inspect-canonical-accounts-on-taira}

רשימת החשבונות הציבורית מחזירה תמיד מזהי I105 קנוניים. כינויים הם אופציונליים. בקשו אותם באמצעות `select`:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

מזהה מתוך `.id` תקף לשדות חשבון מחמירים. אל תוסיפו לו דומיין. כינוי הוא מפתח חיפוש שמוצג למשתמש, לא עוד זהות קנונית.

### 2. גזירה ונרמול של מזהה I105 שלכם ב-Taira {#_2-derive-and-normalize-your-taira-i105-id}

קראו מהתצורה המקומית רק את המפתח הציבורי. אותו מפתח ציבורי מקודד אחרת בפרופילים שונים של רשתות ציבוריות, ולכן בחרו את `taira` במפורש.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

הערך המנורמל צריך להיות זהה ל-`TAIRA_ACCOUNT_ID`. המזהה הוא התחייבות למפתח הציבורי: הוא מזהה את החשבון אבל אינו חושף את המפתח.

### 3. קריאת החשבון ונכסיו {#_3-read-the-account-and-its-assets}

אחרי שהחשבון הוקצה, הריצו עליו שאילתה ישירה והציגו עמוד נכסים מוגבל בגודלו. קודדו את ערך I105 כ-URL לפני שאתם משתמשים בו בנתיב.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

`next_cursor` הוא `null` בעמוד האחרון. אחרת, העבירו אותו בחזרה בתור `cursor`.

### 4. חיפוש כינויים שקשורים לחשבון {#_4-look-up-aliases-bound-to-the-account}

הפותר ההפוך מקבל מזהה חשבון קנוני מדויק אחד. ניתן לקרוא רשומות של מרחבי נתונים ציבוריים ללא כותרות חתימה על הבקשה; מרחבי נתונים מוגבלים מחייבים בקשה חתומה ומורשית.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` הוא ערך תקין: חשבון אינו חייב כינוי. כשקיים קישור, פענחו את הכינוי המלא והמדויק שלו והשוו את מזהה החשבון שהוחזר:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. רישום חשבון ברשת מקומית {#_5-register-an-account-on-a-local-network}

Kagami יכול ליצור תצורות לקוח עם מפתחות חדשים. הפקודה הזאת יוצרת תצורה עבור `alice` ב-`./localnet/clients/alice.toml`. תיקיית הפלט חייבת להיות חדשה או ריקה, ולכן השתמשו ב-`--out-dir` אחר כשתיצרו תצורות נוספות בהמשך:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` הוא קידומת הכתובת של רשת מקומית שנוצרה בכלי. רישום של מזהה שהמפתח הפרטי שלו הושלך יוצר חשבון שאי אפשר להשתמש בו, ולכן שמרו את `alice.toml` עם שאר המפתחות המקומיים שלכם.

### 6. קשירת כינוי ברשת מקומית {#_6-bind-an-alias-on-a-local-network}

כינוי הוא שם בחכירה, כמו דומיין. קודם השיגו דומיין שיכיל אותו:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

אחר כך תארו את הכינוי `treasury@docs.universal` עבור חשבון הלקוח. תנאי האומדן מגביל את דמי החכירה ונוקב במדיניות המחיר שאתם מקבלים:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` הוא המזהה של מדיניות המחיר לכינויי חשבון. תכננו את השינוי, בדקו את אומדן דמי החכירה והחילו את התוכנית בתוך דקה:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

ה-`account_id` שהתקבל מן הפענוח הוא הערך של `OWNER`.

::: warning גבול ההרשאה

הברז של Taira יכול ליצור את החשבון של מגיש הבקשה, אבל זה אינו מעניק סמכות כללית לרשום חשבונות או לנהל כינויים. רישום של חשבון אחר עשוי לדרוש את `CanRegisterAccount`. כינוי זקוק גם לחכירה פעילה ולסמכות על הדומיין או על מרחב הנתונים שלו.

:::

## אימות {#verify}

הוכיחו שהמפתח הציבורי שבתצורה, קידוד I105 וקישור הכינוי מובילים כולם לאותו מזהה חשבון קנוני:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

שמרו מזהי חשבון קנוניים. השתמשו במזהים קנוניים בחתימות, בהרשאות ובהוראות של עסקאות. פענחו כינוי בגבול היישום. שמרו את מזהה החשבון הקנוני ששימש לפעולה.

## פתרון בעיות {#troubleshooting}

- שגיאת ניתוח או שגיאת קידומת פירושה בדרך כלל שכתובת קודדה עבור פרופיל רשת אחר. נרמלו עם `--profile taira` ודחו אי-התאמות.
- תגובת `404` על חשבון פירושה שהחשבון עדיין אינו קיים. השלימו את הבקשה לקבלת כספים מן הברז לפני שאתם שולחים פעולת כתיבה.
- `total: 0` מהחיפוש ההפוך פירושו שאין כינוי גלוי מקושר; זה אינו כשל בחיפוש החשבון.
- `401` או `403` מנתיב כינויים מעידים על מרחב נתונים מוגבל או על הרשאה לא מספקת לפתרון מדויק. אל תשתמשו בחיפוש רחב לפי קידומת כחלופה.
- ערך קריא בצורת `name@domain.dataspace` אינו מתקבל בכל מקום שבו נדרש מזהה I105 קנוני. פענחו אותו קודם.
- אם רישום חשבון מקומי מצליח אבל Taira דוחה אותו, ההבדל הוא בהרשאות. השיגו את `CanRegisterAccount`; אל תשנו את מזהה החשבון כדי לעקוף את האימות.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [מימוש כתובת החשבון הקנונית בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [בדיקות בסיסיות לנקודת הקצה של חשבונות ב־Torii](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) ו־[בדיקות נתיבי הכינויים](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) בקומיט המקובע
- [חשבונות](/he/blockchain/accounts.md)
- [כינויים במודל הנתונים](/he/blockchain/data-model.md#aliases)
- [מוסכמות למתן שמות](/he/reference/naming.md)
- [אסימוני הרשאה](/he/reference/permissions.md)
