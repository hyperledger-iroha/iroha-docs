---
translation_locale: he
translation_source: /get-started/launch-iroha.md
translation_source_hash: 773119b3a47ec36ea1bc78ee3e7761fab5b6125387af53b972de41f75e2dc822
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+bing-translator-llm+reviewed-delta
---
# השקה Iroha 3 {#launch-iroha-3}

כדי לבדוק שילוב בסביבה פרטית, הפעילו ארבעה מאמתי Iroha 3 במכונה וירטואלית (VM) אחת של Linux. שלחו עסקה חתומה, עצרו מאמת אחד ובדקו ששלושת המאמְתים האחרים מאשרים עסקה נוספת. כך ייווצר מרשם עצמאי שההשתתפות בו מותנית בהרשאה. חיבורו ל־SORA Nexus כמרחב נתונים הכפוף לכללי ממשל דורש הקצאה נפרדת.

## הכן את VM {#prepare-the-vm}

השתמש ב-Linux x86_64 עם Docker Engine, Buildx, Compose v2, Python 3.8 או מאוחר יותר, ו-`unzip`. החשבון שלך צריך גישה ל-Docker. הבנייה הראשונה דורשת גישה יוצאת ל-HTTPS אל GitHub, Docker Hub, מראות חבילות Debian ו-crates.io.

בנינו ובדקנו את הערכה על VM עם שישה vCPUs ו-32 GiB RAM בעזרת כמה עסקאות סינתטיות. כוונן את גודל האחסון עבור העומס והתקופת השמירה שלך. השתמש בעותק אחד של הערכה לכל מנוע Docker ותשמור על פורטים 18080–18083 זמינים.

[הורידו את ערכת ארבעת המאמתים](/downloads/iroha-trade-poc.zip). היא כוללת את המפעיל, רשימת תלויות נעולה ושני טלאים. הערכה בונה את המאמת ואת הלקוח שלה מה־commit `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` של Iroha, וכל מאמת מריץ את דמון ה־`irohad` של אותו commit. בנייה זו נפרדת מה־commit `c8c872461e92f04325c350cdd952f4276e96f9dc`, שאותו מתעדים [המדריך ל־`iroha3d`](/he/reference/iroha3d-cli.md) ושאר האתר. מתוך התיקייה שמכילה את הקובץ שהורד, אמתו אותו ופרסו אותו.

```sh
echo 'b12d450f9f15c0126dfe5eca83cdfad8bc420c779a78f916d374f433a2b3da0e  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

## התחל ואמת את כל הארבעה מאמתים {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

בהפעלה הראשונה נבנית תמונת הקונטיינר, ובמכונה הווירטואלית (VM) נוצרים מזהה השרשרת, המפתחות ובלוק הבראשית החתום. לכל מאמת אמצעי אחסון קבוע משלו. הבדיקה חותמת על עסקת ניסיון וממתינה עד שארבעת המאמתים ידווחו על שלושה עמיתים מחוברים ועל ערך גיבוב זהה לבלוק החדש. בלוק הבראשית כולל חשבונות לדוגמה. השתמשו בנתונים סינתטיים והשאירו את ממשקי ה־APIs בממשק הלולאה המקומית.

כדי לקרוא את מצב המאמת הראשון מ-VM, בקש את JSON במפורש.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

## בדוק כשל של מאמת {#test-a-validator-failure}

```sh
python3 poc.py failover
```

הבדיקה עוצרת מאמת אחד, שולחת עסקה חדשה ובודקת את ערך הגיבוב של הבלוק שאישרו שלושת המאמתים הנותרים. לאחר מכן היא מפעילה מחדש את המאמת הרביעי וממתינה עד שהוא מגיע לאותו בלוק. אם המכונה הווירטואלית (VM) נופלת, כל ארבעת המאמתים נעצרים. כדי לבדוק נפילה של שרת פיזי אחד, הציבו מאמת אחד בכל אחד מארבעה שרתים עצמאיים.

## עצור והמשך {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

הריצו את שתי הפקודות מאותה תיקייה שאליה חילצתם את הערכה. שמרו יחד את התיקייה `state/` ואת ארבעת אמצעי האחסון של Docker כדי שהמאמתים יוכלו לפתוח מחדש את אותו מרשם לאחר ההפעלה מחדש. אם האתחול נתקע, הריצו באותה תיקייה את הפקודה `python3 poc.py logs`.

## נסה את נקודת הקצה הציבורית API {#try-the-public-endpoint}

יישום יכול לקרוא את מרחב הנתונים האוניברסלי של SORA Nexus ברשת Taira בלי להפעיל מכונה וירטואלית (VM) עבור המרשם. מתחנת עבודה שבה מותקנים `curl` ו־`jq`, נסו את בקשת הקריאה הבאה לרשת הבדיקה.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

התשובה מציגה את מספר העמיתים המחוברים לצומת שנשאל, את מספר הבלוקים שאושרו, את מספר העסקאות שאושרו ואת מספר העסקאות בתור. לתכנון הפריסה ראו [פריסת הרשת](/he/guide/best-practices/network-deployment.md).
