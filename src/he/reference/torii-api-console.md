---
translation_locale: he
translation_source: /reference/torii-api-console.md
translation_source_hash: a277d8c03a3909eb80d124f0bfed7b78e7c3ed886e443c72effe007d454718bf
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

aside: false
pageClass: torii-api-console-page
---

# מסוף ה-API של Torii {#torii-api-console}

השתמשו במסמך OpenAPI החי מנקודת קצה פעילה של Torii כדי לעיין בנקודות הקצה, לשלוח בקשות בדיקה, להעתיק פקודות curl וליצור קוד לקוח.

<ToriiApiConsole />

## דרישות {#requirements}

- נקודת הקצה של Torii חייבת לחשוף את `/openapi.json`.
- בדיקה מהדפדפן מחייבת ש-CORS יתיר את המקור של אתר התיעוד הזה.
- הדפדפן חייב להיות מסוגל להגיע ישירות לנקודת הקצה.
- ליצירת קוד דרושים Node.js, pnpm וסביבת ריצה של Java עבור OpenAPI Generator.

ברירת המחדל של המסוף היא `https://taira.sora.org`. בפיתוח מקומי אפשר בדרך כלל להשתמש ב-`http://127.0.0.1:8080` כשמריצים את Torii במחשב שלכם.

## קודם מנסים ב-Taira {#try-taira-first}

לפני שאתם יוצרים לקוח, בדקו שאפשר להגיע מהמחשב שלכם למסמך OpenAPI הציבורי:

```bash
curl -fsS https://taira.sora.org/openapi.json -o /tmp/taira-openapi.json
jq '{title: .info.title, version: .info.version, paths: (.paths | length)}' \
  /tmp/taira-openapi.json
```

אחר כך הדביקו את `https://taira.sora.org/openapi.json` במסוף ונסו נקודת קצה לקריאה בלבד, כגון `GET /status`, `GET /v1/domains` או `GET /v1/assets/definitions`. את התהליכים שדורשים עסקאות חתומות ומפתחות פרטיים, השאירו ללקוח SDK או CLI שטוען סודות מהסביבה שבה הוא רץ.

## לקוחות שנוצרו אוטומטית {#generated-clients}

פקודת היצירה משתמשת באותו מסמך OpenAPI חי שהמסוף טוען. זה מועיל לנקודות קצה של JSON למפעילים, לסייר, ליישומים ולטלמטריה.

לעסקאות חתומות בספר החשבונות, לשאילתות חתומות ולמטענים מובנים של Norito, העדיפו את ה-SDK הרשמיים של Iroha. לקוחות OpenAPI אינם מרכיבים חתימות, אינם מנהלים מפתחות חשבון ואינם מקודדים עבורכם גופי עסקאות ב-Norito.

כדי לראות את כל המחוללים ש-OpenAPI Generator תומך בהם, הריצו:

```bash
pnpm dlx @openapitools/openapi-generator-cli list
```
