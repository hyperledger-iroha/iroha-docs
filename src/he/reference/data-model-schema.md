---
translation_locale: he
translation_source: /reference/data-model-schema.md
translation_source_hash: 7e6cebdb3dd69b2b5f62ef847fdbd75931da02241cc8a971f816c430086d69f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# סכמת מודל הנתונים {#data-model-schema}

סכמת מודל הנתונים מפרטת כל טיפוס ש-Iroha משתמשת בו בעסקאות, בשאילתות, באירועים ובמצב השמור. השתמשו בה כדי ליצור טיפוסים ללקוח או כדי להשוות בין שתי בניות.

## קבלת הסכמה המלאה {#get-the-full-schema}

Kagami כותב כ-JSON את הסכמה של הבנייה שלו עצמו:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

בנו את `kagami` מאותה גרסת קוד כמו הצומת שהשילוב שלכם מיועד לו, ושמרו את הקובץ ליד הבנייה שהוא מתאר. המאגר מכיל גם את הקובץ של גרסת הקוד הזאת, בתור [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/references/schema.json).

הקובץ הוא אובייקט JSON אחד. כל מפתח הוא שם של טיפוס, וכל ערך מתאר איך הטיפוס בנוי מטיפוסים אחרים. לדוגמה, מצאו את השמות שמכילים `Transfer`, ואז הדפיסו הגדרה אחת:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

הוסיפו `--genesis-out <FILE>` כדי לכתוב גם את הסכמה של מניפסט הבראשית.

## בדיקת צומת פועל {#check-a-running-node}

Torii מגיש סיכום ב-`GET /v1/schema`. הסיכום כולל את מספר הטיפוסים מכל סוג ואת 64 שמות הטיפוסים הראשונים בסדר אלפביתי. הוא אינו מכיל הגדרות של טיפוסים.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

ספירות שונות מראות ששני צמתים מריצים מודלי נתונים שונים. ספירות שוות אינן מוכיחות שהמודלים זהים, ולכן לשם כך השתמשו בגרסאות קוד תואמות.

נקודת הקצה היא חלק מבניית ברירת המחדל של `iroha3d`. בנייה בלי התכונה `schema-endpoint` של Cargo מחזירה `404`.

## חומרי עזר קשורים {#related-references}

הסכמה מתארת טיפוסים, לא נקודות קצה של HTTP. לבקשות ולתגובות, השתמשו ב[מסוף ה-API של Torii](./torii-api-console.md). לצורה הבינארית של הטיפוסים האלה, ראו [Norito](./norito.md).
