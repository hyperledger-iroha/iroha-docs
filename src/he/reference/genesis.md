---
translation_locale: he
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# חומר עזר על בלוק הבראשית {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

בתהליך העבודה הנוכחי של Iroha 3, מניפסט `genesis.json` מתאר את העסקאות והפרמטרים הראשונים שיוחלו כשהרשת מתחילה לפעול.

הארטיפקט החתום שמופץ לעמיתים הוא קובץ `.nrt` בקידוד Norito, שנוצר באמצעות `kagami genesis sign`.

בדף הזה מפורטים שדות המניפסט, ומוסבר איך ליצור בלוק בראשית, לחתום עליו ולהפיץ אותו באופן ידני. ברשת פיתוח, `kagami localnet up` עושה את כל זה עבורכם. למאמתים במחשבים נפרדים, השתמשו ב-`kagami node init` וב-`kagami network create`, כמתואר ב[מדריך לבלוק הבראשית](/he/guide/configure/genesis.md).

## שדות עיקריים {#main-fields}

מניפסט הבראשית יכול להגדיר:

- `chain`, עבור מזהה השרשרת
- `chain_discriminant`, עבור [קידומת הרשת של I105](/he/reference/i105.md) במזהי החשבונות שבמניפסט
- `executor`, עבור נתיב אופציונלי לבייטקוד של שדרוג רכיב הביצוע
- `ivm_dir`, עבור ספריות IVM שהטריגרים והשדרוגים משתמשים בהן
- `consensus_mode`, עבור מצב הקונצנזוס של הרשת, `Permissioned` או `Npos`
- `wire_protocol_version`, עבור גרסת פרוטוקול הקונצנזוס, שהיא `1`
- `consensus_fingerprint`, עבור טביעת אצבע אופציונלית של פרמטרי הקונצנזוס
- `sumeragi_context`, עבור הגדרות הקונצנזוס שכל הצמתים חייבים לחלוק, כגון פריסת זמינות הנתונים וערכי הגיבוב של המדיניות
- `transactions`, עבור עדכוני פרמטרים, הוראות, טריגרים וטופולוגיה לפי הסדר
- `crypto_admission_policy`, עבור אלגוריתמי החתימה שמותר לחשבונות להשתמש בהם; זהו שדה חובה

בתוך `transactions`, רשומות הטופולוגיה מצמידות את מזהי העמיתים ל-PoPs שלהם:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP, או הוכחת החזקה, מראה שהעמית מחזיק במפתח הפרטי של זהות המאמת שלו. היא יכולה לחסור בזמן שאתם עורכים את המניפסט, אבל חייבת להיות קיימת לפני שאתם חותמים. הטופולוגיה חייבת להכיל בדיוק `3f + 1` מאמתים, בין 4 ל-31.

## יצירת מניפסט {#generate-a-manifest}

השתמשו ב-Kagami כדי ליצור תבנית:

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

חזרו על `--allowed-signing` עבור כל אלגוריתם במדיניות. Kagami אינו מוסיף דבר שהשמטתם. השתמשו ב-`--profile` עם `iroha3-dev`, `iroha3-taira` או `iroha3-nexus` כדי לבחור את מזהה השרשרת, את תזמון הבלוקים ואת מצב הקונצנזוס של רשת מוכרת.

עבור מרחב הנתונים הציבורי של SORA Nexus, ‏`npos` הוא מצב הקונצנזוס הצפוי. פריסות אחרות של Iroha 3 עשויות להשתמש במצב מבוסס הרשאות או ב־NPoS, בהתאם לפרופיל היעד.

## חתימה על המניפסט {#sign-the-manifest}

אחרי שערכתם את ה-JSON ואימתתם אותו, חתמו עליו כדי ליצור בלוק `.nrt` שאפשר לפרוס:

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` גוזר את זוג המפתחות של בראשית מהמפתח הפרטי שבקובץ רגיל בעל קישור יחיד המוחזק בידי הבעלים, כדי להפיק את הבלוק החתום שניתן לפריסה. העבירו את `--expected-public-key` כדי לדרוש שהוא יתאים למפתח הציבורי של בראשית שפורסם. הקובץ חייב להכיל multihash קנוני אחד של מפתח פרטי ואחריו שורה חדשה; Kagami דוחה קישורים סמליים והרשאות שאינן `0600`. מפתחות פרטיים גולמיים אינם מתקבלים בשורת הפקודה. התוצאה היא הקובץ שאליו הצמתים צריכים להפנות מהתצורה שלהם.

הקובץ `genesis.expected_hash` מכיל את מזהה הרשת: ערך הגיבוב הבדוק של בלוק הבראשית החתום. שלחו אותו למפעילי הצמתים ולמשתמשי הלקוח בערוץ שהם סומכים עליו. כך כל אחד מהם יכול לוודא שבלוק בראשית שייך לרשת המיועדת.

## הגדרת `iroha3d` {#configure-iroha3d}

הפנו את הדמון לבלוק הבראשית החתום:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

ערך הגיבוב הצפוי הוא חובה, גם כשהקובץ החתום נמצא אצל הצומת. הגדירו את `expected_hash_file` או את `expected_hash`. לקוחות משתמשים באותו קובץ בתור `network_id_file` שלהם.

## כלים קשורים {#related-tools}

| פקודה | מטרה |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | בדיקת מניפסט ודיווח על מזהים לא תקינים |
| `kagami genesis validate-prepared` | בדיקה שהמניפסט, הבלוק החתום, החותם ומזהה הרשת שייכים זה לזה |
| `kagami genesis normalize` | הרחבת מניפסט והצגת העסקאות הסופיות לפי הסדר |
| `kagami genesis embed-pop` | הוספת הוכחות החזקה למניפסט |
| `kagami genesis materialize` | השלמת תבנית מקור עם הנכס שמאמתי NPoS מפקידים כסטייק |
| `kagami verify` | בדיקת מניפסט מול פרופיל בעל שם |
| `kagami localnet generate` | יצירת חבילה מקומית שלמה עם בלוק בראשית חתום |
| `cargo xtask kagami-profiles` | יצירת החבילות של הפרופילים בעלי השם |

למימוש המחולל ולפרטי הפקודות, ראו [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md).
