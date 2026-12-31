---
translation_locale: he
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# קטעי קוד {#code-snippets}

קטעי קוד שנוצרים בכלי שומרים על קשר בין הדוגמאות לבין הקוד, התצורה והסכמות מגרסת הקוד של Iroha שהפיקה אותם.

## רענון הארטיפקטים של Iroha {#refreshing-iroha-artifacts}

קטעי קוד שנגזרו מ-Iroha שמורים במאגר, ולכן בנייה רגילה של האתר אינה דורשת גישה לרשת או מאגר שכן. רעננו אותם במפורש:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

תהליך העבודה `etc/refresh-iroha.ts` ששמור במאגר בודק את עותק קוד המקור הנקי מול `provenance/iroha.json`, יוצר מחדש את `/src/snippets` ואת תמונת המצב של OpenAPI של Torii, ומעדכן את גיבובי SHA-256. סקרו יחד את שינויי התוכן ואת השינויים ברישום המקור. התקנה רגילה של תלויות ובניות VitePress משתמשות בקבצים ששמורים במאגר, בלי להביא ענף שיכול להשתנות.

## הכללת קטעי קוד {#including-snippets}

השתמשו ב[תחביר קטעי הקוד של VitePress](https://vitepress.dev/guide/markdown#import-code-snippets) כדי לכלול קוד מקור שנוצר בכלי או קוד מקומי:

```md
<<< @/snippets/client.template.toml
```

אפשר לכלול אזור קוד בעל שם באמצעות הוספת שם האזור בסוף:

```md
<<< @/example_code/lorem.rs#ipsum
```

שמרו על דוגמאות קטנות שנכתבות ידנית. לממשקים ציבוריים, לתבניות תצורה, לסכמות שנוצרו ולפלט של פקודות, העדיפו ארטיפקטים מקוד המקור שרועננו.
