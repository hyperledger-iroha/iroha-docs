---
translation_locale: he
translation_source: /help/installation-issues.md
translation_source_hash: d03c946f5724f33e70fd1d856b5c1abc22d2273ca50895729a1a5527b11b0527
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# פתרון בעיות התקנה {#troubleshooting-installation-issues}

## בדיקות מהירות {#quick-checks}

רוב כשלי ההתקנה נובעים מאחד מארבעה מקורות:

- ערכת כלים של Rust בגרסה ישנה מזו שקבועה ב-workspace של מאגר המקור
- `cargo` או `rustc` שמפנים להתקנה אחרת מזו של `rustup`
- כלי בנייה חסרים במערכת, כגון מהדר C, `pkg-config` או CMake
- קטעי קוד שנוצרו בכלי או ארטיפקטים מקומיים של בנייה שלא עודכנו אחרי החלפת גרסת הקוד

מתוך עותק קוד המקור של Iroha, התחילו ב:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

ודאו כי `cargo metadata` מחזירה את תיאור סביבת העבודה בפורמט JSON.

## פתרון בעיות בערכת הכלים של Rust {#troubleshooting-rust-toolchain}

לפעמים דברים אינם הולכים לפי התוכנית, במיוחד אם `rust` כבר היה במערכת שלכם מזמן ולא שדרגתם אותו. בעיה דומה יכולה לקרות ב-Python: ב-XKCD יש דוגמה מפורסמת לאיך זה עלול להיראות:

<div class="flex justify-center">

![קומיקס על פתרון בעיות בסביבת Python](/img/install-troubles.png)

</div>

### בדיקת הגרסה של Rust {#check-rust-version}

הקובץ `rust-toolchain.toml` בסביבת העבודה קובע שיש להשתמש בגרסת Rust 1.99.1. הריצו את הפקודות הבאות מתיקיית קוד המקור של Iroha כדי להתקין את הגרסה הזאת ולאמת אותה.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

אם גרסה אחרת פעילה, בדקו את הערך של `RUSTUP_TOOLCHAIN` ואת הפלט של `rustup override list`.

## פתרון בעיות בערכת הכלים של Python {#troubleshooting-python-toolchain}

כשאתם מתקינים את חבילת ה-Wheel של Python באמצעות pip במהלך [הגדרת לקוח Python](/he/guide/tutorials/python.md), ייתכן שתיתקלו בשגיאה כגון: `iroha_python-*.whl is not a supported wheel on this platform`.

השגיאה הזאת פירושה שקובץ ה-wheel אינו מתאים למערכת שלכם, או ש-pip ישן מכדי לזהות אותו. בדקו שיש לכם Python 3.10 ומעלה, ושה-wheel נבנה עבור מערכת ההפעלה וסוג ה-CPU שלכם. אם העתקתם את ה-wheel ממחשב אחר, בנו אותו מחדש במחשב הזה.

אם שניהם מתאימים, עדכנו את `pip` בסביבה הווירטואלית הפעילה.

```bash
python -m pip install --upgrade pip
```

אם הבעיה נמשכת, [פנו אלינו](/he/help/) ודווחו לנו על הפלט.

```bash
python --version
python -m pip --version
```
