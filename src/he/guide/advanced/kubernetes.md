---
translation_locale: he
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# הפעלת Iroha ב-Kubernetes {#run-iroha-on-kubernetes}

המדריך הזה מפעיל רשת של ארבעה מאמתים ב-Kubernetes. כל מאמת מקבל StatefulSet, אמצעי אחסון, מפתחות ושם רשת משלו.

תזדקקו לדברים האלה:

- אשכול עם StorageClass שמספק אמצעי אחסון מתמידים
- `kubectl`, והקבצים הבינאריים `kagami` ו-`iroha` במחשב שלכם
- תמונת קונטיינר שמכילה את `iroha3d` מאותה בנייה כמו `kagami`. הפנו אל התמונה לפי התקציר שלה (digest), כדי שתג שעובר לתמונה אחרת לא יוכל לשנות מאמת

אם אתם רק רוצים להתנסות ב-Iroha, השתמשו ב[רשת מקומית](/he/get-started/launch-iroha.md). היא אינה דורשת אשכול.

## מה שונה ב-Kubernetes {#what-is-different-on-kubernetes}

מאמת אינו שירות חסר מצב. הכללים האלה מסבירים את המניפסטים שבהמשך:

| כלל | סיבה |
| --- | --- |
| StatefulSet אחד עם רפליקה אחת לכל מאמת | לכל מאמת יש מפתח משלו. StatefulSet לעולם אינו מפעיל pod שני לפני שהראשון נעלם |
| לעולם אל תגדילו מאמת ליותר מרפליקה אחת | שני pods עם מפתח אחד יכולים לחתום על שתי הצבעות סותרות |
| לעולם אל תכפו מחיקה של pod בצומת אשכול שאינו מגיב | ייתכן שה-pod הישן עדיין רץ עם אותו מפתח |
| העתיקו את הקבצים לאמצעי האחסון לפני ההפעלה | Kubernetes מעגן (mount) Secrets ו-ConfigMaps כקישורים סימבוליים. `iroha3d` דוחה קובץ צומת או מפתח פרטי שהוא קישור סימבולי |
| אל תגדירו `fsGroup` | ההגדרה הזאת מאפשרת לקבוצה לכתוב לאמצעי האחסון. `iroha3d` דוחה מפתח פרטי שנמצא בתיקייה כזאת |
| פרסמו את הכתובות של pods שאינם מוכנים | המאמתים חייבים למצוא זה את זה, גם כשחלק מהם מתחילים לפעול או משלימים את הפער מול השרשרת |

רפליקות נוספות אינן מאיצות את הרשת. כדי לשנות את מספר המאמתים, צריך רשת חדשה או, ברשת NPoS, בחירות. ראו [ניהול עמיתים](/he/guide/configure/peer-management.md).

## 1. יצירת המפתחות ובלוק הבראשית {#_1-create-the-keys-and-genesis}

הריצו את הפקודות האלה במחשב שלכם. הכתובת הציבורית של מאמת היא שם ה-DNS שיהיה ל-Service שלו. Torii חייב לקבל חיבורים מ-pods אחרים, ולכן הוא מאזין בכל הממשקים:

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

כל פקודה מדפיסה שורת `validator:` עם ערכים ציבוריים בלבד. צרו את הרשת מארבע השורות:

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

שימו את קובצי הרשת ליד הקובץ של כל צומת, ובדקו את התוצאה. הבדיקה דורשת את `iroha3d` מאותה בנייה במחשב שלכם:

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

בסביבת ייצור, כל ארגון מריץ את `kagami node init` בעצמו ושולח רק את שורת `validator:` שלו. כך המפתחות שלו לעולם אינם עוזבים את האשכול שלו.

## 2. טעינת הקבצים לאשכול {#_2-load-the-files-into-the-cluster}

צרו Secret אחד לכל מאמת, ו-ConfigMap אחד לקבצים הציבוריים שלו. הפונקציה `load_files` גם מחליפה ConfigMap קיים, ולכן אפשר לקרוא לה שוב אחרי שינוי:

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Secret אינו חסוי יותר מהאשכול שלכם. הפעילו הצפנה של הנתונים המאוחסנים, והגבילו מי יכול לקרוא Secrets ולהריץ פקודות במרחב השמות. להגנה חזקה יותר, תנו למנהל סודות לספק את אותם קבצים.

התיקיות `nodes` ו-`network` מכילות מפתחות פרטיים, גם ב-`network/client.toml` וב-`network/secrets`. אל תכניסו אותן לבקרת גרסאות, וטענו לאשכול רק את הקבצים שלמעלה.

:::

## 3. הוספת סקריפטי ההפעלה {#_3-add-the-start-scripts}

`prepare.sh` רץ לפני הצומת. הוא מעתיק את הקבצים לאמצעי האחסון עם הבעלים והרשאות הקובץ ש-`iroha3d` דורש. `start.sh` מפעיל את הצומת.

שמרו את הקובץ הזה בשם `scripts.yaml`:

<<< @/public/examples/kubernetes/scripts.yaml

הסקריפטים מטפלים בהפעלה הראשונה בזהירות. מאמת חדש חייב להצהיר שהמפתח שלו מעולם לא חתם על דבר. למאמת שאיבד את אמצעי האחסון שלו אסור להצהיר זאת, כי ייתכן שהמפתח שלו כבר חתם על הצבעות. הסקריפטים אינם יכולים להבחין בין המקרים, ולכן pod עם אמצעי אחסון ריק ממתין עד שתחליטו.

## 4. הוספת המאמתים {#_4-add-the-validators}

שמרו את הקובץ הזה בשם `validator.yaml`. הוא תבנית למאמת אחד:

<<< @/public/examples/kubernetes/validator.yaml

`prepare` רץ כ-root, כי רק root יכול להעביר את הבעלות על הקבצים למשתמש של הצומת. הצומת עצמו רץ כמשתמש 1001 בלי הרשאות נוספות. מרחב שמות שאוכף את רמת `restricted` של Pod Security דוחה את קונטיינר האתחול הזה. השתמשו ברמה `baseline`.

החילו את הסקריפטים ואת כל ארבעת המאמתים:

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. הפעלת הרשת בפעם הראשונה {#_5-start-the-network-for-the-first-time}

כל ה-pods ממתינים כעת בקונטיינר `prepare`:

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

זוהי רשת חדשה, ולכן אף מפתח לא חתם על דבר. צרו את אסימון ההפעלה הראשונה של כל מאמת:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

סקריפט ההפעלה משתמש באסימון פעם אחת ומוחק אותו. המתינו עד שכל המאמתים מוכנים:

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. בדיקת הרשת {#_6-check-the-network}

העבירו את הפורט של Torii של מאמת אחד אל המחשב שלכם:

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

בחלון מסוף אחר, קראו את המצב שלו:

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

חזרו על הפקודה עד שהערך של `peers` הוא `3`: אז המאמת הזה מחובר לשלושת האחרים. יצירת החיבורים עשויה להימשך כמה שניות. אחר כך שלחו עסקה ראשונה עם הלקוח ש-`kagami network create` יצר:

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## בדיקות מצב {#probes}

| בדיקה | נתיב | משמעות |
| --- | --- | --- |
| הפעלה (startup), חיות (liveness) | `/livez` | התהליך מגיב. הבדיקה אינה אומרת דבר על הקונצנזוס |
| מוכנות (readiness) | `/readyz` | תהליך הקונצנזוס של הצומת עצמו פועל. אחרת הוא משיב `503`, והסיבה מופיעה ביומן של הצומת |

אל תשתמשו ב-`/readyz` כבדיקת חיות. צומת שמתחיל לפעול או משלים את הפער מול השרשרת אינו מוכן במשך זמן מה, ו-Kubernetes יפעיל אותו מחדש לפני שיספיק לסיים.

`Ready` אינו אומר שהרשת מתקדמת. אם שניים מארבעת המאמתים מושבתים, שני האחרים עדיין משיבים `Ready`, אבל אף עסקה אינה מוחלת. עקבו גם אחרי `blocks` ב-`/status`.

## מתן גישה ליישומים {#give-applications-access}

אל תשלחו תעבורה ציבורית למאמתים. הריצו עבורה משקיף אחד או יותר:

1. צרו את הקבצים של המשקיף באמצעות `kagami node init`, והעתיקו את קובצי הרשת כמתואר למעלה.
2. הגדירו `role = "observer"` בטבלה `[sumeragi]` שב-`config.toml` שלו, וגרמו למאמתים לקבל אותו. [הוספת משקיף](/he/guide/configure/peer-management.md#add-an-observer) מסביר את שני הדברים.
3. צרו את אותם אובייקטים כמו עבור מאמת. משקיף לעולם אינו מצביע, ולכן צרו את האסימון `sumeragi-reanchor` במקום `sumeragi-first-boot`.
4. הפנו Ingress או מאזן עומסים עם TLS אל פורט 8080 של המשקיף.

אפשרו גישה לפורט 1337 רק בין הצמתים. [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) יכול לאכוף זאת.

## מאמתים באשכולות שונים {#validators-in-different-clusters}

שם שמסתיים ב-`.svc.cluster.local` פועל רק בתוך אשכול אחד. אם המאמתים נמצאים באשכולות שונים, תנו לכל אחד מהם שם או כתובת ציבוריים וקבועים לפורט 1337, למשל באמצעות Service מסוג `LoadBalancer`. השתמשו בשם הזה ב-`--public-address` לפני שאתם יוצרים את הרשת.

## שינוי רשת פעילה {#change-a-running-network}

עבדו על מאמת אחד בכל פעם. רשת של ארבעה מאמתים נשארת זמינה כשמאמת אחד מושבת, אבל לא כששניים מושבתים. ה-PodDisruptionBudget שב-`scripts.yaml` מגן עליכם גם כשמישהו מרוקן צומת אשכול (drain).

**שינוי הגדרה.** ערכו את הקובץ, בדקו אותו, החליפו את ה-ConfigMap והפעילו מחדש את ה-pod:

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**שדרוג `iroha3d`.** ודאו תחילה שהבנייה החדשה משחזרת את השרשרת. פעלו לפי [בדיקת הקבצים לפני שדרוג](/he/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade). אחר כך הגדירו את התמונה החדשה ב-StatefulSet אחד, המתינו עד שה-pod מוכן והגובה שלו זהה לגובה של האחרים, והמשיכו אל הבא.

**אל תשנו** את קובצי הבראשית או את המפתחות של רשת פעילה. מאמת עם בלוק בראשית אחר שייך לרשת אחרת.

## כשאמצעי אחסון אבד או שוחזר {#when-a-volume-is-lost-or-restored}

כשאמצעי האחסון ריק, ה-pod שוב ממתין ב-`prepare`. אל תיצרו עכשיו את האסימון `sumeragi-first-boot`: המפתח כבר חתם על הצבעות.

- **אמצעי האחסון אבד.** צרו את אסימון העיגון מחדש (re-anchor). הצומת מוריד את השרשרת ואינו חותם על דבר עד שהמאמתים הפעילים רושמים שוב את המפתח שלו:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **שחזרתם תמונת מצב של אמצעי האחסון.** תמונת המצב עלולה להכיל רשומות בטיחות ישנות. צרו את אסימון האחסון המשוחזר לפני ההפעלה הראשונה שאחרי השחזור:

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  ה-pod ממתין להחלטה רק אם הרשומות חסרות. הקטינו את ה-StatefulSet לאפס רפליקות לפני השחזור, והגדירו את `WAIT_FOR_DECISION` לערך `always` ב-`validator.yaml` עבור ההפעלה הזאת.

תקנו לכל היותר מאמת אחד מתוך ארבעה בכל פעם. ראו [שחזור מאמת](/he/guide/best-practices/operations.md#validator-recovery).

## פתרון בעיות {#troubleshooting}

| מה רואים | מה לבדוק |
| --- | --- |
| ה-pod נשאר במצב `Init:0/1` | קראו את היומן של `prepare`. ה-pod ממתין להחלטה שלכם לגבי ההפעלה הראשונה |
| ביומן כתוב שמשתמשים אחרים יכולים לכתוב לתיקייה | הסירו את `fsGroup` מה-pod |
| ביומן כתוב שקובץ הוא קישור סימבולי | הצומת קורא ישירות Secret או ConfigMap מעוגן (mounted). העתיקו קודם את הקובץ, כפי ש-`prepare.sh` עושה |
| pod רץ אבל לעולם אינו מוכן | קראו את היומן שלו. הסיבה מופיעה בו |
| הערך של `peers` נשאר נמוך מ-`3` | ודאו ששם ה-DNS של כל Service מתורגם לכתובת, שפורט 1337 פתוח בין ה-pods ושהערך של `genesis.expected_hash` זהה בכל המאמתים |
| מאמת אחד מוכן אבל אינו מצביע | אין לו אסימון הפעלה ראשונה, או שהוא איבד את הנתונים שלו. ראו [שחזור מאמת](/he/guide/best-practices/operations.md#validator-recovery) |

## דפים קשורים {#related-pages}

- [ניהול עמיתים](/he/guide/configure/peer-management.md)
- [הרצה ישירות על החומרה](/he/guide/advanced/running-iroha-on-bare-metal.md)
- [ביצועים ומדדים](/he/guide/advanced/metrics.md)
- [`iroha3d` CLI](/he/reference/iroha3d-cli.md)
