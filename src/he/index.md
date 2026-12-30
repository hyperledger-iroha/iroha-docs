---
translation_locale: he
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "תיעוד"
  tagline: "למדו איך ספר החשבונות פועל, הפעילו רשת משלכם ובנו על SORA Nexus"
  image:
    src: /icon.svg
    alt: "הלוגו של Hyperledger Iroha 3"
  actions:
    - theme: brand
      text: "תחילת העבודה"
      link: /he/get-started/
    - theme: alt
      text: "איך זה עובד"
      link: /he/blockchain/iroha-explained

journey:
  title: "מהחתימה ועד למצב הסופי"
  details: "כל שינוי בספר החשבונות עובר באותו מסלול. עקבו אחרי עסקה אחת ברשת, או בחרו שלב כדי לבחון אותו מקרוב."
  steps:
    - title: "הלקוח חותם על עסקה ושולח אותה אל Torii, שער הרשת של העמית."
    - title: "Torii בודק את החתימה, את הרשת ואת המגבלות, ואז מכניס את העסקה לתור."
    - title: "המנהיג של Sumeragi לוקח עסקאות מהתור ומציע לוועדת המאמתים את הבלוק הבא."
    - title: "המאמתים מריצים את הבלוק, מצביעים ומאשרים אותו סופית. מצב העולם משתנה ו-Kura שומר את הבלוק."
    - title: "אירועים מדווחים על התוצאה שאושרה, והלקוח יודע שהעסקה שלו סופית."

capabilities:
  title: "מה אפשר לעשות עם Iroha"
  details: "כל תחומי הפלטפורמה, עם הדף שמסביר כל אחד מהם."
  groups:
    - crest: sumeragi
      title: "קונצנזוס ומדרגיות"
      items:
        - title: "קונצנזוס Sumeragi"
          link: /he/blockchain/consensus
        - title: "נתיבים ומרחבי נתונים"
          link: /he/blockchain/lanes-and-dataspaces
        - title: "מאמתים וסטייקינג"
          link: /he/blockchain/staking
        - title: "מצב העולם ואחסון בלוקים"
          link: /he/blockchain/world
    - crest: asset
      title: "נכסים ורשומות"
      items:
        - title: "נכסים"
          link: /he/blockchain/assets
        - title: "אסימוני NFT"
          link: /he/blockchain/nfts
        - title: "נכסים מהעולם האמיתי"
          link: /he/blockchain/rwas
        - title: "מכשירים פיננסיים"
          link: /he/blockchain/financial-instruments
    - crest: account
      title: "חשבונות וגישה"
      items:
        - title: "חשבונות וכינויים"
          link: /he/blockchain/accounts
        - title: "דומיינים"
          link: /he/blockchain/domains
        - title: "הרשאות ותפקידים"
          link: /he/blockchain/permissions
        - title: "חשבונות מרובי חתימות"
          link: /he/cookbook/multisig
    - crest: ivm
      title: "חוזים ואוטומציה"
      items:
        - title: "חוזים חכמים"
          link: /he/blockchain/smart-contracts
        - title: "טריגרים"
          link: /he/blockchain/triggers
        - title: "אירועים"
          link: /he/blockchain/events
        - title: "חבילות Musubi"
          link: /he/guide/tutorials/musubi
    - crest: bank
      title: "תשלומים וסליקה"
      items:
        - title: "תשלומים"
          link: /he/blockchain/payments
        - title: "נאמנות מובנית"
          link: /he/blockchain/escrow
        - title: "סליקה בין מרחבי נתונים"
          link: /he/get-started/atomic-private-settlement
        - title: "עמלות ממומנות"
          link: /he/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "פרטיות והוכחות"
      items:
        - title: "עסקאות אנונימיות"
          link: /he/blockchain/anonymous-transactions
        - title: "מזהים פרטיים"
          link: /he/blockchain/ram-lfe
        - title: "הוכחות ביצוע של FastPQ"
          link: /he/blockchain/fastpq
    - crest: parliament
      title: "ממשל ותפעול"
      items:
        - title: "פרלמנט ושדרוגים ללא השבתה"
          link: /he/blockchain/governance
        - title: "יצירה והפעלה של רשת"
          link: /he/guide/configure/peer-management
        - title: "תצורה"
          link: /he/guide/configure/overview
        - title: "מדדים"
          link: /he/guide/advanced/metrics
    - crest: bridge
      title: "שירותי SORA Nexus"
      items:
        - title: "ענן, אחסון והזרמה"
          link: /he/blockchain/sora-nexus-services
        - title: "גשרים לשרשראות אחרות"
          link: /he/blockchain/interoperability
        - title: "שיחות Kaigi"
          link: /he/guide/tutorials/kaigi
        - title: "חיבור ארנקים"
          link: /he/cookbook/wallet-connect
    - crest: norito
      title: "כלים למפתחים"
      items:
        - title: "ערכות SDK לשש פלטפורמות"
          link: /he/guide/tutorials/
        - title: "Torii API"
          link: /he/reference/torii-endpoints
        - title: "פורמט הנתונים Norito"
          link: /he/reference/norito
        - title: "לקוח שורת הפקודה"
          link: /he/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "פיתוח על Iroha 3 / SORA Nexus"
  details: "התחילו ברשת הבדיקות Taira, הכירו את זרימת העסקאות הנוכחית והיעזרו במתכונים ממוקדים כדי לבנות יישומים."
  primaryAction:
    text: "התחלה ב-Taira"
    link: /he/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "לספר המתכונים"
    link: /he/cookbook/
  recipes:
    title: "מתכונים פופולריים"
    items:
      - title: "שליחת עסקה ואימותה"
        link: /he/cookbook/submit-and-verify-transactions
      - title: "העברת נכסים חליפיים"
        link: /he/cookbook/fungible-assets
      - title: "תשאול מצב ספר החשבונות"
        link: /he/cookbook/query-ledger-state
      - title: "הזרמת אירועים"
        link: /he/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "תחילת העבודה"
    details: "בנו את סביבת העבודה הנוכחית, הפעילו רשת מקומית והתחילו להשתמש ב-Iroha 3 CLI"
    link: /he/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "מדריך"
    details: "ערכות SDK, שיטות עבודה מומלצות, תצורה, אבטחה ותהליכי עבודה למפעילים"
    link: /he/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "ארכיטקטורה"
    details: "הכירו את Torii, Sumeragi, Norito, IVM ומודל מרחבי הנתונים של SORA Nexus"
    link: /he/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "חומר עזר"
    details: "עיינו בדפי העזר העדכניים על הקבצים הבינאריים, בלוק הבראשית, Torii והתאימות"
    link: /he/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha הוא חלק מ- <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a>. למד עוד ב- <a href="https://iroha.tech/" target="_blank">iroha.tech</a>.</p>
